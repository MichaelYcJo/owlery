// The processes of a hold on the Mac's idle sleep, read with `ps`, for the
// cases of `keep-awake-hold.test.ts` and `keep-awake.test.ts`.
import { execFileSync } from "node:child_process";

/** Ends the process of that id, if it still runs. */
export function end(pid: number): void {
  try {
    process.kill(pid, "SIGKILL");
  } catch {
    // It ended already.
  }
}

/** Whether a process of that id runs. */
export function runs(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** The ids of the children of `parent` that run `caffeinate` for the watched process. */
export function childrenHolding(watchedPid: number, parent: number): number[] {
  return execFileSync("ps", ["-axo", "pid=,ppid=,args="], { encoding: "utf8" })
    .split("\n")
    .map((line) => /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(line))
    .flatMap((found) => (found && Number(found[2]) === parent && found[3]!.includes("caffeinate") && found[3]!.trim().endsWith(` ${String(watchedPid)}`) ? [Number(found[1])] : []));
}
