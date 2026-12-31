// The archive and the restore of a work item, one subject of the daemon: the
// plan of an archive that removes the work item's folder and its act, which
// keeps the work in a store of the run folder before the folder goes, the
// archive that keeps the folder, the plan of a restore and its act, which
// puts the worktree back at its folder and runs its setup again, the
// stores a daemon finds in its run folder at its start, the records and the
// issue such a store gives the daemon's readers while it stands, with the copy
// of the records made in each store that holds none, the records of each work
// item whose folder is gone and that no store gives, read from its branch beside
// those copies at the start (`start-reads.ts`), and the work item's
// ports across them: an archive that removes the folder frees the work
// item's block, and the restore takes one before its setup. The store itself
// stands in `worktree-archive.ts`. The end of a work item's sessions, why
// nothing runs in it and its delete stay in `daemon-work-items.ts`, which
// reads here what a store keeps and has the store removed. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`ArchiveUses`). What it alone reads and writes stands here. What it
// decides of an archive and a restore from what it read stands in
// `archive-delete.ts`, which it calls where it read before.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Running } from "../shared/protocol-sessions";
import type { WorktreeSetup } from "../shared/protocol-work-item";
import type { WorkItemsSubject } from "./daemon-work-items";
import type { EarlierStore } from "./archived-record";
import { branchToAsk } from "./branch-record";
import { type AnsweredMeanwhile, answeredSays } from "./answered-meanwhile";
import type { QueueChange } from "./change-queue";
import { ARCHIVE_CHANGED, type Removal, archivePlanChecked, archiveTaken, keptRestored, restorePlanChecked, restoreTaken } from "./archive-delete";
import { type PanesSubject, type Session, shownCommand } from "./daemon-panes";
import type { RecordSubject } from "./daemon-record";
import type { PortClaims } from "./port-claims";
import type { Held, RepositoryStore } from "./repositories";
import type { TurnBounds } from "./turn-bounds";
import type { WordSubject } from "./daemon-word";
import { ARCHIVES_FOLDER, type ArchiveRead, type Manifest, keepInStore, planRestore, readArchive, readManifest, recoverStores, removeArchived, removeStore, restoreFromStore, type StoredRecord, storedRecord, storedWork } from "./worktree-archive";
import { readAtStart } from "./start-reads";
import { type StoredWork, placeOf } from "./worktree-loss";
import { type PortsOptions, noBlockSaid } from "./worktree-ports";
import { personSetupIn } from "./person-setup";
import { commandFrom, keptIn } from "./setup-command";
import { beginSetup } from "./worktree-setup";
import type { WorkItemWrites } from "./work-item-writes";

/** What an archive that removes the folder is refused with where its turn of the worktree comes after the daemon's close. */
const ARCHIVE_LATE = "Nothing was archived: the daemon closed before the archive's turn came.";

/** The options of the daemon the archive reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ArchiveOptions {
  runDir?: string;
  now?: () => number;
  endWaitMs?: number;
  ports?: PortsOptions;
}

/** The state of the daemon the archive reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ArchiveUses {
  /** What the person was answered of a work item meanwhile (`answered-meanwhile.ts`). */
  answered: Pick<AnsweredMeanwhile, "since" | "note">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "asked">;
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The work items an archive is under way for, by their ids. */
  archiving: Set<number>;
  /** The work items a delete is under way for, by their ids. */
  deleting: Set<number>;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** The panes, by their ids. */
  sessions: ReadonlyMap<number, Session>;
  /** The acts of other subjects the archive calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "endSessions">;
  panes: Pick<PanesSubject, "startSetup">;
  record: Pick<RecordSubject, "readRecord" | "readArchived" | "flushTimes" | "worktreeRecord" | "goneByHand" | "readFromBranch">;
  /** Judges the work items that had no folder at the daemon's start, once their records were read, and takes the turn of each request whose hold may have ended (`daemon-chain-start.ts#ChainStartSubject.branchesReadAtStart`). */
  branchesReadAtStart: () => void;
  /** Starts the chains a request's batch held, where it no longer holds them (`daemon-chain-start.ts#ChainStartSubject.startRequest`). */
  startRequest: (request: number) => void;
  turns: Pick<TurnBounds, "written">;
  word: Pick<WordSubject, "onWorkItem">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Fired once the daemon's close has waited for the acts it gives time, the making of a worktree among them. */
  ending: { readonly signal: AbortSignal };
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Runs the read of the archives' stores before every change of every repository (`change-queue.ts#ChangeQueue.first`). */
  changeFirst: (step: () => Promise<void>) => Promise<void>;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** The choice of a restored work item's block of ports, held until the work item is stored with it. */
  portClaims: Pick<PortClaims, "claim">;
  /** Lets go the work item's unsaved edit, which an archive takes with it (`daemon-unsaved-edits.ts#UnsavedEditsSubject.letGo`). */
  letGoUnsavedEdit: (workItemId: number) => void;
  /** Drops what is known of a work item's branch that is gone, since nothing reads the branch of an archived work item (`daemon-branch-follow.ts#BranchFollowSubject.drop`). */
  dropGoneBranch: (workItemId: number) => void;
}

