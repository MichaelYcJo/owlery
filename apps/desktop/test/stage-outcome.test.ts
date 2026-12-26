// layer: logic
// What a chain's stage decides from the values its subject read
// (`src/daemon/stage-outcome.ts`): the rank its session waits for the machine
// with, the decision of the kind `local` an edit of a `.env` file owes, with
// the sentence of each way the file stands, the change of the record of decisions its commit carries, the stage
// as it ends, and the commit of its own that records a failed stage's
// questions and decisions. Each case calls the decision with the values it is given; which
// `.env` files a stage edited that Owlery marks is `env-files.test.ts`'s. The
// subject that reads those values and runs the stage's session, listings and
// commits in their order stands in `chain-handover.test.ts` and
// `chain-start.test.ts`.
import { describe, expect, it } from "vitest";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { type NewStageQuestion, readDecisionRecord, withStepTaken } from "../src/daemon/decision-record-text";
import { ENV_GROUNDS, SESSION_FAILED, afterFailure, envDecision, failedStageCommit, questionsOwed, sessionFailure, stageChange, stageEnded, stageRank } from "../src/daemon/stage-outcome";
import type { ChainStage } from "../src/shared/protocol-chain";
import { metBlock } from "./chain-roles";

const HEAVY = "An edit of `.env` is marked heavy by the owner's rule of 2026-11-29.";
const LOCAL = { kind: "local", decided: "The build of phase 1 ended with `.env` made since Owlery read the worktree before it; git ignores it, so no commit carries it.", grounds: ENV_GROUNDS, heavy: HEAVY, by: "owlery" } as const;
/** A second decision of the kind, as an edit of a file another program runs owes it (`run-files.test.ts`). */
const RUNS = { ...LOCAL, decided: "The build of phase 1 ended with `.mcp.json` made since Owlery read the worktree before it." } as const;
const STEP = { does: "Publish the page.", how: "`pnpm run deploy` after the merge.", grounds: "A publication leaves the machine." };
const ASKED: NewStageQuestion = { asks: "Which store?", grounds: "The frame names none.", by: "crafter", at: { stage: "build", number: 1 }, options: [], default: null };

