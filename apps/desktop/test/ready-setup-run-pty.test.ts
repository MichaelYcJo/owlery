// layer: pty
// The run of a ready worktree's setup (`src/daemon/ready-setup-run.ts`) on
// its real path: the command in a login shell, interactive, under a
// pseudo-terminal, in a turn at `ready` of a daemon's keeper of turns, ended
// by an ask at `build` that comes on the daemon's turn socket as the runner
// of heavy commands sends it, ended at its bound, and ended by the close of a
// daemon whose keeper of ready worktrees started it. The run's other arms,
// with a start that runs no process, stand in `ready-setup-run.test.ts`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { readHeavyRuns } from "../src/daemon/heavy-runs";
import { READY_SETUP_NAME, type ReadySetupEnd, boundSays, runReadySetup } from "../src/daemon/ready-setup-run";
import { TURN_SOCKET, TurnServer, takeTurn } from "../src/daemon/turn-socket";
import { cleanups, client, daemon } from "./daemon-run";
import { REFUSED, psStandsIn } from "./ps-stand-in";
import { temporaryRepository } from "./repositories";
import { until } from "./waits";

/** Whether a process, or with a negative id a process group, stands: a signal 0 to it is taken. */
function stands(id: number): boolean {
  try {
    process.kill(id, 0);
    return true;
  } catch {
    return false;
  }
}

/** The whole number a file of the folder holds, once the file stands and holds one. */
const numberIn = (folder: string, name: string): Promise<number> => until(() => (existsSync(join(folder, name)) ? Number(readFileSync(join(folder, name), "utf8").trim()) || undefined : undefined), `the number in ${name}`);

/**
 * The command of each case, under `/bin/zsh` as the login shell: it writes
 * the shell's id and the first port, then starts a job, which an
 * interactive shell gives a group of its own. The job writes its id, starts
 * a second process in its group that a hangup of the terminal does not end,
 * writes that one's id and waits. The last line keeps the shell from handing
 * its own process to the job.
 */
const COMMAND = ['echo $$ > "$OUT/shell.pid"; printf %s "$OWLERY_PORT" > "$OUT/port"', `/bin/sh -c 'trap "" HUP; echo $$ > "$OUT/job.pid"; sleep 300 & echo $! > "$OUT/child.pid"; wait'`, "true"].join("\n");

/** A daemon on a run folder of its own with its turn socket listening, as `src/daemon/main.ts` wires it, a ready worktree's folder, a home of the case's own so no person's profile is read, and the folder the command writes in. Each second process the command started is ended at the case's end, whatever the run did with it. */
async function standing() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  const home = join(made.base, "home");
  const folder = join(made.base, "ready");
  const out = join(made.base, "out");
  for (const dir of [runDir, home, folder, out]) mkdirSync(dir);
  const { daemon: d } = await daemon({ runDir, worktreesRoot: made.root });
  const socket = join(runDir, TURN_SOCKET);
  const server = await TurnServer.listen(socket, d.turnGiver());
  cleanups.push(() => server.close());
  const children: number[] = [];
  cleanups.push(() => {
    for (const child of children) if (stands(child)) process.kill(child, "SIGKILL");
  });
  const env = { ...process.env, SHELL: "/bin/zsh", HOME: home, OUT: out };
  return { made, runDir, folder, out, socket, giver: d.turnGiver(), env, children, setup: { repo: made.repo, folder, command: COMMAND, ports: { first: 41000, count: 10 } } };
}