export class ArchiveSubject {
  // The manifest of each store in the run folder, by the work item's id: a work item whose folder an archive removed, or whose restore the daemon's end cut. The stores on disk are the record, read at the daemon's start, and what `archived-record.ts` read then of a store whose manifest names no copy of the records stands here in `record` and, where the manifest says none, in `issue`, here alone and not in the manifest on disk.
  private readonly stores = new Map<number, Manifest>();
  // The manifest of each store the daemon found at its start that belongs to no work item it lists (`recover`): it stays on disk, and no creation takes its folder's path.
  private readonly left: Manifest[] = [];
  private readonly store: ArchiveUses["store"];
  private readonly answered: ArchiveUses["answered"];
  private readonly writes: ArchiveUses["writes"];
  private readonly archiving: ArchiveUses["archiving"];
  private readonly deleting: ArchiveUses["deleting"];
  private readonly chains: ArchiveUses["chains"];
  private readonly sessions: ArchiveUses["sessions"];
  private readonly workItems: ArchiveUses["workItems"];
  private readonly panes: ArchiveUses["panes"];
  private readonly record: ArchiveUses["record"];
  private readonly branchesReadAtStart: ArchiveUses["branchesReadAtStart"];
  private readonly startRequest: ArchiveUses["startRequest"];
  private readonly turns: ArchiveUses["turns"];
  private readonly word: ArchiveUses["word"];
  private readonly isClosed: ArchiveUses["isClosed"];
  private readonly send: ArchiveUses["send"];
  private readonly broadcastInbox: ArchiveUses["broadcastInbox"];
  private readonly ending: ArchiveUses["ending"];
  private readonly queueChange: ArchiveUses["queueChange"];
  private readonly readBranchNow: ArchiveUses["readBranchNow"];
  private readonly portClaims: ArchiveUses["portClaims"];
  private readonly letGoUnsavedEdit: ArchiveUses["letGoUnsavedEdit"];
  private readonly dropGoneBranch: ArchiveUses["dropGoneBranch"];
  /** The end of the read of the stores at the daemon's start (`recover`), which never fails: the daemon gives the work items blocks only after it, since a work item whose folder an archive removed takes none. */
  readonly recovered: Promise<void>;

  constructor(private readonly options: ArchiveOptions, uses: ArchiveUses) {
    this.store = uses.store;
    this.answered = uses.answered;
    this.writes = uses.writes;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.chains = uses.chains;
    this.sessions = uses.sessions;
    this.workItems = uses.workItems;
    this.panes = uses.panes;
    this.record = uses.record;
    this.branchesReadAtStart = uses.branchesReadAtStart;
    this.startRequest = uses.startRequest;
    this.turns = uses.turns;
    this.word = uses.word;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.ending = uses.ending;
    this.queueChange = uses.queueChange;
    this.readBranchNow = uses.readBranchNow;
    this.portClaims = uses.portClaims;
    this.letGoUnsavedEdit = uses.letGoUnsavedEdit;
    this.dropGoneBranch = uses.dropGoneBranch;
    // The stores are read before any creation can take a folder or a branch, so a creation never takes the path of a removed folder.
    this.recovered = options.runDir === undefined ? Promise.resolve() : uses.changeFirst(() => this.recover());
  }

