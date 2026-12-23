import { lstatSync, mkdirSync, readdirSync, realpathSync, rmSync, statSync } from "node:fs";
import { isAbsolute, join, resolve, sep } from "node:path";
import { type Account, type AccountLimit, type AccountRefresh, SYSTEM_DEFAULT_ID, SYSTEM_DEFAULT_NAME } from "../shared/protocol-accounts";
import { forecastsOf } from "./usage-forecast";
import { type HistoryValue, inHistory, withValue } from "./usage-history";
import { type AsideWords, type Refused, type SetAside, StateFile, type Taken, asideSays, drawnNextId, idAbove } from "./state-file";
import { type Names, UnknownFields } from "./unknown-fields";

const FILE = "accounts.json";

/** The folder of the run folder that holds the folders the daemon makes for accounts, each named by its account's id, and the empty folder a refresh of usage runs in. */
export const MADE_FOLDERS = "accounts";

/** The folder of `MADE_FOLDERS` a refresh of usage runs in. No account's id is this name. */
const REFRESH_FOLDER = "refresh";

/** An account as the store keeps it: the name a person gave it, the adapter whose agent it is a login of, its config folder, whether Owlery made that folder, and the agent's last word on its login. */
export interface StoredAccount {
  id: number;
  name: string;
  adapter: string;
  folder: string;
  made: boolean;
  /** Whether a login stood in the folder at the agent's last word on it, and null where it has said nothing yet. */
  signedIn: boolean | null;
  /** The daemon's clock at which that login is expected to end, and null where the agent named no end or has said nothing yet. */
  loginEndsAt: number | null;
  /** The last limit value its sessions handed over, one for each window (`Account.limits`). */
  limits: AccountLimit[];
  /** The values of each window that arrived since the window's last reset and hold a share and a reset time (`usage-history.ts#withValue`), which the forecasts are read from (`Account.forecasts`). */
  history: HistoryValue[];
  /** Whether the latest turn under it reported a cost billed to its login, and null where none reported a usage (`Account.keyed`). */
  keyed: boolean | null;
}

