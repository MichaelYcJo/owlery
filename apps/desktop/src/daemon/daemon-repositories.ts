// The repositories, one subject of the daemon: adding, setting and removing
// one, its groups, its records place, the base a person chose for its new
// work items and the branches the person merges in it, and a repository as
// the lists carry it. The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`RepositoriesUses`). What it alone reads
// and writes stands here. The settings a `setRepository` takes are decided in
// `repository-settings.ts`, and whether Owlery merges into a base in
// `merge-into-base.ts`; this subject calls each where it checks.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { basename, isAbsolute } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { RecordsPlace, Repository } from "../shared/protocol-repository";
import { PERSON_MERGES_DEFAULT } from "../shared/protocol-route";
import { type AnsweredMeanwhile, answeredSays } from "./answered-meanwhile";
import type { QueueChange } from "./change-queue";
import type { AccountsSubject } from "./daemon-accounts";
import type { DraftsSubject } from "./daemon-drafts";
import type { FailingCasesSubject } from "./daemon-failing-cases";
import type { ReleaseCloseSubject } from "./daemon-release-close";
import type { ReleaseProposalSubject } from "./daemon-release-proposal";
import type { ReleaseNumberSubject } from "./daemon-release-number";
import { cutText } from "./daemon-text";
import { type WorkItemsSubject, isIds, isRunning } from "./daemon-work-items";
import { refusedAt } from "./inspection-state";
import { mergeIntoBase } from "./merge-into-base";
import { earlierRootOf, migrateRecords, planMigration } from "./records-migration";
import { type ReadyKeeper, keepReadySetting } from "./ready-worktree";
import type { ReleaseRemovals } from "./release-removal";
import { onOwlChain, planRecords, readRecordsPlace, rootOf, setUpRecords } from "./records-place";
import type { RepositoryStore, StoredRepository } from "./repositories";
import { repositorySettings, savedSays } from "./repository-settings";
import { repositoryOf } from "./worktree-repository";
import { idleMergesSaid } from "./idle-merges";
import { idleLines, idleSays } from "./idle-patterns";
import { changedPersonSetup, personSetupOf, textOrNone } from "./person-setup";
import { refuseMovedApproval } from "./worktree-setup";
import { planWorktree, worktreesRoot } from "./worktrees";
import type { WorkItemWrites } from "./work-item-writes";

/** What a removal carries where the person chose to delete the repository's work items from disk: the stamp of each one's loss, by the work item's id, and whether the deletes are forced. */
const isDeletion = (value: unknown): value is { stamps: Record<number, unknown>; force: boolean } => {
  const { stamps, force } = (typeof value === "object" && value !== null ? value : {}) as { stamps?: unknown; force?: unknown };
  return typeof stamps === "object" && stamps !== null && typeof force === "boolean";
};

/** The options of the daemon the repositories read, each as `daemon.ts#DaemonOptions` states it. */
export interface RepositoriesOptions {
  version?: string;
  worktreesRoot?: string;
  random?: () => number;
  commitLimitMs?: number;
}

