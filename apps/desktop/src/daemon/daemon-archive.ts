// The archive and the restore of a work item, one subject of the daemon: the
// plan of an archive that removes the work item's folder and its act, which
// keeps the work in a store of the run folder before the folder goes, the
// archive that keeps the folder, the plan of a restore and its act, which
// puts the worktree back at its folder and runs its setup again, the
// stores a daemon finds in its run folder at its start, and the work item's
// ports across them: an archive that removes the folder frees the work
// item's block, and the restore takes one before its setup. The store itself
// stands in `worktree-archive.ts`. The end of a work item's sessions, why
// nothing runs in it and its delete stay in `daemon-work-items.ts`, which
// reads here what a store keeps and has the store removed. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`ArchiveUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Running } from "../shared/protocol-sessions";
import type { WorktreeSetup } from "../shared/protocol-work-item";
import { isRunning, type WorkItemsSubject } from "./daemon-work-items";
import { type PanesSubject, type Session, shownCommand } from "./daemon-panes";
import type { RecordSubject } from "./daemon-record";
import type { Held, RepositoryStore } from "./repositories";
import type { TurnBounds } from "./turn-bounds";
import { ARCHIVES_FOLDER, type ArchiveRead, type Manifest, keepInStore, planRestore, readArchive, readManifest, recoverStores, removeArchived, removeStore, restoreFromStore, storedWork } from "./worktree-archive";
import { type StoredWork, placeOf } from "./worktree-loss";
import { type PortsOptions, chooseBlock, noBlockSaid } from "./worktree-ports";
import { beginSetup } from "./worktree-setup";

/** What an archive that removes the folder is refused with where what it would keep changed since the person read it. */
export const ARCHIVE_CHANGED = "What the archive keeps has changed since you read it. Read it again.";

/** What an archive is refused with where the work item's chain runs and the request does not say the person was told. */
export const CHAIN_RUNS = "The work item's chain is running, and the archive ends it. Read what the archive ends again.";

/** What a restore is refused with where the plan the person read is not the one the daemon reads now. */
export const RESTORE_CHANGED = "What the restore puts back has changed since you read it. Read it again.";

