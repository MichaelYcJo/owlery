// layer: daemon
// The commit of a stage's record that the daemon's end cut (#1940): the
// chain's next run finishes it from what the daemon kept in its run folder
// (`cut-commit.ts#finishCut`), with the stage's step once and no second
// session, for a review round, the fix pass of a round, the pass of a batch
// of line comments and the pass on a failure of a check; and where the kept
// commit does not count, or the branch or a record moved under it, the stage
// runs again. One case ends a daemon in a process of its own
// (`cut-daemon-run.ts`) with `SIGKILL` while a git hook holds the commit, and
// one closes the daemon there. The others copy the work item's directory and
// the kept commit in the hook, as the daemon left them when it asked git for
// the commit, let the hook refuse, close the daemon, and put that copy back,
// which is what such an end leaves. Each then starts another daemon on the
// same run folder. The kept file's form stands in
// `stage-commit-kept.test.ts`. Every session runs on the fake adapter, and
// no case starts an agent.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readRefusals } from "../src/daemon/chain/answers";
import { reviewedSays } from "../src/daemon/chain/says";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withReversal, withStepTaken } from "../src/daemon/decision-record-text";
import { type Roles, askBlock, clean, commitFix, closesBlock, fixes, leavesBlock, leavesInRoundOne, linedRecord, noted, roles, REVIEW_ALONE } from "./chain-roles";
import { GATE_GIVEN, client, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { holdsCommitOf, killedAt } from "./cut-daemon-run";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** That work item once its rounds settled, whose broad gate runs `GATE`. */
const settledWork = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN }));

const DECISIONS = `${DIRECTORY}/decisions.md`;
const ROUND = `${DIRECTORY}/trail/rounds/round-1.md`;
/** The broad gate's command: it fails until the worktree holds `fixed.txt`. */
const GATE = `[ -e fixed.txt ] && exit 0; echo " FAIL  test/greet.test.ts > greets"; exit 3`;
const LEAVES = leavesBlock("Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine.");
/** A call the stage's rule refuses, since its path leaves the worktree. */
const OUTSIDE = { tool: "Write", action: "write" as const, path: "../outside.txt", text: "../outside.txt" };

/** A crafter whose pass does `pass` and then leaves the step. */
const leaving = (pass: (cwd: string, prompt: string) => string) => (cwd: string, prompt: string): string => `${pass(cwd, prompt)}\n${LEAVES}`;

