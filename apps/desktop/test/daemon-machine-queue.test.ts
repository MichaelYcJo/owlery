// layer: pty
// The caps on the machine at work where a pane counts
// (`src/daemon/daemon-machine.ts`): a role session queued at the cap on
// agents that a live pane holds and its start when the pane's place frees, a
// pane that opens at the cap, the measure of the memory of the agents that
// live, and the measure of a worktree once its setup's pane exits. Each case
// reads a pane the daemon counts while it runs, its input or its exit, so it
// needs this layer; the queue of headless sessions alone, the measures with
// no pane and the plan's disk stand in `daemon-machine.test.ts`. Every daemon
// runs on the fake adapter, on a temporary repository, and no case starts an
// agent.
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import { AgentMemoryStore, type MachineReader } from "../src/daemon/machine";
import type { ServerMessage } from "../src/shared/protocol";
import type { MachineReading } from "../src/shared/protocol-machine";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { cleanups, daemon, client, runFolderWithWorkItem, daemonWithWorkItem, PROOFER, paneWorkWorld } from "./daemon-run";
import { world } from "./worlds";
import { MEASURED_KB, START, READING, machined, newest, noting, reader } from "./daemon-machine-cases";
import { pause, until } from "./waits";

/** The world of `daemonWithWorkItem`, built once for this file. */
const paneWork = world(paneWorkWorld);

