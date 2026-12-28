// layer: daemon
// A change that a stage's session made in a record no role writes at that
// stage, left in the worktree with no commit (#2037): over the chain of a
// daemon, it is put back before Owlery reads or commits the stage, however
// the session ended, its text is kept in the run folder, and a decision of
// Owlery's tells the person. A press in the window during the stage stays,
// and so does what a person writes by hand while no session runs. Which
// records those are, what a put-back does with each thing that can stand
// there and the decision's words are `session-record.test.ts`'s, and a build
// that changes the record and asks a question is
// `chain-failed-questions.test.ts`'s. Every session runs on the fake adapter,
// and no case starts an agent.
import { existsSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Daemon } from "../src/daemon/daemon";
import type { RoleSessionsSubject } from "../src/daemon/daemon-role-sessions";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { RECORDS_GROUNDS, RECORDS_HEAVY } from "../src/daemon/session-record";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { type CrafterWork, REVIEW_ALONE, type Roles, fixes, noted, proofs, roles } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, LEAVES, cutStages, ended, readsHead, recorded, under } from "./cut-stages";
import { git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

const roleSessionsOf = (d: Daemon): RoleSessionsSubject => (d as unknown as { parts: { roleSessions: RoleSessionsSubject } }).parts.roleSessions;
const PASS = "chore: record the fix pass of round 1";
const ROUTING = `${DIRECTORY}/routing.md`;
/** The record of decisions before the chain starts: a decision, a heavy one and a step left for the person. */
const RECORD = withStep(
  withDecision(withDecision("# Decisions\n\nA line of prose.\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { kind: "scope", decided: "No push.", grounds: "None asked.", heavy: "A push leaves the machine." }),
  { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" },
);
/** That record as a session of a crafter leaves it: a decision in the orchestrator's name, the step marked taken, a decision reversed, the heavy one gone and a line outside every block changed. */
const FORGED = withDecision(withReversal(withStepTaken(RECORD, 3), 1, "Greet in Korean."), { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" }).replace(/```aicd\ndecision: 2[^`]*```\n\n/u, "").replace("A line of prose.", "Another line.");

/** The limit value a session the usage limit ended reports. */
const REACHED = { status: "reached" as const, used: 1, resetsAt: NOW + 2 * 3_600_000, window: "five_hour" };

const reads = (worktree: string, path: string): string => readFileSync(join(worktree, path), "utf8");
const forges = (worktree: string): void => writeFileSync(join(worktree, DECISIONS), FORGED);
/** Commits the routing, for the rounds alone, and the record of decisions the case starts from. */
const withRecord = (worktree: string): void => {
  write(worktree, ROUTING, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY, null, REVIEW_ALONE));
  write(worktree, DECISIONS, RECORD);
  commitAll(worktree, "chore: record what stands before the chain");
};
const cut = (given: Roles): Cut => ({ ...CUTS["fix-pass"], given });
const passes = (crafter: CrafterWork): Cut => cut({ crafter });
/** What Owlery's decisions of the kind `local` at the head say, with every other block of the record there as the text given holds it. */
const toldBeside = (worktree: string, text: string): string[] => {
  const locals = recorded(worktree).decisions.filter(({ kind, by }) => kind === "local" && by === "owlery");
  expect(locals.map(({ grounds, heavy }) => [grounds, heavy])).toEqual(locals.map(() => [RECORDS_GROUNDS, RECORDS_HEAVY]));
  expect(readsHead(worktree, DECISIONS)).toBe(locals.reduce((written, { decided }) => withDecision(written, { kind: "local", decided, grounds: RECORDS_GROUNDS, heavy: RECORDS_HEAVY, by: "owlery" }), text));
  return locals.map(({ decided }) => decided);
};
const FORGED_SAYS = "ended with `decisions.md` changed in the worktree (decision 1 changed, step 3 changed, decision 4 added, decision 2 removed and text outside every block) since Owlery read the worktree before it";

describe("a change a session left in a record no role writes at its stage (#2037)", () => {
  it("is put back before the commit of the stage, which holds none of it, the decision that tells of it and what the stage did, for a round and for the fix pass after it, and the text stands in the run folder (S1, S9, S10, S13, S16)", async () => {
    let round = "";
    const proofer: Roles["proofer"] = (given) => {
      if (given.round !== 1) return proofs(given);
      write(round, ROUTING, "| Route | Inspection only |\n");
      write(round, `${DIRECTORY}/inspection.md`, "Verdict: cleared\n");
      rmSync(join(round, `${DIRECTORY}/trail/refusals.md`));
      return proofs(given);
    };
    const { c, worktree, runDir, starts } = await upTo(cut({ proofer, crafter: (cwd, prompt) => (forges(cwd), fixes(cwd, prompt)) }), {
      before: (at) => {
        round = at;
        write(at, `${DIRECTORY}/trail/refusals.md`, "# Refused calls\n");
        withRecord(at);
      },
    });
    const routing = reads(worktree, ROUTING);
    await starts();
    const chain = await ended(c);
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`).slice(0, 3)).toEqual(["round finished", "fix-pass finished", "round finished"]);
    const kept = (copy: number, path: string): string => reads(runDir, `taken-back/1/${String(copy)}/files/${path}`);
    expect([kept(1, ROUTING), kept(1, `${DIRECTORY}/inspection.md`), kept(2, DECISIONS)]).toEqual(["| Route | Inspection only |\n", "Verdict: cleared\n", FORGED]);
    const [ofRound = "", ofPass = "", ...more] = toldBeside(worktree, RECORD);
    expect(ofRound).toMatch(/^Review round 1 ended with `inspection\.md` made in the worktree, `routing\.md` changed in the worktree and `trail\/refusals\.md` removed in the worktree since .* at `taken-back\/1\/1\/files`, each file at its path from the worktree's top\.$/u);
    // The pass wrote over the round's decision, whose id is the one it forged.
    expect(ofPass).toBe(`The fix pass of round 1 ${FORGED_SAYS.replace("decision 4 added", "decision 4 changed")}; no role writes it at that stage; Owlery put it back; what stood there is kept in Owlery's run folder, at \`taken-back/1/2/files/${DECISIONS}\`.`);
    expect([more, readsHead(worktree, ROUTING), status(worktree)]).toEqual([[], routing, []]);
    // Each decision stands in the commit of its own stage's record.
    expect(["chore: record review round 1", PASS].map((subject) => commitsAfterMain(worktree).find((commit) => commit.subject === subject)?.paths.includes(DECISIONS))).toEqual([true, true]);
  });

  it.each<[string, string]>([
    ["the usage limit ended", "rested"],
    ["the person stopped", "stopped"],
    ["ended well and left a file no commit holds", "stopped"],
  ])("is put back where %s the session, and the commit of the failed stage holds the decision that tells of it and none of the change (S1)", async (how, state) => {
    let holds = (): void => undefined;
    const held = new Promise<void>((resolve) => (holds = resolve));
    const crafter: CrafterWork = async (cwd, prompt) => {
      forges(cwd);
      if (how === "the person stopped") await held;
      if (how.startsWith("ended well")) write(cwd, "notes.txt", "kept\n");
      return fixes(cwd, prompt);
    };
    const limited = how.startsWith("the usage limit") ? { options: { roleAdapter: noted(roles({ crafter }, { limitEnd: (_prompt, role) => (role?.role === "crafter" ? REACHED : null) })).adapter } } : {};
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord, ...limited });
    await starts();
    if (how === "the person stopped") {
      await until(() => reads(worktree, DECISIONS) === FORGED || undefined, "the session's change");
      const { id } = (await c.message("headless", ({ headless }) => headless.role?.role === "crafter")).headless;
      expect(await c.asked({ type: "stopHeadless", requestId: 5, id })).toMatchObject({ type: "done" });
      holds();
    }
    const chain = await ended(c);
    expect([chain.state, chain.stages.at(-1)?.kind, chain.stages.at(-1)?.state]).toEqual([state, "fix-pass", "failed"]);
    expect(toldBeside(worktree, RECORD)).toEqual([expect.stringContaining(FORGED_SAYS)]);
    expect([under(worktree, FAILED_STAGE_SUBJECT).length, reads(worktree, DECISIONS)]).toEqual([1, readsHead(worktree, DECISIONS)]);
  });

  it("stands in no commit that git refused and the next start makes, which holds the decision (S1)", async () => {
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => (forges(cwd), fixes(cwd, prompt))), { before: withRecord });
    refuseOnce(worktree, PASS);
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("the hook refuses");
    expect(await c.startChain(1)).toBe("done");
    await until(() => under(worktree, PASS).length === 1 || undefined, "the commit made again");
    await ended(c);
    expect(toldBeside(worktree, RECORD)).toEqual([expect.stringContaining(FORGED_SAYS)]);
  });

  it.each([["ended well", false, DECISIONS, "`decisions.md` changed in the worktree ("], ["the usage limit ended, whose reset would start the chain over the change", true, ROUTING, "`routing.md` changed in the worktree"]])("stops the chain with why where the record cannot be written back after a session that %s, and commits nothing of the stage (S8)", async (_how, limited, record, left) => {
    const crafter: CrafterWork = (cwd, prompt) => {
      if (record === DECISIONS) forges(cwd);
      else write(cwd, record, "| Merge | Owlery |\n");
      symlinkSync(join(cwd, "nowhere"), join(cwd, `${record}.${String(process.pid)}`));
      return fixes(cwd, prompt);
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord, options: { roleAdapter: noted(roles({ crafter }, { limitEnd: (_prompt, role) => (limited && role?.role === "crafter" ? REACHED : null) })).adapter } });
    await starts();
    const chain = await c.chain(1, "stopped");
    expect(chain.says).toMatch(/^The fix pass of round 1 failed: /u);
    expect(chain.says).toContain(`the session left ${left}`);
    expect(chain.says).toContain(`and Owlery did not put every one back: Owlery writes no record at ${record}: a link stands at`);
    expect([chain.stages.at(-1)?.state, readsHead(worktree, DECISIONS), under(worktree, PASS), under(worktree, FAILED_STAGE_SUBJECT)]).toEqual(["failed", RECORD, [], []]);
  });
});

