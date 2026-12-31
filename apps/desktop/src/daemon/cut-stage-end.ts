// The end of what a stage that the daemon's end cut left running, by the
// process group the stage's process led. The next daemon ends the group where
// `ps` shows that the process is the stage's own, and signals nothing
// otherwise. Whether the group still stands is asked with the signal 0, which
// ends nothing and needs no `ps`. The system gives an id to no new process
// while a group holds it, so where another program's process has the id,
// nothing of the stage's group is left.
import { cutStageRuns } from "./chain/store";
import { runPs } from "./process-list";

/** How often a wait asks whether the group has ended. */
const CUT_POLL_MS = 50;

/** What became of a cut stage's process group: whether it was signalled, and why nothing of the stage may start beside it, for the log, or null where nothing of the group stands. */
export interface CutEnd {
  signalled: boolean;
  stands: string | null;
}

/** Whether a program of the process group `pid` names stands, one of another user among them. False for an id at or below 1, which names no stage's group: `kill` reads 0 as this process's own group, and 1 as every process it may signal. */
export function groupStands(pid: number): boolean {
  if (pid <= 1) return false;
  try {
    process.kill(-pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/**
 * Ends the process group a cut stage stored the id of, where the process
 * that leads it is the stage's own (`chain/store.ts#cutStageRuns`, read from
 * `ps -o lstart=` under the C locale): `SIGTERM` to the group, a wait of
 * `waitMs` for the group's end, then `SIGKILL` and the same wait. Where `ps`
 * names no start of the process, since it ended or was not read, nothing is
 * signalled, and the group has the same wait to end by itself. A group that
 * then stands still is told with why, and nothing may start beside it. A
 * daemon that closes meanwhile (`closed`) waits no longer.
 */
export async function endCut(pid: number, startedAt: number, { waitMs, closed }: { waitMs: number; closed: () => boolean }): Promise<CutEnd> {
  if (!groupStands(pid)) return { signalled: false, stands: null };
  const { error, printed } = await runPs(["-o", "lstart=", "-p", String(pid)], { env: { ...process.env, LC_ALL: "C" } });
  const own = cutStageRuns(printed, startedAt);
  if (own === false) return { signalled: false, stands: null };
  const signal = (name: NodeJS.Signals): void => {
    try {
      // The negative id names the group the stage's process leads.
      process.kill(-pid, name);
    } catch {
      // The group is gone already.
    }
  };
  const ends = async (): Promise<boolean> => {
    for (const until = Date.now() + waitMs; groupStands(pid); ) {
      if (closed() || Date.now() >= until) return false;
      await new Promise((resolve) => setTimeout(resolve, CUT_POLL_MS));
    }
    return true;
  };
  if (own === true) signal("SIGTERM");
  if (await ends()) return { signalled: own === true, stands: null };
  if (own === true) {
    signal("SIGKILL");
    return { signalled: true, stands: (await ends()) ? null : "it outlived SIGKILL" };
  }
  // ps exits with 1 and prints nothing for a process that does not run.
  if (error?.code === 1 && printed.trim() === "") return { signalled: false, stands: "the process that led it has ended" };
  return { signalled: false, stands: `\`/bin/ps\` did not read the process that leads it: ${error?.message ?? "it printed no start of it"}` };
}
