// layer: daemon
// The questions a stage asked that then failed on what it left (#2009), over
// the chain of a daemon: the commit of the record of decisions that holds
// them, once, for each kind of stage that asks, their ruling as the first
// stage of the next start, and what stands where git refuses that commit,
// where the worktree takes none, where a build changed the record itself and
// where the daemon's process ends at it. A stage whose own commit git refused
// twice stands here too, since its questions are then committed without it.
// The questions of a stage that finished are `chain-stage-questions.test.ts`'s,
// what a take-back leaves of a kept commit is `cut-commit.test.ts`'s, and the
// decision of a failed stage's edits of the machine is
// `chain-run-files.test.ts`'s. Every session runs on the fake adapter, and no
// case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CUT_STAGE_SUBJECT, STAGE_QUESTIONS_SUBJECT } from "../src/daemon/chain/record-names";
import { readDecisionRecord, withDecision } from "../src/daemon/decision-record-text";
import { asksInRoundOne, askBlock, builds, clean, fixes, framedForBuild, noted, planOf, roles, type CrafterWork } from "./chain-roles";
import { client, standing } from "./chain-run";
import { type Cleanups, commitAll, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { holdsCommitOf, killedAt } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, cutStages, ended, keptAt, readsKept, recorded, under } from "./cut-stages";
import { git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { builtWork, upTo } = cutStages(cleanups, []);

const STORE = "Which store holds the drafts?";
const ASKS = askBlock({ asks: STORE, grounds: "The frame names none." });
/** The file a stage leaves outside the work item's directory, which no commit holds, with its text. */
const [LOOSE, TEXT] = ["notes.txt", "kept as it is\n"];
const OUTSIDE = `the worktree holds a change no commit holds outside the work item's directory, at ${LOOSE}`;
/** What a commit of the record of decisions alone holds. */
const ALONE = [DECISIONS];

/** A crafter whose sessions do, in turn, each of the works given, and the last one from then on. */
const inTurn = (...works: CrafterWork[]): CrafterWork => {
  let ran = 0;
  return (cwd, prompt) => works[Math.min((ran += 1), works.length) - 1]?.(cwd, prompt);
};
/** A work that asks the question after what it does and leaves the loose file. */
const leavesLoose = (work: CrafterWork): CrafterWork => (cwd, prompt) => {
  const said = work(cwd, prompt) ?? "";
  write(cwd, LOOSE, TEXT);
  return `${said}\n${ASKS}`;
};
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
const buildsWith = (crafter: CrafterWork): Cut => ({ is: "build", given: { proofer: clean, crafter }, subject: "chore: record phase 1 of the build", record: "", then: [], from: (item) => void framedForBuild(item, planOf([""])) });

/** The questions a text of the record holds, by what each asks. */
const askedIn = (text: string): string[] => readDecisionRecord(text).stageQuestions.map(({ asks }) => asks);
const asked = (worktree: string): string[] => askedIn(git(worktree, "show", `HEAD:${DECISIONS}`));
const loose = (worktree: string): string => readFileSync(join(worktree, DECISIONS), "utf8");
/** The id each ruling at the head names. */
const ruled = (worktree: string): string[] => {
  const { decisions, steps } = recorded(worktree);
  return [...decisions, ...steps].flatMap(({ grounds }) => /^On question (\d+): /u.exec(grounds)?.[1] ?? []);
};
/** The paths of each commit that holds a stage's questions alone, the oldest first. */
const alone = (worktree: string): string[][] => commitsAfterMain(worktree).filter(({ subject }) => subject === STAGE_QUESTIONS_SUBJECT).map(({ paths }) => paths);
type Client = Awaited<ReturnType<typeof client>>;
/** The kinds of the stages the chain ran once it no longer runs, after the first `from` of them. */
const next = async (c: Client, from: number): Promise<string[]> => {
  await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > from ? true : undefined));
  return (await ended(c)).stages.slice(from).map(({ kind, state }) => `${kind} ${state}`);
};

