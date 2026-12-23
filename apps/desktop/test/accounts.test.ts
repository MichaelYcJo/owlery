// layer: logic
// The accounts a person keeps (`src/daemon/accounts.ts#AccountStore`), and
// the account a new session takes (`src/shared/protocol-accounts.ts#accountFor`).
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountStore } from "../src/daemon/accounts";
import { accountFor, SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { cleanups, contents, folder, handedFolder, SYSTEM_DEFAULT } from "./accounts-cases";

afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the account a new session takes", () => {
  const A = 1;
  const B = 2;
  const C = 3;
  const D = 4;

  it("takes the session's own first, then its work item's, then its repository's, then the default", () => {
    expect(accountFor(C, { accountId: B }, { accountId: A }, D)).toBe(C);
    expect(accountFor(null, { accountId: B }, { accountId: A }, D)).toBe(B);
    expect(accountFor(null, { accountId: null }, { accountId: A }, D)).toBe(A);
    expect(accountFor(null, { accountId: null }, { accountId: null }, D)).toBe(D);
  });

  it("takes System default where it is set nearer, though another stands further out: its id is no absence of a setting", () => {
    expect(accountFor(SYSTEM_DEFAULT_ID, { accountId: B }, { accountId: A }, D)).toBe(SYSTEM_DEFAULT_ID);
    expect(accountFor(null, { accountId: SYSTEM_DEFAULT_ID }, { accountId: A }, D)).toBe(SYSTEM_DEFAULT_ID);
    expect(accountFor(null, { accountId: null }, { accountId: SYSTEM_DEFAULT_ID }, D)).toBe(SYSTEM_DEFAULT_ID);
  });

  it("reads a work item and a repository of a daemon of an earlier build, which send no setting, as nothing set", () => {
    expect(accountFor(null, {}, {}, D)).toBe(D);
    expect(accountFor(null, {}, { accountId: A }, D)).toBe(A);
  });
});

