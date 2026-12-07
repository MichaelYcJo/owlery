// layer: pty
// The accounts as the daemon keeps them (`src/daemon/daemon-accounts.ts`): the account
// each session launches under, and a refresh of an account's usage. Each case
// starts a daemon.
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { AccountLogins, RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { AccountStore } from "../src/daemon/accounts";
import { REFRESH_PROMPT } from "../src/daemon/daemon-accounts";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { ServerMessage } from "../src/shared/protocol";
import { type Account, SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { added, cleanups, client, type Client, contents, daemon, ended, folder, handedFolder, PROOFER, SYSTEM_DEFAULT, workItemIn } from "./accounts-cases";
import { pause } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The fake's answer to a proofer, with the paragraph the daemon appends to its prompt to name the scratch folder taken off the quoted prompt: what a case of accounts reads is the config folder after it. */
const withoutScratch = (answer: string): string => answer.replace(/\n\nYour scratch folder is [^"]*"/u, '"');

/** An adapter that notes the options of each start, and starts the fake adapter's session. */
function noted(inner: RoleAdapter = fakeAdapter()): { adapter: RoleAdapter; started: object[] } {
  const started: object[] = [];
  return { adapter: { ...inner, start: (options, listener) => (started.push(options), inner.start(options, listener)) }, started };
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
    const listed = [{ ...SYSTEM_DEFAULT, conversations: null }, { id: 1, name: "Work", made: false, folder: work, signedIn: null, loginEndsAt: null, limits: [], refresh: null, conversations: null }];
    expect(await c.message("accounts")).toEqual({ type: "accounts", accounts: listed, defaultAccountId: SYSTEM_DEFAULT_ID, refreshesUsage: true });
    await c.request({ type: "setDefaultAccount", id: 1 });
    expect(await c.message("accounts", (m) => m.defaultAccountId === 1)).toEqual({ type: "accounts", accounts: listed, defaultAccountId: 1, refreshesUsage: true });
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
    for (const shape of [{}, { folder: 7 }, { cols: 80 }, { cols: "80", rows: 24 }]) expect(await c.request({ type: "addAccount", ...shape })).toMatchObject({ type: "error", message: "An account is added with the absolute path of its folder where the person hands one over, and otherwise with the size of its sign-in pane." });
    expect(existsSync(join(runDir, "accounts"))).toBe(false);
    expect(await c.request({ type: "setDefaultAccount", id: 9 })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(await c.request({ type: "setRepository", id: repositoryId, accountId: 9, name: "Renamed" })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(await c.request({ type: "setWorkItem", id: workItemId, accountId: 9, pinned: true })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(await c.request({ type: "setWorkItem", id: workItemId, accountId: "1" })).toMatchObject({ type: "error", message: "An account is named by its id, or null for none." });
    await expect(d.startRoleSession(workItemId, "Q", PROOFER, 9)).rejects.toThrow("No account 9 is kept.");
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")).accounts).toHaveLength(1);
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0];
    expect(stored).toMatchObject({ name: null, accountId: null });
    expect(stored.workItems[0]).toMatchObject({ pinned: false, accountId: null });
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
  });

  it("gives the folder only to an adapter that declares accounts: one that does not launches the session under none, whatever the nearest setting names, so it carries no account, its ledger entry names none, and its limit values are kept as System default's (scope item 8)", async () => {
    const limit = { status: "ok", used: 0.1, resetsAt: null, window: "five_hour" } as const;
    const { adapter, started } = noted(fakeAdapter({ features: ["role-tools", "permission-requests"], limits: () => [limit] }));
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
    expect(await c.request({ type: "renameAccount", id: 9, name: "Other" })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(await c.request({ type: "renameAccount", id: 1 })).toMatchObject({ type: "error", message: "An account is renamed by its id and a name." });
    c.send({ type: "readLedger", requestId: 77, workItemId });
    expect((await c.message("ledger", (m) => m.workItemId === workItemId)).entries.map((entry) => entry.account)).toEqual([{ id: 1, name: "Work" }]);
  });

  it("launches a pane under the session's own account, then the work item's, then the repository's, then the default, names that account on the pane, gives the pane's command that account's folder, and under System default no folder of an account, and refuses a start that names an account it keeps none of, starting nothing (the pane's half of scenarios 2 and 4)", async () => {
    const asked: { kind: string; accountDir: string | null }[] = [];
    const { c } = await daemon({
      roleAdapter: fakeAdapter({ defaultLoginFolder: "/Users/person/.claude" }),
      commandFor: (kind, _id, start) => {
        asked.push({ kind, accountDir: start.accountDir });
        return { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} };
      },
    });
    const work = handedFolder("Work");
    const home = handedFolder("Home");
    await c.request({ type: "addAccount", folder: work });
    await c.request({ type: "addAccount", folder: home });
    const { workItemId, repositoryId } = await workItemIn(c);
    const started = async (kind: "shell" | "claude", accountId?: number) => {
      const requestId = 500 + asked.length;
      c.send({ type: "start", kind, cols: 80, rows: 24, requestId, workItemId, ...(accountId === undefined ? {} : { accountId }) });
      return (await c.message("started", (m) => m.requestId === requestId)).session;
    };
    await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
    expect((await started("claude")).accountId).toBe(1);
    await c.request({ type: "setWorkItem", id: workItemId, accountId: 2 });
    expect((await started("shell")).accountId).toBe(2);
    expect((await started("claude", SYSTEM_DEFAULT_ID)).accountId).toBe(SYSTEM_DEFAULT_ID);
    expect((await started("claude", 1)).accountId).toBe(1);
    expect(asked).toEqual([
      // The pane the work item was created with, under the default.
      { kind: "shell", accountDir: null },
      { kind: "claude", accountDir: work },
      { kind: "shell", accountDir: home },
      { kind: "claude", accountDir: null },
      { kind: "claude", accountDir: work },
    ]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 900, workItemId, accountId: 9 });
    expect(await c.message("error", (m) => m.requestId === 900)).toMatchObject({ message: "No account 9 is kept." });
    expect(asked).toHaveLength(5);
  });

  it("launches a pane of a kind that declares no accounts under none, whatever the nearest setting names, and names no account on it", async () => {
    const asked: { kind: string; accountDir: string | null }[] = [];
    const { c } = await daemon({
      paneKinds: [{ ...PANE_KINDS[0]!, accounts: false }, PANE_KINDS[1]!],
      roleAdapter: fakeAdapter({ defaultLoginFolder: "/Users/person/.claude" }),
      commandFor: (kind, _id, start) => {
        asked.push({ kind, accountDir: start.accountDir });
        return { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} };
      },
    });
    const work = handedFolder("Work");
    await c.request({ type: "addAccount", folder: work });
    const { workItemId, repositoryId } = await workItemIn(c);
    await c.request({ type: "setRepository", id: repositoryId, accountId: 1 });
    for (const [requestId, kind] of [[601, "shell"], [602, "claude"]] as const) c.send({ type: "start", kind, cols: 80, rows: 24, requestId, workItemId });
    const shell = (await c.message("started", (m) => m.requestId === 601)).session;
    const claude = (await c.message("started", (m) => m.requestId === 602)).session;
    expect([shell.accountId, claude.accountId]).toEqual([null, 1]);
    expect(asked.slice(-2)).toEqual([
      { kind: "shell", accountDir: null },
      { kind: "claude", accountDir: work },
    ]);
  });

  it("clears at its start a repository's and a work item's setting that names an account it keeps none of, so an account added later under a freed id takes no setting, and keeps a setting that names one it keeps", async () => {
    const first = await daemon();
    await first.c.request({ type: "addAccount", folder: handedFolder("Work") });
    await first.c.request({ type: "addAccount", folder: handedFolder("Home") });
    const one = await workItemIn(first.c);
    const two = await workItemIn(first.c);
    await first.c.request({ type: "setRepository", id: one.repositoryId, accountId: 1 });
    await first.c.request({ type: "setWorkItem", id: one.workItemId, accountId: 1 });
    await first.c.request({ type: "setRepository", id: two.repositoryId, accountId: 2 });
    await first.d.close();
    // The account 1 is gone from the file, as a person's edit or an older build's would leave it.
    const file = join(first.runDir, "accounts.json");
    const kept = JSON.parse(readFileSync(file, "utf8")) as { accounts: { id: number }[] };
    writeFileSync(file, JSON.stringify({ ...kept, nextId: 1, accounts: kept.accounts.filter((account) => account.id !== 1) }));
    const second = await daemon({ runDir: first.runDir });
    const [repositoryOne, repositoryTwo] = second.ready.repositories;
    expect([repositoryOne?.accountId, repositoryTwo?.accountId]).toEqual([null, 2]);
    expect(second.ready.workItems.find((item) => item.id === one.workItemId)?.accountId).toBeNull();
    const stored = JSON.parse(readFileSync(join(first.runDir, "repositories.json"), "utf8")).repositories;
    expect(stored.map((repository: { accountId: unknown }) => repository.accountId)).toEqual([null, 2]);
    expect(stored[0].workItems[0].accountId).toBeNull();
  });
});

