// layer: logic
// The run of a ready worktree's setup (`src/daemon/ready-setup-run.ts`): its
// ask at the place `ready`, the command it starts, how it ends, and how it
// gives its turn up to any other heavy command and asks again. Each case
// gives the run the keeper of turns and a start that runs no process, whose
// command the case ends. The command in the person's login shell under a
// real pseudo-terminal, ended by an ask on the daemon's turn socket, stands
// in `ready-setup-run-pty.test.ts`.
import { describe, expect, it } from "vitest";
import { inLoginShell } from "../src/daemon/login-shell";
import { MachineTurns } from "../src/daemon/machine-turns";
import { LEFT_UNREAD, READY_SETUP_BOUND_MS, type ReadyCommand, type ReadyStart, boundSays, groupsOf, readySetupCommand, runReadySetup } from "../src/daemon/ready-setup-run";
import { type HeavyRunTaken, turnGiver } from "../src/daemon/turn-socket";
import { until } from "./waits";

const AT = 1_795_388_700_000;
const SETUP = { repo: "/work/project", folder: "/worktrees/project/.owlery-ready-a1", command: "pnpm install", ports: { first: 41000, count: 10 } };
const ENV = { SHELL: "/bin/bash", HOME: "/Users/person" };

/** One start of the command as the fake start saw it: the command, its folder, whether the run ended it, and the exit the case gives it. */
interface Started {
  command: ReadyCommand;
  cwd: string;
  ended: boolean;
  exit(exitCode: number, signal?: number): void;
}

/** A start that runs no process: each start is listed, exits when the case says, and ends with the signal SIGKILL, 9, when the run ends it, which says whether what it had started was `read`. */
function fakeStart(read = true): { start: ReadyStart; started: Started[] } {
  const started: Started[] = [];
  const start: ReadyStart = (command, cwd) => {
    let resolve: (exit: { exitCode: number; signal: number }) => void = () => {};
    const exited = new Promise<{ exitCode: number; signal: number }>((settle) => (resolve = settle));
    const run: Started = { command, cwd, ended: false, exit: (exitCode, signal = 0) => resolve({ exitCode, signal }) };
    started.push(run);
    return {
      exited,
      end: async () => {
        run.ended = true;
        run.exit(0, 9);
        await exited;
        return read;
      },
      stopMemory: () => 4_096,
    };
  };
  return { start, started };
}

/** The keeper of the limit given, its giver, the lines it kept and the states the run was told, on a clock that moves a second at each read. */
function machine(limit: number) {
  let at = AT;
  const now = (): number => (at += 1_000);
  const turns = new MachineTurns({ limit, now, load: () => null });
  const kept: HeavyRunTaken[] = [];
  const giver = turnGiver(turns, { cores: 4, now, kept: (run) => kept.push(run) });
  const told: string[] = [];
  return { turns, giver, kept, told, now };
}

/** The queue as one line for each ask: its state, its name and its place. */
const shown = (turns: MachineTurns): string[] => turns.queue().map(({ state, name, place }) => `${state} ${name} at ${place}`);

