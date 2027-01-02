// The work items, one subject of the daemon: what a person sets on one, its
// rename and deletion, the end of its sessions, why nothing runs in it, what
// runs in it, the stage a pane told of it, and a work item as the lists carry
// it. Its
// creation stands in `daemon-creation.ts`, and its archive and restore in
// `daemon-archive.ts`, through which a delete reads and removes the store of
// an archive that removed the work item's folder. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`WorkItemsUses`). What it alone reads and writes stands here. What it
// decides of a setting and a rename from what it read stands in
// `work-item-setting.ts`, what finds, checks and writes the `routing.md` that
// takes a renamed branch's new name in `renamed-routing.ts`, and what it
// decides of a delete and of the sessions a request was told of in
// `archive-delete.ts`, each of which it calls where it read before.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { basename } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Inspection, Recorded, TakenWork } from "../shared/protocol-chain";
import type { WorkItemRoute } from "../shared/protocol-route";
import type { SkeletonName } from "../shared/protocol-skeletons";
import type { Running } from "../shared/protocol-sessions";
import { type CameBack, type Changes, type CommitInfo, type CommitMark, type PaneStage, type WorkItem, type WorkItemRoles, type WorkItemWorkflow, madeButSays } from "../shared/protocol-work-item";
import { type BranchOwed, makeBranch } from "./branch-making";
import { renameBranch } from "./branch-rename";
import { type AnsweredMeanwhile, answeredSays } from "./answered-meanwhile";
import type { QueueChange } from "./change-queue";
import type { AccountsSubject } from "./daemon-accounts";
import { realPathOf } from "./daemon-folders";
import type { MachineSubject } from "./daemon-machine";
import { END_WAIT_MS, endEventWaits, type Session } from "./daemon-panes";
import { NO_RECORD, type RecordRead, type RecordSubject } from "./daemon-record";
import { type HeavyReads, holdShown } from "./heavy-reads";
import { type RefusedCommit, routeCommit, waitShown } from "./merge-waits";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { RouteSubject } from "./daemon-route";
import type { WordSubject } from "./daemon-word";
import type { RecordTimes } from "./record-times";
import { type Renamed, routingFound, routingRenamed, routingTried } from "./renamed-routing";
import type { Held, RepositoryStore, StoredWorkItem } from "./repositories";
import type { LateReversalsSubject } from "./late-reversals";
import type { SinceMergeReading, SinceMergeSubject } from "./since-merge";
import type { Ledger } from "./ledger";
import type { LineCommentStore } from "./line-comments";
import type { UnsavedEditsSubject } from "./daemon-unsaved-edits";
import type { PaneAgents } from "./pane-agents";
import { type HeldStage, entryOfHeld, heldAfter, withPaneValue } from "./pane-stage-entries";
import type { LimitValue } from "./stage-windows";
import type { StageLine } from "./turn-socket";
import { handHeldWhy } from "./hand-git-act";
import { type HotfixPrefix, hotfixBranch } from "./hotfix-prefix";
import { hookShown } from "./pull-request-push";
import type { RunsBeside } from "./route-change";
import type { WhatRuns } from "./word-tries";
import { whyNothingStarts } from "./work-item-start";
import { type StoredWork, readLoss, readLossToRemove, removeBranch, removeWorktree } from "./worktree-loss";
import { closed } from "./worktree-git";
import { type RenamePlan, planBranchMaking, planBranchRename } from "./worktrees";
import { type PlanAsked, branchPlanned, planRenameTaken, renameTaken, settingStored, settingTaken } from "./work-item-setting";
import { deleteTaken, lossChecked, untoldSays } from "./archive-delete";
import type { BegunPush, WorkItemWrites } from "./work-item-writes";

/** Asks git for the plan a rename asks for (`work-item-setting.ts#planAsked`). */
function planOf(asked: PlanAsked): Promise<RenamePlan> {
  return asked.making ? planBranchMaking(asked.repo, asked.worktree, asked.title) : planBranchRename(asked.repo, asked.branch, asked.title, asked.owned);
}

/** The branch a delete of the work item removes: its branch where Owlery made it, and none where it has none or its branch is one Owlery did not make, which stays. */
function removedBranch(item: Pick<StoredWorkItem, "branch" | "ownsBranch">): string | null {
  return item.ownsBranch ? item.branch : null;
}

/** What the log says of a rename of a branch whose turn came after the daemon's close. */
const LATE_RENAME = "Nothing was renamed: the daemon closed before the rename's turn came.";

export const isIds = (value: unknown): value is number[] => Array.isArray(value) && value.every((id) => typeof id === "number");

export const isRunning = (value: unknown): value is Running => typeof value === "object" && value !== null && isIds((value as Running).panes) && isIds((value as Running).headless);

/** What was last read of a work item's branch, as the lists carry it. */
export interface BranchReading {
  head: string;
  commits: CommitInfo[] | null;
  changes: Changes | null;
  inspection: Inspection | null;
  /** The newest verdict of the inspection `head` holds (`inspection-state.ts#verdictAt`), as `WorkItem.recorded` carries it. */
  verdict: Recorded["verdict"];
  marks: CommitMark[];
  /** What came back on the way back at `head`, as `WorkItem.cameBack` carries it. */
  cameBack: CameBack | null;
  route: WorkItemRoute | null;
  reviewed: string | null;
  /** Whether `head` holds no records root, as `WorkItem.noRecords` carries it. */
  rootless: boolean;
  roles: WorkItemRoles | null;
  /** The skeleton of the workflow the work item runs at `head`, as `WorkItem.skeleton` carries it. */
  skeleton: SkeletonName | null;
  /** The workflow `head` chooses and the inspector module it names, as `WorkItem.workflow` carries them. */
  workflow: WorkItemWorkflow | null;
  took: TakenWork | null;
  /** How many commits of the branch's own `head` holds that change a path outside the work item's records, as `WorkItem.buildCommits` carries it. */
  buildCommits: number | null;
  /** Whether the base took one of `buildCommits`, as `WorkItem.buildTaken` carries it. */
  buildTaken: boolean;
  /** Whether `head` holds a build, as `WorkItem.built` carries it. */
  built: boolean | null;
  /** Whether `head` holds a frame, as `WorkItem.recorded` carries it, or null where git could not say. */
  framed: boolean | null;
  /** Whether a crafter's build is owed at `head`, as `WorkItem.buildOwed` carries it. */
  buildOwed: boolean;
  /** The issues the plan at `head` names as the work the build owed there waits for (`chain/standing.ts#frameAt`), which the rings of work items that wait for each other are read from (`daemon-rings.ts`), or null where git could not say. */
  buildAfter: readonly number[] | null;
  /** How far `head` goes past what merged, which `WorkItem.sinceMerge` is read from (`since-merge.ts#SinceMergeSubject.of`), or null where the pull request did not merge or it was not read yet. */
  sinceMerge: SinceMergeReading | null;
  /** The hotfix prefix as the work item's base branch held it at this read (`hotfix-prefix.ts#basePrefix`), which `WorkItem.hotfix` reads the branch's name under. */
  prefix: HotfixPrefix;
  /** The work item's directory of records that what is read through it was read by at `head`, from the repository's top (`record-source.ts#placePath`), or null where the read had no place of the records, and where it had the worktree and that was gone or held no `.git` when the read ended, so some of it may not have been found. */
  directory: string | null;
}

