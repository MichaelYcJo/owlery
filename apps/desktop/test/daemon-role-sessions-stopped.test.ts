// layer: daemon
// The ledger's entry of a role session that ends with no result
// (`src/daemon/daemon-role-sessions.ts`, `src/daemon/stopped-usage.ts`):
// what it says the session used, from the agent's own log once the session's
// process has ended, and what waits for that entry, the answer to a
// `readLedger`, the export, a further session, the chain, the body of a pull
// request and the daemon's close. Which usage the entry takes is decided in `stopped-usage.test.ts`,
// and a stage that went on with a conversation is a case of
// `chain-resume.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { LoggedUsage, RoleAdapter, RoleEvent } from "../src/daemon/adapters/adapter";
import { type FakeAdapterOptions, fakeAdapter } from "../src/daemon/adapters/fake";
import { Ledger } from "../src/daemon/ledger";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { stageWorld, standing } from "./chain-run";
import { NONE_RUNNING, PROOFER, cleanups, client, daemon } from "./daemon-run";
import { withWorkItem } from "./daemon-role-sessions-cases";
import { removeFolder } from "./remove-folder";
import { CASE_MS } from "./waits";
import { world } from "./worlds";

const LOGIN = "/a/login's/folder";
/** What one model call the stream reported used, and what the agent's own log says the session used, a call the stream did not report among it. */
const CALL: Usage = { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 1, outputTokens: 2, cacheReadTokens: 3, cacheWriteTokens: 4, costUsd: null }] };
const TOTAL: Usage = { costUsd: 0.25, converted: true, models: [{ model: "owl-1", inputTokens: 10, outputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 40, costUsd: 0.25 }] };

/** A promise a case settles itself. */
function held(): { until: Promise<void>; release: () => void } {
  let release = (): void => {};
  const until = new Promise<void>((resolve) => (release = resolve));
  return { until, release };
}

/**
 * An adapter whose sessions make one model call and then work on with no
 * result until they are stopped, and whose log says `TOTAL`. `asked` keeps
 * what each read of a log was asked, `taken` counts the calls the daemon has
 * taken, and `say` reports an event of the newest session, as a process does
 * whose last words arrive after its stop.
 */
function working(options: FakeAdapterOptions = {}) {
  const asked: [string, string, boolean][] = [];
  const seen = { taken: 0, say: (_event: RoleEvent): void => {} };
  const inner = fakeAdapter({
    defaultLoginFolder: LOGIN,
    calls: () => [{ usage: CALL, costUsd: 0.1 }],
    logged: (...given) => {
      asked.push(given);
      return { of: "conversation", usage: { ...TOTAL, converted: given[2] } };
    },
    ...options,
  });
  const adapter: RoleAdapter = {
    ...inner,
    start: (given, listener) => {
      seen.say = listener;
      return inner.start(given, (event) => {
        if (event.type === "result" || event.type === "exit" || event.type === "text") return;
        listener(event);
        if (event.type === "used") seen.taken += 1;
      });
    },
  };
  return { adapter, asked, seen };
}

type Client = Awaited<ReturnType<typeof client>>;
let nextRequest = 1000;
/** Asks the daemon for the ledger of the work item, and gives how to read its answer. */
function askLedger(c: Client, workItemId: number): { now: () => LedgerEntry[] | undefined; entries: () => Promise<LedgerEntry[]> } {
  const requestId = nextRequest++;
  c.send({ type: "readLedger", requestId, workItemId });
  const now = () => c.messages.find((m): m is Extract<ServerMessage, { type: "ledger" }> => m.type === "ledger" && m.requestId === requestId)?.entries;
  return { now, entries: () => c.until(now) };
}

/** Asks the daemon for what it answers at once, so each message it owed a client before that has arrived. */
async function answered(c: Client): Promise<void> {
  const requestId = nextRequest++;
  c.send({ type: "readLedger", requestId, workItemId: 4242 });
  await c.message("error", (m) => m.requestId === requestId);
}

const failed = (c: Client, id: number) => c.message("headless", (m) => m.headless.id === id && m.headless.state === "failed");