  /** The folder of the run folder that holds the stores, or null where the daemon keeps no run folder. */
  private get archives(): string | null {
    return this.options.runDir === undefined ? null : join(this.options.runDir, ARCHIVES_FOLDER);
  }

  private storeOf(id: number): string | null {
    const { archives } = this;
    return archives === null ? null : join(archives, String(id));
  }

  /** When an archive removed the work item's folder, as its store's manifest says, or null where no store of it stands. */
  folderRemovedOf(id: number): number | null {
    return this.stores.get(id)?.archivedAt ?? null;
  }

  /** What the store of the archive that removed the work item's folder gives of its records, or undefined where no store of the work item stands and its worktree holds them. */
  storedRecordOf(id: number): StoredRecord | undefined {
    const [manifest, store] = [this.stores.get(id), this.storeOf(id)];
    return manifest === undefined || store === null ? undefined : storedRecord(store, manifest);
  }

  /** What the store of an archive that removed the work item's folder keeps, as a delete's loss names it, or null where no store of it stands. */
  storedWorkOf(id: number): StoredWork | null {
    const manifest = this.stores.get(id);
    const store = this.storeOf(id);
    return manifest === undefined || store === null ? null : storedWork(store, manifest);
  }

  /** Removes the work item's store, its manifest first, at a delete that named what it keeps, and frees the folder's path for a creation once no manifest stands. */
  async removeStoreOf(id: number): Promise<void> {
    const store = this.storeOf(id);
    if (store === null) return;
    try {
      await removeStore(store);
    } finally {
      // A store whose removal stopped after its manifest went is an incomplete one, which the next start removes.
      if (readManifest(store) === null) this.stores.delete(id);
    }
  }

  /** Whether a store keeps the folder's path for a restore, so no creation takes it: a work item's store, or one of no work item the daemon lists. */
  holdsPath(folder: string): boolean {
    const place = placeOf(folder);
    return [...this.stores.values(), ...this.left].some((manifest) => placeOf(manifest.worktree) === place);
  }