/** The options of the daemon the work items read, each as `daemon.ts#DaemonOptions` states it. */
export interface WorkItemsOptions {
  now?: () => number;
  endWaitMs?: number;
  configLimitMs?: number;
}

/** The state of the daemon the work items read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface WorkItemsUses {
  /** What the person was answered of a work item meanwhile (`answered-meanwhile.ts`). */
  answered: Pick<AnsweredMeanwhile, "since" | "drop">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "asked">;
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, which a pane's stage that ended gets one entry of. */
  ledger: Pick<Ledger, "add">;
  /** The panes, by their ids. */
  sessions: Map<number, Session>;
  /** The agents each pane's session started that have not ended. */
  paneAgents: PaneAgents;
  /** The headless sessions, by their ids. */
  headless: Map<number, HeadlessSession>;
  /** The work items an archive is under way for, by their ids. */
  archiving: Set<number>;
  /** The work items a delete is under way for, by their ids. */
  deleting: Set<number>;
  /** The work items of a repository whose removal keeps them on disk and is under way, by their ids. */
  removing: ReadonlySet<number>;
  /** The work items whose branch is being renamed, by their ids. */
  renaming: Set<number>;
  /** The new commits last read for each work item, by its id. */
  commitCounts: Map<number, number | null>;
  /** How far each work item's branch was last read to be from its base branch, by the work item's id. */
  aheadCounts: Map<number, { ahead: number; behind: number } | null>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: Map<number, BranchReading>;
  /** What git did not finish of the making of each work item's branch at its first commit, by the work item's id. */
  branchOwed: Map<number, BranchOwed>;
  /** Fired once the daemon's close has waited: it ends the making, the rename and the removal of a branch as it ends a commit (`daemon.ts#Daemon.close`). */
  ending: { readonly signal: AbortSignal };
  /** What was last read of each work item's record, by the work item's id, which the lists carry. */
  recordsRead: Map<number, RecordRead>;
  /** Which heavy decisions the person read, which the lists mark and a delete drops. */
  heavyReads: Pick<HeavyReads, "marked" | "drop">;
  /** When the daemon first read each block of each work item's record. */
  times: RecordTimes;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the work items call, by the name the root holds each subject under. */
  accountsSubject: Pick<AccountsSubject, "accountSetting" | "settingHeld">;
  machine: Pick<MachineSubject, "turns">;
  roleSessions: Pick<RoleSessionsSubject, "stopHeadless" | "endedHeadless">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  word: Pick<WordSubject, "wordOwedOf" | "refusedOf" | "markWaits" | "tryWord" | "onWorkItem">;
  route: Pick<RouteSubject, "routeOwedOf">;
  lateReversals: Pick<LateReversalsSubject, "of" | "drop">;
  sinceMerge: Pick<SinceMergeSubject, "of" | "drop">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Arranges the daemon's exit where nothing keeps it, and cancels it where something does. */
  checkIdle: () => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** Removes what the daemon keeps of a work item in its run folder: what its broad gate printed, the texts of its failed checks, and the commit of a stage's record it keeps until that stands (`stage-commit-kept.ts`). */
  dropKept: (workItemId: number) => void;
  /** The store of the pending line comments, which a delete drops a work item's comments from and the lists count. */
  comments: Pick<LineCommentStore, "count" | "drop">;
  /** The unsaved edits, whose path the lists carry and which a delete lets go (`daemon-unsaved-edits.ts#UnsavedEditsSubject`). */
  unsavedEdits: Pick<UnsavedEditsSubject, "pathOf" | "letGo">;
  /** Ends the command of a work item's broad gate, where one runs, and gives the promise of its end. */
  stopGate: (workItemId: number, by: "limit" | "request" | "daemon", why: string) => Promise<void> | undefined;
  /** Takes out the pane records of the work items given (`daemon-resume.ts#ResumeSubject.dropWorkItems`). */
  dropPaneRecords: (ids: ReadonlySet<number>) => void;
  /** Starts the chains a request's batch held, where it no longer holds them (`daemon-chain-start.ts#ChainStartSubject.startRequest`). */
  startRequest: (request: number) => void;
  /** When an archive removed the work item's folder, or null where none did (`daemon-archive.ts#ArchiveSubject.folderRemovedOf`). */
  folderRemovedOf: (workItemId: number) => number | null;
  /** What the store of an archive that removed the work item's folder keeps, as a loss names it, or null where none did (`daemon-archive.ts#ArchiveSubject.storedWorkOf`). */
  storedWorkOf: (workItemId: number) => StoredWork | null;
  /** Removes the store of an archive that removed the work item's folder, its manifest first, and frees the folder's path for a creation (`daemon-archive.ts#ArchiveSubject.removeStoreOf`). */
  removeStoreOf: (workItemId: number) => Promise<void>;
  /** Removes the copies of what was written in the work item's merges that were taken back, at a record a stage wrote again and at one Owlery put back after a stage (`taken-back-copies.ts#dropCopies`). */
  dropCopies: (workItemId: number) => void;
  /** Each text those copies hold, by its path from the run folder, and each folder of them that cannot be read, as a loss names them (`taken-back-copies.ts#keptTexts`). */
  keptTexts: (workItemId: number) => string[];
  /** Drops what is known of a work item's branch that is gone (`daemon-branch-follow.ts#BranchFollowSubject.drop`). */
  dropGoneBranch: (workItemId: number) => void;
  /** The sentence of a work item's branch that is gone and was not followed, or null where none is due (`daemon-branch-follow.ts#BranchFollowSubject.saysOf`). */
  goneBranchSays: (item: Held["item"]) => string | null;
}