describe("the entry of a session that ended with no result", () => {
  it("holds what the agent's own log says the session used, its cost among it, where its limit or a request stopped it and where its process exited by itself, each log read once under the login's folder (S9 of #141)", async () => {
    const limiting = working();
    const limited = await withWorkItem({ roleAdapter: limiting.adapter, headlessLimitMs: 1000 });
    const { id: reached } = await limited.daemon.startRoleSession(limited.workItem.id, "Q", PROOFER);
    await failed(limited.c, reached);
    expect(await askLedger(limited.c, limited.workItem.id).entries()).toMatchObject([{ state: "failed", stopped: "limit", session: "fake-1", usage: TOTAL }]);
    expect(limiting.asked).toEqual([[LOGIN, "fake-1", true]]);

    const { adapter, asked, seen } = working();
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
    const requested = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    c.send({ type: "stopHeadless", requestId: 2, id: requested.id });
    await failed(c, requested.id);
    const exited = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (seen.taken === 2 ? true : undefined));
    seen.say({ type: "exit", exitCode: 1, errorOutput: "" });
    await failed(c, exited.id);
    expect((await askLedger(c, workItem.id).entries()).map(({ state, stopped, session, usage }) => ({ state, stopped, session, usage }))).toEqual([
      { state: "failed", stopped: "request", session: "fake-1", usage: TOTAL },
      { state: "failed", stopped: null, session: "fake-2", usage: TOTAL },
    ]);
    expect(asked).toEqual([1, 2].map((n) => [LOGIN, `fake-${String(n)}`, true]));
  });

  it("holds the calls the stream reported, with no cost, where the log gives nothing, its read fails, or no login's folder is known, and says no error (S11 of #141)", async () => {
    const logs: (() => LoggedUsage | null)[] = [
      () => null,
      () => {
        throw new Error("the log cannot be read");
      },
    ];
    for (const options of [...logs.map((logged) => ({ logged })), { defaultLoginFolder: undefined }]) {
      const { adapter, seen } = working(options);
      const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter });
      const { id } = await d.startRoleSession(workItem.id, "Q", PROOFER);
      await c.until(() => (seen.taken === 1 ? true : undefined));
      c.send({ type: "stopHeadless", requestId: 2, id });
      expect((await failed(c, id)).headless.error).toBe("the session was stopped at a request before it finished");
      expect(await askLedger(c, workItem.id).entries()).toMatchObject([{ state: "failed", stopped: "request", usage: CALL }]);
    }
  });

  it("marks what the log says as its calls were billed, and where the stream reported none, as the account's latest turn was, converted where it had none", async () => {
    const silent = working({ calls: () => [] });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: silent.adapter });
    const stop = async (): Promise<void> => {
      const before = silent.seen.say;
      const { id } = await d.startRoleSession(workItem.id, "Q", PROOFER);
      await c.until(() => (silent.seen.say === before ? undefined : true));
      silent.seen.say({ type: "session", id: "named", model: null });
      c.send({ type: "stopHeadless", requestId: nextRequest++, id });
      await failed(c, id);
      await askLedger(c, workItem.id).entries();
    };
    await stop();
    // A turn billed for each token, whose result arrives after its session was stopped, says how the login is billed.
    silent.seen.say({ type: "result", text: "", isError: false, usage: { ...TOTAL, converted: false } });
    await stop();
    expect((await askLedger(c, workItem.id).entries()).map(({ usage }) => usage?.converted)).toEqual([true, false]);
    const charged = working({ calls: () => [{ usage: { ...CALL, converted: false }, costUsd: 0.1 }] });
    const other = await withWorkItem({ roleAdapter: charged.adapter });
    const { id } = await other.daemon.startRoleSession(other.workItem.id, "Q", PROOFER);
    await other.c.until(() => (charged.seen.taken === 1 ? true : undefined));
    other.c.send({ type: "stopHeadless", requestId: 2, id });
    expect(await askLedger(other.c, other.workItem.id).entries()).toMatchObject([{ usage: { costUsd: 0.25, converted: false } }]);
  });

  it("is written once the process has ended, and once, with what stopped the session and the time of the stop, though a result and an exit arrive meanwhile: every client sees the session failed at once, and a read of the ledger, an export and a further session wait for the entry (S13, S14 of #141)", async () => {
    const ending = held();
    let clock = 1000;
    const { adapter, seen } = working({ ending: () => ending.until });
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, now: () => clock, endWaitMs: 60_000 });
    const { id } = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    clock = 2000;
    c.send({ type: "stopHeadless", requestId: 2, id });
    expect((await failed(c, id)).headless).toMatchObject({ error: "the session was stopped at a request before it finished", stopped: "request" });
    clock = 3000;
    seen.say({ type: "result", text: "An owl.", isError: false, usage: { ...TOTAL, costUsd: 9 } });
    seen.say({ type: "exit", exitCode: 143, errorOutput: "" });
    const ledger = askLedger(c, workItem.id);
    c.send({ type: "exportLedger", requestId: 3, repoId: workItem.repoId });
    let further = false;
    const next = d.startRoleSession(workItem.id, "And now?", PROOFER).then(() => (further = true));
    await answered(c);
    expect([ledger.now(), c.messages.filter((m) => "requestId" in m && m.requestId === 3), further]).toEqual([undefined, [], false]);
    ending.release();
    const entries = await ledger.entries();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ startedAt: 1000, endedAt: 2000, state: "failed", stopped: "request", usage: TOTAL });
    expect((await c.message("ledgerExport", (m) => m.requestId === 3)).markdown).toContain("$0.25 converted");
    await next;
  });

  it("is added to the ledger's file where a delete of the work item ended the session and the work item is gone by then", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stopped-"));
    cleanups.push(() => removeFolder(runDir));
    const logged = held();
    const { adapter, seen } = working({ logged: () => logged.until.then(() => ({ of: "conversation", usage: TOTAL })) });
    const { daemon: d, c, workItem } = await withWorkItem({ runDir, roleAdapter: adapter });
    const { id } = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    c.send({ type: "readLoss", requestId: 2, id: workItem.id });
    const { loss } = await c.message("workItemLoss", (m) => m.requestId === 2);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: true, running: { ...NONE_RUNNING, headless: [id] } });
    await c.message("done", (m) => m.requestId === 3);
    logged.release();
    await d.close();
    expect(JSON.parse(readFileSync(join(runDir, "ledger.jsonl"), "utf8"))).toMatchObject({ workItemId: workItem.id, stopped: "request", usage: TOTAL });
  });

  it("is written at the daemon's close, which waits for it, with `stopped` `daemon` and what the log says, though a result arrives after the stop, beside that of a session stopped just before; a session whose adapter is still starting is entered at once with no usage, and the close does not wait for it (S10, S14 of #141)", async () => {
    const runDir = mkdtempSync(join(tmpdir(), "owlery-stopped-"));
    cleanups.push(() => removeFolder(runDir));
    const logged = held();
    const { adapter, seen } = working({ logged: () => logged.until.then(() => ({ of: "conversation", usage: TOTAL })) });
    let starting = 0;
    const roleAdapter: RoleAdapter = {
      ...adapter,
      start: (given, listener) => {
        if (!given.prompt.startsWith("Never")) return adapter.start(given, listener);
        starting += 1;
        return new Promise(() => {});
      },
    };
    let clock = 1000;
    // The second daemon below runs in this process too, so the first one's close, held meanwhile, ends no read: it would take the second one's git with it (`under-way.ts`).
    const { daemon: first, c, workItem } = await withWorkItem({ runDir, roleAdapter, now: () => clock, readsWaitMs: CASE_MS });
    const before = await first.startRoleSession(workItem.id, "Before", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    await first.startRoleSession(workItem.id, "Q", PROOFER);
    await c.until(() => (seen.taken === 2 ? true : undefined));
    await first.startRoleSession(workItem.id, "Never", PROOFER);
    await c.until(() => (starting === 1 ? true : undefined));
    c.send({ type: "stopHeadless", requestId: 2, id: before.id });
    await failed(c, before.id);
    clock = 4000;
    let closed = false;
    const closing = first.close().then(() => (closed = true));
    clock = 5000;
    seen.say({ type: "result", text: "An owl.", isError: false, usage: { ...TOTAL, costUsd: 9 } });
    const lines = (): { stopped: string; endedAt: number; usage: Usage | null }[] => readFileSync(join(runDir, "ledger.jsonl"), "utf8").trimEnd().split("\n").map((line) => JSON.parse(line) as { stopped: string; endedAt: number; usage: Usage | null });
    expect(lines()).toMatchObject([{ stopped: "daemon", endedAt: 4000, usage: null }]);
    // Another daemon has started and answered by now, so a close that waited for nothing would have resolved.
    const later = await client((await daemon()).url);
    await later.message("ready");
    expect(closed).toBe(false);
    logged.release();
    await closing;
    expect(lines().map(({ stopped, endedAt, usage }) => ({ stopped, endedAt, usage }))).toEqual([
      { stopped: "daemon", endedAt: 4000, usage: null },
      { stopped: "request", endedAt: 1000, usage: TOTAL },
      { stopped: "daemon", endedAt: 4000, usage: TOTAL },
    ]);
  });
});

