// The accounts, one subject of the daemon: their adds and sign-ins, their
// removal, the default one and their names, the read of their logins, the
// config folders a launch under one is given, and the refresh of their
// usage. The root (`daemon.ts#Daemon`) builds it once, and passes it by name
// the state it reads that other subjects share and the acts of other
// subjects it calls (`AccountsUses`). What it alone reads and writes stands
// here.
import type { WebSocket } from "ws";
import { basename } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { type Account, type AccountRefresh, SYSTEM_DEFAULT_ID, SYSTEM_DEFAULT_NAME, accountFor } from "../shared/protocol-accounts";
import type { Repository } from "../shared/protocol-repository";
import type { HeadlessInfo, PaneKind, PaneKindInfo, SessionInfo } from "../shared/protocol-sessions";
import type { RoleStage } from "../shared/protocol-roles";
import type { Usage } from "../shared/protocol-ledger";
import type { WorkItem } from "../shared/protocol-work-item";
import type { AccountLogins, LoggedUsage, LoginCommand, LoginStatus, RoleAdapter, RoleEvent, RoleRun } from "./adapters/adapter";
import { addAsked, checkNothingRunsUnder, removalAsked, runningUnder } from "./account-requests";
import type { AccountStore, StoredAccount } from "./accounts";
import { accountUnit } from "./budget-hold";
import { refreshEnded } from "./process-ends";
import type { RepositoryStore } from "./repositories";

/** How long a refresh of an account's usage may run, from its start, before the daemon stops it, where the options name no time. */
export const REFRESH_LIMIT_MS = 60_000;

/** What the session of a refresh is given: a prompt that asks for nothing, since only the limit values its stream hands over are read. */
export const REFRESH_PROMPT = "Reply with the single word OK.";

/** The options of the daemon the accounts read, each as `daemon.ts#DaemonOptions` states it. */
export interface AccountsOptions {
  paneKinds: readonly PaneKindInfo[];
  roleAdapter: RoleAdapter;
  now?: () => number;
  refreshLimitMs?: number;
}

/** What the accounts read of a pane: its id, whether it lives, its kind and its work item, the account it runs under and the one it signs in. */
export interface AccountsPane {
  info: Pick<SessionInfo, "id" | "alive" | "kind" | "workItemId" | "accountId" | "signsIn">;
}

/** What the accounts read of a headless session: whether it works or waits for the machine, the account it runs under, its work item and its role. */
export interface AccountsHeadless {
  info: Pick<HeadlessInfo, "state" | "accountId" | "workItemId">;
  role: Pick<RoleStage, "role">;
}

/** The state of the daemon the accounts read that other subjects share, and the acts of other subjects they call, each by name. `Session` is a pane as the root keeps it (`daemon-panes.ts#Session`), which the end of an add hands back to the panes' close of a pane. */
export interface AccountsUses<Session extends AccountsPane> {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The panes, by their ids. */
  sessions: ReadonlyMap<number, Session>;
  /** The headless sessions, by their ids. */
  headless: ReadonlyMap<number, AccountsHeadless>;
  /** The clients connected, each by its socket. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a pane, a session or a work item. */
  broadcastInbox: () => void;
  /** Starts a pane, here a sign-in pane: its kind and size, its folder, no work item, its command, and the account it signs in. */
  startSession: (socket: WebSocket, pane: { kind: PaneKind; cols: number; rows: number }, cwd: string, workItemId: number | null, continueLatest: boolean, own: number | null, commandOf: (id: number) => LoginCommand, signsIn: number) => SessionInfo;
  /** Closes a listed pane: it leaves the lists, its process is ended where it runs, and every client is told. */
  closePane: (session: Session) => void;
}

export class AccountsSubject<Session extends AccountsPane = AccountsPane> {
  // The last refresh of each account's usage since the daemon started, by the account's id, and what stops each one that runs.
  private readonly refreshes = new Map<number, AccountRefresh>();
  private readonly refreshStops = new Map<number, () => Promise<void>>();
  // The client that asked for each add whose sign-in pane runs, by the id its folder takes, which is told how the add ended.
  private readonly adds = new Map<number, WebSocket>();
  private readonly store: RepositoryStore;
  private readonly accounts: AccountStore;
  private readonly sessions: ReadonlyMap<number, Session>;
  private readonly headless: ReadonlyMap<number, AccountsHeadless>;
  private readonly clients: ReadonlyMap<WebSocket, unknown>;
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly startSession: AccountsUses<Session>["startSession"];
  private readonly closePane: (session: Session) => void;