/** The options of the daemon the archive reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ArchiveOptions {
  runDir?: string;
  now?: () => number;
  endWaitMs?: number;
  ports?: PortsOptions;
}

/** The state of the daemon the archive reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ArchiveUses {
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
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  turns: Pick<TurnBounds, "written">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
}

export class ArchiveSubject {
  // The manifest of each store in the run folder, by the work item's id: a work item whose folder an archive removed, or whose restore the daemon's end cut. The stores on disk are the record, read at the daemon's start.
  private readonly stores = new Map<number, Manifest>();
  // The manifest of each store the daemon found at its start that belongs to no work item it lists (`recover`): it stays on disk, and no creation takes its folder's path.
  private readonly left: Manifest[] = [];
  private readonly store: ArchiveUses["store"];
  private readonly archiving: ArchiveUses["archiving"];
  private readonly deleting: ArchiveUses["deleting"];
  private readonly chains: ArchiveUses["chains"];
  private readonly sessions: ArchiveUses["sessions"];
  private readonly workItems: ArchiveUses["workItems"];
  private readonly panes: ArchiveUses["panes"];
  private readonly record: ArchiveUses["record"];
  private readonly turns: ArchiveUses["turns"];
  private readonly send: ArchiveUses["send"];
  private readonly broadcastInbox: ArchiveUses["broadcastInbox"];
  private readonly queueChange: ArchiveUses["queueChange"];
  private readonly readBranchNow: ArchiveUses["readBranchNow"];
  /** The end of the read of the stores at the daemon's start (`recover`), which never fails: the daemon gives the work items blocks only after it, since a work item whose folder an archive removed takes none. */
  readonly recovered: Promise<void>;

  constructor(private readonly options: ArchiveOptions, uses: ArchiveUses) {
    this.store = uses.store;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.chains = uses.chains;
    this.sessions = uses.sessions;
    this.workItems = uses.workItems;
    this.panes = uses.panes;
    this.record = uses.record;
    this.turns = uses.turns;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
    this.readBranchNow = uses.readBranchNow;
    // The stores are read before any creation can take a folder or a branch, so a creation never takes the path of a removed folder.
    this.recovered = options.runDir === undefined ? Promise.resolve() : this.queueChange(() => this.recover());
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
   * it at its start: its restore takes one. The removals the read leaves to
   * the daemon, which have no bound, are queued behind it, so the daemon
   * listens once the stores are owned and before those removals end, and a
   * creation, an archive, a restore or a delete queued after waits for them.
   */
  private async recover(): Promise<void> {
    const { archives } = this;
    if (archives === null) return;
    try {
      const { stores, unread, ends } = await recoverStores(archives);
      for (const end of ends) void this.queueChange(end).catch((error: unknown) => console.error(`a removal the start of the daemon left in ${archives} failed: ${error instanceof Error ? error.message : String(error)}`));
      for (const store of unread) console.error(`the archive's store ${store} does not read as this build's, so it was left as it is`);
      let owned = 0;
      for (const manifest of stores) {
        const held = this.store.workItem(manifest.id);
        if (held === undefined || held.repository.folder !== manifest.repo || held.item.worktree !== manifest.worktree) {
          this.left.push(manifest);
          console.error(`the archive's store ${join(archives, String(manifest.id))} belongs to no work item the daemon lists, so it was left as it is`);
          continue;
        }
        this.stores.set(manifest.id, manifest);
        owned += 1;
        if (held.item.archivedAt === null || held.item.ports !== null) this.store.setWorkItem(manifest.id, { archivedAt: held.item.archivedAt ?? manifest.archivedAt, ports: null });
      }
      // Each work item a store belongs to is listed with its folder removed from now on.
      if (owned > 0) this.broadcastInbox();
    } catch (error) {
      console.error(`the archives' stores were not read: ${error instanceof Error ? error.message : String(error)}`);
    }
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

  /** Archives a work item at a client's `archiveWorkItem`, with its folder removed where it asks, and answers it. */
  archiveWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "archiveWorkItem" }>): void {
    const { removeFolder, chain } = message as { removeFolder?: unknown; chain?: unknown };
    const archive = async (): Promise<void> => {
      try {
        const { running } = message as { running: unknown };
        if (!isRunning(running)) throw new Error("an archive names the work item's running sessions");
        if (chain !== undefined && chain !== true) throw new Error("an archive says the person was told of the running chain with true");
        if (removeFolder !== undefined && !isRemoval(removeFolder)) throw new Error("an archive that removes the folder names the stamp of the plan the person read and the ignored folders it keeps");
        const held = this.heldOf(message.id);
        const { id } = held.item;
        // A delete that is under way ends the work item's sessions itself, and an archive beside it would end them a second time under words of its own.
        if (this.deleting.has(id)) throw new Error(`work item ${String(id)} is being deleted`);
        // A work item that is archived, or that another archive is under way for, is archived by this one no second time.
        if (held.item.archivedAt !== null || this.archiving.has(id)) return this.send(socket, { type: "done", requestId: message.requestId });
        if (this.chains.has(id) && chain !== true) throw new Error(CHAIN_RUNS);
        this.archiving.add(id);
        try {
          if (removeFolder === undefined) {
            // An archive that keeps the folder touches nothing on disk, so a pane that outlives the wait holds nothing back: the work item is archived, and the pane is listed as exited once its process ends.
            await this.workItems.endSessions(new Set([id]), running, "ended when the work item was archived", null);
          } else await this.removing(held, running, removeFolder);
        } finally {
          this.archiving.delete(id);
        }
        // A removal of its repository can take the work item out of the store while the archive waits.
        if (this.store.setWorkItem(id, { archivedAt: this.stores.get(id)?.archivedAt ?? (this.options.now ?? Date.now)() }) === undefined) throw new Error(`no work item ${String(id)}`);
        // No pass reads an archived work item, so its record is read here, as it stands at the archive. A folder the archive removed holds none, so its record is the one last read.
        if (removeFolder === undefined) this.record.readRecord(held);
        this.record.flushTimes();
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the archive.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // An archive that keeps the folder takes and gives up no folder, so it does not wait behind the creations. One that removes the folder gives one up, and waits behind them, the restores and the deletes.
    if (removeFolder === undefined) void archive();
    else void this.queueChange(archive);
  }

  /**
   * The part of an archive that removes the folder, while the work item is
   * held in `archiving`, so nothing starts in it: it reads the plan and
   * refuses where the stamp is another than the person read, where the
   * folder cannot be removed, and where `keep` names a folder the plan does
   * not leave out; it ends the sessions, and refuses where a pane's process
   * outlives the wait; it reads the plan once more and refuses in the same
   * ways; it keeps the work in the store, and removes the folder last, which
   * frees the work item's block for another work item.
   */
  private async removing(held: Held, running: Running, removal: { stamp: string; keep: string[] }): Promise<void> {
    const { id, worktree } = held.item;
    const store = this.storeOf(id);
    const read = async (): Promise<ArchiveRead> => {
      const plan = await readArchive(held.repository.folder, worktree, { store, sizes: false });
      if (plan.removable !== null) throw new Error(plan.removable);
      if (plan.stamp !== removal.stamp) throw new Error(ARCHIVE_CHANGED);
      const listed = new Set(plan.leftOut.map(({ path }) => path));
      const stray = removal.keep.find((path) => !listed.has(path));
      if (stray !== undefined) throw new Error(`${stray} is no ignored folder the archive leaves out.`);
      return plan;
    };
    await read();
    await this.workItems.endSessions(new Set([id]), running, "ended when the work item was archived", "A session did not end in time, so the folder was kept. Try again.");
    // The turn each ended pane ran writes its end snapshot of the folder as the pane left it, before the store keeps the work and the folder goes (`turn-bounds.ts#TurnBounds.written`).
    await this.turns.written(worktree);
    const plan = await read();
    if (store === null) throw new Error(plan.removable ?? ARCHIVE_CHANGED);
    const manifest = await keepInStore(store, plan, removal.keep, { id, repo: held.repository.folder, at: (this.options.now ?? Date.now)() });
    // The path is held for the restore from the moment the store stands.
    this.stores.set(id, manifest);
    try {
      await removeArchived(store, manifest, plan.held);
    } catch (error) {
      // A removal that changed nothing took the store with it, and the work item stays as it was, its block held. One that removed part of the folder left the store, which holds every kept file, so the work item is archived with its folder removed and its block freed, as the next start lists it once it ends the removal.
      if (!existsSync(store)) this.stores.delete(id);
      else if (this.store.setWorkItem(id, { archivedAt: manifest.archivedAt, ports: null })) this.broadcastInbox();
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
        this.send(socket, { type: "restorePlan", requestId: message.requestId, id, ...(await planRestore(store, manifest)) });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation or a delete is under way.
    void plan();
  }

  /** Restores an archived work item at a client's `restoreWorkItem`, putting its folder back where an archive removed it, and answers it. */
  restoreWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "restoreWorkItem" }>): void {
    if (this.stores.has(message.id)) {
      // A restore that puts a folder back takes a folder and a branch, so it waits behind the creations, the archives that remove a folder and the deletes, and two restores of one work item restore it once.
      void this.queueChange(() => this.restoreRemoved(socket, message));
      return;
    }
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

  /**
   * The restore of a work item whose folder an archive removed. It reads the
   * plan and refuses, changing nothing, where the plan is blocked, where the
   * request's stamp is another than the plan's, and where it carries no
   * stamp and the branch moved or is gone, since a window of an earlier
   * build shows the person neither commit. It puts the worktree back from
   * the store, restores the work item with a block of ports, which may be
   * another than the one it held before the archive, or none where no block
   * is free, and runs the setup as a `runSetup` does, with that block and
   * the command the request carries as the one shown. It runs in the queue
   * of changes, as a creation's choice of a block does, so no two choices
   * run at once.
   */
  private async restoreRemoved(socket: WebSocket, message: Extract<ClientMessage, { type: "restoreWorkItem" }>): Promise<void> {
    try {
      const { stamp, cols, rows } = message as { stamp?: unknown; cols?: unknown; rows?: unknown };
      if ((stamp !== undefined && typeof stamp !== "string") || (cols !== undefined && typeof cols !== "number") || (rows !== undefined && typeof rows !== "number")) throw new Error("a restore names the stamp of the plan the person read, and the size of the setup's pane, each where it names one");
      const held = this.heldOf(message.id);
      const { id } = held.item;
      const manifest = this.stores.get(id);
      const store = this.storeOf(id);
      // A restore that ran while this one waited put the folder back already.
      if (manifest === undefined || store === null || held.item.archivedAt === null) return this.send(socket, { type: "done", requestId: message.requestId });
      const plan = await planRestore(store, manifest);
      if (plan.blocked !== null) throw new Error(plan.blocked);
      if (stamp === undefined ? plan.moved !== null : stamp !== plan.stamp) throw new Error(RESTORE_CHANGED);
      await restoreFromStore(store, manifest);
      this.stores.delete(id);
      const ports = await chooseBlock(this.store.workItems().map(({ item }) => item.ports), this.options.ports);
      if (ports === null) console.error(noBlockSaid(id, this.options.ports?.pool));
      this.store.setWorkItem(id, { archivedAt: null, ports });
      this.record.readRecord(held);
      this.record.flushTimes();
      let setup: WorktreeSetup | null = null;
      const begun = await beginSetup(held.repository.folder, held.item.worktree, this.options.now ?? Date.now, shownCommand(message));
      if (begun !== null) setup = this.panes.startSetup(socket, { cols: typeof cols === "number" ? cols : 80, rows: typeof rows === "number" ? rows : 24 }, id, held.item.worktree, begun);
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

/** Whether a request's `removeFolder` names a stamp and a list of folders. */
function isRemoval(value: unknown): value is { stamp: string; keep: string[] } {
  if (typeof value !== "object" || value === null) return false;
  const { stamp, keep } = value as { stamp?: unknown; keep?: unknown };
  return typeof stamp === "string" && Array.isArray(keep) && keep.every((path) => typeof path === "string");
}