describe("a chain and the entry of a session that ended with no result", () => {
  const settledWork = world(() => stageWorld("settled"));
  const clearedWork = world(() => stageWorld("cleared"));

  it("opens no pull request at a person's press while the entry of a session asked outside the chain is on its way, and then writes that session's cost in the body (S13 of #141)", async () => {
    const logged = held();
    const { adapter, seen } = working({ logged: () => logged.until.then(() => ({ of: "conversation", usage: TOTAL })) });
    const { c, d, gh, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    const asked = await d.startRoleSession(id, "Q", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    await c.asked({ type: "stopHeadless", requestId: 1, id: asked.id });
    const reads = vi.spyOn(Ledger.prototype, "readSettled");
    cleanups.push(() => reads.mockRestore());
    const pressed = c.asked({ type: "openPullRequest", requestId: 2, workItemId: id });
    // The press composes the body before its push and its first call of gh.
    await c.until(() => (reads.mock.calls.length > 0 ? true : undefined));
    await c.asked({ type: "readLedger", requestId: 3, workItemId: 4242 });
    expect(gh.calls()).toEqual([]);
    logged.release();
    expect(await pressed).toMatchObject({ type: "pullRequestOpened" });
    expect(gh.bodies()[gh.calls().findIndex((call) => call[1] === "create")]).toContain("cost $0.25 converted.");
  });

  it("starts no stage while the entry of a session asked outside it is on its way, and stops on a stage a request stopped only once that stage's entry stands (S9 of #141)", async () => {
    let logged = held();
    const { adapter, seen } = working({ logged: () => logged.until.then(() => ({ of: "conversation", usage: TOTAL })) });
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: adapter });
    const { id } = workItems[0]!;
    const asked = await d.startRoleSession(id, "Q", PROOFER);
    await c.until(() => (seen.taken === 1 ? true : undefined));
    await c.asked({ type: "stopHeadless", requestId: 1, id: asked.id });
    const waits = vi.spyOn(Ledger.prototype, "settled");
    cleanups.push(() => waits.mockRestore());
    expect(await c.startChain(id)).toBe("done");
    // The chain waits for the entry before it reads whose turn it is.
    await c.until(() => (waits.mock.calls.length > 0 ? true : undefined));
    await c.asked({ type: "readLedger", requestId: 2, workItemId: 4242 });
    expect(c.workItem(id)?.chain).toMatchObject({ state: "running", stages: [] });
    logged.release();
    logged = held();
    const stage = await c.until(() => c.messages.flatMap((m) => (m.type === "headless" && m.headless.id !== asked.id && m.headless.state === "working" ? [m.headless] : [])).at(0));
    await c.until(() => (seen.taken === 2 ? true : undefined));
    await c.asked({ type: "stopHeadless", requestId: 3, id: stage.id });
    await c.asked({ type: "readLedger", requestId: 4, workItemId: 4242 });
    expect(c.workItem(id)?.chain?.state).toBe("running");
    logged.release();
    await c.chain(id, "stopped");
    const answer = await c.asked({ type: "readLedger", requestId: 5, workItemId: id });
    expect(answer.type === "ledger" ? answer.entries.map(({ chain, stopped, usage }) => [chain?.kind ?? null, stopped, usage?.costUsd ?? null]) : answer).toEqual([[null, "request", 0.25], ["gate", null, null], ["inspection", "request", 0.25]]);
  });
});
