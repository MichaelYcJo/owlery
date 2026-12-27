// A person's press on a row that keeps a work item's directory at a settle
// (issue #2023), in a repository's main checkout: the check that the row, the
// branch and the commit still stand as the plan gave them, and one commit of
// the one record that ends the row. A press marks a step taken, writes the
// person's answer, or writes the issue the row was carried to, whose draft
// this module reads too. It reads the plan again with
// `settle-removal.ts#planSettle`, the reading the dialog's presses are drawn
// from and the settle removes by, so a press is refused wherever the plan
// would offer it no more. It removes no directory: the settle does, at a press
// of its own. The write and the commit are `record-in-checkout.ts`'s, what
// is written `kept-row-ends.ts`'s, and the draft's words `kept-row-draft.ts`'s.
// No `gh` is called here: `daemon-carry.ts` calls `checkRowCarry` before it
// reaches GitHub, and `writeRowCarried`, which checks again, once it has the
// issue's number.
import type { Carry, CarryDraft } from "../shared/protocol-carry";
import type { CarriedRow, EndSettleRow, EndedRow, SettlePlan } from "../shared/protocol-settle";
import type { CommitBounds } from "./bounded-git";
import { rowDraft } from "./kept-row-draft";
import { ROW_GONE_SAYS, type RowEnd, fileOf, rowEndNamed, rowEndedSubject, rowStands, sameRow, withRowEnded } from "./kept-row-ends";
import { NO_IDENTITY_SAYS, changedInCheckout, commitRecord, knowsIdentity, recordAt } from "./record-in-checkout";
import { SETTLE_CHANGED_SAYS, SETTLE_TRAILER, planSettle } from "./settle-removal";

/** The sentence a carry of a row is refused with where the checkout moved since its draft was read. */
export const ROW_MOVED_SAYS = "The checkout no longer stands on the branch and at the commit this draft was read at. Open this again to read the row again.";

/** What a press on a row is decided by: the plan as it stands now, whether the row keeps the directory in it, and whether git knows who commits. */
interface RowRead {
  plan: SettlePlan;
  stands: boolean;
  known: boolean;
}

/** Reads what a press on the row is decided by. The plan's read of what git lists as changed is its last wait, so a caller that writes at once writes over nothing that changed since. */
async function readRow(folder: string, directory: string, row: EndedRow): Promise<RowRead> {
  const known = await knowsIdentity(folder);
  const plan = await planSettle(folder);
  const rows = plan.keeps.find((kept) => kept.directory === directory)?.rows ?? [];
  return { plan, stands: rows.some(({ ends }) => ends !== undefined && sameRow(ends.row, row)), known };
}

/** Why no press can end the row, as one sentence, or null, by the first of these that holds: the plan is blocked, with its sentence; the checkout stands on another branch or at another commit than `person`, the ones the person read, with `moved`; the row keeps the directory no longer; and git knows no identity to commit with. */
function whyNot({ plan, stands, known }: RowRead, person: { branch: string | null | undefined; commit: string }, moved: string): string | null {
  if (plan.blocked !== null) return plan.blocked;
  if (plan.branch !== person.branch || plan.commit !== person.commit) return moved;
  if (!stands) return ROW_GONE_SAYS;
  return known ? null : NO_IDENTITY_SAYS;
}

/** The commit of the row's end, on that branch. */
function commitEnd(folder: string, directory: string, branch: string, end: RowEnd, bounds: CommitBounds): Promise<void> {
  return commitRecord(folder, { branch, path: `${directory}/${fileOf(end)}`, change: (text) => withRowEnded(text, end), holds: (text) => !rowStands(text, end), subject: rowEndedSubject(end), trailer: SETTLE_TRAILER }, bounds);
}

/**
 * Marks a step taken, or writes the person's answer to a row, in one commit on
 * the branch the checkout stands on. It throws one sentence, with no file
 * changed, where the row is none such a press ends or its answer holds no
 * words, and where `whyNot` gives one. Where the commit is not
 * made, the record is put back as `record-in-checkout.ts#commitRecord` states,
 * and the error says why.
 */
export async function endKeptRow(folder: string, { directory, branch, commit, row, answer }: Pick<EndSettleRow, "directory" | "branch" | "commit" | "row" | "answer">, bounds: CommitBounds = {}): Promise<void> {
  const end = rowEndNamed(row, answer);
  const why = whyNot(await readRow(folder, directory, end), { branch, commit }, SETTLE_CHANGED_SAYS);
  if (why !== null) throw new Error(why);
  await commitEnd(folder, directory, branch, end, bounds);
}

/** Why the row's file in the checkout would take no write of a carry, or null. The change is made once and not written, so a file the write would refuse, one git was told not to compare among them, is refused before an issue is opened. */
function whyUnwritable(folder: string, directory: string, row: CarriedRow): string | null {
  try {
    changedInCheckout(folder, `${directory}/${fileOf(row)}`, (text) => withRowEnded(text, { ...row, issue: 1 }));
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/**
 * The draft of the issue a row is carried to, read from its record as the
 * commit the checkout stands at holds it, with the branch the carry's commit
 * would land on and why it cannot now be made where it cannot. Nothing is
 * written. It reads no remote, so its `repository` is null, which the caller
 * fills. It throws where the checkout or the commit cannot be read and where
 * the row keeps the directory no longer.
 */
export async function readRowDraft(folder: string, directory: string, row: CarriedRow): Promise<CarryDraft> {
  const read = await readRow(folder, directory, row);
  const { branch, commit, blocked } = read.plan;
  if (!read.stands) throw new Error(blocked ?? ROW_GONE_SAYS);
  const path = `${directory}/${fileOf(row)}`;
  const text = await recordAt(folder, commit, path);
  return { directory, row, commit, branch, repository: null, ...rowDraft({ path, commit, row, text }), blocked: whyNot(read, { branch, commit }, ROW_MOVED_SAYS) ?? whyUnwritable(folder, directory, row) };
}

/** Reads the checkout again for a carry of a row, and throws the one sentence of why it cannot be made there, which `readRowDraft` gives, or that the checkout moved since the draft. Where it can, gives the branch the commit lands on. Nothing is written. */
export async function checkRowCarry(folder: string, { directory, commit, branch }: Pick<Carry, "directory" | "commit" | "branch">, row: CarriedRow): Promise<string> {
  const read = await readRow(folder, directory, row);
  const why = whyNot(read, { branch, commit }, ROW_MOVED_SAYS) ?? whyUnwritable(folder, directory, row);
  if (why !== null) throw new Error(why);
  return read.plan.branch ?? "";
}

/** Writes the issue a row was carried to into its record in one commit on the branch the checkout stands on, after `checkRowCarry` read the checkout again, since it may have changed while the issue was opened. Where the commit is not made, the record is put back as `record-in-checkout.ts#commitRecord` states, and the error says why. */
export async function writeRowCarried(folder: string, carry: Pick<Carry, "directory" | "commit" | "branch">, row: CarriedRow, issue: number, bounds: CommitBounds = {}): Promise<void> {
  const branch = await checkRowCarry(folder, carry, row);
  await commitEnd(folder, carry.directory, branch, { ...row, issue }, bounds);
}
