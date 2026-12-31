// layer: process
// A reading of a heavy command's memory on real processes
// (`src/daemon/command-memory.ts`, issue #2226): what macOS's own
// `footprint` gives for processes that share a block, and the end of a
// reading that does not end by itself. Which answers count and when the
// readings come stands in `heavy-run-memory.test.ts`. No case signals a
// process but the stand-in a reading started.
import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { watchMemory } from "../src/daemon/command-memory";
import { programStandsIn } from "./ps-stand-in";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const MIB = 1024 * 1024;

/** A process and three it starts, which share one block of 64 MiB. Each reads a byte of every page again and again, so the block stands in the memory of each, writes a file of its own into the folder once it read the block, and ends once the folder is gone. */
const SHARES = `
import mmap, os, sys, time
size = 64 * 1024 * 1024
block = mmap.mmap(-1, size)
block[:] = os.urandom(size)
for _ in range(3):
    if os.fork() == 0:
        break
while os.path.isdir(sys.argv[1]):
    held = sum(block[at] for at in range(0, size, 16384))
    try:
        open(os.path.join(sys.argv[1], str(os.getpid())), "w").close()
    except FileNotFoundError:
        pass
    time.sleep(0.05)
`;

describe("the memory of a command and what it started, read from the machine", () => {
  it("counts a block that four of its processes share once (S4)", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-command-memory-"));
    cleanups.push(() => removeFolder(folder));
    const command = spawn("python3", ["-c", SHARES, folder], { stdio: "ignore" });
    await until(() => (readdirSync(folder).length === 4 ? true : undefined), "the mark of each of the four processes that hold the block", { read: () => readdirSync(folder) });
    const read: number[] = [];
    const memory = watchMemory(command.pid, { onRead: (bytes) => read.push(bytes) });
    cleanups.push(() => void memory.stop());
    await until(() => (read.length > 0 ? true : undefined), "a reading of the four processes");
    // The block is 64 MiB and the four processes hold a few more each. Counted for each of them it is 256 MiB.
    expect(read[0]).toBeGreaterThan(64 * MIB);
    expect(read[0]).toBeLessThan(160 * MIB);
  });

  it("is not read where the program does not end in its time, though it printed a whole answer and ignores SIGTERM, and the program is ended (S5)", async () => {
    const started: ChildProcess[] = [];
    programStandsIn("/usr/bin/footprint", cleanups, () => `trap '' TERM; echo 'x [${String(process.pid)}]: 64-bit    Footprint: 5 B (16384 bytes per page)'; exec sleep 120`, (child) => started.push(child));
    const read: number[] = [];
    // The limit is the case's fact, and nothing the case reads needs the stand-in to have come far.
    const memory = watchMemory(process.pid, { limitMs: 300, onRead: (bytes) => read.push(bytes) });
    cleanups.push(() => void memory.stop());
    await until(() => (started[0]?.signalCode === "SIGKILL" ? true : undefined), "the end of the program that hung");
    expect([read, memory.stop()]).toEqual([[], null]);
  });
});
