// A person's press on a row that keeps a work item's directory at a settle
// (issue #2023), in a repository's main checkout: the check that the row, the
// branch and the commit still stand as the plan gave them, and one commit of
// the one record that ends the row. It reads the plan again with
// `settle-removal.ts#planSettle`, the reading the dialog's presses are drawn
// from and the settle removes by, so a press is refused wherever the plan
// would offer it no more. It removes no directory: the settle does, at a press
// of its own. The write and the commit are `record-in-checkout.ts`'s, and what
// is written `kept-row-ends.ts`'s.
import type { EndSettleRow } from "../shared/protocol-settle";
import type { CommitBounds } from "./bounded-git";
import { ROW_GONE_SAYS, doesOf, fileOf, rowEndNamed, rowEndedSubject, rowStands, sameRow, withRowEnded } from "./kept-row-ends";
import { NO_IDENTITY_SAYS, commitRecord, knowsIdentity } from "./record-in-checkout";
import { SETTLE_CHANGED_SAYS, SETTLE_TRAILER, planSettle } from "./settle-removal";

/**
 * Ends the row in one commit on the branch the checkout stands on. It throws
 * one sentence, with no file changed, for the first of these that holds: the
 * row is none a press ends, or its answer holds no words; the
 * plan is blocked, with its sentence; the checkout stands on another branch or
 * at another commit than the plan the person read; the row keeps the directory
 * no longer, or no press of its ends it so; and git knows no identity to
 * commit with. Where the commit is not made, the record is put back as
 * `record-in-checkout.ts#commitRecord` states, and the error says why.
 */
export async function endKeptRow(folder: string, { directory, branch, commit, row, answer }: Pick<EndSettleRow, "directory" | "branch" | "commit" | "row" | "answer">, bounds: CommitBounds = {}): Promise<void> {
  const end = rowEndNamed(row, answer);
  // Asked before the plan, so the plan's read of what git lists as changed is the last wait before the write.
  const known = await knowsIdentity(folder);
  const plan = await planSettle(folder);
  if (plan.blocked !== null) throw new Error(plan.blocked);
  if (plan.branch !== branch || plan.commit !== commit) throw new Error(SETTLE_CHANGED_SAYS);
  const rows = plan.keeps.find((kept) => kept.directory === directory)?.rows ?? [];
  if (!rows.some(({ ends }) => ends !== undefined && sameRow(ends.row, end) && ends.does.includes(doesOf(end)))) throw new Error(ROW_GONE_SAYS);
  if (!known) throw new Error(NO_IDENTITY_SAYS);
  await commitRecord(folder, { branch, path: `${directory}/${fileOf(end)}`, change: (text) => withRowEnded(text, end), holds: (text) => !rowStands(text, end), subject: rowEndedSubject(end), trailer: SETTLE_TRAILER }, bounds);
}
