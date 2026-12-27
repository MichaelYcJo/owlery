// What ends a row that keeps a work item's directory at a settle (issue
// #2023): which rows a person's press in the dialog "Settle the records…"
// ends, the text and the subject such a press writes, and the words of a row
// that no press ends, which say what does. The settle's reader asks it which
// press each row holds, and the press asks it again for the text it changes
// (`kept-row-act.ts`), so both decide by one reading of a record's block.
//
// It reads no file and no git and imports no code but the readers of the
// records and of the shared words, so the settle's command, which runs with
// none of the daemon's native modules (`settle.ts`), can ask it.
import { answerLine } from "../shared/answer-line";
import { filesIssue } from "../shared/finding-step";
import type { EndedRow, RowEnds, SettleRow } from "../shared/protocol-settle";
import { stageRulingGrounds, unruledQuestions } from "./chain/stage-rulings";
import { CLOSING_MEMO_FILE, type MemoRow, readClosingMemo, withMemoRowClosed } from "./closing-memo";
import { RECORD_FILE } from "./decision-record";
import { type QuestionBlock, type StageQuestion, type StepBlock, readDecisionRecord, withAnswer, withAnsweredQuestion, withStepTaken } from "./decision-record-text";
import { PERSON_CLOSES } from "./memo-openings";

/** What ends the row of a step, or null for a step that keeps no directory: one that files an issue and stands `left` is ended by "Mark taken". */
export function stepEnds(step: Pick<StepBlock, "id" | "does" | "by" | "state">): RowEnds | null {
  return step.state === "left" && filesIssue(step) ? { row: { is: "step", id: step.id }, does: ["take"] } : null;
}

/** What ends the row of a question of the record, or null for one that keeps no directory: an `open` one is ended by the person's answer. */
export function questionEnds({ id, asks, options, default: fallback, state }: Pick<QuestionBlock, "id" | "asks" | "options" | "default" | "state">): RowEnds | null {
  return state.is === "open" ? { row: { is: "question", id }, does: ["answer"], asks, options, default: fallback } : null;
}

/** What ends the row of a stage's question that has no ruling (`chain/stage-rulings.ts#unruledQuestions`): the person's answer, which is its ruling. */
export function askEnds({ id, asks, options, default: fallback }: Pick<StageQuestion, "id" | "asks" | "options" | "default">): RowEnds {
  return { row: { is: "ask", id }, does: ["answer"], asks, options, default: fallback };
}

/** What ends a row of the closing memo, or null for one that keeps no directory: an `open` one, a row for a later part of the work among them, is ended by the person's words on what answered it or on why it is given up. */
export function memoRowEnds({ id, item, state }: Pick<MemoRow, "id" | "item" | "state">): RowEnds | null {
  return state === "open" ? { row: { is: "memo", id }, does: ["answer"], asks: item } : null;
}

/** Whether two rows are one. */
export function sameRow(one: EndedRow, other: EndedRow): boolean {
  return one.is === other.is && ("id" in one ? one.id : null) === ("id" in other ? other.id : null);
}

/** A row a press ends, with the person's answer as its record holds it (`shared/answer-line.ts`), which a step has none of. */
export type RowEnd = { is: "step"; id: number } | { is: "question" | "ask" | "memo"; id: number; answer: string };

/** The sentence a press is refused with that answers a row with no words in it. */
export const NO_ANSWER_SAYS = "The answer holds no words, so Owlery wrote nothing.";

/** The row a client's message names and the answer it gives. It throws where the row is none that a press ends, where a step comes with an answer, and where another row comes with none, since a client of any build sent it. */
export function rowEndNamed(row: unknown, answer: unknown): RowEnd {
  const { is, id } = (typeof row === "object" && row !== null ? row : {}) as { is?: unknown; id?: unknown };
  if ((is !== "step" && is !== "question" && is !== "ask" && is !== "memo") || typeof id !== "number" || !Number.isSafeInteger(id)) throw new Error("A press on a kept directory's row names a step, a question, a stage's question or a row of the closing memo by its number.");
  if (is === "step") {
    if (answer !== undefined) throw new Error("A step is marked taken with no answer.");
    return { is, id };
  }
  const line = typeof answer === "string" ? answerLine(answer) : null;
  if (line === null) throw new Error(NO_ANSWER_SAYS);
  return { is, id, answer: line };
}

/** The press that ends a row of that kind, as `RowEnds.does` names it. */
export function doesOf({ is }: RowEnd): RowEnds["does"][number] {
  return is === "step" ? "take" : "answer";
}

/** The file of the work item's directory that holds the row, which its end is written in. */
export function fileOf({ is }: RowEnd): string {
  return is === "memo" ? CLOSING_MEMO_FILE : RECORD_FILE;
}

/** What ends each row of that kind that the text of its file holds as one that keeps the directory. */
function endsIn(text: string, { is }: RowEnd): (RowEnds | null)[] {
  if (is === "memo") {
    const memo = readClosingMemo(text);
    return memo.is === "rows" ? memo.rows.map(memoRowEnds) : [];
  }
  const record = readDecisionRecord(text);
  return is === "step" ? record.steps.map(stepEnds) : is === "question" ? record.questions.map(questionEnds) : unruledQuestions(record).map(askEnds);
}

/** Whether the text of the row's file holds the row as one that keeps its directory and that a press ends. */
export function rowStands(text: string, row: RowEnd): boolean {
  return endsIn(text, row).some((ends) => ends !== null && sameRow(ends.row, row));
}

/** The sentence a press on a row is refused with where the row keeps the directory no longer. */
export const ROW_GONE_SAYS = "This row no longer keeps the directory, so Owlery wrote nothing.";

/** The sentence a press is refused with where the file in the checkout does not hold a row its commit holds, and git lists no change of it, as for a file git was told not to compare. */
export const ROW_DIFFERS_SAYS = "The record in the checkout does not hold this row as its commit does, so Owlery wrote nothing.";

/**
 * The text of the row's file in the checkout with the row ended: a step
 * `taken`; an open question `answered` with the person's answer; a stage's
 * question with its ruling at the record's end, an `answered` question whose
 * grounds open with the stage's question's id and say which stage asked it;
 * and an open row of the closing memo `closed` by the person. It throws where
 * the text does not hold the row (`rowStands`).
 */
export function withRowEnded(text: string, row: RowEnd): string {
  if (!rowStands(text, row)) throw new Error(ROW_DIFFERS_SAYS);
  switch (row.is) {
    case "step":
      return withStepTaken(text, row.id);
    case "question":
      return withAnswer(text, row.id, row.answer);
    case "memo":
      return withMemoRowClosed(text, row.id, `${PERSON_CLOSES}${row.answer}`);
    case "ask": {
      const asked = readDecisionRecord(text).stageQuestions.find(({ id }) => id === row.id);
      if (asked === undefined) throw new Error(ROW_DIFFERS_SAYS);
      const { asks, by, at } = asked;
      return withAnsweredQuestion(text, { asks, grounds: stageRulingGrounds(row.id, `the ${by} asked it at \`${at.stage} ${String(at.number)}\`, and the person answered it at a settle.`) }, row.answer);
    }
  }
}

/** The subject of the commit that ends a row. It holds no word of the record and none of the answer. */
export function rowEndedSubject({ is, id }: RowEnd): string {
  const did = { step: "took step", question: "answered question", ask: "answered the stage's question", memo: "closed row" }[is];
  return `chore: record at a settle that the person ${did} ${String(id)}${is === "memo" ? ` of ${CLOSING_MEMO_FILE}` : ""}`;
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
