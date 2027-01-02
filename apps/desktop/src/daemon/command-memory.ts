// How much memory a heavy command takes with what it started, read from
// macOS's own `footprint` (`footprint.ts`), which counts a block that several
// processes share once in the sum of them all. Adding up a figure of each
// process cannot. A process of another user is not counted, and neither is one
// whose parent ended, since it no longer descends from the command. The runs'
// file (`heavy-runs.ts`) keeps the highest reading of each run.
import { READING_LIMIT_MS, bytesByProcess, startFootprint } from "./footprint";
import { LOAD_EVERY_MS } from "./machine-turns";

/** The pause after the first reading of a command's memory, in milliseconds. */
const AGAIN_MS = 100;

/** How many times as long as the reading before it took the next one waits, so the readings take at most a twentieth of the time. */
const PAUSE_OVER_READING = 20;

/** The line of what the processes hold together, printed for more than one. Where the program met an error that can make the sum wrong, it says so on this line, which then does not match: such a sum was seen above what the processes hold each. */
const TOGETHER = /^Summary Footprint: (\d+) B$/u;

/**
 * The bytes that the process `pid` and what descends from it hold, from what
 * `footprint` printed, or null where that gives none, as where it holds no line
 * of the process asked for (`footprint.ts#bytesByProcess`).
 */
export function footprintOf(printed: string, pid: number): number | null {
  const each = bytesByProcess(printed);
  const asked = each.get(pid);
  if (asked === undefined) return null;
  const summed = printed.split("\n").filter((line) => line.startsWith("Summary Footprint:"));
  const bytes = summed.length === 0 && each.size === 1 ? asked : Number(TOGETHER.exec(summed[0] ?? "")?.[1] ?? 0);
  return bytes === 0 ? null : bytes;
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
    endReading = startFootprint({ pids: [pid], descendants: true, limitMs }, (printed) => {
      const bytes = printed === null ? null : footprintOf(printed, pid);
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
