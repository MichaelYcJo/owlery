// layer: pty
// The accounts Owlery makes (`src/daemon/daemon-accounts.ts`): an account added with
// or without a folder, its sign-in in a pane, its name, its removal, and the
// folders whose first sign-in had not ended when the daemon stopped. Each case
// starts a daemon.
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { LoginStatus } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { AccountStore } from "../src/daemon/accounts";
import type { ServerMessage } from "../src/shared/protocol";
import { SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { added, authStandIn, cleanups, client, type Client, contents, daemon, ended, handedFolder, linksIn, loginsOf, ownFolder, PROOFER, SYSTEM_DEFAULT, workItemIn } from "./accounts-cases";
import { pause } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The accounts message that first lists the account `id`, and nothing while none has. */
function firstListing(c: Client, id: number): Extract<ServerMessage, { type: "accounts" }> | undefined {
  return c.messages.find((m): m is Extract<ServerMessage, { type: "accounts" }> => m.type === "accounts" && m.accounts.some((account) => account.id === id));
}

/** What the daemon says where the sign-in of a folder it made ends with no login. */
const NO_LOGIN = "The sign-in ended with no login, so no account was added.";

describe("the accounts Owlery makes", () => {
  it("adds an account with no folder: the daemon makes its folder in the run folder, links the person's names into it once the adapter knows the person's folder and again before each launch under it, and changes nothing of the person's folder; an adapter that signs no account in is refused one (scenario 5)", async () => {
    const own = ownFolder();
    const before = contents(own);
    let known: string | null = null;
    const { cli } = authStandIn();
    const { d, c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => known) }) });
    expect((await added(c)).ended).toMatchObject({ accountId: 1 });
    const early = join(runDir, "accounts", "1");
    // The lookup had not answered, so no link was made.
    expect(linksIn(early)).toEqual({});
    known = own;
    expect((await added(c)).ended).toMatchObject({ accountId: 2 });
    const work = join(runDir, "accounts", "2");
    const linked = { "CLAUDE.md": join(own, "CLAUDE.md"), "history.jsonl": join(own, "history.jsonl"), projects: join(own, "projects"), "settings.json": join(own, "settings.json"), skills: join(own, "skills") };
    expect(linksIn(work)).toEqual(linked);
    const sent = await c.message("accounts", (m) => m.accounts.length === 3);
    const login = { signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z") };
    expect(sent.accounts.slice(1)).toEqual([
      { id: 1, name: "stand-in@example.com", made: true, folder: early, ...login, limits: [], refresh: null, conversations: null },
      { id: 2, name: "stand-in@example.com (2)", made: true, folder: work, ...login, limits: [], refresh: null, conversations: realpathSync(join(own, "projects")) },
    ]);
    rmSync(join(work, "skills"));
    const { workItemId } = await workItemIn(c);
    await ended(d, c, workItemId, 2);
    expect(linksIn(work)).toEqual(linked);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 800, workItemId, accountId: 1 });
    await c.message("started", (m) => m.requestId === 800);
    expect(linksIn(early)).toEqual(linked);
    expect(contents(own)).toEqual(before);
    const plain = await daemon();
    expect(await plain.c.request({ type: "addAccount", cols: 80, rows: 24 })).toMatchObject({ type: "error", message: "This agent signs no account in here, so Owlery makes no folder for one. Use an existing folder." });
    expect(existsSync(join(plain.runDir, "accounts"))).toBe(false);
    // An agent the adapter cannot find starts no sign-in, and the folder made for it is removed with its id.
    const lost = await daemon({ roleAdapter: fakeAdapter({ logins: { ...loginsOf(cli, () => null), signIn: () => Promise.reject(new Error("claude was not found by the login shell (/bin/zsh)")) } }) });
    expect(await lost.c.request({ type: "addAccount", cols: 80, rows: 24 })).toMatchObject({ type: "error", message: "claude was not found by the login shell (/bin/zsh)" });
    expect(readdirSync(join(lost.runDir, "accounts"))).toEqual([]);
    expect(JSON.parse(readFileSync(join(lost.runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [] });
  });

  it("signs an account in in a pane of no work item that runs the CLI's own sign-in under the account's folder, in the environment the adapter names and no variable of the daemon's own, and at the pane's end and at a request reads whether a login stands and when it ends (scenario 6)", async () => {
    const { cli, here, calls } = authStandIn();
    // A variable of the daemon's own environment, as a token a terminal exported would be, never reaches the sign-in.
    process.env.OWLERY_DAEMON_ONLY = "inherited";
    cleanups.push(() => {
      delete process.env.OWLERY_DAEMON_ONLY;
    });
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    // The add's own sign-in is such a pane.
    const { pane: adding } = await added(c);
    expect(adding).toMatchObject({ kind: "shell", alive: true, workItemId: null, accountId: 1, signsIn: 1 });
    const work = join(runDir, "accounts", "1");
    expect(calls()).toEqual([`auth login|${work}`, `auth status|${work}`]);
    const given = readFileSync(join(here, "login-env"), "utf8").split("\n");
    expect([given.includes(`CLAUDE_CONFIG_DIR=${work}`), given.some((line) => line.startsWith("OWLERY_DAEMON_ONLY="))]).toEqual([true, false]);
    expect(await c.request({ type: "renameAccount", id: 1, name: "Work" })).toMatchObject({ type: "done" });
    // Signed out outside Owlery, which the daemon learns at the person's request.
    rmSync(join(work, ".stand-in-login"));
    expect(await c.request({ type: "readSignIn", id: 1 })).toMatchObject({ type: "done" });
    expect((await c.message("accounts", (m) => m.accounts[1]?.signedIn === false)).accounts[1]).toMatchObject({ name: "Work", signedIn: false, loginEndsAt: null });
    /** The first accounts message after `from` whose account 1 is signed in as `signedIn` says. */
    const accountAfter = (from: number, signedIn: boolean) => c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "accounts" }> => m.type === "accounts" && m.accounts[1]?.signedIn === signedIn));
    const before = c.messages.length;
    c.send({ type: "signIn", requestId: 700, id: 1, cols: 80, rows: 24 });
    const pane = (await c.message("started", (m) => m.requestId === 700)).session;
    expect(pane).toMatchObject({ kind: "shell", alive: true, workItemId: null, accountId: 1, signsIn: 1 });
    const signed = await accountAfter(before, true);
    // A later sign-in keeps the name the person gave the account.
    expect(signed.accounts[1]).toEqual({ id: 1, name: "Work", made: true, folder: work, signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), limits: [], refresh: null, conversations: null });
    await c.message("inbox", (m) => m.sessions.some((session) => session.id === pane.id && !session.alive));
    expect(calls().slice(2)).toEqual([`auth status|${work}`, `auth login|${work}`, `auth status|${work}`]);
    rmSync(join(work, ".stand-in-login"));
    writeFileSync(join(here, "refuse-login"), "");
    const refused = c.messages.length;
    c.send({ type: "signIn", requestId: 701, id: 1, cols: 80, rows: 24 });
    expect((await c.message("started", (m) => m.requestId === 701)).session).toMatchObject({ workItemId: null, accountId: 1, signsIn: 1 });
    expect((await accountAfter(refused, false)).accounts[1]).toMatchObject({ name: "Work", signedIn: false, loginEndsAt: null });
    rmSync(join(here, "refuse-login"));
    writeFileSync(join(here, "hold-login"), "");
    c.send({ type: "signIn", requestId: 702, id: 1, cols: 80, rows: 24 });
    const held = (await c.message("started", (m) => m.requestId === 702)).session;
    expect(await c.request({ type: "signIn", id: 1, cols: 80, rows: 24 })).toMatchObject({ type: "error", message: 'A sign-in of "Work" is open already.' });
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "error", message: '"Work" is not removed while something runs under it: its sign-in pane.' });
    rmSync(join(here, "hold-login"));
    await c.message("inbox", (m) => m.sessions.some((session) => session.id === held.id && !session.alive));
    for (const [id, refusal] of [
      [SYSTEM_DEFAULT_ID, "System default is signed in with the agent in a terminal of your own."],
      [9, "No account 9 is kept."],
    ] as const) {
      expect(await c.request({ type: "signIn", id, cols: 80, rows: 24 })).toMatchObject({ type: "error", message: refusal });
      expect(await c.request({ type: "readSignIn", id })).toMatchObject({ type: "error", message: refusal });
    }
    const plain = await daemon();
    await plain.c.request({ type: "addAccount", folder: handedFolder() });
    expect(await plain.c.request({ type: "signIn", id: 1, cols: 80, rows: 24 })).toMatchObject({ type: "error", message: "This agent signs no account in here." });
    expect(await plain.c.request({ type: "readSignIn", id: 1 })).toMatchObject({ type: "error", message: "This agent signs no account in here." });
  });

  it("removes an account Owlery made that settings name: signs its folder out through the CLI, removes the folder with its links, clears each repository's and work item's setting that named it and a default that named it, and changes nothing of the person's folder (scenario 13)", async () => {
    const own = ownFolder();
    const before = contents(own);
    const { cli, calls } = authStandIn();
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => own) }), commitPollMs: 3_600_000 });
    await added(c);
    await added(c);
    const work = join(runDir, "accounts", "1");
    const home = join(runDir, "accounts", "2");
    const loggedOut = (): string[] => calls().filter((call) => call.startsWith("auth logout"));
    expect(Object.keys(linksIn(work))).toHaveLength(5);
    const one = await workItemIn(c);
    const two = await workItemIn(c);
    await c.request({ type: "setDefaultAccount", id: 1 });
    await c.request({ type: "setRepository", id: one.repositoryId, accountId: 1 });
    await c.request({ type: "setWorkItem", id: one.workItemId, accountId: 1 });
    await c.request({ type: "setWorkItem", id: two.workItemId, accountId: 2 });
    await c.message("inbox", (m) => m.repositories.find((repository) => repository.id === one.repositoryId)?.accountId === 1);
    const from = c.messages.length;
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "done" });
    expect(loggedOut()).toEqual([`auth logout|${work}`]);
    expect(existsSync(work)).toBe(false);
    const accounts = await c.message("accounts", (m) => !m.accounts.some((account) => account.id === 1));
    expect([accounts.accounts.map((account) => account.id), accounts.defaultAccountId]).toEqual([[0, 2], SYSTEM_DEFAULT_ID]);
    const inbox = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox"));
    expect(inbox.repositories.map((repository) => [repository.id, repository.accountId])).toEqual([
      [one.repositoryId, null],
      [two.repositoryId, null],
    ]);
    expect(inbox.workItems.map((item) => [item.id, item.accountId])).toEqual([
      [one.workItemId, null],
      [two.workItemId, 2],
    ]);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ defaultId: 0, accounts: [{ id: 2 }] });
    // A repository set to the account is cleared where it is removed.
    await c.request({ type: "setRepository", id: two.repositoryId, accountId: 2 });
    await c.message("inbox", (m) => m.repositories[1]?.accountId === 2);
    const later = c.messages.length;
    expect(await c.request({ type: "removeAccount", id: 2 })).toMatchObject({ type: "done" });
    const after = await c.until(() => c.messages.slice(later).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox"));
    expect(after.repositories.map((repository) => repository.accountId)).toEqual([null, null]);
    expect(after.workItems.map((item) => item.accountId)).toEqual([null, null]);
    expect(loggedOut()).toEqual([`auth logout|${work}`, `auth logout|${home}`]);
    expect(contents(own)).toEqual(before);
  });

  it("refuses a removal while a pane or a working session runs under the account, naming each, for System default and an id it keeps none of, and where the sign-out fails, removing nothing (scenario 13's refusal)", async () => {
    const { cli, here, calls } = authStandIn();
    const { d, c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null), delayMs: 300 }) });
    await added(c);
    await c.request({ type: "renameAccount", id: 1, name: "Work" });
    const work = join(runDir, "accounts", "1");
    const from = calls().length;
    const { workItemId } = await workItemIn(c);
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 810, workItemId, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 810)).session;
    await d.startRoleSession(workItemId, "Who am I?", PROOFER, 1);
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "error", message: `"Work" is not removed while something runs under it: the Claude Code pane in "A work item"; the proofer's session in "A work item".` });
    c.send({ type: "close", id: pane.id });
    await c.message("inbox", (m) => !m.sessions.some((session) => session.id === pane.id));
    await c.message("headless", (m) => m.headless.state !== "working");
    writeFileSync(join(here, "refuse-logout"), "");
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "error", message: "claude auth logout exited with 2: Logout failed." });
    expect(existsSync(work)).toBe(true);
    expect(await c.request({ type: "removeAccount", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "error", message: "System default is never removed." });
    expect(await c.request({ type: "removeAccount", id: 9 })).toMatchObject({ type: "error", message: "No account 9 is kept." });
    expect(calls().slice(from)).toEqual([`auth logout|${work}`]);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8")).accounts).toHaveLength(1);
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

  it("adds an account at one press with no name: the daemon makes accounts/<id>, starts the CLI's sign-in in it at once and answers with the pane, lists no account of it while the login is held, and once the login ends keeps the folder as an account it made, signed in and named by the email the CLI names the login by, tells the client that asked after the accounts that carry it, and closes the pane; a login the CLI names no email for is named Account <id> (scenarios A and E)", async () => {
    const { cli, here, calls } = authStandIn();
    writeFileSync(join(here, "hold-login"), "");
    const { c, runDir, url } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    const other = await client(url);
    await other.message("ready");
    const answer = await c.request({ type: "addAccount", cols: 80, rows: 24 });
    if (answer.type !== "started") throw new Error(`no sign-in: ${JSON.stringify(answer)}`);
    const pane = answer.session;
    expect(pane).toMatchObject({ kind: "shell", alive: true, workItemId: null, accountId: 1, signsIn: 1 });
    const made = join(runDir, "accounts", "1");
    await c.until(() => (calls().includes(`auth login|${made}`) ? true : undefined));
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [1] });
    expect(firstListing(c, 1)).toBeUndefined();
    rmSync(join(here, "hold-login"));
    const ended = await c.message("addEnded", (m) => m.id === pane.id);
    expect(ended).toEqual({ type: "addEnded", id: pane.id, accountId: 1, says: null });
    const listing = firstListing(c, 1);
    expect(listing?.accounts[1]).toEqual({ id: 1, name: "stand-in@example.com", made: true, folder: made, signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), limits: [], refresh: null, conversations: null });
    expect(c.messages.indexOf(listing!)).toBeLessThan(c.messages.indexOf(ended));
    // The pane leaves the lists once the account stands.
    await c.until(() => {
      const last = c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox");
      return last !== undefined && !last.sessions.some((session) => session.id === pane.id) ? last : undefined;
    });
    // Every client is sent the accounts, and only the one that asked is told how its add ended.
    await other.until(() => firstListing(other, 1));
    expect(other.messages.some((m) => m.type === "addEnded")).toBe(false);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [{ id: 1 }], adding: [] });
    expect(calls()).toEqual([`auth login|${made}`, `auth status|${made}`]);
    writeFileSync(join(here, "no-email"), "");
    const unnamed = await added(c);
    expect(unnamed.ended).toEqual({ type: "addEnded", id: unnamed.pane.id, accountId: 2, says: 'Claude Code named no email for the login, so the account is kept as "Account 2". Rename it from its row.' });
    expect(firstListing(c, 2)?.accounts[2]).toMatchObject({ id: 2, name: "Account 2", made: true, signedIn: true });
  });

  it("adds no account where the sign-in ends with no login, whether the person closed its pane or the CLI refused the login: removes accounts/<id> with everything in it, keeps no id under adding, tells the client that asked, and leaves a pane that ended by itself listed, so what it printed can be read (scenarios B and C)", async () => {
    const { cli, here, calls } = authStandIn();
    writeFileSync(join(here, "hold-login"), "");
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    const answer = await c.request({ type: "addAccount", cols: 80, rows: 24 });
    if (answer.type !== "started") throw new Error(`no sign-in: ${JSON.stringify(answer)}`);
    const closed = join(runDir, "accounts", "1");
    await c.until(() => (calls().includes(`auth login|${closed}`) ? true : undefined));
    // What the CLI writes before a login ends goes with the folder.
    writeFileSync(join(closed, ".claude.json"), "{}\n");
    c.send({ type: "close", id: answer.session.id });
    expect(await c.message("addEnded", (m) => m.id === answer.session.id)).toEqual({ type: "addEnded", id: answer.session.id, accountId: null, says: NO_LOGIN });
    expect(existsSync(closed)).toBe(false);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [] });
    rmSync(join(here, "hold-login"));
    writeFileSync(join(here, "refuse-login"), "");
    const failed = await added(c);
    expect(failed.ended).toEqual({ type: "addEnded", id: failed.pane.id, accountId: null, says: NO_LOGIN });
    expect(readdirSync(join(runDir, "accounts"))).toEqual([]);
    const last = c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox");
    expect(last?.sessions.find((session) => session.id === failed.pane.id)).toMatchObject({ alive: false, signsIn: 2 });
    const printed = c.messages.flatMap((m) => (m.type === "output" && m.id === failed.pane.id ? [m.data] : [])).join("");
    expect(printed).toContain("Login refused.");
    expect([firstListing(c, 1), firstListing(c, 2)]).toEqual([undefined, undefined]);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [] });
  });

  it("keeps the folder as the account Account <id>, its sign-in not read, where the CLI could not say whether the sign-in left a login, removes nothing, and tells the client that asked why (scenario D)", async () => {
    const { cli } = authStandIn();
    const stand = loginsOf(cli, () => null);
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: { ...stand, status: () => Promise.reject(new Error("claude auth status did not finish.")) } }) });
    const { pane, ended } = await added(c);
    expect(ended).toEqual({ type: "addEnded", id: pane.id, accountId: 1, says: 'Claude Code did not say whether the sign-in left a login, so the account is kept as "Account 1". Check its sign-in from its row. claude auth status did not finish.' });
    const made = join(runDir, "accounts", "1");
    expect(firstListing(c, 1)?.accounts[1]).toEqual({ id: 1, name: "Account 1", made: true, folder: made, signedIn: null, loginEndsAt: null, limits: [], refresh: null, conversations: null });
    expect(readdirSync(made)).toEqual([".stand-in-login"]);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ adding: [] });
  });

  it("keeps a second login to the same Claude account as a second account named with a number, and signs nothing out (scenario F)", async () => {
    const { cli, calls } = authStandIn();
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    await added(c);
    expect((await added(c)).ended).toMatchObject({ accountId: 2, says: null });
    const sent = await c.message("accounts", (m) => m.accounts.length === 3);
    expect(sent.accounts.slice(1).map(({ id, name, signedIn }) => ({ id, name, signedIn }))).toEqual([
      { id: 1, name: "stand-in@example.com", signedIn: true },
      { id: 2, name: "stand-in@example.com (2)", signedIn: true },
    ]);
    expect(readdirSync(join(runDir, "accounts")).sort()).toEqual(["1", "2"]);
    expect(calls().some((call) => call.startsWith("auth logout"))).toBe(false);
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
    expect(firstListing(c, 1)?.accounts[1]).toEqual({ id: 1, name: "stand-in@example.com", made: false, folder: signed, signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), limits: [], refresh: null, conversations: null });
    expect(firstListing(c, 2)?.accounts[2]).toMatchObject({ id: 2, name: "Bare", made: false, signedIn: false, loginEndsAt: null });
    expect(firstListing(c, 3)?.accounts[3]).toMatchObject({ id: 3, name: "Unsaid", made: false, signedIn: null, loginEndsAt: null });
    expect([contents(signed), contents(bare), contents(unsaid)]).toEqual(before);
    // A folder the store refuses is refused before the CLI is asked of it, and one named with a slash at its end is asked of, and kept, without the slash.
    for (const at of ["Signed", join(bare, "missing"), signed]) expect(await c.request({ type: "addAccount", folder: at })).toMatchObject({ type: "error" });
    const slashed = handedFolder("Slashed");
    expect(await c.request({ type: "addAccount", folder: `${slashed}/` })).toMatchObject({ type: "done" });
    expect(firstListing(c, 4)?.accounts[4]).toMatchObject({ id: 4, name: "Slashed", folder: slashed });
    expect(calls()).toEqual([`auth status|${signed}`, `auth status|${bare}`, `auth status|${slashed}`]);
    // An adapter that signs no account in asks nothing, and names the account by its folder with its sign-in not read.
    const plain = await daemon();
    expect(await plain.c.request({ type: "addAccount", folder: handedFolder("Plain") })).toMatchObject({ type: "done" });
    expect(firstListing(plain.c, 1)?.accounts[1]).toMatchObject({ name: "Plain", signedIn: null });
  });

  it("keeps an account handed over, and its folder, where its row's sign-in is cancelled or refused, and an account Owlery made where a later sign-in of it is refused (scenario H)", async () => {
    const { cli, here, calls } = authStandIn();
    const { c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    const handed = handedFolder();
    await c.request({ type: "addAccount", folder: handed });
    await added(c);
    const made = join(runDir, "accounts", "2");
    rmSync(join(made, ".stand-in-login"));
    const before = contents(handed);
    const statuses = (at: string): number => calls().filter((call) => call === `auth status|${at}`).length;
    writeFileSync(join(here, "hold-login"), "");
    const cancelled = await c.request({ type: "signIn", id: 1, cols: 80, rows: 24 });
    if (cancelled.type !== "started") throw new Error(`no sign-in: ${JSON.stringify(cancelled)}`);
    await c.until(() => (calls().includes(`auth login|${handed}`) ? true : undefined));
    c.send({ type: "close", id: cancelled.session.id });
    await c.until(() => (statuses(handed) === 2 ? true : undefined));
    rmSync(join(here, "hold-login"));
    writeFileSync(join(here, "refuse-login"), "");
    expect(await c.request({ type: "signIn", id: 1, cols: 80, rows: 24 })).toMatchObject({ type: "started" });
    await c.until(() => (statuses(handed) === 3 ? true : undefined));
    const from = c.messages.length;
    expect(await c.request({ type: "signIn", id: 2, cols: 80, rows: 24 })).toMatchObject({ type: "started" });
    await c.until(() => c.messages.slice(from).find((m) => m.type === "accounts" && m.accounts[2]?.signedIn === false));
    expect(new AccountStore(runDir).listed().slice(1).map(({ id, folder, signedIn }) => ({ id, folder, signedIn }))).toEqual([
      { id: 1, folder: handed, signedIn: false },
      { id: 2, folder: made, signedIn: false },
    ]);
    expect(contents(handed)).toEqual(before);
    expect(existsSync(made)).toBe(true);
    expect(c.messages.filter((m) => m.type === "addEnded")).toHaveLength(1);
  });

  it("settles at its start each folder whose first sign-in had not ended when the daemon stopped: asks the CLI of each once, keeps one that holds a login as an account named by its email, removes one that holds none, and keeps one the CLI could not say of as Account <id> (scenario I)", async () => {
    const { cli, here, calls } = authStandIn();
    writeFileSync(join(here, "hold-login"), "");
    const first = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    const [one, two, three] = [1, 2, 3].map((id) => join(first.runDir, "accounts", String(id)));
    for (const at of [one, two, three]) {
      expect(await first.c.request({ type: "addAccount", cols: 80, rows: 24 })).toMatchObject({ type: "started" });
      await first.c.until(() => (calls().includes(`auth login|${at}`) ? true : undefined));
    }
    await first.d.close();
    expect(JSON.parse(readFileSync(join(first.runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [1, 2, 3] });
    rmSync(join(here, "hold-login"));
    // The login of the first ended while no daemon ran.
    writeFileSync(join(one!, ".stand-in-login"), "");
    const stand = loginsOf(cli, () => null);
    const from = calls().length;
    const second = await daemon({ runDir: first.runDir, roleAdapter: fakeAdapter({ logins: { ...stand, status: (at) => (at === three ? Promise.reject(new Error("claude auth status did not finish.")) : stand.status(at)) } }) });
    await second.c.until(() => ((JSON.parse(readFileSync(join(first.runDir, "accounts.json"), "utf8")) as { adding: number[] }).adding.length === 0 ? true : undefined));
    // Each is kept as its agent answers, so the list holds them in the order the answers came.
    expect(new AccountStore(first.runDir).listed().slice(1).sort((one, other) => one.id - other.id)).toEqual([
      { id: 1, name: "stand-in@example.com", made: true, folder: one, signedIn: true, loginEndsAt: Date.parse("2026-12-20T09:30:00.000Z"), limits: [], refresh: null },
      { id: 3, name: "Account 3", made: true, folder: three, signedIn: null, loginEndsAt: null, limits: [], refresh: null },
    ]);
    expect([existsSync(one!), existsSync(two!), existsSync(three!)]).toEqual([true, false, true]);
    expect(calls().slice(from).sort()).toEqual([`auth status|${one}`, `auth status|${two}`]);
  });

  it("decides nothing of a folder the CLI is still asked of when the daemon closes, so the folder and its id stay for the next start (scope item 7)", async () => {
    const { cli, here } = authStandIn();
    writeFileSync(join(here, "hold-login"), "");
    const first = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    expect(await first.c.request({ type: "addAccount", cols: 80, rows: 24 })).toMatchObject({ type: "started" });
    await first.d.close();
    let answer: ((status: LoginStatus) => void) | undefined;
    const second = await daemon({ runDir: first.runDir, roleAdapter: fakeAdapter({ logins: { ...loginsOf(cli, () => null), status: () => new Promise<LoginStatus>((resolve) => (answer = resolve)) } }) });
    await second.c.until(() => (answer !== undefined ? true : undefined));
    await second.d.close();
    // The CLI says no login stands only after the daemon closed.
    answer?.({ signedIn: false, loginEndsAt: null, name: null });
    // A wait that measures time on purpose: a closed daemon that still decided on the folder would have removed it within it.
    await pause(200, "a decision of the closed daemon");
    expect(existsSync(join(first.runDir, "accounts", "1"))).toBe(true);
    expect(JSON.parse(readFileSync(join(first.runDir, "accounts.json"), "utf8"))).toMatchObject({ accounts: [], adding: [1] });
  });

  it("refuses every request that names a folder whose first sign-in has not ended as one that names no account, and sets nothing (scenario J)", async () => {
    const { cli, here } = authStandIn();
    writeFileSync(join(here, "hold-login"), "");
    const { d, c, runDir } = await daemon({ roleAdapter: fakeAdapter({ logins: loginsOf(cli, () => null) }) });
    const answer = await c.request({ type: "addAccount", cols: 80, rows: 24 });
    if (answer.type !== "started") throw new Error(`no sign-in: ${JSON.stringify(answer)}`);
    const { workItemId, repositoryId } = await workItemIn(c);
    for (const request of [
      { type: "setDefaultAccount", id: 1 },
      { type: "renameAccount", id: 1, name: "Work" },
      { type: "removeAccount", id: 1 },
      { type: "signIn", id: 1, cols: 80, rows: 24 },
      { type: "readSignIn", id: 1 },
      { type: "refreshUsage", id: 1 },
      { type: "setRepository", id: repositoryId, accountId: 1 },
      { type: "setWorkItem", id: workItemId, accountId: 1 },
      { type: "start", kind: "claude", cols: 80, rows: 24, workItemId, accountId: 1 },
    ])
      expect(await c.request(request)).toMatchObject({ type: "error", message: "No account 1 is kept." });
    // No client message starts a headless session; the start the cases hold refuses the account as the requests do.
    await expect(d.startRoleSession(workItemId, "Who am I?", PROOFER, 1)).rejects.toThrow("No account 1 is kept.");
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0];
    expect([stored.accountId, stored.workItems[0].accountId]).toEqual([null, null]);
    expect(JSON.parse(readFileSync(join(runDir, "accounts.json"), "utf8"))).toMatchObject({ defaultId: 0, accounts: [], adding: [1] });
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    rmSync(join(here, "hold-login"));
    expect(await c.message("addEnded", (m) => m.id === answer.session.id)).toMatchObject({ accountId: 1 });
  });
});
