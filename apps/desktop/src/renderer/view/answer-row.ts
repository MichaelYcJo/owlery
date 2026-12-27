// The dialog that takes a person's answer to one row that keeps a work item's
// directory (issue #2023, `frame/design.md` S9 to S12), apart from the page
// that draws it: an open question, a stage's question with no ruling, or an
// open row of the closing memo. It holds what the dialog says of the plan it
// was opened from or read since, which answer the fields hold, whether its
// button sends it, and the sentences of how an answer ended. The daemon writes
// the answer (`src/daemon/kept-row-act.ts`). Like every module of this folder,
// it draws nothing.
import { answerLine } from "../../shared/answer-line";
import type { CarriedRow, RowEnds, SettlePlan, SettleRow } from "../../shared/protocol-settle";
import { refusalSays } from "./connection";
import type { SettlePlanned } from "./settle";

/** The row the dialog is open on: its repository's id, the directory as the settle's plan names it, and the row as `RowEnds.row` names it. */
export interface AnswerTarget {
  repositoryId: number;
  directory: string;
  row: AnswerableRow;
}
export type AnswerableRow = Exclude<CarriedRow, { is: "plan" }>;

/** What a person answers: the text of the question or the memo row's `item:`, the options a question names, and its default. */
export interface Asked {
  asks: string;
  options: { label: string; implies: string }[];
  default: string | null;
}

/** What the fields hold: the option chosen by its label, the person's own words chosen, or neither, and the words typed, which stand whichever is chosen. */
export interface AnswerFields {
  chosen: { option: string } | "own" | null;
  words: string;
}

/** What the window keeps of a row the dialog was opened on, until the row is ended or the page loads again: what the row asked as the fields took their answer, and the fields. */
export interface KeptAnswer {
  asked: Asked;
  fields: AnswerFields;
}

/** What the dialog holds: the row; the plan it reads the branch, the commit and the row from, or null while one is read again after a refusal; what the row asks, as the last plan that held the row gave it; the fields; whether an answer waits for its end; the refusal of the last one, or empty; and whether the row asks otherwise than when the fields took their answer. */
export interface AnswerState {
  target: AnswerTarget;
  planned: SettlePlanned | null;
  asked: Asked;
  fields: AnswerFields;
  answering: boolean;
  refused: string;
  changed: boolean;
}

/** What the dialog says, and the state of its fields and its button. */
export interface AnswerWords {
  head: string;
  /** What the press writes and where, and what the answer does not do. */
  scope: string;
  /** Why no answer can be sent, or that the row asks otherwise than before, or empty. */
  above: string;
  /** The label of the field for the person's own words. */
  own: string;
  /** Whether the fields take a choice and what is typed. */
  takes: boolean;
  refusal: string;
  /** The sentence of an answer whose end is awaited, or of a plan read again, in the refusal's place, or empty. */
  waits: string;
  submit: { label: string; enabled: boolean };
  /** The label of the button that closes the dialog: "Cancel", and "Close" while an answer is awaited, since a close stops none that was sent. */
  close: string;
}

/** The label of the press of a row that opens the dialog. */
export const ANSWER_OPENS = "Answer…";
/** What stands beside the field: a record holds each text as one line (`shared/answer-line.ts`). */
export const ONE_LINE_SAYS = "The record holds your words as one line.";
/** What the dialog says where the plan read again after a refusal holds the row no more. */
export const ROW_ENDED_SAYS = "This row no longer keeps the directory, so there is nothing left to answer. Your words stand below until you close this dialog.";
/** What the dialog says where the row asks otherwise, in its text, its options or its default, than when the fields took their answer. */
export const ASKS_CHANGED_SAYS = "What this row asks changed since you gave the answer below, so read it again before you send it.";
/** What the dialog says while the plan is read again after a refusal. */
export const READS_AGAIN_SAYS = "Reading the records again…";

/** A row as a sentence names it, before "of" its directory. */
export function rowName(row: CarriedRow): string {
  if (row.is === "plan") return "the plan's open phases";
  return { question: "question ", ask: "the stage's question ", memo: "row " }[row.is] + String(row.id) + (row.is === "memo" ? " of gaps.md" : "");
}

/** The row and what it asks, where a press of this window answers it: null for a row that `answer` does not end, and for one whose daemon names no text to answer. */
export function answerable(ends: RowEnds | undefined): { row: AnswerableRow; asked: Asked } | null {
  if (ends === undefined || ends.row.is === "plan" || ends.row.is === "step" || !ends.does.includes("answer") || ends.asks === undefined) return null;
  return { row: { is: ends.row.is, id: ends.row.id }, asked: { asks: ends.asks, options: ends.options ?? [], default: ends.default ?? null } };
}

