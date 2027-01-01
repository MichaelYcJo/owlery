// The reads from outside, one subject of the daemon: the read from git of
// each work item's new commits and of its branch, with its record, from its
// folder or, where that is gone by hand, from the branch, and what its owed
// words wait for, at an interval while a client is connected and at
// once where a chain's end or a restore asks for it, and the branch such a
// read gives a work item with no branch yet, and the records a client reads
// at a work item's head for its inspection sheet. The root (`daemon.ts#Daemon`)
// builds it once, and passes it by name the state it reads that other
// subjects share and the acts of other subjects it calls (`ReadsUses`). What
// it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { basename, isAbsolute, posix } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Inspection, TakenWork } from "../shared/protocol-chain";
import type { WorkItemRoute } from "../shared/protocol-route";
import type { SkeletonName } from "../shared/protocol-skeletons";
import { type CameBack, type Changes, type CommitMark, type WorkItemRoles, type WorkItemWorkflow, madeButSays } from "../shared/protocol-work-item";
import { type BranchOwed, BranchNotMade, makeBranch } from "./branch-making";
import { branchReadChange } from "./branch-read-change";
import { cameBackAt } from "./came-back";
import { type BranchAsk, type BranchRead, type BaseStands, baseStands, branchChanges, branchCommits, branchHead, buildCommits, changesFrom, headCounts, readBranches } from "./branch-since-base";
import { ROUTING_TRAILERS_READ } from "./chain/record-names";
import { buildAt, frameAt, recordedRead, takenWorkSays } from "./chain/standing";
import type { QueueChange } from "./change-queue";
import { blobAt, fileReadAt, takenWork, worktreeHead } from "./commit-reads";
import type { RecordSubject } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import { cutText } from "./daemon-text";
import type { WordSubject } from "./daemon-word";
import type { BranchReading } from "./daemon-work-items";
import type { BranchFollowSubject } from "./daemon-branch-follow";
import { whileStanding } from "./diff-reads";
import { GATE_OUTPUT_CHARS } from "./gate";
import { INSPECTION_FILE } from "./inspection-records";
import { backRecords, commitMarks, noBackRecords } from "./inspection-sheet-records";
import { routeAt, verdictAt, workItemInspection } from "./inspection-state";
import type { LateReversalsSubject } from "./late-reversals";
import type { SinceMergeReading, SinceMergeSubject } from "./since-merge";
import type { UnruledQuestionsSubject } from "./unruled-questions";
import type { Ledger } from "./ledger";
import type { ModelOutcomes } from "./model-outcomes";
import type { HeldTold } from "./held-told";
import { basePrefix } from "./hotfix-prefix";
import { namedCheck, testRunnerAt } from "./test-runner";
import { type RecordPlace, placePath, placeStood } from "./record-source";
import { rootlessAt } from "./records-place";
import { restsOnWork } from "./prerequisite-hold";
import { restingOnHold } from "./request-hold";
import { backRecordsSent } from "./records-sent";
import type { Held, RepositoryStore } from "./repositories";
import type { WorkflowReader } from "./workflow-choice";
import { closed } from "./worktree-git";
import { noRecordsSays, pathSent, readWorkPath } from "./work-path-reads";
import { branchName, headStands } from "./worktrees";

/** What a read of a repository's branches (`branch-since-base.ts#readBranches`) asked of one work item, what it gave, and the read's turn, taken before it asked (`ReadsSubject.turns`). */
interface BranchReadOf {
  turn: number;
  asked: BranchAsk;
  read: BranchRead;
}

/** The options of the daemon the reads read, each as `daemon.ts#DaemonOptions` states it. */
export interface ReadsOptions {
  now?: () => number;
  commitPollMs?: number;
  gateOutputChars?: number;
}

/** The commit a work item's records are read at for its inspection sheet: its branch's head, or its worktree's `HEAD` for a work item with no branch yet. It throws the sentence that names the head it cannot read, which `says` words, given the branch or the worktree it would be the head of. */
export async function recordsHead({ item, repository }: Held, says = (of: string): string => `Owlery cannot read the head of ${of}.`): Promise<string> {
  // A work item with no branch yet is read at its worktree's `HEAD`, and no routing names its directory, so it holds no records of an inspection.
  const head = item.branch === null ? await worktreeHead(item.worktree).catch(() => null) : await branchHead(repository.folder, item.branch);
  if (head === null) throw new Error(says(item.branch === null ? `the worktree ${item.worktree}` : `the branch ${item.branch}`));
  return head;
}

