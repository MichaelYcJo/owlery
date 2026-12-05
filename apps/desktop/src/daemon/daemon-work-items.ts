// The work items, one subject of the daemon: what a person sets on one, its
// rename, archive, restore and deletion, the end of its sessions, why nothing
// runs in it, the stage a pane told of it, and a work item as the lists
// carry it. Its creation stands in `daemon-creation.ts`. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`WorkItemsUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Inspection, TakenWork } from "../shared/protocol-chain";
import type { WorkItemRoute } from "../shared/protocol-route";
import type { SkeletonName } from "../shared/protocol-skeletons";
import type { Running } from "../shared/protocol-sessions";
import { type Changes, type CommitInfo, type CommitMark, type PaneStage, type WorkItem, type WorkItemRoles, losesWork } from "../shared/protocol-work-item";
import { ROUTING_TRAILER } from "./chain/record-names";
import type { AccountsSubject } from "./daemon-accounts";
import { realPathOf } from "./daemon-folders";
import type { MachineSubject } from "./daemon-machine";
import { END_WAIT_MS, type Session } from "./daemon-panes";
import { NO_RECORD, type RecordRead, type RecordSubject } from "./daemon-record";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { RouteSubject } from "./daemon-route";
import type { WordSubject } from "./daemon-word";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import type { RecordTimes } from "./record-times";
import { writeRecordFile } from "./record-writer";
import type { Held, RepositoryStore, StoredWorkItem } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { withBranch } from "./routing-declaration";
import type { Ledger } from "./ledger";
import { type HeldStage, entryOfHeld, heldAfter } from "./pane-stage-entries";
import type { StageLine } from "./turn-socket";
import { readLoss, removeBranch, removeWorktree } from "./worktree-loss";
import { type CommitBounds, commitPaths } from "./worktree-stands";
import { makeBranch, planBranchMaking, planBranchRename, renameBranch } from "./worktrees";

/** The branch a delete of the work item removes: its branch where Owlery made it, and none where it has none or its branch is one Owlery did not make, which stays. */
function removedBranch(item: Pick<StoredWorkItem, "branch" | "ownsBranch">): string | null {
  return item.ownsBranch ? item.branch : null;
}

export const isIds = (value: unknown): value is number[] => Array.isArray(value) && value.every((id) => typeof id === "number");

export const isRunning = (value: unknown): value is Running => typeof value === "object" && value !== null && isIds((value as Running).panes) && isIds((value as Running).headless);

/** What was last read of a work item's branch, as the lists carry it. */
export interface BranchReading {
  head: string;
  commits: CommitInfo[] | null;
  changes: Changes | null;
  inspection: Inspection | null;
  marks: CommitMark[];
  route: WorkItemRoute | null;
  reviewed: string | null;
  roles: WorkItemRoles | null;
  /** The skeleton of the workflow the work item runs at `head`, as `WorkItem.skeleton` carries it. */
  skeleton: SkeletonName | null;
  took: TakenWork | null;
  /** How many of the commits at `head` are not the records' alone, as `WorkItem.buildCommits` carries it. */
  buildCommits: number | null;
}

/** The options of the daemon the work items read, each as `daemon.ts#DaemonOptions` states it. */
export interface WorkItemsOptions {
  now?: () => number;
  endWaitMs?: number;
}

