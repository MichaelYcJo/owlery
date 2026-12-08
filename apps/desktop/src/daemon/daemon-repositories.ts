// The repositories, one subject of the daemon: adding, setting and removing
// one, its groups, its records place, the base a person chose for its new
// work items and the branches the person merges in it, and a repository as
// the lists carry it. The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`RepositoriesUses`). What it alone reads
// and writes stands here.
import type { WebSocket } from "ws";
import { existsSync } from "node:fs";
import { basename, isAbsolute } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { RecordsPlace, Repository } from "../shared/protocol-repository";
import { DESTINATION_LABELS, PERSON_MERGES_DEFAULT, matchesBranch, mergesInto, unreadPattern } from "../shared/protocol-route";
import type { AccountsSubject } from "./daemon-accounts";
import { cutText } from "./daemon-text";
import { type WorkItemsSubject, isIds, isRunning } from "./daemon-work-items";
import { refusedAt } from "./inspection-state";
import { earlierRootOf, migrateRecords, planMigration } from "./records-migration";
import { onOwlChain, planRecords, readRecordsPlace, rootOf, setUpRecords } from "./records-place";
import type { RepositoryStore, StoredRepository } from "./repositories";
import { repositoryOf } from "./worktree-repository";
import { planWorktree, worktreesRoot } from "./worktrees";

/**
 * The patterns of the branches the person merges as a `setRepository` sets
 * them: null, an empty list and a list of blank patterns alike for none,
 * which reads as the repository's default branch alone, and otherwise each
 * pattern without the white space at its ends, the blank ones and a pattern
 * written twice left out. Absent leaves the setting as it is. A list that
 * holds a pattern `unreadPattern` names is refused with a sentence that names
 * each such pattern, which the settings dialog shows, and changes nothing.
 * Anything else is refused.
 */
function personMergesSetting(value: unknown): string[] | null | undefined {
  if (value === undefined || value === null) return value;
  if (!Array.isArray(value) || !value.every((pattern) => typeof pattern === "string")) throw new Error("the branches you merge are a list of patterns, each a text");
  const patterns = [...new Set(value.map((pattern: string) => pattern.trim()).filter((pattern) => pattern !== ""))];
  const unread = patterns.filter(unreadPattern);
  if (unread.length > 0) throw new Error(`Owlery does not read ${unread.join(", ")}: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed.`);
  return patterns.length === 0 ? null : patterns;
}

const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

/** What a removal carries where the person chose to delete the repository's work items from disk: the stamp of each one's loss, by the work item's id, and whether the deletes are forced. */
const isDeletion = (value: unknown): value is { stamps: Record<number, unknown>; force: boolean } => {
  const { stamps, force } = (typeof value === "object" && value !== null ? value : {}) as { stamps?: unknown; force?: unknown };
  return typeof stamps === "object" && stamps !== null && typeof force === "boolean";
};

/** How many characters a text holds as a person counts them: an emoji of several code points is one. */
function characters(text: string): number {
  return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length;
}

/** The options of the daemon the repositories read, each as `daemon.ts#DaemonOptions` states it. */
export interface RepositoriesOptions {
  version?: string;
  worktreesRoot?: string;
  random?: () => number;
  commitLimitMs?: number;
}

/** The state of the daemon the repositories read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface RepositoriesUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** What was last read of each work item's branch, by the work item's id: the head it was read at among it. */
  branches: ReadonlyMap<number, { head: string }>;
  /** The work items an archive is ending the sessions of, by their ids. */
  archiving: ReadonlySet<number>;
  /** The work items a delete is under way for, by their ids. */
  deleting: Set<number>;
  /** The acts of the accounts the repositories call. */
  accountsSubject: Pick<AccountsSubject, "accountSetting">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Asks the daemon to exit where nothing holds it. */
  checkIdle: () => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** The acts of the work items the repositories call. */
  endSessions: WorkItemsSubject["endSessions"];
  dropWorkItems: WorkItemsSubject["dropWorkItems"];
  archivingSays: WorkItemsSubject["archivingSays"];
  runningTold: WorkItemsSubject["runningTold"];
  deleteOne: WorkItemsSubject["deleteOne"];
}

export class RepositoriesSubject {
  /** What each repository's main checkout held of the records place when it was last read, by the repository's id. */
  private readonly records = new Map<number, RecordsPlace>();