/** One stage of the chain whose commit a case cuts: its roles, the subject and the record of its commit, the trailer below the routing's, and the sessions the chain starts once that commit stands. */
interface Cut {
  given: Roles;
  subject: string;
  record: string;
  built?: string;
  then: string[];
  is: "round" | "fix-pass" | "comments" | "failure";
}
const CUTS: Record<Cut["is"], Cut> = {
  round: { is: "round", given: leavesInRoundOne(), subject: "chore: record review round 1", record: ROUND, then: ["inspector"] },
  "fix-pass": { is: "fix-pass", given: { crafter: leaving(fixes) }, subject: "chore: record the fix pass of round 1", record: ROUND, built: "fake-2", then: ["proofer", "inspector"] },
  comments: {
    is: "comments",
    given: { proofer: clean, crafter: leaving((cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`)) },
    subject: "chore: record the fix pass of line comments, batch 1",
    record: `${DIRECTORY}/trail/comments/batch-1.md`,
    built: "fake-2",
    then: ["proofer"],
  },
  failure: {
    is: "failure",
    given: {
      proofer: clean,
      crafter: leaving((cwd) => {
        write(cwd, "fixed.txt", "fixed\n");
        return ["```aicd", `verdict: fixed ${commitAll(cwd, "fix: answer the failed check")}`, "case: test/greet.test.ts > greets", "answer: The greeting ends.", "```", ""].join("\n");
      }),
    },
    subject: "chore: record the fix pass of failure 1 of a check",
    record: `${DIRECTORY}/trail/gate-failures/failure-1.md`,
    built: "fake-1",
    then: ["proofer", "inspector"],
  },
};
/** The one step each of those answers leaves, once `state` stands on it. */
const STEP = (state: "left" | "taken" = "left"): [string, string][] => [["Publish the page.", state]];

const readsHead = (worktree: string, path: string, commit = "HEAD"): string => git(worktree, "show", `${commit}:${path}`);
const recorded = (worktree: string) => readDecisionRecord(readsHead(worktree, DECISIONS));
const steps = (worktree: string) => recorded(worktree).steps.map(({ does, state }) => [does, state]);
/** How many refused calls the head's record of them holds. */
const refusedCalls = (worktree: string): number => readRefusals(readsHead(worktree, `${DIRECTORY}/trail/refusals.md`)).refusals.length;
/** The commits under a subject, the newest first. */
const under = (worktree: string, subject: string): string[] => git(worktree, "log", "--format=%H", "--fixed-strings", `--grep=${subject}`).split("\n").filter((line) => line !== "");
const keptAt = (runDir: string): string => join(runDir, "stage-commits", "1.json");
type Kept = { stage: { kind: string; startedAt: number }; texts: { path: string; after: string }[]; paths: string[]; blocks: unknown[]; applied: unknown[]; then: { asks: unknown; stops: string | null } } & Record<string, unknown>;
const readsKept = (runDir: string): Kept => JSON.parse(readFileSync(keptAt(runDir), "utf8")) as Kept;

type Client = Awaited<ReturnType<typeof client>>;
/** The chain once it runs no more. */
const ended = (c: Client) =>
  c.until(() => {
    const chain = c.workItem(1)?.chain;
    return chain != null && chain.state !== "running" ? chain : undefined;
  });

/** A copy of the stage's world with its daemon, whose chain then runs up to the stage's commit: `before` changes the world first. */
async function upTo(cut: Cut, more: { before?: (worktree: string) => void; refusing?: true; options?: Partial<Parameters<typeof standing>[2]> } = {}) {
  let sessions = 0;
  // Each session of the case has an id of its own over its daemons, as an agent's have.
  const adapter = () => noted(roles(cut.given, { session: () => ({ id: `fake-${String((sessions += 1))}`, model: "fake" }), ...(more.refusing ? { asks: (_prompt, role) => (role?.role === (cut.is === "round" ? "proofer" : "crafter") ? [OUTSIDE] : []) } : {}) }));
  const stood = await standing(cleanups, ["Cleared work"], { world: cut.is === "failure" ? settledWork : builtWork, ...(cut.is === "failure" ? { gateCommand: GATE } : {}), roleAdapter: adapter().adapter, ...more.options });
  const a = stood.workItems[0]!;
  if (cut.is === "comments") {
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, REVIEW_ALONE));
    commitAll(a.worktree, "chore: declare the work item's routing");
  }
  more.before?.(a.worktree);
  const starts = async (): Promise<void> => {
    expect(await stood.c.startChain(1)).toBe("done");
    if (cut.is !== "comments") return;
    await stood.c.until(() => (stood.c.workItem(1)?.chain?.says === reviewedSays(1) ? true : undefined));
    const end = { side: "new", line: 1 } as const;
    expect(await stood.c.asked({ type: "addLineComment", requestId: 901, workItemId: 1, source: { kind: "branch" }, path: "feature.txt", start: end, end, text: "End the greeting." })).toMatchObject({ type: "lineComments" });
    expect(await stood.c.asked({ type: "sendLineComments", requestId: 902, workItemId: 1 })).toMatchObject({ type: "lineCommentsSent", to: "chain" });
  };
  /** Another daemon on the same run folder, with a client of it and the roles of the sessions it starts. */
  const next = async () => {
    const { adapter: noting, started } = adapter();
    const daemon = await stood.start({ roleAdapter: noting });
    const c = await client(daemon, cleanups);
    await c.message("ready");
    return { c, d: daemon.d, started: () => started.map(({ role }) => role?.role) };
  };
  return { ...stood, worktree: a.worktree, item: a, starts, next };
}

/**
 * Runs a chain to the commit of the stage and leaves the worktree and the
 * kept commit as an end of the daemon at that commit leaves them, with no
 * daemon running: `then` changes them next, as a person or another cut would.
 */
async function cutAt(cut: Cut, more: Parameters<typeof upTo>[1] & { then?: (worktree: string, runDir: string) => void } = {}) {
  const on = await upTo(cut, more);
  const { worktree, runDir, made } = on;
  const [records, file] = [join(made.base, "cut"), join(made.base, "cut.json")];
  refuseOnce(worktree, cut.subject, `cp -R '${join(worktree, DIRECTORY)}' '${records}'; cp '${keptAt(runDir)}' '${file}'`);
  await on.starts();
  expect((await on.c.chain(1, "stopped")).says).toContain("the hook refuses");
  await on.d.close();
  // A commit git refused while the daemon runs is kept no longer.
  expect(existsSync(keptAt(runDir))).toBe(false);
  rmSync(join(worktree, DIRECTORY), { recursive: true });
  cpSync(records, join(worktree, DIRECTORY), { recursive: true });
  cpSync(file, keptAt(runDir));
  const from = head(worktree);
  expect(under(worktree, cut.subject)).toEqual([]);
  more.then?.(worktree, runDir);
  return { ...on, from };
}

/** Changes the text of the worktree's record of decisions, as a person's word leaves it. */
const rewrites = (change: (text: string) => string) => (worktree: string): void => writeFileSync(join(worktree, DECISIONS), change(readFileSync(join(worktree, DECISIONS), "utf8")));
/** Changes the kept commit of the run folder. */
const rekept = (change: (kept: Kept) => unknown) => (_worktree: string, runDir: string): void => writeFileSync(keptAt(runDir), JSON.stringify(change(readsKept(runDir))));
/** Puts the work item's directory back as the head holds it, as an end of the daemon before its first write leaves it. */
const nothingWritten = (worktree: string): void => {
  git(worktree, "checkout", "--quiet", "HEAD", "--", DIRECTORY);
  git(worktree, "clean", "--quiet", "-fd", "--", DIRECTORY);
};

describe("a stage cut between its session and its commit", () => {
  it.each(Object.values(CUTS))("is committed once by the next run, with its record, its step, its subject and its trailers, listed finished, with no second session, for the stage $is (S1, S13)", async (cut) => {
    const { worktree, runDir, next, from } = await cutAt(cut, { refusing: true });
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ form: 1, directory: DIRECTORY, head: from, cell: null, subject: cut.subject, refused: null, then: { asks: null, stops: null } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.says]).toEqual(["rested", expect.any(String)]);
    expect(started()).toEqual(cut.then);
    const [commit = "", ...more] = under(worktree, cut.subject);
    expect(more).toEqual([]);
    expect(commitsAfterMain(worktree).find(({ subject }) => subject === cut.subject)).toEqual({ subject: cut.subject, body: [TRAILER, ...(cut.built === undefined ? [] : [`AICD-Built-By: ${cut.built}`])].join("\n"), paths: [cut.record, DECISIONS, `${DIRECTORY}/trail/refusals.md`].sort() });
    expect(readsHead(worktree, cut.record, commit)).toBe(kept.texts.find(({ path }) => path === cut.record)?.after);
    expect(steps(worktree)).toEqual(STEP());
    expect(refusedCalls(worktree)).toBe(1);
    const stage = chain.stages.find(({ kind, startedAt }) => kind === kept.stage.kind && startedAt === kept.stage.startedAt);
    expect(stage).toMatchObject({ state: "finished", failure: null, refusals: 1 });
    expect([existsSync(keptAt(runDir)), status(worktree)]).toEqual([false, []]);
  });

  it("is committed once by the next daemon where the first one's process was ended with SIGKILL while a git hook held the commit, which the hook then refused (S1)", async () => {
    const cut = CUTS.round;
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork });
    await stood.d.close();
    const { worktree } = stood.workItems[0]!;
    await killedAt(cleanups, stood, { worktree, subject: cut.subject, roles: "leaves" });
    expect([under(worktree, cut.subject), existsSync(keptAt(stood.runDir))]).toEqual([[], true]);

    // The chain is stored as running, so the next daemon starts it again itself.
    const { adapter, started } = noted(roles(cut.given));
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    await c.chain(1, "rested");
    expect(started.map(({ role }) => role?.role)).toEqual(cut.then);
    expect([under(worktree, cut.subject).length, steps(worktree), existsSync(keptAt(stood.runDir)), status(worktree)]).toEqual([1, STEP(), false, []]);
  });

  it("stays kept over a daemon that closed while git held the commit, a second one that closed as it finished it, and a start on another branch, and is then committed once (S1, S11)", async () => {
    const cut = CUTS["fix-pass"];
    const on = await upTo(cut, { options: { commitCloseWaitMs: 0 } });
    const { worktree, runDir } = on;
    const hook = holdsCommitOf(worktree, cut.subject);
    cleanups.push(async () => {
      hook.release();
      await hook.over();
    });
    const arrived = () => until(() => (hook.held().length === 2 ? hook.held() : undefined), "the hook that holds the commit");
    await on.starts();
    const [first] = await arrived();
    await on.d.close();
    await hook.over();
    const kept = readsKept(runDir);
    expect(under(worktree, cut.subject)).toEqual([]);

    // The second daemon starts the chain itself, and finishes the commit up to the same hook.
    const second = await on.next();
    await until(() => (hook.held().length === 2 && hook.held()[0] !== first ? true : undefined), "the hook that holds the finished commit");
    await second.d.close();
    await hook.over();
    expect([second.started(), under(worktree, cut.subject), readsKept(runDir)]).toEqual([[], [], kept]);

    hook.release();
    const branch = branchOf(on.item);
    git(worktree, "switch", "--quiet", "--create", "aside");
    const third = await on.next();
    await third.c.until(() => (third.c.workItem(1)?.chain?.says.includes(`not on the branch ${branch}`) ? true : undefined));
    expect([third.started(), readsKept(runDir)]).toEqual([[], kept]);
    git(worktree, "switch", "--quiet", branch);
    expect(await third.c.startChain(1)).toBe("done");
    expect(await ended(third.c)).toMatchObject({ state: "rested" });
    expect([third.started(), under(worktree, cut.subject).length, steps(worktree), existsSync(keptAt(runDir))]).toEqual([cut.then, 1, STEP(), false]);
  });

  const reversedFirst = (worktree: string): void => {
    write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY));
    write(worktree, DECISIONS, withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), 1, "Start from the release."));
    commitAll(worktree, "chore: declare the work item's routing");
    writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".env\n");
  };
  const writesEnv: Cut = { ...CUTS["fix-pass"], given: { crafter: leaving((cwd, prompt) => (write(cwd, ".env", "TOKEN=local\n"), fixes(cwd, prompt))) } };
  it.each([
    ["none", nothingWritten],
    ["the pass's record alone", (worktree: string) => (git(worktree, "checkout", "--quiet", "HEAD", "--", DECISIONS), rmSync(join(worktree, DIRECTORY, "trail", "refusals.md")))],
    ["each", () => undefined],
  ])("holds the record, the step, the mark of an edited `.env` file, the row of a refused call and the reversal it took in once each, where %s of its writes was done (S2)", async (_which, then) => {
    const { worktree, next, from } = await cutAt(writesEnv, { before: reversedFirst, refusing: true, then });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    await ended(c);
    expect(started()).not.toContain("crafter");
    const { decisions } = recorded(worktree);
    expect(decisions.map(({ kind, state }) => [kind, state])).toEqual([["default", { is: "applied", commit: from, message: "Start from the release." }], ["local", { is: "decided" }]]);
    expect(steps(worktree)).toEqual(STEP());
    expect(refusedCalls(worktree)).toBe(1);
    expect(readsHead(worktree, ROUND).match(/^verdict: fixed /gmu)).toHaveLength(1);
    expect(c.workItem(1)?.decisions).toMatchObject([{ id: 1, state: "applied" }, { id: 3 }]);
    expect([under(worktree, writesEnv.subject).length, status(worktree)]).toEqual([1, []]);
  });

  it("is committed no second time where its commit had landed before the daemon ended, though a later commit changed its record, and the chain goes on (S3)", async () => {
    const cut = CUTS.round;
    const { worktree, runDir, next } = await cutAt(cut, { then: (at) => (git(at, "add", DIRECTORY), git(at, "commit", "--quiet", "-m", `${cut.subject}\n\n${TRAILER}`), writeFileSync(join(at, ROUND), `${readFileSync(join(at, ROUND), "utf8")}Read again by a person.\n`), commitAll(at, "docs: note a second reading")) });
    const landed = under(worktree, cut.subject);
    const { c } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([under(worktree, cut.subject), steps(worktree), existsSync(keptAt(runDir))]).toEqual([landed, STEP(), false]);
    expect(chain.stages[0]).toMatchObject({ kind: "round", state: "finished", failure: null });
  });

  it("gets one ruling on the question it asked, and stops the chain with its own sentence where it left a finding open (S4, S13)", async () => {
    let asked = 0;
    const question = askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." });
    const asks: Cut = { ...CUTS["fix-pass"], given: { crafterSays: () => ((asked += 1) === 1 ? `The pass met a question.\n\n${question}` : "The pass is done.") } };
    const on = await cutAt(asks);
    expect(readsKept(on.runDir).then).toMatchObject({ asks: { asked: "fix-pass", round: 1, questions: [{ asks: "May the pass change the protocol?" }] }, stops: null });
    const { c, started } = await on.next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual(["orchestrator", "proofer", "inspector"]);
    expect(recorded(on.worktree).decisions.map(({ decided }) => decided)).toEqual(["The frame answers question 1."]);

    const open: Cut = { ...CUTS["fix-pass"], given: { proofer: (given) => (given.round === 1 ? linedRecord(given.heading, given.target, [1, 2]) : clean(given)), crafter: (cwd) => closesBlock(1, `fixed ${commitFix(cwd)}`) } };
    const left = await cutAt(open);
    const { stops } = readsKept(left.runDir).then;
    const stopped = await left.next();
    expect(await stopped.c.startChain(1)).toBe("done");
    const chain = await ended(stopped.c);
    expect(chain).toMatchObject({ state: "stopped", says: expect.stringContaining(String(stops)) as string });
    expect(chain.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", failure: stops });
    expect([stopped.started(), under(left.worktree, open.subject).length, existsSync(keptAt(left.runDir))]).toEqual([[], 1, false]);
  });

  it("keeps the person's word on its step, once, where they marked it taken before the chain ran, in the worktree alone or in a commit that carried the record first (S5)", async () => {
    const cut = CUTS.round;
    const loose = await cutAt(cut, { then: rewrites((text) => withStepTaken(text, 1)) });
    const first = await loose.next();
    expect(await first.c.startChain(1)).toBe("done");
    await ended(first.c);
    expect([steps(loose.worktree), first.started(), under(loose.worktree, cut.subject).length]).toEqual([STEP("taken"), cut.then, 1]);

    const carried = await cutAt(cut);
    const second = await carried.next();
    expect(await second.c.asked({ type: "markStepTaken", requestId: 1, workItemId: 1, stepId: 1 })).toMatchObject({ type: "done" });
    await until(() => (git(carried.worktree, "log", "-1", "--format=%s").trim() === "chore: record that the person took step 1" ? true : undefined), "the commit of the person's word");
    expect(await second.c.startChain(1)).toBe("done");
    await ended(second.c);
    expect([steps(carried.worktree), second.started(), under(carried.worktree, cut.subject).length, existsSync(keptAt(carried.runDir)), status(carried.worktree)]).toEqual([STEP("taken"), cut.then, 1, false, []]);
  });

  it("is committed on the head as it stands where the branch gained a commit, with its step once under the next id where another block took its own, though a daemon closed as it finished it (S6)", async () => {
    const cut = CUTS.round;
    const { worktree, next } = await cutAt(cut, {
      options: { commitCloseWaitMs: 0 },
      then: (at) => {
        nothingWritten(at);
        write(at, DECISIONS, withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "person" }));
        commitAll(at, "docs: decide the base");
      },
    });
    const moved = head(worktree);
    const hook = holdsCommitOf(worktree, cut.subject);
    cleanups.push(async () => {
      hook.release();
      await hook.over();
    });
    const closing = await next();
    expect(await closing.c.startChain(1)).toBe("done");
    await until(() => (hook.held().length === 2 ? true : undefined), "the hook that holds the finished commit");
    await closing.d.close();
    await hook.over();
    hook.release();
    const { c, started } = await next();
    // The chain is stored as running, so this daemon starts it again itself.
    await c.chain(1, "rested");
    const [commit = ""] = under(worktree, cut.subject);
    expect(git(worktree, "rev-parse", `${commit}~1`).trim()).toBe(moved);
    const { decisions, steps: left } = recorded(worktree);
    expect([decisions.map(({ id }) => id), left.map(({ id, does }) => [id, does])]).toEqual([[1], [[2, "Publish the page."]]]);
    expect(started()[0]).not.toBe("proofer");
  });
});

describe("a kept commit that does not count", () => {
  /** The next daemon's chain on the cut world, once it ended. */
  async function again(more: NonNullable<Parameters<typeof cutAt>[1]>) {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const on = await cutAt(CUTS.round, more);
    said.mockClear();
    const { c, started } = await on.next();
    expect(await c.startChain(1)).toBe("done");
    await ended(c);
    return { ...on, started: started(), said: said.mock.calls.map(([line]) => String(line)).filter((line) => line.includes("the stage runs again")) };
  }

  it("is removed, and the stage runs again, where its stage is not the newest the chain lists, where it does not read or is another build's, where the branch was rewritten and where another text stands at its record (S12)", async () => {
    const cases: [NonNullable<Parameters<typeof cutAt>[1]>["then"], RegExp | null][] = [
      [rekept((kept) => ({ ...kept, stage: { ...kept.stage, startedAt: kept.stage.startedAt - 1 } })), null],
      [rekept((kept) => ({ ...kept, form: 2 })), /does not read/u],
      [rekept((kept) => ({ ...kept, head: "0".repeat(40) })), /the branch no longer holds 0000000/u],
      [(worktree) => writeFileSync(join(worktree, ROUND), "Another text.\n"), /round-1\.md holds another text/u],
    ];
    for (const [then, why] of cases) {
      const { worktree, runDir, started, said } = await again({ then });
      expect([started[0], existsSync(keptAt(runDir)), under(worktree, CUTS.round.subject).length]).toEqual(["proofer", false, 1]);
      expect(said).toEqual(why === null ? [] : [expect.stringMatching(why)]);
    }
  });

  it("is removed, and the stage runs again in that start, where git refuses the finished commit", async () => {
    const { worktree, runDir, started, said } = await again({ then: (at) => refuseOnce(at, CUTS.round.subject) });
    expect([started[0], existsSync(keptAt(runDir)), under(worktree, CUTS.round.subject).length]).toEqual(["proofer", false, 1]);
    expect(said).toEqual([expect.stringMatching(/git refused it: the hook refuses/u)]);
  });

  it("is not kept where the run folder refuses the file: the stage commits as it would, and the log says why (S14)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const cut = CUTS.round;
    const on = await upTo(cut);
    writeFileSync(join(on.runDir, "stage-commits"), "a file where the folder stands");
    await on.starts();
    expect(await ended(on.c)).toMatchObject({ state: "rested" });
    expect([under(on.worktree, cut.subject).length, steps(on.worktree)]).toEqual([1, STEP()]);
    expect(said.mock.calls.map(([line]) => String(line)).filter((line) => line.includes(cut.subject))).toEqual([expect.stringMatching(/is not kept until it stands, so an end of the daemon meanwhile runs its stage again: /u)]);
  });

  it("goes with its work item (S15)", async () => {
    const { runDir, next } = await cutAt(CUTS.round);
    const { c } = await next();
    const loss = await c.asked({ type: "readLoss", requestId: 1, id: 1 });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect(existsSync(keptAt(runDir))).toBe(true);
    expect((await c.asked({ type: "deleteWorkItem", requestId: 2, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(existsSync(keptAt(runDir))).toBe(false);
  });
});
