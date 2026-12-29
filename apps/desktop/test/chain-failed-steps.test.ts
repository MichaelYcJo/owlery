// layer: daemon
// What a stage left for the person that then ended with its stage still owed
// (#2021), over the chain of a daemon: a failed stage's steps in its commit of
// the record of decisions, once and under Owlery's sign, where git refuses
// that commit, where the daemon closes at it and where nothing can be written;
// an answer of which Owlery refuses a block; a run that words the act anew;
// and a stage whose commit stood and left it owed. The questions of the same
// commit are `chain-failed-questions.test.ts`'s, what a take-back leaves of a
// kept commit is `cut-commit.test.ts`'s, and the words of the commit and of
// the sign are `stage-outcome.test.ts`'s and `answer-steps.test.ts`'s. Every
// session runs on the fake adapter, and no case starts an agent.
import { existsSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { STAGE_QUESTIONS_SUBJECT, STAGE_STEPS_SUBJECT } from "../src/daemon/chain/record-names";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { askBlock, builds, clean, fixes, framedForBuild, leavesBlock, metBlock, noted, planOf, roles, type CrafterWork } from "./chain-roles";
import { standing } from "./chain-run";
import { type Cleanups, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { holdsCommitOf } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, cutStages, ended, keepsNoCommit, keptAt, recorded, under } from "./cut-stages";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { builtWork, upTo } = cutStages(cleanups, []);

const STORE = "Which store holds the drafts?";
const ASKS = askBlock({ asks: STORE, grounds: "The frame names none." });
const PUBLISH = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
/** A `leaves:` and an `asks:` block that Owlery refuses. */
const NO_HOW = "```aicd\nleaves: Deploy the page.\ngrounds: It leaves.\n```\n";
const NO_GROUNDS = "```aicd\nasks: Which page?\n```\n";
const FOUND = metBlock("The archive loses a line.", "loses");
const FILES = "File an issue for a finding outside this work: The archive loses a line.";
/** The file a stage leaves outside the work item's directory, which no commit holds. */
const LOOSE = "notes.txt";
const OUTSIDE = `the worktree holds a change no commit holds outside the work item's directory, at ${LOOSE}`;
const signOf = (stage: string): string => `${stage} did not finish in the run that left this step, and a later run may leave the same act again in other words.`;
/** The sign of a step of the fix pass of round 1. */
const SIGN = signOf("The fix pass of round 1");

/** A crafter whose sessions do, in turn, each of the works given, and the last one from then on. */
const inTurn = (...works: CrafterWork[]): CrafterWork => {
  let ran = 0;
  return (cwd, prompt) => works[Math.min((ran += 1), works.length) - 1]?.(cwd, prompt);
};
/** A work whose answer says more after what it does. */
const also = (work: CrafterWork, says: string): CrafterWork => (cwd, prompt) => `${work(cwd, prompt) ?? ""}\n${says}`;
/** A work that leaves the loose file, over which its stage fails. */
const leavesLoose = (work: CrafterWork): CrafterWork => (cwd, prompt) => {
  write(cwd, LOOSE, "kept as it is\n");
  return work(cwd, prompt);
};
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });

/** Each step a record of decisions holds. */
const told = ({ steps }: ReturnType<typeof readDecisionRecord>): (string | null)[][] => steps.map(({ does, grounds, by, state }) => [does, grounds, by, state]);
const atHead = (worktree: string): (string | null)[][] => told(recorded(worktree));
/** The two steps of an answer that holds `PUBLISH` and `FOUND`, under the sign given. */
const both = (sign: string): string[][] => [
  ["Publish the page.", `It leaves the machine. ${sign}`, "crafter", "left"],
  [FILES, `Owlery sorted it to an issue on the word of the crafter on what it costs a person: \`loses\`. ${sign}`, "crafter", "left"],
];

