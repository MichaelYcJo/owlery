// A record of one decision whose reversal the fix pass did not carry out,
// with the step left for the person beside it, as the cases on what a person
// and a settle make of one start from it (#2048): the text is what a pass's
// `returned` writes (`src/daemon/chain/reversal-answers.ts`).
import { withReversalsAnswered } from "../src/daemon/chain/reversal-answers";
import { withDecision, withReversal, withStepTaken } from "../src/daemon/decision-record-text";

/** Why the pass did not carry the reversal out. */
export const WHY = "This session holds no key of yours.";
/** The record a pass's word leaves: decision 1 as `returned`, and step 2 as `left`. */
export const RETURNED = withReversalsAnswered(withReversal(withDecision("", { kind: "default", decided: "Leave the commits unsigned.", grounds: "None asked." }), 1, "Sign them with my key."), [{ id: 1, became: "returned", why: WHY }]);
/** The same record once the person marked the step taken. */
export const ENDED = withStepTaken(RETURNED, 2);
/** The row that keeps the directory of `RETURNED` at a settle, but its line. */
export const RETURNED_ROW = {
  why: `decision 1 is reversed, and the fix pass did not carry that out; decided: Leave the commits unsigned.; reversal: Sign them with my key.; why not: ${WHY}`,
  decision: 1,
  ends: { row: { is: "step", id: 2 }, does: ["take"] },
};