describe("AccountStore", () => {
  it("adds an account the person hands over by its folder, under the next id, and lists System default first, then the accounts in the order they were added", () => {
    const store = new AccountStore(folder());
    const work = handedFolder("Work");
    const home = handedFolder("Home");
    expect(store.addHanded(" Work ", work, "claude")).toEqual({ id: 1, name: "Work", adapter: "claude", folder: work, made: false, signedIn: null, loginEndsAt: null, limits: [], history: [], keyed: null });
    expect(store.addHanded("Home", `${home}/`, "claude")).toEqual({ id: 2, name: "Home", adapter: "claude", folder: home, made: false, signedIn: null, loginEndsAt: null, limits: [], history: [], keyed: null });
    expect(store.listed()).toEqual([SYSTEM_DEFAULT, { id: 1, name: "Work", made: false, folder: work, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null, forecasts: [] }, { id: 2, name: "Home", made: false, folder: home, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null, forecasts: [] }]);
    expect(store.account(2)?.folder).toBe(home);
    expect(store.account(SYSTEM_DEFAULT_ID)).toBeUndefined();
    expect(store.account(3)).toBeUndefined();
    expect([0, 1, 2, 3].map((id) => store.holds(id))).toEqual([true, true, true, false]);
    // The login the daemon read of the folder before the add is kept with it.
    expect(store.addHanded("Signed", handedFolder(), "claude", { signedIn: true, loginEndsAt: 1_800_000_000_000 })).toMatchObject({ id: 3, signedIn: true, loginEndsAt: 1_800_000_000_000 });
  });

  it("makes nothing in a folder handed over and changes nothing of it", () => {
    const store = new AccountStore(folder());
    const handed = handedFolder();
    mkdirSync(join(handed, "projects"));
    writeFileSync(join(handed, "projects", "a.jsonl"), "{}\n");
    const before = contents(handed);
    store.addHanded("Work", handed, "claude");
    expect(contents(handed)).toEqual(before);
  });

  it("refuses with a sentence a path that is not absolute, a path where no folder stands, a file, a folder that is already an account's by another spelling, and the store's own folder of made folders or a folder inside it, a folder whose first sign-in runs among them, where another spelling is a link or, on a volume that ignores letter case, other capitals, before an add and at it, and adds nothing at any of them", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const handed = handedFolder();
    store.addHanded("Work", handed, "claude");
    const alias = join(folder(), "alias");
    symlinkSync(handed, alias);
    const file = join(handed, "settings.json");
    // The folder of an add whose sign-in runs, which the store removes where that sign-in ends with no login, and a folder inside it.
    const adding = store.beginMade().folder;
    const inside = join(adding, "inside");
    mkdirSync(inside);
    const made = join(runDir, "accounts");
    for (const [path, refusal] of [
      ["accounts/work", 'The folder of an account is an absolute path, and "accounts/work" is not one.'],
      [join(handed, "missing"), `No folder stands at ${join(handed, "missing")}.`],
      [file, `No folder stands at ${file}.`],
      [handed, `The folder ${handed} is already the account "Work".`],
      [alias, `The folder ${alias} is already the account "Work".`],
      [made, `The folder ${made} is the folder Owlery makes its accounts' folders in, or stands inside it, so it is not handed over.`],
      [adding, `The folder ${adding} is the folder Owlery makes its accounts' folders in, or stands inside it, so it is not handed over.`],
      [inside, `The folder ${inside} is the folder Owlery makes its accounts' folders in, or stands inside it, so it is not handed over.`],
    ] as const) {
      expect(() => store.handedPath(path)).toThrow(refusal);
      expect(() => store.addHanded("Again", path, "claude")).toThrow(refusal);
    }
    // On a volume that compares names without their letter case, as macOS's does by default, a path spelt with other capitals names the same folder and is refused as that folder is.
    const otherCase = join(runDir, "ACCOUNTS", basename(adding));
    if (existsSync(otherCase)) {
      const work = join(dirname(handed), "HANDED");
      for (const [path, refusal] of [
        [work, `The folder ${work} is already the account "Work".`],
        [otherCase, `The folder ${otherCase} is the folder Owlery makes its accounts' folders in, or stands inside it, so it is not handed over.`],
      ] as const) {
        expect(() => store.handedPath(path)).toThrow(refusal);
        expect(() => store.addHanded("Again", path, "claude")).toThrow(refusal);
      }
    }
    // A folder that may be handed over is answered as the store keeps its path.
    const other = handedFolder();
    expect(store.handedPath(`${other}/`)).toBe(other);
    expect(store.listed().map((account) => account.id)).toEqual([0, 1]);
  });

  it("names System default the default until another is chosen, refuses an id it keeps no account under, and says whether the default is another than it was", () => {
    const store = new AccountStore(folder());
    expect(store.defaultId()).toBe(SYSTEM_DEFAULT_ID);
    store.addHanded("Work", handedFolder(), "claude");
    expect(store.setDefault(1)).toBe(true);
    expect(store.setDefault(1)).toBe(false);
    expect(store.defaultId()).toBe(1);
    expect(() => store.setDefault(7)).toThrow("Owlery keeps no such account.");
    expect(store.defaultId()).toBe(1);
    expect(store.setDefault(SYSTEM_DEFAULT_ID)).toBe(true);
    expect(store.defaultId()).toBe(SYSTEM_DEFAULT_ID);
  });

  it("renames an account, keeps the name without the white space at its ends and writes it, says whether it changed, and refuses with a sentence an empty name, System default and an id it keeps no account under, renaming nothing", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const handed = handedFolder();
    store.addHanded("Work", handed, "claude");
    expect(store.rename(1, "  Office  ")).toBe(true);
    expect(store.rename(1, "Office")).toBe(false);
    expect(store.listed()[1]).toEqual({ id: 1, name: "Office", made: false, folder: handed, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null, forecasts: [] });
    expect(new AccountStore(runDir).account(1)?.name).toBe("Office");
    expect(() => store.rename(1, " ")).toThrow("An account needs a name.");
    expect(() => store.rename(SYSTEM_DEFAULT_ID, "Mine")).toThrow("System default keeps its name.");
    expect(() => store.rename(7, "Other")).toThrow("Owlery keeps no such account.");
    expect(store.listed().map((account) => account.name)).toEqual(["System default", "Office"]);
  });

  it("keeps the accounts and the default in accounts.json of the run folder, readable by the user alone, which a second store reads", () => {
    const runDir = folder();
    const handed = handedFolder();
    const store = new AccountStore(runDir);
    store.addHanded("Work", handed, "claude");
    store.setDefault(1);
    expect(statSync(join(runDir, "accounts.json")).mode & 0o777).toBe(0o600);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toEqual({ nextId: 2, defaultId: 1, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: handed, made: false, signedIn: null, loginEndsAt: null, limits: [], history: [], keyed: null }], adding: [], systemLimits: [], systemHistory: [], systemKeyed: null });
    const again = new AccountStore(runDir);
    expect(again.listed()).toEqual(store.listed());
    expect(again.defaultId()).toBe(1);
  });

  it("gives no id twice, and reads a file whose next id stands at or below an id it holds or notes under adding as one past the highest", () => {
    const runDir = folder();
    const handed = handedFolder();
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [{ id: 4, name: "Work", adapter: "claude", folder: handed, made: false }] }));
    expect(new AccountStore(runDir).addHanded("Home", handedFolder(), "claude").id).toBe(5);
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [{ id: 4, name: "Work", adapter: "claude", folder: handed, made: false }], adding: [6] }));
    expect(new AccountStore(runDir).addHanded("Home", handedFolder(), "claude").id).toBe(7);
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 9, defaultId: 0, accounts: [] }));
    expect(new AccountStore(runDir).addHanded("Home", handedFolder(), "claude").id).toBe(9);
  });

  it("reads a default that names no account it holds as System default, and a file that is no store, or an account in it that is no account, as no account", () => {
    const runDir = folder();
    const handed = handedFolder();
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 3, defaultId: 2, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: handed, made: false }] }));
    expect(new AccountStore(runDir).defaultId()).toBe(SYSTEM_DEFAULT_ID);
    for (const text of ["not json", "[]", JSON.stringify({ nextId: 2, defaultId: 1, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: 7, made: false }] }), JSON.stringify({ nextId: 2, defaultId: 1, accounts: [{ id: 0, name: "Work", adapter: "claude", folder: handed, made: false }] })]) {
      writeFileSync(join(runDir, "accounts.json"), text);
      const read = new AccountStore(runDir);
      expect(read.listed()).toEqual([SYSTEM_DEFAULT]);
      expect(read.defaultId()).toBe(SYSTEM_DEFAULT_ID);
    }
  });

  it("gives an account added an id that no count reaches where it cannot read its file, whatever ids the file states, writes that id at once, and goes on from it at each start after, wherever the kept file is then (A10, A23)", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const now = () => Date.UTC(2026, 11, 23, 9, 5, 7);
    const account = { id: 4, name: "Work", adapter: "claude", folder: handedFolder(), made: false };
    const nextIn = (runDir: string): number => (JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")) as { nextId: number }).nextId;
    // The last one names an account the build reads no id of, above the id it states.
    for (const [text, mode] of [["{ not json", 0o600], [JSON.stringify({ nextId: 5, defaultId: 4, accounts: [account] }), 0o000], [JSON.stringify({ nextId: 5, defaultId: 4, accounts: [account, { ...account, id: "9" }] }), 0o600]] as const) {
      const runDir = folder();
      const file = join(runDir, "accounts.json");
      writeFileSync(file, text, { mode });
      expect(new AccountStore(runDir, now).listed(), text).toEqual([SYSTEM_DEFAULT]);
      const first = nextIn(runDir);
      expect(first, text).toBeGreaterThanOrEqual(2 ** 40);
      // An ordinary start beside the kept file draws no other id, and nor does one after the person took the kept file out of the folder.
      expect(new AccountStore(runDir, now).setAside()).toBeNull();
      rmSync(join(runDir, "accounts-unread-20261223T090507Z.json"));
      expect([new AccountStore(runDir, now).addHanded("Home", handedFolder(), "claude").id, new AccountStore(runDir, now).beginMade().id], text).toEqual([first, first + 1]);
      // The new file is damaged too, at a start at the same second.
      writeFileSync(file, "{ not json");
      const second = new AccountStore(runDir, now).addHanded("Third", handedFolder(), "claude").id;
      expect([second >= 2 ** 40, Math.abs(second - first) > 1000], text).toEqual([true, true]);
    }
  });

  it("gives an account added after a second unread file no id next above a drawn one that a folder of accounts/ or a setting still names, since that file may hold an account of it (A23)", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    // Higher than any draw, so each case meets a draw that falls below the id still named.
    const named = 2 ** 47 + 5;
    const runDir = folder();
    mkdirSync(join(runDir, "accounts", String(named)), { recursive: true });
    writeFileSync(join(runDir, "accounts.json"), "{ not json");
    expect(new AccountStore(runDir).addHanded("Home", handedFolder(), "claude").id).toBeGreaterThanOrEqual(named + 2 ** 40);
    const none = folder();
    const store = new AccountStore(none);
    store.passOver([named]);
    expect(store.addHanded("Home", handedFolder(), "claude").id).toBeGreaterThanOrEqual(named + 2 ** 40);
  });

  it("gives an account added an id that no count reaches at a start that finds no file beside one kept aside, as after a daemon that ended between the two, and counts from 1 where neither stands (A12, A23)", () => {
    const runDir = folder();
    const kept = join(runDir, "accounts-unread-20261223T090507Z.json");
    writeFileSync(kept, JSON.stringify({ nextId: 3, defaultId: 0, accounts: [] }));
    expect(new AccountStore(runDir).setAside()).toBeNull();
    // Written at once, so the kept file may leave the folder.
    rmSync(kept);
    expect(new AccountStore(runDir).addHanded("Home", handedFolder(), "claude").id).toBeGreaterThanOrEqual(2 ** 40);
    const none = folder();
    writeFileSync(join(none, "repositories-unread-20261223T090507Z.json"), "{}");
    expect(new AccountStore(none).addHanded("Home", handedFolder(), "claude").id).toBe(1);
  });

  it("gives an account added, handed over or made, an id above each it is told another file names and above each folder of accounts/ named by a whole number, and writes nothing until it adds one (A10)", () => {
    const runDir = folder();
    for (const name of ["6", "refresh", "9-old"]) mkdirSync(join(runDir, "accounts", name), { recursive: true });
    const store = new AccountStore(runDir);
    store.passOver([null, undefined, "12", 2.5, -3, Number.MAX_SAFE_INTEGER]);
    expect(existsSync(join(runDir, "accounts.json"))).toBe(false);
    expect(store.addHanded("Work", handedFolder(), "claude").id).toBe(7);
    store.passOver([11, 3]);
    expect([store.beginMade().id, store.addHanded("Home", handedFolder(), "claude").id]).toEqual([12, 13]);
  });

  it("leaves out a usage value, a word and a noted folder it does not read, and moves no file for them", () => {
    const runDir = folder();
    const file = join(runDir, "accounts.json");
    const text = JSON.stringify({ nextId: 2, defaultId: 0, later: 1, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: handedFolder(), made: false, signedIn: "yes", loginEndsAt: "later", limits: [1], history: 4, keyed: 2 }], adding: ["x"], systemLimits: {}, systemHistory: [1], systemKeyed: "no" });
    writeFileSync(file, text);
    const store = new AccountStore(runDir);
    expect(store.account(1)).toMatchObject({ signedIn: null, loginEndsAt: null, limits: [], history: [], keyed: null });
    expect([store.setAside(), store.adding(), readdirSync(runDir), readFileSync(file, "utf8")]).toEqual([null, [], ["accounts.json"], text]);
  });

  it("writes back each field of its file it does not know, beside the file's own and in an account, at a limit value, a rename, another default and a word on a login, at a second start too, drops those of an account it removes and one in a limit value, gives an account it adds none, keeps no file aside for one and holds none in what it lists (B5, B7)", () => {
    const runDir = folder();
    const file = join(runDir, "accounts.json");
    const limit = { status: "ok", used: 0.5, resetsAt: null, window: "five_hour", at: 1 };
    const kept = (id: number, fields: object = {}) => ({ id, name: `A${String(id)}`, adapter: "claude", folder: handedFolder(), made: false, signedIn: null, loginEndsAt: null, limits: [] as object[], history: [], keyed: null, ...fields });
    const [one, two] = [kept(1, { later: { a: [1] }, laterNone: null, limits: [{ ...limit, later: 1 }] }), kept(2, { gone: 1 })];
    writeFileSync(file, JSON.stringify({ nextId: 3, defaultId: 0, accounts: [one, two], adding: [], systemLimits: [], systemHistory: [], systemKeyed: null, later: "x" }));
    const store = new AccountStore(runDir);
    expect([store.setAside(), readdirSync(runDir)]).toEqual([null, ["accounts.json"]]);
    expect(JSON.stringify([store.accounts(), store.listed()])).not.toMatch(/later|gone/);
    const read = () => JSON.parse(readFileSync(file, "utf8")) as { later: unknown; accounts: object[] };
    const week = { status: "ok", used: 0.1, resetsAt: null, window: "seven_day" } as const;
    store.setLimit(1, week, 2);
    const first = { ...one, limits: [limit, { ...week, at: 2 }] };
    expect(read()).toMatchObject({ later: "x", accounts: [first, two] });
    expect(read().accounts[0]).toEqual(first);
    store.rename(1, "Named");
    store.setDefault(1);
    store.setLogin(1, { signedIn: true, loginEndsAt: 5 });
    const last = { ...first, name: "Named", signedIn: true, loginEndsAt: 5 };
    expect(read()).toEqual({ nextId: 3, defaultId: 1, accounts: [last, two], adding: [], systemLimits: [], systemHistory: [], systemKeyed: null, later: "x" });
    const second = new AccountStore(runDir);
    second.remove(2);
    const added = second.addHanded("New", handedFolder(), "claude");
    expect(read()).toMatchObject({ later: "x", defaultId: 1 });
    expect(read().accounts).toEqual([last, added]);
  });

  it("writes none of the unknown fields of a file it could not read, and leaves them all in the one it keeps aside (B11)", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const runDir = folder();
    const unread = JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: "1", later: 1 }], later: 1 });
    writeFileSync(join(runDir, "accounts.json"), unread);
    const store = new AccountStore(runDir);
    store.addHanded("Work", handedFolder(), "claude");
    expect(readFileSync(join(runDir, "accounts.json"), "utf8")).not.toContain("later");
    expect(readFileSync(store.setAside()!.keptAs!, "utf8")).toBe(unread);
  });

  it("makes no folder for an account, with a sentence that says why, where it could not move a file it cannot read, and adds one handed over by its folder for as long as it lives (A7)", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const runDir = folder();
    const file = join(runDir, "accounts.json");
    writeFileSync(file, "{ not json");
    chmodSync(runDir, 0o500);
    const store = new AccountStore(runDir);
    // The folder takes a write again, so what makes nothing below is the store and not the folder.
    chmodSync(runDir, 0o700);
    expect(() => store.beginMade()).toThrow(`Owlery makes no folder for an account now: it could not read its list of accounts at ${file}, nor move it aside, so no file would name the folder once the daemon stops. An account whose folder you hand over is kept until then.`);
    expect(readdirSync(runDir)).toEqual(["accounts.json"]);
    expect(store.addHanded("Home", handedFolder(), "claude").id).toBeGreaterThanOrEqual(2 ** 40);
    expect(store.listed().map((account) => account.name)).toEqual(["System default", "Home"]);
    expect(readFileSync(file, "utf8")).toBe("{ not json");
  });

  it("reads an account as made only where its folder is the one the store makes for its id, so a removal of an account the file calls made with another folder leaves that folder", () => {
    const runDir = folder();
    const handed = handedFolder();
    writeFileSync(join(handed, "settings.json"), "{}\n");
    const made = join(runDir, "accounts", "2");
    mkdirSync(made, { recursive: true });
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 3, defaultId: 0, accounts: [{ id: 1, name: "Edited", adapter: "claude", folder: handed, made: true }, { id: 2, name: "Made", adapter: "claude", folder: made, made: true }] }));
    const store = new AccountStore(runDir);
    expect(store.accounts().map((account) => account.made)).toEqual([false, true]);
    store.remove(1);
    store.remove(2);
    expect([existsSync(join(handed, "settings.json")), existsSync(made)]).toEqual([true, false]);
  });

  it("keeps the accounts in memory alone where it is given no run folder", () => {
    const store = new AccountStore(undefined);
    store.addHanded("Work", handedFolder(), "claude");
    expect(store.listed()).toHaveLength(2);
  });

  it("makes the folder of an account whose first sign-in has not ended, accounts/<id> of the run folder, empty and readable by the user alone, notes its id under adding in accounts.json, which a second store reads, answers for it as no account, gives its id to no other add, passes over an id whose folder stands already, and refuses a store with no run folder, making nothing (scope item 2)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    expect(store.beginMade()).toEqual({ id: 1, folder: join(runDir, "accounts", "1") });
    expect(statSync(join(runDir, "accounts")).mode & 0o777).toBe(0o700);
    expect(statSync(join(runDir, "accounts", "1")).mode & 0o777).toBe(0o700);
    expect(readdirSync(join(runDir, "accounts", "1"))).toEqual([]);
    expect([store.account(1), store.holds(1), store.accounts(), store.listed()]).toEqual([undefined, false, [], [SYSTEM_DEFAULT]]);
    expect(() => store.setDefault(1)).toThrow("Owlery keeps no such account.");
    expect(() => store.rename(1, "Work")).toThrow("Owlery keeps no such account.");
    expect(() => store.remove(1)).toThrow("Owlery keeps no such account.");
    expect(() => store.setLogin(1, { signedIn: true, loginEndsAt: null })).toThrow("Owlery keeps no such account.");
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ nextId: 2, accounts: [], adding: [1] });
    expect(new AccountStore(runDir).adding()).toEqual([{ id: 1, folder: join(runDir, "accounts", "1") }]);
    // The next id passes the noted one, in this store and in a second one that reads the file.
    expect(new AccountStore(runDir).addHanded("Handed", handedFolder(), "claude").id).toBe(2);
    expect(store.addHanded("Handed", handedFolder(), "claude").id).toBe(2);
    // A folder a lost accounts.json left behind is no account's to take.
    mkdirSync(join(runDir, "accounts", "3"));
    writeFileSync(join(runDir, "accounts", "3", ".claude.json"), "{}\n");
    expect(store.beginMade().id).toBe(4);
    expect(readFileSync(join(runDir, "accounts", "3", ".claude.json"), "utf8")).toBe("{}\n");
    expect(store.adding().map((noted) => noted.id)).toEqual([1, 4]);
    expect(() => new AccountStore(undefined).beginMade()).toThrow("This daemon keeps no run folder to make an account's folder in.");
    // A file of a build before this list holds no folder whose sign-in has not ended.
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [] }));
    expect(new AccountStore(runDir).adding()).toEqual([]);
  });

  it("turns a folder whose first sign-in has not ended into an account Owlery made, under its id, the name it is given and the login the agent named, which a second store reads, and removes another such folder with everything in it, a link in it as a link, adding no account; it refuses an id it noted no folder under, keeping and removing nothing (scope items 2 and 3, the store's part)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const own = handedFolder();
    store.beginMade();
    const dropped = store.beginMade().folder;
    symlinkSync(join(own, "settings.json"), join(dropped, "settings.json"));
    writeFileSync(join(dropped, ".claude.json"), "{}\n");
    const before = contents(own);
    expect(store.keepMade(1, " person@example.com ", "claude", { signedIn: true, loginEndsAt: 1_800_000_000_000 })).toEqual({ id: 1, name: "person@example.com", adapter: "claude", folder: join(runDir, "accounts", "1"), made: true, signedIn: true, loginEndsAt: 1_800_000_000_000, limits: [], history: [], keyed: null });
    const read = new AccountStore(runDir);
    expect([read.account(1), read.adding().map((noted) => noted.id)]).toEqual([store.account(1), [2]]);
    store.dropMade(2);
    expect(readdirSync(join(runDir, "accounts"))).toEqual(["1"]);
    expect(contents(own)).toEqual(before);
    expect([store.adding(), new AccountStore(runDir).adding(), store.accounts().map((account) => account.id)]).toEqual([[], [], [1]]);
    // An account's id, an id dropped and one never noted take neither act.
    for (const id of [1, 2, 7]) {
      expect(() => store.keepMade(id, "Again", "claude", { signedIn: null, loginEndsAt: null })).toThrow(`No folder ${String(id)} waits on its first sign-in.`);
      expect(() => store.dropMade(id)).toThrow(`No folder ${String(id)} waits on its first sign-in.`);
    }
    expect([readdirSync(join(runDir, "accounts")), store.accounts().map((account) => account.name)]).toEqual([["1"], ["person@example.com"]]);
  });

  it("reads under adding only an id that is a whole number above System default's and no account's, so an edited accounts.json never has the store remove a folder but accounts/<id> of the run folder, nor one an account keeps (scenario H's store)", () => {
    const runDir = folder();
    const handed = handedFolder();
    const made = join(runDir, "accounts", "1");
    mkdirSync(made, { recursive: true });
    writeFileSync(join(made, ".claude.json"), "{}\n");
    mkdirSync(join(runDir, "outside"));
    mkdirSync(join(runDir, "accounts", "refresh"));
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 3, defaultId: 0, accounts: [{ id: 1, name: "Made", adapter: "claude", folder: made, made: true }, { id: 2, name: "Handed", adapter: "claude", folder: handed, made: false }], adding: [1, 2, 0, -1, 1.5, "../outside", "refresh", 3, 3] }));
    const store = new AccountStore(runDir);
    expect(store.adding()).toEqual([{ id: 3, folder: join(runDir, "accounts", "3") }]);
    for (const id of [1, 2, 0, -1, 1.5, "../outside", "refresh"] as number[]) {
      expect(() => store.dropMade(id)).toThrow(`No folder ${String(id)} waits on its first sign-in.`);
      expect(() => store.keepMade(id, "Again", "claude", { signedIn: null, loginEndsAt: null })).toThrow(`No folder ${String(id)} waits on its first sign-in.`);
    }
    expect([readFileSync(join(made, ".claude.json"), "utf8"), existsSync(join(runDir, "outside")), existsSync(join(runDir, "accounts", "refresh")), contents(handed)]).toEqual(["{}\n", true, true, { "settings.json": "{}\n" }]);
    expect(store.accounts().map((account) => [account.id, account.made])).toEqual([
      [1, true],
      [2, false],
    ]);
  });

  it("gives an added account whose name another account holds, System default among them, that name with the first number from 2 in brackets that no account's name holds, and gives none at a rename (scope items 4 and 5, the store's part)", () => {
    const store = new AccountStore(folder());
    expect(store.addHanded("person@example.com", handedFolder(), "claude").name).toBe("person@example.com");
    store.beginMade();
    expect(store.keepMade(2, "person@example.com", "claude", { signedIn: true, loginEndsAt: null }).name).toBe("person@example.com (2)");
    expect(store.addHanded(" person@example.com ", handedFolder(), "claude").name).toBe("person@example.com (3)");
    expect(store.rename(2, "Other")).toBe(true);
    expect(store.addHanded("person@example.com", handedFolder(), "claude").name).toBe("person@example.com (2)");
    expect(store.addHanded("System default", handedFolder(), "claude").name).toBe("System default (2)");
    expect(store.rename(2, "person@example.com")).toBe(true);
    expect(store.listed().map((account) => account.name)).toEqual(["System default", "person@example.com", "person@example.com", "person@example.com (3)", "person@example.com (2)", "System default (2)"]);
  });

  it("keeps the agent's last word on an account's login, writes it, says whether it changed, refuses an id it keeps no account under, and reads a file of a build before sign-in as no word", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const handed = handedFolder();
    store.addHanded("Work", handed, "claude");
    expect(store.setLogin(1, { signedIn: true, loginEndsAt: 1_800_000_000_000 })).toBe(true);
    expect(store.setLogin(1, { signedIn: true, loginEndsAt: 1_800_000_000_000 })).toBe(false);
    expect(new AccountStore(runDir).listed()[1]).toEqual({ id: 1, name: "Work", made: false, folder: handed, signedIn: true, loginEndsAt: 1_800_000_000_000, limits: [], refresh: null, keyed: null, forecasts: [] });
    expect(store.setLogin(1, { signedIn: false, loginEndsAt: null })).toBe(true);
    expect(new AccountStore(runDir).account(1)).toMatchObject({ signedIn: false, loginEndsAt: null });
    expect(() => store.setLogin(SYSTEM_DEFAULT_ID, { signedIn: true, loginEndsAt: null })).toThrow("Owlery keeps no such account.");
    expect(() => store.setLogin(7, { signedIn: true, loginEndsAt: null })).toThrow("Owlery keeps no such account.");
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: handed, made: false }] }));
    expect(new AccountStore(runDir).account(1)).toMatchObject({ signedIn: null, loginEndsAt: null });
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ id: 1, name: "Work", adapter: "claude", folder: handed, made: false, signedIn: "yes", loginEndsAt: "soon" }] }));
    expect(new AccountStore(runDir).account(1)).toMatchObject({ signedIn: null, loginEndsAt: null });
  });

  it("keeps the last limit value of each window an account's sessions hand over, System default's among them, with its time, writes them, keeps none for an id it keeps no account under, and reads a file of a build before usage, or a value in it of another form, as none (scenario 15's store)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const handed = handedFolder();
    store.addHanded("Work", handed, "claude");
    const near = { status: "near", used: 0.8, resetsAt: 1_800_000_000_000, window: "five_hour" } as const;
    const week = { status: "ok", used: null, resetsAt: null, window: "seven_day" } as const;
    const bare = { status: null, used: null, resetsAt: null, window: null } as const;
    expect(store.setLimit(1, near, 10)).toBe(true);
    expect(store.setLimit(1, week, 20)).toBe(true);
    // A later value of a window takes its place, and the window keeps its place among the others.
    expect(store.setLimit(1, { ...near, status: "reached", used: 1 }, 30)).toBe(true);
    expect(store.setLimit(SYSTEM_DEFAULT_ID, bare, 40)).toBe(true);
    expect(store.setLimit(7, near, 50)).toBe(false);
    const read = new AccountStore(runDir).listed();
    expect(read.map((account) => account.limits)).toEqual([
      [{ ...bare, at: 40 }],
      [
        { ...near, status: "reached", used: 1, at: 30 },
        { ...week, at: 20 },
      ],
    ]);
    expect(read.map((account) => account.refresh)).toEqual([null, null]);
    expect(store.listed((id) => (id === 1 ? { state: "running", startedAt: 5 } : null)).map((account) => account.refresh)).toEqual([null, { state: "running", startedAt: 5 }]);
    const work = { id: 1, name: "Work", adapter: "claude", folder: handed, made: false, signedIn: null, loginEndsAt: null };
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ ...work, limits: [{ ...bare, status: "soon", at: 1 }, { ...bare, used: "most", at: 2 }, { ...week, at: 3 }, "full"] }], systemLimits: "none" }));
    expect(new AccountStore(runDir).listed().map((account) => account.limits)).toEqual([[], [{ ...week, at: 3 }]]);
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [work] }));
    expect(new AccountStore(runDir).listed().map((account) => account.limits)).toEqual([[], []]);
  });

  it("adds each value that holds a share and a reset time to its window's history, System default's among them, writes the histories as history and systemHistory, which a second store reads, lists each account with the forecasts read from them, and removes an account's history with its entry (S1, S5, H1)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    store.addHanded("Work", handedFolder(), "claude");
    store.addHanded("Home", handedFolder("Home"), "claude");
    const hour = 60 * 60_000;
    const five = { status: "ok", used: 0.1, resetsAt: 5 * hour, window: "five_hour" } as const;
    store.setLimit(1, five, 0);
    store.setLimit(1, { ...five, used: null }, hour / 2);
    store.setLimit(1, { ...five, used: 0.3 }, hour);
    store.setLimit(SYSTEM_DEFAULT_ID, { ...five, used: 0.5 }, 2 * hour);
    store.setLimit(SYSTEM_DEFAULT_ID, { ...five, used: 0.6 }, 3 * hour);
    store.setLimit(2, five, 0);
    const written = JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")) as { accounts: { history: unknown }[]; systemHistory: unknown };
    // The value with no share is the window's last value, and no value of its history.
    expect(store.account(1)?.limits).toEqual([{ ...five, used: 0.3, at: hour }]);
    expect(written.accounts.map((account) => account.history)).toEqual([
      [
        { ...five, at: 0 },
        { ...five, used: 0.3, at: hour },
      ],
      [{ ...five, at: 0 }],
    ]);
    expect(written.systemHistory).toEqual([
      { ...five, used: 0.5, at: 2 * hour },
      { ...five, used: 0.6, at: 3 * hour },
    ]);
    const forecast = { window: "five_hour", from: 0, at: hour, used: 0.3, perHour: expect.closeTo(0.2, 10) as number, reachesAt: expect.closeTo(4.5 * hour, 3) as number, resetsAt: 5 * hour };
    // System default's rate, 10% an hour, reaches its limit after its reset, and the forecast stands all the same (H2).
    const system = { window: "five_hour", from: 2 * hour, at: 3 * hour, used: 0.6, perHour: expect.closeTo(0.1, 10) as number, reachesAt: expect.closeTo(7 * hour, 3) as number, resetsAt: 5 * hour };
    for (const read of [store, new AccountStore(runDir)]) expect(read.listed().map((account) => account.forecasts)).toEqual([[system], [forecast], []]);
    store.remove(1);
    const left = JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")) as { accounts: { id: number; history: unknown }[] };
    expect(left.accounts.map(({ id, history }) => ({ id, history }))).toEqual([{ id: 2, history: [{ ...five, at: 0 }] }]);
  });

  it("reads a file of a build before the history as one whose windows have no value since their reset, and sends no forecast until two values of a window have arrived; and reads an entry of a history that is no value, or that holds no share or no reset time, as absent (S5, S9)", () => {
    const runDir = folder();
    const handed = handedFolder();
    const hour = 60 * 60_000;
    const five = { status: "near", used: 0.6, resetsAt: 5 * hour, window: "five_hour" } as const;
    const work = { id: 1, name: "Work", adapter: "claude", folder: handed, made: false, signedIn: null, loginEndsAt: null, limits: [{ ...five, at: 0 }] };
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [work], adding: [], systemLimits: [{ ...five, at: 0 }] }));
    const store = new AccountStore(runDir);
    expect(store.listed().map((account) => [account.limits.length, account.forecasts])).toEqual([
      [1, []],
      [1, []],
    ]);
    store.setLimit(1, five, hour);
    expect(store.listed()[1]?.forecasts).toEqual([]);
    store.setLimit(1, { ...five, used: 0.7 }, 2 * hour);
    expect(store.listed()[1]?.forecasts).toMatchObject([{ window: "five_hour", from: hour, at: 2 * hour, used: 0.7 }]);
    const kept = { ...five, at: hour };
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ ...work, history: [kept, { ...five, used: null, at: 2 }, { ...five, resetsAt: null, at: 3 }, { ...five, status: "soon", at: 4 }, "full"] }], systemHistory: { five_hour: [kept] } }));
    const read = new AccountStore(runDir);
    expect(read.account(1)?.history).toEqual([kept]);
    read.setLimit(SYSTEM_DEFAULT_ID, five, 2 * hour);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ systemHistory: [{ ...five, at: 2 * hour }] });
  });

  it("keeps whether the latest turn under an account reported a cost billed to it, System default's among them, writes it as keyed and systemKeyed, says whether it changed, keeps none for an id it keeps no account under, leaves the limit values, and reads a file of a build before it, or a value in it that is no boolean, as no word (H2, H3, scenario 15)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const handed = handedFolder();
    store.addHanded("Work", handed, "claude");
    const week = { status: "ok", used: 0.4, resetsAt: null, window: "seven_day" } as const;
    store.setLimit(1, week, 10);
    expect(store.listed().map((account) => account.keyed)).toEqual([null, null]);
    expect(store.setKeyed(1, true)).toBe(true);
    expect(store.setKeyed(1, true)).toBe(false);
    expect(store.setKeyed(SYSTEM_DEFAULT_ID, false)).toBe(true);
    expect(store.setKeyed(SYSTEM_DEFAULT_ID, false)).toBe(false);
    expect(store.setKeyed(7, true)).toBe(false);
    const written = JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")) as { accounts: { keyed: unknown }[]; systemKeyed: unknown };
    expect([written.systemKeyed, written.accounts[0]?.keyed]).toEqual([false, true]);
    const read = new AccountStore(runDir).listed();
    expect(read.map((account) => account.keyed)).toEqual([false, true]);
    // A login moved from a key to a subscription: a later converted cost turns the word, and the values kept under the key stand as they were.
    expect(store.setKeyed(1, false)).toBe(true);
    expect(new AccountStore(runDir).listed()[1]).toMatchObject({ keyed: false, limits: [{ ...week, at: 10 }] });
    const work = { id: 1, name: "Work", adapter: "claude", folder: handed, made: false, signedIn: null, loginEndsAt: null, limits: [] };
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [{ ...work, keyed: "yes" }], systemKeyed: 1 }));
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([null, null]);
    writeFileSync(join(runDir, "accounts.json"), JSON.stringify({ nextId: 2, defaultId: 0, accounts: [work] }));
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([null, null]);
  });

  it("gives a refresh the folder accounts/refresh of the run folder, empty and readable by the user alone, which no account's folder is, and refuses with a sentence where it keeps no run folder", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const refresh = store.refreshFolder();
    expect(refresh).toBe(join(runDir, "accounts", "refresh"));
    expect(statSync(refresh).mode & 0o777).toBe(0o700);
    expect(readdirSync(refresh)).toEqual([]);
    expect(store.refreshFolder()).toBe(refresh);
    expect(store.beginMade().folder).toBe(join(runDir, "accounts", "1"));
    expect(() => new AccountStore(undefined).refreshFolder()).toThrow("This daemon keeps no run folder to run a refresh in.");
  });

  it("removes an account with the folder it made, a link in it as a link, leaves a folder handed over and every file in it, names System default the default again where the default was removed, and refuses System default and an id it keeps no account under (the store's half of scenarios 7 and 13)", () => {
    const runDir = folder();
    const store = new AccountStore(runDir);
    const own = handedFolder();
    const handed = handedFolder();
    const made = store.keepMade(store.beginMade().id, "Work", "claude", { signedIn: true, loginEndsAt: null }).folder;
    symlinkSync(join(own, "settings.json"), join(made, "settings.json"));
    writeFileSync(join(made, ".claude.json"), "{}\n");
    store.addHanded("Handed", handed, "claude");
    store.setDefault(1);
    const before = { own: contents(own), handed: contents(handed) };
    expect(store.remove(1)).toBe(true);
    expect(statSync(join(runDir, "accounts")).isDirectory()).toBe(true);
    expect(readdirSync(join(runDir, "accounts"))).toEqual([]);
    expect(store.defaultId()).toBe(SYSTEM_DEFAULT_ID);
    expect(store.remove(2)).toBe(false);
    expect({ own: contents(own), handed: contents(handed) }).toEqual(before);
    expect(new AccountStore(runDir).listed()).toEqual([SYSTEM_DEFAULT]);
    expect(() => store.remove(SYSTEM_DEFAULT_ID)).toThrow("System default is never removed.");
    expect(() => store.remove(2)).toThrow("Owlery keeps no such account.");
  });
});