/** What `accounts.json` holds: the id the next account takes, the default account's id, the accounts, each with its last limit values and the values of each window since its last reset, the ids of the folders the store made whose first sign-in has not ended, and System default's limit values, its values since each window's reset and its word on a billed cost, since System default is no entry of the accounts. */
interface Stored {
  nextId: number;
  defaultId: number;
  accounts: StoredAccount[];
  /** Each id's folder is `accounts/<id>` of the run folder, and no id of it is an account's. */
  adding: number[];
  systemLimits: AccountLimit[];
  systemHistory: HistoryValue[];
  systemKeyed: boolean | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is an id the next id can stand above: a whole number above System default's, with a whole number after it that a number still holds exactly. */
const isPassed = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > SYSTEM_DEFAULT_ID && Number.isSafeInteger((value as number) + 1);

function isStoredAccount(value: unknown): value is StoredAccount {
  return isRecord(value) && Number.isInteger(value.id) && (value.id as number) > SYSTEM_DEFAULT_ID && typeof value.name === "string" && typeof value.adapter === "string" && typeof value.folder === "string" && typeof value.made === "boolean";
}

const LIMIT_STATES: readonly unknown[] = ["ok", "near", "reached", null];
const numberOrNull = (value: unknown): boolean => value === null || (typeof value === "number" && Number.isFinite(value));

function isLimit(value: unknown): value is AccountLimit {
  return isRecord(value) && LIMIT_STATES.includes(value.status) && numberOrNull(value.used) && numberOrNull(value.resetsAt) && (value.window === null || typeof value.window === "string") && typeof value.at === "number" && Number.isFinite(value.at);
}

/** The limit values a file holds, each in its form, and none for a file of a build before them. */
function limitsOf(value: unknown): AccountLimit[] {
  return Array.isArray(value) ? value.filter(isLimit).map(({ status, used, resetsAt, window, at }) => ({ status, used, resetsAt, window, at })) : [];
}

/** The values of a history a file holds, each a limit value with a share and a reset time, and none for a file of a build before them, for a field that is no list, and for an entry of another form. */
const historyOf = (value: unknown): HistoryValue[] => limitsOf(value).filter(inHistory);

/** A word on a billed cost a file holds, and null for a file of a build before it and for a value that is no boolean. */
const keyedOf = (value: unknown): boolean | null => (typeof value === "boolean" ? value : null);

/** A file the store reads: what came after the first build of the accounts may be absent, and is read entry by entry. */
type StoredFile = Omit<Stored, "systemLimits" | "systemHistory" | "adding" | "systemKeyed"> & { systemLimits?: unknown; systemHistory?: unknown; adding?: unknown; systemKeyed?: unknown };

function isStored(value: unknown): value is StoredFile {
  return isRecord(value) && Number.isInteger(value.nextId) && Number.isInteger(value.defaultId) && Array.isArray(value.accounts) && value.accounts.every(isStoredAccount);
}

/** The store's reading of its file: the file whole, or the file as unread where one of its accounts, its next id or its default does not read. Nothing is taken of an unread one, its next id among it, since a part that does not read may name an id above it. */
function storedRead(json: unknown): Taken<StoredFile> {
  return isStored(json) ? { taken: json, unread: false } : { taken: null, unread: true };
}

/** The fields this build knows beside the accounts, and of an account (`unknown-fields.ts#UnknownFields`). */
const FILE_FIELDS: Names<Stored> = { nextId: true, defaultId: true, accounts: true, adding: true, systemLimits: true, systemHistory: true, systemKeyed: true };
const ACCOUNT_FIELDS: Names<StoredAccount> = { id: true, name: true, adapter: true, folder: true, made: true, signedIn: true, loginEndsAt: true, limits: true, history: true, keyed: true };

/** What the store says of an `accounts.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its list of accounts", did: "started with System default alone", lost: "no change to the accounts" };

/** The text of an unread `accounts.json`: the file's own, and what becomes of the settings that name one of its accounts, which `daemon-accounts.ts#AccountsSubject.settingHeld` reads as none while the store does not keep it. */
function unreadSays(refused: Refused): string {
  return `${asideSays(WORDS, refused)} A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again.`;
}

/** Whether anything stands at a path, a link that leads nowhere among it. */
function stands(path: string): boolean {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}

/** The folder a path names once its links are followed, with each name spelt as the disk spells it, so a volume that ignores letter case answers one path for every spelling of a folder; or the path itself where nothing stands there to follow. */
function realOf(folder: string): string {
  try {
    return realpathSync.native(folder);
  } catch {
    return folder;
  }
}

/**
 * The daemon's accounts: the logins of the person's agent, each kept as the
 * agent's config folder, and which of them is the default. It is the daemon's
 * state, not the person's repository's: it lives in `accounts.json` in the run
 * directory, readable by the user alone, is written whole at each change and
 * is read at start. "System default", `SYSTEM_DEFAULT_ID`, is no entry of the
 * file: it is always an account, has no folder and is the default until
 * another is named. The next id stands above each id the file holds, each
 * whole number that names something in `accounts/` of the run directory at the
 * store's start, and each id `passOver` is told of, as far as `isPassed` takes
 * them, so an account added takes the id of none of them. A default that names
 * no account the file holds is read as System default. A file that is no
 * store, or holds an account that does not read, is kept aside at the store's
 * start or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`), the store starts with System default alone, and
 * `setAside()` answers what became of it. The ids that file gave are not
 * known, so the next id is then drawn (`state-file.ts#drawnNextId`) and
 * written to a new file at once, and it is drawn at a start that finds no
 * `accounts.json` beside one kept aside before too. An account the file calls
 * made is read as one handed over where its folder is not the one the store
 * makes for its id, `accounts/<id>` of the run directory, so a removal deletes
 * no folder the store did not make. A folder the store makes before its first
 * sign-in ends is no account: its id is noted under `adding` until the folder
 * is kept as an account or removed, and the file is read as noting only an id
 * that is a whole number above System default's and no account's, so an edited
 * file never has the store remove a folder but `accounts/<id>`, nor an
 * account's. An added account whose name another account holds takes a number
 * in brackets. The store reads no file inside a folder and writes none there:
 * it makes an empty folder for an account added with none, and removes that
 * folder with its account. A field that this build does not know, of a file the
 * store reads, beside the file's own or in an account, is in none of the store's objects,
 * and each write puts it back, an account's for as long as the store keeps the
 * account (`unknown-fields.ts#UnknownFields`); one inside a limit value or a
 * value of a history is dropped. Given no run directory, the store is kept in
 * memory alone and makes no folder.
 */
export class AccountStore {
  private readonly file: StateFile;
  // The fields of the file read at the start that this build does not know, for each write to put back.
  private readonly unknown = new UnknownFields();
  private stored: Stored = { nextId: SYSTEM_DEFAULT_ID + 1, defaultId: SYSTEM_DEFAULT_ID, accounts: [], adding: [], systemLimits: [], systemHistory: [], systemKeyed: null };
  // What is told of each change the store writes (`onWrite`), in the order given.
  private readonly told: (() => void)[] = [];