/** Whether a client's path names a place inside a work item's directory: a path from the directory with no empty start, so not from the disk's top, and no `..` part. */
function insideDirectory(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !isAbsolute(path) && !path.split(/[\\/]/u).includes("..");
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
  /** What git did not finish of the making of each work item's branch at its first commit, by the work item's id. */
  branchOwed: Map<number, BranchOwed>;
  /** Fired once the daemon's close has waited: it ends the making of a branch as it ends a commit (`daemon.ts#Daemon.close`). */
  ending: { readonly signal: AbortSignal };
  /** The reads of one work item's branch under way that a chain's end asked for, which the daemon's close waits for. */
  branchReads: Set<Promise<void>>;
  /** The cost ledger, whose entries of a work item that cleared the record of the work items that cleared takes its rounds from. */
  ledger: Pick<Ledger, "ofRepository">;
  /** The record of the work items that cleared, which a read of a head whose inspection is cleared adds a line to. */
  outcomes: Pick<ModelOutcomes, "noteCleared">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the reads call, by the name the root holds each subject under. */
  record: Pick<RecordSubject, "judgeAtHead" | "readRecord" | "readAtHead" | "goneByHand" | "placeOf" | "flushTimes">;
  repositories: Pick<RepositoriesSubject, "readRecords">;
  word: Pick<WordSubject, "readOwedAt">;
  /** What the clients were told of why a person's hand act is held in a work item. */
  heldTold: Pick<HeldTold, "moved" | "saysGone">;
  /** Told what each read of a work item's branch found, and follows a rename made outside Owlery where the branch is gone (`daemon-branch-follow.ts#BranchFollowSubject.read`). */
  branchFollow: Pick<BranchFollowSubject, "read">;
  /** Reads the merged commit of a work item with a reversed decision, and answers whether its late reversals read otherwise (`late-reversals.ts#LateReversalsSubject.read`). */
  lateReversals: Pick<LateReversalsSubject, "read">;
  /** Reads how many commits of a merged work item's branch its pull request and the base do not hold, where what that is read by moved (`since-merge.ts#SinceMergeSubject.read`). */
  sinceMerge: Pick<SinceMergeSubject, "read">;
  /** Has a merged work item's record hold what it owes the person (`unruled-questions.ts#UnruledQuestionsSubject.tell`). */
  unruled: Pick<UnruledQuestionsSubject, "tell">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Starts the chains a request's batch held, where it no longer holds them (`daemon-chain-start.ts#ChainStartSubject.startRequest`). */
  startRequest: (request: number) => void;
  /** Has the hold of a repository's chains that rest on the work their build is built after read again (`daemon-prerequisites.ts#PrerequisitesSubject.readAgain`). */
  readAgain: (repositoryId: number) => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Reads a work item's workflow at a commit, whose skeleton the reading of its inspection and of its route asks the step of (`workflow-choice.ts#workflowReader`). */
  workflowOf: WorkflowReader;
}

export class ReadsSubject {
  commitTimer: NodeJS.Timeout | undefined;
  private commitsReadAt = 0;
  // The read of the counts under way, which a hello that arrives meanwhile waits on, and after whose end a `readLists` that arrives meanwhile reads again.
  readingCommits: Promise<void> | undefined;
  // The reads of a branch, counted in the order they begin, and the turn of the read of each work item's branch whose answer was last taken, by the work item's id. A read takes as long as git needs, so one that began earlier can end later.
  private turns = 0;
  private readonly taken = new Map<number, number>();
  private readonly store: ReadsUses["store"];
  private readonly clients: ReadsUses["clients"];
  private readonly renaming: ReadsUses["renaming"];
  private readonly commitCounts: ReadsUses["commitCounts"];
  private readonly aheadCounts: ReadsUses["aheadCounts"];
  private readonly branches: ReadsUses["branches"];
  private readonly branchOwed: ReadsUses["branchOwed"];
  private readonly ending: ReadsUses["ending"];
  private readonly branchReads: ReadsUses["branchReads"];
  private readonly ledger: ReadsUses["ledger"];
  private readonly outcomes: ReadsUses["outcomes"];
  private readonly isClosed: ReadsUses["isClosed"];
  private readonly record: ReadsUses["record"];
  private readonly repositories: ReadsUses["repositories"];
  private readonly word: ReadsUses["word"];
  private readonly heldTold: ReadsUses["heldTold"];
  private readonly branchFollow: ReadsUses["branchFollow"];
  private readonly startRequest: ReadsUses["startRequest"];
  private readonly readAgain: ReadsUses["readAgain"];
  private readonly lateReversals: ReadsUses["lateReversals"];
  private readonly sinceMerge: ReadsUses["sinceMerge"];
  private readonly unruled: ReadsUses["unruled"];
  private readonly send: ReadsUses["send"];
  private readonly broadcastInbox: ReadsUses["broadcastInbox"];
  private readonly queueChange: ReadsUses["queueChange"];
  private readonly workflowOf: ReadsUses["workflowOf"];

