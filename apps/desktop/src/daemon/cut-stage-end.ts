// The end of what a stage that the daemon's end cut left running, by the
// process group the stage's process led. The next daemon ends the group where
// `ps` shows that the process is the stage's own, and signals nothing
// otherwise. Whether the group still stands is asked with the signal 0, which
// ends nothing and needs no `ps`. The system gives an id to no new process
// while a group holds it, so where another program's process has the id,
// nothing of the stage's group is left. A restart of the Mac ends every group
// and gives the ids out again, so a stage keeps the mark of the Mac's start it
// ran in beside its process's id, and nothing of it is left under another. The
// mark is macOS's own, and no change of the clock moves it, as one would move
// the time of the start: a stage at work read as older than the Mac's start
// would have a second agent start beside it.
import type { ChainStage } from "../shared/protocol-chain";
import { cutStageRuns } from "./chain/store";
import { sysctl } from "./machine";
import { runPs } from "./process-list";

/** The key under which macOS gives the mark of its own start, an id it makes anew at each. */
const MAC_START = "kern.bootsessionuuid";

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

/** The mark of the Mac's start this process runs in, or null where macOS gives none. */
export function macStart(read: (key: string) => string = sysctl): string | null {
  try {
    return read(MAC_START).trim() || null;
  } catch {
    return null;
  }
}

/** What a stage at work stores of its process, whose id is `pid`: the id, with the mark of the Mac's start where macOS gives it. */
export function stageProcess(pid: number): Pick<ChainStage, "pid" | "boot"> {
  const boot = macStart();
  return { pid, ...(boot === null ? {} : { boot }) };
}

/** Whether a program stands in the process group of the stage that stored the id `pid` and the mark `boot`. False where the Mac started again since, whose mark is then another, so a group under that id is another program's. Where either mark is not known, the group is taken for the stage's. */
export function stageGroupStands(pid: number, boot: string | undefined, start: () => string | null = macStart): boolean {
  if (!groupStands(pid)) return false;
  const now = boot === undefined ? null : start();
  return now === null || now === boot;
}

/**
 * Ends the process group a cut stage stored the id of, where the process
 * that leads it is the stage's own (`chain/store.ts#cutStageRuns`, read from
 * `ps -o lstart=` under the C locale): `SIGTERM` to the group, a wait of
 * `waitMs` for the group's end, then `SIGKILL` and the same wait. Where the
 * Mac started again since (`boot`, `stageGroupStands`), nothing is read,
 * signalled or told. Where `ps`
 * names no start of the process, since it ended or was not read, nothing is
 * signalled, and the group has the same wait to end by itself. A group that
 * then stands still is told with why, and nothing may start beside it. A
 * daemon that closes meanwhile (`closed`) waits no longer.
 */
export async function endCut(pid: number, startedAt: number, { boot, waitMs, closed }: { boot?: string; waitMs: number; closed: () => boolean }): Promise<CutEnd> {
  if (!stageGroupStands(pid, boot)) return { signalled: false, stands: null };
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
