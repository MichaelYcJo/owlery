// layer: daemon
// The accounts as the daemon keeps them (`src/daemon/daemon-accounts.ts`): the account
// each session launches under, an account handed over by its folder, and a
// refresh of an account's usage. Each case starts a daemon and no pane: its
// work item's creation names no kind of pane (`daemon-creation-no-pane.test.ts`).
// The cases that read a pane stand in `daemon-accounts-panes.test.ts`, and
// those of an account Owlery makes, which signs in in a pane, in
// `daemon-made-accounts.test.ts`.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter } from "../src/daemon/adapters/claude";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { AccountStore } from "../src/daemon/accounts";
import { REFRESH_PROMPT } from "../src/daemon/daemon-accounts";
import { SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import type { Usage } from "../src/shared/protocol-ledger";
import { type Client, accountsAfter, authStandIn, cleanups, client, contents, daemon, ended, firstListing, folder, handedFolder, loginsOf, noted, ownFolder, PROOFER, SYSTEM_DEFAULT, workItemIn } from "./accounts-cases";
import { standIn } from "./stand-ins";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The fake's answer to a proofer, with the paragraph the daemon appends to its prompt to name the scratch folder taken off the quoted prompt: what a case of accounts reads is the config folder after it. */
const withoutScratch = (answer: string): string => answer.replace(/\n\nYour scratch folder is [^"]*"/u, '"');

/** What `repositories.json` holds as each repository's account and its work items'. */
const settings = (runDir: string): [number | null, (number | null)[]][] =>
  (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { accountId: number | null; workItems: { accountId: number | null }[] }[] }).repositories.map(({ accountId, workItems }) => [accountId, workItems.map((item) => item.accountId)]);

/** The run folder of a daemon that closed, whose accounts are `Work` under the id 1, which is the default and is set on a repository and on its one work item, and `Client` under the id 2, which no setting names. */
async function setToAccount(): Promise<{ runDir: string; repositoryId: number; workItemId: number }> {
  const { d, c, runDir } = await daemon();
  await c.request({ type: "addAccount", folder: handedFolder("Work") });
  await c.request({ type: "addAccount", folder: handedFolder("Client") });
  const { repositoryId, workItemId } = await workItemIn(c);
  await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
  await c.request({ type: "setWorkItem", id: workItemId, accountId: 1 });
  await c.request({ type: "setDefaultAccount", id: 1 });
  await d.close();
  return { runDir, repositoryId, workItemId };
}

describe("the daemon's accounts", () => {
  it("launches each work item's session with the folder of its repository's account, and the session and its entry of the ledger name that account (scenario 1)", async () => {
    const { d, c } = await daemon();
    const work = handedFolder("Work");
    const home = handedFolder("Home");
    expect(await c.request({ type: "addAccount", folder: work })).toMatchObject({ type: "done" });
    expect(await c.request({ type: "addAccount", folder: home })).toMatchObject({ type: "done" });
    const one = await workItemIn(c);
    const two = await workItemIn(c);
    expect(await c.request({ type: "setRepository", id: one.repositoryId, accountId: 1 })).toMatchObject({ type: "done" });
    expect(await c.request({ type: "setRepository", id: two.repositoryId, accountId: 2 })).toMatchObject({ type: "done" });
    const first = await ended(d, c, one.workItemId);
    const second = await ended(d, c, two.workItemId);
    expect([first.accountId, second.accountId]).toEqual([1, 2]);
    expect(withoutScratch(first.answer)).toBe(`As the proofer at the stage round, you asked: "Who am I?" under the config folder ${work}`);
    expect(withoutScratch(second.answer)).toBe(`As the proofer at the stage round, you asked: "Who am I?" under the config folder ${home}`);
    for (const [workItemId, account] of [
      [one.workItemId, { id: 1, name: "Work" }],
      [two.workItemId, { id: 2, name: "Home" }],
    ] as const) {
      c.send({ type: "readLedger", requestId: workItemId, workItemId });
      const ledger = await c.message("ledger", (m) => m.workItemId === workItemId);
      expect(ledger.entries.map((entry) => entry.account)).toEqual([account]);
    }
    expect(contents(work)).toEqual({ "settings.json": "{}\n" });
    expect(contents(home)).toEqual({ "settings.json": "{}\n" });
  });

  it("takes the session's own account, then the work item's, then the repository's, then the default, and the next one above once a nearer setting is cleared (scenario 2)", async () => {
    const { adapter, started } = noted();
    const { d, c } = await daemon({ roleAdapter: adapter });
    const folders = ["A", "B", "C", "D"].map((name) => handedFolder(name));
    for (const at of folders) await c.request({ type: "addAccount", folder: at });
    const { workItemId, repositoryId } = await workItemIn(c);
    await c.request({ type: "setDefaultAccount", id: 4 });
    await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
    await c.request({ type: "setWorkItem", id: workItemId, accountId: 2 });
    const launched = async (own?: number): Promise<number | null | undefined> => (await ended(d, c, workItemId, own)).accountId;
    expect(await launched(3)).toBe(3);
    expect(await launched()).toBe(2);
    await c.request({ type: "setWorkItem", id: workItemId, accountId: null });
    expect(await launched()).toBe(1);
    await c.request({ type: "setRepository", id: repositoryId, accountId: null });
    expect(await launched()).toBe(4);
    await c.request({ type: "setDefaultAccount", id: SYSTEM_DEFAULT_ID });
    expect(await launched()).toBe(SYSTEM_DEFAULT_ID);
    // System default set nearer wins over an account set further out, and passes no folder.
    await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
    expect(await launched(SYSTEM_DEFAULT_ID)).toBe(SYSTEM_DEFAULT_ID);
    expect(started.map((options) => (options as { accountDir?: string }).accountDir)).toEqual([folders[2], folders[1], folders[0], folders[3], undefined, undefined]);
    expect(started.slice(-2).every((options) => !("accountDir" in options))).toBe(true);
  });

  it("carries the accounts and the default in `ready`, and sends every client the two in `accounts` after each change, after its `done`, and the settings of a repository and a work item in the lists", async () => {
    const { c, ready, url } = await daemon();
    expect(ready).toMatchObject({ accounts: [SYSTEM_DEFAULT], defaultAccountId: SYSTEM_DEFAULT_ID });
    const work = handedFolder("Work");
    await c.request({ type: "addAccount", folder: work });
    // The daemon sends with each account where it keeps its conversations, and neither folder holds any.
    const listed = [{ ...SYSTEM_DEFAULT, conversations: null }, { id: 1, name: "Work", made: false, folder: work, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null, forecasts: [], conversations: null }];
    expect(await c.message("accounts")).toEqual({ type: "accounts", accounts: listed, defaultAccountId: SYSTEM_DEFAULT_ID, refreshesUsage: true, handsLimits: true });
    await c.request({ type: "setDefaultAccount", id: 1 });
    expect(await c.message("accounts", (m) => m.defaultAccountId === 1)).toEqual({ type: "accounts", accounts: listed, defaultAccountId: 1, refreshesUsage: true, handsLimits: true });
    const order = c.messages.flatMap((m) => (m.type === "done" || m.type === "accounts" ? [m.type] : []));
    expect(order).toEqual(["done", "accounts", "done", "accounts"]);
    const { workItemId, repositoryId } = await workItemIn(c);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).workItems[0]?.accountId).toBeNull();
    await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
    await c.request({ type: "setWorkItem", id: workItemId, accountId: SYSTEM_DEFAULT_ID });
    const inbox = await c.message("inbox", (m) => m.workItems[0]?.accountId === SYSTEM_DEFAULT_ID);
    expect(inbox.repositories[0]?.accountId).toBe(1);
    const later = await client(url);
    expect(await later.message("ready")).toMatchObject({ accounts: listed, defaultAccountId: 1 });
  });

  it("refuses with a sentence a folder that is not absolute, no folder or already an account's, and an id it keeps no account under at every request that names one, and changes nothing at any of them (the adding half of scenario 7)", async () => {
    const { d, c, runDir } = await daemon();
    const work = handedFolder("Work");
    await c.request({ type: "addAccount", folder: work });
    const { workItemId, repositoryId } = await workItemIn(c);
    expect(await c.request({ type: "addAccount", folder: "work" })).toMatchObject({ type: "error", message: 'The folder of an account is an absolute path, and "work" is not one.' });
    expect(await c.request({ type: "addAccount", folder: join(work, "missing") })).toMatchObject({ type: "error", message: `No folder stands at ${join(work, "missing")}.` });
    expect(await c.request({ type: "addAccount", folder: work })).toMatchObject({ type: "error", message: `The folder ${work} is already the account "Work".` });
    // With no folder the daemon makes one, and this adapter signs no account in.
    expect(await c.request({ type: "addAccount", cols: 80, rows: 24 })).toMatchObject({ type: "error", message: "This agent signs no account in here, so Owlery makes no folder for one. Use an existing folder." });
    // The add's refusals of its message's shape are calls (`account-requests.test.ts`); one stays, with nothing made after it.
    for (const shape of [{}]) expect(await c.request({ type: "addAccount", ...shape })).toMatchObject({ type: "error", message: "An account is added with the absolute path of its folder where the person hands one over, and otherwise with the size of its sign-in pane." });
    expect(existsSync(join(runDir, "accounts"))).toBe(false);
    expect(await c.request({ type: "setDefaultAccount", id: 9 })).toMatchObject({ type: "error", message: "Owlery keeps no such account." });
    expect(await c.request({ type: "setRepository", id: repositoryId, accountId: 9, name: "Renamed" })).toMatchObject({ type: "error", message: "Owlery keeps no such account." });
    expect(await c.request({ type: "setWorkItem", id: workItemId, accountId: 9, pinned: true })).toMatchObject({ type: "error", message: "Owlery keeps no such account." });
    expect(await c.request({ type: "setWorkItem", id: workItemId, accountId: "1" })).toMatchObject({ type: "error", message: "An account is named by its id, or null for none." });
    await expect(d.startRoleSession(workItemId, "Q", PROOFER, 9)).rejects.toThrow("Owlery keeps no such account.");
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")).accounts).toHaveLength(1);
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0];
    expect(stored).toMatchObject({ name: null, accountId: null });
    expect(stored.workItems[0]).toMatchObject({ pinned: false, accountId: null });
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
  });

  it("gives the folder only to an adapter that declares accounts: one that does not launches the session under none, whatever the nearest setting names, so it carries no account, its ledger entry names none, and its limit values and its word on a cost billed to the login are kept as System default's (scope item 8)", async () => {
    const limit = { status: "ok", used: 0.1, resetsAt: null, window: "five_hour" } as const;
    const { adapter, started } = noted(fakeAdapter({ features: ["role-tools", "permission-requests"], limits: () => [limit], usage: () => ({ costUsd: 0.01, converted: false, models: [] }) }));
    const { d, c, runDir } = await daemon({ roleAdapter: adapter, now: () => 1_000_000 });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    await c.request({ type: "setWorkItem", id: workItemId, accountId: 1 });
    const session = await ended(d, c, workItemId);
    expect([withoutScratch(session.answer), session.accountId]).toEqual(['As the proofer at the stage round, you asked: "Who am I?"', null]);
    expect(started).toHaveLength(1);
    expect("accountDir" in started[0]!).toBe(false);
    c.send({ type: "readLedger", requestId: 78, workItemId });
    expect((await c.message("ledger", (m) => m.workItemId === workItemId)).entries.map((entry) => entry.account)).toEqual([null]);
    expect(new AccountStore(runDir).listed().map((account) => account.limits)).toEqual([[{ ...limit, at: 1_000_000 }], []]);
    // So is its word on a cost billed to the login.
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([true, null]);
  });

  it("sends with each account the real path of the folder its agent keeps its conversations in, as the adapter reads it each time the accounts are sent, and null where the folder holds none and for System default while the adapter has found no folder (scenario 9)", async () => {
    const own = folder();
    mkdirSync(join(own, "projects"));
    const linked = handedFolder("Linked");
    symlinkSync(join(own, "projects"), join(linked, "projects"));
    const bare = handedFolder("Bare");
    const { c } = await daemon({ roleAdapter: fakeAdapter({ defaultLoginFolder: own }) });
    await c.request({ type: "addAccount", folder: linked });
    await c.request({ type: "addAccount", folder: bare });
    const kept = realpathSync(join(own, "projects"));
    expect((await c.message("accounts", (m) => m.accounts.length === 3)).accounts.map((account) => account.conversations)).toEqual([kept, kept, null]);
    mkdirSync(join(bare, "projects"));
    await c.request({ type: "renameAccount", id: 2, name: "Bare no more" });
    expect((await c.message("accounts", (m) => m.accounts[2]?.name === "Bare no more")).accounts[2]?.conversations).toBe(realpathSync(join(bare, "projects")));
    const unfound = await daemon({ roleAdapter: fakeAdapter() });
    expect(unfound.ready.accounts?.[0]?.conversations).toBeNull();
  });

  it("sends the accounts again once the adapter's lookup finds System default's folder after a window's ready, so the window can offer a change to it (scenario 9)", async () => {
    const own = folder();
    mkdirSync(join(own, "projects"));
    let found: string | null = null;
    let answer = (): void => {};
    const looked = new Promise<void>((resolve) => (answer = resolve));
    const adapter: RoleAdapter = { ...fakeAdapter(), defaultLoginFolder: () => found, notice: () => looked.then(() => null) };
    const { c, ready } = await daemon({ roleAdapter: adapter });
    expect(ready.accounts?.[0]?.conversations).toBeNull();
    found = own;
    answer();
    const sent = await c.message("accounts", (m) => m.accounts[0]?.conversations !== null);
    expect(sent.accounts[0]?.conversations).toBe(realpathSync(join(own, "projects")));
  });

  it("renames an account at a request, answers before it sends every client the accounts, refuses an empty name, System default and an id it keeps none of with a sentence, and leaves a ledger entry written before the rename with the name it had (the rename of scenario 11)", async () => {
    const { d, c } = await daemon();
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    await c.request({ type: "setWorkItem", id: workItemId, accountId: 1 });
    await ended(d, c, workItemId);
    const before = c.messages.length;
    expect(await c.request({ type: "renameAccount", id: 1, name: " Office " })).toMatchObject({ type: "done" });
    expect((await c.message("accounts", (m) => m.accounts[1]?.name === "Office")).accounts.map((account) => account.name)).toEqual(["System default", "Office"]);
    expect(c.messages.slice(before).flatMap((m) => (m.type === "done" || m.type === "accounts" ? [m.type] : []))).toEqual(["done", "accounts"]);
    expect(await c.request({ type: "renameAccount", id: 1, name: "" })).toMatchObject({ type: "error", message: "An account needs a name." });
    expect(await c.request({ type: "renameAccount", id: SYSTEM_DEFAULT_ID, name: "Mine" })).toMatchObject({ type: "error", message: "System default keeps its name." });
    expect(await c.request({ type: "renameAccount", id: 9, name: "Other" })).toMatchObject({ type: "error", message: "Owlery keeps no such account." });
    expect(await c.request({ type: "renameAccount", id: 1 })).toMatchObject({ type: "error", message: "An account is renamed by its id and a name." });
    c.send({ type: "readLedger", requestId: 77, workItemId });
    expect((await c.message("ledger", (m) => m.workItemId === workItemId)).entries.map((entry) => entry.account)).toEqual([{ id: 1, name: "Work" }]);
  });

  it("writes back the fields of `accounts.json` it does not know at a rename, in this daemon and in one started again on the file, sends no client one, keeps no file aside for one, and says nothing of one in `ready` (B7, B8)", async () => {
    const runDir = folder();
    const file = join(runDir, "accounts.json");
    const later = { laterField: { a: [1, null] } };
    writeFileSync(file, JSON.stringify({ nextId: 2, defaultId: 1, accounts: [{ id: 1, name: "Work", adapter: "fake", folder: handedFolder("Work"), made: false, ...later }], ...later }));
    for (const name of ["Office", "Home"]) {
      const { d, c, ready } = await daemon({ runDir });
      expect([ready.storeNotice, ready.accounts?.map(({ id }) => id)]).toEqual([undefined, [SYSTEM_DEFAULT_ID, 1]]);
      expect(await c.request({ type: "renameAccount", id: 1, name })).toMatchObject({ type: "done" });
      await c.message("accounts", (m) => m.accounts[1]?.name === name);
      expect(JSON.stringify(c.messages)).not.toContain("laterField");
      expect(JSON.parse(readFileSync(file, "utf8"))).toMatchObject({ ...later, accounts: [{ id: 1, name, ...later }] });
      await d.close();
      expect(readdirSync(runDir).filter((entry) => entry.includes("-unread-"))).toEqual([]);
    }
  });

  it("keeps a repository's and a work item's setting that names an account gone from a file that reads, sends each as none, gives its id to no account added later, says nothing, and gives a setting that names an account it keeps (A21)", async () => {
    const first = await daemon();
    await first.c.request({ type: "addAccount", folder: handedFolder("Work") });
    await first.c.request({ type: "addAccount", folder: handedFolder("Home") });
    const one = await workItemIn(first.c);
    const two = await workItemIn(first.c);
    await first.c.request({ type: "setRepository", id: one.repositoryId, accountId: 2 });
    await first.c.request({ type: "setWorkItem", id: one.workItemId, accountId: 2 });
    await first.c.request({ type: "setRepository", id: two.repositoryId, accountId: 1 });
    await first.d.close();
    // The account 2 is gone from the file, as a person's edit would leave it, and the next id with it.
    const file = join(first.runDir, "accounts.json");
    const kept = JSON.parse(readFileSync(file, "utf8")) as { accounts: { id: number }[] };
    writeFileSync(file, JSON.stringify({ ...kept, nextId: 1, accounts: kept.accounts.filter((account) => account.id !== 2) }));
    const { ready, c } = await daemon({ runDir: first.runDir });
    expect([ready.repositories.map(({ accountId }) => accountId), ready.workItems.find(({ id }) => id === one.workItemId)?.accountId, ready.storeNotice]).toEqual([[null, 1], null, undefined]);
    expect(settings(first.runDir)).toEqual([[2, [2]], [1, [null]]]);
    await c.request({ type: "addAccount", folder: handedFolder("Later") });
    expect((await c.message("accounts")).accounts.map(({ id }) => id)).toEqual([SYSTEM_DEFAULT_ID, 1, 3]);
  });

  it("starts a repository and a work item set to an account under System default where it cannot read `accounts.json`, as the text in `ready` says, and keeps the file (A1)", async () => {
    const { runDir, workItemId } = await setToAccount();
    writeFileSync(join(runDir, "accounts.json"), "{ not json");
    const { ready, d, c } = await daemon({ runDir });
    const kept = readdirSync(runDir).filter((name) => name.startsWith("accounts-unread-"));
    expect(kept.map((name) => readFileSync(join(runDir, name), "utf8"))).toEqual(["{ not json"]);
    expect(ready.storeNotice).toBe(`Owlery could not read its list of accounts, so it kept the file as ${join(runDir, kept[0]!)} and started with System default alone. Nothing in that file was changed. A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again.`);
    expect([ready.accounts?.map(({ id }) => id), ready.defaultAccountId, ready.repositories[0]?.accountId, ready.workItems[0]?.accountId]).toEqual([[SYSTEM_DEFAULT_ID], SYSTEM_DEFAULT_ID, null, null]);
    expect((await ended(d, c, workItemId)).accountId).toBe(SYSTEM_DEFAULT_ID);
  });

  it("keeps the settings that name an account while it cannot read `accounts.json`, and at the start after on a new file that holds an account added meanwhile, sends each as none, and holds them again once the kept file is put back (A16, A17, A18)", async () => {
    const { runDir, repositoryId, workItemId } = await setToAccount();
    const file = join(runDir, "accounts.json");
    const text = readFileSync(file, "utf8");
    chmodSync(file, 0o000);
    const second = await daemon({ runDir });
    const sent = (from: Client): unknown => from.until(() => {
      const inbox = from.messages.findLast((m) => m.type === "inbox");
      const item = inbox?.workItems.find(({ id }) => id === workItemId);
      return item?.pinned === true ? [inbox?.repositories.find(({ id }) => id === repositoryId)?.accountId, item.accountId] : undefined;
    });
    // A change of another setting of the work item, which sends the lists and writes the file.
    await second.c.request({ type: "setWorkItem", id: workItemId, pinned: true });
    expect(await sent(second.c)).toEqual([null, null]);
    expect((await ended(second.d, second.c, workItemId)).accountId).toBe(SYSTEM_DEFAULT_ID);
    await second.c.request({ type: "addAccount", folder: handedFolder("Home") });
    const home = (await second.c.message("accounts")).accounts[1]!.id;
    expect(settings(runDir)).toEqual([[1, [1]]]);
    await second.d.close();

    const third = await daemon({ runDir });
    expect([third.ready.storeNotice, third.ready.accounts?.map(({ id }) => id), third.ready.repositories[0]?.accountId, third.ready.workItems[0]?.accountId]).toEqual([undefined, [SYSTEM_DEFAULT_ID, home], null, null]);
    expect((await ended(third.d, third.c, workItemId)).accountId).toBe(SYSTEM_DEFAULT_ID);
    const later = await workItemIn(third.c);
    await third.c.request({ type: "setWorkItem", id: later.workItemId, accountId: home });
    expect((await ended(third.d, third.c, later.workItemId)).accountId).toBe(home);
    await third.d.close();

    const kept = join(runDir, readdirSync(runDir).find((name) => name.startsWith("accounts-unread-"))!);
    chmodSync(kept, 0o600);
    expect(readFileSync(kept, "utf8")).toBe(text);
    renameSync(kept, file);
    const fourth = await daemon({ runDir });
    expect([fourth.ready.accounts?.map(({ id, name }) => [id, name]), fourth.ready.defaultAccountId]).toEqual([[[SYSTEM_DEFAULT_ID, "System default"], [1, "Work"], [2, "Client"]], 1]);
    expect([fourth.ready.repositories[0]?.accountId, fourth.ready.workItems.map(({ id, accountId }) => [id, accountId])]).toEqual([1, [[workItemId, 1], [later.workItemId, null]]]);
    expect((await ended(fourth.d, fourth.c, workItemId)).accountId).toBe(1);
    // The work item set to "Home" runs under the default, and under no account of the file put back that took its id.
    expect((await ended(fourth.d, fourth.c, later.workItemId)).accountId).toBe(1);
    // The setting made to the account of the replaced file names its id still, so an account added now takes another, and not the id next above it, which the replaced file may have given.
    await fourth.c.request({ type: "addAccount", folder: handedFolder("Third") });
    const ids = (await fourth.c.message("accounts", (m) => m.accounts.length === 4)).accounts.map(({ id }) => id);
    expect([ids.slice(0, 3), ids[3]! >= home + 2 ** 40]).toEqual([[SYSTEM_DEFAULT_ID, 1, 2], true]);
  });

  it("replaces a kept setting with the account a person sets meanwhile, and leaves it at a change of another setting (A19)", async () => {
    const { runDir, repositoryId, workItemId } = await setToAccount();
    writeFileSync(join(runDir, "accounts.json"), "{ not json");
    const { d, c } = await daemon({ runDir });
    await c.request({ type: "addAccount", folder: handedFolder("Home") });
    const home = (await c.message("accounts")).accounts[1]!.id;
    await c.request({ type: "setRepository", id: repositoryId, name: "Renamed" });
    expect(settings(runDir)).toEqual([[1, [1]]]);
    // The work item's own setting reads as none, so its session takes the repository's.
    await c.request({ type: "setRepository", id: repositoryId, accountId: home });
    expect(settings(runDir)).toEqual([[home, [1]]]);
    expect((await ended(d, c, workItemId)).accountId).toBe(home);
    await c.request({ type: "setWorkItem", id: workItemId, accountId: SYSTEM_DEFAULT_ID });
    expect(settings(runDir)).toEqual([[home, [SYSTEM_DEFAULT_ID]]]);
  });

  it("gives an account added where no `accounts.json` stands, nor one kept aside, an id above each that a repository, a work item, a pane's record, one it cannot read among them, and a folder of accounts/ still name (A10)", async () => {
    const { runDir } = await setToAccount();
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { accountId: number; workItems: { accountId: number }[] }[] };
    const record = { id: 1, workItemId: 99, kind: "claude", conversation: "a99099b6-accd-47d0-853b-547820b31e6d", accountId: 3, name: null, colour: null, working: false, endedAt: 1 };
    const names: Record<string, () => void> = {
      repository: () => void (stored.repositories[0]!.accountId = 9),
      "work item": () => void (stored.repositories[0]!.workItems[0]!.accountId = 19),
      "pane's record": () => writeFileSync(join(runDir, "panes.json"), JSON.stringify({ records: [{ ...record, accountId: 29 }] })),
      "pane's record it cannot read": () => writeFileSync(join(runDir, "panes.json"), JSON.stringify({ records: [record, { ...record, id: 2, kind: "another agent", accountId: 39 }] })),
      folder: () => void mkdirSync(join(runDir, "accounts", "49"), { recursive: true }),
    };
    let above = 0;
    for (const [what, name] of Object.entries(names)) {
      above += 10;
      name();
      writeFileSync(file, JSON.stringify(stored));
      rmSync(join(runDir, "accounts.json"));
      const { d, c } = await daemon({ runDir });
      await c.request({ type: "addAccount", folder: handedFolder("Home") });
      expect((await c.message("accounts")).accounts.map(({ id }) => id), what).toEqual([SYSTEM_DEFAULT_ID, above]);
      await d.close();
    }
  });

  it("removes an account handed over by its folder without signing it out, and leaves the folder and every file in it (the removing half of scenario 7)", async () => {
    const { cli, calls } = authStandIn();
    const { d, c } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => ownFolder()) }) });
    const handed = handedFolder();
    mkdirSync(join(handed, "projects"));
    writeFileSync(join(handed, "projects", "a.jsonl"), "{}\n");
    const before = contents(handed);
    await c.request({ type: "addAccount", folder: handed });
    const { workItemId } = await workItemIn(c);
    await ended(d, c, workItemId, 1);
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "done" });
    expect((await c.message("accounts", (m) => m.accounts.length === 1)).accounts).toEqual([{ ...SYSTEM_DEFAULT, conversations: null }]);
    expect(contents(handed)).toEqual(before);
    // The add asked the CLI of the folder's login, and nothing signed it out.
    expect(calls()).toEqual([`auth status|${handed}`]);
  });

  it("names an account handed over by the email of the login its folder holds and keeps it signed in, and one whose folder holds none, or whose login the CLI could not say of, by the folder's last name, changing nothing in the folder (scenario G and scope item 6)", async () => {
    const { cli, calls } = authStandIn();
    const stand = loginsOf(cli, () => null);
    const unsaid = handedFolder("Unsaid");
    const { c } = await daemon({ roleAdapter: fakeAdapter({ logins: { ...stand, status: (at) => (at === unsaid ? Promise.reject(new Error("claude auth status did not finish.")) : stand.status(at)) } }) });
    const signed = handedFolder("Signed");
    writeFileSync(join(signed, ".stand-in-login"), "");
    const bare = handedFolder("Bare");
    const before = [contents(signed), contents(bare), contents(unsaid)];
    for (const at of [signed, bare, unsaid]) expect(await c.request({ type: "addAccount", folder: at })).toMatchObject({ type: "done" });
    expect((await c.until(() => firstListing(c, 1))).accounts[1]).toEqual({ id: 1, name: "stand-in@example.com", made: false, folder: signed, signedIn: true, loginEndsAt: Date.parse("2099-12-31T09:30:00.000Z"), limits: [], refresh: null, keyed: null, forecasts: [], conversations: null });
    expect((await c.until(() => firstListing(c, 2))).accounts[2]).toMatchObject({ id: 2, name: "Bare", made: false, signedIn: false, loginEndsAt: null });
    expect((await c.until(() => firstListing(c, 3))).accounts[3]).toMatchObject({ id: 3, name: "Unsaid", made: false, signedIn: null, loginEndsAt: null });
    expect([contents(signed), contents(bare), contents(unsaid)]).toEqual(before);
    // A folder the store refuses is refused before the CLI is asked of it, and one named with a slash at its end is asked of, and kept, without the slash.
    for (const at of ["Signed", join(bare, "missing"), signed]) expect(await c.request({ type: "addAccount", folder: at })).toMatchObject({ type: "error" });
    const slashed = handedFolder("Slashed");
    expect(await c.request({ type: "addAccount", folder: `${slashed}/` })).toMatchObject({ type: "done" });
    expect((await c.until(() => firstListing(c, 4))).accounts[4]).toMatchObject({ id: 4, name: "Slashed", folder: slashed });
    expect(calls()).toEqual([`auth status|${signed}`, `auth status|${bare}`, `auth status|${slashed}`]);
    // An adapter that signs no account in asks nothing, and names the account by its folder with its sign-in not read.
    const plain = await daemon();
    expect(await plain.c.request({ type: "addAccount", folder: handedFolder("Plain") })).toMatchObject({ type: "done" });
    expect((await plain.c.until(() => firstListing(plain.c, 1))).accounts[1]).toMatchObject({ name: "Plain", signedIn: null });
  });
});