describe("a refresh of an account's usage", () => {
  /** The accounts message after `from` in which `where` holds of the account `id`. */
  const accountsAfter = (c: Client, from: number, id: number, where: (account: Account) => boolean) => c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "accounts" }> => m.type === "accounts" && m.accounts.some((account) => account.id === id && where(account))));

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
    expect(ended).toMatchObject({ limits: [{ ...limits[0], at: 1_500_000 }], refresh: { state: "ended", at: 1_500_000, handed: 1, usage: { costUsd: 0.003, converted: true, models: [] }, error: null } });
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

  it("gives a folder Owlery made its missing names before the refresh starts, refuses through an adapter that declares no accounts a refresh of a named account and runs one of System default with no folder, and stops a refresh that runs at the daemon's close (scope item 13)", async () => {
    const furnished: string[] = [];
    const logins: AccountLogins = { furnish: (at) => void furnished.push(at), signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), status: () => Promise.resolve({ signedIn: true, loginEndsAt: null, name: "made@example.com" }), signOut: () => Promise.resolve() };
    const { adapter, started } = noted(fakeAdapter({ logins }));
    const { c, runDir } = await daemon({ roleAdapter: adapter });
    expect((await added(c)).ended).toMatchObject({ accountId: 1 });
    furnished.length = 0;
    const from = c.messages.length;
    await c.request({ type: "refreshUsage", id: 1 });
    await accountsAfter(c, from, 1, (account) => account.refresh?.state === "ended");
    expect(furnished).toEqual([join(runDir, "accounts", "1")]);
    expect(started).toEqual([expect.objectContaining({ refresh: true, accountDir: join(runDir, "accounts", "1") })]);
    const bare = noted(fakeAdapter({ features: ["limit-refresh"] }));
    const plain = await daemon({ roleAdapter: bare.adapter });
    await plain.c.request({ type: "addAccount", folder: handedFolder("Work") });
    expect(await plain.c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: "The fake adapter launches no session under an account's folder, so it refreshes the usage of System default alone." });
    const at = plain.c.messages.length;
    await plain.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID });
    await accountsAfter(plain.c, at, SYSTEM_DEFAULT_ID, (account) => account.refresh?.state === "ended");
    expect(bare.started).toEqual([{ prompt: REFRESH_PROMPT, cwd: join(plain.runDir, "accounts", "refresh"), refresh: true }]);
    let [starts, stops] = [0, 0];
    const slow = fakeAdapter({ delayMs: 5000 });
    const held = await daemon({ roleAdapter: { ...slow, start: async (options, listener) => {
      const run = await slow.start(options, listener);
      starts += 1;
      return { ...run, stop: () => ((stops += 1), run.stop()) };
    } } });
    await held.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID });
    await held.c.until(() => (starts === 1 && stops === 0 ? true : undefined));
    await held.d.close();
    expect(stops).toBe(1);
  });

  it("refuses with its reason, and starts nothing, a refresh while a pane or a working session runs under the account or a refresh of it runs, for an id it keeps none of, and through an adapter that declares no refresh; and starts none at the daemon's start, at a client's hello, or as the daemon's clock passes an hour with no press (scenario 15)", async () => {
    let now = 1_000_000;
    const { adapter, started } = noted(fakeAdapter({ delayMs: 300 }));
    const { d, c, url } = await daemon({ roleAdapter: adapter, now: () => now });
    await c.request({ type: "addAccount", folder: handedFolder("Work") });
    const { workItemId } = await workItemIn(c);
    await client(url).then((other) => other.message("ready"));
    now += 60 * 60_000;
    // A wait that measures time on purpose: a refresh the clock's passing hour started would have started within it.
    await pause(300, "a refresh the clock's hour started");
    expect(started).toEqual([]);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 910, workItemId, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 910)).session;
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: 'The usage of "Work" is not refreshed while something runs under it, which hands over its values itself: the Claude Code pane in "A work item".' });
    c.send({ type: "close", id: pane.id });
    await c.message("inbox", (m) => !m.sessions.some((session) => session.id === pane.id));
    const session = await d.startRoleSession(workItemId, "Who am I?", PROOFER, 1);
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: `The usage of "Work" is not refreshed while something runs under it, which hands over its values itself: the proofer's session in "A work item".` });
    await c.message("headless", (m) => m.headless.id === session.id && m.headless.state !== "working");
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "done" });
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: 'The usage of "Work" is being refreshed already.' });
    // A refresh runs under its account, so the account is not removed meanwhile.
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "error", message: '"Work" is not removed while something runs under it: a refresh of its usage.' });
    expect(await c.request({ type: "refreshUsage", id: 9 })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(started.filter((options) => "refresh" in options)).toHaveLength(1);
    const plain = await daemon({ roleAdapter: fakeAdapter({ features: ["role-tools", "permission-requests", "accounts"] }) });
    expect(plain.ready).toMatchObject({ refreshesUsage: false });
    expect(await plain.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "error", message: "The fake adapter does not refresh an account's usage." });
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
