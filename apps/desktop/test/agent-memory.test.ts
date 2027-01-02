// layer: process
// The memory of an agent's own process as the daemon reads it
// (`src/daemon/machine.ts#readMachine`, `src/daemon/footprint.ts`, issue
// #2239), with the machine's own `footprint` on real processes, and what it
// gives where the program gives nothing. What is taken of the lines it prints
// stands in `machine.test.ts`, and when the daemon reads and what it keeps in
// `daemon-machine-queue.test.ts` and `daemon-machine.test.ts`. No case signals
// a process but one it started.
import { type ChildProcess, spawn } from "node:child_process";
import { closeSync, ftruncateSync, mkdtempSync, openSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { printedOf } from "../src/daemon/footprint";
import { readMachine } from "../src/daemon/machine";
import { runPs } from "../src/daemon/process-list";
import { REFUSED, programStandsIn } from "./ps-stand-in";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** 64 MiB, in kilobytes. */
const MAPPED_KB = 64 * 1024;

/** A process that maps the file it is given and reads a byte of every page of it again and again, so the file's pages stand in its resident memory. It ends where it is killed. */
const MAPS = `
import mmap, sys, time
with open(sys.argv[1], "rb") as file:
    mapped = mmap.mmap(file.fileno(), 0, access=mmap.ACCESS_READ)
while True:
    sum(mapped[at] for at in range(0, len(mapped), 16384))
    time.sleep(0.05)
`;

describe("the memory of an agent's own process, read from the machine", () => {
  it("leaves out the pages that only mirror a file, which resident memory counts, and reads several processes in one run (S1, S2)", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-agent-memory-"));
    cleanups.push(() => removeFolder(folder));
    const path = join(folder, "mapped");
    const file = openSync(path, "w");
    ftruncateSync(file, MAPPED_KB * 1024);
    closeSync(file);
    const mapping = spawn("python3", ["-c", MAPS, path], { stdio: "ignore" });
    cleanups.push(() => void mapping.kill("SIGKILL"));
    const resident = async (): Promise<number> => Number((await runPs(["-o", "rss=", "-p", String(mapping.pid)])).printed);
    await until(async () => ((await resident()) > MAPPED_KB ? true : undefined), "the file's pages in the resident memory of the process that reads them", { read: resident });
    const asked = programStandsIn("/usr/bin/footprint", cleanups, () => null);
    const read = await readMachine({}).memoryOf([mapping.pid!, process.pid]);
    expect([...read.keys()]).toEqual([mapping.pid, process.pid]);
    // The process holds a few megabytes of its own, an interpreter's.
    expect(read.get(mapping.pid!)).toBeLessThan(MAPPED_KB / 2);
    expect(asked()).toBe(1);
  });

  it.each([
    ["macOS refuses to start the program", REFUSED],
    ["the program fails, though it printed a whole answer", `echo 'x [${String(process.pid)}]: 64-bit    Footprint: 5000 B (16384 bytes per page)'; exit 66`],
    ["the program prints nothing", ":"],
    ["the program prints what gives no figure", `echo 'x [${String(process.pid)}]: 64-bit'`],
  ])("gives no measure and no error where %s (S4)", async (_, answers) => {
    programStandsIn("/usr/bin/footprint", cleanups, () => answers);
    expect(await readMachine({}).memoryOf([process.pid])).toEqual(new Map());
  });

  it("gives no measure and no error where the program does not end in its time, though it printed a whole answer and ignores SIGTERM, and the program is ended (S4)", async () => {
    const started: ChildProcess[] = [];
    programStandsIn("/usr/bin/footprint", cleanups, () => `trap '' TERM; echo 'x [${String(process.pid)}]: 64-bit    Footprint: 5000 B (16384 bytes per page)'; exec sleep 120`, (child) => started.push(child));
    // The limit is the case's fact, and nothing the case reads needs the stand-in to have come far.
    expect(await readMachine({}, { footprint: (pids) => printedOf(pids, 300) }).memoryOf([process.pid])).toEqual(new Map());
    expect(started.map(({ signalCode }) => signalCode)).toEqual(["SIGKILL"]);
  });
});