describe("the steps of a stage that failed (#2021)", () => {
  it.each<[string, Cut, string]>([
    ["a fix pass", passes(leavesLoose(also(fixes, `${PUBLISH}\n${FOUND}`))), "The fix pass of round 1"],
    ["a build", { is: "build", given: { proofer: clean, crafter: leavesLoose(also(builds, `${PUBLISH}\n${FOUND}`)) }, subject: "", record: "", then: [], from: (item) => void framedForBuild(item, planOf([""])) }, "The build of phase 1"],
  ])("stand in one commit of the record alone before %s is listed as failed, by its role and with the sign, its findings among them (S1, S8)", async (_what, cut, stage) => {
    const { c, worktree, starts } = await upTo(cut);
    await starts();
    expect((await c.chain(1, "stopped")).says).toBe(`${stage} failed: ${OUTSIDE}.`);
    expect(commitsAfterMain(worktree).at(-1)).toMatchObject({ subject: STAGE_STEPS_SUBJECT, paths: [DECISIONS] });
    expect([atHead(worktree), status(worktree).some((line) => line.endsWith(DECISIONS))]).toEqual([both(signOf(stage)), false]);
  });

  it("get no second step where the next run leaves the act in the same words, and a step beside them, with no sign, where that run finishes and words it anew (S2, S9)", async () => {
    const other = leavesBlock("Deploy the page.", "`make`", "It leaves the machine.");
    const { c, worktree, starts } = await upTo(passes(inTurn(leavesLoose(also(fixes, PUBLISH)), also(fixes, `${PUBLISH}\n${other}`))));
    await starts();
    const stopped = await c.chain(1, "stopped");
    rmSync(join(worktree, LOOSE));
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    expect((await ended(c)).stages[stopped.stages.length]).toMatchObject({ kind: "fix-pass", state: "finished" });
    expect(atHead(worktree)).toEqual([["Publish the page.", `It leaves the machine. ${SIGN}`, "crafter", "left"], ["Deploy the page.", "It leaves the machine.", "crafter", "left"]]);
  });

  it("stand written in the worktree's record where a signing program refuses their commit, with the stage's own sentence (S4)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { c, runDir, worktree, starts } = await upTo(passes(leavesLoose(also(fixes, PUBLISH))));
    refuseOnce(worktree, STAGE_STEPS_SUBJECT);
    await starts();
    expect((await c.chain(1, "stopped")).says).toBe(`The fix pass of round 1 failed: ${OUTSIDE}.`);
    expect([under(worktree, STAGE_STEPS_SUBJECT), told(readDecisionRecord(readFileSync(join(worktree, DECISIONS), "utf8"))), existsSync(keptAt(runDir))]).toEqual([[], both(SIGN).slice(0, 1), false]);
  });

  it("are committed once by the next daemon, with no second session, where the first one closed while git held their commit (S4)", async () => {
    const { d, runDir, worktree, starts, next } = await upTo(passes(leavesLoose(also(fixes, `${PUBLISH}\n${FOUND}`))), { options: { commitCloseWaitMs: 0 } });
    const hold = holdsCommitOf(worktree, STAGE_STEPS_SUBJECT);
    cleanups.push(async () => {
      hold.release();
      await hold.over();
    });
    await starts();
    await until(() => (hold.held().length === 2 ? true : undefined), "the signing program that holds the commit");
    await d.close();
    await hold.over();
    expect([under(worktree, STAGE_STEPS_SUBJECT).length, existsSync(keptAt(runDir))]).toEqual([0, true]);
    hold.release();
    const second = await next();
    await second.c.until(() => (second.c.workItem(1)?.chain?.says === `The fix pass of round 1 failed: ${OUTSIDE}.` ? true : undefined));
    expect([under(worktree, STAGE_STEPS_SUBJECT).length, atHead(worktree), second.started(), existsSync(keptAt(runDir))]).toEqual([1, both(SIGN), [], false]);
  });

  it("are said to stand in no record where they can be neither committed, kept nor written, and are not where the daemon keeps their commit, though a signing program took them out of the worktree's record (S5)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    // Owlery's write goes through a partial file, so a link at its path has it write no steps.
    const unwritable: CrafterWork = (cwd, prompt) => (symlinkSync("nowhere", join(cwd, `${DECISIONS}.${String(process.pid)}`)), leavesLoose(also(fixes, PUBLISH))(cwd, prompt));
    const lost = await upTo(passes(unwritable));
    keepsNoCommit(lost.runDir);
    await lost.starts();
    expect((await lost.c.chain(1, "stopped")).says).toBe(`The fix pass of round 1 failed: ${OUTSIDE}; the steps its answer left for the person stand in no record, so read them in the session's answer.`);
    expect([under(lost.worktree, STAGE_STEPS_SUBJECT), existsSync(keptAt(lost.runDir))]).toEqual([[], false]);

    const kept = await upTo(passes(leavesLoose(also(fixes, PUBLISH))));
    refuseOnce(kept.worktree, STAGE_STEPS_SUBJECT, `rm -f '${join(kept.worktree, DECISIONS)}'`);
    await kept.starts();
    expect((await kept.c.chain(1, "stopped")).says).toBe(`The fix pass of round 1 failed: ${OUTSIDE}.`);
    expect([existsSync(join(kept.worktree, DECISIONS)), existsSync(keptAt(kept.runDir))]).toEqual([false, true]);
  });

  it.each([
    ["`leaves:`", NO_HOW, /^The fix pass of round 1 failed: the reader refuses line \d+ of its answer's step: the leaves block holds no `how:` line, and it holds one; that step stands in no record\.$/u, STAGE_QUESTIONS_SUBJECT, [STORE]],
    ["`asks:`", NO_GROUNDS, /^The fix pass of round 1 failed: the reader refuses line \d+ of its answer's question: [^;]*\.$/u, STAGE_STEPS_SUBJECT, []],
    ["`leaves:` and a refused `asks:`", `${NO_HOW}\n${NO_GROUNDS}`, /^The fix pass of round 1 failed: the reader refuses line \d+ of its answer's step: [^;]*; that step stands in no record; the reader refuses line \d+ of its answer's question: [^;]*\.$/u, STAGE_STEPS_SUBJECT, []],
  ])("stand in its commit where Owlery refuses a %s block of the answer, whose line the failure names, with the questions that read beside a refused step (S6)", async (_kind, block, says, subject, questions) => {
    const { c, worktree, starts } = await upTo(passes(also(fixes, `${PUBLISH}\n${block}\n${ASKS}\n${FOUND}`)));
    await starts();
    expect((await c.chain(1, "stopped")).says).toMatch(says);
    expect([commitsAfterMain(worktree).at(-1)?.subject, atHead(worktree), recorded(worktree).stageQuestions.map(({ asks }) => asks)]).toEqual([subject, both(SIGN), questions]);
  });
});

