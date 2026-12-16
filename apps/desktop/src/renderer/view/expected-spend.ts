// The words a line of the inbox says where the daemon expects a work item to
// spend past a budget the person set (`WorkItem.expected`, which the daemon
// works out in `daemon/expected-spend.ts`): "Likely over budget" in the
// line's second row, and to a pointer and a screen reader each budget passed,
// by the name its row has in the Settings dialog, with the expected spend and
// the budget in the unit the daemon sent, and how many cleared work items the
// expectation was read from. The daemon judges what passes, so these words
// compare nothing. Like every module of this folder, it draws nothing.
import { WORK_ITEM_WORDS } from "../../shared/budgets";
import { tokenWords } from "../../shared/inspection-sheet";
import type { ExpectedPast, WorkItem } from "../../shared/protocol-work-item";
import { STAGE_WORDS } from "../../shared/stage-models";

/** What the line's second row says where a budget is likely passed. */
export const EXPECTED_WORDS = "Likely over budget";

/**
 * An amount in the unit given: tokens whole with a comma at each thousand,
 * and dollars with two decimals after "$". The daemon sends the median
 * unrounded, so an amount is rounded up to the unit shown, and an expected
 * spend that passes a budget never shows as equal to it.
 */
function amountWords(unit: ExpectedPast["unit"], amount: number): string {
  // The small step down takes away the error of the multiplication, so an amount of whole cents stays at its cents.
  return unit === "usd" ? `$${(Math.ceil(amount * 100 - 1e-9) / 100).toFixed(2)}` : `${tokenWords(Math.ceil(amount))} tokens`;
}

/** One budget passed, as a pointer and a screen reader are told it: the row's name in the Settings dialog, the expected spend, a session's for a stage, and the budget. */
function pastWords(unit: ExpectedPast["unit"], { limit, expected, budget }: ExpectedPast["past"][number]): string {
  const name = limit === "work-item" ? WORK_ITEM_WORDS : STAGE_WORDS[limit];
  const each = limit === "work-item" ? "" : " a session";
  return `${name}: expected ${amountWords(unit, expected)}${each}, budget ${amountWords(unit, budget)}.`;
}

/**
 * What a work item's line says of the budgets its spend is expected to pass:
 * `text` in the second row, and `says`, its whole words, to a pointer and a
 * screen reader. Both are empty where the work item carries no statement, as
 * from a daemon of an earlier build, or one that names no budget passed.
 */
export function expectedMark(workItem: Pick<WorkItem, "expected">): { text: string; says: string } {
  const expected = workItem.expected;
  if (!expected || expected.past.length === 0) return { text: "", says: "" };
  const from = `${String(expected.from)} cleared ${expected.from === 1 ? "work item" : "work items"}`;
  return { text: EXPECTED_WORDS, says: [`${EXPECTED_WORDS}.`, ...expected.past.map((past) => pastWords(expected.unit, past)), `Expected from the ${from} of this repository.`].join(" ") };
}
