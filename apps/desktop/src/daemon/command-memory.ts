// How much memory a heavy command takes with what it started, read from
// macOS's own `/usr/bin/footprint`. It counts a block that several processes
// share once, which adding up what `/bin/ps` gives for each process cannot,
// and it counts what macOS compressed or moved to disk. It starts inside a
// sandbox. A process of another user is not counted, since macOS lets only
// root read it, and neither is one whose parent ended, since it no longer
// descends from the command. The runs' file (`heavy-runs.ts`) keeps the
// highest reading of each run.
import { type ChildProcess, execFile } from "node:child_process";
import { LOAD_EVERY_MS } from "./machine-turns";

const FOOTPRINT = "/usr/bin/footprint";

/** How long, in milliseconds, one reading may take. Over a run of the suite, 334 readings took 0.14 s at the median and 0.33 s at most, at loads of 16 to 34 on a Mac of ten cores. */
const READING_LIMIT_MS = 10_000;

/** How much a reading may print: a few lines for each process. */
const PRINTED_BYTES = 16 * 1024 * 1024;

/** The pause after the first reading of a command's memory, in milliseconds. */
const AGAIN_MS = 100;

/** How many times as long as the reading before it took the next one waits, so the readings take at most a twentieth of the time. */
const PAUSE_OVER_READING = 20;

/** The line of a process that was read, with its id and its bytes. One that ended meanwhile has a line with no bytes, or none. */
const ONE = /^.* \[(\d+)\]: .*Footprint: (\d+) B /u;

/** The line of what the processes hold together, printed for more than one. Where the program met an error that can make the sum wrong, it says so on this line, which then does not match: such a sum was seen above what the processes hold each. */
const TOGETHER = /^Summary Footprint: (\d+) B$/u;

/**
 * The bytes that the process `pid` and what descends from it hold, from what
 * `footprint` printed, or null where that gives none. `footprint` takes an id
 * no process has for a part of a name and prints the processes it finds, so
 * an answer without the process asked for is none.
 */
export function footprintOf(printed: string, pid: number): number | null {
  const lines = printed.split("\n");
  const each = lines.map((line) => ONE.exec(line)).filter((found) => found !== null);
  const asked = each.find((found) => Number(found[1]) === pid);
  if (asked === undefined) return null;
  const summed = lines.filter((line) => line.startsWith("Summary Footprint:"));
  const bytes = summed.length === 0 && each.length === 1 ? asked[2] : TOGETHER.exec(summed[0] ?? "")?.[1];
  return bytes === undefined || Number(bytes) === 0 ? null : Number(bytes);
}

/** Starts one reading and hands `read` the bytes, or null where the program could not be started, failed, did not end in `limitMs` or gave none. What it returns ends the reading, and `read` is then not called. */
function startReading(pid: number, limitMs: number, read: (bytes: number | null) => void): () => void {
  let ended = false;
  let child: ChildProcess;
  try {
    child = execFile(FOOTPRINT, ["-t", "--noCategories", "-f", "bytes", "-p", String(pid)], { encoding: "utf8", maxBuffer: PRINTED_BYTES, timeout: limitMs, killSignal: "SIGKILL" }, (error, printed) => {
      if (!ended) read(error === null ? footprintOf(printed, pid) : null);
    });
  } catch {
    // Node throws at the call where macOS refuses the start.
    read(null);
    return () => undefined;
  }
  return () => {
    ended = true;
    child.kill("SIGKILL");
    // One the system does not end does not hold this process's own end.
    child.stdout?.destroy();
    child.stderr?.destroy();
    child.unref();
  };
}

/** What a watch is given: what it hands each reading that gave a figure once it is kept, and how long one reading may take, `READING_LIMIT_MS` where it is absent. */
export interface MemoryWatchOptions {
  onRead?: ((bytes: number) => void) | undefined;
  limitMs?: number;
}

/**
 * Reads the memory of the process and what descends from it at once, and
 * again as long as the command runs, one reading at a time, and keeps the
 * highest. The first reading can find the shell alone, before the command it
 * runs has taken any memory, so the next comes `AGAIN_MS` after it, and each
 * later one after twice the pause before, up to `LOAD_EVERY_MS`. Where
 * `PAUSE_OVER_READING` times what the reading took is longer, the next waits
 * that long. A peak between two readings is not seen. `stop` ends a reading
 * under way, starts no further one and gives the highest, or null where no
 * reading gave a figure.
 */
export function watchMemory(pid: number | undefined, { onRead, limitMs = READING_LIMIT_MS }: MemoryWatchOptions = {}): { stop(): number | null } {
  if (pid === undefined) return { stop: () => null };
  let peak: number | null = null;
  let next: NodeJS.Timeout | undefined;
  let endReading = (): void => undefined;
  const read = (pause: number): void => {
    const began = performance.now();
    endReading = startReading(pid, limitMs, (bytes) => {
      // A Mac that slept during the reading would otherwise put the next one off for many times its sleep.
      const took = Math.min(performance.now() - began, limitMs);
      next = setTimeout(() => read(Math.min(pause * 2, LOAD_EVERY_MS)), Math.max(pause, took * PAUSE_OVER_READING));
      next.unref();
      if (bytes === null) return;
      peak = Math.max(peak ?? 0, bytes);
      onRead?.(bytes);
    });
  };
  read(AGAIN_MS);
  return {
    stop: () => {
      clearTimeout(next);
      endReading();
      return peak;
    },
  };
}