  /** Which chain each repository's Claude Code panes would run, as `readRecords` last read it, by the repository's id. */
  private readonly repositoryChains = new Map<number, { owl: boolean }>();
  private readonly store: RepositoriesUses["store"];
  private readonly branches: RepositoriesUses["branches"];
  private readonly archiving: RepositoriesUses["archiving"];
  private readonly deleting: RepositoriesUses["deleting"];
  private readonly accountsSubject: RepositoriesUses["accountsSubject"];
  private readonly send: RepositoriesUses["send"];
  private readonly broadcastInbox: RepositoriesUses["broadcastInbox"];
  private readonly checkIdle: RepositoriesUses["checkIdle"];
  private readonly queueChange: RepositoriesUses["queueChange"];
  private readonly endSessions: RepositoriesUses["endSessions"];
  private readonly dropWorkItems: RepositoriesUses["dropWorkItems"];
  private readonly archivingSays: RepositoriesUses["archivingSays"];
  private readonly runningTold: RepositoriesUses["runningTold"];
  private readonly deleteOne: RepositoriesUses["deleteOne"];

  constructor(private readonly options: RepositoriesOptions, uses: RepositoriesUses) {
    this.store = uses.store;
    this.branches = uses.branches;
    this.archiving = uses.archiving;
    this.deleting = uses.deleting;
    this.accountsSubject = uses.accountsSubject;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.checkIdle = uses.checkIdle;
    this.queueChange = uses.queueChange;
    this.endSessions = uses.endSessions;
    this.dropWorkItems = uses.dropWorkItems;
    this.archivingSays = uses.archivingSays;
    this.runningTold = uses.runningTold;
    this.deleteOne = uses.deleteOne;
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

  /** Sets a repository's name, icon, base, account and the branches the person merges at a client's `setRepository`, and answers it. */
  setRepository(socket: WebSocket, message: Extract<ClientMessage, { type: "setRepository" }>): void {
    try {
      const { name, icon, defaultBase, hidden } = message;
      if ((name !== undefined && !isTextOrNull(name)) || (icon !== undefined && !isTextOrNull(icon)) || (defaultBase !== undefined && !isTextOrNull(defaultBase)) || (hidden !== undefined && typeof hidden !== "boolean")) {
        throw new Error("a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false");
      }
      // An empty name and an empty icon are none: the repository is then named by its folder, and shows no icon.
      const trimmed = (text: string | null | undefined): string | null | undefined => (typeof text === "string" ? text.trim() || null : text);
      const character = trimmed(icon);
      if (typeof character === "string" && characters(character) > 1) throw new Error("An icon is one character.");
      const accountId = this.accountsSubject.accountSetting(message.accountId);
      const personMerges = personMergesSetting(message.personMerges);
      const changed = this.store.setRepository(message.id, { name: trimmed(name), icon: character, defaultBase, hidden, accountId, personMerges });
      if (changed === undefined) throw new Error(`no repository ${String(message.id)}`);
      // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (changed) this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Removes a repository at a client's `removeRepository`, and ends or deletes its work items as it asks, and answers it. */
  removeRepository(socket: WebSocket, message: Extract<ClientMessage, { type: "removeRepository" }>): void {
    // How many of the repository's work items this removal deleted from disk before it ended, as it was asked or at a refusal.
    let deleted = 0;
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
          await this.endSessions(ids, running, "ended when a removal of its repository began", "A session did not end in time, so nothing was removed. Try again.");
          // Nothing on disk is touched: the repository, each worktree's folder, each branch and the store of each archive that removed a work item's folder stay. Such a store keeps its folder's path from every creation, after a start too, whose log names it as one of no work item the daemon lists.
          this.dropWorkItems(ids);
        } else {
          // Every work item that is deleted is one whose loss the person read, so each has its stamp before the first is touched.
          if (!isDeletion(chosen) || items.some((item) => typeof chosen.stamps[item.id] !== "string")) throw new Error("a removal that deletes names the stamp of each work item's loss, and whether it is forced");
          // No delete begins while an archive is ending the sessions of one of them.
          const archived = items.find((item) => this.archiving.has(item.id));
          if (archived) throw new Error(this.archivingSays(archived.id));
          // Every running session is one the person was told of, before the first delete ends any.
          this.runningTold(ids, running);
          for (const id of ids) this.deleting.add(id);
          try {
            // One after another, each as a delete of its own. The first that is refused or fails ends the removal, and the ones before it are gone.
            for (const item of items) {
              await this.deleteOne(item.id, chosen.stamps[item.id] as string, chosen.force, running).catch((error: unknown) => {
                throw new Error(`${item.title}: ${error instanceof Error ? error.message : String(error)}`);
              });
              deleted++;
            }
          } finally {
            for (const id of ids) this.deleting.delete(id);
          }
        }
        // The repository's own folder is not touched here, whatever was chosen.
        this.store.removeRepository(repository.id);
        this.records.delete(repository.id);
        this.repositoryChains.delete(repository.id);
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the removal.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
        this.checkIdle();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
        // The work items deleted before the refusal are gone, and every client's lists say so.
        if (deleted > 0) {
          this.broadcastInbox();
          this.checkIdle();
        }
      }
    };
    void this.queueChange(remove);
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
    void this.queueChange(setUp);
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

  /** A repository as a client is sent it: without its work items, which name it by its id, and with the name a person reads. */
  repositoryOf({ id, folder, name, icon, defaultBase, hidden, groups, accountId, personMerges, hotfixPullRequests, hotfixMerges }: StoredRepository): Repository {
    return { id, folder, name: name ?? basename(folder), customName: name, icon, defaultBase, hidden, groups: groups.map((group) => ({ ...group })), records: this.records.get(id) ?? { root: null, check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: null }, chain: this.repositoryChains.get(id) ?? { owl: false }, accountId, personMerges: personMerges === null ? null : [...personMerges], ...(hotfixPullRequests === undefined ? {} : { hotfixPullRequests: hotfixPullRequests.length }), ...(hotfixMerges === undefined ? {} : { hotfixMerges: hotfixMerges.length }) };
  }

  /** The patterns of the branches the person merges in the repository of a top-level folder: the ones its settings hold, and `PERSON_MERGES_DEFAULT` where the store keeps no such repository or its settings hold none. */
  personMergesOf(folder: string | null): string[] {
    const stored = folder === null ? undefined : this.store.repositories().find((repository) => repository.folder === folder);
    return [...(stored?.personMerges ?? PERSON_MERGES_DEFAULT)];
  }

  /**
   * Refuses a merge of the work item's pull request where `mergesInto`
   * refuses the base it goes into, read against the repository's settings
   * and the clone's default branch, as the form's plan reads them. A
   * creation asks it with the base it names, or undefined for the
   * repository's default base, and with the name it plans, `naming`; the
   * work item's view asks it with the work item's stored base, or null where
   * it stores none, and no `naming`. The sentence names the base and says
   * which part of the rule refused it: a pattern of the branches the person
   * merges, a default branch Owlery cannot tell, or the default branch
   * itself, which the patterns may leave out. It ends, for a creation, on
   * the choice of the pull request or of another base, and for the view on
   * the choice of the pull request alone, since the view does not change the
   * base. Nothing is made or stored.
   */
  async mergeBase(repo: string, asked: string | null | undefined, naming: { title: string; name?: string } | null): Promise<void> {
    const plan = await planWorktree({ folder: repo, title: naming?.title ?? "", name: naming?.name, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, chosenBase: this.chosenBase });
    const base = asked === undefined ? plan.defaultBase : asked;
    const remote = base !== null && plan.remoteBases.includes(base) && !plan.localBases.includes(base);
    const patterns = this.personMergesOf(await repositoryOf(repo));
    const pullRequest = `Choose "${DESTINATION_LABELS["pull-request"]}"`;
    const choose = (or: string): string => (naming === null ? `${pullRequest}.` : `${pullRequest} or ${or}.`);
    if (base === null) throw new Error(naming === null ? `The work item stores no base, so Owlery has no base to merge its pull request into. ${choose("")}` : `The work item would start from no branch, so Owlery has no base to merge its pull request into. ${choose("a base")}`);
    if (mergesInto(base, remote, patterns, plan.defaultBranch)) return;
    const name = remote ? base.slice(base.indexOf("/") + 1) : base;
    if (patterns.some((pattern) => matchesBranch(name, pattern, plan.defaultBranch))) throw new Error(`${base} matches the branches you merge (${patterns.join(", ")}) in the repository's settings, so Owlery does not merge into it. ${choose("another base")}`);
    if (plan.defaultBranch === null) throw new Error(`Owlery cannot tell the repository's default branch, which it never merges into, so it merges into no base. ${pullRequest}.`);
    throw new Error(`${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. ${choose("another base")}`);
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
