// What each heavy command took: one line for each run in `heavy-runs.jsonl`
// of the run folder, appended and never rewritten, as the ledger's lines are
// (`ledger.ts`), and the reading of a command's peak memory that the line
// carries. The daemon writes the line of each run, its own broad gate's and
// each one a command ran in its turn on the turn socket (`turn-socket.ts`),
// and gives what each command of each repository took for the Machine dialog.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { HeavyRan } from "../shared/protocol-machine";
import { LOAD_EVERY_MS } from "./machine-turns";
import { runPs } from "./process-list";

/** The runs' file in the run folder. */
export const HEAVY_RUNS_FILE = "heavy-runs.jsonl";

/**
 * One run: the repository's folder and the work item's id, null where the
 * folder is no work item's worktree, the command's name, when it asked,
 * started and ended, its exit code, its peak memory in bytes, the load at
 * its start and the highest load during it, whether another heavy command
 * ran beside it, and whether it ran alone as a second run.
 */
export interface HeavyRun {
  repo: string | null;
  workItemId: number | null;
  folder: string;
  name: string;
  askedAt: number;
  startedAt: number;
  endedAt: number;
  exitCode: number | null;
  peakMemory: number | null;
  load: number | null;
  highestLoad: number | null;
  beside: boolean;
  alone: boolean;
}

/** Appends one run's line to the file of the run folder; a daemon given no run folder keeps none, and a line whose append fails is lost, since no run waits on it. */
export function addHeavyRun(runDir: string | undefined, run: HeavyRun): void {
  if (runDir === undefined) return;
  try {
    appendFileSync(join(runDir, HEAVY_RUNS_FILE), `${JSON.stringify(run)}\n`, { mode: 0o600 });
  } catch {
    // The run is not kept.
  }
}

/** The runs the file of the run folder holds, in the order they were added; a line that is no JSON's object is passed over. */
export function readHeavyRuns(runDir: string): HeavyRun[] {
  const file = join(runDir, HEAVY_RUNS_FILE);
  if (!existsSync(file)) return [];
  const runs: HeavyRun[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    try {
      const run: unknown = JSON.parse(line);
      if (typeof run === "object" && run !== null) runs.push(run as HeavyRun);
    } catch {
      // A line a crash cut.
    }
  }
  return runs;
}

/**
 * What each heavy command of each repository took, one row for each command's
 * name and repository in the order the runs first name them: a folder no
 * work item's worktree is counts as a repository of its own, named by
 * `nameOf`, as the repository is. The longest run is from its start to its
 * end, and the most memory and the highest load are null where no run read
 * them.
 */
export function heavyRan(runs: readonly HeavyRun[], nameOf: (repo: string | null, folder: string) => string): HeavyRan[] {
  const rows = new Map<string, HeavyRan>();
  const highest = (kept: number | null, read: number | null): number | null => (read === null ? kept : Math.max(kept ?? read, read));
  for (const run of runs) {
    const key = JSON.stringify([run.repo ?? run.folder, run.name]);
    const row = rows.get(key) ?? { repo: run.repo, repoName: nameOf(run.repo, run.folder), name: run.name, runs: 0, longestMs: 0, mostMemory: null, highestLoad: null };
    rows.set(key, { ...row, runs: row.runs + 1, longestMs: Math.max(row.longestMs, run.endedAt - run.startedAt), mostMemory: highest(row.mostMemory, run.peakMemory), highestLoad: highest(row.highestLoad, run.highestLoad) });
  }
  return [...rows.values()];
}

/** The resident memory, in bytes, of the process and of every process it descends to, from `ps`'s lines of `pid ppid rss`, the last in KiB. */
export function treeMemory(listed: string, pid: number): number {
  const children = new Map<number, number[]>();
  const rss = new Map<number, number>();
  for (const line of listed.split("\n")) {
    const [own, parent, kib] = line.trim().split(/\s+/u).map(Number);
    if (own === undefined || parent === undefined || kib === undefined || [own, parent, kib].some(Number.isNaN)) continue;
    rss.set(own, kib * 1024);
    children.set(parent, [...(children.get(parent) ?? []), own]);
  }
  let total = 0;
  const seen = new Set<number>();
  const walk = [pid];
  for (let next = walk.pop(); next !== undefined; next = walk.pop()) {
    if (seen.has(next)) continue;
    seen.add(next);
    total += rss.get(next) ?? 0;
    walk.push(...(children.get(next) ?? []));
  }
  return total;
}

/** The pause after the first reading of a command's memory, in milliseconds. A reading took 21 ms at the median and 36 ms at most on a Mac of ten cores. */
const AGAIN_MS = 100;

/**
 * Reads the resident memory of the process and its descendants with
 * `/bin/ps`, at once and every `everyMs` after, and keeps the highest,
 * handing each reading that found the process to `onRead` once it is kept.
 * The first reading can find a process just started missing, with no memory
 * yet, or as the shell alone, before the command it runs has taken any. So
 * it is followed by another after `AGAIN_MS`, and that by the next after
 * twice the pause before, until the pause would reach `everyMs`: a command
 * that ends sooner is read during its run too, and a run of any length
 * costs, at the 5 s of `LOAD_EVERY_MS`, six readings at most beside those of
 * every `everyMs`.
 * `stop` starts no further reading and gives the highest, or null where no
 * reading found the process, as where the system refuses `/bin/ps`.
 */
export function watchMemory(pid: number | undefined, everyMs = LOAD_EVERY_MS, onRead?: (memory: number) => void): { stop(): number | null } {
  let peak: number | null = null;
  if (pid === undefined) return { stop: () => null };
  let stopped = false;
  let again: NodeJS.Timeout | undefined;
  const read = (then?: () => void): void => {
    void runPs(["-axo", "pid=,ppid=,rss="]).then(({ error, printed }) => {
      const memory = error === null ? treeMemory(printed, pid) : 0;
      if (memory > 0) {
        peak = Math.max(peak ?? 0, memory);
        onRead?.(memory);
      }
      then?.();
    });
  };
  const readAgain = (pause: number): void =>
    read(() => {
      if (stopped || pause >= everyMs) return;
      again = setTimeout(() => readAgain(pause * 2), pause);
      again.unref();
    });
  readAgain(AGAIN_MS);
  const every = setInterval(() => read(), everyMs);
  every.unref();
  return {
    stop: () => {
      stopped = true;
      clearTimeout(again);
      clearInterval(every);
      return peak;
    },
  };
}
