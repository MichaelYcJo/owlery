// The plan of a repository's settle as a client reads it (issue #139): the
// commit that removes each work item's directory under the records root's
// `threads/` that Owlery's settle reader does not keep, read at the commit
// the repository's main checkout stands at, with each directory it keeps and
// the rows that keep it. The daemon makes it (`src/daemon/settle-removal.ts`),
// and a client asks it with `planSettle` and confirms it with
// `settleRecords` (`protocol.ts`).

/** One row that keeps a directory: its 1-based line in the directory's `decisions.md`, or null for a reason that names no line of it, such as a reason its closing memo `gaps.md` gives, which names its own line where it stands on one, or the phases its `frame/plan.md` leaves open where a part of the work item is still to merge, which the work item's records alone end and no press does; and why it keeps the directory, in the words Owlery's settle command gives that row. */
export interface SettleRow {
  line: number | null;
  why: string;
  /** The id of the `reversed` decision that gives the row, which a person can carry to an issue. Every other row leaves it out, and so does each row of a daemon of an earlier build. */
  decision?: number;
  /** What a body of a pull request Owlery opens says in the place of `why`, on a row whose `why` holds words of a finding or of a line that did not read, which may be a finding's: a finding may tell of a defect that nobody has mended, so the body gives none of its words. Every other row leaves it out. */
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
