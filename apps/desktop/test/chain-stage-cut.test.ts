// layer: daemon
// The commit of a stage's record that the daemon's end cut (#1940): the
// chain's next run finishes it from what the daemon kept in its run folder
// (`cut-commit.ts#finishCut`), with the stage's step once and no second
// session, for the stages of `cut-stages.ts#CUTS`. One case ends a daemon in
// a process of its own (`cut-daemon-run.ts`) with `SIGKILL` while a signing program
// holds the commit, and one closes the daemon there. The others copy the
// work item's directory and the kept commit in the signing program, as the daemon left
// them when it asked git for the commit, let the signing program refuse, close the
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
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { STAGE_QUESTIONS_SUBJECT } from "../src/daemon/chain/record-names";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { REVIEW_ALONE, WHOLE_TO_BRANCH, askBlock, clean, closesBlock, commitFix, linedRecord, noted, roles } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, TRAILER, commitsAfterMain, status } from "./chain-work-item";
import { holdsCommitOf, killedAt } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, LEAVES, STEP, cutStages, ended, keptAt, readsHead, readsKept, recorded, refusedCalls, rewrites, steps, under } from "./cut-stages";
import { branchOf, git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { builtWork, upTo, cutAt } = cutStages(cleanups, ["settled"], { built: REVIEW_ALONE, settled: WHOLE_TO_BRANCH });
/** The sessions the chain starts once the stage's commit stands, on the route of its world: the review alone reaches no inspector. */
const thenOn = (cut: Cut): string[] => (cut.world === undefined ? cut.then.filter((role) => role !== "inspector") : cut.then);

describe("a stage cut between its session and its commit", () => {
  it.each(Object.values(CUTS))("is committed once by the next run, with its record, its step, its subject and its trailers, listed finished, with no second session, for the stage $is (S1, S13)", async (cut) => {
    const { worktree, runDir, next, from } = await cutAt(cut, { refusing: true });
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ form: 3, directory: DIRECTORY, head: from, cell: null, subject: cut.subject, refused: null, then: { asks: null, stops: null } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.says]).toEqual(["rested", expect.any(String)]);
    expect(started()).toEqual(thenOn(cut));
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

  it("is committed once by the next daemon where the first one's process was ended with SIGKILL while a signing program held the commit, which the signing program then refused (S1)", async () => {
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
    expect(started.map(({ role }) => role?.role)).toEqual(thenOn(cut));
    expect([under(worktree, cut.subject).length, steps(worktree), existsSync(keptAt(stood.runDir)), status(worktree)]).toEqual([1, STEP(), false, []]);
  });

  /** The fix pass's chain up to its commit, which a signing program holds as the daemon closes: the hold with the process that held git, the commit kept then, and the daemon that comes next. */
  async function closedInCommit() {
    const cut = CUTS["fix-pass"];
    const on = await upTo(cut, { options: { commitCloseWaitMs: 0 } });
    const { worktree, runDir } = on;
    const hold = holdsCommitOf(worktree, cut.subject);
    cleanups.push(async () => {
      hold.release();
      await hold.over();
    });
    await on.starts();
    const [first] = await on.c.until(() => (hold.held().length === 2 ? hold.held() : undefined));
    await on.d.close();
    await hold.over();
    const kept = readsKept(runDir);
    expect(under(worktree, cut.subject)).toEqual([]);
    return { ...on, cut, hold, first, kept };
  }

  it("stays kept over a daemon that closed while git held the commit and a second one that closed as it finished it (S1, S11)", async () => {
    const { cut, worktree, runDir, hold, first, kept, next } = await closedInCommit();
    // The second daemon starts the chain itself, and finishes the commit up to the same hold.
    const second = await next();
    await until(() => (hold.held().length === 2 && hold.held()[0] !== first ? true : undefined), "the signing program that holds the finished commit");
    await second.d.close();
    await hold.over();
    expect([second.started(), under(worktree, cut.subject), readsKept(runDir)]).toEqual([[], [], kept]);
  });

  it("stays kept over a daemon that closed while git held the commit and the next one's start on another branch, and is then committed once (S1, S11)", async () => {
    const { cut, item, worktree, runDir, hold, kept, next } = await closedInCommit();
    hold.release();
    const branch = branchOf(item);
    git(worktree, "switch", "--quiet", "--create", "aside");
    const { c, started } = await next();
    await c.until(() => (c.workItem(1)?.chain?.says.includes(`not on the branch ${branch}`) ? true : undefined));
    expect([started(), readsKept(runDir)]).toEqual([[], kept]);
    git(worktree, "switch", "--quiet", branch);
    expect(await c.startChain(1)).toBe("done");
    expect(await ended(c)).toMatchObject({ state: "rested" });
    expect([started(), under(worktree, cut.subject).length, steps(worktree), existsSync(keptAt(runDir))]).toEqual([thenOn(cut), 1, STEP(), false]);
  });

  it("gets one ruling on the question it asked (S4, S13)", async () => {
    let asked = 0;
    const question = askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." });
    const asks: Cut = { ...CUTS["fix-pass"], given: { crafterSays: () => ((asked += 1) === 1 ? `The pass met a question.\n\n${question}` : "The pass is done.") } };
    const on = await cutAt(asks);
    expect(readsKept(on.runDir)).toMatchObject({ blocks: [{ is: "ask", text: expect.stringContaining("asks: May the pass change the protocol?") as string }], then: { asks: null, stops: null } });
    const { c, started } = await on.next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual(["orchestrator", "proofer"]);
    const { stageQuestions, decisions } = recorded(on.worktree);
    expect(stageQuestions.map(({ id, asks: asking, by, at }) => [id, asking, by, at])).toEqual([[1, "May the pass change the protocol?", "crafter", { stage: "fix-pass", number: 1 }]]);
    expect(decisions.map(({ decided, grounds }) => [decided, grounds])).toEqual([["The frame answers question 1.", "On question 1: Read in `frame/design.md`."]]);
    // The finished commit holds the question, so the ruling's own commit is the next.
    expect(readsHead(on.worktree, DECISIONS, under(on.worktree, asks.subject)[0])).toContain("ask: 1\n");
  });

  it("stops the chain with its own sentence where it left a finding open (S4, S13)", async () => {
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

  it.each([
    ["where the commit was not made, which then holds them", false],
    ["where that commit stood, in a commit of the questions alone", true],
  ] as const)("gets one ruling on each question an earlier build kept beside its blocks, %s (#1969, Q13)", async (_where, stood) => {
    const question = askBlock({ asks: "May the pass change the protocol?", grounds: "The frame names no such change." });
    const cut: Cut = { ...CUTS["fix-pass"], given: { crafter: (cwd) => `${closesBlock(1, `fixed ${commitFix(cwd)}`)}\n${LEAVES}\n${question}` } };
    const { worktree, runDir, next } = await cutAt(cut, {
      then: (at, folder) => {
        // An earlier build wrote the step into the record and no question, and kept the question under `then`.
        const { form: _form, blocks, then: _then, ...rest } = readsKept(folder);
        writeFileSync(keptAt(folder), JSON.stringify({ ...rest, form: 1, applied: [], blocks: blocks.slice(0, 1), then: { asks: { asked: "fix-pass", round: 1, questions: [{ asks: "May the pass change the protocol?", grounds: "The frame names no such change.", options: [], default: null }] }, stops: null } }));
        rewrites((text) => text.slice(0, text.indexOf("```aicd\nask: ")).trimEnd() + "\n")(at);
        expect([readDecisionRecord(readFileSync(join(at, DECISIONS), "utf8")).steps.length, readFileSync(join(at, DECISIONS), "utf8").includes("ask: ")]).toEqual([1, false]);
        if (!stood) return;
        git(at, "add", "--", ...rest.paths);
        git(at, "commit", "--quiet", "-m", cut.subject, "-m", (rest.trailers as string[]).join("\n"), "--", ...rest.paths);
      },
    });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual(["orchestrator", "proofer"]);
    expect([under(worktree, cut.subject).length, under(worktree, STAGE_QUESTIONS_SUBJECT).length, steps(worktree)]).toEqual([1, stood ? 1 : 0, STEP()]);
    const { stageQuestions, decisions } = recorded(worktree);
    expect([stageQuestions.map(({ asks }) => asks), decisions.map(({ grounds }) => grounds)]).toEqual([["May the pass change the protocol?"], ["On question 2: Read in `frame/design.md`."]]);
    expect([existsSync(keptAt(runDir)), status(worktree)]).toEqual([false, []]);
  });
});
