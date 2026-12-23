// The dialog of a repository's settle (issue #139), apart from the page that
// draws it: what it says of the plan the daemon answered with
// (`src/shared/protocol-settle.ts`), the directories the commit removes and
// keeps with the rows that keep each and the press of a row a person can
// carry to an issue (`./carry.ts`), why the plan is blocked, and whether its
// button makes the commit. Like every module of this folder, it draws
// nothing.
import type { Repository } from "../../shared/protocol-repository";
import type { SettlePlan, SettleRow } from "../../shared/protocol-settle";
import { refusalSays } from "./connection";

/** What the daemon answered the plan of a settle with: the plan, or its refusal, which names a request the daemon does not know as `unknown`. */
export type SettlePlanned = SettlePlan | { refusal: { message: string; unknown?: true } };

/** One row of a kept directory: what it says, and the id of the reversed decision its press "Carry to an issue…" carries, or null where it holds no press. */
export interface SettleRowWords {
  says: string;
  carries: number | null;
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
  close: string;
}

/** The sentence of the dialog's "Removes" where the commit removes no directory. */
export const NONE_REMOVED_SAYS = "No directory is left to remove.";
/** The sentence of the dialog's "Keeps" where the commit keeps no directory. */
export const NONE_KEPT_SAYS = "No directory is kept.";
/** What the dialog says until the plan is read. */
export const READING_SAYS = "Reading the records…";

/** The label of the press of a row that a reversed decision gives, which opens the dialog of a carry. */
export const CARRY_OPENS = "Carry to an issue…";

/** A row that keeps a directory as the dialog shows it: its line in the directory's `decisions.md` first where it has one, then why it keeps the directory, in the words the daemon gives the row (`protocol-settle.ts#SettleRow`), with the reversed decision it names, which a daemon of an earlier build leaves out. */
export function rowWords(row: SettleRow): SettleRowWords {
  return { says: row.line === null ? row.why : `Line ${String(row.line)}: ${row.why}`, carries: row.decision ?? null };
}

/**
 * What the dialog of a repository's settle says, given the plan the daemon
 * answered with, or null until it answers, and whether the dialog waits on
 * an answer: a plan read again or the commit's. The scope's sentence stands
 * whatever the plan holds. A refusal of the plan, the window's own sentence
 * for a daemon that does not know the request among them, stands where the
 * commit and the parts would. A plan that was read shows the commit's
 * subject and its branch, the sentence of a blocked plan, and the two
 * parts. "Settle" is on only where a plan was read, is not blocked, removes
 * a directory, and the dialog waits on no answer.
 */
export function settleDialog(repository: Repository, planned: SettlePlanned | null, awaiting: boolean): SettleWords {
  const head = `Settle the records: ${repository.name}`;
  const scope = "Owlery removes the directories under Removes in one commit on the branch named below and pushes nothing; it writes no rule change of a removed design into the policy documents, and each removed file stays in the repository's history.";
  const unread = { head, scope, commit: "", branch: "", blocked: "", parts: null, submit: { label: "Settle", enabled: false }, close: "Close" };
  if (planned === null) return { ...unread, reading: READING_SAYS };
  if ("refusal" in planned) return { ...unread, reading: refusalSays(planned.refusal) };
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
    submit: { label: "Settle", enabled: planned.blocked === null && planned.removes.length > 0 && !awaiting },
  };
}
