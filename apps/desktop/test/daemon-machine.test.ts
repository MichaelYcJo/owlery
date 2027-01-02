// layer: daemon
// The caps on the machine (`src/daemon/daemon-machine.ts`): the reading of the
// machine, each cap's proposal and the cap a person sets, the turns of the
// heavy commands, the runs of those commands, a daemon given no reader, the
// queue of headless sessions alone at an archive, the measure of a headless
// session's memory, the measures of the worktrees, and the plan's disk.
// The scrollback a pane keeps and the count of agents as a pane opens and
// exits stand in `daemon-machine-panes.test.ts`, and the queue and the
// measures a live pane takes part in in `daemon-machine-queue.test.ts`. Every
// daemon runs on the fake adapter, on a temporary repository, and no case
// starts an agent or a pane.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { MachineReader } from "../src/daemon/machine";
import type { ServerMessage } from "../src/shared/protocol";
import type { Machine } from "../src/shared/protocol-machine";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { READY_REASON } from "../src/daemon/ready-worktree";
import { readKeepings } from "./ready-file";
import { removeFolder } from "./remove-folder";
import { branchedWorktree, git, temporaryRepository } from "./repositories";
import { cleanups, daemon, client, runFolderWithWorkItem, PROOFER } from "./daemon-run";
import { heldWork } from "./held-work";
import { pause, until } from "./waits";
import { MEASURED_KB, READING, reader, machined, newest, noting, storedAt, storedIn } from "./daemon-machine-cases";