export class WorkItemsSubject {
  // The stage a pane's session runs in each work item, by the work item's id, as the chain command told it on the turn socket, with the pane that told it (`stageTold`), which enters the ledger when the stage ends (`pane-stage-entries.ts`). It lives in memory alone, since a pane's process lives as long as the daemon that started it.
  private readonly paneStages = new Map<number, HeldStage>();
  private readonly store: WorkItemsUses["store"];
  private readonly ledger: WorkItemsUses["ledger"];
  private readonly sessions: WorkItemsUses["sessions"];
  private readonly paneAgents: PaneAgents;
  private readonly headless: WorkItemsUses["headless"];
  private readonly archiving: WorkItemsUses["archiving"];
  private readonly deleting: WorkItemsUses["deleting"];
  private readonly removing: WorkItemsUses["removing"];
  private readonly renaming: WorkItemsUses["renaming"];
  private readonly commitCounts: WorkItemsUses["commitCounts"];
  private readonly aheadCounts: WorkItemsUses["aheadCounts"];
  private readonly branches: WorkItemsUses["branches"];
  private readonly branchOwed: WorkItemsUses["branchOwed"];
  private readonly ending: WorkItemsUses["ending"];
  private readonly recordsRead: WorkItemsUses["recordsRead"];
  private readonly heavyReads: WorkItemsUses["heavyReads"];
  private readonly times: WorkItemsUses["times"];
  private readonly chains: WorkItemsUses["chains"];
  private readonly isClosed: WorkItemsUses["isClosed"];
  private readonly answered: WorkItemsUses["answered"];
  private readonly writes: WorkItemsUses["writes"];
  private readonly accountsSubject: WorkItemsUses["accountsSubject"];
  private readonly machine: WorkItemsUses["machine"];
  private readonly roleSessions: WorkItemsUses["roleSessions"];
  private readonly record: WorkItemsUses["record"];
  private readonly word: WorkItemsUses["word"];
  private readonly route: WorkItemsUses["route"];
  private readonly lateReversals: WorkItemsUses["lateReversals"];
  private readonly sinceMerge: WorkItemsUses["sinceMerge"];
  private readonly send: WorkItemsUses["send"];
  private readonly broadcastInbox: WorkItemsUses["broadcastInbox"];
  private readonly checkIdle: WorkItemsUses["checkIdle"];
  private readonly queueChange: WorkItemsUses["queueChange"];
  private readonly readBranchNow: WorkItemsUses["readBranchNow"];
  private readonly dropKept: WorkItemsUses["dropKept"];
  private readonly comments: WorkItemsUses["comments"];
  private readonly unsavedEdits: WorkItemsUses["unsavedEdits"];
  private readonly stopGate: WorkItemsUses["stopGate"];
  private readonly dropPaneRecords: WorkItemsUses["dropPaneRecords"];
  private readonly startRequest: WorkItemsUses["startRequest"];
  private readonly folderRemovedOf: WorkItemsUses["folderRemovedOf"];
  private readonly storedWorkOf: WorkItemsUses["storedWorkOf"];
  private readonly removeStoreOf: WorkItemsUses["removeStoreOf"];
  private readonly dropCopies: WorkItemsUses["dropCopies"];
  private readonly keptTexts: WorkItemsUses["keptTexts"];
  private readonly dropGoneBranch: WorkItemsUses["dropGoneBranch"];
  private readonly goneBranchSays: WorkItemsUses["goneBranchSays"];
  /** The end of the last rename of each work item's branch that was asked for and has not ended, by the work item's id. */
  private readonly renames = new Map<number, Promise<void>>();

  constructor(private readonly options: WorkItemsOptions, uses: WorkItemsUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.sessions = uses.sessions;
    this.paneAgents = uses.paneAgents;
    this.headless = uses.headless;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.removing = uses.removing;
    this.renaming = uses.renaming;
    this.commitCounts = uses.commitCounts;
    this.aheadCounts = uses.aheadCounts;
    this.branches = uses.branches;
    this.branchOwed = uses.branchOwed;
    this.ending = uses.ending;
    this.recordsRead = uses.recordsRead;
    this.heavyReads = uses.heavyReads;
    this.times = uses.times;
    this.chains = uses.chains;
    this.isClosed = uses.isClosed;
    this.answered = uses.answered;
    this.writes = uses.writes;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.roleSessions = uses.roleSessions;
    this.record = uses.record;
    this.word = uses.word;
    this.route = uses.route;
    this.lateReversals = uses.lateReversals;
    this.sinceMerge = uses.sinceMerge;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.checkIdle = uses.checkIdle;
    this.queueChange = uses.queueChange;
    this.readBranchNow = uses.readBranchNow;
    this.dropKept = uses.dropKept;
    this.comments = uses.comments;
    this.unsavedEdits = uses.unsavedEdits;
    this.stopGate = uses.stopGate;
    this.dropPaneRecords = uses.dropPaneRecords;
    this.startRequest = uses.startRequest;
    this.folderRemovedOf = uses.folderRemovedOf;
    this.storedWorkOf = uses.storedWorkOf;
    this.removeStoreOf = uses.removeStoreOf;
    this.dropCopies = uses.dropCopies;
    this.keptTexts = uses.keptTexts;
    this.dropGoneBranch = uses.dropGoneBranch;
    this.goneBranchSays = uses.goneBranchSays;
  }

