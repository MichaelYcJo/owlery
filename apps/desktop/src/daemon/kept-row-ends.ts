// What ends a row that keeps a work item's directory at a settle (issue
// #2023): which rows a person's press in the dialog "Settle the records…"
// ends, the text and the subject such a press writes, and the words of a row
// that no press ends, which say what does. The settle's reader asks it which
// press each row holds, and the press asks it again for the text it changes
// (`kept-row-act.ts`), so both decide by one reading of a record's block.
//
// It reads no file and no git and imports no code but the readers of the
// records, so the settle's command, which runs with none of the daemon's
// native modules (`settle.ts`), can ask it.
import { filesIssue } from "../shared/finding-step";
import type { EndedRow, RowEnds, SettleRow } from "../shared/protocol-settle";
import { type StepBlock, readDecisionRecord, withStepTaken } from "./decision-record-text";

/** What ends the row of a step, or null for a step that keeps no directory: one that files an issue and stands `left` is ended by "Mark taken". */
export function stepEnds(step: Pick<StepBlock, "id" | "does" | "by" | "state">): RowEnds | null {
  return step.state === "left" && filesIssue(step) ? { row: { is: "step", id: step.id }, does: ["take"] } : null;
}

/** Whether two rows are one. */
export function sameRow(one: EndedRow, other: EndedRow): boolean {
  return one.is === other.is && ("id" in one ? one.id : null) === ("id" in other ? other.id : null);
}

/** The row a client's message names. It throws where it names none that a press ends, since a client of any build sent it. */
export function rowNamed(row: unknown): EndedRow & { is: "step" } {
  const { is, id } = (typeof row === "object" && row !== null ? row : {}) as { is?: unknown; id?: unknown };
  if (is !== "step" || typeof id !== "number" || !Number.isSafeInteger(id)) throw new Error("A press on a kept directory's row names a step by its number.");
  return { is, id };
}

/** Whether the record's text holds the row as one that keeps its directory and that a press ends. */
export function rowStands(text: string, row: EndedRow): boolean {
  return readDecisionRecord(text).steps.some((step) => {
    const ends = stepEnds(step);
    return ends !== null && sameRow(ends.row, row);
  });
}

/** The sentence a press on a row is refused with where the row keeps the directory no longer. */
export const ROW_GONE_SAYS = "This row no longer keeps the directory, so Owlery wrote nothing.";

/** The sentence a press is refused with where the file in the checkout does not hold a row its commit holds, and git lists no change of it, as for a file git was told not to compare. */
export const ROW_DIFFERS_SAYS = "The record in the checkout does not hold this row as its commit does, so Owlery wrote nothing.";

/** The text of the record in the checkout with the row ended: a step `taken`. It throws where the text does not hold the row (`rowStands`). */
export function withRowEnded(text: string, row: EndedRow & { is: "step" }): string {
  if (!rowStands(text, row)) throw new Error(ROW_DIFFERS_SAYS);
  return withStepTaken(text, row.id);
}

/** The subject of the commit that ends a row. It holds no word of the record. */
export function rowEndedSubject(row: EndedRow & { is: "step" }): string {
  return `chore: record at a settle that the person took step ${String(row.id)}`;
}

/** Whether the dialog "Settle the records…" holds a press that ends the row: one of `RowEnds`, or the carry of a reversed decision. */
export function endedByPress({ ends, decision }: Pick<SettleRow, "ends" | "decision">): boolean {
  return ends !== undefined || decision !== undefined;
}

/** Why a record's file that does not read as its form keeps its directory, with what ends that, since no press does. */
export function untilMended(why: string, file: string): string {
  return `${why}; the directory goes at the settle after a commit that mends ${file}, once no other row keeps it, or in a commit that removes the directory`;
}

/** Why a directory whose records git gave no text of is kept, a link in its place among them, with what ends that, since no press does. Git can fail once and read the same commit at the next settle, so the words ask for a settle that reads it. */
export function untilRead(why: string): string {
  return `${why}; the directory goes at a settle that reads what is named here, as after a commit that mends it, once no other row keeps the directory, or in a commit that removes the directory`;
}

/** Why the directory of a branch's own work is kept, with what ends that, since no press does. */
export function untilMerged(why: string, branch: string): string {
  return `${why}; the directory goes at a settle read on another branch, once ${branch} has merged into that one and no other row keeps the directory`;
}
