// The reads from outside, one subject of the daemon: the read from git of
// each work item's new commits and of its branch, with its record and what
// its owed words wait for, at an interval while a client is connected and at
// once where a chain's end or a restore asks for it, and the branch such a
// read gives a work item with no branch yet. The root (`daemon.ts#Daemon`)
// builds it once, and passes it by name the state it reads that other
// subjects share and the acts of other subjects it calls (`ReadsUses`). What
// it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { basename } from "node:path";
import type { CommitMark, Inspection, TakenWork, WorkItemRoute } from "../shared/protocol";
import { EARLIER_ROUTING_TRAILER, ROUTING_TRAILER, takenWorkSays } from "./chain";
import type { RecordSubject } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import { cutText } from "./daemon-text";
import type { WordSubject } from "./daemon-word";
import type { BranchReading } from "./daemon-work-items";
import { workItemDirectory } from "./decision-record";
import { commitMarks } from "./inspection-sheet-records";
import { routeAt, workItemInspection } from "./inspection-state";
import type { Held, RepositoryStore } from "./repositories";
import { type BranchAsk, type BranchRead, baseDistance, branchChanges, branchCommits, branchName, headCounts, headStands, makeBranch, readBranches, takenWork } from "./worktrees";

/** What a read of a repository's branches (`worktrees.ts#readBranches`) asked of one work item, and what it gave. */
interface BranchReadOf {
  asked: BranchAsk;
  read: BranchRead;
}

/** The options of the daemon the reads read, each as `daemon.ts#DaemonOptions` states it. */
export interface ReadsOptions {
  commitPollMs?: number;
}

/** The state of the daemon the reads read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface ReadsUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The clients connected, by their sockets. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** The work items whose branch is being renamed, by their ids. */
  renaming: ReadonlySet<number>;
  /** The new commits last read for each work item, by its id. */
  commitCounts: Map<number, number | null>;
  /** How far each work item's branch was last read to be from its base branch, by the work item's id. */
  aheadCounts: Map<number, { ahead: number; behind: number } | null>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: Map<number, BranchReading>;
  /** The reads of one work item's branch under way that a chain's end asked for, which the daemon's close waits for. */
  branchReads: Set<Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the reads call, by the name the root holds each subject under. */
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  repositories: Pick<RepositoriesSubject, "readRecords">;
  word: Pick<WordSubject, "readOwedAt">;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
}

export class ReadsSubject {
  commitTimer: NodeJS.Timeout | undefined;
  private commitsReadAt = 0;
  // The read of the counts under way, which a hello that arrives meanwhile waits on, and after whose end a `readLists` that arrives meanwhile reads again.
  readingCommits: Promise<void> | undefined;
  private readonly store: ReadsUses["store"];
  private readonly clients: ReadsUses["clients"];
  private readonly renaming: ReadsUses["renaming"];
  private readonly commitCounts: ReadsUses["commitCounts"];
  private readonly aheadCounts: ReadsUses["aheadCounts"];
  private readonly branches: ReadsUses["branches"];
  private readonly branchReads: ReadsUses["branchReads"];
  private readonly isClosed: ReadsUses["isClosed"];
  private readonly record: ReadsUses["record"];
  private readonly repositories: ReadsUses["repositories"];
  private readonly word: ReadsUses["word"];
  private readonly broadcastInbox: ReadsUses["broadcastInbox"];
  private readonly queueChange: ReadsUses["queueChange"];

  constructor(private readonly options: ReadsOptions, uses: ReadsUses) {
    this.store = uses.store;
    this.clients = uses.clients;
    this.renaming = uses.renaming;
    this.commitCounts = uses.commitCounts;
    this.aheadCounts = uses.aheadCounts;
    this.branches = uses.branches;
    this.branchReads = uses.branchReads;
    this.isClosed = uses.isClosed;
    this.record = uses.record;
    this.repositories = uses.repositories;
    this.word = uses.word;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
  }