/** The state of the daemon the repositories read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface RepositoriesUses {
  /** What the person was answered of a work item meanwhile (`answered-meanwhile.ts`). */
  answered: Pick<AnsweredMeanwhile, "since">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "leaves" | "pushOf">;
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** What was last read of each work item's branch, by the work item's id: the head it was read at among it. */
  branches: ReadonlyMap<number, { head: string }>;
  /** The work items an archive is ending the sessions of, by their ids. */
  archiving: ReadonlySet<number>;
  /** The work items a delete is under way for, by their ids. */
  deleting: Set<number>;
  /** The work items of a repository whose removal keeps them on disk and is under way, by their ids. */
  removing: Set<number>;
  /** The drafts and the failed tags the repositories carry, and the reads they ask of the subject. */
  drafts: Pick<DraftsSubject, "shown" | "added" | "dropped">;
  /** The cases that fail on this machine the repositories carry, and the reads they ask of the subject. */
  failingCases: Pick<FailingCasesSubject, "shown" | "added" | "dropped">;
  /** The proposal of a release, whose ask for a repository its removal ends. */
  releaseProposal: Pick<ReleaseProposalSubject, "dropped">;
  /** The number a release takes at its close, whose judgment for a repository its removal stops (`daemon-release-number.ts#ReleaseNumberSubject.dropped`, #1673's N12). */
  releaseNumber: Pick<ReleaseNumberSubject, "dropped">;
  /** The releases' close, which stops the settler's session of a removed repository's releases and says what the removal leaves of each (`daemon-release-close.ts#ReleaseCloseSubject.dropped`, #2194). */
  releaseClose: Pick<ReleaseCloseSubject, "dropped">;
  /** The writes on GitHub that a removal excludes, for a release and for a work item's pull request, from its press to its end (`release-removal.ts#ReleaseRemovals.removal`). */
  releaseRemovals: Pick<ReleaseRemovals, "removal">;
  /** The acts of the accounts the repositories call. */
  accountsSubject: Pick<AccountsSubject, "accountSetting" | "settingHeld">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Asks the daemon to exit where nothing holds it. */
  checkIdle: () => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** The acts of the work items the repositories call. */
  endSessions: WorkItemsSubject["endSessions"];
  dropWorkItems: WorkItemsSubject["dropWorkItems"];
  archivingSays: WorkItemsSubject["archivingSays"];
  runningTold: WorkItemsSubject["runningTold"];
  deleteAsked: WorkItemsSubject["deleteAsked"];
  deleteOne: WorkItemsSubject["deleteOne"];
  /** The keeper of ready worktrees: a repository's ready worktree as a client is sent it, the switch a `setRepository` turns, its refresh after an approval of the setup command, and the turn-off at a removal. */
  ready: Pick<ReadyKeeper, "shown" | "setKeeping" | "turnOff" | "refresh" | "followPerson">;
}

export class RepositoriesSubject {
  /** What each repository's main checkout held of the records place when it was last read, by the repository's id. */
  private readonly records = new Map<number, RecordsPlace>();

  /** Which chain each repository's Claude Code panes would run, as `readRecords` last read it, by the repository's id. */
  private readonly repositoryChains = new Map<number, { owl: boolean }>();
  private readonly store: RepositoriesUses["store"];
  private readonly branches: RepositoriesUses["branches"];
  private readonly answered: RepositoriesUses["answered"];
  private readonly archiving: RepositoriesUses["archiving"];
  private readonly deleting: RepositoriesUses["deleting"];
  private readonly removing: RepositoriesUses["removing"];
  private readonly accountsSubject: RepositoriesUses["accountsSubject"];
  private readonly drafts: RepositoriesUses["drafts"];
  private readonly failingCases: RepositoriesUses["failingCases"];
  private readonly releaseProposal: RepositoriesUses["releaseProposal"];
  private readonly releaseNumber: RepositoriesUses["releaseNumber"];
  private readonly releaseClose: RepositoriesUses["releaseClose"];
  private readonly releaseRemovals: RepositoriesUses["releaseRemovals"];
  private readonly writes: RepositoriesUses["writes"];
  private readonly send: RepositoriesUses["send"];
  private readonly broadcastInbox: RepositoriesUses["broadcastInbox"];
  private readonly checkIdle: RepositoriesUses["checkIdle"];
  private readonly queueChange: RepositoriesUses["queueChange"];
  private readonly endSessions: RepositoriesUses["endSessions"];
  private readonly dropWorkItems: RepositoriesUses["dropWorkItems"];
  private readonly archivingSays: RepositoriesUses["archivingSays"];
  private readonly runningTold: RepositoriesUses["runningTold"];
  private readonly deleteAsked: RepositoriesUses["deleteAsked"];
  private readonly deleteOne: RepositoriesUses["deleteOne"];
  private readonly ready: RepositoriesUses["ready"];