  /** Whether the daemon closed (`WorkItemsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Sets a work item's pin, mute, group and account at a client's `setWorkItem`, and answers it. Whether the setting is taken, and what the store's answer gives, are `work-item-setting.ts#settingTaken`'s and `#settingStored`'s. */
  setWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "setWorkItem" }>): void {
    try {
      const taken = settingTaken(message, { workItem: (id) => this.store.workItem(id), accountSetting: (value) => this.accountsSubject.accountSetting(value) });
      if ("refused" in taken) throw new Error(taken.refused);
      const stored = settingStored(message.id, this.store.setWorkItem(message.id, taken.fields));
      if ("refused" in stored) throw new Error(stored.refused);
      // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (stored.changed) this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Answers a client's `planRename` with what a rename of the work item would make of its branch. Whether it is taken, and which of git's plans it asks for, are `work-item-setting.ts#planRenameTaken`'s. Where git's plan of a branch's rename gives no reason against it, the plan carries the one a read of the work item's records gives (`renamed-routing.ts#routingFound`). */
  planRename(socket: WebSocket, message: Extract<ClientMessage, { type: "planRename" }>): void {
    const plan = async (): Promise<void> => {
      try {
        const taken = planRenameTaken(message, (id) => this.store.workItem(id));
        if ("refused" in taken) throw new Error(taken.refused);
        const { asked } = taken;
        const planned = await planOf(asked);
        const held = this.store.workItem(message.id);
        if (!asked.making && planned.blocked === null && planned.branch !== null && held) {
          const found = await routingFound(this.renamedOf(held, asked.branch), planned.branch);
          if ("refused" in found) planned.blocked = found.refused;
        }
        this.send(socket, { type: "renamePlan", requestId: message.requestId, ...planned });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation or a rename is under way.
    void plan();
  }

  /** The work item as `renamed-routing.ts` reads it for a rename of its branch from the name given. */
  private renamedOf({ repository, item }: Held, branch: string): Renamed {
    return { repo: repository.folder, worktree: item.worktree, branch, archivedAway: this.folderRemovedOf(item.id) !== null };
  }

  /**
   * Renames a work item, and its branch where asked, at a client's
   * `renameWorkItem`, and answers it. Whether it is taken before git is asked,
   * which plan it asks for and what git's plan gives it are
   * `work-item-setting.ts#renameTaken`'s and `#branchPlanned`'s. A rename of a
   * branch then finds the `routing.md` that has to take the new name, and
   * writes that file once with the text it holds, right before git renames the
   * branch: each refusal of the two leaves the branch, the name and the lists
   * as they stood (`renamed-routing.ts#routingFound`, `#routingTried`). Once
   * git renamed the branch it writes the row, and where that fails after all,
   * `done` says so (`renamed-routing.ts#routingRenamed`).
   *
   * A rename that takes a branch waits behind the changes of its repository
   * and then for the worktree's turn, and reads everything it decides by in
   * that turn. One that the store or the running chain refuses before it asks
   * for that turn does not wait for it.
   */
  renameWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "renameWorkItem" }>): void {
    const rename = async (): Promise<void> => {
      // Whether this rename is the one that holds the work item's reads off. A rename of the name alone holds none, and ends no other rename's hold.
      let holds = false;
      try {
        // The chain is read at the rename's turn.
        const taken = this.renameTakenNow(message);
        if ("refused" in taken) throw new Error(taken.refused);
        const { held, title, asked } = taken;
        let { branch, ownsBranch } = held.item;
        // Whether the new name stands in the `routing.md` of the work item's directory and owes a commit.
        let routed = false;
        // What is said of a rename that was carried out: what git left where it did not end the rename or the making of the branch well, and a branch of the old name that stands again (`branch-rename.ts#renameBranch`), and then a `routing.md` that still names the old branch.
        const said: string[] = [];
        if (asked !== null) {
          // The conditions the person's dialog read are read again here, at the rename, and nothing is changed where one no longer holds or git refuses. Where git does not end well, `branch-rename.ts#renameBranch` says whether the branch bears its new name, and the rename is answered by that.
          const planned = branchPlanned(await planOf(asked));
          if ("refused" in planned) throw new Error(planned.refused);
          if (asked.making) {
            // A work item with no branch yet gets its branch, at the commit its worktree's HEAD stands at, committed or not. No routing names a work item with no branch, so none is rewritten.
            const words = await makeBranch(held.item.worktree, planned.branch, this.ending.signal);
            if (words !== null) said.push(madeButSays(planned.branch, closed(words)));
            branch = planned.branch;
            ownsBranch = true;
          } else {
            const { worktree } = held.item;
            const found = await routingFound(this.renamedOf(held, asked.branch), planned.branch);
            if ("refused" in found) throw new Error(found.refused);
            const refused = found.file === null ? null : routingTried(worktree, found.file, asked.branch, planned.branch);
            if (refused !== null) throw new Error(refused);
            this.renaming.add(message.id);
            holds = true;
            const left = await renameBranch(held.repository.folder, asked.branch, planned.branch, this.options.configLimitMs, this.ending.signal);
            if (left !== null) said.push(left);
            // The work item's directory is found by the branch its routing names, so the row follows the branch while the reads are still held off.
            const row = routingRenamed(worktree, found.file, asked.branch, planned.branch);
            routed = row.written;
            if (row.said !== null) said.push(row.said);
            branch = planned.branch;
          }
        }
        // What was read of the branch is kept by the work item's id, and its head did not move, so the counts and the commits stand.
        const changed = this.store.setWorkItem(message.id, { title, branch, ownsBranch });
        // The routing is committed as a person's word is, in a later turn of the worktree, and tried again as one.
        if (routed) this.word.tryWord(held);
        this.send(socket, { type: "done", requestId: message.requestId, ...(said.length === 0 ? {} : { said: said.join(" ") }) });
        if (said.length > 0) this.saidAtClose(message.id, said.join(" "));
        if (changed) this.broadcastInbox();
      } catch (error) {
        if (message.branch === true) this.saidAtClose(message.id, error instanceof Error ? error.message : String(error));
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      } finally {
        if (holds) this.renaming.delete(message.id);
      }
    };
    // A rename of the name alone takes no branch and runs at once, but behind a rename of the branch asked for before it: that one would write its own name over this one's.
    if (message.branch !== true) return void (this.renames.has(message.id) ? this.queueChange({ workItem: message.id }, rename) : rename());
    const inTurn = async (): Promise<void> => {
      const taken = this.renameTakenNow(message);
      // A turn that never opened the rename has nothing else to say it: `rename` answers what it throws itself.
      await ("refused" in taken ? rename() : this.word.onWorkItem(taken.held.item.worktree, LATE_RENAME, true, rename).catch((error: unknown) => this.saidAtClose(message.id, String((error as Error).message))));
    };
    const asked = this.queueChange({ workItem: message.id }, inTurn);
    this.renames.set(message.id, asked);
    void asked.finally(() => this.renames.get(message.id) === asked && this.renames.delete(message.id));
  }

  /** Whether a rename is taken as the store and the running chains stand now (`work-item-setting.ts#renameTaken`). */
  private renameTakenNow(message: Extract<ClientMessage, { type: "renameWorkItem" }>): ReturnType<typeof renameTaken<Held>> {
    return renameTaken(message, { workItem: (id) => this.store.workItem(id), chainRuns: (id) => this.chains.has(id) });
  }

  /** Has the log say what a rename or a delete of a work item answers, or that its turn came too late, where the daemon's close began meanwhile: the close ended every client, so no window hears it. */
  private saidAtClose(workItemId: number, said: string): void {
    if (this.closed) console.error(`work item ${String(workItemId)}, at the daemon's close: ${said}`);
  }

  /** Answers a client's `readLoss` with what a delete of the work item would lose. */
  readLoss(socket: WebSocket, message: Extract<ClientMessage, { type: "readLoss" }>): void {
    const read = async (): Promise<void> => {
      try {
        const held = this.store.workItem(message.id);
        if (!held) throw new Error(`no work item ${String(message.id)}`);
        this.send(socket, { type: "workItemLoss", requestId: message.requestId, id: held.item.id, loss: await readLoss(held.repository.folder, removedBranch(held.item), held.item.worktree, this.storedWorkOf(held.item.id), this.keptTexts(held.item.id), held.item.baseCommit) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A read of a loss changes nothing, so it is answered while a creation or a delete is under way.
    void read();
  }

  /** Deletes a work item at a client's `deleteWorkItem`, and answers it. Whether its fields are taken is `archive-delete.ts#deleteTaken`'s. Until what it waits for has ended and the loss read then allows it (`deleteAsked`), its chain goes on beside the wait, up to its pull request, and is not stopped by a delete that is refused there. A work item the person archived or restored since the press is not deleted (`answered-meanwhile.ts`). While it is held the lists offer no resume of the work item's ended panes (`conversation-start.ts#resumeOffer`), so one that was taken and then refused sends the lists after its refusal. From the press to its answer no merge of the work item's pull request and no push for one or opening of one starts, and a delete pressed while such a merge or opening is under way is refused at once; its answer names the branch of a push that had begun (`work-item-writes.ts`, #2218). */
  deleteWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "deleteWorkItem" }>): void {
    const meanwhile = this.answered.since();
    let asked: ReturnType<WorkItemWrites["asked"]>;
    try {
      asked = this.writes.asked(message.id, "delete");
    } catch (error) {
      return this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
    const remove = async (): Promise<void> => {
      let begun = false;
      try {
        const { id } = message;
        const taken = deleteTaken(message);
        if ("refused" in taken) throw new Error(taken.refused);
        const { stamp, force, running } = taken;
        await this.deleteAsked(id, stamp, force, asked.push);
        const was = meanwhile(id);
        if (was !== null) throw new Error(answeredSays(was, "its delete", "nothing was deleted"));
        this.deleting.add(id);
        begun = true;
        let said: string | null;
        try {
          said = await this.deleteOne(id, stamp, force, running, asked.push);
        } finally {
          this.deleting.delete(id);
        }
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the delete.
        const says = [said, asked.pushed].filter((each) => each !== null).join(" ");
        this.send(socket, { type: "done", requestId: message.requestId, ...(says === "" ? {} : { said: says }) });
        this.broadcastInbox();
        this.checkIdle();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        if (begun) this.broadcastInbox();
      }
    };
    // A delete gives up a branch, so it waits behind the creations, the renames of a branch and the other deletes, and then for its worktree's turn (`deleteAsked`).
    void this.queueChange({ workItem: message.id }, remove).finally(asked.ends);
  }

  /** Why nothing starts in a work item now, a pane, a headless session and a stage of a chain alike, or null where one can (`work-item-start.ts#whyNothingStarts`, which reads the folder last, by `folderStands`). */
  whyNoRun(workItemId: number, folderStands: (folder: string) => boolean = existsSync): string | null {
    return whyNothingStarts(workItemId, this.store.workItem(workItemId)?.item, { archiving: this.archiving, deleting: this.deleting, removing: this.removing, folderStands });
  }

  /** The running sessions of the work items given: the panes whose process is alive, and the headless sessions that are working or wait for the machine. */
  private runningIn(workItemIds: ReadonlySet<number>): { panes: Session[]; headless: HeadlessSession[] } {
    return {
      panes: [...this.sessions.values()].filter(({ info }) => info.alive && info.workItemId !== null && workItemIds.has(info.workItemId)),
      headless: [...this.headless.values()].filter(({ info }) => (info.state === "working" || info.state === "queued") && workItemIds.has(info.workItemId)),
    };
  }

  /** The running sessions of the work items given, for a request that carries the sessions the person was told of. It refuses where one runs that `told` does not name (`archive-delete.ts#untoldSays`), and ends none. */
  runningTold(workItemIds: ReadonlySet<number>, told: Running): { panes: Session[]; headless: HeadlessSession[] } {
    const found = this.runningIn(workItemIds);
    const untold = untoldSays({ panes: found.panes.map(({ info }) => info.id), headless: found.headless.map(({ info }) => info.id) }, told);
    if (untold !== null) throw new Error(untold);
    return found;
  }

  /** What a delete is refused with while an archive is ending the work item's sessions: the two would end them at once, each under words of its own. */
  archivingSays(id: number): string {
    return `An archive of work item ${String(id)} is ending its sessions. Try again.`;
  }

  /** Takes off the daemon's lists what it holds of the work items given: their panes, the exited among them, with their records (`pane-records.ts`), their headless sessions, what was read of each branch and of each record, what each one's newest gate printed, with its file of the run folder, the heavy decisions the person read (`heavy-reads.ts`), and the times of each record's blocks, which leave `record-times.json` with them. A delete and a repository's removal call it. The record itself goes with the worktree. The ledger keeps their entries: it is published after its work items are merged and deleted (docs/roadmap.md, "Done criteria"). What the times hold under an id that is given to a new work item is dropped where the id is given, in `daemon-creation.ts#CreationSubject.createWorkItem`. The store of the repositories is not touched. */
  dropWorkItems(ids: ReadonlySet<number>): void {
    for (const [id, session] of this.sessions) {
      if (session.info.workItemId === null || !ids.has(session.info.workItemId)) continue;
      endEventWaits(session);
      this.sessions.delete(id);
    }
    this.dropPaneRecords(ids);
    for (const [id, session] of this.headless) {
      if (!ids.has(session.info.workItemId)) continue;
      this.headless.delete(id);
      this.roleSessions.endedHeadless.delete(id);
    }
    for (const id of ids) {
      this.commitCounts.delete(id);
      this.aheadCounts.delete(id);
      this.branches.delete(id);
      this.branchOwed.delete(id);
      this.dropGoneBranch(id);
      this.recordsRead.delete(id);
      this.lateReversals.drop(id);
      this.sinceMerge.drop(id);
      this.dropKept(id);
    }
    this.times.drop(ids);
    this.heavyReads.drop(ids);
    this.record.flushTimes();
    this.comments.drop(ids);
    this.answered.drop(ids);
    this.unsavedEdits.letGo(ids);
  }

  /** Reads what a delete of the work item would lose, and refuses where its stamp is another than the one the person read, where the loss is blocked, and where work would be lost and the delete is not forced (`archive-delete.ts#lossChecked`). `push` is a push of Owlery's that had begun at the person's press, or null. Where it landed since the person read, the remote holds commits their loss named, and that alone refuses nothing: a loss of another stamp is read once more as it stands without the push, and taken where that is the one the person read. What the delete would lose is the first read's, so commits the remote now holds need no force. */
  private async lossToRemove({ item, repository }: Held, stamp: string, force: boolean, push: BegunPush | null): Promise<{ unreachable: boolean; forced: boolean }> {
    const read = (without: BegunPush | null): ReturnType<typeof readLossToRemove> => readLossToRemove(repository.folder, removedBranch(item), item.worktree, this.storedWorkOf(item.id), this.keptTexts(item.id), item.baseCommit, without);
    const { loss, forced } = await read(null);
    const known = loss.stamp !== stamp && push !== null ? (await read(push)).loss.stamp : loss.stamp;
    const checked = lossChecked({ ...loss, stamp: known }, stamp, force);
    if ("refused" in checked) throw new Error(checked.refused);
    return { unreachable: checked.unreachable, forced };
  }

  /** Runs a delete's part in the turn of the work item's worktree (`daemon-word.ts#WordSubject.onWorkItem`), and has the log say what it was refused with at the daemon's close. */
  private inDeleteTurn<T>({ item }: Held, holdsWords: boolean, act: () => Promise<T>): Promise<T> {
    return this.word.onWorkItem(item.worktree, "Nothing was deleted: the daemon closed before the delete's turn came.", holdsWords, act).catch((error: unknown) => {
      this.saidAtClose(item.id, error instanceof Error ? error.message : String(error));
      throw error;
    });
  }

  /**
   * What a delete reads before the work item is held in `deleting`: it
   * refuses while an archive is ending the work item's sessions, waits for
   * the worktree's turn, as behind the person's own commit or the chain's,
   * and reads the loss, whose refusals are `lossToRemove`'s. One it refuses
   * ends no session, and stops no chain. `push` is `lossToRemove`'s.
   */
  async deleteAsked(id: number, stamp: string, force: boolean, push: BegunPush | null): Promise<void> {
    const held = this.store.workItem(id);
    if (!held) throw new Error(`no work item ${String(id)}`);
    if (this.archiving.has(id)) throw new Error(this.archivingSays(id));
    await this.inDeleteTurn(held, false, () => Promise.resolve());
    await this.lossToRemove(held, stamp, force, push);
  }

  /**
   * Deletes one work item from disk and from the lists, for a request that
   * carries the stamp of the loss the person read, whether they chose to
   * force the delete, the running sessions they were told of, and a push of
   * Owlery's that had begun at the press (`lossToRemove`). The caller
   * asked `deleteAsked` right before, and holds the work item in `deleting`
   * meanwhile. In this order, each step only where the one before it did not
   * refuse or fail:
   *
   * - It refuses while an archive is ending the work item's sessions.
   * - It ends the running sessions, and refuses where one runs that the
   *   person was not told of or a pane's process outlives the wait. A
   *   headless session it stopped says that a delete began, which holds
   *   where the delete is refused after.
   * - It waits for the worktree's turn once more, since another act can have
   *   taken it meanwhile, and holds it to its end, so nothing else that takes
   *   that turn runs in the worktree beside what follows. The stage that
   *   opens the chain's own pull request takes no such turn.
   * - It reads the loss once more and refuses in the same ways, so what a
   *   session as it ended, or an act whose turn came before, added to the loss
   *   is not removed unread.
   * - It has git remove the worktree, with `--force` for a forced delete and
   *   where a submodule of it was made ready, which git removes in no other way
   *   (`worktree-loss.ts#LossRead`): the read before it then found nothing a
   *   delete would lose. Git then removes the branch where Owlery made it (`removedBranch`): a
   *   work item with no branch removes none, and a branch Owlery did not
   *   make stays. Then it removes the store of an archive that removed the
   *   work item's folder, whose kept files and commits the loss named, which
   *   frees the folder's path for a creation, and the copies of what was
   *   written in its merges that were taken back, at a record Owlery put back after a stage and at one a stage
   *   wrote again, whose texts the loss named.
   *   The daemon's close ends the removal of the branch, and not the
   *   worktree's: where the branch stands then, the work item stays listed.
   *   Where a folder of the copies cannot be read, the loss named that
   *   folder and every copy stays. Where git reads nothing in the
   *   repository's folder, nothing on disk is removed, neither the store nor
   *   the copies.
   * - It takes the work item, its panes and its headless sessions off the
   *   lists and out of the store, and takes the turn of its request, whose
   *   others it no longer holds back.
   *
   * It returns what git left of the branch's removal where the branch is gone
   * and git did not end well (`worktree-loss.ts#removeBranch`), and null
   * otherwise.
   */
  async deleteOne(id: number, stamp: string, force: boolean, told: Running, push: BegunPush | null): Promise<string | null> {
    const held = this.store.workItem(id);
    if (!held) throw new Error(`no work item ${String(id)}`);
    if (this.archiving.has(id)) throw new Error(this.archivingSays(id));
    const { folder } = held.repository;
    const { worktree } = held.item;
    const branch = removedBranch(held.item);
    const remove = async (): Promise<string | null> => {
      let said: string | null = null;
      const { unreachable, forced } = await this.lossToRemove(held, stamp, force, push);
      if (!unreachable) {
        await removeWorktree(folder, worktree, force || forced);
        if (branch !== null) {
          said = await removeBranch(folder, branch, this.options.configLimitMs, { ended: this.ending.signal });
          if (said !== null) this.saidAtClose(id, said);
        }
        if (this.storedWorkOf(id) !== null) await this.removeStoreOf(id);
        this.dropCopies(id);
        // A run of its chain whose session this delete ended may be taking a merge back meanwhile. What it copies then stood in the worktree whose loss the person read, so it goes once the run ends.
        void this.chains.get(id)?.then(() => this.dropCopies(id));
      }
      this.dropWorkItems(new Set([id]));
      this.store.removeWorkItem(id);
      if (held.item.request !== null) this.startRequest(held.item.request);
      return said;
    };
    await this.endSessions(new Set([id]), told, "ended when a delete of its work item began", "A session did not end in time, so nothing was deleted. Try again.");
    return this.inDeleteTurn(held, true, remove);
  }

  /**
   * Ends the running sessions of the work items given, for a request that
   * carries the sessions the person was told of. Where a session runs that
   * `told` does not name, it refuses and ends none. Otherwise it kills each
   * pane's process and stops each headless session, those that wait for the
   * machine first, so a place one that works frees starts none of them, and
   * each is then `failed` with
   * the error `why` and stopped at a request, ends the command of a broad
   * gate that runs for one of them, whose stage then fails with `why`, and
   * waits until each pane's process has exited and each headless run and
   * each command it stopped has ended. Where a
   * pane's has not within the wait, it refuses with the sentence `late`, and
   * goes on where `late` is null; a headless run that has not ended by then
   * refuses nothing. It refuses where a session started in one of the work
   * items while it waited. The panes stay listed, as exited ones. The stage
   * a pane it ends told is dropped as the pane ends, since an ended pane runs
   * no stage (`stageTold`), and the lists that say so are sent then, before
   * the wait, so a pane whose process outlives the wait holds none.
   */
  async endSessions(workItemIds: ReadonlySet<number>, told: Running, why: string, late: string | null): Promise<void> {
    const { panes, headless } = this.runningTold(workItemIds, told);
    // The queued sessions leave the queue first, so a place a working one frees never goes to a session this end is about to stop.
    const ordered = [...headless].sort((a, b) => Number(b.info.state === "queued") - Number(a.info.state === "queued"));
    const stops = ordered.flatMap((session) => this.roleSessions.stopHeadless(session, why, "request") ?? []);
    // A broad gate is no session the person was told of by its id: it is the chain's, and it ends with the work item's sessions.
    for (const id of workItemIds) {
      const stopping = this.stopGate(id, "request", `the command was ${why}`);
      if (stopping !== undefined) stops.push(stopping);
    }
    let dropped = false;
    for (const session of panes) {
      session.ended = true;
      session.terminal?.kill();
      dropped = this.dropStageOf(session.info.id) || dropped;
    }
    if (dropped) this.broadcastInbox();
    let waitTimer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((resolve) => {
      waitTimer = setTimeout(resolve, this.options.endWaitMs ?? END_WAIT_MS);
    });
    await Promise.race([Promise.all([...panes.map((session) => session.exited), ...stops]), waited]);
    clearTimeout(waitTimer);
    if (late !== null && panes.some(({ info }) => info.alive)) throw new Error(late);
    this.runningTold(workItemIds, told);
  }

  /** The folder as the work item whose worktree it is names it, or as given where it is no work item's worktree. Two names are one folder where their real paths are one. */
  worktreeNamed(folder: string): string {
    const real = realPathOf(folder);
    return this.store.workItems().find(({ item }) => realPathOf(item.worktree) === real)?.item.worktree ?? folder;
  }

  /** The work item's pull request as the lists carry it: with its hold on the record as the record stands now (`heavy-reads.ts#holdShown`), and with what the merge that the person gave Owlery waits for now (`merge-waits.ts#waitShown`). What keeps the daemon for that merge is read from the same (`watch-waits.ts#WatchWaits.mergeWait`). */
  pullRequestShown(item: Held["item"]): Held["item"]["pullRequest"] {
    const { decisions, steps, unread } = this.recordsRead.get(item.id) ?? NO_RECORD;
    return waitShown(holdShown(item.pullRequest, { decisions: this.heavyReads.marked(item.id, decisions), steps, unread }), item, this.refusedCommitOf(item));
  }

  /** The commit that the merge of the work item waits for and whose last try was refused, as the lists say it (`merge-waits.ts#waitShown`), or null where none is. The merge waits for the change of the route before it is judged by anything the words commit. */
  private refusedCommitOf(item: Held["item"]): RefusedCommit | null {
    if (item.routeChange === null) return this.word.refusedOf(item);
    const owed = this.route.routeOwedOf(item);
    return owed?.waits === "retry" && item.route !== null ? routeCommit(item.route.route, owed.why, this.word.markWaits(item.id)) : null;
  }

  /** A work item as a client is sent it: with its repository's id, folder and name, with its account where the daemon keeps it, with what was last read of its branch, the inspection its head holds, the commits its records there name and the work it took from another work item's branch among it, and with what was last read of its record: its decisions, each heavy one with whether the person read it, its questions and what the reader did not read, and of its records of the chain; with the requests of its headless sessions that wait for the person, the oldest first; with the heavy command of its worktree that waits for a turn on the machine; with what the commits of the person's owed words, or of its branch's new name, and of the person's change of its route wait for; with its pull request as the lists carry it (`pullRequestShown`); and with why a person's hand act that changes its worktree is held now (`hand-git-act.ts#handHeldWhy`). Where the daemon holds no reading of its branch, as before its first read after the daemon starts, it carries no `inspection`, no `branchHead`, no `cameBack`, no `took`, no `roles`, no `skeleton`, no `workflow`, no `buildCommits` and no `hotfix`, so a null says that the head holds none, or for `buildCommits` that git could not count them at the head. */
  workItemOf({ repository, item }: Held): WorkItem {
    const read = this.branches.get(item.id);
    // The size of its worktree is the daemon's, which a plan carries as what the repository's next worktree needs. The stored route is sent as the work item's route, below, and the request only where the work item holds one. The hold and the ring told last are what the daemon's notices keep. What the last push says of its hook is sent beside the pull request that holds its commit. The change of the route no commit holds yet is the daemon's to commit, and `routeOwed` says what its commit waits for.
    const { worktreeSize: _size, route: stored, request, routeChange, mergeTold: _told, ringTold: _ring, hookRan: _ran, ...shown } = item;
    // The routing at the head names the route where the daemon read one there, and the person's answer stands before it, but where the person's change in the view waits for its commit: the window then shows that change. Who plans and who builds is the routing's at the head whichever route is shown, since a change of the route rewrites neither row.
    const answered = stored === null ? null : { route: stored.route, destination: stored.destination };
    const route = routeChange !== null && answered !== null ? answered : (read?.route ?? answered);
    const late = this.lateReversals.of(item);
    const since = this.sinceMerge.of(item, read?.sinceMerge);
    const record = this.recordsRead.get(item.id) ?? NO_RECORD;
    const decisions = this.heavyReads.marked(item.id, record.decisions);
    const routeOwed = this.route.routeOwedOf(item);
    return {
      ...shown,
      accountId: this.accountsSubject.settingHeld(item.accountId),
      repoId: repository.id,
      repo: repository.folder,
      repoName: repository.name ?? basename(repository.folder),
      aheadOfBase: this.aheadCounts.get(item.id)?.ahead ?? null,
      behindBase: this.aheadCounts.get(item.id)?.behind ?? null,
      newCommits: this.commitCounts.get(item.id) ?? null,
      commits: read?.commits ?? null,
      changes: read?.changes ?? null,
      ...(read === undefined ? {} : { inspection: read.inspection, branchHead: read.head, cameBack: read.cameBack, took: read.took, roles: read.roles, skeleton: read.skeleton, workflow: read.workflow, buildCommits: read.buildCommits, buildTaken: read.buildTaken, built: read.built, buildOwed: read.buildOwed, hotfix: hotfixBranch(read.prefix, item.branch) }),
      ...(read === undefined || read.marks.length === 0 ? {} : { commitMarks: read.marks }),
      ...(route === null ? {} : { route }),
      ...(request === null ? {} : { request }),
      ...(read?.reviewed ? { reviewed: read.reviewed } : {}),
      ...(read?.rootless === true ? { noRecords: true as const } : {}),
      ...record,
      // The offer of a start and the inspector's place read this verdict, and the start judges by the head, so a verdict that stands in the worktree alone is not sent. The chain owes the frame until the head holds it, so the head's reading of the frame stands before the worktree's, which says it only until the branch is read and where git could not say. An archived work item's branch is not read again, and its archive's records give both.
      recorded: item.archivedAt === null ? { ...record.recorded, framed: read?.framed ?? record.recorded.framed, verdict: read?.verdict ?? null } : record.recorded,
      decisions,
      pullRequest: this.pullRequestShown(item),
      pushHooks: hookShown(item),
      ...(late === null ? {} : { lateReversals: late }),
      ...(since === null ? {} : { sinceMerge: since }),
      folderRemoved: this.folderRemovedOf(item.id),
      machineWait: this.machine.turns.waitOf(item.worktree),
      wordOwed: this.word.wordOwedOf(item),
      routeOwed,
      ...this.branchOwedOf(item, read?.head ?? null),
      branchGone: this.goneBranchSays(item),
      paneStage: this.paneStageOf(item),
      handHeld: this.handHeldNow({ item }),
      lineComments: this.comments.count(item.id),
      unsavedEdit: this.unsavedEdits.pathOf(item.id),
    };
  }

  /** What git did not finish of the making of the work item's branch at its first commit, as the lists carry it: why the branch was not made, or what git had not finished where it was, `head` being the commit its branch was last read at, or its worktree's `HEAD` where it has no branch. Both are null once that is another commit than the one it stood at then. */
  private branchOwedOf(item: Held["item"], head: string | null): Required<Pick<WorkItem, "branchOwed" | "branchUnfinished">> {
    const owed = this.branchOwed.get(item.id);
    const said = owed === undefined || owed.made !== (item.branch !== null) || item.archivedAt !== null || (head !== null && head !== owed.commit) ? null : owed.said;
    return { branchOwed: item.branch === null ? said : null, branchUnfinished: item.branch === null ? null : said };
  }

  /** Why a person's hand act is held in the work item now (`hand-git-act.ts#handHeldWhy`), or null where none is, with whether its folder stands read by `folderStands` where one is given. */
  handHeldNow({ item }: Pick<Held, "item">, folderStands?: (folder: string) => boolean): string | null {
    return handHeldWhy(this.whyNoRun(item.id, folderStands), () => this.whatRuns(item));
  }

  /** What runs in the work item, as a try of a person's change of its route weighs it, and as a person's hand acts weigh it: its chain, a working session of it or an agent it started, and a pane's stage or its worktree's broad gate. */
  whatRuns(item: Held["item"]): WhatRuns {
    return { chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item) };
  }

  /**
   * What runs in the work item beside the session of the pane given, which
   * waits while it asks for the commit of a change of the route
   * (`daemon-route.ts#RouteSubject.routeCommits`): as `whatRuns` reads it,
   * without that session and without the stage its pane told. An agent that
   * session started counts, since it can write in the worktree meanwhile, and
   * so does a gate of the worktree, whichever pane runs it. With no pane given
   * it is what `whatRuns` reads.
   */
  runsBeside(item: Held["item"], pane: number | null): RunsBeside {
    const own = pane !== null && this.sessions.get(pane)?.info.workItemId === item.id && this.paneAgents.works(pane);
    const stage = this.paneStageOf(item);
    const told = stage !== null && stage.kind !== "gate" && pane !== null && this.paneStages.get(item.id)?.paneId === pane;
    return { chain: this.chains.has(item.id), works: own || this.worksBeside(item.id, pane), paneStage: told ? null : stage, own };
  }

  /**
   * The stage a pane's session runs in the work item, as the lists carry it
   * (`WorkItem.paneStage`): a broad gate where the keeper lists an ask of the
   * place `gate` in its worktree, holding a turn or waiting, from that ask's
   * time and of the rounds its records hold; otherwise the stage a pane of it
   * told (`stageTold`); otherwise null.
   */
  paneStageOf(item: Held["item"]): PaneStage | null {
    const gate = this.machine.turns.queue().find(({ folder, place }) => place === "gate" && folder === item.worktree);
    if (gate !== undefined) return { kind: "gate", round: (this.recordsRead.get(item.id) ?? NO_RECORD).recorded.rounds, since: gate.since };
    const held = this.paneStages.get(item.id);
    return held === undefined ? null : { kind: held.kind, round: held.round, since: held.since };
  }

  /** Takes a line the chain command told on the turn socket (`daemon.ts#Daemon.stageTold`). */
  stageTold(line: StageLine): void {
    if (this.closed) return;
    const real = realPathOf(line.folder);
    const held = this.store.workItems().find(({ item }) => item.archivedAt === null && realPathOf(item.worktree) === real);
    if (held === undefined) return;
    const { id } = held.item;
    if (line.is === "stage-ended") {
      const ended = this.paneStages.get(id);
      const dropped = this.paneStages.delete(id);
      if (ended !== undefined) this.enter(held, ended);
      const read = this.record.readRecord(held);
      this.record.flushTimes();
      if (dropped || read) this.broadcastInbox();
      return;
    }
    const pane = this.sessions.get(line.pane);
    if (pane === undefined || !pane.info.alive || pane.ended || pane.info.workItemId !== id) return;
    const was = this.paneStages.get(id);
    const { held: told, ended } = heldAfter(was, line, (this.options.now ?? Date.now)());
    this.paneStages.set(id, told);
    if (ended !== null) this.enter(held, ended);
    if (ended !== null || was === undefined) this.broadcastInbox();
  }

  /** Adds the ledger's entry of a pane's stage the daemon was told ended, at the daemon's clock. */
  private enter(held: Held, stage: HeldStage): void {
    this.ledger.add(entryOfHeld(stage, { workItemId: held.item.id, repo: held.repository.folder, branch: held.item.branch }, (this.options.now ?? Date.now)()));
  }

  /** Keeps a limit value the pane's status line handed over with the stage that pane told, where it told one (`pane-stage-entries.ts#withPaneValue`), for the stage's entry of the ledger. */
  paneLimit(paneId: number, value: LimitValue): void {
    for (const stage of this.paneStages.values()) if (stage.paneId === paneId) stage.limits = withPaneValue(stage.limits, value);
  }

  /** Drops the stage the pane told, where one stands, and says whether one stood. The caller sends the lists. */
  dropStageOf(paneId: number): boolean {
    let dropped = false;
    for (const [workItemId, stage] of this.paneStages) if (stage.paneId === paneId) dropped = this.paneStages.delete(workItemId) || dropped;
    return dropped;
  }

  /** Whether an agent that the session of a pane of the work item started has not ended (`pane-agents.ts#PaneAgents.works`). */
  paneAgentWorks(workItemId: number): boolean {
    return [...this.sessions.values()].some(({ info }) => info.workItemId === workItemId && this.paneAgents.works(info.id));
  }

  /** Whether a live pane of the work item works, its session or an agent that session started (`pane-agents.ts#PaneAgents.paneWorks`), or a headless session of it is working. */
  works(workItemId: number): boolean {
    return this.worksBeside(workItemId, null);
  }

  /** Whether the work item works as `works` reads it, without the pane given. */
  private worksBeside(workItemId: number, pane: number | null): boolean {
    return [...this.sessions.values()].some(({ info }) => info.id !== pane && info.workItemId === workItemId && this.paneAgents.paneWorks(info)) || [...this.headless.values()].some(({ info }) => info.workItemId === workItemId && info.state === "working");
  }
}