describe("a refresh of an account's usage", () => {
  it("starts on the press one session under the account's folder, with no role, as a refresh, in the daemon's empty folder, keeps the values it hands over with their time in accounts.json, says the refresh ran and then how it ended with its cost, and writes nothing of it in the ledger or the account's folder; System default's runs under the folder the adapter finds (scenario 15)", async () => {
    let now = 1_000_000;
    const limits = [{ status: "near", used: 0.42, resetsAt: 2_000_000, window: "five_hour" }] as const;
    const { adapter, started } = noted(fakeAdapter({ limits: (_prompt, _role, refresh) => (refresh ? [...limits] : []), usage: () => ({ costUsd: 0.003, converted: true, models: [] }) }));
    const { c, ready, runDir } = await daemon({ roleAdapter: adapter, now: () => now });
    expect(ready).toMatchObject({ refreshesUsage: true });
    const work = handedFolder("Work");
    await c.request({ type: "addAccount", folder: work });
    const from = c.messages.length;
    now = 1_500_000;
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "done" });
    expect((await accountsAfter(c, from, 1, (account) => account.refresh !== null)).accounts[1]?.refresh).toEqual({ state: "running", startedAt: 1_500_000 });
    const ended = (await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended")).accounts[1];
    // The refresh's turn reported a converted cost, so the account is kept as no key's.
    expect(ended).toMatchObject({ limits: [{ ...limits[0], at: 1_500_000 }], refresh: { state: "ended", at: 1_500_000, handed: 1, usage: { costUsd: 0.003, converted: true, models: [] }, error: null }, keyed: false });
    expect(started).toEqual([{ prompt: REFRESH_PROMPT, cwd: join(runDir, "accounts", "refresh"), refresh: true, accountDir: work }]);
    expect(readdirSync(join(runDir, "accounts", "refresh"))).toEqual([]);
    expect(new AccountStore(runDir).listed()[1]?.limits).toEqual([{ ...limits[0], at: 1_500_000 }]);
    expect(contents(work)).toEqual({ "settings.json": "{}\n" });
    expect(existsSync(join(runDir, "ledger.jsonl"))).toBe(false);
    // System default has no folder: its session is given none, and runs under the one the adapter's agent finds.
    expect(await c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "done" });
    await accountsAfter(c, from, SYSTEM_DEFAULT_ID, (account) => account.refresh?.state === "ended");
    expect(started[1]).toEqual({ prompt: REFRESH_PROMPT, cwd: join(runDir, "accounts", "refresh"), refresh: true });
  });

  it("says where the CLI handed over no value, that a refresh which gives no result within its limit was stopped, and why a refresh failed, keeping no number of any; and refuses a call its session asks for (scenario 15)", async () => {
    // A session that asks for a call is told no, and goes on to its result.
    const { c } = await daemon({ roleAdapter: fakeAdapter({ usage: () => null, asks: () => [{ tool: "Bash", action: "run", path: null, text: "ls" }] }) });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const from = c.messages.length;
    await c.request({ type: "refreshUsage", id: 1 });
    expect((await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended")).accounts[1]).toMatchObject({ limits: [], refresh: { state: "ended", handed: 0, usage: null, error: null } });
    const slow = await daemon({ roleAdapter: fakeAdapter({ delayMs: 2000, limits: () => [{ status: "ok", used: 0.1, resetsAt: null, window: null }] }), refreshLimitMs: 100 });
    const later = slow.c.messages.length;
    await slow.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID });
    expect((await accountsAfter(slow.c, later, SYSTEM_DEFAULT_ID, (account) => account.refresh?.state === "ended")).accounts[0]).toMatchObject({ limits: [], refresh: { state: "ended", handed: 0, error: "The refresh gave no result within a minute and was stopped." } });
    for (const [fail, error] of [
      ["result", "the fake adapter was told to fail"],
      ["exit", "The refresh's session exited with code 1 and gave no result."],
      ["start", "the fake adapter was told not to start"],
    ] as const) {
      const failing = await daemon({ roleAdapter: fakeAdapter({ fail }) });
      const at = failing.c.messages.length;
      expect(await failing.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "done" });
      expect((await accountsAfter(failing.c, at, SYSTEM_DEFAULT_ID, (account) => account.refresh?.state === "ended")).accounts[0]?.refresh).toMatchObject({ handed: 0, error });
    }
  });

  it("says that a refresh failed by the signal, and names no exit code, where a signal ended the process of its CLI before a result", async () => {
    const kept = folder("signalled");
    const cli = standIn(join(kept, "cli"), "kill -KILL $$");
    const shell = standIn(join(kept, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${cli}' '/usr/bin:/bin'`);
    const { c } = await daemon({ roleAdapter: claudeAdapter({ SHELL: shell, HOME: kept }) });
    const from = c.messages.length;
    expect(await c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "done" });
    expect((await accountsAfter(c, from, SYSTEM_DEFAULT_ID, (account) => account.refresh?.state === "ended")).accounts[0]?.refresh).toMatchObject({ handed: 0, error: "The signal SIGKILL ended the refresh's session before it gave a result." });
  });

  it("keeps the values every headless session of an account hands over, so the account shows them with no refresh, and keeps them for the account the session started under (scope item 13)", async () => {
    let now = 7_000;
    const { d, c } = await daemon({ roleAdapter: fakeAdapter({ limits: () => [{ status: "ok", used: 0.25, resetsAt: null, window: "seven_day" }] }), now: () => now });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    const from = c.messages.length;
    now = 9_000;
    await ended(d, c, workItemId, 1);
    expect((await accountsAfter(c, from, 1, (account) => account.limits.length > 0)).accounts.map((account) => account.limits)).toEqual([[], [{ status: "ok", used: 0.25, resetsAt: null, window: "seven_day", at: 9_000 }]]);
    expect(c.messages.slice(from).some((m) => m.type === "accounts" && m.accounts.some((account) => account.refresh !== null))).toBe(false);
  });
});