  /** Whether the daemon closed (`ReadsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /**
   * Arranges the next read of the work items' new commits, an interval after
   * the last one where none is arranged yet. The reads follow one another
   * while a client is connected, and the hello of the next client to connect
   * starts them again.
   */
  private scheduleCommitRead(): void {
    if (this.closed || this.commitTimer !== undefined || this.readingCommits) return;
    const interval = this.options.commitPollMs ?? 3000;
    const wait = Math.max(0, this.commitsReadAt + interval - Date.now());
    this.commitTimer = setTimeout(() => {
      this.commitTimer = undefined;
      // Nobody reads the counts while no client is connected.
      if (this.clients.size === 0) return;
      void this.readCommitsNow();
    }, wait);
  }

  /** Reads the counts now, or gives the read under way: one read runs at a time. */
  readCommitsNow(): Promise<void> {
    if (this.readingCommits) return this.readingCommits;
    this.commitsReadAt = Date.now();
    const reading = this.readCommits().finally(() => {
      this.readingCommits = undefined;
      this.scheduleCommitRead();
    });
    this.readingCommits = reading;
    return reading;
  }

  /**
   * Reads from git the new commits of each work item that is not archived,
   * from its worktree its record of decisions and questions and what its
   * records say of its chain, and from each
   * repository's working tree what it holds of the records place, then
   * which words of the person's each record owes (`daemon-word.ts#WordSubject.readOwedAt`), and tells
   * every client where a count changed, a branch's head moved, a record
   * reads otherwise, a repository's records place is another or what a
   * work item's owed words wait for changed. An archived
   * work item keeps what was last read of its branch and of its record. The
   * records are read first and without a wait, so a `ready` that goes out
   * before git has answered still carries them.
   */
  private async readCommits(): Promise<void> {
    const open = this.store.workItems().filter(({ item }) => item.archivedAt === null);
    // Every record is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const recorded = open.map((held) => this.record.readRecord(held));
    this.record.flushTimes();
    // The branches of one repository's work items are read together, by one process where git can (`worktrees.ts#readBranches`).
    const reads = new Map<Held, BranchReadOf>();
    const byRepository = new Map<string, { held: Held; asked: BranchAsk }[]>();
    for (const held of open) {
      const { baseCommit, branch, baseBranch } = held.item;
      // What was asked is kept beside the answer, since a rename can give the work item another branch before the answer comes.
      if (baseCommit !== null && branch !== null) byRepository.set(held.repository.folder, [...(byRepository.get(held.repository.folder) ?? []), { held, asked: { branch, baseCommit, baseBranch } }]);
    }
    await Promise.all(
      [...byRepository].map(async ([repo, asks]) => {
        const read = await readBranches(repo, asks.map(({ asked }) => asked));
        asks.forEach(({ held, asked }, at) => reads.set(held, { asked, read: read[at]! }));
      }),
    );
    const moved = [...recorded, ...(await Promise.all(open.map((held) => this.readBranch(held, reads.get(held)))))];
    // Every repository is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const placed = this.store.repositories().map((repository) => this.repositories.readRecords(repository));
    const owing = await Promise.all(open.map((held) => this.word.readOwedAt(held)));
    if (moved.includes(true) || placed.includes(true) || owing.includes(true)) this.broadcastInbox();
  }

