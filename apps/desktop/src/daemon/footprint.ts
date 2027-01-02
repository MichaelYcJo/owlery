// The one module that starts macOS's own `/usr/bin/footprint`, and reads the
// figure of each process from what it printed. That figure counts what macOS
// compressed or moved to disk, and leaves out a page that only mirrors a file,
// which macOS can take back at once. The program starts inside a sandbox, and
// it reads the processes of the person alone, since macOS lets only root read
// another user's. `machine.ts` reads the agents through it, and
// `command-memory.ts` a heavy command with what it started.
import { type ChildProcess, execFile } from "node:child_process";

const FOOTPRINT = "/usr/bin/footprint";

/** How long, in milliseconds, one reading may take. Readings of runs of the suite took 0.1 to 0.7 s at loads of 16 to 34 on a Mac of ten cores, and one of 24 processes under 1 s. */
export const READING_LIMIT_MS = 10_000;

/** How much a reading may print: a few lines for each process. */
const PRINTED_BYTES = 16 * 1024 * 1024;

/** The line of a process that was read, with its id and its bytes. One that ended meanwhile has a line with no bytes, or none. */
const ONE = /^.* \[(\d+)\]: .*Footprint: (\d+) B /u;

/** What one run is asked: the processes, whether what descends from each is read too, and how long it may take. */
export interface FootprintAsked {
  pids: readonly number[];
  descendants?: boolean;
  limitMs?: number | undefined;
}

/** Starts one reading and hands `read` what the program printed, or null where it could not be started, failed or did not end in `limitMs`, `READING_LIMIT_MS` where none is given. What it returns ends the reading, and `read` is then not called. */
export function startFootprint({ pids, descendants = false, limitMs = READING_LIMIT_MS }: FootprintAsked, read: (printed: string | null) => void): () => void {
  let ended = false;
  let child: ChildProcess;
  const args = [...(descendants ? ["-t"] : []), "--noCategories", "-f", "bytes", ...pids.flatMap((pid) => ["-p", String(pid)])];
  try {
    child = execFile(FOOTPRINT, args, { encoding: "utf8", maxBuffer: PRINTED_BYTES, timeout: limitMs, killSignal: "SIGKILL" }, (error, printed) => {
      if (!ended) read(error === null ? printed : null);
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

/** What one reading of the processes printed, without what descends from them, and nothing where `startFootprint` gives none. */
export const printedOf = (pids: readonly number[], limitMs?: number): Promise<string> => new Promise((resolve) => void startFootprint({ pids, limitMs }, (printed) => resolve(printed ?? "")));

/**
 * The bytes of each process that has a line in what `footprint` printed, by
 * its id. A block that several of them share counts in the line of each.
 * `footprint` takes an id it cannot read, such as one no process has, for a
 * part of a name and prints the processes it finds, so a caller takes the ids
 * it asked for and no other.
 */
export function bytesByProcess(printed: string): Map<number, number> {
  const read = new Map<number, number>();
  for (const line of printed.split("\n")) {
    const [, pid, bytes] = ONE.exec(line) ?? [];
    if (pid !== undefined && bytes !== undefined) read.set(Number(pid), Number(bytes));
  }
  return read;
}