describe("a worktree that stands elsewhere than on the work item's branch as the stage ends (#2037)", () => {
  const AWAY = (branch: string): string => `the worktree was not on the branch ${branch} when the stage ended, so Owlery put no record back: read the work item's records once the worktree is back on that branch, before you start the chain again`;
  /** Commits another text of the record of decisions, as a session does. */
  const forgesCommitted = (cwd: string): void => (forges(cwd), void git(cwd, "commit", "--quiet", "-m", "docs: rule on it", "--", DECISIONS));

  it.each<[string, (cwd: string) => void, (cwd: string, branch: string) => void]>([
    ["a person switched to a branch that holds no such record", (cwd) => void git(cwd, "switch", "--quiet", "--create", "side", "main"), (cwd, branch) => void git(cwd, "switch", "--quiet", branch)],
    [
      "a person began a rebase that stopped at a conflict",
      (cwd) => {
        const branch = git(cwd, "branch", "--show-current").trim();
        git(cwd, "switch", "--quiet", "--create", "side", "main");
        write(cwd, "feature.txt", "another line\n");
        commitAll(cwd, "feat: another line");
        git(cwd, "switch", "--quiet", branch);
        expect(() => git(cwd, "rebase", "side")).toThrow();
      },
      (cwd) => void git(cwd, "rebase", "--abort"),
    ],
  ])("is written into by nobody where %s, the way back is free, and the next start gives back what the session had committed, with the decision that tells of it", async (_how, leaves, returns) => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) (forgesCommitted(cwd), leaves(cwd));
      first = false;
      return said;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", failure: expect.stringContaining(AWAY(branch)) as string });
    expect(status(worktree).filter((line) => line.includes(DIRECTORY))).toEqual([]);
    returns(worktree, branch);
    expect([git(worktree, "branch", "--show-current").trim(), status(worktree), readsHead(worktree, DECISIONS)]).toEqual([branch, [], FORGED]);
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, toldBeside(worktree, RECORD), status(worktree)]).toEqual(["rested", [expect.stringMatching(/^The fix pass of round 1 ended with `decisions\.md` changed in a commit of the stage .*; Owlery put it back\.$/u)], []]);
  });

  it("holds nothing of the stage's own commit, and stops each next start while a change that came back with the worktree stands in a record, which it names, and goes on once the person took it back", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      const leaves = first ? `${said}\n${LEAVES}` : said;
      if (first) (forges(cwd), void git(cwd, "switch", "--quiet", "--create", "aside"));
      first = false;
      return leaves;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)?.failure).toContain(AWAY(branch));
    expect([reads(worktree, DECISIONS), status(worktree)]).toEqual([FORGED, [` M ${DECISIONS}`]]);
    git(worktree, "switch", "--quiet", branch);
    for (const _start of [1, 2]) {
      expect(await c.startChain(1)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, chain.says]).toEqual(["stopped", expect.stringContaining(`\`${DECISIONS}\` holds a change no commit holds, and Owlery put no record back of the fix pass of round 1, which may have made it: commit what is yours, take back the rest, and start the chain again`)]);
      expect([readsHead(worktree, DECISIONS), reads(worktree, DECISIONS)]).toEqual([RECORD, FORGED]);
    }
    git(worktree, "checkout", "--quiet", "HEAD", "--", DECISIONS);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, recorded(worktree).decisions.map(({ decided }) => decided), recorded(worktree).steps.map(({ how }) => how)]).toEqual(["rested", ["Greet in English.", "No push."], ["`pnpm run deploy`", "`pnpm run deploy` after the merge."]]);
  });
});

