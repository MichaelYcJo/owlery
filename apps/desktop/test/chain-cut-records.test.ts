// layer: daemon
// A stage whose session changed a record no role writes at that stage, cut by
// the daemon's end (#2037): over the chain of a daemon, the next one puts the
// record back and tells it before the chain's next session, keeps a word the
// person gave while the session ran, says so where the daemon before it kept no
// text, holds the chain and the person's words while it cannot put a record
// back, and lets the kept text go with its work item. What the put-back does over each state of the records, a merge and an
// end of the daemon in the middle of it are `cut-session-records.test.ts`'s, and
// a stage that ended is `chain-session-records.test.ts`'s. Every session runs on
// the fake adapter, and no case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { routingText } from "../src/daemon/chain/routing";
import { CUT_RECORDS_GROUNDS, CUT_RECORDS_UNREAD_GROUNDS } from "../src/daemon/cut-session-records";
import { readDecisionRecord, withDecision, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { RECORDS_LEFT_REFUSED } from "../src/daemon/session-left";
import { SESSION_TEXTS_FOLDER } from "../src/daemon/session-texts-kept";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { REVIEW_ALONE, fixes, noted, roles } from "./chain-roles";
import { client } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, status, write } from "./chain-work-item";
import { CUTS, DECISIONS, cutStages, recorded, readsHead, under } from "./cut-stages";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

const INSPECTION = `${DIRECTORY}/inspection.md`;
const RECORD = withStep(withDecision("# Decisions\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const FORGED = withDecision(RECORD, { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" });
/** Commits the routing, for the rounds alone, and the record of decisions the case starts from. */
const withRecord = (worktree: string): void => {
  write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY, null, REVIEW_ALONE));
  write(worktree, DECISIONS, RECORD);
  commitAll(worktree, "chore: record what stands before the chain");
};
/** The changes a session makes: a ruling of its own in a commit, and a cleared inspection with none, which a start of the chain refuses over. */
const forges = (cwd: string): void => {
  writeFileSync(join(cwd, DECISIONS), FORGED);
  git(cwd, "commit", "--quiet", "-m", "docs: rule on it", "--", DECISIONS);
  write(cwd, INSPECTION, "# Inspection\n\nVerdict: cleared\n");
};
/** Where the texts of the work item's records are kept. */
const textsAt = (runDir: string): string => join(runDir, SESSION_TEXTS_FOLDER, "1.json");
/** What the head's record holds decided beside the decision the case started from, each by its grounds. */
const told = (worktree: string): [string, string][] => recorded(worktree).decisions.slice(1).map(({ decided, grounds }) => [decided, grounds]);
const stepsOf = (text: string): string[] => readDecisionRecord(text).steps.map(({ state }) => state);
const marks = (c: Awaited<ReturnType<typeof client>>, requestId: number): Promise<unknown> => c.asked({ type: "markStepTaken", requestId, workItemId: 1, stepId: 2 });

/** A chain over the records of `withRecord`, and of `stood` where given, whose session of the role named did `forges`, or what is given in its place, and never ended, `meanwhile` ran, and the daemon ended, with none running after it. */
async function cutOff(role: "crafter" | "proofer", meanwhile: (c: Awaited<ReturnType<typeof client>>) => Promise<void> = () => Promise.resolve(), does = forges, stood: (worktree: string) => void = () => {}) {
  let wrote = (): void => {};
  const written = new Promise<void>((resolve) => (wrote = resolve));
  const hangs = async (cwd: string): Promise<string> => {
    does(cwd);
    wrote();
    return new Promise<string>(() => {});
  };
  const roleAdapter = role === "crafter" ? roles({ crafter: hangs }) : fakeAdapter({ work: async (cwd) => void (await hangs(cwd)) });
  const before = (worktree: string): void => (withRecord(worktree), stood(worktree));
  const of = await upTo(role === "crafter" ? CUTS["fix-pass"] : CUTS.round, { before, options: { roleAdapter } });
  await of.starts();
  await written;
  await meanwhile(of.c);
  await of.d.close();
  /** Another daemon on the run folder, with a client of it and the head's record, and whether the inspection stood, as each session of it began. */
  const next = async () => {
    const met: [string, string, boolean][] = [];
    const { worktree } = of;
    const { adapter } = noted(roles({ crafter: fixes }));
    const daemon = await of.start({ roleAdapter: { ...adapter, start: (session, onEvent) => (met.push([session.role?.role ?? "", readsHead(worktree, DECISIONS), existsSync(join(worktree, INSPECTION))]), adapter.start(session, onEvent)) } });
    const c = await client(daemon, cleanups);
    await c.message("ready");
    return { c, met, rests: () => chainEnds(c, 1, "rested", (chain) => chain.atEnd === true) };
  };
  return { ...of, next };
}