describe("the caps on the machine", () => {
  /** What the daemon proposes on that reading, with one work item standing and nothing measured. */
  const PROPOSED: Machine = {
    reading: READING,
    agents: { proposed: 6, byCores: 6, byMemory: 27, set: null, running: 0, perAgentBytes: 679 * 1024 ** 2, measured: 0, countsCompressed: true, queue: [] },
    worktrees: { proposed: null, set: null, standing: 1, perWorktreeBytes: null, keepFreeBytes: 10_000_000_000, left: [] },
    panes: { proposed: 8, set: null },
    heavy: { proposed: 1, byCores: 1, byMemory: 2, set: null, queue: [] },
    scrollback: { proposed: 5000, set: null },
    diskKeptFree: { proposed: 10, set: null, holds: false },
    usageHold: { proposed: 90, set: null },
  };
  const told = (c: { messages: ServerMessage[] }): Machine[] => c.messages.flatMap((m) => (m.type === "machine" ? [m.machine] : []));


  it("sends in `ready` what it read of the machine, the worktrees' folder's disk among it, and each cap's proposal with the numbers it came from, each cap following its proposal (scenario 1)", async () => {
    const { ready, reads, root } = await machined();
    expect(ready.machine).toEqual(PROPOSED);
    // Once at the daemon's start, and again at each of the two hellos.
    expect(reads).toEqual([root, root, root]);
  });

  it("takes a cap a person sets, tells every client after its `done`, keeps it in `limits.json` for the daemon started next on the run folder, and follows the proposal again once the cap is set to null (scenario 3)", async () => {
    const { daemon: d, runDir, c, both } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    for (const each of both) expect((await each.message("machine")).machine.agents).toEqual({ ...PROPOSED.agents, set: 3 });
    const done = c.messages.findIndex((m) => m.type === "done" && m.requestId === 1);
    expect(done).toBeGreaterThan(-1);
    expect(done).toBeLessThan(c.messages.findIndex((m) => m.type === "machine"));
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"agents":3}');
    expect(statSync(join(runDir, "limits.json")).mode & 0o777).toBe(0o600);
    // A field that is absent is left as it is.
    c.send({ type: "setCaps", requestId: 2, panes: 12 });
    expect((await c.message("machine", (m) => m.machine.panes.set === 12)).machine).toMatchObject({ agents: { set: 3 }, worktrees: { set: null }, panes: { proposed: 8, set: 12 } });
    await d.close();

    const { machine } = reader();
    const { url: again } = await daemon({ runDir, machine });
    expect((await (await client(again)).message("ready")).machine).toMatchObject({ agents: { proposed: 6, set: 3 }, panes: { proposed: 8, set: 12 } });
  });

  it("follows the proposal again where a person sets a cap to null, and writes the file without it", async () => {
    const { runDir, c, bystander } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3, worktrees: 40 });
    await bystander.message("machine");
    c.send({ type: "setCaps", requestId: 2, agents: null });
    expect((await bystander.message("machine", (m) => m.machine.agents.set === null)).machine).toMatchObject({ agents: { proposed: 6, set: null }, worktrees: { set: 40 } });
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"worktrees":40}');
  });

  // One refusal alone: `machine.test.ts` holds each refusal of a cap, with `shared/machine.ts#capRefusal`.
  it.each([["a cap on panes over 16, beside a value it would take", { agents: 3, panes: 17 }, "The cap on panes side by side is a whole number from 1 to 16."]])("refuses %s with a sentence, and changes, writes and tells nothing", async (_, caps, sentence) => {
    const { runDir, c, both } = await machined();
    c.send({ type: "setCaps", requestId: 7, ...caps });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe(sentence);
    c.send({ type: "readMachine" });
    expect((await c.message("machine")).machine).toEqual(PROPOSED);
    for (const each of both) expect(told(each)).toHaveLength(each === c ? 1 : 0);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
  });

  it("takes the disk kept free a person sets while a session waits for the agent cap: tells both windows the number and its bytes, counts the next plan with it, leaves the queue as it stood, and keeps it for the daemon started next until it returns to 10 GB (N2, N3)", async () => {
    // The first session holds the one place for as long as the case runs.
    const { daemon: d, runDir, root, c, both, ready } = await machined({ roleAdapter: noting(600_000).roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    await d.startRoleSession(1, "Runs", PROOFER);
    const waits = await d.startRoleSession(1, "Waits", PROOFER);
    for (const each of both) await each.message("machine", (m) => m.machine.agents.queue.length === 1);
    const plan = async (requestId: number) => {
      c.send({ type: "planWorkItem", requestId, repo: ready.workItems[0]?.repo ?? "", title: "Next" });
      return (await c.message("workItemPlan", (m) => m.requestId === requestId)).disk?.keepFreeBytes;
    };
    expect(await plan(2)).toBe(10_000_000_000);
    // Each number, 0 and one larger than the disk's 494.4 GB among them, reaches both windows.
    for (const [at, kept] of [0, 1000, 20].entries()) {
      c.send({ type: "setCaps", requestId: 10 + at, diskKeptFree: kept });
      for (const each of both) {
        const { machine } = await each.message("machine", (m) => m.machine.diskKeptFree?.set === kept);
        expect(machine).toMatchObject({ diskKeptFree: { proposed: 10, set: kept }, worktrees: { keepFreeBytes: kept * 1e9 }, agents: { running: 1, queue: [waits.id] } });
      }
      expect(await plan(20 + at)).toBe(kept * 1e9);
    }
    // One refused value keeps nothing of its Save.
    c.send({ type: "setCaps", requestId: 30, panes: 2, diskKeptFree: -1 });
    expect((await c.message("error", (m) => m.requestId === 30)).message).toBe("The disk kept free is a whole number of gigabytes from 0.");
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"agents":1,"diskKeptFree":20}');
    await d.close();

    const { url } = await daemon({ runDir, worktreesRoot: root, machine: reader().machine });
    const next = await client(url);
    expect((await next.message("ready")).machine).toMatchObject({ diskKeptFree: { proposed: 10, set: 20 }, worktrees: { keepFreeBytes: 20_000_000_000 }, panes: { set: null } });
    next.send({ type: "setCaps", requestId: 1, diskKeptFree: null });
    expect((await next.message("machine", (m) => m.machine.diskKeptFree?.set === null)).machine.worktrees.keepFreeBytes).toBe(10_000_000_000);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"agents":1}');
  });

  it("answers `done`, and tells and writes nothing, where a cap is set to the value it holds", async () => {
    const { runDir, c, bystander } = await machined();
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    await bystander.message("machine");
    rmSync(join(runDir, "limits.json"));
    c.send({ type: "setCaps", requestId: 2, agents: 3, worktrees: null });
    await c.message("done", (m) => m.requestId === 2);
    bystander.send({ type: "readMachine" });
    expect((await bystander.message("machine", (m) => m.machine.agents.set === 3 && told(bystander).length === 2)).machine.agents.set).toBe(3);
    expect(told(c)).toHaveLength(1);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
  });

  it("keeps a cap in memory and stays up where its run folder cannot be written, and says so in its log", async () => {
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const unwritable = mkdtempSync(join(tmpdir(), "owlery-caps-"));
    cleanups.push(() => removeFolder(unwritable));
    const { url, c } = await machined({ runDir: join(unwritable, "removed") });
    c.send({ type: "setCaps", requestId: 1, panes: 2 });
    await c.message("done", (m) => m.requestId === 1);
    expect((await c.message("machine")).machine.panes.set).toBe(2);
    expect((await (await client(url)).message("ready")).machine?.panes.set).toBe(2);
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the caps on the machine were not written: /)]);
  });

  it("counts a headless session while it works, and tells every client when it starts and when it ends", async () => {
    const { daemon: d, c, both } = await machined({ roleAdapter: fakeAdapter({ delayMs: 200 }) });
    await d.startRoleSession(1, "Which file?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    for (const each of both) await each.message("machine", (m) => m.machine.agents.running === 0);
    for (const each of both) expect(told(each).map((m) => m.agents.running)).toEqual([1, 0]);
  });

  it("reads the machine again at a `readMachine`, and sends what it read to the client that asked alone", async () => {
    const { reads, c, bystander } = await machined();
    const before = reads.length;
    c.send({ type: "readMachine" });
    expect((await c.message("machine")).machine).toEqual(PROPOSED);
    expect(reads.length).toBe(before + 1);
    bystander.send({ type: "setCaps", requestId: 3, panes: 2 });
    await bystander.message("machine");
    expect(told(bystander)).toHaveLength(1);
    expect(told(c).map((m) => m.panes.set)).toEqual([null, 2]);
  });

  it("gives as many heavy commands a turn at once as the limit says, the default from the reading and then the value a person sets, which outlives the daemon, and tells every client the queue of heavy commands (scenario E)", async () => {
    const { daemon: d, runDir, c, both, ready } = await machined();
    const worktree = ready.workItems[0]?.worktree ?? "";
    const giver = d.turnGiver();
    const first = await giver.ask({ folder: worktree, name: "test", place: "build", alone: false }).turn;
    const second = giver.ask({ folder: "/elsewhere", name: "install", place: "outside", alone: false });
    expect(second.waits).toBe(true);
    for (const each of both) {
      const queue = (await each.message("machine", (m) => m.machine.heavy.queue.length === 2)).machine.heavy.queue;
      expect(queue.map(({ workItemId, folder, name, place, state }) => ({ workItemId, folder, name, place, state }))).toEqual([
        { workItemId: 1, folder: worktree, name: "test", place: "build", state: "running" },
        { workItemId: null, folder: "/elsewhere", name: "install", place: "outside", state: "waiting" },
      ]);
    }
    // A value over the machine's 12 cores is refused, and nothing changes.
    c.send({ type: "setCaps", requestId: 1, heavyCommands: 13 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("The limit on heavy commands at once is a whole number from 1 to 12.");
    c.send({ type: "setCaps", requestId: 2, heavyCommands: 2 });
    // The raised limit gives the command that waited its turn at once.
    expect(await second.turn).not.toBeNull();
    expect((await c.message("machine", (m) => m.machine.heavy.set === 2 && m.machine.heavy.queue.every(({ state }) => state === "running"))).machine.heavy.set).toBe(2);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"heavyCommands":2}');
    first?.end();
    (await second.turn)?.end();
    await d.close();

    // The daemon started next on the run folder gives two turns at once.
    const { machine } = reader();
    const { daemon: again, url } = await daemon({ runDir, machine });
    expect((await (await client(url)).message("ready")).machine?.heavy).toMatchObject({ proposed: 1, set: 2 });
    const next = again.turnGiver();
    const one = await next.ask({ folder: "/a", name: "test", place: "outside", alone: false }).turn;
    const two = next.ask({ folder: "/b", name: "test", place: "outside", alone: false });
    expect(two.waits).toBe(false);
    one?.end();
    (await two.turn)?.end();
    await again.close();

    // A value over the machine's cores, written by hand, is read as none, and the daemon follows the default of 1.
    writeFileSync(join(runDir, "limits.json"), '{"heavyCommands":13}');
    const { daemon: third, url: thirdUrl } = await daemon({ runDir, machine: reader().machine });
    expect((await (await client(thirdUrl)).message("ready")).machine?.heavy).toMatchObject({ proposed: 1, set: null });
    const held = await third.turnGiver().ask({ folder: "/a", name: "test", place: "outside", alone: false }).turn;
    expect(third.turnGiver().ask({ folder: "/b", name: "test", place: "outside", alone: false }).waits).toBe(true);
    held?.end();
  });

  it("answers a `readHeavyRuns` with one row for each command of each repository the runs' file holds, to the client that asked alone, and takes the memory of a run of an earlier build as not read while its length and load count (scenario I, S6 of #2226)", async () => {
    const { runDir, c, bystander, ready } = await machined();
    const item = ready.workItems[0];
    const run = { askedAt: 0, beside: false, alone: false, load: 2, exitCode: 0 };
    // The longest run comes first, the most memory and the highest load in different runs, and a folder no work item names is a row of its own for each folder.
    const lines = [
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 180_000, peakFootprint: 1024 ** 3, peakMemory: null, highestLoad: 13.1 },
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 60_000, peakFootprint: 2 * 1024 ** 3, peakMemory: null, highestLoad: 9.5 },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/scratch", name: "test", startedAt: 0, endedAt: 5_000, peakFootprint: null, peakMemory: null, highestLoad: null, exitCode: null },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/other", name: "test", startedAt: 0, endedAt: 7_000, peakFootprint: null, peakMemory: null, highestLoad: 4, exitCode: 1 },
      // Two runs of an earlier build, whose figure counted shared memory once for each process: one beside a run of this build, and one of a command that has not run since.
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 240_000, peakMemory: 9 * 1024 ** 3, highestLoad: 2 },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/old", name: "test", startedAt: 0, endedAt: 9_000, peakMemory: 9 * 1024 ** 3, highestLoad: 6 },
    ];
    writeFileSync(join(runDir, "heavy-runs.jsonl"), lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
    c.send({ type: "readHeavyRuns" });
    expect((await c.message("heavyRuns")).runs).toEqual([
      { repo: item?.repo, repoName: item?.repoName, name: "Broad gate", runs: 3, longestMs: 240_000, mostMemory: 2 * 1024 ** 3, highestLoad: 13.1 },
      { repo: null, repoName: "scratch", name: "test", runs: 1, longestMs: 5_000, mostMemory: null, highestLoad: null },
      { repo: null, repoName: "other", name: "test", runs: 1, longestMs: 7_000, mostMemory: null, highestLoad: 4 },
      { repo: null, repoName: "old", name: "test", runs: 1, longestMs: 9_000, mostMemory: null, highestLoad: 6 },
    ]);
    expect(bystander.messages.some((m) => m.type === "heavyRuns")).toBe(false);
  });

  it("sends no `machine` in `ready` nor a disk with a plan, takes no cap, reads nothing and writes no file where it is given no reader (scenario 10)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    expect("machine" in (await c.message("ready"))).toBe(false);
    c.send({ type: "readMachine" });
    c.send({ type: "setCaps", requestId: 1, agents: 3 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe("This daemon keeps no cap on the machine.");
    expect(told(c)).toEqual([]);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
    c.send({ type: "planWorkItem", requestId: 2, repo: made.repo, title: "Next" });
    expect("disk" in (await c.message("workItemPlan", (m) => m.requestId === 2))).toBe(false);
  });

  it("ends a work item's queued session before its working one at an archive, so the place the working one frees starts none of them, and writes the one entry of the run that ran (scenario 9)", async () => {
    const { roleAdapter, starts } = noting(600_000);
    const { daemon: d, c } = await machined({ roleAdapter });
    c.send({ type: "setCaps", requestId: 1, agents: 1 });
    await c.message("done", (m) => m.requestId === 1);
    const first = await d.startRoleSession(1, "First?", PROOFER);
    await c.message("machine", (m) => m.machine.agents.running === 1);
    const second = await d.startRoleSession(1, "Second?", PROOFER);
    expect(second.state).toBe("queued");
    c.send({ type: "archiveWorkItem", requestId: 4, id: 1, running: { panes: [], headless: [first.id, second.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The first run starts once git has named the repository's folder the proofer's commands are refused, which can be after the archive ended the session.
    expect(await until(() => (starts.length > 0 ? starts : undefined), "the first run's start")).toEqual(["First?"]);
    expect(c.messages.some((m) => m.type === "headless" && m.headless.id === second.id && m.headless.state === "working")).toBe(false);
    expect(newest(c, second.id)).toMatchObject({ state: "failed", stopped: "request" });
    c.send({ type: "readLedger", requestId: 5, workItemId: 1 });
    expect((await c.message("ledger", (m) => m.requestId === 5)).entries).toHaveLength(1);
  });

  it("reads the memory of a working headless session's own process, as its adapter hands it over", async () => {
    const asked: number[][] = [];
    // The session works until the daemon closes.
    const fake = fakeAdapter({ work: heldWork().work });
    const roleAdapter: RoleAdapter = { ...fake, start: async (options, listener) => ({ ...(await fake.start(options, listener)), pid: 4242 }) };
    const machine: MachineReader = { read: () => READING, sizeOf: () => Promise.resolve(null), memoryOf: async (pids) => (asked.push([...pids]), new Map(pids.map((pid) => [pid, 700 * 1024]))) };
    const { daemon: d, c } = await machined({ roleAdapter, machine, measureMs: 50 });
    await d.startRoleSession(1, "Which file?", PROOFER);
    expect((await c.message("machine", (m) => m.machine.agents.measured === 1)).machine.agents.measured).toBe(1);
    expect(asked[0]).toEqual([4242]);
  });

  it("keeps nothing of a reading of the agents' memory that comes after its close, and does not wait for it (S5)", async () => {
    const fake = fakeAdapter({ work: heldWork().work });
    const roleAdapter: RoleAdapter = { ...fake, start: async (options, listener) => ({ ...(await fake.start(options, listener)), pid: 4242 }) };
    const readings: ((read: Map<number, number>) => void)[] = [];
    const machine: MachineReader = { read: () => READING, sizeOf: () => Promise.resolve(null), memoryOf: () => new Promise((answer) => readings.push(answer)) };
    const { daemon: d, runDir } = await machined({ roleAdapter, machine, measureMs: 50 });
    await d.startRoleSession(1, "Which file?", PROOFER);
    await until(() => (readings.length > 0 ? true : undefined), "a reading under way");
    await d.close();
    for (const answer of readings) answer(new Map([[4242, 700 * 1024]]));
    // A wait that measures time on purpose: a measure kept would stand in the run folder within it.
    await pause(50, "no measure kept of a reading that came after the close");
    expect(existsSync(join(runDir, "agent-memory.json"))).toBe(false);
  });

  it("measures at its start each standing worktree that has no size, one at a time, keeps none where `sizeOf` gives none, and measures at once a new work item whose repository names no setup (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const first = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    const second = await branchedWorktree({ folder: made.repo, title: "Second", root: made.root });
    const kept = await branchedWorktree({ folder: made.repo, title: "Kept", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "First", first, null), storedAt(2, "Second", second, null), storedAt(3, "Kept", kept, 100)])] }));
    const asked: { folder: string; answer: (kilobytes: number | null) => void }[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => new Promise((answer) => asked.push({ folder, answer })) };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine });
    const c = await client(url);
    await c.message("ready");
    // A wait that measures time on purpose: the second measure would have begun within it, had it not waited for the first.
    await pause(100, "no second measure beside the first");
    // The second waits for the first, and the one measured before is measured no more.
    expect(asked.map((each) => each.folder)).toEqual([first.worktree]);
    asked[0]!.answer(1000);
    await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes === 1000 * 1024);
    await until(() => (asked.length >= 2 ? true : undefined), "the second measure", { read: () => asked.map((each) => each.folder) });
    // A wait that measures time on purpose: a measure of the worktree whose size is stored would have begun within it.
    await pause(50, "no measure of a stored size beside the second");
    expect(asked.map((each) => each.folder)).toEqual([first.worktree, second.worktree]);
    asked[1]!.answer(null);
    // A wait that measures time on purpose: a size kept for the measure that gave none would stand in the store within it.
    await pause(50, "no size kept for a measure that gave none");
    const stored = () => JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize);
    expect(stored()).toEqual([{ kilobytes: 1000, measuredAt: expect.any(Number) }, null, { kilobytes: 100, measuredAt: 1 }]);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "No setup", cols: 80, rows: 24, setupCommand: null });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(workItem.setup).toBeNull();
    await until(() => (asked.length >= 3 ? true : undefined), "the new work item's measure", { read: () => asked.map((each) => each.folder) });
    // A wait that measures time on purpose: a measure of any worktree but the new work item's would have begun within it.
    await pause(100, "no other measure beside the new work item's");
    expect(asked.map((each) => each.folder)).toEqual([first.worktree, second.worktree, workItem.worktree]);
    asked[2]!.answer(3000);
    expect((await c.message("machine", (m) => m.machine.worktrees.perWorktreeBytes === 3000 * 1024)).machine.worktrees.standing).toBe(4);
  });

  it("waits at its close for the measure of a worktree under way, keeps no size it gives after the close, and starts no measure queued behind it (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const first = await branchedWorktree({ folder: made.repo, title: "First", root: made.root });
    const second = await branchedWorktree({ folder: made.repo, title: "Second", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "First", first, null), storedAt(2, "Second", second, null)])] }));
    const asked: { folder: string; answer: (kilobytes: number | null) => void }[] = [];
    const machine: MachineReader = { ...reader().machine, sizeOf: (folder) => new Promise((answer) => asked.push({ folder, answer })) };
    const { daemon: d } = await daemon({ runDir, worktreesRoot: made.root, machine });
    await until(() => (asked.length === 1 ? true : undefined), "the first measure", { read: () => asked.length });
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that did not wait for the measure would resolve within it.
    await pause(300, "a close that waits for no measure");
    expect(closed).toBe(false);
    asked[0]!.answer(1000);
    await closing;
    expect(asked.map((each) => each.folder)).toEqual([first.worktree]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize)).toEqual([null, null]);
  });

  it("ends at its close the measure of a worktree under way through the close's signal, which the measure's `du` takes, and keeps no size (scenario 13)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const only = await branchedWorktree({ folder: made.repo, title: "Only", root: made.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "Only", only, null)])] }));
    // A measure that ends only where its signal fires, as a `du` that the signal ends gives no size.
    const asked: { folder: string; ended: AbortSignal | undefined }[] = [];
    const machine: MachineReader = {
      ...reader().machine,
      sizeOf: (folder, ended) =>
        new Promise((answer) => {
          asked.push({ folder, ended });
          ended?.addEventListener("abort", () => answer(null), { once: true });
        }),
    };
    const { daemon: d } = await daemon({ runDir, worktreesRoot: made.root, machine });
    await until(() => (asked.length === 1 ? true : undefined), "the measure", { read: () => asked.length });
    expect(asked[0]!.ended?.aborted).toBe(false);
    await d.close();
    expect(asked[0]!.ended?.aborted).toBe(true);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems.map((item: { worktreeSize: unknown }) => item.worktreeSize)).toEqual([null]);
  });

  it("lists in `worktrees.left` each ready worktree its file lists as leaving and git refuses to remove, with its folder and git's line, tells every client once the keeper's try ends, and lists none at the start after the person removed the folder by hand (scenarios Said in the Machine dialog and Removed by hand)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { runDir } = await runFolderWithWorkItem(made, "Pane work");
    // A ready worktree under git's lock whose `.git` file is a folder: git refuses its removal, and its repair does not answer the refusal.
    const folder = join(made.root, "project", ".owlery-ready-a1b2c3");
    git(made.repo, "worktree", "add", "--detach", "--lock", "--reason", READY_REASON, folder);
    rmSync(join(folder, ".git"));
    mkdirSync(join(folder, ".git"));
    writeFileSync(join(runDir, READY_FILE), JSON.stringify({ repositories: {}, leaving: { [folder]: made.repo } }));
    const { machine } = reader();
    const { daemon: first, url } = await daemon({ runDir, worktreesRoot: made.root, machine });
    const c = await client(url);
    const bystander = await client(url);
    const lastLeft = (each: { messages: ServerMessage[] }) => each.messages.flatMap((m) => (m.type === "ready" || m.type === "machine" ? [m.machine] : [])).at(-1)?.worktrees.left;
    const REFUSED = [{ folder, why: expect.stringMatching(/^fatal: validation failed, cannot remove working tree: /u) as unknown as string }];
    for (const each of [c, bystander]) await until(() => (lastLeft(each)?.length === 1 ? true : undefined), "the worktree the keeper could not remove, in the machine", { read: () => lastLeft(each) });
    expect([lastLeft(c), lastLeft(bystander)]).toEqual([REFUSED, REFUSED]);
    expect(readKeepings(runDir).leaving).toEqual(new Map([[folder, made.repo]]));
    await first.close();

    removeFolder(folder);
    const { url: again } = await daemon({ runDir, worktreesRoot: made.root, machine });
    const next = await client(again);
    await until(() => (readKeepings(runDir).leaving.size === 0 ? true : undefined), "the file listing nothing", { read: () => readKeepings(runDir).leaving });
    await next.message("ready");
    expect(lastLeft(next)).toEqual([]);
  });

  it("answers a plan with the free disk it reads then, the 10 GB kept free, the largest worktree measured in the plan's repository, the worktrees that stand and the cap (scenario 11)", async () => {
    const made = temporaryRepository();
    const other = temporaryRepository("other");
    const unmeasured = temporaryRepository("unmeasured");
    cleanups.push(made.remove, other.remove, unmeasured.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const one = await branchedWorktree({ folder: made.repo, title: "One", root: made.root });
    const two = await branchedWorktree({ folder: made.repo, title: "Two", root: made.root });
    const elsewhere = await branchedWorktree({ folder: other.repo, title: "Elsewhere", root: other.root });
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 3, nextGroupId: 1, repositories: [storedIn(1, made.repo, [storedAt(1, "One", one, 300_000), storedAt(2, "Two", two, MEASURED_KB)]), storedIn(2, other.repo, [storedAt(3, "Elsewhere", elsewhere, 2_000_000)])] }));
    const { machine, reads } = reader();
    const low = { ...READING, disk: { freeBytes: 10_200_000_000, totalBytes: 494_384_795_648 } };
    const { url } = await daemon({ runDir, worktreesRoot: made.root, machine: { ...machine, read: (folder) => (machine.read(folder), low) } });
    const c = await client(url);
    await c.message("ready");
    const before = reads.length;
    c.send({ type: "planWorkItem", requestId: 1, repo: made.repo, title: "Next" });
    // The 0.2 GB past the 10 GB kept free holds no more worktree at the 2 GB of the largest measured anywhere, so the cap is the 3 that stand.
    expect((await c.message("workItemPlan", (m) => m.requestId === 1)).disk).toEqual({ freeBytes: 10_200_000_000, keepFreeBytes: 10_000_000_000, needsBytes: MEASURED_KB * 1024, standing: 3, cap: 3 });
    expect(reads.length).toBe(before + 1);
    c.send({ type: "setCaps", requestId: 2, worktrees: 5 });
    await c.message("done", (m) => m.requestId === 2);
    c.send({ type: "planWorkItem", requestId: 3, repo: unmeasured.repo, title: "Next" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 3)).disk).toEqual({ freeBytes: 10_200_000_000, keepFreeBytes: 10_000_000_000, needsBytes: null, standing: 3, cap: 5 });
  });
});