describe("the caps on the machine", () => {

  /** A daemon whose cap on agents a person set to 1, with a live Claude Code pane that takes that place and ends when a line is typed into it. */
  async function atCap(options: Partial<DaemonOptions> = {}) {
    const made = await machined(options);
    made.c.send({ type: "setCaps", requestId: 900, agents: 1 });
    await made.c.message("done", (m) => m.requestId === 900);
    made.c.send({ ...START, kind: "claude", requestId: 901, workItemId: 1 });
    const pane = (await made.c.message("started", (m) => m.requestId === 901)).session;
    await made.c.message("machine", (m) => m.machine.agents.running === 1);
    return { ...made, pane };
  }

  it("lists a headless session started while the agents are at the cap as queued, starts no process for it, and tells every client the queue (scenario 4)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, bystander } = await atCap({ roleAdapter, now: () => 1_000 });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    expect(headless).toMatchObject({ state: "queued", queuedAt: 1_000, startedAt: 1_000, stopped: null });
    expect((await bystander.message("machine", (m) => m.machine.agents.queue.length === 1)).machine.agents).toMatchObject({ running: 1, queue: [headless.id] });
    // A wait that measures time on purpose: a queued session that started would have started within it.
    await pause(100, "no start of the queued session");
    expect(starts).toEqual([]);
    expect(newest(bystander, headless.id)?.state).toBe("queued");
  });

  it("opens a pane a person asks for at the cap, and counts it (scenario 8)", async () => {
    const { c, bystander } = await atCap();
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    expect((await c.message("started", (m) => m.requestId === 1)).session.alive).toBe(true);
    expect((await bystander.message("machine", (m) => m.machine.agents.running === 2)).machine.agents).toMatchObject({ running: 2, set: 1, queue: [] });
  });

  it("starts a queued session when a place frees, with its start's time, and runs its time limit and its entry in the ledger from there, the head its worktree names then among it (scenarios 5 and 7, and scenario 1 of #425)", async () => {
    let clock = 1_000;
    const { roleAdapter, starts } = noting(600_000);
    const { daemon: d, c, pane, ready } = await atCap({ roleAdapter, now: () => clock, headlessLimitMs: 400 });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    // A wait that measures time on purpose: it is longer than the time limit, and a session that waits runs no limit.
    await pause(600, "a span past the time limit");
    expect(newest(c, headless.id)?.state).toBe("queued");
    // The worktree moves on while the session waits for the machine, so its entry names the head its run started on.
    const worktree = ready.workItems.find((each) => each.id === 1)?.worktree ?? "";
    writeFileSync(join(worktree, "moved.txt"), "Moved on\n");
    git(worktree, "add", "moved.txt");
    git(worktree, "commit", "--quiet", "-m", "chore: move on while the session waits");
    const moved = git(worktree, "rev-parse", "HEAD").trim();
    clock = 5_000;
    c.send({ type: "input", id: pane.id, data: "\n" });
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "working")).headless).toMatchObject({ startedAt: 5_000, queuedAt: 1_000 });
    // The run starts once git has named the repository's folder the proofer's commands are refused.
    expect(await until(() => (starts.length > 0 ? starts : undefined), "the run's start")).toEqual(["Which file?"]);
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless.stopped).toBe("limit");
    c.send({ type: "readLedger", requestId: 2, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 2)).entries.map(({ startedAt, stopped, head }) => ({ startedAt, stopped, head }))).toEqual([{ startedAt: 5_000, stopped: "limit", head: moved }]);
  });

  it("starts a queued session where a person raises the cap (scenario 5)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, c } = await atCap({ roleAdapter });
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    c.send({ type: "setCaps", requestId: 2, agents: 2 });
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    expect(starts).toEqual(["Which file?"]);
    expect((await c.message("machine", (m) => m.machine.agents.set === 2)).machine.agents.queue).toEqual([]);
  });

  it("ends a queued session at a stop and at an archive, with no entry in the ledger, and starts none in its place while the agents stay at the cap (scenario 9)", async () => {
    const { roleAdapter, starts } = noting();
    const { daemon: d, c, pane } = await atCap({ roleAdapter });
    const first = await d.startRoleSession(1, "First?", PROOFER);
    const second = await d.startRoleSession(1, "Second?", PROOFER);
    await c.message("machine", (m) => m.machine.agents.queue.length === 2);
    const before = c.messages.length;
    c.send({ type: "stopHeadless", requestId: 3, id: first.id });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("headless", (m) => m.headless.id === first.id && m.headless.state === "failed")).headless).toMatchObject({ stopped: "request", error: "the session was stopped at a request before it finished" });
    const left = await c.until(() => c.messages.slice(before).find((m): m is Extract<ServerMessage, { type: "machine" }> => m.type === "machine"));
    expect(left.machine.agents).toMatchObject({ running: 1, queue: [second.id] });
    // A wait that measures time on purpose: a queued session that started would have started within it.
    await pause(100, "no start in the stopped session's place");
    expect(starts).toEqual([]);
    expect(newest(c, second.id)?.state).toBe("queued");
    // An archive names the queued session among what runs, and ends it before the pane, whose end frees a place.
    c.send({ type: "archiveWorkItem", requestId: 4, id: 1, running: { panes: [], headless: [] } });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe("A session started since you looked. Read it again.");
    c.send({ type: "archiveWorkItem", requestId: 5, id: 1, running: { panes: [pane.id], headless: [second.id] } });
    await c.message("done", (m) => m.requestId === 5);
    expect(newest(c, second.id)).toMatchObject({ state: "failed", stopped: "request" });
    expect(starts).toEqual([]);
    c.send({ type: "readLedger", requestId: 6, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 6)).entries).toEqual([]);
  });

  it("starts a session while one place under the cap is free, lists it as working with no `queuedAt`, and queues the next once the agents are at the cap (scenario 6)", async () => {
    const { roleAdapter, starts } = noting(600_000);
    const { daemon: d, c } = await machined({ roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 2 });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 2);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const first = await d.startRoleSession(1, "First?", PROOFER);
    expect(first.state).toBe("working");
    expect("queuedAt" in first).toBe(false);
    await c.message("headless", (m) => m.headless.id === first.id);
    expect(c.messages.some((m) => m.type === "headless" && m.headless.id === first.id && m.headless.state === "queued")).toBe(false);
    expect((await d.startRoleSession(1, "Second?", PROOFER)).state).toBe("queued");
    // The first run starts once git has named the repository's folder the proofer's commands are refused.
    expect(await until(() => (starts.length > 0 ? starts : undefined), "the first run's start")).toEqual(["First?"]);
  });

  it("opens a pane, plans a work item and gives a heavy command its turn while the disk holds a session back, and leaves the session waiting (D8 of #1258)", async () => {
    const { roleAdapter, starts } = noting();
    const low: MachineReader = { ...reader().machine, read: () => ({ ...READING, disk: { freeBytes: 3e9, totalBytes: 494_384_795_648 } }) };
    const { daemon: d, c, ready } = await machined({ roleAdapter, machine: low });
    const waits = await d.startRoleSession(1, "Waits", PROOFER);
    expect((await c.message("machine", (m) => m.machine.diskKeptFree?.holds === true)).machine.agents.queue).toEqual([waits.id]);
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    expect((await c.message("started", (m) => m.requestId === 1)).session.alive).toBe(true);
    c.send({ type: "planWorkItem", requestId: 2, repo: ready.workItems[0]?.repo ?? "", title: "Next" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 2)).disk).toMatchObject({ freeBytes: 3e9, keepFreeBytes: 1e10 });
    const turn = d.turnGiver().ask({ folder: "/elsewhere", name: "test", place: "outside", alone: false });
    expect(turn.waits).toBe(false);
    (await turn.turn)?.end();
    expect([starts, newest(c, waits.id)?.state]).toEqual([[], "queued"]);
  });

  it("refuses to remove an account a queued session would run under, naming the session (scenario 9)", async () => {
    const { roleAdapter } = noting();
    const { daemon: d, c } = await atCap({ roleAdapter });
    // The account is named by its folder's last name.
    const holder = mkdtempSync(join(tmpdir(), "owlery-account-"));
    cleanups.push(() => removeFolder(holder));
    const folder = join(holder, "Work");
    mkdirSync(folder);
    c.send({ type: "addAccount", requestId: 1, folder });
    await c.message("done", (m) => m.requestId === 1);
    expect(await d.startRoleSession(1, "Which file?", PROOFER, 1)).toMatchObject({ state: "queued", accountId: 1 });
    c.send({ type: "removeAccount", requestId: 3, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe(`"Work" is not removed while something runs under it: the proofer's session in "Pane work".`);
  });

  it("starts a queued session where a measure raises the proposal above the agents that run", async () => {
    // 2 GB of memory and 6 performance cores: 1,024 MB at 679 MB an agent proposes 1, and at 100 MB, once five are measured, 6.
    const small: MachineReading = { ...READING, memoryBytes: 2 * 1024 ** 3 };
    // The measure is held until the case has read the session queued: a measure that landed before the start raised the proposal first, and the session started at once (#925).
    let measure = (): void => undefined;
    const measured = new Promise<void>((resolve) => (measure = resolve));
    cleanups.push(() => measure());
    const machine: MachineReader = { read: () => small, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => (await measured, new Map(pids.map((pid) => [pid, 100 * 1024]))) };
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    writeFileSync(join(runDir, "agent-memory.json"), JSON.stringify([100, 100, 100, 100].map((mb) => ({ footprintKilobytes: mb * 1024 }))));
    const { roleAdapter, starts } = noting();
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, measureMs: 200, roleAdapter });
    const c = await client(url);
    expect((await c.message("ready")).machine?.agents.proposed).toBe(1);
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 1);
    const headless = await d.startRoleSession(1, "Which file?", PROOFER);
    expect(headless.state).toBe("queued");
    measure();
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    expect(starts).toEqual(["Which file?"]);
  });

  it("queues nothing where it is given no reader of the machine", async () => {
    const { roleAdapter, starts } = noting();
    const { d, c } = await daemonWithWorkItem(paneWork, { roleAdapter }).then(async ({ daemon: d, url }) => ({ d, c: await client(url) }));
    await c.message("ready");
    for (const requestId of [1, 2, 3]) c.send({ ...START, kind: "claude", requestId, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 3);
    expect((await d.startRoleSession(1, "Which file?", PROOFER)).state).toBe("working");
    // The run starts once git has named the repository's folder the proofer's commands are refused.
    expect(await until(() => (starts.length > 0 ? starts : undefined), "the run's start")).toEqual(["Which file?"]);
  });

  it("reads once a minute the memory of each agent's own process while one lives, keeps each agent's highest in `agent-memory.json`, and proposes from it once five are measured (scenario 2, the store)", async () => {
    const asked: number[][] = [];
    const readings = [600, 700, 650];
    const machine: MachineReader = {
      read: () => READING,
      sizeOf: () => Promise.resolve(null),
      memoryOf: async (pids) => {
        asked.push([...pids]);
        const kilobytes = (readings.shift() ?? 650) * 1024;
        return new Map(pids.map((pid) => [pid, kilobytes]));
      },
    };
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    // Four agents a daemon of this build measured before, kept in the run folder.
    writeFileSync(join(runDir, "agent-memory.json"), JSON.stringify([500, 520, 540, 560].map((mb) => ({ footprintKilobytes: mb * 1024 }))));
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine, measureMs: 50, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
    const c = await client(url);
    expect((await c.message("ready")).machine?.agents).toMatchObject({ measured: 4, perAgentBytes: 679 * 1024 ** 2 });
    // A wait that measures time on purpose: a read of an agent's memory would have come within it.
    await pause(150, "no read while no agent lives");
    // No agent lives, so nothing is read.
    expect(asked).toEqual([]);
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 1)).session;
    const measured = await c.message("machine", (m) => m.machine.agents.measured === 5 && m.machine.agents.perAgentBytes === 700 * 1024 ** 2);
    // 18,432 MB, half of 36 GB, holds 26 agents at 700 MB, more than the 6 performance cores.
    expect(measured.machine.agents).toMatchObject({ proposed: 6, byMemory: 26 });
    expect(asked[0]).toHaveLength(1);
    c.send({ type: "input", id: pane.id, data: "\n" });
    await c.message("machine", (m) => m.machine.agents.running === 0);
    const after = asked.length;
    // A wait that measures time on purpose: a read after the last agent ended would have come within it.
    await pause(150, "no read after the last agent");
    expect(asked.length).toBe(after);
    expect(JSON.parse(readFileSync(join(runDir, "agent-memory.json"), "utf8"))).toEqual([500, 520, 540, 560, 700].map((mb) => ({ footprintKilobytes: mb * 1024 })));
    expect(statSync(join(runDir, "agent-memory.json")).mode & 0o777).toBe(0o600);
  });

  it("tells the store at each reading which agents live, so it forgets an agent that ended, the last one once none lives", async () => {
    const living = vi.spyOn(AgentMemoryStore.prototype, "keepLiving");
    cleanups.push(() => living.mockRestore());
    const machine: MachineReader = { read: () => READING, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => new Map(pids.map((pid) => [pid, 700 * 1024])) };
    const { c } = await machined({ machine, measureMs: 50 });
    c.send({ ...START, kind: "claude", requestId: 1, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 1)).session;
    await c.until(() => living.mock.calls.some(([names]) => names.has(`pane-${String(pane.id)}`)) || undefined);
    c.send({ type: "input", id: pane.id, data: "\n" });
    await c.message("machine", (m) => m.machine.agents.running === 0);
    const after = living.mock.calls.length;
    await c.until(() => living.mock.calls.length > after || undefined);
    expect([...(living.mock.calls.at(-1)?.[0] ?? ["none read"])]).toEqual([]);
  });

  it("measures a new work item's worktree with one `sizeOf` when its setup's pane exits, keeps the size with the work item, proposes the worktree cap from it, and measures it no more when its setup runs again nor after a restart (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    writeFileSync(join(made.repo, ".worktreesetup"), "read line; exit 0");
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const sized: string[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => (sized.push(folder), Promise.resolve(MEASURED_KB)) };
    const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, setupCommandFor, now: () => 1234 });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Set up", kind: "claude", cols: 80, rows: 24, setupCommand: "read line; exit 0", approvesSetup: true });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    // A wait that measures time on purpose: a measure of the worktree would have begun within it.
    await pause(150, "no measure while the setup runs");
    // The setup still runs, so nothing is measured yet.
    expect(sized).toEqual([]);
    c.send({ type: "input", id: workItem.setup!.paneId!, data: "\n" });
    const measured = await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes !== null);
    // The 15.1 GB free past the 10 GB kept free holds 34 more worktrees at 440 MB.
    expect(measured.machine.worktrees).toEqual({ proposed: 35, set: null, standing: 1, perWorktreeBytes: MEASURED_KB * 1024, keepFreeBytes: 10_000_000_000, left: [] });
    expect(sized).toEqual([workItem.worktree]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems[0].worktreeSize).toEqual({ kilobytes: MEASURED_KB, measuredAt: 1234 });
    // A client is not sent the size with the work item.
    const inbox = c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }>;
    expect(Object.keys(inbox.workItems[0]!)).not.toContain("worktreeSize");
    // The setup run again measures nothing.
    c.send({ type: "runSetup", requestId: 2, workItemId: workItem.id, cols: 80, rows: 24, setupCommand: "read line; exit 0" });
    const rerun = (await c.message("started", (m) => m.requestId === 2)).session;
    c.send({ type: "input", id: rerun.id, data: "\n" });
    await c.message("inbox", (m) => m.workItems.some((w) => w.setup?.paneId === rerun.id && w.setup.state !== "running"));
    // A wait that measures time on purpose: the measure begins once the setup ended, and a second one would have begun within it.
    await pause(150, "no second measure");
    expect(sized).toEqual([workItem.worktree]);
    await d.close();
    const again: string[] = [];
    const { url: next } = await daemon({ runDir, worktreesRoot: made.root, machine: { ...machine, sizeOf: (folder) => (again.push(folder), Promise.resolve(1)) } });
    expect((await (await client(next)).message("ready")).machine?.worktrees.perWorktreeBytes).toBe(MEASURED_KB * 1024);
    // A wait that measures time on purpose: a measure of a worktree whose size the store holds would have begun within it.
    await pause(150, "no measure of a stored size");
    expect(again).toEqual([]);
  });
});
