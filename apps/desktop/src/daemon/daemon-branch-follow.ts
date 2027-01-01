// The follow of a branch a person renamed outside Owlery, one subject of the
// daemon: where a read finds a work item's branch gone, the look for the name
// git's own log gives it, the row `Branch` of the work item's `routing.md` and
// the store, in that order, and what is known of a branch that is gone and was
// not followed. The read of the branches asks for it while a client is
// connected, and the watch of the pull requests where it judges a merge, with
// no client too. The root (`daemon.ts#Daemon`) builds it once, and passes it by
// name the state it reads that other subjects share and the acts of other
// subjects it calls (`BranchFollowUses`). What git's log tells is read in
// `renamed-branch.ts`, and whether the records can take the name, and the
// row's write, stand in `renamed-routing.ts`.
import { existsSync } from "node:fs";
import { branchHead } from "./branch-since-base";
import type { QueueChange } from "./change-queue";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import { type Stood, branchBecame, branchGoneSays } from "./renamed-branch";
import { type NotTaken, type RowFound, recordsTell, routingTakes, routingToFollow } from "./renamed-routing";
import type { Held, RepositoryStore } from "./repositories";
import { branchOfHead } from "./worktree-git";

/** After how many looks in a row that found the branch gone the window says so, and git is asked no more where the last of them found no line of a rename. A rename writes its line before it is over, so a second look finds what a first one met half done. */
const LOOKS = 2;

/** What is known of a work item's branch that is gone and was not followed: the name the looks were for, how many looks in a row found it gone, and the names it may have by now, one or more, with why Owlery took none, or null where git's log tells of no rename of it. */
export interface GoneBranch {
  branch: string;
  reads: number;
  found: (NotTaken & { names: readonly string[] }) | null;
}

/** The state of the daemon the follow reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface BranchFollowUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem" | "workItems" | "setWorkItem">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the follow calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "whyNoRun" | "whatRuns">;
  word: Pick<WordSubject, "tryWord">;
  /** When an archive removed the work item's folder, or null where none did (`daemon-archive.ts#ArchiveSubject.folderRemovedOf`). */
  folderRemovedOf: (workItemId: number) => number | null;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
}

export class BranchFollowSubject {
  /** What is known of each branch that is gone and was not followed, by its work item's id. It lives in memory alone, so a daemon that starts looks again. */
  private readonly gone = new Map<number, GoneBranch>();
  /** The head last read of each work item's branch, by the work item's id. It tells the branch from another that bore the name, and holds after a rename in the window too, which moves no commit. */
  private readonly stood = new Map<number, Stood>();
  /** The look under way or queued for each work item, by its id. */
  private readonly looks = new Map<number, Promise<void>>();
  /** What the log last said of a look that failed, by the work item's id. */
  private readonly failed = new Map<number, string>();

  constructor(private readonly uses: BranchFollowUses) {}

  /**
   * The sentence of the work item's branch that is gone and was not followed
   * (`renamed-branch.ts#branchGoneSays`), or null where none is due: until
   * `LOOKS` looks in a row found it gone, for an archived work item and one
   * whose pull request reads merged, whose branch owes nothing more, and
   * while the chain runs, which finds its records by the old name and says
   * itself what stops it. Where git's log tells of no rename, none stands
   * either while the worktree's folder is gone, since the branch's old name
   * alone then brings no worktree back.
   */
  saysOf(item: Held["item"]): string | null {
    const known = this.goneOf(item.id);
    if (known === undefined || !this.isGone(item)) return null;
    if (item.archivedAt !== null || item.pullRequest?.state === "merged" || this.uses.workItems.whatRuns(item).chain) return null;
    return known.found === null && !existsSync(item.worktree) ? null : branchGoneSays(known.branch, known.found);
  }

  /** Changes what is known of the work item's branch by `change`, and sends the lists where its sentence reads otherwise after it. */
  private telling(item: Held["item"], change: () => void): void {
    const said = this.saysOf(item);
    change();
    if (this.saysOf(item) !== said) this.uses.broadcastInbox();
  }