describe("the steps of a stage whose commit left it owed (#2021)", () => {
  it("say so where a fix pass left a finding open, and not where it closed every one (S8)", async () => {
    const { c, worktree, starts } = await upTo(passes(inTurn(() => PUBLISH, also(fixes, leavesBlock("Tell the team.", "By mail.", "They wait.")))));
    await starts();
    const stopped = await c.chain(1, "stopped");
    // The pass's own commit holds the step, so the failure over the open finding adds none (S2).
    const left = ["Publish the page.", `It leaves the machine. ${SIGN}`, "crafter", "left"];
    expect([commitsAfterMain(worktree).at(-1)?.subject, atHead(worktree)], stopped.says).toEqual([CUTS["fix-pass"].subject, [left]]);
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => ((c.workItem(1)?.chain?.stages.length ?? 0) > stopped.stages.length ? true : undefined));
    await ended(c);
    expect(atHead(worktree)).toEqual([left, ["Tell the team.", "They wait.", "crafter", "left"]]);
  });

  it("say so where a build asked and left no phase record, in the commit of its questions, and not where the build that follows closes the phase (S8)", async () => {
    const { adapter } = noted(roles({ proofer: clean, crafter: inTurn(() => `${PUBLISH}\n${ASKS}`, also(builds, leavesBlock("Tell the team.", "By mail.", "They wait."))) }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const { id, worktree } = workItems[0]!;
    framedForBuild(workItems[0]!, planOf([""]));
    expect(await c.startChain(id)).toBe("done");
    await ended(c);
    expect(atHead(worktree)).toEqual([["Publish the page.", `It leaves the machine. ${signOf("The build of phase 1")}`, "crafter", "left"], ["Tell the team.", "They wait.", "crafter", "left"]]);
  });
});
