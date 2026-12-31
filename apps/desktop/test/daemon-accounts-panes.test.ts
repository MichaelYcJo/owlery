// layer: pty
// The accounts as the daemon keeps them where a case reads a pane
// (`src/daemon/daemon-accounts.ts`): the account each pane is launched under
// and the folder its command is given, a pane of a kind that declares no
// accounts, the refresh of an account Owlery made through its sign-in pane,
// and the refresh refused while a pane runs under the account. Each case
// reads a pane's start, its end or what the daemon keeps of it while it
// runs, so it needs this layer; the accounts' cases with no pane stand in
// `daemon-accounts.test.ts`. Every daemon runs on the fake adapter, and no
// case starts an agent.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { AccountLogins } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { REFRESH_PROMPT } from "../src/daemon/daemon-accounts";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { accountsAfter, added, cleanups, client, daemon, handedFolder, noted, PROOFER, workItemIn } from "./accounts-cases";
import { heldWork } from "./held-work";
import { pause } from "./waits";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the daemon's accounts", () => {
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
    // The creation names the kind `shell`, so its pane is launched under the default.
    const { workItemId, repositoryId } = await workItemIn(c, "shell");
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
    expect(await c.message("error", (m) => m.requestId === 900)).toMatchObject({ message: "Owlery keeps no such account." });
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
});

describe("a refresh of an account's usage", () => {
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
    // The proofer's session, and then the refresh, work until the case has read what each of them refuses.
    const [session, refresh] = [heldWork(), heldWork()];
    const { adapter, started } = noted(fakeAdapter({ work: (_cwd, _prompt, role) => (role === undefined ? refresh : session).work() }));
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
    const proofer = await d.startRoleSession(workItemId, "Who am I?", PROOFER, 1);
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: `The usage of "Work" is not refreshed while something runs under it, which hands over its values itself: the proofer's session in "A work item".` });
    session.ends();
    await c.message("headless", (m) => m.headless.id === proofer.id && m.headless.state !== "working");
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "done" });
    expect(await c.request({ type: "refreshUsage", id: 1 })).toMatchObject({ type: "error", message: 'The usage of "Work" is being refreshed already.' });
    // A refresh runs under its account, so the account is not removed meanwhile.
    expect(await c.request({ type: "removeAccount", id: 1 })).toMatchObject({ type: "error", message: '"Work" is not removed while something runs under it: a refresh of its usage.' });
    expect(await c.request({ type: "refreshUsage", id: 9 })).toMatchObject({ type: "error", message: "Owlery keeps no such account." });
    expect(started.filter((options) => "refresh" in options)).toHaveLength(1);
    refresh.ends();
    const plain = await daemon({ roleAdapter: fakeAdapter({ features: ["role-tools", "permission-requests", "accounts"] }) });
    expect(plain.ready).toMatchObject({ refreshesUsage: false });
    expect(await plain.c.request({ type: "refreshUsage", id: SYSTEM_DEFAULT_ID })).toMatchObject({ type: "error", message: "The fake adapter does not refresh an account's usage." });
  });
});
