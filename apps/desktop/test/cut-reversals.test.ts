// layer: process
// What a fix pass said of a decision the person reversed, where the commit of
// its record did not stand (#2048 S6, H7): the finishing of the kept commit
// writes it once, its take-back has the decision stand `reversed` again with
// its step gone, and an answer the person gave meanwhile to one the pass
// returned stands as they left it (`src/daemon/cut-commit.ts#finishCut`,
// `chain/reversal-answers.ts`). Each case finishes a pass that `cut-pass.ts`
// cut, in a repository of its own, with the acts of a daemon the case gives.
// The chain that starts the next pass stands in
// `chain-stage-cut-worktree.test.ts`.
import { afterEach, describe, expect, it } from "vitest";
import { reversalsSaid, withReversalsAnswered } from "../src/daemon/chain/reversal-answers";
import { ChainStop } from "../src/daemon/chain/says";
import { addedBlocks, readDecisionRecord, withApplied, withReversedAgain, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import type { KeptCommit } from "../src/daemon/stage-commit-kept";
import { refusesToSign, status, write } from "./chain-work-item";
import { DECISIONS, GAPS, LEFT, type On, OPEN, ROUND, SIGNED, STOOD, SUBJECT, commits, cutPass, rewritten } from "./cut-pass";
import { git } from "./repositories";

const removes: (() => void)[] = [];
afterEach(() => removes.splice(0).forEach((remove) => remove()));

const [SAYS, WHY] = ["Start from the release.", "No release stands yet."];
/** The record as a pass that returned the reversal of decision 1 leaves it: step 2 is Owlery's beside it, and step 3 the pass's own. */
const RETURNED = withStep(withReversalsAnswered(STOOD, [{ id: 1, became: "returned", why: WHY }]), LEFT);
/** That record as each answer of the person's leaves it: "Mark taken" on the step, and "Reverse" on the decision, which marks the step too. */
const TAKEN = withStepTaken(RETURNED, 2);
const AGAIN = withReversedAgain(TAKEN, 1).replace(`reversal: ${SAYS}`, "reversal: Start from the tag.");
const ANSWERS: [string, string][] = [["\"Mark taken\"", TAKEN], ["\"Reverse\"", AGAIN]];

/** That pass, cut once `text` stands in the record of decisions. */
function returned(text = RETURNED, change: Partial<KeptCommit> = {}): On {
  const on = cutPass(removes, { blocks: addedBlocks(STOOD, RETURNED), reversals: reversalsSaid(STOOD, RETURNED), ...change });
  write(on.repo, DECISIONS, text);
  return on;
}
/** A commit of the record of decisions alone, as one of the person's word is. */
const commitsWord = (on: On): string => git(on.repo, "commit", "--quiet", "-m", "chore: record the person's word", "--", DECISIONS);
const atHead = (on: On): string => git(on.repo, "show", `HEAD:${DECISIONS}`);
/** The state of decision 1 at the head, and each step's grounds and state, the pass's own first. */
const stands = (on: On): unknown => {
  const { decisions, steps } = readDecisionRecord(atHead(on));
  return [decisions[0]?.state, steps.map(({ grounds, state }) => [grounds, state]).reverse()];
};
const OWN = [SIGNED.grounds, "left"];
const BESIDE = `On the reversal of decision 1: ${WHY}`;

describe("a pass's word on a reversal, where its commit is made again (#2048 S6)", () => {
  it.each([["none", STOOD], ["each", RETURNED]])("stands once with its step, and the daemon reads the record again, where the end of the daemon left %s of it written", async (_which, text) => {
    const on = returned(text);
    expect([await on.finish(), atHead(on), commits(on).at(-1)?.[0], status(on.repo), on.state.read]).toEqual([true, RETURNED, SUBJECT, [], 1]);
  });

  it("stands `applied` once where the end of the daemon left it unwritten", async () => {
    const on = cutPass(removes, { blocks: [] });
    write(on.repo, DECISIONS, STOOD);
    expect([await on.finish(), atHead(on)]).toEqual([true, withApplied(STOOD, 1, on.from)]);
  });

  it("stands `applied` in a commit of its own where the person committed the pass's other files by hand", async () => {
    const on = cutPass(removes, { blocks: [] });
    write(on.repo, DECISIONS, STOOD);
    git(on.repo, "add", "--", ROUND, GAPS);
    git(on.repo, "commit", "--quiet", "-m", "chore: the pass by hand", "--", ROUND, GAPS);
    expect([await on.finish(), atHead(on), commits(on).at(-1)]).toEqual([true, withApplied(STOOD, 1, on.from), [SUBJECT, [DECISIONS]]]);
  });

  it.each(ANSWERS)("gives way to the person's %s, in the worktree alone and in a commit of theirs", async (_which, text) => {
    for (const committed of [false, true]) {
      const on = returned(text);
      if (committed) commitsWord(on);
      expect([await on.finish(), atHead(on), status(on.repo)], String(committed)).toEqual([true, text, []]);
    }
  });

  it.each([["the pass's own word", RETURNED], ...ANSWERS])("counts the pass that closed no finding as recorded where the head holds %s, so a commit git refuses again takes nothing back", async (_which, text) => {
    const on = returned(text, { texts: [{ path: ROUND, before: OPEN, after: OPEN }], refused: "git refuses" });
    write(on.repo, ROUND, OPEN);
    commitsWord(on);
    refusesToSign(on.repo, SUBJECT);
    await expect(on.finish()).rejects.toThrow("the commit of its record was refused: error: gpg failed to sign the data");
    expect([atHead(on), commits(on).length]).toEqual([text, 2]);
    // Nothing is left to commit once the session's own file stands in a commit.
    refusesToSign(on.repo, null);
    expect([await on.finish(), commits(on).at(-1), atHead(on)]).toEqual([true, [SUBJECT, [GAPS]], text]);
  });
});

describe("a pass's word on a reversal, where the pass runs again (#2048 S6)", () => {
  const reversedAgain = [{ is: "reversed", message: SAYS }, [OWN]];

  it("is gone with its step where the pass closed no finding and git refuses its commit twice, since the head holds no word on the reversal", async () => {
    const on = returned(RETURNED, { texts: [{ path: ROUND, before: OPEN, after: OPEN }], refused: "git refuses" });
    write(on.repo, ROUND, OPEN);
    refusesToSign(on.repo, SUBJECT);
    expect([await on.finish(), stands(on)]).toEqual([false, reversedAgain]);
  });

  it.each<[string, (on: On) => void]>([
    ["the worktree alone holds it", () => undefined],
    ["a commit of a person's word carried it", commitsWord],
    ["the end of the daemon left it unwritten", (on) => write(on.repo, DECISIONS, STOOD)],
  ])("is gone with its step, and the decision stands reversed with the person's words, where %s", async (_where, then) => {
    const on = returned();
    rewritten(on);
    then(on);
    expect([await on.finish(), stands(on)]).toEqual([false, reversedAgain]);
    expect(atHead(on)).not.toContain(WHY);
  });

  it.each(ANSWERS)("stands with its step as the person's %s left it", async (_which, text) => {
    const on = returned(text);
    rewritten(on);
    const state = readDecisionRecord(text).decisions[0]?.state;
    expect([await on.finish(), stands(on)]).toEqual([false, [state, [OWN, [BESIDE, "taken"]]]]);
  });

  it("is gone from the worktree where the decision's commit is refused too, and stands once where the next start makes the pass's commit", async () => {
    const on = returned(RETURNED, { refused: "git refuses" });
    refusesToSign(on.repo, ".*");
    await expect(on.finish()).rejects.toThrow(ChainStop);
    expect([on.loose().decisions[0]?.state, on.loose().steps.map(({ id }) => id)]).toEqual([{ is: "reversed", message: SAYS }, [3]]);
    refusesToSign(on.repo, null);
    expect([await on.finish(), stands(on)]).toEqual([true, [{ is: "returned", message: SAYS, why: WHY }, [[BESIDE, "left"], [LEFT.grounds, "left"]]]]);
  });
});
