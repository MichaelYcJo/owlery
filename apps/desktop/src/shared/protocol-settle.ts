// The plan of a repository's settle as a client reads it (issue #139): the
// commit that removes each work item's directory under the records root's
// `threads/` that Owlery's settle reader does not keep, read at the commit
// the repository's main checkout stands at, with each directory it keeps and
// the rows that keep it. The daemon makes it (`src/daemon/settle-removal.ts`),
// and a client asks it with `planSettle` and confirms it with
// `settleRecords` (`protocol.ts`). A client ends one row that keeps a
// directory with `endSettleRow` below, or carries it to an issue by the
// messages of `protocol-carry.ts`, at a person's press (issue #2023,
// `src/daemon/kept-row-act.ts`), and then asks the plan again.

/** One row of a kept directory that a person can carry to an issue, as the press names it: a question, a stage's question or a row of the closing memo by its block's number, or the plan's open phases, which stand in one row. */
export type CarriedRow = { is: "question" | "ask"; id: number } | { is: "memo"; id: number } | { is: "plan" };

/** One row of a kept directory that a press ends, as the press names it: a step by its block's number, or a row a person can carry. */
export type EndedRow = { is: "step"; id: number } | CarriedRow;

/** What ends a row: the row, and each press a person ends it with. `take` marks a step taken. `answer` is for an open question, a stage's question with no ruling and an open row of the closing memo: `asks` is then the text answered, the question's or the row's `item:`, and a question of either kind holds its `options` and its `default`, null where it has none. `carry` takes such a row, or the plan's open phases, to an issue (`protocol-carry.ts`). A client shows no press for one it does not know. */
export interface RowEnds {
  row: EndedRow;
  does: ("take" | "answer" | "carry")[];
  asks?: string;
  options?: { label: string; implies: string }[];
  default?: string | null;
}

/** The client marks a step of a kept directory of the repository `id` taken, or sends the answer to a row, at a person's press: `branch` and `commit` are the plan's, `row` is the row's `ends.row`, and `answer` is the person's text for a row that `answer` ends, which the record holds as `answer-line.ts#answerLine` gives it, and is left out for a step. The daemon reads the plan again, and refuses with one sentence, with no file changed, where it is blocked, where the main checkout stands on another branch or at another commit, where the row no longer keeps the directory, and where the answer holds no words. It then writes the row's end into the one record and commits that file alone on that branch, with the trailer `AICD-Routing: no work item`, the person's git identity and the repository's hooks, and pushes nothing. Where the commit is not made, the record stands again as the commit holds it, or, where it was edited while the commit ran, as that edit left it, which the `error` then says. It waits behind the creations, the renames of a branch, the deletes and a settle's commit. It answers with `done` or with an `error`, and removes no directory. */
export interface EndSettleRow {
  type: "endSettleRow";
  requestId: number;
  id: number;
  directory: string;
  branch: string;
  commit: string;
  row: EndedRow;
  answer?: string;
}

/** One row that keeps a directory: its 1-based line in the directory's `decisions.md`, or null for a reason that names no line of it, such as a reason its closing memo `gaps.md` gives, which names its own line where it stands on one, or the phases its `frame/plan.md` leaves open where a part of the work item is still to merge; and why it keeps the directory, in the words Owlery's settle command gives that row. Where a record does not read or the directory is a branch's own work, those words say too what lets it go, since no press does. */
export interface SettleRow {
  line: number | null;
  why: string;
  /** The id of the decision that gives the row, which a person can carry to an issue: a `reversed` one, or a `returned` one whose step stands left. Every other row leaves it out, and so does each row of a daemon of an earlier build. */
  decision?: number;
  /** What ends the row, on each row that a press of the settle's dialog ends but for a decision's carry, which `decision` names. A returned decision's row holds both: its `ends` names the step beside it, which "Mark taken" ends. Every other row leaves it out, and so do each row of a directory that is a branch's own work, which still runs, and each row of a daemon of an earlier build. */
  ends?: RowEnds;
  /** What a body of a pull request Owlery opens says in the place of `why`, on a row whose `why` holds words of a finding, names one of a review round, or holds words of a line that did not read, which may be a finding's: a finding may tell of a defect that nobody has mended, so the body gives none of its words. Every other row leaves it out. */
  posts?: string;
}

/** A directory the settle's commit keeps, by its path from the repository's top with no slash at the end, with each row that keeps it. */
export interface SettleKept {
  directory: string;
  rows: SettleRow[];
}

/** What the settle's commit would remove and keep in a repository's main checkout, or why it cannot be made. */
export interface SettlePlan {
  /** The branch the main checkout stands on, which the commit lands on, or null where it stands on none. */
  branch: string | null;
  /** The full id of the commit the main checkout stands at, which the plan reads, or the empty text where the checkout has no commit yet. */
  commit: string;
  /** The subject of the settle's commit. */
  subject: string;
  /** Each directory the commit removes, by its path from the repository's top with no slash at the end, in the order of their paths. */
  removes: string[];
  /** Each directory the commit keeps, in the order of their paths. */
  keeps: SettleKept[];
  /** Why the commit cannot be made, as one sentence a client shows as it is, or null. */
  blocked: string | null;
  /** A text that differs wherever `branch`, `commit`, `removes`, `keeps` or `blocked` differs. A `settleRecords` carries the stamp of the plan the person read. */
  stamp: string;
}