  constructor(private readonly options: RepositoriesOptions, uses: RepositoriesUses) {
    this.store = uses.store;
    this.branches = uses.branches;
    this.answered = uses.answered;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.removing = uses.removing;
    this.accountsSubject = uses.accountsSubject;
    this.drafts = uses.drafts;
    this.failingCases = uses.failingCases;
    this.releaseProposal = uses.releaseProposal;
    this.releaseNumber = uses.releaseNumber;
    this.releaseClose = uses.releaseClose;
    this.releaseRemovals = uses.releaseRemovals;
    this.writes = uses.writes;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.checkIdle = uses.checkIdle;
    this.queueChange = uses.queueChange;
    this.endSessions = uses.endSessions;
    this.dropWorkItems = uses.dropWorkItems;
    this.archivingSays = uses.archivingSays;
    this.runningTold = uses.runningTold;
    this.deleteAsked = uses.deleteAsked;
    this.deleteOne = uses.deleteOne;
    this.ready = uses.ready;
  }

  /** Adds the repository a folder is inside at a client's `addRepository`, and answers it. */
  addRepository(socket: WebSocket, message: Extract<ClientMessage, { type: "addRepository" }>): void {
    const add = async (): Promise<void> => {
      try {
        // A folder that is not absolute, the empty one among them, would have git answer for the folder the daemon itself runs in.
        if (typeof message.folder !== "string" || !isAbsolute(message.folder)) throw new Error("a repository is added by a folder inside it");
        const { repository, changed } = this.store.addRepository(await repositoryOf(message.folder));
        // Read at the addition, so the inbox that lists the repository says what it holds of the records place.
        const read = this.readRecords(repository);
        // A repository added while a client is connected is read for its drafts at once, and for the runs at its tags after them, and the inbox that carries them follows.
        this.drafts.added(repository);
        // And for its kept records of the suite's failed runs.
        this.failingCases.added(repository);
        // The answer first, so the client that asked knows its request was carried out when the inbox lists the repository.
        this.send(socket, { type: "done", requestId: message.requestId });
        if (changed || read) this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // The store holds a folder once however many adds of it arrive together, so an add does not wait behind the creations.
    void add();
  }

  /** Sets a repository's name, icon, base, account, the branches the person merges, whether Owlery settles its releases, the setup command the person approves, the setup of their own and whether it keeps a worktree ready at a client's `setRepository`, and answers it. An approval of a command `.worktreesetup` does not hold now is refused first, then a switch the setup does not allow, as the message leaves that setup, and a refusal of either sets nothing of the message. No other message sets the person's own setup. A message that sets patterns, of the files the person has copied or of the branches the person merges, is carried out first, and its answer then says which of them do nothing now, or why that could not be read: of the files' lines `idle-patterns.ts#idleSays`, and of the branches `idle-merges.ts#idleMergesSaid`. It says nothing of either where the repository holds others by then. */
  setRepository(socket: WebSocket, message: Extract<ClientMessage, { type: "setRepository" }>): void {
    const set = async (): Promise<void> => {
      try {
        // The account is read where the settings ask for it, after the icon's check, so a refused icon reads no account.
        const settings = repositorySettings(message, { accountSetting: (value) => this.accountsSubject.accountSetting(value) });
        const approving = this.store.repository(message.id);
        if (typeof settings.setupApproved === "string" && approving !== undefined) await refuseMovedApproval(approving.folder, settings.setupApproved);
        const keepReady = keepReadySetting((message as { keepReady?: unknown }).keepReady);
        const repository = this.store.repository(message.id);
        if (!repository) throw new Error(`no repository ${String(message.id)}`);
        let changed: boolean | undefined;
        let ownBefore = personSetupOf(repository.setupOwn);
        const write = (): void => {
          ownBefore = personSetupOf(repository.setupOwn);
          changed = this.store.setRepository(message.id, settings);
          if (changed === undefined) throw new Error(`no repository ${String(message.id)}`);
        };
        if (keepReady === undefined) write();
        else await this.ready.setKeeping(repository.folder, keepReady, { own: changedPersonSetup(ownBefore, settings.setupOwn), set: write });
        // The keeper holds the command a new worktree runs once the person's is another. An approval given lets it make the ready worktree, one taken back ends its setup and removes it, and patterns of the person's that changed have it made again.
        if (personSetupOf(repository.setupOwn).command !== ownBefore.command) this.ready.followPerson(repository.folder);
        else if (settings.setupApproved !== undefined || settings.setupOwn !== undefined) void this.ready.refresh(repository.folder);
        const done: Extract<ServerMessage, { type: "done" }> = { type: "done", requestId: message.requestId };
        const patterns = textOrNone(settings.setupOwn?.patterns);
        const merges = settings.personMerges ?? null;
        if (patterns !== null || merges !== null) {
          // The lists go before the reading, which asks git and walks the folders the files' patterns name, so settings opened again meanwhile hold what this Save set.
          if (changed) this.broadcastInbox();
          const [idleMerges, idle] = await Promise.all([merges === null ? undefined : idleMergesSaid(repository.folder, merges), patterns === null ? undefined : idleLines(repository.folder, patterns)]);
          // A later message may have set other patterns during the reading, and a word of this one's would then be of patterns the repository no longer holds.
          const now = this.store.repository(message.id);
          const said = savedSays([
            JSON.stringify(now?.personMerges) === JSON.stringify(merges) ? idleMerges : undefined,
            idle !== undefined && personSetupOf(now?.setupOwn).patterns === patterns ? idleSays(idle) : undefined,
          ]);
          this.send(socket, said === undefined ? done : { ...done, said });
          return;
        }
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
        this.send(socket, done);
        if (changed) this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void set();
  }

  /** Removes a repository at a client's `removeRepository`, and ends or deletes its work items as it asks, and answers it. While it holds them nothing starts in them (`work-item-start.ts#whyNothingStarts`) and the lists offer no resume of their ended panes (`conversation-start.ts#resumeOffer`), so one that held them and was then refused sends the lists after its refusal. From the press to its end no write of a release's opening, take-on of issues, settle or close starts for the repository, and no merge, opening or push for the opening of a work item's pull request. One pressed while a release's merge or tag, or such a merge or opening, is under way is refused at once, before any session ends (`release-removal.ts`, #2194, `work-item-writes.ts`, #2218). One of a work item the person archived or restored since the press is refused at it. Its answer names each release that has not closed, with what is left of it and what the person does, and the branch of each push that had begun for a pull request still to open. */
  removeRepository(socket: WebSocket, message: Extract<ClientMessage, { type: "removeRepository" }>): void {
    const meanwhile = this.answered.since();
    // Why the removal leaves a work item: the person archived or restored it since the press (`answered-meanwhile.ts`).
    const leaves = (id: number): string | null => {
      const was = meanwhile(id);
      return was === null ? null : answeredSays(was, "the removal of its repository", "it was kept, and so was the repository");
    };
    // How many of the repository's work items this removal deleted from disk before it ended, as it was asked or at a refusal.
    let deleted = 0;
    // Whether this removal held the repository's work items, as being deleted or as being removed.
    let begun = false;
    let ends: () => void;
    try {
      ends = this.releaseRemovals.removal(message.id);
    } catch (error) {
      return this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
    // What the answer says of each work item whose push for a pull request had begun at the press (`work-item-writes.ts`).
    const pushed = this.writes.leaves(message.id);
    // Those pushes by their work items' ids, whose landing alone refuses no delete of theirs (`daemon-work-items.ts#WorkItemsSubject.lossToRemove`).
    const pushes = new Map(this.store.repository(message.id)?.workItems.map(({ id }) => [id, this.writes.pushOf(id)]));
    // The answer, with what git left of each branch's removal where it did not end well, and what is left of each release.
    const done: Extract<ServerMessage, { type: "done" }> = { type: "done", requestId: message.requestId };
    const remove = async (): Promise<void> => {
      try {
        const { workItems, running, delete: chosen } = message as { workItems: unknown; running: unknown; delete?: unknown };
        if (!isIds(workItems) || !isRunning(running)) throw new Error("a removal names the repository's work items and its running sessions");
        const repository = this.store.repository(message.id);
        if (!repository) throw new Error(`no repository ${String(message.id)}`);
        const items = [...repository.workItems];
        const ids = new Set(items.map((item) => item.id));
        // Every work item that leaves the lists is one the person read by name.
        if ([...ids].some((id) => !workItems.includes(id))) throw new Error("A work item was added since you looked. Read it again.");
        if (chosen === undefined) {
          const left = (): void => {
            for (const { id, title } of items) {
              const why = leaves(id);
              if (why !== null) throw new Error(`${title}: ${why}`);
            }
          };
          left();
          // Held before the first session ends, so nothing starts in one of them while the removal waits for the others to end.
          for (const id of ids) this.removing.add(id);
          begun = true;
          try {
            await this.endSessions(ids, running, "ended when a removal of its repository began", "A session did not end in time, so nothing was removed. Try again.");
            left();
          } finally {
            for (const id of ids) this.removing.delete(id);
          }
          // Nothing on disk is touched: the repository, each worktree's folder, each branch, the store of each archive that removed a work item's folder, and the copies of what was written in a merge that was taken back stay. Such a store keeps its folder's path from every creation, after a start too, whose log names it as one of no work item the daemon lists.
          this.dropWorkItems(ids);
        } else {
          // Every work item that is deleted is one whose loss the person read, so each has its stamp before the first is touched.
          if (!isDeletion(chosen) || items.some((item) => typeof chosen.stamps[item.id] !== "string")) throw new Error("a removal that deletes names the stamp of each work item's loss, and whether it is forced");
          // No delete begins while an archive is ending the sessions of one of them.
          const archived = items.find((item) => this.archiving.has(item.id));
          if (archived) throw new Error(this.archivingSays(archived.id));
          // Every running session is one the person was told of, before the first delete ends any.
          this.runningTold(ids, running);
          const asked = async (id: number): Promise<void> => {
            await this.deleteAsked(id, chosen.stamps[id] as string, chosen.force, pushes.get(id) ?? null);
            const why = leaves(id);
            if (why !== null) throw new Error(why);
          };
          // Each work item is held once its worktree's turn has come and its loss allows the delete, up to the first that is refused: that one and the ones after it are not held here, so the removal stops no chain of theirs. The ones before it are deleted, and nothing starts in one of them while another's delete is under way.
          const holds: number[] = [];
          for (const { id } of items) {
            if (!(await asked(id).then(() => true, () => false))) break;
            holds.push(id);
          }
          // A session can have started in one of them during those waits.
          this.runningTold(new Set(holds), running);
          for (const id of holds) this.deleting.add(id);
          begun = true;
          const said: string[] = [];
          try {
            // One after another, each as a delete of its own. The first that is refused or fails ends the removal, and the ones before it are gone.
            for (const item of items) {
              const one = async (): Promise<string | null> => {
                await asked(item.id);
                this.deleting.add(item.id);
                return this.deleteOne(item.id, chosen.stamps[item.id] as string, chosen.force, running, pushes.get(item.id) ?? null);
              };
              const left = await one().catch((error: unknown) => {
                throw new Error([...said, `${item.title}: ${error instanceof Error ? error.message : String(error)}`].join(" "));
              });
              if (left !== null) said.push(`${item.title}: ${left}`);
              deleted++;
            }
          } finally {
            for (const id of ids) this.deleting.delete(id);
          }
          if (said.length > 0) done.said = said.join(" ");
        }
        // The repository's own folder is not touched here, whatever was chosen.
        this.store.removeRepository(repository.id);
        this.records.delete(repository.id);
        this.repositoryChains.delete(repository.id);
        this.drafts.dropped(repository.id);
        this.failingCases.dropped(repository.id);
        // A proposal asked for the repository stops its session, and its ask is answered.
        this.releaseProposal.dropped(repository.id);
        // A judgment of a release's number for the repository stops its session, and keeps nothing.
        this.releaseNumber.dropped(repository.id);
        // A settler's session of the repository's releases stops too, and the answer says what becomes of each release.
        const left = this.releaseClose.dropped(repository.id);
        if (left.length + pushed.length > 0) done.said = [...(done.said === undefined ? [] : [done.said]), ...pushed, ...left].join(" ");
        // A repository the daemon no longer keeps keeps no worktree ready.
        this.ready.turnOff(repository.folder);
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the removal.
        this.send(socket, done);
        this.broadcastInbox();
        this.checkIdle();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        // Every client's lists say which work items were deleted before the refusal, and offer the resume of the others' ended panes again.
        if (begun) this.broadcastInbox();
        if (deleted > 0) this.checkIdle();
      }
    };
    void this.queueChange({ repository: message.id }, remove).finally(ends);
  }

  /** Answers a client's `planRecords` with the plan of a repository's records place, or of the move of its records. */
  planRecords(socket: WebSocket, message: Extract<ClientMessage, { type: "planRecords" }>): void {
    const plan = async (): Promise<void> => {
      try {
        const repository = this.store.repository(message.id);
        if (!repository) throw new Error(`no repository ${String(message.id)}`);
        if (typeof message.broadGate !== "string") throw new Error("a plan of the records place names the broad gate command, which may be empty");
        // A main checkout whose records stand in the earlier form is offered their move, and no setup beside them.
        if (this.migrates(repository.folder)) {
          const moving = await planMigration(repository.folder, this.version());
          const { from, moves, removes, writes, branch, subject, blocked, stamp } = moving;
          this.send(socket, { type: "recordsPlan", requestId: message.requestId, id: repository.id, plan: { branch, subject, files: writes, blocked, proposedBroadGate: null, move: null, migration: from === null ? null : { from, moves, removes }, unread: [], stamp } });
          return;
        }
        const made = await planRecords(repository.folder, message.broadGate, this.version());
        this.send(socket, { type: "recordsPlan", requestId: message.requestId, id: repository.id, plan: { ...made, unread: made.move ? await this.unreadRecords(repository.id) : [] } });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan writes nothing, so it is answered while a creation or a delete is under way.
    void plan();
  }

  /** Sets up a repository's records place, or moves its records, at a client's `setUpRecords`, and answers it. */
  setUpRecords(socket: WebSocket, message: Extract<ClientMessage, { type: "setUpRecords" }>): void {
    const setUp = async (): Promise<void> => {
      try {
        const repository = this.store.repository(message.id);
        if (!repository) throw new Error(`no repository ${String(message.id)}`);
        const { broadGate, stamp } = message as { broadGate: unknown; stamp: unknown };
        if (typeof broadGate !== "string" || typeof stamp !== "string") throw new Error("a setup of the records place names the broad gate command and the stamp of the plan the person read");
        if (this.migrates(repository.folder)) await migrateRecords(repository.folder, this.version(), stamp, this.options.commitLimitMs);
        else await setUpRecords(repository.folder, broadGate, this.version(), stamp, this.options.commitLimitMs);
        const read = this.readRecords(repository);
        // The answer first, so the client that asked knows its request was carried out when the inbox carries what the repository holds now.
        this.send(socket, { type: "done", requestId: message.requestId });
        if (read) this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A setup commits in the main checkout, so it waits behind the creations, the renames of a branch and the deletes.
    void this.queueChange({ repository: message.id }, setUp);
  }

  /** Adds a group to a repository at a client's `addGroup`, and answers it. */
  addGroup(socket: WebSocket, message: Extract<ClientMessage, { type: "addGroup" }>): void {
    try {
      if (typeof message.name !== "string") throw new Error("a group is added to a repository under a name");
      const name = message.name.trim();
      if (name === "") throw new Error("Give the group a name.");
      if (this.store.addGroup(message.repoId, name) === undefined) throw new Error(`no repository ${String(message.repoId)}`);
      // The answer first, so the client that asked knows its request was carried out when the inbox lists the group.
      this.send(socket, { type: "done", requestId: message.requestId });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** The base a person chose for the new work items of the repository a folder names, or null where the daemon keeps no such repository or the person chose none. */
  readonly chosenBase = (repo: string): string | null => this.store.repositories().find((repository) => repository.folder === repo)?.defaultBase ?? null;

  /** A repository as a client is sent it: without its work items, which name it by its id, with the name a person reads, and with its account where the daemon keeps it (`daemon-accounts.ts#AccountsSubject.settingHeld`). */
  repositoryOf({ id, folder, name, icon, defaultBase, hidden, groups, accountId, personMerges, hotfixPullRequests, hotfixMerges, settlesReleases, setupApproved, setupOwn }: StoredRepository): Repository {
    return { id, folder, name: name ?? basename(folder), customName: name, icon, defaultBase, hidden, groups: groups.map((group) => ({ ...group })), records: this.records.get(id) ?? { root: null, check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: null }, chain: this.repositoryChains.get(id) ?? { owl: false }, accountId: this.accountsSubject.settingHeld(accountId), personMerges: personMerges === null ? null : [...personMerges], settlesReleases: settlesReleases === true, ...(hotfixPullRequests === undefined ? {} : { hotfixPullRequests: hotfixPullRequests.length }), ...(hotfixMerges === undefined ? {} : { hotfixMerges: hotfixMerges.length }), ...this.drafts.shown(id), ...this.failingCases.shown(id), readyWorktree: this.ready.shown(folder), setupApproved: setupApproved ?? null, setupOwn: personSetupOf(setupOwn) };
  }

  /** The patterns of the branches the person merges in the repository of a top-level folder: the ones its settings hold, and `PERSON_MERGES_DEFAULT` where the store keeps no such repository or its settings hold none. */
  personMergesOf(folder: string | null): string[] {
    const stored = folder === null ? undefined : this.store.repositories().find((repository) => repository.folder === folder);
    return [...(stored?.personMerges ?? PERSON_MERGES_DEFAULT)];
  }

  /**
   * Refuses a merge of the work item's pull request where Owlery does not
   * merge into the base it goes into (`merge-into-base.ts#mergeIntoBase`),
   * read against the repository's settings and the clone's default branch,
   * as the form's plan reads them. A creation asks it with the base it
   * names, or undefined for the repository's default base, and with the
   * name it plans, `naming`; the work item's view asks it with the work
   * item's stored base, or null where it stores none, and no `naming`. It
   * reads the plan, then the repository's main checkout, then the patterns
   * the store holds for it, and decides last. Nothing is made or stored.
   */
  async mergeBase(repo: string, asked: string | null | undefined, naming: { title: string; name?: string } | null): Promise<void> {
    const plan = await planWorktree({ folder: repo, title: naming?.title ?? "", name: naming?.name, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase });
    const patterns = this.personMergesOf(await repositoryOf(repo));
    mergeIntoBase(asked, plan, patterns, naming !== null);
  }

  /**
   * Reads what a repository's main checkout holds of the records place, from
   * its working tree, with the root in the earlier form where it holds one
   * and no records root (`records-migration.ts#earlierRootOf`), the list of
   * accepted inspectors its `config.json` holds, and whether the checkout is
   * on the owl chain. The older check is read against the
   * daemon's own version. It answers whether any of it is another than was
   * last read.
   */
  readRecords(repository: StoredRepository): boolean {
    const { id, folder } = repository;
    const place = readRecordsPlace(folder, this.options.version);
    const read = { ...place, earlier: place.root === null ? earlierRootOf(folder) : null };
    const known = this.records.get(id) ?? { root: null, check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: null };
    this.records.set(id, read);
    const chain = { owl: onOwlChain(folder) };
    const chained = this.repositoryChains.get(id) ?? { owl: false };
    this.repositoryChains.set(id, chain);
    return read.root !== known.root || read.check !== known.check || read.broadGate !== known.broadGate || read.olderCheck !== known.olderCheck || read.earlier !== (known.earlier ?? null) || JSON.stringify(read.inspectors) !== JSON.stringify(known.inspectors ?? null) || chain.owl !== chained.owl;
  }

  /**
   * The work items of the repository whose records the daemon's readers
   * refuse, for the plan that moves its check: each one that is not
   * archived and has a branch, read at the head of its branch the daemon
   * last read (`inspection-state.ts#refusedAt`), with the reader's sentence cut at
   * `daemon-text.ts#STATE_TEXT_CHARS`. A work item whose head the daemon holds no reading
   * of is named with the sentence that its records were not read yet. One
   * whose worktree's folder is gone, and one whose reading throws anything
   * other than a refusal, is named with the sentence that says why its
   * records could not be read, and the log says the second. A work item
   * whose worktree stands and holds no directory for its branch is read as
   * one with no records, though the branch's head may hold one.
   */
  private async unreadRecords(repositoryId: number): Promise<{ id: number; title: string; why: string }[]> {
    const items = this.store.workItems().flatMap(({ repository, item }) => (repository.id === repositoryId && item.archivedAt === null && item.branch !== null ? [item] : []));
    const read = await Promise.all(
      items.map(async (item) => {
        const head = this.branches.get(item.id)?.head;
        if (head === undefined) return { id: item.id, title: item.title, why: "Owlery has not read this work item's branch yet, so its records were not read, and whether the moved check refuses them is not known." };
        // A person can remove a worktree's folder by hand (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). The branch's head still holds its records, and `refusedAt` would find no directory there and answer as for a work item with none. `existsSync` follows a link, so a link to a folder that stands is read as before.
        if (!existsSync(item.worktree)) return { id: item.id, title: item.title, why: cutText(`Owlery could not read these records, so whether the moved check refuses them is not known: the folder of work item ${String(item.id)} is gone: ${item.worktree}`) };
        try {
          const why = await refusedAt(item, head);
          return why === null ? null : { id: item.id, title: item.title, why: cutText(why) };
        } catch (error) {
          const said = error instanceof Error ? error.message : String(error);
          console.error(`the records of work item ${String(item.id)} were not read for the move of the check: ${said}`);
          // Named, not dropped: the dialog's sentence that the readers refuse no work item's records holds only where each one was read.
          return { id: item.id, title: item.title, why: cutText(`Owlery could not read these records, so whether the moved check refuses them is not known: ${said}`) };
        }
      }),
    );
    return read.filter((entry) => entry !== null);
  }

  /** The version the workflow of a setup fetches the check at. A daemon given none refuses the plan and the setup. */
  private version(): string {
    if (this.options.version === undefined) throw new Error("This build of Owlery names no version, so it cannot write the workflow of the pull request check.");
    return this.options.version;
  }

  /** Whether a plan of the records place in a main checkout is the move of its records: it holds a root in the earlier form and no records root, read from its working tree. */
  private migrates(folder: string): boolean {
    return rootOf(folder) === null && earlierRootOf(folder) !== null;
  }
}