  /**
   * Reads the stores of the run folder at the daemon's start, ending in one
   * of two places each archive and each restore the daemon before it cut
   * (`worktree-archive.ts#recoverStores`). A store belongs to the work item
   * whose id, repository folder and worktree folder its manifest names, and
   * that work item is archived, whatever `repositories.json` says, as after a
   * daemon of an earlier build restored it, which put no folder back. Any
   * other store, as one whose id a work item made after the daemon set
   * `repositories.json` aside took, belongs to no work item the daemon lists:
   * it is left on disk, keeps its folder's path from a creation, and the log
   * names it. So is a store whose manifest does not read. A work item a
   * store belongs to holds no block, as one a daemon of an earlier build gave
   * it at its start: its restore takes one. The copy of the records is made
   * here in each store that holds none, and beside it the records of each work
   * item whose folder is gone and that no store gives, archived or not, are
   * read from its branch (`branch-record.ts`), all within one limit
   * (`start-reads.ts#readAtStart`), and the records of the archived work items
   * whose folder stands or whose store stands are read once the stores are
   * known (`daemon-record.ts#RecordSubject.readArchived`), so the first lists
   * a client is sent carry them. Then the work items that had no folder
   * are judged, and the turns of the requests that may go on are taken
   * (`daemon-chain-start.ts#ChainStartSubject.branchesReadAtStart`). The
   * removals the read leaves to the daemon, which can last minutes, are queued
   * behind it, so the daemon listens once the stores are owned and before
   * those removals end, and a creation, an archive, a restore or a delete
   * of the same repository queued after waits for them.
   */
  private async recover(): Promise<void> {
    const { archives } = this;
    if (archives === null) return;
    const owned: Held[] = [];
    let earlier: (EarlierStore & { manifest: Manifest })[] = [];
    try {
      const { stores, unread, ends } = await recoverStores(archives);
      // Each waits in the order of the repository its store's manifest names, and where it holds none in the order of the work item's it stands under.
      for (const { id, repo, end } of ends) void this.queueChange(repo === null ? { workItem: id } : { checkout: repo }, end).catch((error: unknown) => console.error(`a removal the start of the daemon left in ${archives} failed: ${error instanceof Error ? error.message : String(error)}`));
      for (const store of unread) console.error(`the archive's store ${store} does not read as this build's, so it was left as it is`);
      for (const manifest of stores) {
        const held = this.store.workItem(manifest.id);
        if (held === undefined || held.repository.folder !== manifest.repo || held.item.worktree !== manifest.worktree) {
          this.left.push(manifest);
          console.error(`the archive's store ${join(archives, String(manifest.id))} belongs to no work item the daemon lists, so it was left as it is`);
          continue;
        }
        this.stores.set(manifest.id, manifest);
        owned.push(held);
        if (held.item.archivedAt === null || held.item.ports !== null) this.store.setWorkItem(manifest.id, { archivedAt: held.item.archivedAt ?? manifest.archivedAt, ports: null });
        // The work item stands archived from here on, and the unsaved edits' read at the daemon's start ran before this read archived it, so its edit goes here (U7).
        this.letGoUnsavedEdit(manifest.id);
      }
      earlier = owned.flatMap(({ item }) => {
        const [manifest, store] = [this.stores.get(item.id), this.storeOf(item.id)];
        return manifest === undefined || store === null || manifest.record !== undefined ? [] : [{ store, manifest, branch: item.branch }];
      });
    } catch (error) {
      console.error(`the archives' stores were not read: ${error instanceof Error ? error.message : String(error)}`);
    }
    // The stores are known from here on, so a work item whose folder an archive removed is not taken as one whose folder is gone by hand.
    const all = this.store.workItems();
    const gone = all.flatMap((held) => {
      const asked = this.record.goneByHand(held) ? branchToAsk(held, all) : null;
      return asked === null ? [] : [{ held, asked }];
    });
    const { records, committed } = await readAtStart(earlier, gone.map(({ asked }) => asked));
    for (const [at, { record, issue }] of records.entries()) {
      const { manifest } = earlier[at]!;
      this.stores.set(manifest.id, { ...manifest, issue: manifest.issue === undefined ? issue : manifest.issue, ...(record === null ? {} : { record }) });
    }
    for (const [at, files] of committed.entries()) if (files !== null) this.record.readFromBranch(gone[at]!.held, files);
    this.record.readArchived();
    this.branchesReadAtStart();
    // Each work item a store belongs to is listed with its folder removed and its store's records from now on.
    if (owned.length > 0) this.broadcastInbox();
  }

  /** The work item a request names, or the refusal. */
  private heldOf(id: unknown): Held {
    const held = typeof id === "number" ? this.store.workItem(id) : undefined;
    if (!held) throw new Error(`no work item ${String(id)}`);
    return held;
  }

