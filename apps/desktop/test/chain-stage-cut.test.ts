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
// run folder. What changed in the worktree or on the branch between the two
// stands in `chain-stage-cut-worktree.test.ts`. The frame's cut commits stand
// in `chain-frame-cut.test.ts`, a build's in `chain-build-cut.test.ts`, the
// inspection's in `chain-inspection-cut.test.ts` and a merge pass's in
// `chain-merge-cut.test.ts`. The kept file's form stands in
// `stage-commit-kept.test.ts`, a commit that is refused in
// `chain-stage-refused.test.ts`, and one that cannot be finished in
// `cut-commit.test.ts`. Every session runs on the fake adapter, and no case
// starts an agent.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { askBlock, clean, closesBlock, commitFix, linedRecord, noted, roles } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, TRAILER, commitsAfterMain, head, status } from "./chain-work-item";
import { holdsCommitOf, killedAt } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, STEP, cutStages, ended, keptAt, readsHead, readsKept, recorded, refusedCalls, steps, under } from "./cut-stages";
import { branchOf, git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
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
});
