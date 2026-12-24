// layer: daemon
// The commit of a stage's record that the daemon's end cut (#1940): the
// chain's next run finishes it from what the daemon kept in its run folder
// (`cut-commit.ts#finishCut`), with the stage's step once and no second
// session, for the stages of `cut-stages.ts#CUTS`. One case ends a daemon in
// a process of its own (`cut-daemon-run.ts`) with `SIGKILL` while a git hook
// holds the commit, and one closes the daemon there. The others copy the
// work item's directory and the kept commit in the hook, as the daemon left
// them when it asked git for the commit, let the hook refuse, close the
// daemon, and put that copy back, which is what such an end leaves
// (`cut-stages.ts#cutStages`). Each then starts another daemon on the same
// run folder. The frame's cut commits stand in `chain-frame-cut.test.ts`, a
// build's in `chain-build-cut.test.ts`, the inspection's in
// `chain-inspection-cut.test.ts` and a merge pass's in
// `chain-merge-cut.test.ts`. The kept file's form stands in `stage-commit-kept.test.ts`, a
// commit that is refused in `chain-stage-refused.test.ts`, and one that
// cannot be finished in `cut-commit.test.ts`. Every session runs on the fake
// adapter, and no case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { withDecision, withReversal, withStepTaken } from "../src/daemon/decision-record-text";
import { askBlock, clean, closesBlock, commitFix, fixes, linedRecord, noted, roles } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { holdsCommitOf, killedAt } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, ROUND, STEP, cutStages, ended, keptAt, leaving, nothingWritten, readsHead, readsKept, recorded, refusedCalls, rewrites, steps, under } from "./cut-stages";
import { branchOf, git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { builtWork, upTo, cutAt } = cutStages(cleanups);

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
