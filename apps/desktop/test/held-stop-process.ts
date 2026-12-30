// A process that stops through `src/daemon/stop-limit.ts#stopWithin` with the
// second thread `src/daemon/held-stop.ts` starts, as the daemon does, in a
// process of its own, since the stop ends it. `held-stop.test.ts` bundles this
// file and the thread's own with esbuild and runs it with Electron's Node. Its
// argument is a JSON text (`HeldCase`). It writes the line `started` with the
// ids of the programs it started, and then stops with the code 7.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, openSync } from "node:fs";
import { commitRunner } from "../src/daemon/bounded-git";
import { type HeldTimes, startHeldStop } from "../src/daemon/held-stop";
import { stopWithin } from "../src/daemon/stop-limit";

export interface HeldCase {
  /** The script of the second thread. */
  thread: string;
  times: HeldTimes;
  /** The programs it starts before the stop, each with its arguments, and whether it leads a process group. */
  programs: { file: string; args: string[]; leads: boolean }[];
  /** The files that stand before it stops, such as what its programs note once they run. */
  after: string[];
  /** What the stop's one step does: opens a named pipe nobody writes to on this thread; waits on this thread for a program that a SIGTERM ends, and then ends or never does; ends at once; ends once the log holds a line; or has git remove a worktree and then its branch, under a limit of its own, and says how each ended. */
  step: "removes a worktree and its branch" | "holds" | "waits for a program, then ends" | "waits for a program, then hangs" | "ends" | "ends once a line is logged";
  pipe: string;
  /** The folder of the `git` a removal runs. */
  bin?: string;
  /** The stop's own limit, where the case shortens it. */
  limitMs?: number;
  /** How long the stop waits for the act of a git that deleted, where the case gives another time. */
  deletedWaitMs?: number;
}

const { thread, times, programs, after, step, pipe, bin, limitMs, deletedWaitMs } = JSON.parse(process.argv[2] ?? "") as HeldCase;
const pids = programs.map(({ file, args, leads }) => spawn(file, args, { detached: leads, stdio: "ignore" }).pid);
console.log(`started ${pids.join(" ")}`);
let logged = false;
const log = (line: string): void => {
  logged = true;
  console.log(line);
};
const untilThen = async (stands: () => boolean): Promise<void> => {
  while (!stands()) await new Promise((resolve) => setTimeout(resolve, 20));
};
void untilThen(() => after.every((file) => existsSync(file))).then(() =>
  stopWithin(
    async () => {
      if (step === "holds") openSync(pipe, "r");
      if (step.startsWith("waits for a program")) spawnSync("/bin/sleep", ["120"]);
      if (step === "waits for a program, then hangs") await untilThen(() => false);
      if (step === "removes a worktree and its branch") {
        const act = commitRunner({ limitMs: 60_000, env: { ...process.env, PATH: `${bin ?? ""}:${process.env.PATH ?? ""}` } as Record<string, string>, hooks: "kept" });
        const removed = await act(process.cwd(), ["worktree", "remove", "x"]);
        const taken = await act(process.cwd(), ["branch", "-D", "x"]);
        console.log(`removed ${String(removed.code)}, taken ${String(taken.code)}`);
      }
      if (step === "ends once a line is logged") await untilThen(() => logged);
    },
    7,
    { log, held: () => startHeldStop(thread, log, times), ...(limitMs === undefined ? {} : { limitMs }), ...(deletedWaitMs === undefined ? {} : { deletedWaitMs }) },
  ),
);
