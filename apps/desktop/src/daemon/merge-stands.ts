// What the daemon itself holds of a merge the person delegated, which changes
// with no commit on the branch, as the watch of the pull request
// (`daemon-pull-request.ts`) judges the merge by it. That subject makes it.
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { HeadRecord } from "./branch-record";
import type { mergeOwed } from "./chain/pull-request";
import { headUnreadSays, recordUnplacedSays } from "./chain/says";
import type { PullRequestUses } from "./daemon-pull-request";
import { RECORD_FILE, ROUTING_FILE, workItemDirectories } from "./decision-record";
import { standsStill } from "./merge-holds";
import { fileHere, mergeChosen, unreadBeforeMerge } from "./pull-request-watch";
import { placePath } from "./record-source";
import { rootOf } from "./records-place";
import type { Held } from "./repositories";

/** What `chain/pull-request.ts#mergeOwed` judges a merge by, and of that what the daemon holds itself, which changes with no commit on the branch (`MergeStandings.stands`). */
export type MergeAsked = Parameters<typeof mergeOwed>[0];
export type MergeStands = Pick<MergeAsked, "chosen" | "personMerges" | "releaseHold" | "still" | "unread">;

/** The state and the acts of the pull request's subject it reads, each as that states it. */
export type MergeStandsUses = Pick<PullRequestUses, "store" | "heavyReads" | "recordsRead" | "record" | "workItems" | "word" | "repositories" | "releaseHold" | "broadcastInbox">;

export class MergeStandings {
  constructor(private readonly uses: MergeStandsUses) {}

  /**
   * What the daemon itself holds of a delegated merge into `base`, as it stands
   * when this is asked: whether the person chose the merge, the branches the
   * person merges, the hold of a release, whether the work item stands still
   * (`merge-holds.ts#standsStill`), and the heavy decisions the person has
   * not read (`heavy-reads.ts`), the reversals that no commit holds or no fix
   * pass has answered, the steps left and the lines of the record that were not read, for which it reads the worktree's record again beside
   * the record at the head, in the `directory` it stands in there. Each can change in any wait, and none
   * of them moves the head, so `mergeRead` takes them here for every judgement
   * of the merge and keeps none of them, and the last judgement comes right
   * before the call. What it takes once beside them stands at the head it
   * names to GitHub, or is what GitHub answered.
   */
  stands(asked: Held["item"], base: string, recorded: HeadRecord | null): MergeStands {
    const held = this.uses.store.workItem(asked.id);
    // A work item the store holds no more is delegated by nobody.
    if (held === undefined) return { chosen: false, personMerges: [], releaseHold: null, still: false, unread: { heavy: 0, steps: 0, refused: [] } };
    const { repository, item } = held;
    if (this.uses.record.readRecord(held)) {
      this.uses.record.flushTimes();
      this.uses.broadcastInbox();
    }
    const read = this.uses.recordsRead.get(item.id);
    const text = this.uses.word.recordText(held);
    const branch = item.branch ?? asked.branch ?? "";
    const path = recorded === null ? RECORD_FILE : `${recorded.directory}/${RECORD_FILE}`;
    const unreadable = recorded !== null && "cannotRead" in recorded.record ? recorded.record.cannotRead : null;
    // Beside a head whose record was not read, the worktree's own is counted alone, so nothing of it stands as owed to that commit.
    const committed = recorded !== null && "text" in recorded.record ? recorded.record.text : text;
    const counted = unreadBeforeMerge({ read: read && { decisions: this.uses.heavyReads.marked(item.id, read.decisions), steps: read.steps, unread: read.unread }, committed, text, branch, path, holds: (decision) => this.uses.heavyReads.holds(item.id, decision) });
    // The directory can go, or a second one come, in any wait too. What it held is then no record with nothing in it.
    const apart = (recorded === null ? null : this.unplacedOf(item, branch, recorded.directory)) ?? (unreadable === null ? undefined : headUnreadSays({ branch, path, file: fileHere(text, counted.refused.length > 0) }, unreadable));
    const unread = apart === undefined ? counted : { ...counted, apart };
    return { chosen: mergeChosen(item), personMerges: this.uses.repositories.personMergesOf(repository.folder), releaseHold: this.uses.releaseHold(repository.id, base), still: standsStill(this.uses.workItems.whatRuns(item), item.chain), unread };
  }

  /** Why the merge is held where the worktree's one directory that names the branch is not `directory`, the head's (`says.ts#recordUnplacedSays`), or null where it is. */
  private unplacedOf(item: Held["item"], branch: string, directory: string): string | null {
    const naming = workItemDirectories(item.worktree, item.branch).map((each) => placePath({ folder: item.worktree, directory: each }));
    if (naming.length === 1 && naming[0] === directory) return null;
    const root = directory.slice(0, directory.indexOf("/"));
    // Where the root's own README is missing or is not a root's, no folder under it is read, whatever its routing names.
    const [folder, file] = rootOf(item.worktree) === null ? [root, `${root}/README.md`] : [directory, `${directory}/${ROUTING_FILE}`];
    const lost = naming.includes(directory) ? null : existsSync(join(item.worktree, folder)) ? file : folder;
    return recordUnplacedSays({ branch, directory, lost, others: naming.filter((each) => each !== directory) });
  }
}
