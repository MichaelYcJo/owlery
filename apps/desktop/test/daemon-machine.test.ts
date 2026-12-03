// layer: pty
// The caps on the machine (`src/daemon/daemon-machine.ts`): the reading of the
// machine, each cap's proposal and the cap a person sets, the turns of the
// heavy commands, the scrollback a pane keeps, and a daemon given no reader.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { ServerMessage } from "../src/shared/protocol";
import type { Machine } from "../src/shared/protocol-machine";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, runFolderWithWorkItem, PROOFER } from "./daemon-run";
import { START, READING, reader, machined } from "./daemon-machine-cases";

describe("the caps on the machine", () => {
  /** What the daemon proposes on that reading, with one work item standing and nothing measured. */
  const PROPOSED: Machine = {
    reading: READING,
    agents: { proposed: 6, byCores: 6, byMemory: 27, set: null, running: 0, perAgentBytes: 679 * 1024 ** 2, measured: 0, queue: [] },
    worktrees: { proposed: null, set: null, standing: 1, perWorktreeBytes: null, keepFreeBytes: 10_000_000_000 },
    panes: { proposed: 8, set: null },
    heavy: { proposed: 1, byCores: 1, byMemory: 2, set: null, queue: [] },
    scrollback: { proposed: 5000, set: null },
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

  it.each([
    ["no whole number", { agents: 2.5 }, "The cap on agents at once is a whole number from 1."],
    ["a number under 1", { worktrees: 0 }, "The cap on worktrees is a whole number from 1."],
    ["a number given as text", { agents: "3" }, "The cap on agents at once is a whole number from 1."],
    ["a cap on panes over 16, beside a value it would take", { agents: 3, panes: 17 }, "The cap on panes side by side is a whole number from 1 to 16."],
    ["a scrollback under 1,000 lines", { scrollback: 999 }, "The scrollback is a whole number from 1,000 to 50,000."],
    ["a scrollback over 50,000 lines", { scrollback: 50_001 }, "The scrollback is a whole number from 1,000 to 50,000."],
  ])("refuses %s with a sentence, and changes, writes and tells nothing", async (_, caps, sentence) => {
    const { runDir, c, both } = await machined();
    c.send({ type: "setCaps", requestId: 7, ...caps });
    expect((await c.message("error", (m) => m.requestId === 7)).message).toBe(sentence);
    c.send({ type: "readMachine" });
    expect((await c.message("machine")).machine).toEqual(PROPOSED);
    for (const each of both) expect(told(each)).toHaveLength(each === c ? 1 : 0);
    expect(existsSync(join(runDir, "limits.json"))).toBe(false);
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

  /** A pane's process that prints, at each number it reads, as many `x` and then a `!`, with no line break, so the output a pane's buffer keeps is cut at its count of characters. */
  const PRINTS = { command: "/bin/sh", args: ["-c", "stty -echo; while read n; do head -c \"$n\" /dev/zero | tr '\\0' x; printf '!'; done"], env: {} };
  /** Has the pane print `count` characters and a `!`, and waits until the client has its `!` number `printed`. */
  const print = async (c: Awaited<ReturnType<typeof client>>, id: number, count: number, printed: number): Promise<void> => {
    c.send({ type: "input", id, data: `${String(count)}\r` });
    await c.until(() => (c.messages.reduce((marks, m) => marks + (m.type === "output" && m.id === id ? m.data.split("!").length - 1 : 0), 0) >= printed ? true : undefined), 20_000);
  };
  /** What the daemon replays of a pane to a client that attaches it now. */
  const replayOf = async (c: Awaited<ReturnType<typeof client>>, id: number): Promise<string> => {
    const replays = () => c.messages.filter((m): m is Extract<ServerMessage, { type: "replay" }> => m.type === "replay" && m.id === id);
    const before = replays().length;
    c.send({ type: "attach", id });
    return (await c.until(() => replays()[before], 20_000)).data;
  };

  it("keeps 256 characters of each pane's output for each line of the scrollback, 1,280,000 at its default of 5,000 lines (scenario B1)", async () => {
    const { c } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_500_000, 1);
    const replay = await replayOf(c, id);
    expect(replay.length).toBe(1_280_000);
    expect(replay.endsWith("x!")).toBe(true);
  });

  it("moves the limit of every live pane's buffer when a person sets the scrollback, drops the older output at once where it is smaller, gives a pane started later the same, and keeps the value for the daemon started next (scenario B2)", async () => {
    const { daemon: d, runDir, c, bystander } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_000_000, 1);
    // A smaller scrollback drops what its 256 characters a line do not hold, with nothing printed since.
    c.send({ type: "setCaps", requestId: 2, scrollback: 1000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 1000);
    expect((await replayOf(c, id)).length).toBe(256_000);
    // A larger one keeps more of what is printed afterwards.
    c.send({ type: "setCaps", requestId: 3, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"scrollback":20000}');
    await print(c, id, 2_000_000, 2);
    expect((await replayOf(c, id)).length).toBe(256_000 + 2_000_001);
    // "Use the default" returns it to 5,000 lines, and the buffer that held more drops its older output.
    c.send({ type: "setCaps", requestId: 4, scrollback: null });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === null && told(bystander).length === 3);
    expect((await replayOf(c, id)).length).toBe(1_280_000);
    c.send({ type: "setCaps", requestId: 5, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000 && told(bystander).length === 4);
    await d.close();

    // The daemon started next on the run folder reads it, and a pane it starts keeps 5,120,000 characters.
    const { url } = await daemon({ runDir, machine: reader().machine, commandFor: () => PRINTS });
    const again = await client(url);
    expect((await again.message("ready")).machine?.scrollback).toEqual({ proposed: 5000, set: 20_000 });
    again.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const pane = (await again.message("started", (m) => m.requestId === 1)).session.id;
    await print(again, pane, 5_500_000, 1);
    expect((await replayOf(again, pane)).length).toBe(5_120_000);
  });

  it("answers a `readHeavyRuns` with one row for each command of each repository the runs' file holds, to the client that asked alone (scenario I)", async () => {
    const { runDir, c, bystander, ready } = await machined();
    const item = ready.workItems[0];
    const run = { askedAt: 0, beside: false, alone: false, load: 2, exitCode: 0 };
    // The longest run comes first, the most memory and the highest load in different runs, and a folder no work item names is a row of its own for each folder.
    const lines = [
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 180_000, peakMemory: 1024 ** 3, highestLoad: 13.1 },
      { ...run, repo: item?.repo, workItemId: 1, folder: item?.worktree, name: "Broad gate", startedAt: 0, endedAt: 60_000, peakMemory: 2 * 1024 ** 3, highestLoad: 9.5 },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/scratch", name: "test", startedAt: 0, endedAt: 5_000, peakMemory: null, highestLoad: null, exitCode: null },
      { ...run, repo: null, workItemId: null, folder: "/Users/someone/other", name: "test", startedAt: 0, endedAt: 7_000, peakMemory: null, highestLoad: 4, exitCode: 1 },
    ];
    writeFileSync(join(runDir, "heavy-runs.jsonl"), lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
    c.send({ type: "readHeavyRuns" });
    expect((await c.message("heavyRuns")).runs).toEqual([
      { repo: item?.repo, repoName: item?.repoName, name: "Broad gate", runs: 2, longestMs: 180_000, mostMemory: 2 * 1024 ** 3, highestLoad: 13.1 },
      { repo: null, repoName: "scratch", name: "test", runs: 1, longestMs: 5_000, mostMemory: null, highestLoad: null },
      { repo: null, repoName: "other", name: "test", runs: 1, longestMs: 7_000, mostMemory: null, highestLoad: 4 },
    ]);
    expect(bystander.messages.some((m) => m.type === "heavyRuns")).toBe(false);
  });

  it("tells every client the count of the agents that run when a pane of a kind that reports its state opens and when its process ends, and nothing when a shell opens", async () => {
    const { c, both } = await machined();
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 1);
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 2)).session;
    for (const each of both) expect((await each.message("machine")).machine.agents.running).toBe(1);
    c.send({ type: "input", id: pane.id, data: "\n" });
    for (const each of both) await each.message("machine", (m) => m.machine.agents.running === 0);
    for (const each of both) expect(told(each).map((m) => m.agents.running)).toEqual([1, 0]);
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
});