describe("the run of a ready worktree's setup", () => {
  it("asks its turn at `ready` with its name, its folder and the main checkout, starts the command whole in the person's interactive login shell with the block of ports once the turn comes, and succeeds where the command exits with 0; the run's line names the main checkout", async () => {
    const { turns, giver, kept, told, now } = machine(1);
    const { start, started } = fakeStart();
    const held = (await turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    const run = runReadySetup(SETUP, { giver, env: ENV, start, now, told: (state) => told.push(state) });
    expect(shown(turns)).toEqual(["running test at build", "waiting Ready worktree at ready"]);
    expect(told).toEqual(["waiting"]);
    expect(started).toEqual([]);
    held.end();
    const [first] = await until(() => (started.length === 1 ? started : undefined), "the command's start");
    expect(first).toMatchObject({ cwd: SETUP.folder, command: { command: "/bin/bash", args: ["-l", "-i", "-c", "pnpm install"], env: { OWLERY_PORT: "41000", OWLERY_PORT_COUNT: "10", PORT: "41000" } } });
    expect(told).toEqual(["waiting", "setting up"]);
    first!.exit(0);
    const end = await run;
    expect(end).toEqual({ state: "succeeded", exitCode: 0, failure: null, startedAt: expect.any(Number), endedAt: expect.any(Number) });
    if (end.state !== "stopped") expect(end.endedAt).toBeGreaterThan(end.startedAt);
    expect(kept).toMatchObject([{ repo: SETUP.repo, folder: SETUP.folder, name: "Ready worktree", exitCode: 0, peakFootprint: 4_096, beside: false, alone: false }]);
    expect(turns.queue()).toEqual([]);
  });

  it("starts the command as the login shell takes a line, beside the block of ports, where that shell is no POSIX shell (S2 and S3 of #2099)", () => {
    const { env, ...launch } = inLoginShell({ SHELL: "/bin/tcsh" }, "pnpm install");
    expect(readySetupCommand({ SHELL: "/bin/tcsh" }, "pnpm install", null)).toEqual({ ...launch, env });
    expect(readySetupCommand({ SHELL: "/bin/tcsh" }, "pnpm install", SETUP.ports).env).toMatchObject({ ...env, OWLERY_PORT: "41000" });
  });

  it("runs the command under `/bin/zsh` where the daemon's environment names no shell", async () => {
    const { giver } = machine(1);
    const { start, started } = fakeStart();
    const run = runReadySetup({ ...SETUP, ports: null }, { giver, env: {}, start });
    const [first] = await until(() => (started.length === 1 ? started : undefined), "the command's start");
    expect(first?.command).toEqual({ command: "/bin/zsh", args: ["-l", "-i", "-c", "pnpm install"], env: {} });
    first!.exit(0);
    expect(await run).toMatchObject({ state: "succeeded" });
  });

  it("ends its command at once where another heavy command asks while it holds the turn, lets the turn go to that ask, reads waiting again and asks at `ready` again, and runs the command from its start in the next turn", async () => {
    const { turns, giver, kept, told } = machine(1);
    const { start, started } = fakeStart();
    const run = runReadySetup(SETUP, { giver, env: ENV, start, told: (state) => told.push(state) });
    await until(() => (started.length === 1 ? true : undefined), "the command's first start");
    const gate = turns.ask({ folder: "/work/gate", name: "Broad gate", place: "gate" });
    expect(gate.waits).toBe(true);
    const gateTurn = (await gate.turn)!;
    expect(started[0]?.ended).toBe(true);
    // It asks again once the end of the command said what it had read.
    await until(() => (turns.queue().length === 2 ? true : undefined), "the setup's second ask");
    expect(shown(turns)).toEqual(["running Broad gate at gate", "waiting Ready worktree at ready"]);
    expect(told).toEqual(["waiting", "setting up", "waiting"]);
    expect(kept).toMatchObject([{ name: "Ready worktree", exitCode: null, peakFootprint: 4_096 }]);
    gateTurn.end();
    await until(() => (started.length === 2 ? true : undefined), "the command's second start");
    expect(started[1]?.ended).toBe(false);
    expect(told).toEqual(["waiting", "setting up", "waiting", "setting up"]);
    started[1]!.exit(0);
    expect(await run).toMatchObject({ state: "succeeded", exitCode: 0 });
  });

  it("fails and does not run its command again where another ask took its turn and what the command had started was not read, since that can still run in the folder (#402)", async () => {
    const { turns, giver, now } = machine(1);
    const { start, started } = fakeStart(false);
    const run = runReadySetup(SETUP, { giver, env: ENV, start, now });
    await until(() => (started.length === 1 ? true : undefined), "the command's start");
    (await turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!.end();
    expect(await run).toMatchObject({ state: "failed", exitCode: null, failure: LEFT_UNREAD });
    expect([started.length, turns.queue()]).toEqual([1, []]);
  });

  it("gives its turn up before its command starts where another ask comes between the grant and its start, and starts the command in its next turn", async () => {
    const { turns, giver, told } = machine(1);
    const { start, started } = fakeStart();
    const run = runReadySetup(SETUP, { giver, env: ENV, start, told: (state) => told.push(state) });
    // The turn was given within the run's ask, and the run reads it only after this ask.
    expect(shown(turns)).toEqual(["running Ready worktree at ready"]);
    const gate = turns.ask({ folder: "/work/gate", name: "Broad gate", place: "gate" });
    const gateTurn = (await gate.turn)!;
    expect(started).toEqual([]);
    expect(shown(turns)).toEqual(["running Broad gate at gate", "waiting Ready worktree at ready"]);
    gateTurn.end();
    await until(() => (started.length === 1 ? true : undefined), "the command's start");
    started[0]!.exit(0);
    expect(await run).toMatchObject({ state: "succeeded" });
    expect(told).toEqual(["waiting", "waiting", "setting up"]);
  });

  it("starts no command where its caller stopped it between the grant and its start, and ends the turn", async () => {
    const { turns, giver } = machine(1);
    const started: string[] = [];
    // A start that exits at once, so a run that started its command would end `succeeded`.
    const start: ReadyStart = (command) => {
      started.push(command.command);
      return { exited: Promise.resolve({ exitCode: 0, signal: 0 }), end: () => Promise.resolve(true), stopMemory: () => null };
    };
    // A giver that keeps no watch on the stop, as the run reads the turn only after its grant.
    const unwatched = { ...giver, ask: (asking: Parameters<typeof giver.ask>[0]) => giver.ask({ ...asking, gone: undefined }) };
    const stop = new AbortController();
    const run = runReadySetup(SETUP, { giver: unwatched, env: ENV, start, stop: stop.signal });
    stop.abort();
    expect(await run).toEqual({ state: "stopped" });
    expect(started).toEqual([]);
    expect(turns.queue()).toEqual([]);
  });

  it("fails with the exit code where the command exits with another, with the signal's name where a signal ends it, and with the system's words where the command cannot start", async () => {
    const { giver } = machine(1);
    const { start, started } = fakeStart();
    const code = runReadySetup(SETUP, { giver, env: ENV, start });
    await until(() => (started.length === 1 ? true : undefined), "the first command's start");
    started[0]!.exit(1);
    expect(await code).toMatchObject({ state: "failed", exitCode: 1, failure: null });
    const signalled = runReadySetup(SETUP, { giver, env: ENV, start });
    await until(() => (started.length === 2 ? true : undefined), "the second command's start");
    started[1]!.exit(0, 15);
    expect(await signalled).toMatchObject({ state: "failed", exitCode: 0, failure: "The setup command was ended by SIGTERM." });
    const refused: ReadyStart = () => {
      throw new Error("posix_spawnp failed.");
    };
    const { turns, giver: other, kept } = machine(1);
    expect(await runReadySetup(SETUP, { giver: other, env: ENV, start: refused })).toMatchObject({ state: "failed", exitCode: null, failure: "The setup could not start: posix_spawnp failed." });
    expect(turns.queue()).toEqual([]);
    expect(kept).toMatchObject([{ name: "Ready worktree", exitCode: null, peakFootprint: null }]);
  });

  it("ends a command that runs past its bound and fails with the bound's sentence, and bounds each start at 30 minutes where it is given none", async () => {
    const { giver } = machine(1);
    const { start, started } = fakeStart();
    // A bound of 50 ms is the case's fact: the first command exits at once, and the second never exits by itself, so only the bound ends it, after the first's bound would have ended the first had the run kept it.
    const quick = runReadySetup(SETUP, { giver, env: ENV, start, boundMs: 50 });
    await until(() => (started.length === 1 ? true : undefined), "the first command's start");
    started[0]!.exit(0);
    expect(await quick).toMatchObject({ state: "succeeded" });
    const end = await runReadySetup(SETUP, { giver, env: ENV, start, boundMs: 50 });
    expect([started[0]?.ended, started[1]?.ended]).toEqual([false, true]);
    expect(end).toMatchObject({ state: "failed", failure: "The setup ran past 50 ms, so the daemon ended it." });
    expect(READY_SETUP_BOUND_MS).toBe(30 * 60_000);
    expect(boundSays(READY_SETUP_BOUND_MS)).toBe("The setup ran past 30 minutes, so the daemon ended it.");
  });

  it("ends stopped where its caller stops it: an ask that waits leaves the queue, a command that runs is ended and its turn goes, and a run stopped before it asked asks nothing", async () => {
    const { turns, giver } = machine(1);
    const { start, started } = fakeStart();
    const held = (await turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    const waiting = new AbortController();
    const waited = runReadySetup(SETUP, { giver, env: ENV, start, stop: waiting.signal });
    expect(shown(turns)).toEqual(["running test at build", "waiting Ready worktree at ready"]);
    waiting.abort();
    expect(await waited).toEqual({ state: "stopped" });
    expect(shown(turns)).toEqual(["running test at build"]);
    held.end();

    const running = new AbortController();
    const ran = runReadySetup(SETUP, { giver, env: ENV, start, stop: running.signal });
    await until(() => (started.length === 1 ? true : undefined), "the command's start");
    running.abort();
    expect(await ran).toEqual({ state: "stopped" });
    expect(started[0]?.ended).toBe(true);
    expect(turns.queue()).toEqual([]);

    const before = new AbortController();
    before.abort();
    expect(await runReadySetup(SETUP, { giver, env: ENV, start, stop: before.signal })).toEqual({ state: "stopped" });
    expect(started).toHaveLength(1);
  });
});

describe("the groups a setup's end reaches", () => {
  it("names the shell's group first, then the group of each process it descends to, each once, and none of another tree or at or below 1", () => {
    const listed = ["  100     1   100", "  101   100   101", "  102   101   101", "  103   100   103", "  104   103   104", "  200     1   200", "  201   200   201", "  105   100     1", "not a line", ""].join("\n");
    expect(groupsOf(listed, 100)).toEqual([100, 103, 104, 101]);
    expect(groupsOf("", 100)).toEqual([100]);
    expect(groupsOf(listed, 201)).toEqual([201]);
  });
});