  constructor(private readonly runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, FILE);
    const read = this.file.start(storedRead, unreadSays, now);
    // The ids such a file gave are not known, and a person may put it back, so none is given again.
    const drawn = read === null && this.file.keptStands();
    if (read !== null) this.take(read);
    else if (drawn) this.stored.nextId = drawnNextId();
    this.passOver(this.folderIds());
    // Written at once, so the next start goes on from the drawn id, wherever the person takes the kept file meanwhile.
    this.file.renew(() => this.unknown.text(this.stored), drawn);
  }

  /** Holds what a file the store read whole holds. */
  private take(value: StoredFile): void {
    // A file of a build before sign-in holds no word on a login, and reads as one the agent has said nothing of.
    // A file of a build before usage holds no limit value, and reads as one no session handed any over to.
    // A file of a build before the word on a billed cost holds none, and reads as one no turn reported a usage to.
    // A file of a build before the history holds none, and reads as one whose windows have no value since their reset.
    // A folder is read as made only where it is the one `makeFolder` makes for its id, so an edited file never has a removal sign out
    // and delete a folder Owlery did not make. A run folder moved elsewhere reads its made folders as handed over, which are never removed.
    const accounts = value.accounts.map(({ id, name, adapter, folder, made, signedIn, loginEndsAt, limits, history, keyed }) => ({ id, name, adapter, folder, made: made && folder === this.madeAt(id), signedIn: typeof signedIn === "boolean" ? signedIn : null, loginEndsAt: typeof loginEndsAt === "number" && Number.isFinite(loginEndsAt) ? loginEndsAt : null, limits: limitsOf(limits), history: historyOf(history), keyed: keyedOf(keyed) }));
    // A file of a build before this list notes no folder. An entry that is no whole number above System default's names a folder
    // the store never made for a sign-in, as "../x" and "refresh" do, and an account's id names that account's folder: the store removes neither.
    const noted = Array.isArray(value.adding) ? value.adding.filter((id): id is number => Number.isInteger(id) && (id as number) > SYSTEM_DEFAULT_ID && !accounts.some((account) => account.id === id)) : [];
    const adding = [...new Set(noted)];
    const highest = [...accounts.map((account) => account.id), ...adding].reduce((most, id) => Math.max(most, id), SYSTEM_DEFAULT_ID);
    this.stored = {
      nextId: Math.max(value.nextId, highest + 1),
      defaultId: accounts.some((account) => account.id === value.defaultId) ? value.defaultId : SYSTEM_DEFAULT_ID,
      accounts,
      adding,
      systemLimits: limitsOf(value.systemLimits),
      systemHistory: historyOf(value.systemHistory),
      systemKeyed: keyedOf(value.systemKeyed),
    };
    this.unknown.keepBeside(value, FILE_FIELDS);
    accounts.forEach((account, at) => this.unknown.keepEntry(account, value.accounts[at]!, ACCOUNT_FIELDS));
  }