  constructor(private readonly options: ReadsOptions, uses: ReadsUses) {
    this.store = uses.store;
    this.clients = uses.clients;
    this.ledger = uses.ledger;
    this.outcomes = uses.outcomes;
    this.renaming = uses.renaming;
    this.commitCounts = uses.commitCounts;
    this.aheadCounts = uses.aheadCounts;
    this.branches = uses.branches;
    this.branchOwed = uses.branchOwed;
    this.ending = uses.ending;
    this.branchReads = uses.branchReads;
    this.isClosed = uses.isClosed;
    this.record = uses.record;
    this.heldTold = uses.heldTold;
    this.branchFollow = uses.branchFollow;
    this.startRequest = uses.startRequest;
    this.readAgain = uses.readAgain;
    this.lateReversals = uses.lateReversals;
    this.sinceMerge = uses.sinceMerge;
    this.unruled = uses.unruled;
    this.repositories = uses.repositories;
    this.word = uses.word;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
    this.workflowOf = uses.workflowOf;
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
   * records say of its chain, or, where a person removed the worktree's folder,
   * from its branch once the pass knows its head and before the facts of that
   * head, which are read by the directory the branch gave (`readFromBranch`), and from each
   * repository's working tree what it holds of the records place, then
   * which words of the person's each record owes, and whether the branch's new name is owed (`daemon-word.ts#WordSubject.readOwedAt`), then what the merged commit
   * of each merged work item with a reversed decision holds (`late-reversals.ts#LateReversalsSubject.read`), and tells
   * every client where a count changed, a branch's head moved, the facts of a head were read again, a record
   * reads otherwise, a repository's records place is another, what a
   * work item's owed commit waits for changed, its late reversals changed or why a person's hand act is
   * held reads otherwise than a client was told (`held-told.ts#HeldTold.moved`), as where the work
   * item's folder went or came back (#1225). An archived
   * work item keeps what was last read of its branch and of its record, and its merged commit is asked for until it was read once. The
   * records on disk are read first and without a wait, so a `ready` that goes
   * out before git has answered still carries them. For a work item whose
   * records are read from its branch it carries what was last held. Once the
   * records and the branches are read, it takes the turn of each request with
   * a chain that rests on the request's hold (`daemon-chain-start.ts#ChainStartSubject.startRequest`).
   */
  private async readCommits(): Promise<void> {
    const open = this.store.workItems().filter(({ item }) => item.archivedAt === null);
    // Every record is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const recorded = open.map((held) => this.record.readRecord(held));
    this.record.flushTimes();
    // The branches of one repository's work items are read together, by one process where git can (`branch-since-base.ts#readBranches`).
    const reads = new Map<Held, BranchReadOf>();
    const byRepository = new Map<string, { held: Held; asked: BranchAsk }[]>();
    for (const held of open) {
      const { baseCommit, branch, baseBranch } = held.item;
      // What was asked is kept beside the answer, since a rename can give the work item another branch before the answer comes.
      if (baseCommit !== null && branch !== null) byRepository.set(held.repository.folder, [...(byRepository.get(held.repository.folder) ?? []), { held, asked: { branch, baseCommit, baseBranch } }]);
    }
    await Promise.all(
      [...byRepository].map(async ([repo, asks]) => {
        const turn = (this.turns += 1);
        const read = await readBranches(repo, asks.map(({ asked }) => asked));
        asks.forEach(({ held, asked }, at) => reads.set(held, { turn, asked, read: read[at]! }));
      }),
    );
    const each = async (held: Held): Promise<boolean> => {
      // The record of a work item whose folder is gone by hand goes first: it finds the directory the facts of the head are read by.
      const fromBranch = await this.readFromBranch(held, reads.get(held));
      return (await this.readBranch(held, reads.get(held))) || fromBranch;
    };
    const moved = [...recorded, ...(await Promise.all(open.map(each)))];
    // The records, the folders and the branches a request's hold stands on are read now, and no act of the daemon tells that one of them ended the hold, as where a folder came back, so the pass takes the turn of each request that still has a chain resting there.
    for (const request of new Set(this.store.workItems().flatMap(({ item }) => (item.archivedAt === null && restingOnHold(item.chain) !== undefined ? (item.request ?? []) : [])))) this.startRequest(request);
    // Every repository is read, so `some` is not what gathers the answers: it would stop at the first that changed.
    const placed = this.store.repositories().map((repository) => this.repositories.readRecords(repository));
    const owing = await Promise.all(open.map((held) => this.word.readOwedAt(held)));
    const held = open.map((each) => this.heldTold.moved(each));
    // An archived work item is read too, until one read of it succeeded, since its preview says that the merged commit does not hold a reversal, or may not.
    // What a merged work item's record owes the person is written in a commit that may take minutes, so the pass does not wait for it, and the act sends the lists itself.
    for (const each of open) void this.unruled.tell(each);
    const late = await Promise.all(this.store.workItems().map((each) => this.lateReversals.read(each)));
    if (moved.includes(true) || placed.includes(true) || owing.includes(true) || held.includes(true) || late.includes(true)) this.broadcastInbox();
  }

  /** Has the records of a work item whose folder is gone by hand read at the commit its branch stands at, as the pass read it, and answers whether they read otherwise (`daemon-record.ts#RecordSubject.readAtHead`). It asks nothing of a work item with no branch, of one whose branch was not found, or of one whose folder stands or was removed by an archive. */
  private async readFromBranch(held: Held, given: BranchReadOf | undefined): Promise<boolean> {
    const branch = given === undefined ? held.item.branch : given.asked.branch;
    if (branch === null || !this.record.goneByHand(held)) return false;
    // A work item from before the base commit was recorded is in no read of its repository's branches, so its head is asked for alone.
    const head = given === undefined ? await branchHead(held.repository.folder, branch) : given.read.head;
    return head === null ? false : this.record.readAtHead(held, { branch, head });
  }

  /**
   * Reads one work item's new commits from git, and answers whether a count
   * changed, its branch's head moved or the facts of the head that stayed were
   * read again, as `branch-read-change.ts#branchReadChange`
   * judges what the read changes against what is kept. How far a branch is ahead of its
   * base branch and behind it is counted at every read, since the base moves
   * by itself, and a base that moved while the head stayed is a change. The
   * commits, the changed files, the inspection the head holds
   * (`inspection-state.ts#workItemInspection`), the commits its records name, read after the inspection since the commit that lapsed it is among them (`marksOf`), what came back from its pull request on its way back, read after the inspection too (`cameBackOf`), the route its routing names (`inspection-state.ts#routeAt`), the work it took from another work item's branch before its base held it (`tookOf`) and how many commits of its own change a path outside its records with whether the base took one of them (`buildCommitsOf`), whether it holds a build (`builtOf`), and whether it holds a frame, a crafter's build is owed there and what that build waits for (`frameOf`) are read only where the head is another
   * commit than the one they were last read at, or where the place of the work
   * item's records (`daemon-record.ts#RecordSubject.placeOf`) names another
   * directory than the one that read was made by, or names one where that read
   * was made by none, as after the branch of a work item whose folder is gone
   * by hand was read, or a folder that was gone stands again, or where the caller has them read `anew`, and so is the base's hotfix prefix
   * (`hotfix-prefix.ts#basePrefix`); the changed files, that prefix, that count and whether a build stands are read again too where the
   * distance from the base changed while the head stayed (`changesOf`), and an
   * inspection that stands there, with the marks and what came back, where the
   * count ahead did, since the base gained commits of the branch then and the
   * inspection can lapse at them (`base-gained.ts`). How many commits of a
   * merged work item's branch its pull request and the base do not hold is
   * read where the head, the base, the pull request or the records' directory
   * is another than it was read by (`since-merge.ts#SinceMergeSubject.read`),
   * so a merge stored while the head stayed has it read, and a count that
   * reads otherwise is a change. Where the head moved, the count of every commit
   * at the new head is kept only once those facts are read at it, beside
   * them, so no client is sent the count of one head beside the facts of
   * another. The inspection is kept in memory alone, and the copy a
   * look keeps of the lists is never read for it: a daemon that starts reads
   * it again from git. A work item with no branch yet is read at the commit
   * its worktree's `HEAD` stands at, as its branch's head would be, and its
   * head holds no inspection, since no routing names its directory. Where that
   * `HEAD` names a branch or holds a commit made in the worktree, the work
   * item is then given its branch (`branchUp`). A work item with a branch is
   * read through `branch-since-base.ts#readBranches`, and `given` is what a
   * read of its repository's branches already asked and gave of it.
   *
   * What the read gives is written at its end, in one step, and only where no
   * read of the work item's branch that began later was taken before: a slow
   * read that began before a commit puts nothing over the reading of that
   * commit, and answers that nothing changed. A read that has not
   * ended, was dropped or threw is not taken, so it keeps no other read from
   * writing. Where git itself failed, the read finds no branch
   * (`branch-since-base.ts#readBranches`) and is taken so, and the next read
   * brings the branch back.
   *
   * A read taken that finds the head moved since the read before has the hold
   * of a chain that rests on the work its build is built after read again
   * (`readAgain`), so a commit a person makes by hand that changes the plan's
   * block writes the wait's list again or starts the chain.
   */
  async readBranch({ repository, item }: Held, given?: BranchReadOf, anew = false): Promise<boolean> {
    // A work item from before the base commit was recorded has nothing to count from.
    const { baseCommit, branch } = given?.asked ?? item;
    const turn = given?.turn ?? (this.turns += 1);
    if (baseCommit === null) return false;
    const repo = repository.folder;
    let count: number | null;
    let head: string | null;
    let stands: BaseStands = { base: null, distance: null };
    if (branch === null) {
      // A work item with no branch yet is read at its worktree's `HEAD`, which is where its work is.
      [count, head] = await headCounts(repo, item.worktree, baseCommit);
    } else {
      ({ count, head, ...stands } = given?.read ?? (await readBranches(repo, [{ branch, baseCommit, baseBranch: item.baseBranch }]))[0]!);
    }
    // A rename takes the old name away before the store holds the new one, and a read in between finds no branch. It is dropped, and the next read is of the new name.
    if (this.renaming.has(item.id) || item.branch !== branch) return false;
    // The look for a rename waits in the repository's queue of changes, and no read of the branches waits for it: one it follows has the branch read again under its new name.
    if (branch !== null) void this.branchFollow.read({ repository, item }, branch, head);
    // A `HEAD` at the base commit can still name a branch the worktree took up, so `headStands` is asked there too.
    if (branch === null && head !== null && this.takesBranch(item.id, await headStands(item.worktree, baseCommit))) this.branchUp(item.id);
    if (branch === null && item.baseBranch !== null && head !== null) stands = await baseStands(repo, item.baseBranch, head);
    const { distance } = stands;
    const held = this.branches.get(item.id);
    // Where the records are is asked once for all that is read by it, so no two facts of one reading are read by two directories.
    const place = this.record.placeOf({ repository, item });
    // What was read at this head without a directory, or by another one, is read again by the one the place names now. Where there is no place now, what was read stays.
    const again = head !== null && held !== undefined && place !== null && (anew || placePath(place) !== held.directory);
    const change = branchReadChange({ head: again ? null : (held?.head ?? null), count: this.commitCounts.get(item.id) ?? null, distance: this.aheadCounts.get(item.id) ?? null }, { head, count, distance });
    /** How far the head goes past what merged. */
    const sinceMergeAt = (at: string): Promise<SinceMergeReading | null> => this.sinceMerge.read({ repository, item }, { baseCommit, head: at, ...stands, directory: place === null ? null : placePath(place) }, held?.sinceMerge ?? null);
    /** Writes what the read gives, the reading where the branch has one, and answers whether the read was taken. */
    const take = (reading: BranchReading | undefined): boolean => {
      if (turn < (this.taken.get(item.id) ?? 0)) return false;
      this.taken.set(item.id, turn);
      this.aheadCounts.set(item.id, distance);
      this.commitCounts.set(item.id, count);
      if (reading === undefined) this.branches.delete(item.id);
      else {
        this.branches.set(item.id, reading);
        if (held !== undefined && held.head !== reading.head) this.record.judgeAtHead(item.id);
      }
      return true;
    };
    // A base that moved while the head stayed can move the commit the two last share, as where the base took commits of the branch, and the changed files are read from that commit, so they are read again at the head that stayed. Such a move changes the count ahead, so a distance that stayed asks no read. An inspection can lapse at such a move too (`base-gained.ts`), so where the count ahead changed it is read again with what is read by it.
    if (change.head.kind === "same" || change.head.kind === "count") {
      const inspected = held !== undefined && place !== null && held.inspection !== null && distance?.ahead !== this.aheadCounts.get(item.id)?.ahead ? this.inspectedOf(item, held.head, place) : null;
      // What was read by a directory that is found no more stays, as where the head stayed.
      const lost = place === null && held !== undefined && held.directory !== null;
      const based = change.distance && held !== undefined ? await Promise.all([this.changesOf(item, repo, baseCommit, held.head), basePrefix(repo, item.baseBranch), inspected, lost ? held.built : this.builtOf(item, repo, baseCommit, held.head, distance !== null, place), lost ? { buildCommits: held.buildCommits, buildTaken: held.buildTaken } : this.buildCommitsOf(item, repo, baseCommit, held.head, { count, ...stands }, place)]) : null;
      const sinceMerge = held === undefined ? null : await sinceMergeAt(held.head);
      const since = sinceMerge?.commits !== held?.sinceMerge?.commits;
      // What nothing read again stays the reading itself.
      return take(held === undefined || (based === null && sinceMerge === held.sinceMerge) ? held : { ...held, ...(based === null ? {} : { changes: based[0], prefix: based[1], built: based[3], ...based[4], ...based[2] }), sinceMerge }) && (change.distance || change.head.kind === "count" || since);
    }
    // A branch that is gone takes what was read of it with it, and where the look finds the name a rename gave it, the read after that brings each back.
    if (change.head.kind === "gone") return take(undefined);
    const moved = change.head.head;
    // Read at the commit and not at the branch, so what is kept is what that head holds though the branch moves meanwhile.
    const [commits, changes, inspected, { route, reviewed, roles, skeleton, workflow }, took, committed, prefix, rootless, built, frame, sinceMerge] = await Promise.all([branchCommits(repo, baseCommit, moved), this.changesOf(item, repo, baseCommit, moved), this.inspectedOf(item, moved, place), this.routeOf(item, moved, place), this.tookOf(item, baseCommit, moved, item.baseBranch !== null && distance !== null, place), this.buildCommitsOf(item, repo, baseCommit, moved, { count, ...stands }, place), basePrefix(repo, item.baseBranch), rootlessAt(repo, moved), this.builtOf(item, repo, baseCommit, moved, distance !== null, place), this.frameOf(item, moved, place), sinceMergeAt(moved)]);
    // The counts are kept here, with what was read at their head, and not before the reading: a client told of another change while git answered is sent the counts and the reading of one head.
    if (!take({ head: moved, commits, changes, ...inspected, route, reviewed, rootless, roles, skeleton, workflow, took, ...committed, built, ...frame, sinceMerge, prefix, directory: place !== null && placeStood(place, item) ? placePath(place) : null })) return false;
    // A commit can change the block of the plan the hold reads, and no write of the store tells of it.
    if (held !== undefined && held.head !== moved && restsOnWork(item)) this.readAgain(repository.id);
    if (inspected.inspection?.state === "cleared") this.noteCleared(item, repo, inspected.inspection.commit);
    return true;
  }

  /** The files a head of the work item's branch changed, read from the commit it last shares with the work item's base branch (`branch-since-base.ts#changesFrom`), so the view's list and the Changes tab's source `branch` name the same files. */
  private async changesOf(item: Held["item"], repo: string, baseCommit: string, head: string): Promise<Changes | null> {
    return branchChanges(repo, await changesFrom(repo, baseCommit, item.baseBranch, head), head);
  }

  /** Has the record of the work items that cleared note this one, cleared at `commit`, from its rounds in the ledger and at the daemon's clock (`model-outcomes.ts#ModelOutcomes.noteCleared`). */
  private noteCleared(item: Held["item"], repo: string, commit: string): void {
    this.outcomes.noteCleared({ workItemId: item.id, repo, branch: item.branch }, commit, this.ledger.ofRepository(repo), (this.options.now ?? Date.now)());
  }

  /**
   * How many commits of the branch's own a head of the work item's branch
   * holds after its base commit that change a path outside the work item's own
   * directory, the one `place` names, and at any path where there is no place,
   * and whether the base took one of them
   * (`branch-since-base.ts#buildCommits`), read against the count of its commits
   * and the base as `stands` gives them at that head. Null, and none taken, where git could not say, which the log then says.
   */
  private async buildCommitsOf(item: Held["item"], repo: string, baseCommit: string, head: string, stands: Omit<BranchRead, "head">, place: RecordPlace | null): Promise<Pick<BranchReading, "buildCommits" | "buildTaken">> {
    try {
      const { count, taken } = await buildCommits(repo, baseCommit, head, stands, place === null ? null : placePath(place));
      return { buildCommits: count, buildTaken: taken };
    } catch (error) {
      console.error(`the build's commits of work item ${String(item.id)} were not read: ${error instanceof Error ? error.message : String(error)}`);
      return { buildCommits: null, buildTaken: false };
    }
  }

  /**
   * Whether a head of the work item's branch holds a build, by the reading
   * the chain's order stands on (`chain/standing.ts#buildAt`), in the work
   * item's own directory, the one `place` names, and at any path where there
   * is no place. `baseNamed` says that the read of where the branch stands
   * found the stored base, so no process asks for its commit again. Null where
   * git could not say, which the log then says.
   */
  private async builtOf(item: Held["item"], repo: string, baseCommit: string, head: string, baseNamed: boolean, place: RecordPlace | null): Promise<boolean | null> {
    try {
      return await buildAt(place?.folder ?? repo, place?.directory ?? null, head, [item.baseBranch, baseCommit], new Map([baseCommit, ...(baseNamed && item.baseBranch !== null ? [item.baseBranch] : [])].map((base) => [base, base] as const)));
    } catch (error) {
      console.error(`whether work item ${String(item.id)} holds a build was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** Whether a head of the work item's branch holds a frame, whether a crafter's build is owed there and which issues' work the plan has that build wait for, by the records the chain's order reads them from (`chain/standing.ts#frameAt`), in the work item's own directory, the one `place` names. None of them where there is no place. Where git could not say, which the log then says, `framed` is null, so the lists keep what the work item's records say, no build is owed, and what the build waits for is not known. It is not known either where there is no place because the worktree's folder is gone and the branch did not answer yet. */
  private async frameOf(item: Held["item"], head: string, place: RecordPlace | null): Promise<Pick<BranchReading, "framed" | "buildOwed" | "buildAfter">> {
    try {
      return place === null ? { framed: false, buildOwed: false, buildAfter: existsSync(item.worktree) ? [] : null } : await frameAt(place.folder, place.directory, head);
    } catch (error) {
      console.error(`whether work item ${String(item.id)} holds a frame and owes a build was not read: ${error instanceof Error ? error.message : String(error)}`);
      return { framed: null, buildOwed: false, buildAfter: null };
    }
  }

  /** Whether what the worktree of a work item with no branch holds for one (`worktrees.ts#headStands`) is to be made its branch now: a branch its `HEAD` names, and a commit other than the one git was last ended at while it made the branch there. */
  private takesBranch(workItemId: number, stands: Awaited<ReturnType<typeof headStands>>): stands is NonNullable<typeof stands> {
    return stands !== null && ("branch" in stands || this.branchOwed.get(workItemId)?.commit !== stands.commit);
  }

  /**
   * Gives a work item with no branch yet the branch its worktree holds for
   * one (`worktrees.ts#headStands`), in the queue of its repository's
   * changes, behind the creations, the renames of a branch and the deletes, so a rename and a
   * read never both make one: the branch the worktree's `HEAD` names, taken
   * up as one Owlery did not make, and otherwise a branch Owlery makes at the
   * commit made there (`branch-making.ts#makeBranch`), named from the work item's
   * title as `worktrees.ts#branchName` names it, with the worktree then on
   * it. What the worktree holds is read again in that turn, and nothing is
   * done where the daemon has closed, or the work item is gone, is archived,
   * since the branch of no archived work item is read, or has a branch by then, as
   * a rename that waited ahead of the turn gives it.
   * Where git did not end well and the worktree is on the branch it made, the
   * work item has the branch, and the log and the lists say what git did not
   * finish (`WorkItem.branchUnfinished`). Where
   * git refuses, for a rebase under way or any other reason, nothing
   * is stored, the log says why, and the next read tries again. Where git was
   * ended, no read tries again while the worktree's `HEAD` stands at that
   * commit, since each try can hold the queue for the whole limit, and the
   * lists say why the branch was not made (`WorkItem.branchOwed`). The
   * daemon's close ends the making. Every client is told of the branch, and
   * of a making that was ended.
   */
  private branchUp(workItemId: number): void {
    const up = async (): Promise<void> => {
      try {
        const held = this.store.workItem(workItemId);
        if (this.closed || !held || held.item.archivedAt !== null || held.item.branch !== null) return;
        const { worktree, title } = held.item;
        const stands = await headStands(worktree, held.item.baseCommit);
        if (!this.takesBranch(workItemId, stands)) return;
        const taken = "branch" in stands;
        const branch = taken ? stands.branch : await branchName(held.repository.folder, title, worktree);
        if ("commit" in stands) {
          const words = await makeBranch(worktree, branch, this.ending.signal).catch((error: unknown) => {
            if (error instanceof BranchNotMade && error.ended) {
              this.branchOwed.set(workItemId, { made: false, commit: stands.commit, said: error.message.replace(/\.$/u, "") });
              this.broadcastInbox();
            }
            throw error;
          });
          if (words !== null) {
            // A commit made in the worktree while git switched is on the branch too, so `HEAD` is read again.
            this.branchOwed.set(workItemId, { made: true, commit: await worktreeHead(worktree).catch(() => stands.commit), said: closed(words) });
            console.error(`the branch of work item ${String(workItemId)}: ${madeButSays(branch, closed(words))}`);
          }
        }
        if (this.store.setWorkItem(workItemId, { branch, ownsBranch: !taken })) this.broadcastInbox();
      } catch (error) {
        console.error(`the branch of work item ${String(workItemId)} was not made: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    void this.queueChange({ workItem: workItemId }, up);
  }

  /** The inspection a head of the work item's branch holds (`inspectionOf`) and its newest verdict, whichever it is (`verdictOf`), with what is read by the inspection at that head: the commits its records name (`marksOf`) and what came back on its way back (`cameBackOf`). */
  private async inspectedOf(item: Held["item"], head: string, place: RecordPlace | null): Promise<Pick<BranchReading, "inspection" | "verdict" | "marks" | "cameBack">> {
    const [inspection, verdict] = await Promise.all([this.inspectionOf(item, head, place), this.verdictOf(head, place)]);
    const [marks, cameBack] = await Promise.all([this.marksOf(item, head, inspection, place), this.cameBackOf(item, head, inspection, place)]);
    return { inspection, verdict, marks, cameBack };
  }

  /** The newest verdict of the inspection a head of the work item's branch holds in `place` (`inspection-state.ts#verdictAt`), its reason or question cut at `daemon-text.ts#STATE_TEXT_CHARS`. Null where there is no place and where the head holds none that reads. */
  private async verdictOf(head: string, place: RecordPlace | null): Promise<BranchReading["verdict"]> {
    const verdict = place === null ? null : await verdictAt(place.folder, place.directory, head);
    return verdict === null ? null : { ...verdict, says: cutText(verdict.says) };
  }

  /** The inspection a head of the work item's branch holds, read in `place`, its sentence cut at `daemon-text.ts#STATE_TEXT_CHARS`, since a sentence that quotes a line the reader refuses can be long. Null where it holds none, and where git did not read the file at that head. It throws what `workItemInspection` throws. */
  private async inspectionIn(item: Held["item"], head: string, place: RecordPlace | null): Promise<Inspection | null> {
    const inspection = await workItemInspection(item, head, this.workflowOf, place);
    return inspection?.why ? { ...inspection, why: cutText(inspection.why) } : inspection;
  }

  /** The place an inspection is read in: the one given, or the place of the work item's records now (`daemon-record.ts#RecordSubject.placeOf`) where the caller gives none. */
  private inspectionPlace(item: Held["item"], place: RecordPlace | null | undefined): RecordPlace | null {
    const held = this.store.workItem(item.id);
    return place !== undefined ? place : held === undefined ? null : this.record.placeOf(held);
  }

  /** The inspection `inspectionIn` gives, for the watch's merge, which a read that failed must not take for one with no cleared inspection: null only where git says that the head holds no inspection that counts, and git's words thrown where it could not read the file. */
  async inspectionRead(item: Held["item"], head: string, place?: RecordPlace | null): Promise<Inspection | null> {
    const at = this.inspectionPlace(item, place);
    const inspection = await this.inspectionIn(item, head, at);
    if (inspection === null && at !== null) await fileReadAt(at.folder, head, posix.join(placePath(at), INSPECTION_FILE));
    return inspection;
  }

  /** The inspection `inspectionIn` gives, or null too where it throws, which the log then says. */
  async inspectionOf(item: Held["item"], head: string, place?: RecordPlace | null): Promise<Inspection | null> {
    try {
      return await this.inspectionIn(item, head, this.inspectionPlace(item, place));
    } catch (error) {
      console.error(`the inspection of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** What came back from the work item's pull request on its way back, read at a head of its branch with the inspection the daemon read there (`came-back.ts#cameBackAt`), in the work item's own directory, the one `place` names. Null where there is no place, and where git could not say, which the log then says. */
  private async cameBackOf(item: Held["item"], head: string, inspection: Inspection | null, place: RecordPlace | null): Promise<CameBack | null> {
    try {
      return place === null ? null : await cameBackAt(place.folder, place.directory, head, inspection);
    } catch (error) {
      console.error(`what came back on the way back of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** The commits the records at a head of the work item's branch name, read with the inspection the daemon read at that head (`inspection-sheet-records.ts#commitMarks`), in the work item's own directory, the one `place` names. None where there is no place, and where git could not say, which the log then says. */
  private async marksOf(item: Held["item"], head: string, inspection: Inspection | null, place: RecordPlace | null): Promise<CommitMark[]> {
    try {
      return place === null ? [] : await commitMarks(place.folder, place.directory, head, inspection);
    } catch (error) {
      console.error(`the commits the records of work item ${String(item.id)} name were not read: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /**
   * The other work item's commit a head of the work item's branch took before
   * its base held it (`commit-reads.ts#takenWork`), with the sentence the line
   * says of it (`chain/standing.ts#takenWorkSays`): read against the base
   * commit and, where the work item records one that names a commit, its base
   * branch, which the read of where the branch stands already found
   * (`baseNamed`, `branch-since-base.ts#readBranches`), so no git process of
   * its own asks it. A base branch that names no commit, as after it was
   * deleted, renamed or pruned, is left out, as `daemon-chain-run.ts#ChainRunSubject.chainBase` leaves the stored one out, and the
   * base commit alone bounds the reading. The line reads the stored base,
   * which the chain also reads until round 1's record names another: until
   * then the line and the chain's refusal read the same range, and from then
   * on the chain reads the recorded base (`chain/standing.ts#baseOf`) and the
   * line still reads the stored one. It is read with the work item's
   * own directory the one `place` names. Null where it took none, where there
   * is no place and the worktree's folder is gone, and where git could not say, which the log then says.
   */
  private async tookOf(item: Held["item"], baseCommit: string, head: string, baseNamed: boolean, place: RecordPlace | null): Promise<TakenWork | null> {
    // Without a place and with the folder gone there is no directory to tell the work item's own commits by, and git cannot run in that folder.
    if (place === null && !existsSync(item.worktree)) return null;
    try {
      const branch = baseNamed && item.baseBranch !== null ? [item.baseBranch] : [];
      const taken = await takenWork(place?.folder ?? item.worktree, [baseCommit, ...branch], head, place === null ? null : basename(place.directory), ROUTING_TRAILERS_READ);
      return taken === null ? null : { ...taken, says: takenWorkSays(taken) };
    } catch (error) {
      console.error(`the work the branch of work item ${String(item.id)} took was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** What the routing a head of the work item's branch holds, in the directory `place` names, says of its route and of who plans and who builds it, the skeleton of its workflow there and the names of that workflow and its inspector module (`inspection-state.ts#routeAt`), and none of them where git could not say, which the log then says. */
  private async routeOf(item: Held["item"], head: string, place: RecordPlace | null): Promise<{ route: WorkItemRoute | null; reviewed: string | null; roles: WorkItemRoles | null; skeleton: SkeletonName | null; workflow: WorkItemWorkflow | null }> {
    try {
      return await routeAt(item, head, this.workflowOf, place);
    } catch (error) {
      console.error(`the route of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return { route: null, reviewed: null, roles: null, skeleton: null, workflow: null };
    }
  }

  /** Whether the routing the commit `head` of the work item's branch holds in `place` takes no inspection and that commit owes the step `reviewed`, the end of its route (`inspection-state.ts#routeAt`). It is false where git could not say, which the log then says. */
  async reviewedAt(item: Held["item"], head: string, place: RecordPlace | null): Promise<boolean> {
    return (await this.routeOf(item, head, place)).reviewed !== null;
  }

  /**
   * Reads the work item's branch now, after the read of every branch that is
   * under way, and tells every client where it moved: a chain that rested or
   * stopped has committed the records of its stages, and the inspection they hold
   * is read without a wait of one interval, and a work item restored from its
   * archive was read by no read meanwhile. A read of every branch that starts
   * while this one is under way began later, and this one then writes nothing
   * over it (`readBranch`). The daemon's close waits for the read. With `anew`
   * the facts of a head that stayed are read again too, for a caller that
   * found the inspection there otherwise than the reading holds it: it can
   * lapse at a move of the base that leaves the count ahead as it was, as
   * where the base stops naming the check that runs the suite.
   */
  readBranchNow(workItemId: number, anew = false): void {
    const under = this.readingCommits ?? Promise.resolve();
    const read = under.then(async () => {
      const held = this.store.workItem(workItemId);
      if (this.closed || !held || held.item.archivedAt !== null) return;
      if (await this.readBranch(held, undefined, anew)) this.broadcastInbox();
    });
    this.branchReads.add(read);
    // The set lets the read go once it has ended.
    void read.finally(() => this.branchReads.delete(read));
  }

  /** Has the lists tell every client that a work item's folder is gone, where one was told otherwise, and answers whether they say so: not where the folder was back as the lists were composed. A daemon that closed tells nobody (`diff-reads.ts#whileStanding`, #1225). */
  tellGone(held: Held): boolean {
    if (this.closed || this.heldTold.saysGone(held)) return true;
    this.broadcastInbox();
    return this.heldTold.saysGone(held);
  }

  /**
   * What `read` gives of a work item's records at their place
   * (`daemon-record.ts#RecordSubject.placeOf`), null where they have none. Where
   * that place is not the repository's own folder, the read is one of the
   * worktree: it is refused as one of a worktree that is gone once the lists
   * say so, or made again (`diff-reads.ts#whileStanding`), at the place the
   * records have then. A worktree that is gone gives no place, and an answer
   * from there would say that the head holds no records.
   */
  private atRecords<T>(held: Held, read: (place: RecordPlace | null) => Promise<T>): Promise<T> {
    const { worktree } = held.item;
    const kept = this.record.placeOf(held);
    if (kept !== null && kept.folder !== worktree) return read(kept);
    return whileStanding(worktree, () => read(this.record.placeOf(held)), () => this.tellGone(held), "the records of its stages");
  }

  /** Sends a client the records of a work item's inspection sheet, read at its head in the place of its records (`atRecords`), at its `readBackRecords`. */
  readBackRecords(socket: WebSocket, message: Extract<ClientMessage, { type: "readBackRecords" }>): void {
    const answer = async (): Promise<void> => {
      try {
        const held = this.store.workItem(message.workItemId);
        if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
        const { item } = held;
        const records = await this.atRecords(held, async (place) => {
          const head = await recordsHead(held);
          // The inspection the records are read with is the one the head holds, read again, so the commit that lapsed it is named for that head.
          const read = place === null ? noBackRecords(head) : await backRecords(place.folder, place.directory, head, await workItemInspection(item, head, this.workflowOf, place));
          // The base the chain reads the branch against says which check runs the suite, as in the pull request's body, and no record at the head does.
          const runner = namedCheck(await testRunnerAt(place?.folder ?? item.worktree, [place === null ? null : await recordedRead(place.folder, place.directory, head, [item.baseBranch]), item.baseBranch, item.baseCommit]));
          return backRecordsSent({ ...read, ...(runner === null ? {} : { testRunner: runner }) });
        });
        this.send(socket, { type: "backRecords", requestId: message.requestId, workItemId: item.id, records });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void answer();
  }

  /** Sends a client the path of a work item, composed from its records at its head in the place of its records (`atRecords`), at its `readPath`, and null where they have no place. A refusal names the head first where that is what cannot be read. It settles once it answered, which a board's next read waits for (`daemon-board.ts`). */
  readPath(socket: WebSocket, message: Pick<Extract<ClientMessage, { type: "readPath" }>, "requestId" | "workItemId">): Promise<void> {
    const answer = async (): Promise<void> => {
      try {
        const held = this.store.workItem(message.workItemId);
        if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
        const path = await this.atRecords(held, async (place) => {
          if (place !== null) return readWorkPath(held.item, place);
          // A head that cannot be read is refused, and is no head with no records.
          await recordsHead(held, noRecordsSays);
          return null;
        }).catch(async (error: unknown) => {
          // Where the folder is gone and the branch with it, no record is left anywhere, which says more than the folder's end does.
          await recordsHead(held, noRecordsSays);
          throw error;
        });
        this.send(socket, { type: "path", requestId: message.requestId, path: path === null ? null : pathSent(path) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    return answer();
  }

  /** Sends a client the text of one file of a work item's directory, read at its head in the place of its records (`atRecords`), at its `readRecordFile`. */
  readRecordFile(socket: WebSocket, message: Extract<ClientMessage, { type: "readRecordFile" }>): void {
    const answer = async (): Promise<void> => {
      try {
        const held = this.store.workItem(message.workItemId);
        if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
        const { item } = held;
        // The path is a client's, so it is read as whatever arrived.
        const path: unknown = message.path;
        if (!insideDirectory(path)) throw new Error(`Owlery reads a record only inside the work item's directory, and \`${String(path)}\` is not inside it.`);
        const text = await this.atRecords(held, async (place) => {
          if (place === null) throw new Error(`The worktree of work item ${String(item.id)} holds no directory of its own, so it holds no record.`);
          const head = await recordsHead(held);
          // A read whose head git named after the daemon's close reads no record's text, and the close ended the client it would answer.
          if (this.closed) return null;
          const read = await blobAt(place.folder, head, posix.join(placePath(place), path));
          if (read === null) throw new Error(`The head \`${head.slice(0, 7)}\` holds no file at \`${path}\` in the work item's directory.`);
          return read;
        });
        if (text === null) return;
        const chars = this.options.gateOutputChars ?? GATE_OUTPUT_CHARS;
        this.send(socket, { type: "recordFile", requestId: message.requestId, workItemId: item.id, path, text: text.slice(0, chars), cut: text.length > chars });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void answer();
  }
}
