// Which reversals of a person's the merged commit of their work item does not
// hold (issue #1842): the decisions that stand `reversed` in the work item's
// record, in its worktree, committed or not, or in the store of an archive that
// removed the folder, and that the record at the merged commit
// does not hold `reversed`. The merged commit is the head GitHub held of the
// pull request when it merged, as the daemon stored it, and it is what a
// settle comes to read whatever the merge's method. The comparison reads
// neither the main checkout nor the branch the work merged into, so it answers
// after a squash merge and after a settle removed the work item's directory.
//
// The record of the worktree, or of its copy in the store of an archive that
// removed the folder, is the one the daemon last read for the lists, so this
// module asks git for the merged commit's record alone. Where a person removed
// the folder by hand that is the record the branch holds, once a read of the
// branch gave it (`daemon-record.ts`), and it is compared with a merged commit
// read while the folder stood: with no directory in a worktree or a store, this
// module reads none. A commit
// never changes, so a reading of one the clone holds is kept in memory for as
// long as the work item stores that head and has that directory, and asks git
// nothing more. Nothing is stored: a daemon that starts reads it again. A
// work item whose stored pull request does not read merged, and one with no
// decision that stands `reversed`, cost no git at a read of the lists.
import { relative, sep } from "node:path";
import type { LateReversals } from "../shared/protocol-work-item";
import { commitsNamed } from "./commit-reads";
import type { RecordRead } from "./daemon-record";
import { recordIn } from "./decision-carry-checkout";
import { RECORD_FILE, workItemDirectory } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import type { Held } from "./repositories";
import type { StoredRecord } from "./worktree-archive";

/** What the merged commit holds of a work item's record: the commit, the work item's directory from the repository's top, and the ids of the decisions the record there holds `reversed`, none where the commit holds no such record, and null where the clone does not hold the commit. */
export interface MergedReading {
  head: string;
  directory: string;
  reversed: ReadonlySet<number> | null;
}

/** The directory of a work item in its worktree as `decision-record.ts#workItemDirectory` finds it, from the worktree's top, joined with `/`, or null where it finds none. */
export function directoryFromTop({ worktree, branch }: Pick<Held["item"], "worktree" | "branch">): string | null {
  const directory = workItemDirectory(worktree, branch);
  return directory === null ? null : relative(worktree, directory).split(sep).join("/");
}

/** The state of the daemon the late reversals read. */
export interface LateReversalsUses {
  /** What was last read of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, Pick<RecordRead, "decisions">>;
  /** What the store of an archive that removed the work item's folder gives of its records, or undefined where no store of it stands (`daemon-archive.ts#ArchiveSubject.storedRecordOf`). */
  storedRecord: (workItemId: number) => StoredRecord | undefined;
}

export class LateReversalsSubject {
  // The last reading of each work item's merged commit, by the work item's id.
  private readonly readings = new Map<number, MergedReading>();
  // What the last failed read of each work item threw, by its id, so the log says a failure that stays once.
  private readonly failed = new Map<number, string>();

  constructor(private readonly uses: LateReversalsUses) {}

  /** The late reversals of a work item as the lists carry them (`WorkItem.lateReversals`), from the record and the merged commit as last read, or null where its pull request does not read merged, where no decision is late, and where the merged commit was not read yet. It asks git nothing. */
  of(item: Held["item"]): LateReversals | null {
    const reading = this.readings.get(item.id);
    if (item.pullRequest?.state !== "merged" || reading?.head !== item.pullRequest.head) return null;
    const decisions = this.reversed(item.id).filter((id) => reading.reversed?.has(id) !== true);
    return decisions.length === 0 ? null : { directory: reading.directory, decisions, known: reading.reversed !== null };
  }

  /**
   * Reads the merged commit of a work item where its pull request reads
   * merged and a decision of it stands `reversed`, and answers whether `of`
   * gives something else than before. A reading that knows the commit is not
   * asked again. One the clone did not hold is, since a fetch can bring it,
   * but for an archived work item, which keeps what was last read of it. A
   * worktree that holds no directory of the work item asks nothing. Where an
   * archive removed the folder, the directory is the one the archive's store
   * names, and git is asked in the repository's folder. Where git
   * fails, the reading stays as it was and the log says why.
   */
  async read({ item, repository }: Held): Promise<boolean> {
    if (item.pullRequest?.state !== "merged" || this.reversed(item.id).length === 0) return false;
    if (item.archivedAt !== null && this.readings.get(item.id)?.head === item.pullRequest.head) return false;
    const stored = this.uses.storedRecord(item.id);
    const directory = stored === undefined ? directoryFromTop(item) : (stored.copy?.path ?? null);
    if (directory === null) return false;
    const before = JSON.stringify(this.of(item));
    try {
      await this.atMerge(item, directory, stored === undefined ? item.worktree : repository.folder);
      this.failed.delete(item.id);
    } catch (error) {
      const said = error instanceof Error ? error.message : String(error);
      if (this.failed.get(item.id) !== said) console.error(`the merged commit of work item ${String(item.id)} was not read: ${said}`);
      this.failed.set(item.id, said);
    }
    return JSON.stringify(this.of(item)) !== before;
  }

  /** What the merged commit of a work item holds of its record in that directory, kept as the work item's reading: the one kept where it knows that commit, and otherwise read from git, one call where the clone does not hold the commit and three at most. Git is asked in `folder`, a folder of the clone that stands. It throws git's words where git fails. */
  async atMerge(item: Held["item"], directory: string, folder: string = item.worktree): Promise<MergedReading> {
    const head = item.pullRequest?.head ?? "";
    const kept = this.readings.get(item.id);
    if (kept !== undefined && kept.reversed !== null && kept.head === head && kept.directory === directory) return kept;
    const reading: MergedReading = { head, directory, reversed: await reversedAt(folder, head, directory) };
    this.readings.set(item.id, reading);
    return reading;
  }

  /** Lets go of what was read of a work item the daemon no longer keeps. */
  drop(workItemId: number): void {
    this.readings.delete(workItemId);
    this.failed.delete(workItemId);
  }

  /** The ids of the decisions that stand `reversed` in the work item's record as last read, in the record's order. */
  private reversed(workItemId: number): number[] {
    return (this.uses.recordsRead.get(workItemId)?.decisions ?? []).filter(({ state }) => state === "reversed").map(({ id }) => id);
  }
}

/** The ids of the decisions the record of that directory holds `reversed` at a commit, or null where the clone does not hold the commit (`MergedReading.reversed`). It throws git's words where git fails. */
async function reversedAt(folder: string, commit: string, directory: string): Promise<ReadonlySet<number> | null> {
  if (((await commitsNamed(folder, [commit])).get(commit) ?? null) === null) return null;
  const text = await recordIn(folder, commit, `${directory}/${RECORD_FILE}`);
  return new Set(text === null ? [] : readDecisionRecord(text).decisions.filter(({ state }) => state.is === "reversed").map(({ id }) => id));
}