/** The state of the daemon the work items read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface WorkItemsUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, which a pane's stage that ended gets one entry of. */
  ledger: Pick<Ledger, "add">;
  /** The panes, by their ids. */
  sessions: Map<number, Session>;
  /** The headless sessions, by their ids. */
  headless: Map<number, HeadlessSession>;
  /** The work items an archive is ending the sessions of, by their ids. */
  archiving: Set<number>;
  /** The work items a delete is under way for, by their ids. */
  deleting: Set<number>;
  /** The work items whose branch is being renamed, by their ids. */
  renaming: Set<number>;
  /** The new commits last read for each work item, by its id. */
  commitCounts: Map<number, number | null>;
  /** How far each work item's branch was last read to be from its base branch, by the work item's id. */
  aheadCounts: Map<number, { ahead: number; behind: number } | null>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: Map<number, BranchReading>;
  /** What was last read of each work item's record, by the work item's id, which the lists carry. */
  recordsRead: Map<number, RecordRead>;
  /** When the daemon first read each block of each work item's record. */
  times: RecordTimes;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** The last commit of a person's word that was asked for in each worktree, by the worktree. */
  wordCommits: Map<string, Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the work items call, by the name the root holds each subject under. */
  accountsSubject: Pick<AccountsSubject, "accountSetting">;
  machine: Pick<MachineSubject, "turns">;
  roleSessions: Pick<RoleSessionsSubject, "stopHeadless" | "endedHeadless">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  word: Pick<WordSubject, "wordOwedOf">;
  route: Pick<RouteSubject, "routeOwedOf">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Arranges the daemon's exit where nothing keeps it, and cancels it where something does. */
  checkIdle: () => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** Removes what is kept of a work item's broad gate. */
  dropGateOutput: (workItemId: number) => void;
  /** Ends the command of a work item's broad gate, where one runs, and gives the promise of its end. */
  stopGate: (workItemId: number, by: "limit" | "request" | "daemon", why: string) => Promise<void> | undefined;
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** Takes out the pane records of the work items given (`daemon-resume.ts#ResumeSubject.dropWorkItems`). */
  dropPaneRecords: (ids: ReadonlySet<number>) => void;
}

export class WorkItemsSubject {
  // The stage a pane's session runs in each work item, by the work item's id, as the chain command told it on the turn socket, with the pane that told it (`stageTold`), which enters the ledger when the stage ends (`pane-stage-entries.ts`). It lives in memory alone, since a pane's process lives as long as the daemon that started it.
  private readonly paneStages = new Map<number, HeldStage>();
  private readonly store: WorkItemsUses["store"];
  private readonly ledger: WorkItemsUses["ledger"];
  private readonly sessions: WorkItemsUses["sessions"];
  private readonly headless: WorkItemsUses["headless"];
  private readonly archiving: WorkItemsUses["archiving"];
  private readonly deleting: WorkItemsUses["deleting"];
  private readonly renaming: WorkItemsUses["renaming"];
  private readonly commitCounts: WorkItemsUses["commitCounts"];
  private readonly aheadCounts: WorkItemsUses["aheadCounts"];
  private readonly branches: WorkItemsUses["branches"];
  private readonly recordsRead: WorkItemsUses["recordsRead"];
  private readonly times: WorkItemsUses["times"];
  private readonly chains: WorkItemsUses["chains"];
  private readonly wordCommits: WorkItemsUses["wordCommits"];
  private readonly isClosed: WorkItemsUses["isClosed"];
  private readonly accountsSubject: WorkItemsUses["accountsSubject"];
  private readonly machine: WorkItemsUses["machine"];
  private readonly roleSessions: WorkItemsUses["roleSessions"];
  private readonly record: WorkItemsUses["record"];
  private readonly word: WorkItemsUses["word"];
  private readonly route: WorkItemsUses["route"];
  private readonly send: WorkItemsUses["send"];
  private readonly broadcastInbox: WorkItemsUses["broadcastInbox"];
  private readonly checkIdle: WorkItemsUses["checkIdle"];
  private readonly queueChange: WorkItemsUses["queueChange"];
  private readonly readBranchNow: WorkItemsUses["readBranchNow"];
  private readonly dropGateOutput: WorkItemsUses["dropGateOutput"];
  private readonly stopGate: WorkItemsUses["stopGate"];
  private readonly commitBounds: WorkItemsUses["commitBounds"];
  private readonly dropPaneRecords: WorkItemsUses["dropPaneRecords"];

  constructor(private readonly options: WorkItemsOptions, uses: WorkItemsUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.sessions = uses.sessions;
    this.headless = uses.headless;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.renaming = uses.renaming;
    this.commitCounts = uses.commitCounts;
    this.aheadCounts = uses.aheadCounts;
    this.branches = uses.branches;
    this.recordsRead = uses.recordsRead;
    this.times = uses.times;
    this.chains = uses.chains;
    this.wordCommits = uses.wordCommits;
    this.isClosed = uses.isClosed;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.roleSessions = uses.roleSessions;
    this.record = uses.record;
    this.word = uses.word;
    this.route = uses.route;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.checkIdle = uses.checkIdle;
    this.queueChange = uses.queueChange;
    this.readBranchNow = uses.readBranchNow;
    this.dropGateOutput = uses.dropGateOutput;
    this.stopGate = uses.stopGate;
    this.commitBounds = uses.commitBounds;
    this.dropPaneRecords = uses.dropPaneRecords;
  }

