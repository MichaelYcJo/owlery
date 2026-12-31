// The one place that starts `/bin/ps`. macOS runs it with root's rights, and
// a sandbox refuses such a program even where it forbids nothing else; Node
// then throws at the call. A run therefore always settles, with why where it
// gave nothing: refused, ended by a signal, too long, or past its limit.
// What a run printed is given only where it ended by itself, so no caller
// reads a cut list, and none may take a run that failed for a machine on
// which nothing runs. A case holds that no other module starts the program.
import { type ChildProcess, execFile } from "node:child_process";

const PS = "/bin/ps";

/** How long, in milliseconds, a run may take where its caller names no time: a hundred times the longest whole list measured on a Mac at a load of 124. */
export const PS_LIMIT_MS = 10_000;

/** How much a run may print: far more than every process of a machine with its whole command line and environment, so the bound ends no run but a broken one. */
const PRINTED_BYTES = 64 * 1024 * 1024;

/** The `code` of a run that was ended at its limit. */
export const PS_LATE = "OWLERY_PS_LATE";

/** Why a run gave no whole answer, as `execFile` gives it: `code` is the exit code, a number, or a name such as `EPERM` or `PS_LATE`, and `signal` the signal that ended it. */
export type PsFailure = Error & { code?: unknown; signal?: unknown };

/** What one run gave. `own` is its process's id, undefined where none started; `printed` is empty where it did not end by itself; `error` is null where it exited with 0. `ps` exits with 1 where a process it was asked for does not run, and prints the others. */
export interface PsRun {
  own: number | undefined;
  printed: string;
  error: PsFailure | null;
}

/** What a run that lists every process, the id first on each line, printed, or null where that is no whole list. A whole list holds the line of the run's own process, so an empty one is none. */
export function wholeList({ own, printed, error }: PsRun): string | null {
  return error === null && own !== undefined && printed.split("\n").some((line) => Number.parseInt(line, 10) === own) ? printed : null;
}

/** Runs `/bin/ps` with `args`, in this process's environment where none is given. It never rejects, and it settles at the limit also where the system does not end the program. */
export function runPs(args: readonly string[], { limitMs = PS_LIMIT_MS, env }: { limitMs?: number; env?: NodeJS.ProcessEnv } = {}): Promise<PsRun> {
  return new Promise((resolve) => {
    let child: ChildProcess;
    let limit: NodeJS.Timeout | undefined;
    try {
      child = execFile(PS, args, { encoding: "utf8", maxBuffer: PRINTED_BYTES, env }, (error, stdout) => {
        clearTimeout(limit);
        resolve({ own: child.pid, printed: error === null || typeof error.code === "number" ? stdout : "", error });
      });
    } catch (error) {
      resolve({ own: undefined, printed: "", error: error instanceof Error ? error : new Error(String(error)) });
      return;
    }
    limit = setTimeout(() => {
      child.kill("SIGKILL");
      // One the system does not end holds neither the caller nor this process's own end.
      child.stdout?.destroy();
      child.stderr?.destroy();
      child.unref();
      resolve({ own: child.pid, printed: "", error: Object.assign(new Error(`\`/bin/ps\` gave no whole answer within ${String(limitMs / 1000)} seconds`), { code: PS_LATE }) });
    }, Math.max(1, Math.ceil(limitMs)));
  });
}