  /** Whether `LOOKS` looks in a row found the work item's branch gone and did not follow it, which a read that git failed does not say. */
  isGone(item: Pick<Held["item"], "id" | "branch">): boolean {
    const known = this.goneOf(item.id);
    return known !== undefined && known.branch === item.branch && known.reads >= LOOKS;
  }

  /** What is known of the work item's branch that is gone and was not followed, or undefined where it stands or was not looked for. */
  goneOf(workItemId: number): GoneBranch | undefined {
    return this.gone.get(workItemId);
  }

  /** Drops what is known of a work item's branch, as where it is archived or deleted. */
  drop(workItemId: number): void {
    this.gone.delete(workItemId);
    this.stood.delete(workItemId);
    this.failed.delete(workItemId);
  }

  /**
   * Takes what a read of the work item's branch found, `head` being null where
   * it found no branch of the name. A branch that stands drops what was known
   * of it but the head, which is kept, and starts no process. For one that is gone it gives the promise of
   * the look's end (`look`), which never rejects, in the queue of the
   * repository's changes, so no rename in the window, creation or delete runs
   * beside it, and one look of a work item stands there at a time. It asks for
   * none where `LOOKS` looks in a row found the branch gone and the last of
   * them found no line of a rename.
   */
  read({ item }: Held, branch: string, head: string | null): Promise<void> | undefined {
    const { id } = item;
    if (head !== null) {
      this.telling(item, () => this.drop(id));
      this.stood.set(id, { commit: head, at: Date.now() });
      return undefined;
    }
    const known = this.gone.get(id);
    if (known?.branch === branch && known.found === null && known.reads >= LOOKS) return undefined;
    const under = this.looks.get(id);
    if (under !== undefined) return under;
    const look = this.uses
      .queueChange({ workItem: id }, () => this.look(id, branch))
      .catch((error: unknown) => {
        const said = error instanceof Error ? error.message : String(error);
        if (this.failed.get(id) !== said) console.error(`what became of the branch ${branch} of work item ${String(id)} was not read: ${said}`);
        this.failed.set(id, said);
        // What an earlier look found is said of the branch no longer, and the looks in a row begin again.
        this.telling(item, () => this.gone.delete(id));
      })
      .finally(() => this.looks.delete(id));
    this.looks.set(id, look);
    return look;
  }

  /** The commit the work item's branch points at, or null where the branch or the repository is gone. Where no branch of the name stands, it waits for the look first, and reads the branch under the name the work item has then. */
  async headOf({ repository, item }: Held): Promise<string | null> {
    const { branch } = item;
    if (branch === null) return null;
    const head = await branchHead(repository.folder, branch);
    await this.read({ repository, item }, branch, head);
    return item.branch === null || item.branch === branch ? head : branchHead(repository.folder, item.branch);
  }

  /** The work item where its branch can be followed from the name given, or null: where its branch is another by now, where it is archived, deleted or on its way there, and where its chain runs, which finds its records by the old name and is waited for with nothing kept of the look. A folder that is gone stops nothing here. */
  private openOf(id: number, branch: string): Held | null {
    const held = this.uses.store.workItem(id);
    if (this.uses.isClosed() || held === undefined || held.item.branch !== branch) return null;
    return this.uses.workItems.whyNoRun(id, () => true) !== null || this.uses.workItems.whatRuns(held.item).chain ? null : held;
  }

  /** Why nothing is written in the work item's worktree now: an agent's session works there, or a pane's stage or the broad gate stands on its files. */
  private atWork({ item }: Held): NotTaken | null {
    const { works, paneStage } = this.uses.workItems.whatRuns(item);
    if (works) return { why: "a session of the work item, or an agent it started, is working", once: "that has ended" };
    return paneStage === null ? null : { why: paneStage.kind === "gate" ? "the worktree's broad gate is running or waits for its turn" : "a pane of the work item is running a stage of its chain", once: "that has ended" };
  }

  /** Why the name is another work item's of the repository, archived or not, or null where it is none's. The work item looked for holds the old name. What ends it is another name and no delete of that work item, since a delete can remove the branch, which holds this one's commits. */
  private heldBy({ repository }: Held, name: string): NotTaken | null {
    const holder = this.uses.store.workItems().find((other) => other.repository.id === repository.id && other.item.branch === name)?.item;
    return holder === undefined ? null : { why: `the ${holder.archivedAt === null ? "" : "archived "}work item "${holder.title}" already has the branch ${name}`, once: "the branch has another name" };
  }

