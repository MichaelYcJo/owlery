// What a case has each `/bin/ps` of its own process do in the program's place:
// a shell command line, or the refusal of a sandbox, which Node throws at the
// call. No other program's start is touched, and the program that stands in
// starts nothing and signals nobody.
import { ChildProcess } from "node:child_process";
import { vi } from "vitest";

/** What a start macOS refuses throws, as inside a sandbox. */
export const REFUSED = Object.assign(new Error("spawn EPERM"), { code: "EPERM", errno: -1, syscall: "spawn" });

/** Has each `/bin/ps` this process starts run the shell command line that `standsIn` gives for its number, from 1, or itself where it gives none, or throw where it gives an error, and hands `begun` the handle of each that started. One cleanup ends the standing in and, through its handle, each that still runs. It gives the number asked for. */
export function psStandsIn(cleanups: { push(cleanup: () => void): unknown }, standsIn: (nth: number) => string | Error | null, begun: (child: ChildProcess) => void = () => undefined): () => number {
  // The type of Node's own method leaves out what it is called with.
  const prototype = ChildProcess.prototype as unknown as { spawn(this: ChildProcess, options: { file: string; args: string[] }): unknown };
  const real = prototype.spawn;
  const ends: (() => void)[] = [];
  let count = 0;
  const spy = vi.spyOn(prototype, "spawn").mockImplementation(function (this: ChildProcess, options) {
    if (options.file !== "/bin/ps") return real.call(this, options);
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
