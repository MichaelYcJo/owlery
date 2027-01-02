// What a case has each `/bin/ps`, or each run of another program that reads
// the machine, of its own process do in the program's place: a shell command
// line, or the refusal of a sandbox, which Node throws at the call. No other
// program's start is touched, and the program that stands in starts nothing
// and signals nobody. And whether a reading of a heavy command's memory by the
// machine's own program has come, for a case that ends the command after it.
import { ChildProcess } from "node:child_process";
import { vi } from "vitest";
import { footprintOf } from "../src/daemon/command-memory";

/** What a start macOS refuses throws, as inside a sandbox. */
export const REFUSED = Object.assign(new Error("spawn EPERM"), { code: "EPERM", errno: -1, syscall: "spawn" });

/** What stands in for the run of the number given, from 1: a shell command line, the error its start throws, or null for the program itself. */
type StandsIn = (nth: number) => string | Error | null;

/** Has each run of the program at `path` this process starts give way to what `standsIn` says, and hands `begun` the handle of each that started. One cleanup ends the standing in and, through its handle, each that still runs. It gives the number asked for. */
export function programStandsIn(path: string, cleanups: { push(cleanup: () => void): unknown }, standsIn: StandsIn, begun: (child: ChildProcess) => void = () => undefined): () => number {
  // The type of Node's own method leaves out what it is called with.
  const prototype = ChildProcess.prototype as unknown as { spawn(this: ChildProcess, options: { file: string; args: string[] }): unknown };
  const real = prototype.spawn;
  const ends: (() => void)[] = [];
  let count = 0;
  const spy = vi.spyOn(prototype, "spawn").mockImplementation(function (this: ChildProcess, options) {
    if (options.file !== path) return real.call(this, options);
    count += 1;
    const line = standsIn(count);
    if (line instanceof Error) throw line;
    const kill = this.kill.bind(this);
    ends.push(() => void kill("SIGKILL"));
    const made = real.call(this, line === null ? options : { ...options, file: "/bin/sh", args: ["/bin/sh", "-c", line] });
    begun(this);
    return made;
  });
  cleanups.push(() => {
    spy.mockRestore();
    for (const end of ends) end();
  });
  return () => count;
}

/** `programStandsIn` for `/bin/ps`. */
export const psStandsIn = (cleanups: { push(cleanup: () => void): unknown }, standsIn: StandsIn, begun?: (child: ChildProcess) => void): (() => number) => programStandsIn("/bin/ps", cleanups, standsIn, begun);

/** Leaves each run of macOS's `footprint` this process starts as it is, and gives whether one of them has given the memory of the process it was asked for. The reader has then kept the figure, since it takes the run's end in the same turn. */
export function memoryWasRead(cleanups: { push(cleanup: () => void): unknown }): () => boolean {
  let read = false;
  programStandsIn(
    "/usr/bin/footprint",
    cleanups,
    () => null,
    (child) => {
      let printed = "";
      child.stdout?.on("data", (chunk) => (printed += String(chunk)));
      child.once("close", (code) => {
        if (code === 0 && footprintOf(printed, Number(child.spawnargs.at(-1))) !== null) read = true;
      });
    },
  );
  return () => read;
}
