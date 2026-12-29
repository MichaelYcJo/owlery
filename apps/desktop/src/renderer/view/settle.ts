// The dialog of a repository's settle (issue #139), apart from the page that
// draws it: what it says of the plan the daemon answered with
// (`src/shared/protocol-settle.ts`), the directories the commit removes and
// keeps with the rows that keep each and the presses of a row a person can
// mark taken, answer (`./answer-row.ts`) or carry to an issue (`./carry.ts`,
// issue #2023), why the plan is
// blocked, and whether its button and the presses that write in a record make
// their commits. Like every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { SettlePlan, SettleRow } from "../../shared/protocol-settle";
import type { CarryOf } from "../../shared/protocol-carry";
import { type AnswerableRow, answerable } from "./answer-row";
import { carriable } from "./carry";
import { refusalSays } from "./connection";
import { recordsOf } from "./repository";

/** Whether the repository's menu holds "Settle the records…" and the dialog may open on it: the daemon sends a records root for it. */
export function offersSettle(repository: Repository | undefined): repository is Repository {
  return repository !== undefined && recordsOf(repository)?.root != null;
}

/** What the daemon answered the plan of a settle with: the plan, or its refusal, which names a request the daemon does not know as `unknown`. */
export type SettlePlanned = SettlePlan | { refusal: { message: string; unknown?: true } };

/** One row of a kept directory: what it says, the decision the person reversed or the row its press "Carry to an issue…" carries, the id of the step its press "Mark taken" marks, and the row its press "Answer…" answers, each null where the row holds no such press. */
export interface SettleRowWords {
  says: string;
  carries: CarryOf | null;
  takes: number | null;
  answers: AnswerableRow | null;
}

/** The words of the dialog of a repository's settle, and the state of its button. */
export interface SettleWords {
  head: string;
  /** What the commit does and does not do, said whatever the plan holds. */
  scope: string;
  /** "Reading the records…" until the plan is read, the refusal of the plan where it could not be read, and empty once a plan is read. */
  reading: string;
  /** Of a plan that was read: the commit's subject and the branch it lands on, each a line of its own, the branch empty where the checkout stands on none. Empty until then. */
  commit: string;
  branch: string;
  /** Why the plan is blocked, or empty. */
  blocked: string;
  /** Each part of a plan that was read, "Removes" then "Keeps": its caption, its directories, each kept one with the rows that keep it, and the sentence of a part with no directory, empty where it has one. Null until a plan is read. */
  parts: { caption: string; directories: { directory: string; rows: SettleRowWords[] }[]; none: string }[] | null;
  submit: { label: string; enabled: boolean };
  /** Whether each press "Mark taken", which writes in a record, "Answer…" and the "Carry to an issue…" of a row that is no decision, whose dialogs do, is on: a plan stands, is not blocked, and the dialog waits on no answer. */
  marks: boolean;
  close: string;
}

/** The sentence of the dialog's "Removes" where the commit removes no directory. */
export const NONE_REMOVED_SAYS = "No directory is left to remove.";
/** The sentence of the dialog's "Keeps" where the commit keeps no directory. */
export const NONE_KEPT_SAYS = "No directory is kept.";
/** What the dialog says until the plan is read. */
export const READING_SAYS = "Reading the records…";

/** The label of the press of a row that opens the dialog of a carry. */
export const CARRY_OPENS = "Carry to an issue…";
/** The label of the press of a step's row, which marks the step taken in one commit. */
export const MARKS_TAKEN = "Mark taken";

/** What the dialog says once the daemon marked a step taken, or the status line where the dialog closed before the answer. `branch` is the one the plan named, which the commit landed on. */
export function takenSays(directory: string, step: number, branch: string): string {
  return `Step ${String(step)} of ${directory} is marked taken, in one commit on ${branch} that is not pushed.`;
}
/** What the status line says of a mark that was not made, where the dialog closed before the answer: the step and the daemon's sentence. */
export function notTakenSays(directory: string, step: number, why: string): string {
  return `Step ${String(step)} of ${directory} was not marked taken: ${why}`;
}

/** A row that keeps a directory as the dialog shows it: its line in the directory's `decisions.md` first where it has one, then why it keeps the directory, in the words the daemon gives the row (`protocol-settle.ts#SettleRow`), with the decision or the row a press carries, the step a press marks taken and the row a press answers, each of which a daemon of an earlier build that does not know it leaves out. */
export function rowWords(row: SettleRow): SettleRowWords {
  const carried = carriable(row.ends);
  return { says: row.line === null ? row.why : `Line ${String(row.line)}: ${row.why}`, carries: row.decision !== undefined ? { decision: row.decision } : carried === null ? null : { row: carried }, takes: row.ends?.row.is === "step" && row.ends.does.includes("take") ? row.ends.row.id : null, answers: answerable(row.ends)?.row ?? null };
}

/**
 * What the dialog of a repository's settle says, given the plan the daemon
 * answered with, or null until it answers, and whether the dialog waits on
 * an answer: a plan read again, the commit's, a mark's or a row's answer's. The scope's sentence stands
 * whatever the plan holds. A refusal of the plan, the window's own sentence
 * for a daemon that does not know the request among them, stands where the
 * commit and the parts would. A plan that was read shows the commit's
 * subject and its branch, the sentence of a blocked plan, and the two
 * parts. "Settle" is on only where a plan was read, is not blocked, removes
 * a directory, and the dialog waits on no answer, and so are "Mark taken",
 * "Answer…" and the carry of a row that is no decision, whether or not the plan
 * removes a directory.
 */
export function settleDialog(repository: Repository, planned: SettlePlanned | null, awaiting: boolean): SettleWords {
  const head = `Settle the records: ${repository.name}`;
  const scope = "Owlery removes the directories under Removes in one commit on the branch named below and pushes nothing; it writes no rule change of a removed design into the policy documents, and each removed file stays in the repository's history.";
  const unread = { head, scope, commit: "", branch: "", blocked: "", parts: null, submit: { label: "Settle", enabled: false }, marks: false, close: "Close" };
  if (planned === null) return { ...unread, reading: READING_SAYS };
  if ("refusal" in planned) return { ...unread, reading: refusalSays(planned.refusal) };
  const marks = planned.blocked === null && !awaiting;
  return {
    ...unread,
    reading: "",
    commit: `Commit: ${planned.subject}`,
    branch: planned.branch === null ? "" : `Branch: ${planned.branch}`,
    blocked: planned.blocked ?? "",
    parts: [
      { caption: "Removes", directories: planned.removes.map((directory) => ({ directory, rows: [] })), none: planned.removes.length === 0 ? NONE_REMOVED_SAYS : "" },
      { caption: "Keeps", directories: planned.keeps.map(({ directory, rows }) => ({ directory, rows: rows.map(rowWords) })), none: planned.keeps.length === 0 ? NONE_KEPT_SAYS : "" },
    ],
    submit: { label: "Settle", enabled: marks && planned.removes.length > 0 },
    marks,
  };
}