describe("the questions of a stage that failed (#2009)", () => {
  it("stand in one commit of the record alone where a fix pass left a file no commit holds, which keeps its bytes; the next start rules on them before the pass runs again, whose same question gets no second block and no second ruling (S1, S3)", async () => {
    const { c, worktree, starts } = await upTo(passes(inTurn(leavesLoose(fixes), (cwd, prompt) => `${fixes(cwd, prompt) ?? ""}\n${ASKS}`)));
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect([stopped.says, stopped.stages.at(-1)?.state]).toEqual([`The fix pass of round 1 failed: ${OUTSIDE}.`, "failed"]);
    expect([alone(worktree), commitsAfterMain(worktree).at(-1)?.subject, asked(worktree)]).toEqual([[ALONE], STAGE_QUESTIONS_SUBJECT, [STORE]]);
    expect([status(worktree), readFileSync(join(worktree, LOOSE), "utf8")]).toEqual([[`?? ${LOOSE}`], TEXT]);
    rmSync(join(worktree, LOOSE));
    expect(await c.startChain(1)).toBe("done");
    expect((await next(c, stopped.stages.length)).slice(0, 3)).toEqual(["ruling finished", "fix-pass finished", "round finished"]);
    expect([alone(worktree), asked(worktree), ruled(worktree), status(worktree)]).toEqual([[ALONE], [STORE], ["1"], []]);
  });

  let round = "";
  it.each<[string, Cut, string]>([
    ["a round that left a file no commit holds", { ...CUTS.round, given: { proofer: (given) => (write(round, LOOSE, TEXT), `${ASKS}\n${clean(given)}`) } }, `Review round 1 failed: ${OUTSIDE}.`],
    ["a round whose answer holds no record", { ...CUTS.round, given: { proofer: () => ASKS } }, "Review round 1 failed: "],
    ["a build that wrote its phase record and left a file no commit holds", buildsWith(inTurn(leavesLoose(builds), () => "")), `The build of phase 1 failed: ${OUTSIDE}.`],
    ["a fix pass that rewrote the branch's head", passes((cwd) => (git(cwd, "commit", "--quiet", "--amend", "-m", "chore: record review round 1, again"), ASKS)), "The fix pass of round 1 failed: the worktree's head "],
  ])("stand in one commit of the record alone, on the head as it stands, and are ruled on first at the next start, for %s (S2)", async (what, cut, says) => {
    // A proofer's answer is not given the worktree, so the round's is named before the chain starts.
    const { c, worktree, starts } = await upTo(cut, { before: (at) => (round = at, undefined) });
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.says).toContain(says);
    expect([alone(worktree), commitsAfterMain(worktree).at(-1)?.subject, asked(worktree)]).toEqual([[ALONE], STAGE_QUESTIONS_SUBJECT, [STORE]]);
    if (what.startsWith("a round that left")) rmSync(join(worktree, LOOSE));
    expect(await c.startChain(1)).toBe("done");
    expect((await next(c, stopped.stages.length))[0]).toBe("ruling finished");
    expect([asked(worktree), ruled(worktree)]).toEqual([[STORE], ["1"]]);
  });

  it("get no commit of their own where git refused the stage's, which is kept, and, where git refuses that commit again, stand in the commit that says why the stage runs again, with one ruling before it (S3, S5)", async () => {
    const { c, runDir, worktree, starts } = await upTo(passes((cwd, prompt) => `${fixes(cwd, prompt) ?? ""}\n${ASKS}`));
    const { subject } = CUTS["fix-pass"];
    refuseOnce(worktree, subject);
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect([alone(worktree), readsKept(runDir).blocks]).toEqual([[], [expect.objectContaining({ is: "ask" })]]);
    refuseOnce(worktree, subject);
    expect(await c.startChain(1)).toBe("done");
    expect((await next(c, stopped.stages.length)).slice(0, 2)).toEqual(["ruling finished", "fix-pass finished"]);
    const [said = "", ...more] = under(worktree, CUT_STAGE_SUBJECT);
    expect([more, askedIn(git(worktree, "show", `${said}:${DECISIONS}`))]).toEqual([[], [STORE]]);
    expect([alone(worktree), asked(worktree), ruled(worktree), status(worktree)]).toEqual([[], [STORE], ["1"], []]);
  });

  it("stand in the worktree's record where a hook refuses their commit, with the stage's own sentence and a line of the log, and in the next commit of the record; a build's next start is refused over that file until the person commits it (S6)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const cut of [passes(inTurn(leavesLoose(fixes), fixes)), buildsWith(inTurn(leavesLoose(builds), builds))]) {
      const { c, runDir, worktree, starts } = await upTo(cut);
      refuseOnce(worktree, STAGE_QUESTIONS_SUBJECT);
      await starts();
      const stopped = await c.chain(1, "stopped");
      expect(stopped.says).toBe(`${cut.is === "build" ? "The build of phase 1" : "The fix pass of round 1"} failed: ${OUTSIDE}.`);
      expect([alone(worktree), askedIn(loose(worktree)), existsSync(keptAt(runDir))]).toEqual([[], [STORE], false]);
      expect(logged).toHaveBeenLastCalledWith(expect.stringMatching(/^what a failed stage of work item 1 asked or changed on the machine was not committed to its record: .*the hook refuses/u));
      rmSync(join(worktree, LOOSE));
      expect(await c.startChain(1)).toBe("done");
      let from = stopped.stages.length;
      if (cut.is === "build") {
        const refused = `the worktree holds a change no commit holds to a record the build does not write, at ${DECISIONS}`;
        await c.until(() => (c.workItem(1)?.chain?.state === "stopped" && c.workItem(1)?.chain?.says.includes(refused) ? true : undefined));
        expect(c.workItem(1)?.chain?.stages).toHaveLength(from);
        commitAll(worktree, "docs: keep the question");
        expect(await c.startChain(1)).toBe("done");
      } else from += 1;
      expect((await next(c, from))[0]).toBe("ruling finished");
      expect([asked(worktree), ruled(worktree), status(worktree)]).toEqual([[STORE], ["1"], []]);
    }
  });

  it("stay kept where the worktree stands on another branch as the stage ends, and are committed by the next start, whatever became of the worktree's record (S6)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { c, runDir, worktree, starts } = await upTo(passes(inTurn((cwd, prompt) => (git(cwd, "switch", "--quiet", "--create", "aside"), leavesLoose(() => "")(cwd, prompt)), fixes)));
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect([alone(worktree), existsSync(keptAt(runDir))]).toEqual([[], true]);
    git(worktree, "checkout", "--quiet", "HEAD", "--", ".");
    git(worktree, "clean", "--quiet", "-fd");
    git(worktree, "switch", "--quiet", branch);
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => (alone(worktree).length > 0 && c.workItem(1)?.chain?.state === "stopped" ? true : undefined));
    expect([c.workItem(1)?.chain?.says, asked(worktree), existsSync(keptAt(runDir))]).toEqual([stopped.says, [STORE], false]);
    expect(await c.startChain(1)).toBe("done");
    expect((await next(c, stopped.stages.length)).slice(0, 2)).toEqual(["ruling finished", "fix-pass finished"]);
    expect([alone(worktree), ruled(worktree)]).toEqual([[ALONE], ["1"]]);
  });

  it("are written beside the change a build left in the record of decisions and committed by nobody but the person, so Owlery commits no edit a session made there (S7)", async () => {
    const edits: CrafterWork = (cwd) => {
      const text = existsSync(join(cwd, DECISIONS)) ? loose(cwd) : "";
      writeFileSync(join(cwd, DECISIONS), withDecision(text, { kind: "chosen", decided: "The session's own.", grounds: "It wrote it.", by: "crafter" }));
      return ASKS;
    };
    const { c, worktree, starts } = await upTo(buildsWith(edits));
    await starts();
    const refused = `the worktree holds a change no commit holds to a record the build does not write, at ${DECISIONS}`;
    const stopped = await c.chain(1, "stopped");
    expect(stopped.says).toBe(`The build of phase 1 failed: ${refused}.`);
    const { decisions, stageQuestions } = readDecisionRecord(loose(worktree));
    expect([decisions.map(({ decided }) => decided), stageQuestions.map(({ asks }) => asks)]).toEqual([["The session's own."], [STORE]]);
    expect([alone(worktree), status(worktree).length]).toEqual([[], 1]);
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => (c.workItem(1)?.chain?.state === "stopped" && c.workItem(1)?.chain?.says !== stopped.says ? true : undefined));
    expect([c.workItem(1)?.chain?.stages.length, c.workItem(1)?.chain?.says]).toEqual([stopped.stages.length, expect.stringContaining(refused)]);
  });

  it("are committed once by the next daemon, which starts the chain itself, where the first one closed while git held their commit, and that chain ends at the stage's own failure", async () => {
    const { c, d, runDir, worktree, starts, next: again } = await upTo({ ...CUTS.round, given: { proofer: () => ASKS } }, { options: { commitCloseWaitMs: 0 } });
    const hook = holdsCommitOf(worktree, STAGE_QUESTIONS_SUBJECT);
    cleanups.push(async () => {
      hook.release();
      await hook.over();
    });
    await starts();
    await until(() => (hook.held().length === 2 ? true : undefined), "the hook that holds the commit");
    // The stage is not said to have failed while its questions are uncommitted.
    expect(c.workItem(1)?.chain?.stages.map(({ state }) => state)).toEqual(["working"]);
    await d.close();
    await hook.over();
    expect([alone(worktree), readsKept(runDir).then.stops]).toEqual([[], expect.any(String)]);
    hook.release();
    const second = await again();
    await second.c.until(() => (second.c.workItem(1)?.chain?.says.startsWith("Review round 1 failed: ") ? true : undefined));
    expect([alone(worktree), asked(worktree), second.started(), status(worktree), existsSync(keptAt(runDir))]).toEqual([[ALONE], [STORE], [], [], false]);
  });

  it.each<[string, true | undefined]>([["before their commit stood", undefined], ["once their commit stood", true]])("are committed once by the next daemon, with no session and the stage's own failure, where the first one's process was ended with SIGKILL %s, and are ruled on at the start after it", async (_when, stands) => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork });
    await stood.d.close();
    const { worktree } = stood.workItems[0]!;
    await killedAt(cleanups, stood, { worktree, subject: STAGE_QUESTIONS_SUBJECT, roles: "fails", ...(stands === undefined ? {} : { stands }) });
    expect(alone(worktree)).toEqual(stands ? [ALONE] : []);

    const { adapter, started } = noted(roles(asksInRoundOne()));
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    // The chain is stored as running, so the next daemon starts it again itself, from a stage it first lists as ended with the first one.
    const stopped = await c.until(() => {
      const chain = c.workItem(1)?.chain;
      return chain?.state === "stopped" && chain.says.startsWith("Review round 1 failed: ") ? chain : undefined;
    });
    expect([stopped.stages.map(({ kind, state }) => `${kind} ${state}`), started]).toEqual([["round failed"], []]);
    expect([alone(worktree), asked(worktree).length, status(worktree), existsSync(keptAt(stood.runDir))]).toEqual([[ALONE], 1, [], false]);
    expect(await c.startChain(1)).toBe("done");
    expect((await next(c, 1)).slice(0, 2)).toEqual(["ruling finished", "round finished"]);
    // The round that runs again asks the same, which gets no second block.
    expect([alone(worktree), asked(worktree).length, ruled(worktree)]).toEqual([[ALONE], 1, ["1"]]);
  });
});