describe("when an account's window would reach its limit", () => {
  const HOUR = 60 * 60_000;
  const RESETS = 10 * HOUR;
  const forecastAt = (from: number, at: number, used: number, reachesAt: number) => ({ window: "five_hour", from, at, used, perHour: expect.any(Number) as number, reachesAt: expect.closeTo(reachesAt, 3) as number, resetsAt: RESETS });

  it("keeps the values two refreshes hand over at two readings of the daemon's clock in accounts.json, and a daemon started again on the run folder reads them and sends the forecast with the account (the issue's first Done when item, S5, S8)", async () => {
    let now = HOUR;
    let used = 0.2;
    const { d, c, runDir } = await daemon({ roleAdapter: fakeAdapter({ limits: (_prompt, _role, refresh) => (refresh ? [{ status: "ok", used, resetsAt: RESETS, window: "five_hour" }] : []) }), now: () => now });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const refreshed = async (): Promise<void> => {
      const from = c.messages.length;
      expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "done" });
      await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended");
    };
    await refreshed();
    now = 3 * HOUR;
    used = 0.4;
    const from = c.messages.length;
    await refreshed();
    // 20% over two hours, 10% an hour: the rest, 60%, takes six hours from the newest value.
    const forecast = forecastAt(HOUR, 3 * HOUR, 0.4, 9 * HOUR);
    expect((await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended")).accounts.map((account) => account.forecasts)).toEqual([[], [forecast]]);
    await d.close();
    const written = JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")) as { accounts: { history: unknown }[] };
    expect(written.accounts[0]?.history).toEqual([
      { status: "ok", used: 0.2, resetsAt: RESETS, window: "five_hour", at: HOUR },
      { status: "ok", used: 0.4, resetsAt: RESETS, window: "five_hour", at: 3 * HOUR },
    ]);
    const again = await daemon({ runDir, now: () => now });
    expect(again.ready.accounts?.map((account) => account.forecasts)).toEqual([[], [forecast]]);
  });

  it("joins the values a headless session and a refresh of one account hand over in one history, in the order they arrived, and sends the forecast read from the first and the newest (S8)", async () => {
    let now = HOUR;
    let used = 0.1;
    const { d, c } = await daemon({ roleAdapter: fakeAdapter({ limits: () => [{ status: "ok", used, resetsAt: RESETS, window: "five_hour" }] }), now: () => now });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    await ended(d, c, workItemId, 1);
    now = 2 * HOUR;
    used = 0.2;
    const from = c.messages.length;
    await c.request({ type: "refreshUsage", id: 1 });
    await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended");
    now = 3 * HOUR;
    used = 0.5;
    const later = c.messages.length;
    await ended(d, c, workItemId, 1);
    // 40% over two hours, 20% an hour: the rest, 50%, takes two and a half hours from the newest value.
    expect((await accountsAfter(c, later, 1, (account) => account.limits[0]?.at === 3 * HOUR)).accounts[1]?.forecasts).toEqual([forecastAt(HOUR, 3 * HOUR, 0.5, 5.5 * HOUR)]);
  });
});