  constructor(private readonly options: AccountsOptions, uses: AccountsUses<Session>) {
    this.store = uses.store;
    this.accounts = uses.accounts;
    this.sessions = uses.sessions;
    this.headless = uses.headless;
    this.clients = uses.clients;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.broadcastInbox = uses.broadcastInbox;
    this.startSession = uses.startSession;
    this.closePane = uses.closePane;
    // A setting stays while the daemon does not keep its account (`settingHeld`), so the account added next takes none of
    // the ids the settings name, and no setting it was never given.
    this.accounts.passOver([...this.store.repositories().map(({ accountId }) => accountId), ...this.store.workItems().map(({ item }) => item.accountId)]);
  }

  /** The account a repository's or a work item's setting gives now, and what a client is sent of it: the one it names, or null where it names none or one the daemon does not keep, as one of an `accounts.json` the daemon could not read. Such a setting stays as it is stored, and gives its account again once the daemon keeps it. */
  settingHeld(accountId: number | null | undefined): number | null {
    return accountId !== null && accountId !== undefined && this.accounts.holds(accountId) ? accountId : null;
  }

  /** The account a session of a work item takes now (`shared/protocol-accounts.ts#accountFor`): `own`, then the work item's setting, then the repository's, whichever first names an account the daemon keeps, and the default where none does. */
  accountFor(own: number | null, workItem: Pick<WorkItem, "accountId">, repository: Pick<Repository, "accountId">): number {
    return accountFor(this.settingHeld(own), { accountId: this.settingHeld(workItem.accountId) }, { accountId: this.settingHeld(repository.accountId) }, this.accounts.defaultId());
  }

  /** Whether the daemon closed (`AccountsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Stops each refresh of usage that runs, at the daemon's close, and gives the stops, which the close waits for. */
  stopRefreshes(): Promise<void>[] {
    const stops: Promise<void>[] = [];
    for (const stop of this.refreshStops.values()) stops.push(stop());
    this.refreshStops.clear();
    return stops;
  }