  /** Whether the daemon closed (`WorkItemsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Sets a work item's pin, mute, group and account at a client's `setWorkItem`, and answers it. */
  setWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "setWorkItem" }>): void {
    try {
      const { pinned, muted, groupId } = message;
      if ((pinned !== undefined && typeof pinned !== "boolean") || (muted !== undefined && typeof muted !== "boolean")) throw new Error("a work item's pin and its mute are each true or false");
      if (groupId !== undefined && groupId !== null && typeof groupId !== "number") throw new Error("a work item's group is a group's id, or null for none");
      // A work item stands in a group of its own repository, and in no other's.
      const held = this.store.workItem(message.id);
      if (typeof groupId === "number" && held && !held.repository.groups.some((group) => group.id === groupId)) throw new Error(`Group ${String(groupId)} is no group of the work item's repository.`);
      const accountId = this.accountsSubject.accountSetting(message.accountId);
      const changed = this.store.setWorkItem(message.id, { pinned, muted, groupId, accountId });
      if (changed === undefined) throw new Error(`no work item ${String(message.id)}`);
      // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (changed) this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Answers a client's `planRename` with what a rename of the work item would make of its branch. */
  planRename(socket: WebSocket, message: Extract<ClientMessage, { type: "planRename" }>): void {
    const plan = async (): Promise<void> => {
      try {
        if (typeof message.title !== "string") throw new Error("a rename's plan needs the work item's new name");
        const held = this.store.workItem(message.id);
        if (!held) throw new Error(`no work item ${String(message.id)}`);
        const { branch, ownsBranch, worktree } = held.item;
        // A work item with no branch yet is planned the branch a rename makes.
        this.send(socket, { type: "renamePlan", requestId: message.requestId, ...(branch === null ? await planBranchMaking(held.repository.folder, worktree, message.title) : await planBranchRename(held.repository.folder, branch, message.title, ownsBranch)) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation or a rename is under way.
    void plan();
  }

  /** Renames a work item, and its branch where asked, at a client's `renameWorkItem`, and answers it. */
  renameWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "renameWorkItem" }>): void {
    const rename = async (): Promise<void> => {
      // Whether this rename is the one that holds the work item's reads off. A rename of the name alone holds none, and ends no other rename's hold.
      let holds = false;
      try {
        if (typeof message.title !== "string" || typeof message.branch !== "boolean") throw new Error("a rename needs the work item's new name, and whether its branch is renamed too");
        const title = message.title.trim();
        if (title === "") throw new Error("Give the work item a name.");
        const held = this.store.workItem(message.id);
        if (!held) throw new Error(`no work item ${String(message.id)}`);
        let { branch, ownsBranch } = held.item;
        // The work item's directory, where the rename wrote the new branch into its routing.
        let routed: string | null = null;
        if (message.branch) {
          // A chain finds the work item's directory by the branch its routing names, at each stage.
          if (this.chains.has(message.id)) throw new Error("The work item's chain is running, and it finds the work item's records by the branch's name. Rename the branch once the chain rests.");
          // The conditions the person's dialog read are read again here, at the rename, and nothing is changed where one no longer holds or git refuses.
          if (branch === null) {
            // A work item with no branch yet gets its branch, at the commit its worktree's HEAD stands at, committed or not. No routing names a work item with no branch, so none is rewritten.
            const plan = await planBranchMaking(held.repository.folder, held.item.worktree, title);
            if (plan.blocked !== null || plan.branch === null) throw new Error(plan.blocked ?? "The name names no branch.");
            await makeBranch(held.item.worktree, plan.branch);
            branch = plan.branch;
            ownsBranch = true;
          } else {
            const plan = await planBranchRename(held.repository.folder, branch, title, ownsBranch);
            if (plan.blocked !== null || plan.branch === null) throw new Error(plan.blocked ?? "The name names no branch.");
            this.renaming.add(message.id);
            holds = true;
            await renameBranch(held.repository.folder, branch, plan.branch);
            // The work item's directory is found by the branch its routing names, so the row follows the branch while the reads are still held off.
            routed = this.routeRenamed(held.item.worktree, branch, plan.branch);
            branch = plan.branch;
          }
        }
        // What was read of the branch is kept by the work item's id, and its head did not move, so the counts and the commits stand.
        const changed = this.store.setWorkItem(message.id, { title, branch, ownsBranch });
        if (routed !== null) this.commitWord(held, routed, "chore: name the renamed branch in the work item's routing");
        this.send(socket, { type: "done", requestId: message.requestId });
        if (changed) this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      } finally {
        if (holds) this.renaming.delete(message.id);
      }
    };
    // A rename that takes a branch waits behind the creations and the other renames. One of the name alone takes none, and runs at once.
    if (message.branch === true) void this.queueChange(rename);
    else void rename();
  }

  /** Archives a work item at a client's `archiveWorkItem`, and answers it. */
  archiveWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "archiveWorkItem" }>): void {
    const archive = async (): Promise<void> => {
      try {
        const { id } = message;
        const { running } = message as { running: unknown };
        if (!isRunning(running)) throw new Error("an archive names the work item's running sessions");
        const held = this.store.workItem(id);
        if (!held) throw new Error(`no work item ${String(id)}`);
        // A delete that is under way ends the work item's sessions itself, and an archive beside it would end them a second time under words of its own.
        if (this.deleting.has(id)) throw new Error(`work item ${String(id)} is being deleted`);
        // A work item that is archived, or that another archive is ending the sessions of, is archived by this one no second time.
        if (held.item.archivedAt === null && !this.archiving.has(id)) {
          this.archiving.add(id);
          try {
            // Nothing on disk is touched, so a pane that outlives the wait holds nothing back: the work item is archived, and the pane is listed as exited once its process ends.
            await this.endSessions(new Set([id]), running, "ended when the work item was archived", null);
          } finally {
            this.archiving.delete(id);
          }
          // A removal of its repository can take the work item out of the store while the archive waits.
          if (this.store.setWorkItem(id, { archivedAt: (this.options.now ?? Date.now)() }) === undefined) throw new Error(`no work item ${String(id)}`);
          // No pass reads an archived work item, so its record is read here, as it stands at the archive.
          this.record.readRecord(held);
          this.record.flushTimes();
          // The answer first, so the client that asked knows its request was carried out when the inbox carries the archive.
          this.send(socket, { type: "done", requestId: message.requestId });
          this.broadcastInbox();
          return;
        }
        this.send(socket, { type: "done", requestId: message.requestId });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // An archive takes and gives up no branch, so it does not wait behind the creations.
    void archive();
  }

  /** Restores an archived work item at a client's `restoreWorkItem`, and answers it. */
  restoreWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "restoreWorkItem" }>): void {
    try {
      const changed = this.store.setWorkItem(message.id, { archivedAt: null });
      if (changed === undefined) throw new Error(`no work item ${String(message.id)}`);
      this.send(socket, { type: "done", requestId: message.requestId });
      if (!changed) return;
      // Neither git nor the record was read for the work item while it was archived, so its record is read now, and its branch, and not at the next read of them all.
      const held = this.store.workItem(message.id);
      if (held) {
        this.record.readRecord(held);
        this.record.flushTimes();
      }
      this.broadcastInbox();
      if (held) this.readBranchNow(held.item.id);
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Answers a client's `readLoss` with what a delete of the work item would lose. */
  readLoss(socket: WebSocket, message: Extract<ClientMessage, { type: "readLoss" }>): void {
    const read = async (): Promise<void> => {
      try {
        const held = this.store.workItem(message.id);
        if (!held) throw new Error(`no work item ${String(message.id)}`);
        this.send(socket, { type: "workItemLoss", requestId: message.requestId, id: held.item.id, loss: await readLoss(held.repository.folder, removedBranch(held.item), held.item.worktree) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A read of a loss changes nothing, so it is answered while a creation or a delete is under way.
    void read();
  }

  /** Deletes a work item at a client's `deleteWorkItem`, and answers it. */
  deleteWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "deleteWorkItem" }>): void {
    const remove = async (): Promise<void> => {
      try {
        const { id } = message;
        const { stamp, force, running } = message as { stamp: unknown; force: unknown; running: unknown };
        if (typeof stamp !== "string" || typeof force !== "boolean" || !isRunning(running)) throw new Error("a delete names the stamp of the loss the person read, whether it is forced, and the work item's running sessions");
        this.deleting.add(id);
        try {
          await this.deleteOne(id, stamp, force, running);
        } finally {
          this.deleting.delete(id);
        }
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the delete.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
        this.checkIdle();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A delete gives up a branch, so it waits behind the creations, the renames of a branch and the other deletes.
    void this.queueChange(remove);
  }

  /** Why nothing starts in a work item now, a pane, a headless session and a stage of a chain alike, or null where one can. */
  whyNoRun(workItemId: number): string | null {
    const workItem = this.store.workItem(workItemId)?.item;
    if (!workItem) return `no work item ${String(workItemId)}`;
    // Nothing runs in an archived work item, nor in one an archive is ending the sessions of.
    if (workItem.archivedAt !== null || this.archiving.has(workItem.id)) return `work item ${workItem.id} is archived, restore it first`;
    // Nor in one a delete is under way for: git is about to remove its folder.
    if (this.deleting.has(workItem.id)) return `work item ${workItem.id} is being deleted`;
    // A person can remove a worktree's folder by hand, and a process cannot start in it.
    if (!existsSync(workItem.worktree)) return `the folder of work item ${workItem.id} is gone: ${workItem.worktree}`;
    return null;
  }

  /** The running sessions of the work items given: the panes whose process is alive, and the headless sessions that are working or wait for the machine. */
  private runningIn(workItemIds: ReadonlySet<number>): { panes: Session[]; headless: HeadlessSession[] } {
    return {
      panes: [...this.sessions.values()].filter(({ info }) => info.alive && info.workItemId !== null && workItemIds.has(info.workItemId)),
      headless: [...this.headless.values()].filter(({ info }) => (info.state === "working" || info.state === "queued") && workItemIds.has(info.workItemId)),
    };
  }

  /** The running sessions of the work items given, for a request that carries the sessions the person was told of. It refuses where one runs that `told` does not name, and ends none. */
  runningTold(workItemIds: ReadonlySet<number>, told: Running): { panes: Session[]; headless: HeadlessSession[] } {
    const found = this.runningIn(workItemIds);
    if (found.panes.some(({ info }) => !told.panes.includes(info.id)) || found.headless.some(({ info }) => !told.headless.includes(info.id))) throw new Error("A session started since you looked. Read it again.");
    return found;
  }

  /** What a delete is refused with while an archive is ending the work item's sessions: the two would end them at once, each under words of its own. */
  archivingSays(id: number): string {
    return `An archive of work item ${String(id)} is ending its sessions. Try again.`;
  }

  /** Takes off the daemon's lists what it holds of the work items given: their panes, the exited among them, with their records (`pane-records.ts`), their headless sessions, what was read of each branch and of each record, what each one's newest gate printed, with its file of the run folder, and the times of each record's blocks, which leave `record-times.json` with them. A delete and a repository's removal call it. The record itself goes with the worktree. The ledger keeps their entries: it is published after its work items are merged and deleted (docs/roadmap.md, "Done criteria"). What the times hold under an id that is given to a new work item is dropped where the id is given, in `daemon-creation.ts#CreationSubject.createWorkItem`. The store of the repositories is not touched. */
  dropWorkItems(ids: ReadonlySet<number>): void {
    for (const [id, session] of this.sessions) {
      if (session.info.workItemId === null || !ids.has(session.info.workItemId)) continue;
      clearTimeout(session.silentStart);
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
      this.recordsRead.delete(id);
      this.dropGateOutput(id);
    }
    this.times.drop(ids);
    this.record.flushTimes();
  }

  /**
   * Deletes one work item from disk and from the lists, for a request that
   * carries the stamp of the loss the person read, whether they chose to
   * force the delete, and the running sessions they were told of. The caller
   * holds the work item in `deleting` meanwhile. In this order, each step
   * only where the one before it did not refuse or fail:
   *
   * - It refuses while an archive is ending the work item's sessions.
   * - It reads the loss and refuses where its stamp is another than the
   *   one the person read, where the loss is blocked, and where work would
   *   be lost and the delete is not forced. A delete it refuses here ends no
   *   session.
   * - It ends the running sessions, and refuses where one runs that the
   *   person was not told of or a pane's process outlives the wait. A
   *   headless session it stopped says that a delete began, which holds
   *   where the delete is refused after.
   * - It reads the loss once more and refuses in the same ways, so what a
   *   session wrote as it ended is not removed unread.
   * - It has git remove the worktree, with `--force` only for a forced
   *   delete, and then the branch where Owlery made it (`removedBranch`): a
   *   work item with no branch removes none, and a branch Owlery did not
   *   make stays. Where git reads nothing in the
   *   repository's folder, nothing on disk is removed.
   * - It takes the work item, its panes and its headless sessions off the
   *   lists and out of the store.
   */
  async deleteOne(id: number, stamp: string, force: boolean, told: Running): Promise<void> {
    const held = this.store.workItem(id);
    if (!held) throw new Error(`no work item ${String(id)}`);
    if (this.archiving.has(id)) throw new Error(this.archivingSays(id));
    const { folder } = held.repository;
    const { worktree } = held.item;
    const branch = removedBranch(held.item);
    const read = async (): Promise<boolean> => {
      const loss = await readLoss(folder, branch, worktree);
      if (loss.stamp !== stamp) throw new Error("What the delete would remove has changed. Read it again.");
      if (loss.blocked !== null) throw new Error(loss.blocked);
      if (losesWork(loss) && !force) throw new Error("The work item holds work a delete would lose. Check Force delete to delete it anyway.");
      return loss.unreachable;
    };
    await read();
    await this.endSessions(new Set([id]), told, "ended when a delete of its work item began", "A session did not end in time, so nothing was deleted. Try again.");
    if (!(await read())) {
      await removeWorktree(folder, worktree, force);
      if (branch !== null) await removeBranch(folder, branch);
    }
    this.dropWorkItems(new Set([id]));
    this.store.removeWorkItem(id);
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

  /** A work item as a client is sent it: with its repository's id, folder and name, with what was last read of its branch, the inspection its head holds, the commits its records there name and the work it took from another work item's branch among it, and with what was last read of its record: its decisions, its questions and what the reader did not read, and of its records of the chain; with the requests of its headless sessions that wait for the person, the oldest first; with the heavy command of its worktree that waits for a turn on the machine; and with what the commits of the person's owed words and of the person's change of its route wait for. Where the daemon holds no reading of its branch, as before its first read after the daemon starts, it carries no `inspection`, no `took`, no `roles`, no `skeleton` and no `buildCommits`, so a null says that the head holds none, or for `buildCommits` that git could not count them at the head. */
  workItemOf({ repository, item }: Held): WorkItem {
    const read = this.branches.get(item.id);
    // The size of its worktree is the daemon's, which a plan carries as what the repository's next worktree needs. The stored route is sent as the work item's route, below, and the request only where the work item holds one. The change of the route no commit holds yet is the daemon's to commit, and `routeOwed` says what its commit waits for.
    const { worktreeSize: _size, route: stored, request, routeChange, ...shown } = item;
    // The routing at the head names the route where the daemon read one there, and the person's answer stands before it, but where the person's change in the view waits for its commit: the window then shows that change. Who plans and who builds is the routing's at the head whichever route is shown, since a change of the route rewrites neither row.
    const answered = stored === null ? null : { route: stored.route, destination: stored.destination };
    const route = routeChange !== null && answered !== null ? answered : (read?.route ?? answered);
    return {
      ...shown,
      repoId: repository.id,
      repo: repository.folder,
      repoName: repository.name ?? basename(repository.folder),
      aheadOfBase: this.aheadCounts.get(item.id)?.ahead ?? null,
      behindBase: this.aheadCounts.get(item.id)?.behind ?? null,
      newCommits: this.commitCounts.get(item.id) ?? null,
      commits: read?.commits ?? null,
      changes: read?.changes ?? null,
      ...(read === undefined ? {} : { inspection: read.inspection, took: read.took, roles: read.roles, skeleton: read.skeleton, buildCommits: read.buildCommits }),
      ...(read === undefined || read.marks.length === 0 ? {} : { commitMarks: read.marks }),
      ...(route === null ? {} : { route }),
      ...(request === null ? {} : { request }),
      ...(read?.reviewed ? { reviewed: read.reviewed } : {}),
      ...(this.recordsRead.get(item.id) ?? NO_RECORD),
      machineWait: this.machine.turns.waitOf(item.worktree),
      wordOwed: this.word.wordOwedOf(item),
      routeOwed: this.route.routeOwedOf(item),
      paneStage: this.paneStageOf(item),
    };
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

  /** Drops the stage the pane told, where one stands, and says whether one stood. The caller sends the lists. */
  dropStageOf(paneId: number): boolean {
    let dropped = false;
    for (const [workItemId, stage] of this.paneStages) if (stage.paneId === paneId) dropped = this.paneStages.delete(workItemId) || dropped;
    return dropped;
  }

  /**
   * Writes a renamed branch's new name into the `Branch` row of the work
   * item's `routing.md`, through the writer of a work item's records, and
   * gives the work item's directory: the one whose routing named the branch's
   * old name. It gives null, with nothing written, where no one directory's
   * routing named it, and where the row cannot be rewritten or the writer
   * refuses the path, which the log then says. The branch is then renamed
   * all the same, and the work item's records are found again once a person
   * writes the row.
   */
  private routeRenamed(worktree: string, from: string, to: string): string | null {
    const directory = workItemDirectory(worktree, from);
    if (directory === null) return null;
    try {
      const file = join(directory, ROUTING_FILE);
      const text = repositoryFileText(file);
      if (text === null) return null;
      writeRecordFile(worktree, file, withBranch(text, to));
      return directory;
    } catch (error) {
      console.error(`the renamed branch was not written into the work item's routing: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Commits the `routing.md` of a work item's directory, and that file
   * alone, on the work item's branch in its worktree, after a rename of the
   * branch wrote the new name into it: with the subject given and the
   * trailer `IADD-Routing:` that names the work item's directory, which the
   * pull request check reads, under the daemon's bounds of a commit
   * (`daemon.ts#Daemon.commitBounds`). It returns at once, and the commit is made after every
   * earlier one of the same worktree has ended. Where a live pane of the
   * work item says it is working, a headless session of it is working or
   * its chain is running, when the commit's turn comes, nothing is
   * committed: the file stands written, and a commit a session makes of it
   * carries it, or the next commit of a person's word (`daemon-word.ts#WordSubject.commitOwed`), which
   * holds the routing where the worktree's differs from HEAD's
   * (`daemon-word.ts#WordSubject.routingOwed`). A commit that fails or is ended leaves the
   * file written and says git's words in the log, and nothing tries it
   * again.
   */
  private commitWord(held: Held, directory: string, subject: string): void {
    const { id, worktree, branch } = held.item;
    const commit = async (): Promise<void> => {
      // A running chain is at work in the worktree between two stages too, so nothing is committed while it runs.
      const working = this.chains.has(id) || this.works(id);
      // No routing names a directory of a work item with no branch, so a rename that makes its branch writes no routing to commit.
      if (working || branch === null) return;
      try {
        await commitPaths(worktree, branch, [relative(worktree, join(directory, ROUTING_FILE))], subject, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
      } catch (error) {
        console.error(`the renamed branch's routing was not committed: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    this.wordCommits.set(worktree, (this.wordCommits.get(worktree) ?? Promise.resolve()).then(commit));
  }

  /** Whether a live pane of the work item says it is working, or a headless session of it is working. */
  works(workItemId: number): boolean {
    return [...this.sessions.values()].some(({ info }) => info.alive && info.workItemId === workItemId && info.state === "working") || [...this.headless.values()].some(({ info }) => info.workItemId === workItemId && info.state === "working");
  }
}