describe("how an account's login is billed, and whether the agent hands over values", () => {
  it("keeps under the session's account whether its turn reported a cost billed to the login, sends it to every client and writes it in accounts.json, turns it at a later converted cost, and changes nothing at a turn that reported no usage (H2, H3, the daemon's part of scenario 5)", async () => {
    let usage: Usage | null = { costUsd: 0.02, converted: false, models: [] };
    const { d, c, runDir } = await daemon({ roleAdapter: fakeAdapter({ usage: () => usage }) });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    const from = c.messages.length;
    await ended(d, c, workItemId, 1);
    expect((await accountsAfter(c, from, 1, (account) => account.keyed !== null)).accounts.map((account) => account.keyed)).toEqual([null, true]);
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([null, true]);
    usage = null;
    await ended(d, c, workItemId, 1);
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([null, true]);
    usage = { costUsd: 0.02, converted: true, models: [] };
    const later = c.messages.length;
    await ended(d, c, workItemId, 1);
    expect((await accountsAfter(c, later, 1, (account) => account.keyed === false)).accounts.map((account) => account.keyed)).toEqual([null, false]);
    expect(new AccountStore(runDir).listed().map((account) => account.keyed)).toEqual([null, false]);
  });

  it("tells every client whether the role adapter's sessions hand over limit values, in `ready` and in each `accounts`, and false for an adapter that does not declare `limits` (H4, the daemon's part of scenario 6)", async () => {
    const handing = await daemon();
    expect(handing.ready).toMatchObject({ refreshesUsage: true, handsLimits: true });
    const { c, ready } = await daemon({ roleAdapter: fakeAdapter({ features: ["role-tools", "permission-requests", "accounts", "limit-refresh"] }) });
    expect(ready).toMatchObject({ refreshesUsage: true, handsLimits: false });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    expect(await c.message("accounts")).toMatchObject({ refreshesUsage: true, handsLimits: false });
  });
});