/** What the row asks in a plan, or null where the plan holds it no more. */
export function askedIn(plan: SettlePlan, { directory, row }: AnswerTarget): Asked | null {
  const rows: SettleRow[] = plan.keeps.find((kept) => kept.directory === directory)?.rows ?? [];
  for (const { ends } of rows) {
    const found = answerable(ends);
    if (found?.row.is === row.is && found.row.id === row.id) return found.asked;
  }
  return null;
}

/** What the fields hold as the row is drawn: what the window kept of it, where the option chosen then is still one of the row's, and otherwise its default chosen, or the person's own words where it names no option. */
export function fieldsOf(kept: KeptAnswer | undefined, asked: Asked): AnswerFields {
  const holds = (label: string | null): label is string => asked.options.some((option) => option.label === label);
  if (asked.options.length === 0) return { chosen: "own", words: kept?.fields.words ?? "" };
  const chosen = kept?.fields.chosen;
  if (chosen === "own" || (typeof chosen === "object" && chosen !== null && holds(chosen.option))) return { chosen, words: kept?.fields.words ?? "" };
  return { chosen: kept === undefined && holds(asked.default) ? { option: asked.default } : null, words: kept?.fields.words ?? "" };
}

/** Whether a row asks otherwise than before, in its text, its options or its default. */
export const asksOtherwise = (before: Asked, now: Asked): boolean => JSON.stringify(before) !== JSON.stringify(now);

/** The answer the fields hold, as the press sends it, or null where nothing is chosen and where the words chosen hold none. */
export function answerOf({ chosen, words }: AnswerFields): string | null {
  const answer = chosen === null ? "" : chosen === "own" ? words : chosen.option;
  return answerLine(answer) === null ? null : answer;
}

/** Whether a press sends the plan's branch and commit: a plan stands, names a branch, is not blocked, and holds the row. */
export function sendsOn(planned: SettlePlanned | null, target: AnswerTarget): planned is SettlePlan & { branch: string } {
  return planned !== null && !("refusal" in planned) && planned.blocked === null && planned.branch !== null && askedIn(planned, target) !== null;
}

/** What the dialog says of the state it holds. */
export function answerDialog({ target, planned, fields, answering, refused, changed }: AnswerState): AnswerWords {
  const memo = target.row.is === "memo";
  const plan = planned === null || "refusal" in planned ? null : planned;
  const on = plan === null || plan.branch === null ? "the branch the main checkout stands on" : `the branch ${plan.branch}`;
  const above = planned === null ? "" : "refusal" in planned ? refusalSays(planned.refusal) : (planned.blocked ?? (askedIn(planned, target) === null ? ROW_ENDED_SAYS : changed ? ASKS_CHANGED_SAYS : ""));
  return {
    head: `Answer: ${target.directory}, ${rowName(target.row)}`,
    scope: `Owlery ${memo ? "closes the row with your words" : "writes your answer into the record"} in one commit on ${on}, which it does not push. ${memo ? "They change" : "It changes"} nothing that has merged, so what you want built needs an issue of its own. Once no other row keeps the directory, "Settle" removes it, and the repository's history alone holds ${memo ? "your words" : "your answer"}.`,
    above,
    own: memo ? "What answered it, or why it is given up" : "Your answer",
    takes: !answering,
    refusal: answering ? "" : refused,
    waits: answering ? "Owlery is writing your answer. Closing this dialog does not stop it, and Owlery says here, in the settle's dialog or in the status line how it ended." : planned === null ? READS_AGAIN_SAYS : "",
    submit: { label: memo ? "Close the row" : "Send the answer", enabled: !answering && sendsOn(planned, target) && answerOf(fields) !== null },
    close: answering ? "Close" : "Cancel",
  };
}

/** The sentence of an answer that was written, which the dialog of the settle says under its heading, or the status line where no such dialog stands on the repository. `branch` is the one the press named. */
export function answeredSays({ directory, row }: AnswerTarget, branch: string): string {
  const name = rowName(row);
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} of ${directory} is ${row.is === "memo" ? "closed" : "answered"}, in one commit on ${branch} that is not pushed.`;
}

/** The sentence of an answer that was not written, where its own dialog no longer stands to show it: the row, where the answer is, and the daemon's sentence. */
export function notAnsweredSays({ directory, row }: AnswerTarget, why: string): string {
  return `Your answer to ${rowName(row)} of ${directory} was not written, and "${ANSWER_OPENS}" on the row holds what you gave: ${why}`;
}