  /**
   * Looks for what became of the branch and, where git's log names the one
   * branch it is by now, has the work item go on under that name: the row of
   * its `routing.md` first, the store last, in one turn of the daemon's
   * thread, so a daemon that ends between the two leaves a row the next look
   * finds written. The row is then committed as after a rename in the window
   * (`daemon-word.ts#WordSubject.tryWord`), the lists are sent, and the
   * branch is read again. Whether Owlery made the branch stays as it was.
   *
   * Where the log names more than one branch, the one the worktree stands on is
   * taken, and otherwise none is. Where no commit of the work item's branch is
   * known, a name is taken only where the records on that branch tell that it
   * is the work item's (`renamed-routing.ts#recordsTell`). What is read before git answers is read again
   * after its last answer. Where the name is not taken, nothing is written and
   * nothing is stored, and what is known is kept (`goneOf`) for the next look
   * to judge again. While a session works in the work item whose names a look
   * found already, git is not asked for them again. It throws git's words where
   * git cannot read the repository, and nothing is then kept of such a look or
   * of the ones before it.
   */
  private async look(id: number, branch: string): Promise<void> {
    const asked = this.openOf(id, branch);
    if (asked === null) return;
    const { repository, item } = asked;
    const kept = this.gone.get(id);
    const known = kept?.branch === branch ? kept : undefined;
    const reads = (known?.reads ?? 0) + 1;
    const keep = (found: GoneBranch["found"]): void => this.telling(item, () => this.gone.set(id, { branch, reads, found }));
    const works = this.atWork(asked);
    if (known !== undefined && known.found !== null && works !== null) {
      // Work that ends lets no name through that the old name alone does.
      keep(known.found.once === null ? known.found : { names: known.found.names, ...works });
      return;
    }
    const became = await branchBecame({ repo: repository.folder, worktree: item.worktree, branch, createdAt: item.createdAt, read: this.stood.get(id) ?? null });
    this.failed.delete(id);
    if (became.stands) return this.telling(item, () => this.drop(id));
    const { names } = became;
    const on = names.length > 1 ? await branchOfHead(item.worktree) : null;
    const name = names.length > 1 ? names.find((each) => each === on) : names[0];
    let found: RowFound | null = null;
    const told = became.known || (name !== undefined && (await recordsTell({ repo: repository.folder, branch, baseCommit: item.baseCommit, baseBranch: item.baseBranch }, name)));
    if (name !== undefined && told && works === null && this.heldBy(asked, name) === null) found = await routingToFollow({ repo: repository.folder, worktree: item.worktree, branch, archivedAway: this.uses.folderRemovedOf(id) !== null, baseCommit: item.baseCommit, baseBranch: item.baseBranch, viewed: item.routeChange !== null }, name);
    // From here nothing waits: what is judged now holds until the store has the name.
    const held = this.openOf(id, branch);
    if (held === null) return;
    if (names.length === 0) {
      keep(null);
      return;
    }
    const judged = (): NotTaken | null => {
      if (!told) return { why: `neither a commit nor a record tells ${names.length === 1 ? "whether that branch" : "which of them"} holds this work`, once: null };
      if (name === undefined) return { why: "the worktree stands on none of them", once: "the worktree stands on the one that holds the work" };
      const refused = this.heldBy(held, name) ?? this.atWork(held);
      if (refused !== null) return refused;
      if (found === null) return { why: "the work item changed while Owlery looked", once: "Owlery has looked again" };
      return "why" in found ? found : routingTakes(item.worktree, found.file, branch, name);
    };
    const refused = judged();
    if (refused !== null || name === undefined) {
      if (refused !== null) keep({ names, ...refused });
      return;
    }
    this.uses.store.setWorkItem(id, { branch: name });
    this.drop(id);
    this.uses.word.tryWord(held);
    this.uses.broadcastInbox();
    this.uses.readBranchNow(id);
  }
}