describe("what a chain's stage decides", () => {
  it("ranks a stage's session behind the stages of chains that already ran one where its own chain started none in its run, and among them where it did", () => {
    expect([stageRank(true), stageRank(false)]).toEqual(["running-chain", "first-stage"]);
  });

  it("owes a decision of the kind `local` by the one given, heavy, naming each ignored `.env` file that was made, changed or removed in the order given, and no writer, and none where none differs or the reads gave none (S5)", () => {
    const ignored = [
      { path: ".env", is: "changed", carried: "ignored" },
      { path: "api/.env", is: "made", carried: "ignored" },
      { path: "web/.env.local", is: "removed", carried: "ignored" },
    ] as const;
    expect(envDecision(ignored, "fix-pass", 2, "owlery")).toEqual({
      kind: "local",
      decided: "The fix pass of round 2 ended with `.env` changed, `api/.env` made and `web/.env.local` removed since Owlery read the worktree before it; git ignores them, so no commit carries them.",
      grounds: "Owlery read the hash of each `.env` file of the worktree before the stage and after it, and the `.env` files that the commits made between the two reads add or change, and marks none the repository names as one it commits on purpose unless git ignores it. The reads do not say who wrote a file: the stage, the person or another program.",
      heavy: HEAVY,
      by: "owlery",
    });
    expect(envDecision([{ path: ".env", is: "made", carried: "ignored" }], "build", 1, "owlery")).toEqual(LOCAL);
    expect(envDecision([{ path: ".env", is: "made", carried: "ignored" }], "build", 1, "someone")?.by).toBe("someone");
    expect(envDecision([], "build", 1, "owlery")).toBeNull();
    expect(envDecision(null, "build", 1, "owlery")).toBeNull();
  });

  it("says of a `.env` file a commit of the branch carries that Owlery sends no such file, of one no commit carries that none does, and names each file where they stand more ways than one (S1 to S4)", () => {
    const decided = (edits: Parameters<typeof envDecision>[0]): string | undefined => envDecision(edits, "build", 1, "owlery")?.decided;
    expect(decided([{ path: ".env", is: "made", carried: "commit" }])).toBe("The build of phase 1 ended with `.env` made since Owlery read the worktree before it; a commit of the branch carries it, and Owlery sends no such file.");
    expect(decided([{ path: ".env", is: "made", carried: "none" }])).toBe("The build of phase 1 ended with `.env` made since Owlery read the worktree before it; no commit carries it.");
    expect(decided([{ path: ".env", is: "committed", carried: "commit" }, { path: ".env.local", is: "changed", carried: "commit" }])).toBe("The build of phase 1 ended with `.env` committed and `.env.local` changed since Owlery read the worktree before it; a commit of the branch carries them, and Owlery sends no such file.");
    expect(
      decided([
        { path: ".env", is: "made", carried: "commit" },
        { path: ".env.local", is: "removed", carried: "none" },
        { path: "a/.env", is: "changed", carried: "ignored" },
        { path: "b/.env", is: "made", carried: "ignored" },
      ]),
    ).toBe("The build of phase 1 ended with `.env` made, `.env.local` removed, `a/.env` changed and `b/.env` made since Owlery read the worktree before it; a commit of the branch carries `.env`, and Owlery sends no such file; no commit carries `.env.local`; git ignores `a/.env` and `b/.env`, so no commit carries them.");
  });

  it("changes the record of decisions the stage's commit carries with a step left for each action the answer leaves, by the role, then a block for each question it asks, then the `local` decision, notes that the decision was taken in only once the change writes it, and owes no change where the stage left none of them", () => {
    let taken = 0;
    const note = (): void => {
      taken += 1;
    };
    expect(stageChange([], [], "crafter", [], note)).toBeNull();

    const both = stageChange([STEP, { ...STEP, does: "Tell the team." }], [ASKED, { ...ASKED, asks: "Which\nfile?" }], "crafter", [LOCAL, RUNS], note);
    expect(taken).toBe(0);
    const record = readDecisionRecord(both?.("") ?? "");
    expect(taken).toBe(1);
    expect(record.steps).toMatchObject([
      { id: 1, ...STEP, by: "crafter", state: "left" },
      { id: 2, ...STEP, does: "Tell the team.", by: "crafter", state: "left" },
    ]);
    expect(record.stageQuestions.map(({ id, asks, by, at }) => [id, asks, by, at])).toEqual([[3, "Which store?", "crafter", ASKED.at], [4, "Which file?", "crafter", ASKED.at]]);
    expect(record.decisions).toEqual([expect.objectContaining({ id: 5, ...LOCAL, state: { is: "decided" } }), expect.objectContaining({ id: 6, ...RUNS, state: { is: "decided" } })]);

    // A stage that left only steps takes no decision in.
    expect(readDecisionRecord(stageChange([STEP], [], "proofer", [], note)?.("") ?? "").steps).toMatchObject([{ id: 1, ...STEP, by: "proofer", state: "left" }]);
    expect(taken).toBe(1);
    const alone = readDecisionRecord(stageChange([], [], "crafter", [LOCAL], note)?.("") ?? "");
    expect([alone.steps, alone.decisions, taken]).toEqual([[], [expect.objectContaining({ id: 1, ...LOCAL })], 2]);
  });

  it("leaves no step that already stands `left` in the same words, whoever left it, and leaves anew one the person marked taken, one that says otherwise what it does and one that says otherwise how", () => {
    const left = (text: string, does: string, how = STEP.how): string => stageChange([{ ...STEP, does, how, grounds: "Another reason." }], [], "proofer", [], () => undefined)?.(text) ?? "";
    const stood = left("", `${STEP.does}`);
    const states = (text: string): string[][] => readDecisionRecord(text).steps.map(({ does, how, state }) => [does, how, state]);
    expect(stageChange([STEP], [], "crafter", [], () => undefined)?.(stood)).toBe(stood);
    // The words are compared as the record holds them, on one line.
    expect(left(stood, ` ${STEP.does.replace(" the", "\nthe")} `)).toBe(stood);
    const first = [STEP.does, STEP.how];
    expect(states(left(withStepTaken(stood, 1), STEP.does))).toEqual([[...first, "taken"], [...first, "left"]]);
    expect(states(left(stood, "Publish the pages."))).toEqual([[...first, "left"], ["Publish the pages.", STEP.how, "left"]]);
    expect(states(left(stood, STEP.does, "By hand."))).toEqual([[...first, "left"], [STEP.does, "By hand.", "left"]]);
  });

  it("carries a step for each finding the answer hands over from outside the work, one whose block does not read among them, writes one that stands `left` already no second time and one the person marked taken anew, and changes nothing for an answer that hands none over (#2015 S3 to S5)", () => {
    const changed = (answer: string, text = ""): string => stageChange(metFindingsOf(answer, "proofer").steps, [], "proofer", [], () => undefined)?.(text) ?? text;
    const answer = `${metBlock("The archive loses a line.", "loses")}\n${metBlock("The banner stays.", "minor")}`;
    const first = changed(answer);
    const states = (text: string): unknown[] => readDecisionRecord(text).steps.map(({ id, does, by, state }) => [id, does, by, state]);
    const [archive, banner] = ["File an issue for a finding outside this work: The archive loses a line.", "File an issue for a finding outside this work: The banner stays."];
    expect(states(first)).toEqual([[1, archive, "proofer", "left"], [2, banner, "proofer", "left"]]);
    expect(changed(answer, first)).toBe(first);
    expect(states(changed(answer, withStepTaken(first, 2)))).toEqual([[1, archive, "proofer", "left"], [2, banner, "proofer", "taken"], [3, banner, "proofer", "left"]]);
    expect(stageChange(metFindingsOf("The round is done.", "proofer").steps, [], "proofer", [], () => undefined)).toBeNull();
  });

  it("fails a stage whose session ended other than finished, with the session's error or that the session failed, and with what `after` threw, its full stops taken off its end", () => {
    expect(sessionFailure("finished", null)).toBeNull();
    expect(sessionFailure("failed", "the agent exited with 1")).toBe("the agent exited with 1");
    expect(sessionFailure("failed", null)).toBe(SESSION_FAILED);
    expect(sessionFailure("queued", null)).toBe("the session failed");
    expect(afterFailure(new Error("The record is refused at line 3..."))).toBe("The record is refused at line 3");
    expect(afterFailure("no commit was made.")).toBe("no commit was made");
  });

  it("ends a stage finished where it has no failure and failed with it otherwise, at the end given and with the calls refused, and keeps the rest of the stage as it was listed", () => {
    const listed: ChainStage = { kind: "build", round: 1, state: "working", failure: null, startedAt: 5, endedAt: null, headlessId: 3, refusals: 0, gate: null };
    expect(stageEnded(listed, null, 9, 2)).toEqual({ ...listed, state: "finished", failure: null, endedAt: 9, refusals: 2 });
    expect(stageEnded(listed, "the session failed", 9, 0)).toEqual({ ...listed, state: "failed", failure: "the session failed", endedAt: 9, refusals: 0 });
    // A stage the usage limit ended is failed, and names the limit (#74, H1); a stage that finished names none.
    expect(stageEnded(listed, "the usage limit of System default was reached, and it resets at 14:30", 9, 0, "usage")).toEqual({ ...listed, state: "failed", failure: "the usage limit of System default was reached, and it resets at 14:30", endedAt: 9, refusals: 0, reached: "usage" });
    expect(stageEnded(listed, null, 9, 0, "usage")).toEqual({ ...listed, state: "finished", failure: null, endedAt: 9, refusals: 0 });
  });

  it("records a failed stage's questions and `local` decisions in one commit of the record of decisions alone, whose subject names the questions where it holds no decision, and owes none where it owes neither, where its own commit took the decisions in and it owes no question, or where the work item has no directory (S1, S4)", () => {
    const DIRECTORY = "agentory/threads/1795388700-cleared-work";
    const own = failedStageCommit([], [LOCAL, RUNS], false, DIRECTORY);
    expect([own?.directory, own?.files, own?.subject]).toEqual([DIRECTORY, [`${DIRECTORY}/decisions.md`], "chore: record what a failed stage changed on the machine"]);
    expect(readDecisionRecord(own?.left("") ?? "").decisions).toEqual([expect.objectContaining({ id: 1, ...LOCAL, state: { is: "decided" } }), expect.objectContaining({ id: 2, ...RUNS, state: { is: "decided" } })]);
    expect([failedStageCommit([], [], false, DIRECTORY), failedStageCommit([], [LOCAL], true, DIRECTORY), failedStageCommit([ASKED], [LOCAL], false, null)]).toEqual([null, null, null]);
    const both = failedStageCommit([ASKED], [LOCAL, RUNS], false, DIRECTORY);
    const held = readDecisionRecord(both?.left("") ?? "");
    expect([both?.subject, both?.marks, held.stageQuestions.map(({ id, asks }) => [id, asks]), held.decisions.map(({ id, decided }) => [id, decided])]).toEqual([own?.subject, true, [[1, ASKED.asks]], [[2, LOCAL.decided], [3, RUNS.decided]]]);
    for (const alone of [failedStageCommit([ASKED], [], false, DIRECTORY), failedStageCommit([ASKED], [LOCAL], true, DIRECTORY)]) {
      const text = alone?.left("") ?? "";
      expect([alone?.files, alone?.subject, alone?.marks, readDecisionRecord(text).stageQuestions.length, readDecisionRecord(text).decisions]).toEqual([[`${DIRECTORY}/decisions.md`], "chore: record the questions a stage asked", false, 1, []]);
      // A record that holds the question already, as one a refused commit left written, takes no second block.
      expect(alone?.left(text)).toBe(text);
    }
  });

  it("owes of a failed stage's questions each one the record the head holds lacks, on its own grounds (S3)", () => {
    const committed = stageChange([], [ASKED], "crafter", [], () => undefined)?.("") ?? "";
    const other = { ...ASKED, grounds: "Its page is gone." };
    expect([questionsOwed("", [ASKED]), questionsOwed(committed, [ASKED, other]), questionsOwed(committed, [])]).toEqual([[ASKED], [other], []]);
  });
});