describe("the run of a ready worktree's setup, under a pseudo-terminal", () => {
  it("runs the command in the login shell with the block of ports at `ready`, ends the shell and the job it leads in a group of its own once a command asks at `build` on the turn socket, gives that command the turn, and starts again in the next turn; the runs' file names the main checkout and no work item", async () => {
    const { made, runDir, folder, out, socket, giver, env, children, setup } = await standing();
    const told: string[] = [];
    const stop = new AbortController();
    const run = runReadySetup(setup, { giver, env, told: (state) => told.push(state), stop: stop.signal });
    let ended: ReadySetupEnd | undefined;
    void run.then((end) => (ended = end));
    cleanups.push(async () => {
      stop.abort();
      await run;
    });

    const shell = await numberIn(out, "shell.pid");
    const job = await numberIn(out, "job.pid");
    const child = await numberIn(out, "child.pid");
    children.push(child);
    expect(readFileSync(join(out, "port"), "utf8")).toBe("41000");
    expect([job !== shell, stands(-job), stands(-shell), stands(child)]).toEqual([true, true, true, true]);
    expect(told).toEqual(["waiting", "setting up"]);

    const taken = await takeTurn(socket, { folder: made.repo, name: "test", place: "build", alone: false }, () => {});
    expect(taken.held).toBe(true);
    await until(() => (!stands(-job) && !stands(-shell) && !stands(child) ? true : undefined), "the end of the shell's group and the job's, the job's second process among it");
    expect(told).toEqual(["waiting", "setting up", "waiting"]);
    expect(ended).toBeUndefined();
    if (taken.held) await taken.end({ exitCode: 0, peakMemory: null });

    const again = await until(() => (existsSync(join(out, "child.pid")) && Number(readFileSync(join(out, "child.pid"), "utf8").trim()) !== child ? Number(readFileSync(join(out, "child.pid"), "utf8").trim()) || undefined : undefined), "the second process of the second start's job");
    children.push(again);
    expect(told).toEqual(["waiting", "setting up", "waiting", "setting up"]);
    stop.abort();
    expect(await run).toEqual({ state: "stopped" });
    await until(() => (!stands(again) ? true : undefined), "the end of the second start's job");

    const lines = readHeavyRuns(runDir).map(({ repo, workItemId, folder: ranIn, name, exitCode }) => ({ repo, workItemId, folder: ranIn, name, exitCode }));
    expect(lines).toEqual([
      { repo: made.repo, workItemId: null, folder, name: READY_SETUP_NAME, exitCode: null },
      { repo: null, workItemId: null, folder: made.repo, name: "test", exitCode: 0 },
      { repo: made.repo, workItemId: null, folder, name: READY_SETUP_NAME, exitCode: null },
    ]);
  });

  it("ends the shell and the job it leads once the command runs past its bound, fails with the bound's sentence, and keeps the most memory the run read", async () => {
    const { runDir, out, giver, env, children, setup } = await standing();
    // A bound of 3 s is the case's fact: the command never ends by itself, and 3 s leaves the login shell time to start the job before the bound ends it.
    const run = runReadySetup(setup, { giver, env, boundMs: 3_000 });
    const job = await numberIn(out, "job.pid");
    const child = await numberIn(out, "child.pid");
    children.push(child);
    expect([stands(-job), stands(child)]).toEqual([true, true]);
    expect(await run).toMatchObject({ state: "failed", failure: boundSays(3_000) });
    await until(() => (!stands(-job) && !stands(child) ? true : undefined), "the end of the job's group, its second process among it");
    // The memory is read at the command's start and a few times more within the 3 s of the run (`heavy-run-memory.test.ts`), so one reading that did not find the shell leaves the run its memory. A run ended at once may end before any reading does.
    expect(readHeavyRuns(runDir)).toMatchObject([{ name: READY_SETUP_NAME, peakMemory: expect.any(Number) }]);
  });

  it("ends the shell and settles past the bound where macOS refuses to start `/bin/ps`, and the log says that what the setup had started was not read (S2 of #402)", async () => {
    const { out, giver, env, children, setup } = await standing();
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => said.mockRestore());
    psStandsIn(cleanups, () => REFUSED);
    // The bound of the case before, for the same reason.
    const run = runReadySetup(setup, { giver, env, boundMs: 3_000 });
    const shell = await numberIn(out, "shell.pid");
    // The job, in a group of its own, can go on, so the case ends it with its second process.
    children.push(await numberIn(out, "job.pid"), await numberIn(out, "child.pid"));
    expect(await run).toMatchObject({ state: "failed", failure: boundSays(3_000) });
    expect(stands(shell)).toBe(false);
    expect(said.mock.calls.flat()).toContain(`\`/bin/ps\` did not list what a ready worktree's setup had started, so Owlery ends its shell, process ${String(shell)}, with the shell's own group alone, and the rest can still run: spawn EPERM`);
  });

  it("is ended by the daemon's close where a repository keeps a worktree ready whose setup runs, and the close settles once its command has ended and its turn's line is written", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    const home = join(made.base, "home");
    const out = join(made.base, "out");
    for (const dir of [runDir, home, out]) mkdirSync(dir);
    // A command that does not end by itself, which writes its id once it runs.
    const command = 'echo $$ > "$OUT/command.pid"; sleep 600\n';
    writeFileSync(join(made.repo, ".worktreesetup"), command);
    // The keeper starts the command as the daemon does, from the process's environment, which the case sets to `/bin/zsh` with a home of its own, so no person's profile is read, until its end.
    const before = { SHELL: process.env.SHELL, HOME: process.env.HOME, OUT: process.env.OUT };
    cleanups.push(() => {
      for (const [name, value] of Object.entries(before)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    });
    Object.assign(process.env, { SHELL: "/bin/zsh", HOME: home, OUT: out });
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, setupApproved: command, keepReady: { setupCommand: command } });
    const pid = await numberIn(out, "command.pid");
    cleanups.push(() => {
      if (stands(pid)) process.kill(pid, "SIGKILL");
    });
    expect([stands(pid), readHeavyRuns(runDir)]).toEqual([true, []]);
    await d.close();
    expect(stands(pid)).toBe(false);
    expect(readHeavyRuns(runDir)).toMatchObject([{ repo: made.repo, workItemId: null, name: READY_SETUP_NAME, exitCode: null }]);
  });
});