  /** Takes a client's choice of the default account, its `setDefaultAccount`, and answers it. */
  setDefaultAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "setDefaultAccount" }>): void {
    try {
      const { id } = message as { id: unknown };
      if (typeof id !== "number") throw new Error("The default account is named by its id.");
      const changed = this.accounts.setDefault(id);
      // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (changed) this.broadcastAccounts();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Renames an account at a client's request, its `renameAccount`, and answers it. */
  renameAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "renameAccount" }>): void {
    try {
      const { id, name } = message as { id: unknown; name: unknown };
      if (typeof id !== "number" || typeof name !== "string") throw new Error("An account is renamed by its id and a name.");
      // The store refuses an empty name, System default and an id it keeps no account under, in its own words.
      const changed = this.accounts.rename(id, name);
      // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (changed) this.broadcastAccounts();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Reads an account's login again at a client's request, its `readSignIn`, and answers it. */
  readSignIn(socket: WebSocket, message: Extract<ClientMessage, { type: "readSignIn" }>): void {
    const read = async (): Promise<void> => {
      try {
        const { id } = message as { id: unknown };
        if (typeof id !== "number") throw new Error("An account is named by its id.");
        const changed = await this.readLogin(this.loginsOf(id).account);
        // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
        this.send(socket, { type: "done", requestId: message.requestId });
        if (changed) this.broadcastAccounts();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void read();
  }

  /** The account a request sets, as it named it: nothing where it named none, null for none, or the id of an account the daemon keeps. It throws, with a sentence, for any other value and for an id the daemon keeps no account under. */
  accountSetting(value: unknown): number | null | undefined {
    if (value === undefined || value === null) return value;
    if (typeof value !== "number") throw new Error("An account is named by its id, or null for none.");
    if (!this.accounts.holds(value)) throw new Error("Owlery keeps no such account.");
    return value;
  }

  /**
   * The config folders a launch under an account is given: the account's
   * own, or null for an account with none, as System default has none, or
   * where no account is named; and the folder the agent then reads, which is
   * the account's, or the default login's as the adapter last found it, and
   * null while it has found none.
   */
  foldersOf(accountId: number | null): { accountDir: string | null; configDir: string | null } {
    const accountDir = accountId === null ? null : (this.accounts.account(accountId)?.folder ?? null);
    return { accountDir, configDir: accountDir ?? this.options.roleAdapter.defaultLoginFolder?.() ?? null };
  }

  /**
   * What the agent's own log says a conversation used that ran under the
   * account given, or under the agent's default login where it is null
   * (`RoleAdapter.loggedUsage`). A log names no login, so the usage is marked
   * as `converted` says, and where that is left out as the account's latest
   * turn was billed, and as converted where the account had none. The
   * adapter's look for its agent is waited for where the default login's
   * folder is not known yet, as in a daemon that has just started. Null where
   * the daemon keeps the account no more, whose log then stands in no folder
   * it can name, where no folder is known, and where the log gives nothing.
   */
  async loggedUsage(accountId: number | null, conversation: string, converted?: boolean): Promise<LoggedUsage | null> {
    const { roleAdapter } = this.options;
    const own = accountId !== null && accountId !== SYSTEM_DEFAULT_ID;
    if (own && this.accounts.account(accountId) === undefined) return null;
    if (!own && (roleAdapter.defaultLoginFolder?.() ?? null) === null) await roleAdapter.notice();
    const { configDir } = this.foldersOf(accountId);
    return configDir === null ? null : ((await roleAdapter.loggedUsage?.(configDir, conversation, converted ?? accountUnit(this.accounts.listed(), accountId) !== "usd")) ?? null);
  }

  /** The account of an id and the adapter's part of accounts, for a request that signs the account in or reads its login. It throws, with a sentence, for System default, an id the daemon keeps no account under, and an adapter that signs no account in. */
  private loginsOf(id: number): { account: StoredAccount; logins: AccountLogins } {
    if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} is signed in with the agent in a terminal of your own.`);
    const account = this.accounts.account(id);
    if (account === undefined) throw new Error("Owlery keeps no such account.");
    const { logins } = this.options.roleAdapter;
    if (logins === undefined) throw new Error("This agent signs no account in here.");
    return { account, logins };
  }

  /** Asks the adapter's agent whether a login stands in an account's folder, keeps its word, and answers whether the word is another than the store held. It rejects, with the agent's sentence, where the agent could not say, and with the store's where the account was removed while the agent answered. */
  async readLogin(account: StoredAccount): Promise<boolean> {
    const { logins } = this.loginsOf(account.id);
    const status = await logins.status(account.folder);
    return this.accounts.setLogin(account.id, status);
  }

  /** What runs under an account now, each as a person reads it: a live pane, its sign-in pane among them, a headless session that works or waits for the machine, by its role, and a refresh of its usage, as `account-requests.ts#runningUnder` words it. */
  private runningUnder(id: number): string[] {
    return runningUnder(id, {
      panes: this.sessions.values(),
      headless: this.headless.values(),
      refreshing: this.refreshes.get(id)?.state === "running",
      kinds: this.options.paneKinds,
      titleOf: (workItemId) => (workItemId === null ? "" : (this.store.workItem(workItemId)?.item.title ?? "")),
    });
  }

  /**
   * Adds an account at a request, and no name is typed. A folder the person
   * hands over is checked by the store, then the adapter's agent is asked
   * whether a login stands in it, and the account takes the login's name, or
   * the folder's last name where the agent names none, could not say or
   * signs no account in. With no folder, the daemon makes `accounts/<id>`,
   * gives it the person's names and starts its sign-in pane at once, and the
   * folder is no account until that pane's process ends (`endAdd`). Where the
   * adapter signs no account in, nothing is made, and where the sign-in
   * cannot start, the folder made is removed with its id and nothing is kept.
   */
  async addAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "addAccount" }>): Promise<void> {
    try {
      const adapter = this.options.roleAdapter;
      const asked = addAsked(message, adapter.logins);
      if ("folder" in asked) {
        const { logins } = adapter;
        // The store refuses any folder but one that stands and is no account's yet, in its own words, before the agent is asked of it.
        const path = this.accounts.handedPath(asked.folder);
        const login = logins === undefined ? undefined : await logins.status(path).catch(() => undefined);
        this.accounts.addHanded(login?.name ?? (basename(path) || path), path, adapter.name, login ?? { signedIn: null, loginEndsAt: null });
        // The answer first, so the client that asked knows its request was carried out when the accounts carry the change.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastAccounts();
        return;
      }
      const { cols, rows, logins } = asked;
      const made = this.accounts.beginMade();
      let info: SessionInfo;
      try {
        // The folder is given the person's own names now, where the adapter knows them, and again before each launch under it.
        logins.furnish(made.folder);
        const command = await logins.signIn(made.folder);
        info = this.startSession(socket, { kind: "shell", cols, rows }, command.cwd ?? made.folder, null, false, null, () => command, made.id);
      } catch (error) {
        this.accounts.dropMade(made.id);
        throw error;
      }
      this.adds.set(made.id, socket);
      // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
      this.send(socket, { type: "started", requestId: message.requestId, session: info });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * Decides, on the adapter's agent's word, what a folder the daemon made
   * becomes once its first sign-in ended: the pane's process exited, or the
   * daemon started and found its id under `adding`. Where a login stands the
   * folder is kept as an account named by the login's name, or `Account
   * <n>`, one more than the accounts kept beside System default at that
   * moment, where the agent names none, and its sign-in pane is closed. Where
   * none stands the folder is removed with everything in it and no account
   * is kept, and an ended pane stays listed so what it printed can be read.
   * Where the agent could not say, the folder is kept as `Account <n>` with
   * its sign-in not read, since nothing is removed on a guess. The client
   * that asked for the add is told how it ended, after the accounts that
   * carry the account. A daemon that closed meanwhile decides nothing, and
   * its next start reads the id again.
   */
  async endAdd(id: number, pane?: Session): Promise<void> {
    const { logins, name: adapter } = this.options.roleAdapter;
    const folder = this.accounts.adding().find((noted) => noted.id === id)?.folder;
    if (folder === undefined) return;
    let login: LoginStatus | Error;
    try {
      if (logins === undefined) throw new Error("This agent signs no account in here.");
      login = await logins.status(folder);
    } catch (error) {
      login = error instanceof Error ? error : new Error(String(error));
    }
    if (this.closed) return;
    const asker = this.adds.get(id);
    this.adds.delete(id);
    // Numbered one past the accounts kept beside System default, and not by its id, since an id may be a long number (`state-file.ts#drawnNextId`).
    const fallback = `Account ${String(this.accounts.accounts().length + 1)}`;
    let accountId: number | null = null;
    let says: string | null = null;
    try {
      if (login instanceof Error) {
        const kept = this.accounts.keepMade(id, fallback, adapter, { signedIn: null, loginEndsAt: null });
        accountId = kept.id;
        says = `Claude Code did not say whether the sign-in left a login, so the account is kept as "${kept.name}". Check its sign-in from its row. ${login.message}`;
      } else if (login.signedIn) {
        const kept = this.accounts.keepMade(id, login.name ?? fallback, adapter, login);
        accountId = kept.id;
        if (login.name === null) says = `Claude Code named no email for the login, so the account is kept as "${kept.name}". Rename it from its row.`;
      } else {
        this.accounts.dropMade(id);
        says = "The sign-in ended with no login, so no account was added.";
      }
    } catch (error) {
      console.error(`the add of folder ${String(id)} was not decided: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (accountId !== null) this.broadcastAccounts();
    if (asker !== undefined && this.clients.has(asker)) this.send(asker, { type: "addEnded", id: pane?.info.id ?? id, accountId, says });
    // The pane has nothing more to show once its login stands.
    if (pane !== undefined && !(login instanceof Error) && login.signedIn && this.sessions.get(pane.info.id) === pane) this.closePane(pane);
  }

  /**
   * Removes an account at a request: refused while anything runs under it,
   * then, for a folder the daemon made, the folder is signed out through the
   * adapter's agent and removed, and every setting that named the account is
   * cleared. The repositories whose account that changes have their chain
   * read again, as a change of their setting has. Something that started
   * under the account while its folder was signed out refuses the removal,
   * and the account stays, signed out.
   */
  async removeAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "removeAccount" }>): Promise<void> {
    try {
      const { id, account } = removalAsked((message as { id: unknown }).id, (named) => this.accounts.account(named));
      checkNothingRunsUnder(account.name, this.runningUnder(id));
      if (account.made) {
        const { logins } = this.options.roleAdapter;
        // A folder the daemon made was signed in through the adapter, and is signed out the same way before it goes, so no login of it is left behind.
        if (logins === undefined) throw new Error("This agent signs no account out here, so the account's folder stays.");
        await logins.signOut(account.folder);
        checkNothingRunsUnder(account.name, this.runningUnder(id));
        if (this.accounts.account(id) !== account) throw new Error("Owlery keeps no such account.");
      }
      this.accounts.remove(id);
      const cleared = this.store.repositories().filter((repository) => repository.accountId === id);
      for (const repository of cleared) this.store.setRepository(repository.id, { accountId: null });
      for (const { item } of this.store.workItems()) if (item.accountId === id) this.store.setWorkItem(item.id, { accountId: null });
      // The answer first, so the client that asked knows its request was carried out when the accounts and the lists carry the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      this.broadcastAccounts();
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Starts an account's sign-in pane at a request, in the account's folder and under it, and answers with `started`. */
  async signIn(socket: WebSocket, message: Extract<ClientMessage, { type: "signIn" }>): Promise<void> {
    try {
      const { id, cols, rows } = message as { id: unknown; cols: unknown; rows: unknown };
      if (typeof id !== "number" || typeof cols !== "number" || typeof rows !== "number") throw new Error("A sign-in is asked for an account's id, with the size of its pane.");
      const { account, logins } = this.loginsOf(id);
      if ([...this.sessions.values()].some(({ info }) => info.alive && info.signsIn === id)) throw new Error(`A sign-in of "${account.name}" is open already.`);
      const command = await logins.signIn(account.folder);
      if (this.accounts.account(id) !== account) throw new Error("Owlery keeps no such account.");
      const info = this.startSession(socket, { kind: "shell", cols, rows }, command.cwd ?? account.folder, null, false, null, () => command, id);
      // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
      this.send(socket, { type: "started", requestId: message.requestId, session: info });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** An account's name, System default's among them, or its id where the daemon keeps none under it. */
  accountNamed(id: number): string {
    return id === SYSTEM_DEFAULT_ID ? SYSTEM_DEFAULT_NAME : (this.accounts.account(id)?.name ?? String(id));
  }

  /** Gives the folder of an account the daemon made the person's names it lacks, through the adapter, before a launch under it: nothing for System default, for no account, for a folder handed over and for an adapter that declares no accounts or signs none in. */
  furnish(accountId: number | null): void {
    const account = accountId === null ? undefined : this.accounts.account(accountId);
    if (account?.made && this.options.roleAdapter.features.includes("accounts")) this.options.roleAdapter.logins?.furnish(account.folder);
  }

  /** Sends every client the accounts and the default one, after either changed. */
  broadcastAccounts(): void {
    this.broadcast({ type: "accounts", ...this.accountsMessage() });
  }

  /** Where the agent keeps the conversations of an account's config folder, as the adapter reads it now, or null where it keeps none there and where the account has no folder, as System default before the adapter found one. */
  conversationsOf(accountId: number): string | null {
    const { configDir } = this.foldersOf(accountId);
    return configDir === null ? null : (this.options.roleAdapter.conversationsOf?.(configDir) ?? null);
  }

  /** The accounts as a message carries them: each with its refresh, where it keeps its conversations and when each of its windows would reach its limit (`Account.forecasts`), read now, the default one, whether the adapter refreshes usage, and whether its sessions hand over limit values. */
  accountsMessage(): { accounts: Account[]; defaultAccountId: number; refreshesUsage: boolean; handsLimits: boolean } {
    const { features } = this.options.roleAdapter;
    return { accounts: this.accounts.listed((id) => this.refreshes.get(id) ?? null).map((account) => ({ ...account, conversations: this.conversationsOf(account.id) })), defaultAccountId: this.accounts.defaultId(), refreshesUsage: features.includes("limit-refresh"), handsLimits: features.includes("limits") };
  }

  /**
   * Refreshes an account's usage at a request, the person's press: refused
   * while something runs under the account, which hands over its values
   * itself, and while a refresh of it runs. Otherwise the daemon starts one
   * session through the adapter under the account, as a headless session of
   * it would be launched but with no role and as a refresh, in the empty
   * folder of its run folder, so no repository's file is read. It keeps the
   * limit values the session hands over, and whether its turn reported a
   * cost billed to the account (`Account.keyed`), and ends the session at its result
   * or after `REFRESH_LIMIT_MS`. The refresh is no headless session of a
   * work item, so it is listed with its account and gets no entry in the
   * ledger.
   */
  async refreshUsage(socket: WebSocket, message: Extract<ClientMessage, { type: "refreshUsage" }>): Promise<void> {
    const now = this.options.now ?? Date.now;
    let id: number;
    let cwd: string;
    const adapter = this.options.roleAdapter;
    try {
      const { id: named } = message as { id: unknown };
      if (typeof named !== "number") throw new Error("A refresh of usage names the account.");
      id = named;
      if (!this.accounts.holds(id)) throw new Error("Owlery keeps no such account.");
      if (!adapter.features.includes("limit-refresh")) throw new Error(`The ${adapter.name} adapter does not refresh an account's usage.`);
      // Only an adapter that launches a session under an account's folder reads that account's usage; another reads its default login's.
      if (id !== SYSTEM_DEFAULT_ID && !adapter.features.includes("accounts")) throw new Error(`The ${adapter.name} adapter launches no session under an account's folder, so it refreshes the usage of ${SYSTEM_DEFAULT_NAME} alone.`);
      if (this.refreshes.get(id)?.state === "running") throw new Error(`The usage of "${this.accountNamed(id)}" is being refreshed already.`);
      const running = this.runningUnder(id);
      if (running.length > 0) throw new Error(`The usage of "${this.accountNamed(id)}" is not refreshed while something runs under it, which hands over its values itself: ${running.join("; ")}.`);
      cwd = this.accounts.refreshFolder();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      return;
    }
    const account = this.accounts.account(id);
    const accountDir = account !== undefined && adapter.features.includes("accounts") ? account.folder : undefined;
    this.furnish(id);
    this.refreshes.set(id, { state: "running", startedAt: now() });
    // The answer first, so the client that asked knows its request was carried out when the accounts carry the refresh.
    this.send(socket, { type: "done", requestId: message.requestId });
    this.broadcastAccounts();
    let handed = 0;
    let usage: Usage | null = null;
    let run: RoleRun | undefined;
    let ended = false;
    const stopRun = (): Promise<void> => run?.stop() ?? Promise.resolve();
    const end = (error: string | null): void => {
      if (ended) return;
      ended = true;
      clearTimeout(limit);
      this.refreshStops.delete(id);
      void stopRun();
      if (this.closed) return;
      // No account is removed while its refresh runs (`runningUnder`), so the account still stands.
      this.refreshes.set(id, { state: "ended", at: now(), handed, usage, error });
      this.broadcastAccounts();
    };
    const limit = setTimeout(() => end("The refresh gave no result within a minute and was stopped."), this.options.refreshLimitMs ?? REFRESH_LIMIT_MS);
    this.refreshStops.set(id, () => {
      ended = true;
      clearTimeout(limit);
      return stopRun();
    });
    const onEvent = (event: RoleEvent): void => {
      if (ended) return;
      if (event.type === "limit") {
        handed += 1;
        this.accounts.setLimit(id, event, now());
      } else if (event.type === "permission") run?.answer(event.id, { allow: false, reason: "A refresh of usage holds no tool." });
      else if (event.type === "result") {
        usage = event.usage;
        // The refresh's turn ran under the account as its sessions do, so its cost says how the login is billed; `end` sends the accounts.
        if (usage !== null) this.accounts.setKeyed(id, !usage.converted);
        end(event.isError ? event.text || "The refresh's session ended with an error." : null);
      } else if (event.type === "exit") end(refreshEnded(event));
    };
    try {
      run = await adapter.start({ prompt: REFRESH_PROMPT, cwd, refresh: true, ...(accountDir === undefined ? {} : { accountDir }) }, onEvent);
      // A refresh that ended while the adapter was starting, at its limit or at the daemon's close, stopped no run.
      if (ended) void run.stop();
    } catch (error) {
      end(error instanceof Error ? error.message : String(error));
    }
  }
}