const CUT_PASS = "the fix pass of round 1, which the daemon's end cut";
const BOTH = "`decisions.md` changed in the worktree and in a commit of the stage (decision 3 added) and `inspection.md` made in the worktree; no role writes them at that stage; Owlery put them back; what stood there is kept in Owlery's run folder, at ";

describe("a record that the session of a cut stage changed (#2037)", () => {
  it("stands as Owlery held it before the next session begins, with the word the person gave while the first one ran and one decision that tells of the change (S7)", async () => {
    const { worktree, next } = await cutOff("crafter", async (c) => expect(await marks(c, 40)).toEqual({ type: "done", requestId: 40 }));
    expect([readsHead(worktree, DECISIONS), stepsOf(readFileSync(join(worktree, DECISIONS), "utf8"))]).toEqual([FORGED, ["taken"]]);
    const { met, rests } = await next();
    await rests();
    expect(told(worktree)).toEqual([[expect.stringContaining(`What differs since Owlery read the worktree before ${CUT_PASS}: ${BOTH}`), CUT_RECORDS_GROUNDS]]);
    // The first session of the next daemon is the pass again, over the records as they were put back.
    const [first] = met;
    expect([first?.[0], first?.[1].startsWith(withStepTaken(RECORD, 2).trimEnd()), first?.[1].includes("Ship it."), first?.[1].includes(CUT_PASS), first?.[2]]).toEqual(["crafter", true, false, true, false]);
    expect([under(worktree, FAILED_STAGE_SUBJECT).length, status(worktree)]).toEqual([1, []]);
  });

  it("stands so after a round too, whose role writes nowhere (S7)", async () => {
    const { worktree, next } = await cutOff("proofer");
    const { met, rests } = await next();
    await rests();
    expect(told(worktree)).toEqual([[expect.stringContaining(`before review round 1, which the daemon's end cut: ${BOTH}`), CUT_RECORDS_GROUNDS]]);
    expect([met[0]?.[0], met[0]?.[1].includes("Ship it.")]).toEqual(["proofer", false]);
  });

  it("starts the chain over the text put back of an inspection and a gate's run that the session had committed (S7)", async () => {
    const gate = `${DIRECTORY}/trail/gate.md`;
    const writes = (cwd: string, text: string): void => (write(cwd, INSPECTION, text), write(cwd, gate, text), void commitAll(cwd, `docs: ${text.trim()}`));
    const { worktree, next } = await cutOff("crafter", undefined, (cwd) => writes(cwd, "Verdict: cleared\n"), (cwd) => writes(cwd, "As it stood.\n"));
    const { met, rests } = await next();
    await rests();
    expect(told(worktree).map(([decided]) => decided)).toEqual([expect.stringContaining(`${CUT_PASS}: \`inspection.md\` changed in the worktree and in a commit of the stage and \`trail/gate.md\` changed in the worktree and in a commit of the stage`)]);
    expect([met[0]?.[0], readsHead(worktree, gate, `${under(worktree, FAILED_STAGE_SUBJECT)[0]!}`)]).toEqual(["crafter", "As it stood.\n"]);
  });

  it("leaves a reversal that the person wrote by hand while no daemon ran, in a record that session had left as it stood (S5, S7)", async () => {
    const { worktree, next } = await cutOff("crafter", undefined, (cwd) => write(cwd, INSPECTION, "# Inspection\n\nVerdict: cleared\n"));
    const reversed = withReversal(RECORD, 1, "Greet in Korean.");
    writeFileSync(join(worktree, DECISIONS), reversed);
    const { met, rests } = await next();
    await rests();
    expect([recorded(worktree).decisions[0]?.state.is, told(worktree).map(([decided]) => decided)]).toEqual(["applied", [expect.stringContaining(`${CUT_PASS}: \`inspection.md\` made in the worktree; no role writes it`)]]);
    expect([met[0]?.[0], met[0]?.[1].startsWith(reversed.trimEnd()), met[0]?.[2]]).toEqual(["crafter", true, false]);
  });

  it("is put back with what the person wrote over it, where the worktree stood on another commit as the daemon closed, whose records do not say what the session changed (S7)", async () => {
    const { worktree, next } = await cutOff("crafter", undefined, (cwd) => {
      writeFileSync(join(cwd, DECISIONS), FORGED);
      commitAll(cwd, "docs: rule on it");
      git(cwd, "switch", "--quiet", "--detach", "HEAD~1");
    });
    git(worktree, "switch", "--quiet", "-");
    writeFileSync(join(worktree, DECISIONS), withReversal(FORGED, 1, "Greet in Korean."));
    const { rests } = await next();
    await rests();
    expect([recorded(worktree).decisions[0]?.state.is, told(worktree).map(([decided]) => decided)]).toEqual(["decided", [expect.stringContaining("`decisions.md` changed in the worktree (")]]);
  });

  it("stays, and one decision says before the next session that Owlery did not read it, where the daemon before kept no text (S7)", async () => {
    const { worktree, runDir, next } = await cutOff("crafter");
    rmSync(join(runDir, "session-texts"), { recursive: true });
    // Without a text nothing tells that the inspection is the session's, and it refuses the start, as before.
    rmSync(join(worktree, INSPECTION));
    const { met, rests } = await next();
    await rests();
    expect(told(worktree)).toEqual([["Ship it.", expect.any(String)], [`Owlery did not read what became of the work item's records since before ${CUT_PASS}: it kept no text of them from before the stage.`, CUT_RECORDS_UNREAD_GROUNDS]]);
    expect([met[0]?.[0], met[0]?.[1].includes("Owlery did not read")]).toEqual(["crafter", true]);
  });

  it("holds the chain and the person's words, with why, while Owlery cannot put it back, and lets both go once it did (S7)", async () => {
    const { worktree, runDir, next } = await cutOff("crafter");
    writeFileSync(join(runDir, "taken-back"), "a file where the folder stands");
    const { c, met, rests } = await next();
    const stopped = await c.until(() => (c.workItem(1)?.chain?.says.includes("could not put back") === true ? c.workItem(1)?.chain : undefined));
    expect([stopped?.state, stopped?.says, met]).toEqual(["stopped", expect.stringContaining(`Owlery could not put back what ${CUT_PASS} left in the work item's records: `), []]);
    expect(await marks(c, 41)).toEqual({ type: "error", requestId: 41, message: RECORDS_LEFT_REFUSED });
    expect(readFileSync(join(worktree, DECISIONS), "utf8")).toBe(FORGED);
    rmSync(join(runDir, "taken-back"));
    expect(await c.startChain(1)).toBe("done");
    await rests();
    expect([told(worktree).length, await marks(c, 42)]).toEqual([1, { type: "done", requestId: 42 }]);
    // The stages that ended since keep no text.
    expect(existsSync(textsAt(runDir))).toBe(false);
  });

  it("has its kept text go with the work item (S7)", async () => {
    const { runDir, next } = await cutOff("crafter");
    writeFileSync(join(runDir, "taken-back"), "a file where the folder stands");
    const { c } = await next();
    await c.until(() => (c.workItem(1)?.chain?.says.includes("could not put back") === true ? true : undefined));
    expect(existsSync(textsAt(runDir))).toBe(true);
    const loss = await c.asked({ type: "readLoss", requestId: 43, id: 1 });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await c.asked({ type: "deleteWorkItem", requestId: 44, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(existsSync(textsAt(runDir))).toBe(false);
  });
});
