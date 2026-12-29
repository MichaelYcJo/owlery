// What the cases of the built app's stop share: a daemon held in its start,
// before it writes `daemon.json`, and the app's programs that still run on a
// folder, read by a list of their own and not by the harness's
// (`built-app.ts#endApp`), so a daemon that search misses fails the case.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { until } from "./waits";

/**
 * Has a daemon that starts on the run folder wait in its start for as long
 * as it runs: the store of the repositories, which the daemon reads before
 * it writes `daemon.json` and before it takes a signal by a handler of its
 * own, is a named pipe nobody writes into. For the `writeRun` of a start.
 */
export function holdDaemonsStart(runDir: string): void {
  execFileSync("mkfifo", [join(runDir, "repositories.json")]);
}

/**
 * The programs of an app bundle that run now and name the folder in their
 * arguments or their environment: the app, its helpers and its daemons. Each
 * is given with its process id and its arguments, and without its
 * environment, which may hold what a run's log is not to show.
 */
export function programsOn(folder: string): string[] {
  return execFileSync("/bin/ps", ["-axww", "-E", "-o", "pid=,command="], { encoding: "utf8", maxBuffer: Infinity })
    .split("\n")
    .filter((line) => line.includes(folder))
    // The program is read once its environment is off the line: a machine that shows the system's programs with theirs names the bundle there.
    .map((line) => line.trim().replace(/ [A-Za-z_]\w*=.*$/u, ""))
    .filter((program) => program.includes("/MacOS/"));
}

/** Kills each program still on the folder, for the end of a case that failed: a daemon held in its start never ends by itself. */
export function killProgramsOn(folder: string): void {
  for (const program of programsOn(folder)) process.kill(Number.parseInt(program, 10), "SIGKILL");
}

/** Waits until a daemon runs on the folder, whether or not it wrote `daemon.json`. */
export function untilDaemonRuns(folder: string): Promise<true> {
  return until(() => (programsOn(folder).some((program) => program.endsWith("/daemon.js")) ? true : undefined), "a daemon of the folder", { poll: 100, read: () => programsOn(folder) });
}
