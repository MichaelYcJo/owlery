// layer: pty
// The run of a ready worktree's setup (`src/daemon/ready-setup-run.ts`) on
// its real path: the command in a login shell, interactive, under a
// pseudo-terminal, in a turn at `ready` of a daemon's keeper of turns, ended
// by an ask at `build` that comes on the daemon's turn socket as the runner
// of heavy commands sends it. The run's other arms, with a start that runs no
// process, stand in `ready-setup-run.test.ts`.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readHeavyRuns } from "../src/daemon/heavy-runs";
import { READY_SETUP_NAME, type ReadySetupEnd, runReadySetup } from "../src/daemon/ready-setup-run";
import { TURN_SOCKET, TurnServer, takeTurn } from "../src/daemon/turn-socket";
import { cleanups, daemon } from "./daemon-run";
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

/** The whole number a file of the folder holds, once the file stands. */
const numberIn = (folder: string, name: string): Promise<number> => until(() => (existsSync(join(folder, name)) ? Number(readFileSync(join(folder, name), "utf8").trim()) || undefined : undefined), `the number in ${name}`);

describe("the run of a ready worktree's setup, under a pseudo-terminal", () => {
  it("runs the command in the login shell with the block of ports at `ready`, ends the shell and the job it leads in a group of its own once a command asks at `build` on the turn socket, gives that command the turn, and starts again in the next turn; the runs' file names the main checkout and no work item", async () => {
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
    // `/bin/zsh` as the login shell, with a home of the case's own so no person's profile is read. The first line prints more than a terminal's buffer holds, which only a read of the output lets through. The job after it runs in a group of its own, as an interactive shell gives each job, and holds a second process in that group. The last line keeps the shell from handing its process to the job.
    const command = [`head -c 300000 /dev/zero | tr '\\0' x; echo $$ > "$OUT/shell.pid"; printf %s "$OWLERY_PORT" > "$OUT/port"`, `/bin/sh -c 'echo $$ > "$OUT/job.pid"; sleep 300 & echo $! > "$OUT/child.pid"; wait'`, "true"].join("\n");
    const told: string[] = [];
    const stop = new AbortController();
    const run = runReadySetup({ repo: made.repo, folder, command, ports: { first: 41000, count: 10 } }, { giver: d.turnGiver(), env: { ...process.env, SHELL: "/bin/zsh", HOME: home, OUT: out }, told: (state) => told.push(state), stop: stop.signal });
    let ended: ReadySetupEnd | undefined;
    void run.then((end) => (ended = end));
    cleanups.push(async () => {
      stop.abort();
      await run;
    });

    const shell = await numberIn(out, "shell.pid");
    const job = await numberIn(out, "job.pid");
    const child = await numberIn(out, "child.pid");
    expect(readFileSync(join(out, "port"), "utf8")).toBe("41000");
    expect([job !== shell, stands(-job), stands(-shell), stands(child)]).toEqual([true, true, true, true]);
    expect(told).toEqual(["waiting", "setting up"]);

    const taken = await takeTurn(socket, { folder: made.repo, name: "test", place: "build", alone: false }, () => {});
    expect(taken.held).toBe(true);
    await until(() => (!stands(-job) && !stands(-shell) && !stands(child) ? true : undefined), "the end of the shell's group and the job's, the job's second process among it");
    expect(told).toEqual(["waiting", "setting up", "waiting"]);
    expect(ended).toBeUndefined();
    if (taken.held) await taken.end({ exitCode: 0, peakMemory: null });

    const again = await until(() => (existsSync(join(out, "child.pid")) && Number(readFileSync(join(out, "child.pid"), "utf8").trim()) !== child ? Number(readFileSync(join(out, "job.pid"), "utf8").trim()) || undefined : undefined), "the job of the second start");
    expect(told).toEqual(["waiting", "setting up", "waiting", "setting up"]);
    stop.abort();
    expect(await run).toEqual({ state: "stopped" });
    await until(() => (!stands(-again) ? true : undefined), "the end of the second start's job");

    const runs = readHeavyRuns(runDir);
    expect(runs[0]?.peakMemory).toBeGreaterThan(0);
    const lines = runs.map(({ repo, workItemId, folder: ranIn, name, exitCode }) => ({ repo, workItemId, folder: ranIn, name, exitCode }));
    expect(lines).toEqual([
      { repo: made.repo, workItemId: null, folder, name: READY_SETUP_NAME, exitCode: null },
      { repo: null, workItemId: null, folder: made.repo, name: "test", exitCode: 0 },
      { repo: made.repo, workItemId: null, folder, name: READY_SETUP_NAME, exitCode: null },
    ]);
  });
});