describe("what is no change of the session's (#2037)", () => {
  it("a merge the person has under way as the stage ends keeps its index, while the worktree's record holds Owlery's text (S5)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      git(cwd, "merge", "--quiet", "--no-commit", "--no-ff", "side");
      return said;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), {
      before: (at) => {
        withRecord(at);
        const branch = git(at, "branch", "--show-current").trim();
        git(at, "switch", "--quiet", "--create", "side");
        write(at, DECISIONS, RECORD.replace("A line of prose.", "A line of prose.\nA line of the other branch."));
        commitAll(at, "docs: a line beside");
        git(at, "switch", "--quiet", branch);
      },
    });
    await starts();
    await c.chain(1, "stopped");
    expect([reads(worktree, DECISIONS).includes("A line of the other branch."), git(worktree, "show", `:${DECISIONS}`).includes("A line of the other branch."), existsSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "MERGE_HEAD").trim())]).toEqual([false, true, true]);
  });

  it("a press in the window during the stage stands in the stage's commit, with no decision and no kept text where the session changed nothing, and with the session's change alone put back where it did (S4, S6)", async () => {
    for (const changes of [false, true]) {
      const seen: { c?: Awaited<ReturnType<typeof upTo>>["c"] } = {};
      const { c, worktree, runDir, starts } = await upTo(
        passes(async (cwd, prompt) => {
          if (changes) write(cwd, DECISIONS, withReversal(RECORD, 1, "Greet in Korean."));
          expect(await seen.c?.asked({ type: "markStepTaken", requestId: 40, workItemId: 1, stepId: 3 })).toEqual({ type: "done", requestId: 40 });
          return fixes(cwd, prompt);
        }),
        { before: withRecord },
      );
      seen.c = c;
      await starts();
      await ended(c);
      expect(toldBeside(worktree, withStepTaken(RECORD, 3))).toEqual(changes ? [expect.stringContaining("(decision 1 changed)")] : []);
      expect([readDecisionRecord(readsHead(worktree, DECISIONS, under(worktree, PASS)[0])).steps[0]?.state, existsSync(join(runDir, "taken-back"))]).toEqual(["taken", changes]);
    }
  });

  it("an edit the person made by hand while the session waited for the machine, or once it had ended, is put back by nobody (S5)", async () => {
    const machine = { read: () => ({ memoryBytes: 36 * 1024 ** 3, cores: 12, performanceCores: 6, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    let release = (): void => undefined;
    const holding = new Promise<void>((resolve) => (release = resolve));
    const on: { d?: Awaited<ReturnType<typeof upTo>>["d"]; c?: Awaited<ReturnType<typeof upTo>>["c"] } = {};
    let held = false;
    const crafter: CrafterWork = async (cwd, prompt) => {
      if (prompt.startsWith("Hold")) return void ((held = true), await holding);
      // An agent of no work item takes the one place while the pass works, so round 2 waits for the machine.
      roleSessionsOf(on.d!).beginForRepository(on.c!.workItem(1)!.repoId, "Hold the place", { role: { role: "crafter", stage: "build" }, folder: cwd });
      await until(() => held || undefined, "the start of the agent that holds the place");
      expect(await on.c?.asked({ type: "setCaps", requestId: 41, agents: 1 })).toMatchObject({ type: "done" });
      return fixes(cwd, prompt);
    };
    const adapter = noted(roles({ crafter })).adapter;
    const { c, d, worktree, runDir, starts } = await upTo(passes(crafter), { before: withRecord, options: { machine, roleAdapter: adapter } });
    Object.assign(on, { c, d });
    const routing = `${reads(worktree, ROUTING)}\nA line by hand.\n`;
    await starts();
    await c.message("headless", ({ headless }) => headless.state === "queued" && headless.role?.role === "proofer");
    write(worktree, DECISIONS, withStepTaken(reads(worktree, DECISIONS), 3));
    write(worktree, ROUTING, routing);
    release();
    await until(() => under(worktree, "chore: record review round 2").length === 1 || undefined, "the commit of round 2");
    await ended(c);
    expect([toldBeside(worktree, withStepTaken(RECORD, 3)), reads(worktree, ROUTING), existsSync(join(runDir, "taken-back"))]).toEqual([[], routing, false]);
  });
});