  /**
   * Reads one work item's new commits from git, and answers whether a count
   * changed or its branch's head moved. How far a branch is ahead of its
   * base branch and behind it is counted at every read, since the base moves
   * by itself, and a base that moved while the head stayed is a change. The
   * commits, the changed files, the inspection the head holds
   * (`inspection-state.ts#workItemInspection`), the commits its records name, read after the inspection since the commit that lapsed it is among them (`marksOf`), the route its routing names (`inspection-state.ts#routeAt`) and the work it took from another work item's branch before its base held it (`tookOf`) are read only where the head is another
   * commit than the one they were last read at, and so once for each branch
   * after the daemon starts. The inspection is kept in memory alone, and the copy a
   * look keeps of the lists is never read for it: a daemon that starts reads
   * it again from git. A work item with no branch yet is read at the commit
   * its worktree's `HEAD` stands at, as its branch's head would be, and its
   * head holds no inspection, since no routing names its directory. Where that
   * `HEAD` names a branch or holds a commit made in the worktree, the work
   * item is then given its branch (`branchUp`). A work item with a branch is
   * read through `worktrees.ts#readBranches`, and `given` is what a read of
   * its repository's branches already asked and gave of it.
   */
  async readBranch({ repository, item }: Held, given?: BranchReadOf): Promise<boolean> {
    // A work item from before the base commit was recorded has nothing to count from.
    const { baseCommit, branch } = given?.asked ?? item;
    if (baseCommit === null) return false;
    let changed = false;
    const repo = repository.folder;
    let count: number | null;
    let head: string | null;
    let distance: BranchRead["distance"] = null;
    if (branch === null) {
      // A work item with no branch yet is read at its worktree's `HEAD`, which is where its work is.
      [count, head] = await headCounts(repo, item.worktree, baseCommit);
    } else {
      ({ count, head, distance } = given?.read ?? (await readBranches(repo, [{ branch, baseCommit, baseBranch: item.baseBranch }]))[0]!);
    }
    // A rename takes the old name away before the store holds the new one, and a read in between finds no branch. It is dropped, and the next read is of the new name.
    if (this.renaming.has(item.id) || item.branch !== branch) return false;
    // A `HEAD` at the base commit can still name a branch the worktree took up, so `headStands` is asked there too.
    if (branch === null && head !== null && (await headStands(item.worktree, baseCommit)) !== null) this.branchUp(item.id);
    if (count !== (this.commitCounts.get(item.id) ?? null)) {
      this.commitCounts.set(item.id, count);
      changed = true;
    }
    if (branch === null) distance = item.baseBranch === null || head === null ? null : await baseDistance(repo, item.baseBranch, head);
    const known = this.aheadCounts.get(item.id) ?? null;
    if (distance?.ahead !== known?.ahead || distance?.behind !== known?.behind) {
      this.aheadCounts.set(item.id, distance);
      changed = true;
    }
    if (head === (this.branches.get(item.id)?.head ?? null)) return changed;
    if (head === null) {
      // The branch is gone, and what was read of it with it.
      this.branches.delete(item.id);
      return true;
    }
    // Read at the commit and not at the branch, so what is kept is what that head holds though the branch moves meanwhile.
    const inspected = this.inspectionOf(item, head);
    const [commits, changes, inspection, marks, { route, reviewed }, took] = await Promise.all([branchCommits(repo, baseCommit, head), branchChanges(repo, baseCommit, head), inspected, inspected.then((read) => this.marksOf(item, head, read)), this.routeOf(item, head), this.tookOf(item, baseCommit, head, item.baseBranch !== null && distance !== null)]);
    this.branches.set(item.id, { head, commits, changes, inspection, marks, route, reviewed, took });
    return true;
  }