  /** Answers a client's `planArchive` with what an archive of the work item that removes its folder would keep and leave out. */
  planArchive(socket: WebSocket, message: Extract<ClientMessage, { type: "planArchive" }>): void {
    const plan = async (): Promise<void> => {
      try {
        const held = this.heldOf(message.id);
        if (held.item.archivedAt !== null) throw new Error(`work item ${String(held.item.id)} is archived`);
        const read = await readArchive(held.repository.folder, held.item.worktree, { store: this.storeOf(held.item.id), sizes: true });
        const { linked, removable, kept, leftOut, leftOutCount, freesKilobytes, stamp } = read;
        this.send(socket, { type: "archivePlan", requestId: message.requestId, id: held.item.id, linked, removable, kept, leftOut, leftOutCount, freesKilobytes, chain: this.chains.has(held.item.id), stamp });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation or a delete is under way.
    void plan();
  }

  /** Archives a work item at a client's `archiveWorkItem`, with its folder removed where it asks, and answers it. Whether it is taken at its turn is `archive-delete.ts#archiveTaken`'s, asked once more after the wait of one that removes the folder, and a work item the person restored since the press is not archived (`answered-meanwhile.ts`). Until that wait has ended and the plan read then allows the archive (`asked`), the work item is held by nothing, so its chain goes on beside the wait and is not stopped by an archive that is refused there. While it is held the lists offer no resume of the work item's ended panes (`conversation-start.ts#resumeOffer`), so one that was taken and then refused sends the lists after its refusal. From the press to its answer no merge of the work item's pull request and no push for one or opening of one starts, and an archive pressed while such a merge or opening is under way is refused at once; its answer names the branch of a push that had begun (`work-item-writes.ts`, #2218). */
  archiveWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "archiveWorkItem" }>): void {
    const meanwhile = this.answered.since();
    let asked: ReturnType<WorkItemWrites["asked"]>;
    try {
      asked = this.writes.asked(message.id, "archive");
    } catch (error) {
      return this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
    const archive = async (): Promise<void> => {
      let begun = false;
      try {
        const take = () => archiveTaken(message, { workItem: (id) => this.store.workItem(id), deleting: (id) => this.deleting.has(id), archiving: (id) => this.archiving.has(id), chainRuns: (id) => this.chains.has(id) });
        let taken = take();
        if ("removal" in taken && taken.removal !== null) {
          await this.asked(taken.held, taken.removal);
          // A chain can have started, or an archive that keeps the folder have begun, during the wait.
          taken = take();
        }
        if ("refused" in taken) throw new Error(taken.refused);
        if ("done" in taken) return this.send(socket, { type: "done", requestId: message.requestId });
        const { held, running, removal } = taken;
        const { id } = held.item;
        const was = meanwhile(id);
        if (was !== null) throw new Error(answeredSays(was, "its archive", "nothing was archived"));
        this.archiving.add(id);
        begun = true;
        try {
          if (removal === null) {
            // An archive that keeps the folder touches nothing on disk, so a pane that outlives the wait holds nothing back: the work item is archived, and the pane is listed as exited once its process ends.
            await this.workItems.endSessions(new Set([id]), running, "ended when the work item was archived", null);
          } else await this.removing(held, running, removal);
        } finally {
          this.archiving.delete(id);
        }
        // A removal of its repository can take the work item out of the store while the archive waits.
        if (this.store.setWorkItem(id, { archivedAt: this.stores.get(id)?.archivedAt ?? (this.options.now ?? Date.now)() }) === undefined) throw new Error(`no work item ${String(id)}`);
        if (removal === null) this.answered.note(id, "archived");
        // The edit belongs to a worktree an archive may remove, and an archived work item takes no hand-over, so the archive lets it go before the lists carry the archive.
        this.letGoUnsavedEdit(id);
        this.dropGoneBranch(id);
        // No pass reads an archived work item, so its record is read here, as it stands at the archive: in the folder, or in the copy the store holds of a folder the archive removed.
        this.record.readRecord(held);
        this.record.flushTimes();
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the archive.
        this.send(socket, { type: "done", requestId: message.requestId, ...(asked.pushed === null ? {} : { said: asked.pushed }) });
        this.broadcastInbox();
        // An archived work item holds back no other of its request.
        if (held.item.request !== null) this.startRequest(held.item.request);
      } catch (error) {
        const refusal = error instanceof Error ? error.message : String(error);
        // The close ended every client, so the log alone says what became of the archive.
        if (this.isClosed()) console.error(`work item ${String(message.id)}, at the daemon's close: ${refusal}`);
        this.send(socket, { type: "error", requestId: message.requestId, message: refusal });
        if (begun) this.broadcastInbox();
      }
    };
    // An archive that keeps the folder takes and gives up no folder, so it does not wait behind the creations. One that removes the folder gives one up, and waits behind its repository's creations, restores and deletes, and then for what is under way in its worktree (`asked`).
    if (message.removeFolder === undefined) void archive().finally(asked.ends);
    else void this.queueChange({ workItem: message.id }, archive).finally(asked.ends);
  }

  /** Reads what an archive that removes the folder keeps, and refuses where the folder cannot be removed, where the stamp is another than the person read, and where `keep` names a folder the plan does not leave out (`archive-delete.ts#archivePlanChecked`). */
  private async planToRemove({ item, repository }: Held, removal: Removal): Promise<ArchiveRead> {
    const plan = await readArchive(repository.folder, item.worktree, { store: this.storeOf(item.id), sizes: false });
    const refused = archivePlanChecked(plan, removal);
    if (refused !== null) throw new Error(refused);
    return plan;
  }

  /**
   * What an archive that removes the folder reads before the work item is
   * held in `archiving`: it waits for what Owlery has under way in the
   * worktree (`daemon-word.ts#WordSubject.onWorkItem`), such as the person's
   * own push or the chain's commit, and reads the plan, whose refusals are
   * `planToRemove`'s. One it refuses ends no session, and stops no chain: a
   * chain that reaches its next step meanwhile finds nothing that holds the
   * work item.
   */
  private async asked(held: Held, removal: Removal): Promise<void> {
    await this.word.onWorkItem(held.item.worktree, ARCHIVE_LATE, false, () => Promise.resolve());
    await this.planToRemove(held, removal);
  }

  /**
   * The part of an archive that removes the folder, while the work item is
   * held in `archiving`, so nothing starts in it: it ends the
   * sessions, and refuses where a pane's process outlives the wait; it waits
   * for the worktree's turn, for what began meanwhile, and holds it
   * from here on, so no commit and no push or press of a
   * person's runs in the folder beside what follows, where the stage that
   * opens the chain's own pull request takes no such turn; it reads
   * the plan once more and refuses in the same ways as before the hold (`asked`); it keeps the work in the
   * store, with the work item's records and the issue the worktree names then, and removes the folder last, which frees the work item's block for
   * another work item.
   */
  private async removing(held: Held, running: Running, removal: Removal): Promise<void> {
    const { id, worktree } = held.item;
    await this.workItems.endSessions(new Set([id]), running, "ended when the work item was archived", "A session did not end in time, so the folder was kept. Try again.");
    // The turn each ended pane ran writes its end snapshot of the folder as the pane left it, before the store keeps the work and the folder goes (`turn-bounds.ts#TurnBounds.written`).
    await this.turns.written(worktree);
    await this.word.onWorkItem(worktree, ARCHIVE_LATE, false, async () => this.removed(held, this.storeOf(id), await this.planToRemove(held, removal), removal));
  }

  /** Keeps the work of an archive's plan in the store and removes the folder (`removing`). */
  private async removed(held: Held, store: string | null, plan: ArchiveRead, removal: Removal): Promise<void> {
    const { id } = held.item;
    if (store === null) throw new Error(plan.removable ?? ARCHIVE_CHANGED);
    const manifest = await keepInStore(store, plan, removal.keep, { id, repo: held.repository.folder, at: (this.options.now ?? Date.now)(), ...this.record.worktreeRecord(held) });
    // The path is held for the restore from the moment the store stands.
    this.stores.set(id, manifest);
    try {
      await removeArchived(store, manifest, plan.held);
    } catch (error) {
      // A removal that changed nothing took the store with it, and the work item stays as it was, its block held. One that removed part of the folder left the store, which holds every kept file, so the work item is archived with its folder removed and its block freed, as the next start lists it once it ends the removal.
      if (!existsSync(store)) this.stores.delete(id);
      else if (this.store.setWorkItem(id, { archivedAt: manifest.archivedAt, ports: null })) {
        // The work item stands archived with part of its folder gone, so its edit goes as at a whole archive (U7).
        this.letGoUnsavedEdit(id);
        this.dropGoneBranch(id);
        this.record.readRecord(held);
        this.record.flushTimes();
        this.broadcastInbox();
        // It holds back no other of its request, as after a whole archive.
        if (held.item.request !== null) this.startRequest(held.item.request);
      }
      throw error;
    }
    this.store.setWorkItem(id, { ports: null });
  }

  /** Answers a client's `planRestore` with what a restore of the work item would put back. */
  planRestore(socket: WebSocket, message: Extract<ClientMessage, { type: "planRestore" }>): void {
    const plan = async (): Promise<void> => {
      try {
        const held = this.heldOf(message.id);
        const { id } = held.item;
        if (held.item.archivedAt === null) throw new Error(`work item ${String(id)} is not archived`);
        const manifest = this.stores.get(id);
        const store = this.storeOf(id);
        if (manifest === undefined || store === null) throw new Error(`No archive removed the folder of work item ${String(id)}.`);
        const planned = await planRestore(store, manifest, personSetupIn(this.store, held.repository.folder));
        this.send(socket, { type: "restorePlan", requestId: message.requestId, id, ...planned, ...commandFrom(this.store, held.repository.folder, planned.setupCommand) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation or a delete is under way.
    void plan();
  }

  /** Restores an archived work item at a client's `restoreWorkItem`, putting its folder back where an archive removed it, and answers it. What the store's answer gives a restore of a folder an archive kept is `archive-delete.ts#keptRestored`'s. */
  restoreWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "restoreWorkItem" }>): void {
    if (this.stores.has(message.id)) {
      // A restore that puts a folder back takes a folder and a branch, so it waits behind its repository's creations, archives that remove a folder and deletes, and two restores of one work item restore it once.
      void this.queueChange({ workItem: message.id }, () => this.restoreRemoved(socket, message));
      return;
    }
    try {
      // A delete that holds the work item answers for it, as it does at an archive (`archive-delete.ts#archiveTaken`).
      if (this.deleting.has(message.id)) throw new Error(`work item ${String(message.id)} is being deleted`);
      const stored = keptRestored(message.id, this.store.setWorkItem(message.id, { archivedAt: null }));
      if ("refused" in stored) throw new Error(stored.refused);
      this.send(socket, { type: "done", requestId: message.requestId });
      if (!stored.changed) return;
      this.answered.note(message.id, "restored");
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

  /**
   * The restore of a work item whose folder an archive removed. It reads the
   * plan and refuses, changing nothing, where the plan is blocked, where the
   * request's stamp is another than the plan's, and where it carries no
   * stamp and the branch moved or is gone, since a window of an earlier
   * build shows the person neither commit. Whether its fields are taken and
   * what the plan gives it are `archive-delete.ts#restoreTaken`'s and
   * `#restorePlanChecked`'s. It puts the worktree back from
   * the store, restores the work item with a block of ports, which may be
   * another than the one it held before the archive, or none where no block
   * is free, and runs the setup as a `runSetup` does, with that block and
   * the command the request carries as the one shown, which runs only where
   * the person approved it (`setup-command.ts`). It chooses the block
   * as a creation does (`port-claims.ts#PortClaims.claim`), once the folder
   * stands, so a restore that is refused or ended before then holds none.
   */
  private async restoreRemoved(socket: WebSocket, message: Extract<ClientMessage, { type: "restoreWorkItem" }>): Promise<void> {
    try {
      const taken = restoreTaken(message);
      if ("refused" in taken) throw new Error(taken.refused);
      const { stamp, cols, rows } = taken;
      const held = this.heldOf(message.id);
      const { id } = held.item;
      const manifest = this.stores.get(id);
      const store = this.storeOf(id);
      // A restore that ran while this one waited put the folder back already.
      if (manifest === undefined || store === null || held.item.archivedAt === null) return this.send(socket, { type: "done", requestId: message.requestId });
      const refused = restorePlanChecked(await planRestore(store, manifest, personSetupIn(this.store, held.repository.folder)), stamp);
      if (refused !== null) throw new Error(refused);
      await restoreFromStore(store, manifest, this.ending.signal);
      this.stores.delete(id);
      const claim = await this.portClaims.claim();
      try {
        if (claim.ports === null) console.error(noBlockSaid(id, this.options.ports?.pool));
        this.store.setWorkItem(id, { archivedAt: null, ports: claim.ports });
      } finally {
        claim.done();
      }
      this.record.readRecord(held);
      this.record.flushTimes();
      let setup: WorktreeSetup | null = null;
      const begun = await beginSetup(held.repository.folder, held.item.worktree, this.options.now ?? Date.now, shownCommand(message), () => keptIn(this.store, held.repository.folder));
      if (begun !== null) setup = this.panes.startSetup(socket, { cols: cols ?? 80, rows: rows ?? 24 }, id, held.item.worktree, begun);
      const pane = setup?.paneId === null || setup?.paneId === undefined ? undefined : this.sessions.get(setup.paneId);
      // The answer first, so the client that asked knows the setup's pane as its own when the inbox lists it.
      this.send(socket, pane ? { type: "started", requestId: message.requestId, session: pane.info } : { type: "done", requestId: message.requestId });
      this.broadcastInbox();
      this.readBranchNow(id);
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }
}