  /** The whole numbers that name something in the folder of the run folder that holds the made folders, such as the ids of accounts, of first sign-ins, and of folders an `accounts.json` named that the store no longer reads. None where the folder does not stand or is not listed. */
  private folderIds(): number[] {
    if (this.runDir === undefined) return [];
    try {
      return readdirSync(join(this.runDir, MADE_FOLDERS)).filter((name) => /^\d+$/.test(name)).map(Number);
    } catch {
      return [];
    }
  }

  /** Raises the next id above each of the ids given that `isPassed` takes (`state-file.ts#idAbove`), so no account added later takes one of them. The daemon tells it at its start the ids that the settings of its repositories and work items name (`daemon-accounts.ts#AccountsSubject`) and those its pane records name (`daemon-resume.ts#ResumeSubject`). It is told of no id that `ledger.jsonl` or a chain's stage names. It writes nothing: the next write of the file carries the next id, and each start is told again the ids that are named then. */
  passOver(ids: Iterable<unknown>): void {
    for (const id of ids) if (isPassed(id) && id >= this.stored.nextId) this.stored.nextId = idAbove(id);
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** Every account but System default, in the order they were added. */
  accounts(): readonly StoredAccount[] {
    return this.stored.accounts;
  }

  /** The account of an id, and nothing for System default and for an id the store keeps no account under. */
  account(id: number): StoredAccount | undefined {
    return this.stored.accounts.find((account) => account.id === id);
  }

  /** Whether the id is an account's: System default's, or one the store keeps. */
  holds(id: number): boolean {
    return id === SYSTEM_DEFAULT_ID || this.account(id) !== undefined;
  }

  defaultId(): number {
    return this.stored.defaultId;
  }

  /** Each folder the store made whose first sign-in has not ended, by its id, in the order they were made. None of them is an account. */
  adding(): readonly { id: number; folder: string }[] {
    return this.stored.adding.map((id) => ({ id, folder: this.madeAt(id) }));
  }

  /** The accounts as a client is sent them: System default first, then the others in the order they were added, each with the refresh `refreshOf` gives of its id, which the store does not keep, and the forecasts read now from the values it keeps since each window's reset (`usage-forecast.ts#forecastsOf`). */
  listed(refreshOf: (id: number) => AccountRefresh | null = () => null): Account[] {
    const limits = (kept: readonly AccountLimit[]): AccountLimit[] => kept.map((limit) => ({ ...limit }));
    return [
      { id: SYSTEM_DEFAULT_ID, name: SYSTEM_DEFAULT_NAME, made: false, folder: null, signedIn: null, loginEndsAt: null, limits: limits(this.stored.systemLimits), refresh: refreshOf(SYSTEM_DEFAULT_ID), keyed: this.stored.systemKeyed, forecasts: forecastsOf(this.stored.systemLimits, this.stored.systemHistory) },
      ...this.stored.accounts.map(({ id, name, made, folder, signedIn, loginEndsAt, limits: kept, history, keyed }) => ({ id, name, made, folder, signedIn, loginEndsAt, limits: limits(kept), refresh: refreshOf(id), keyed, forecasts: forecastsOf(kept, history) })),
    ];
  }

  /**
   * Keeps whether a turn under the account `id`, System default among them,
   * reported a cost billed to its login (`Account.keyed`), in place of the
   * word of the turn before it, and answers whether the word is another than
   * the store held. It keeps nothing, and answers false, for an id the store
   * keeps no account under, as one removed while its session ran. The limit
   * values stay as they are.
   */
  setKeyed(id: number, keyed: boolean): boolean {
    if (id === SYSTEM_DEFAULT_ID) {
      if (this.stored.systemKeyed === keyed) return false;
      this.stored.systemKeyed = keyed;
    } else {
      const account = this.account(id);
      if (account === undefined || account.keyed === keyed) return false;
      account.keyed = keyed;
    }
    this.write();
    return true;
  }

  /**
   * Keeps a limit value a session of the account `id`, System default among
   * them, handed over at the daemon's clock `at`, in place of the last one
   * of its window, or after the others where its window had none, and adds
   * it to the values of its window since the window's last reset, as
   * `usage-history.ts#withValue` decides. It answers whether it kept it,
   * which it does not for an id the store keeps no account under, as one
   * removed while its session ran.
   */
  setLimit(id: number, limit: Omit<AccountLimit, "at">, at: number): boolean {
    const account = id === SYSTEM_DEFAULT_ID ? undefined : this.account(id);
    const kept = id === SYSTEM_DEFAULT_ID ? this.stored.systemLimits : account?.limits;
    if (kept === undefined) return false;
    const { status, used, resetsAt, window } = limit;
    const value: AccountLimit = { status, used, resetsAt, window, at };
    const index = kept.findIndex((was) => was.window === window);
    if (index === -1) kept.push(value);
    else kept[index] = value;
    if (account === undefined) this.stored.systemHistory = withValue(this.stored.systemHistory, value);
    else account.history = withValue(account.history, value);
    this.write();
    return true;
  }

  /** The empty folder of the run folder a refresh of usage runs in, made readable by the user alone where it does not stand. It throws, with a sentence a person reads, where the store keeps no run folder. */
  refreshFolder(): string {
    if (this.runDir === undefined) throw new Error("This daemon keeps no run folder to run a refresh in.");
    const folder = join(this.runDir, MADE_FOLDERS, REFRESH_FOLDER);
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    return folder;
  }

  /**
   * The path an account handed over by `folder` is kept under: the folder as
   * its path names it, without a slash at its end. It throws, with a sentence
   * a person reads, for a path that is not absolute, a path where no folder
   * stands, a folder that is already an account's, and the folder the store
   * makes its accounts' folders in or a folder inside it, a folder whose first
   * sign-in runs among them. Each is refused however the path spells it,
   * through a link or, on a volume that ignores letter case, in other
   * capitals. Nothing is read or written inside the folder.
   */
  handedPath(folder: string): string {
    if (!isAbsolute(folder)) throw new Error(`The folder of an account is an absolute path, and "${folder}" is not one.`);
    const path = resolve(folder);
    let isFolder: boolean;
    try {
      isFolder = statSync(path).isDirectory();
    } catch {
      isFolder = false;
    }
    if (!isFolder) throw new Error(`No folder stands at ${folder}.`);
    const real = realOf(path);
    const holder = this.stored.accounts.find((account) => realOf(account.folder) === real);
    if (holder) throw new Error(`The folder ${folder} is already the account "${holder.name}".`);
    // The store removes what stands in its folder of made folders, where an add's sign-in ends with no login and where a made account is removed, so no folder there is handed over.
    if (this.runDir !== undefined) {
      const made = realOf(join(this.runDir, MADE_FOLDERS));
      if (real === made || real.startsWith(`${made}${sep}`)) throw new Error(`The folder ${folder} is the folder Owlery makes its accounts' folders in, or stands inside it, so it is not handed over.`);
    }
    return path;
  }

  /**
   * Adds an account the person hands over by its config folder, under the
   * next id, the name the daemon gives it and the agent's word on its login,
   * none where the agent said nothing, and answers with it. It throws, with
   * a sentence a person reads and nothing added, for any folder `handedPath`
   * refuses. The name is kept without the white space at its ends, with a
   * number where another account holds it (`unheld`), and the folder as
   * `handedPath` answers it. Nothing is made, read or written inside the
   * folder.
   */
  addHanded(name: string, folder: string, adapter: string, login: { signedIn: boolean | null; loginEndsAt: number | null } = { signedIn: null, loginEndsAt: null }): StoredAccount {
    const path = this.handedPath(folder);
    const account: StoredAccount = { id: this.stored.nextId++, name: this.unheld(name.trim()), adapter, folder: path, made: false, signedIn: login.signedIn, loginEndsAt: login.loginEndsAt, limits: [], history: [], keyed: null };
    this.stored.accounts.push(account);
    this.write();
    return account;
  }

  /**
   * Makes the config folder of an account whose first sign-in has not ended,
   * the folder `makeFolder` makes, notes its id under `adding`, and answers
   * with the id and the folder. Neither is an account's until `keepMade`
   * keeps the folder as one. It throws, with a sentence a person reads and
   * nothing made, where the store keeps no run folder to make the folder in,
   * and where it could not move an `accounts.json` it could not read.
   */
  beginMade(): { id: number; folder: string } {
    const made = this.makeFolder();
    this.stored.adding.push(made.id);
    this.write();
    return made;
  }

  /**
   * Keeps a folder noted under `adding` as an account Owlery made, under its
   * id, the name it is given, kept as `addHanded` keeps one, the adapter
   * whose agent signed it in and the agent's word on its login, and answers
   * with it. The id leaves `adding` in the write that adds the account. It
   * throws, with a sentence and nothing kept, for an id `adding` does not
   * note, an account's among them.
   */
  keepMade(id: number, name: string, adapter: string, login: { signedIn: boolean | null; loginEndsAt: number | null }): StoredAccount {
    this.noted(id);
    const account: StoredAccount = { id, name: this.unheld(name.trim()), adapter, folder: this.madeAt(id), made: true, signedIn: login.signedIn, loginEndsAt: login.loginEndsAt, limits: [], history: [], keyed: null };
    this.stored.adding = this.stored.adding.filter((kept) => kept !== id);
    this.stored.accounts.push(account);
    this.write();
    return account;
  }

  /**
   * Removes a folder noted under `adding` with everything in it, a link in
   * it removed as a link and what it leads to left as it is, and its id
   * with it, and adds no account. It removes `accounts/<id>` of the run
   * folder and nothing else. It throws, with a sentence and nothing removed,
   * for an id `adding` does not note, an account's among them, and where the
   * folder could not be removed.
   */
  dropMade(id: number): void {
    this.noted(id);
    rmSync(this.madeAt(id), { recursive: true, force: true });
    this.stored.adding = this.stored.adding.filter((kept) => kept !== id);
    this.write();
  }

  /** Keeps the agent's last word on an account's login, and answers whether it is another than the store held. It throws for an id the store keeps no account under. */
  setLogin(id: number, { signedIn, loginEndsAt }: { signedIn: boolean; loginEndsAt: number | null }): boolean {
    const account = this.account(id);
    if (account === undefined) throw new Error("Owlery keeps no such account.");
    if (account.signedIn === signedIn && account.loginEndsAt === loginEndsAt) return false;
    account.signedIn = signedIn;
    account.loginEndsAt = loginEndsAt;
    this.write();
    return true;
  }

  /**
   * Removes an account, and answers whether the default was that account,
   * which then is System default again. A folder the store made is removed
   * with everything in it, a link in it removed as a link and what it leads
   * to left as it is. A folder handed over is left as it is. It throws, with
   * a sentence a person reads and nothing removed, for System default and an
   * id the store keeps no account under, and where the made folder could not
   * be removed.
   */
  remove(id: number): boolean {
    if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} is never removed.`);
    const account = this.account(id);
    if (account === undefined) throw new Error("Owlery keeps no such account.");
    if (account.made) rmSync(account.folder, { recursive: true, force: true });
    this.stored.accounts = this.stored.accounts.filter((kept) => kept.id !== id);
    const wasDefault = this.stored.defaultId === id;
    if (wasDefault) this.stored.defaultId = SYSTEM_DEFAULT_ID;
    this.write();
    return wasDefault;
  }

  /** Names the default account, and answers whether it is another than it was. It throws for an id the store keeps no account under, and names nothing. */
  setDefault(id: number): boolean {
    if (!this.holds(id)) throw new Error("Owlery keeps no such account.");
    if (id === this.stored.defaultId) return false;
    this.stored.defaultId = id;
    this.write();
    return true;
  }

  /** Gives an account another name, kept without the white space at its ends, and answers whether it is another than it was. It throws, with a sentence a person reads and nothing renamed, for System default, which keeps its name, for an id the store keeps no account under, and for an empty name. */
  rename(id: number, name: string): boolean {
    if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} keeps its name.`);
    const account = this.account(id);
    if (account === undefined) throw new Error("Owlery keeps no such account.");
    const named = name.trim();
    if (named === "") throw new Error("An account needs a name.");
    if (named === account.name) return false;
    account.name = named;
    this.write();
    return true;
  }

  /**
   * Makes the folder the store makes for an account under the next id,
   * `accounts/<id>` of the run folder, readable by the user alone, as is the
   * folder that holds it, and empty, and passes the next id over it. An id
   * whose folder stands already, as one a lost `accounts.json` left, is
   * passed over, so no account takes a folder it did not make. It writes
   * nothing to `accounts.json`, and throws, with a sentence a person reads
   * and nothing made, where the store keeps no run folder, and where it could
   * not move an `accounts.json` it could not read, since no file would name
   * the folder once the daemon stops.
   */
  private makeFolder(): { id: number; folder: string } {
    if (this.runDir === undefined) throw new Error("This daemon keeps no run folder to make an account's folder in.");
    const aside = this.file.setAside();
    if (aside !== null && aside.keptAs === null) throw new Error(`Owlery makes no folder for an account now: it could not read its list of accounts at ${aside.refused}, nor move it aside, so no file would name the folder once the daemon stops. An account whose folder you hand over is kept until then.`);
    const holder = join(this.runDir, MADE_FOLDERS);
    mkdirSync(holder, { recursive: true, mode: 0o700 });
    let id = this.stored.nextId;
    while (stands(join(holder, String(id)))) id += 1;
    const folder = join(holder, String(id));
    mkdirSync(folder, { mode: 0o700 });
    this.stored.nextId = id + 1;
    return { id, folder };
  }

  /** The folder the store makes for an id, `accounts/<id>` of the run folder. It throws where the store keeps no run folder, which then notes no id. */
  private madeAt(id: number): string {
    if (this.runDir === undefined) throw new Error("This daemon keeps no run folder to make an account's folder in.");
    return join(this.runDir, MADE_FOLDERS, String(id));
  }

  /** Throws, with a sentence, for an id `adding` does not note. */
  private noted(id: number): void {
    if (!this.stored.adding.includes(id)) throw new Error(`No folder ${String(id)} waits on its first sign-in.`);
  }

  /** The name, or where an account, System default among them, holds it already, the name with the first number from 2 in brackets that no account's name holds. */
  private unheld(name: string): string {
    const held = new Set([SYSTEM_DEFAULT_NAME, ...this.stored.accounts.map((account) => account.name)]);
    if (!held.has(name)) return name;
    let number = 2;
    while (held.has(`${name} (${String(number)})`)) number += 1;
    return `${name} (${String(number)})`;
  }

  /** Tells `listener` of each change the store writes, after the change and whether or not a run folder keeps it: a limit value, the word on a billed cost, the default account, an account added, renamed or removed, and a folder that waits on its first sign-in. */
  onWrite(listener: () => void): void {
    this.told.push(listener);
  }

  private write(): void {
    for (const tell of this.told) tell();
    this.file.write(this.unknown.text(this.stored));
  }
}
