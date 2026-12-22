// Whether the run a folder was made for still runs, told by the process that
// made the folder. The name of a run's folder holds its maker's process id
// (`gate-folder.ts#gateFolder`, `#heavyFolder`), so a reader of the machine
// tells a run that goes on from one that ended without asking what became of
// a process the run started: a process a live run detached has process 1 for
// its parent, as one an ended run left has. What earlier runs left
// (`gate-leftovers.ts#earlierLeftoversOf`), the end of what a run left
// (`leftover-ends.ts`) and the removal of the folders earlier runs left
// (`gate-folders-left.ts#removeLeftFolders`) read the maker here
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
import { lstatSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import { GATE_FOLDER_PREFIX, HEAVY_FOLDER_PREFIX, runHeld } from "./gate-folder";

/**
 * The state of a run, from its folder's path:
 *
 * - `runs`: the folder's maker is this process, which holds the run as not
 *   ended, or another process holds the maker's id and the folder stands.
 * - `ended`: no process holds the maker's id, or the maker's id is this
 *   process's own and it holds no such run.
 * - `untold`: the folder's name holds no maker, or another process holds the
 *   maker's id and the folder is gone.
 */
export type RunState = "runs" | "ended" | "untold";

/** A run's folder's name, `owlery-gate-<pid>-<characters>` or `owlery-heavy-<pid>-<characters>`: the maker's id in decimal digits with no leading zero, read up to the next hyphen, and whatever follows that hyphen. */
const MADE_BY = new RegExp(`^(?:${GATE_FOLDER_PREFIX}|${HEAVY_FOLDER_PREFIX})([1-9][0-9]*)-.`, "u");

/** The id of the process that made a run's folder of this name, a check's run's or a heavy command's, or null where the name is no run's folder's that names its maker. */
export function makerOf(name: string): number | null {
  const made = MADE_BY.exec(name);
  return made === null ? null : Number(made[1]);
}

/** Whether no process holds the id, as the system answers a signal 0 with `ESRCH`. A process that runs, another user's whose check the system refuses with `EPERM`, and any other answer read as a maker that may still run. */
export function makerGone(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ESRCH";
  }
}

/** Whether nothing stands at the path, as the system answers `ENOENT`. Any other answer reads as a folder that stands. */
function folderGone(folder: string): boolean {
  try {
    lstatSync(folder);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT";
  }
}

/** The state of the run whose folder has this path, as `RunState` gives it. An answer that leaves open whether a process holds the id reads as one that does, and one that leaves open whether the folder stands reads as a folder that stands, so neither makes a run read as ended. */
export function runState(folder: string): RunState {
  const name = basename(folder);
  const maker = makerOf(name);
  if (maker === null) return "untold";
  if (maker === process.pid) return runHeld(name) ? "runs" : "ended";
  if (makerGone(maker)) return "ended";
  return folderGone(folder) ? "untold" : "runs";
}

/** The ids of the makers of the runs that still run, a check's and a heavy command's, whose folders stand directly in `parent`, or null where `parent` was not read. The names are read, and not the processes alone, since a run has its folder before a process names a path in it, as the daemon's chain's run does while it waits for its turn. */
export async function runningMakers(parent: string): Promise<ReadonlySet<number> | null> {
  let names: string[];
  try {
    names = await readdir(parent);
  } catch {
    return null;
  }
  return new Set(names.filter((name) => runState(join(parent, name)) === "runs").map((name) => Number(makerOf(name))));
}