  /**
   * Gives a work item with no branch yet the branch its worktree holds for
   * one (`worktrees.ts#headStands`), on `daemon.ts#Daemon.changing`, behind the
   * creations, the renames of a branch and the deletes, so a rename and a
   * read never both make one: the branch the worktree's `HEAD` names, taken
   * up as one Owlery did not make, and otherwise a branch Owlery makes at the
   * commit made there (`worktrees.ts#makeBranch`), named from the work item's
   * title as `worktrees.ts#branchName` names it, with the worktree then on
   * it. What the worktree holds is read again in that turn, and nothing is
   * done where the daemon has closed, or the work item is gone, is archived,
   * since git is read for no archived work item, or has a branch by then, as
   * a rename that waited ahead of the turn gives it.
   * Where git refuses, for a rebase under way or any other reason, nothing
   * is stored, the log says why, and the next read tries again. Every client
   * is told of the branch.
   */
  private branchUp(workItemId: number): void {
    const up = async (): Promise<void> => {
      try {
        const held = this.store.workItem(workItemId);
        if (this.closed || !held || held.item.archivedAt !== null || held.item.branch !== null) return;
        const { worktree, title } = held.item;
        const stands = await headStands(worktree, held.item.baseCommit);
        if (stands === null) return;
        const taken = "branch" in stands;
        const branch = taken ? stands.branch : await branchName(held.repository.folder, title, worktree);
        if (!taken) await makeBranch(worktree, branch);
        if (this.store.setWorkItem(workItemId, { branch, ownsBranch: !taken })) this.broadcastInbox();
      } catch (error) {
        console.error(`the branch of work item ${String(workItemId)} was not made: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    void this.queueChange(up);
  }

  /** The inspection a head of the work item's branch holds, its sentence cut at `daemon-text.ts#STATE_TEXT_CHARS`, since a sentence that quotes a line the reader refuses can be long. Null where it holds none and where git could not say, which the log then says. */
  async inspectionOf(item: Held["item"], head: string): Promise<Inspection | null> {
    try {
      const inspection = await workItemInspection(item, head);
      return inspection?.why ? { ...inspection, why: cutText(inspection.why) } : inspection;
    } catch (error) {
      console.error(`the inspection of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** The commits the records at a head of the work item's branch name, read with the inspection the daemon read at that head (`inspection-sheet-records.ts#commitMarks`), in the work item's own directory, the one `decision-record.ts#workItemDirectory` finds for the branch in its worktree. None where the worktree holds no such directory, and where git could not say, which the log then says. */
  private async marksOf(item: Held["item"], head: string, inspection: Inspection | null): Promise<CommitMark[]> {
    try {
      const directory = workItemDirectory(item.worktree, item.branch);
      return directory === null ? [] : await commitMarks(item.worktree, directory, head, inspection);
    } catch (error) {
      console.error(`the commits the records of work item ${String(item.id)} name were not read: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * The other work item's commit a head of the work item's branch took before
   * its base held it (`worktrees.ts#takenWork`), with the sentence the line
   * says of it (`chain.ts#takenWorkSays`): read against the base commit and,
   * where the work item records one that names a commit, its base branch,
   * which the read of where the branch stands already found (`baseNamed`,
   * `worktrees.ts#readBranches`), so no git process of its own asks it. A
   * base branch that names no commit, as after it was deleted, renamed or
   * pruned, is left out, as `daemon-chain-run.ts#ChainRunSubject.chainBase` leaves the stored one out, and the
   * base commit alone bounds the reading. The line reads the stored base,
   * which the chain also reads until round 1's record names another: until
   * then the line and the chain's refusal read the same range, and from then
   * on the chain reads the recorded base (`chain.ts#baseOf`) and the line
   * still reads the stored one. It is read with the work item's
   * own directory the one `decision-record.ts#workItemDirectory` finds for
   * the branch in its worktree. Null where it took none, and where git could
   * not say, which the log then says.
   */
  private async tookOf(item: Held["item"], baseCommit: string, head: string, baseNamed: boolean): Promise<TakenWork | null> {
    try {
      const directory = workItemDirectory(item.worktree, item.branch);
      const branch = baseNamed && item.baseBranch !== null ? [item.baseBranch] : [];
      const taken = await takenWork(item.worktree, [baseCommit, ...branch], head, directory === null ? null : basename(directory), [ROUTING_TRAILER, EARLIER_ROUTING_TRAILER]);
      return taken === null ? null : { ...taken, says: takenWorkSays(taken) };
    } catch (error) {
      console.error(`the work the branch of work item ${String(item.id)} took was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** What the routing a head of the work item's branch holds says of its route (`inspection-state.ts#routeAt`), and none where git could not say, which the log then says. */
  private async routeOf(item: Held["item"], head: string): Promise<{ route: WorkItemRoute | null; reviewed: string | null }> {
    try {
      return await routeAt(item, head);
    } catch (error) {
      console.error(`the route of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return { route: null, reviewed: null };
    }
  }

  /**
   * Reads the work item's branch now, after the read of every branch that is
   * under way, and tells every client where it moved: a chain that rested or
   * stopped has committed the records of its stages, and the inspection they hold
   * is read without a wait of one interval, and a work item restored from its
   * archive was read by no read meanwhile. A read that began before the
   * chain's last commit ends first, so it does not put an earlier head's
   * reading back over this one. The daemon's close waits for the read.
   */
  readBranchNow(workItemId: number): void {
    const under = this.readingCommits ?? Promise.resolve();
    const read = under.then(async () => {
      const held = this.store.workItem(workItemId);
      if (this.closed || !held || held.item.archivedAt !== null) return;
      if (await this.readBranch(held)) this.broadcastInbox();
    });
    this.branchReads.add(read);
    // The set lets the read go once it has ended.
    void read.finally(() => this.branchReads.delete(read));
  }
}
