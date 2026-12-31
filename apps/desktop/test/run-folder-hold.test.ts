// layer: process
// The hold a daemon takes on its run folder
// (`src/daemon/run-folder-hold.ts`), against macOS's own lock: who gets it,
// what frees it, what an earlier run left in its file, and what a start says
// where the lock cannot be taken. A holder is this process or one the case
// starts, `fixtures/run-folder-holder.cjs`. The built daemon's hold stands in
// `run-folder-hold-app.test.ts`, and what the app does with a daemon it
// refused in `daemon-client.test.ts`.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { chmodSync, closeSync, constants, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { earlierEnded, type Hold, HOLD_FILE, holderOf, holdRunFolder, lookAtHold } from "../src/daemon/run-folder-hold";
import { alive, untilGone } from "./built-app";
import { removeFolder } from "./remove-folder";
import { STATE_MS, until } from "./waits";

const folders: string[] = [];
const descriptors: number[] = [];
const pids: number[] = [];
afterEach(async () => {
  for (const descriptor of descriptors.splice(0)) closeSync(descriptor);
  const started = pids.splice(0).filter(alive);
  for (const pid of started) process.kill(pid, "SIGKILL");
  await untilGone(started, STATE_MS);
  for (const folder of folders.splice(0)) removeFolder(folder);
});

function runFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), "owlery-hold-"));
  folders.push(folder);
  return folder;
}

/** Takes the hold in this process, as a daemon does, and lets it go at the case's end. */
function hold(runDir: string): Hold {
  const taken = holdRunFolder(runDir);
  if (taken.held && taken.descriptor !== undefined) descriptors.push(taken.descriptor);
  return taken;
}

/** Starts a process that holds the folder, and waits until it does. */
async function holder(runDir: string, env: NodeJS.ProcessEnv = {}): Promise<{ pid: number; process: ChildProcess }> {
  const child = spawn(process.execPath, [join(__dirname, "fixtures", "run-folder-holder.cjs")], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, ...env }, stdio: "ignore" });
  pids.push(child.pid as number);
  await until(() => (existsSync(join(runDir, "held")) ? true : undefined), "the holder's hold");
  return { pid: child.pid as number, process: child };
}

describe("holdRunFolder", () => {
  it("takes the hold on a folder nobody holds, in a file the user alone reads and writes that gives this process's id", () => {
    const runDir = runFolder();
    expect(hold(runDir)).toEqual({ held: true, descriptor: expect.any(Number) as number });
    expect(readFileSync(join(runDir, HOLD_FILE), "utf8")).toBe(`${process.pid}\n`);
    expect(statSync(join(runDir, HOLD_FILE)).mode & 0o777).toBe(0o600);
  });

  it("refuses a folder another process holds, names that process, and leaves its file as it stands", async () => {
    const runDir = runFolder();
    const { pid } = await holder(runDir);
    expect(hold(runDir)).toEqual({ held: false, holder: pid });
    expect(readFileSync(join(runDir, HOLD_FILE), "utf8")).toBe(`${pid}\n`);
  });

  it("refuses a folder whose holder has written no id yet, and names nobody", async () => {
    const runDir = runFolder();
    await holder(runDir, { OWLERY_HOLDER_UNNAMED: "1" });
    expect(hold(runDir)).toEqual({ held: false, holder: undefined });
  });

  it("takes the hold at once after its holder was killed, while a process the holder started lives on (A3)", async () => {
    const runDir = runFolder();
    const { pid } = await holder(runDir, { OWLERY_HOLDER_CHILD: "1" });
    const child = Number(readFileSync(join(runDir, "child"), "utf8"));
    pids.push(child);
    process.kill(pid, "SIGKILL");
    expect(await untilGone([pid], STATE_MS)).toEqual([]);
    expect(hold(runDir).held).toBe(true);
    expect(alive(child)).toBe(true);
    expect(holderOf(runDir)).toBe(process.pid);
  });

  it("does not hand the hold on to a process this one starts: once this one let go, another takes it while that process lives", () => {
    const runDir = runFolder();
    const taken = holdRunFolder(runDir);
    const child = spawn("/bin/sleep", ["120"], { stdio: "ignore" });
    pids.push(child.pid as number);
    closeSync((taken as { descriptor: number }).descriptor);
    expect(hold(runDir).held).toBe(true);
    expect(alive(child.pid as number)).toBe(true);
  });

  it.each([
    ["the id of a process that lives", `${process.ppid}\n`],
    ["a longer text than an id", "4000001\nand more\n"],
    ["nothing", ""],
  ])("takes the hold over a file an earlier run left with %s, and writes its own id alone", (_what, left) => {
    const runDir = runFolder();
    writeFileSync(join(runDir, HOLD_FILE), left);
    expect(hold(runDir).held).toBe(true);
    expect(readFileSync(join(runDir, HOLD_FILE), "utf8")).toBe(`${process.pid}\n`);
  });

  // The named pipe stands in for a disk that takes no file lock, which no case mounts: macOS refuses the lock on it as not supported, with the open that would have taken it.
  it.each([
    ["the file takes no lock", "ENOTSUP", (file: string) => void execFileSync("mkfifo", [file])],
    ["the file is a folder", "EISDIR", (file: string) => mkdirSync(file)],
    [
      "the user may not write the file",
      "EACCES",
      (file: string) => {
        writeFileSync(file, "");
        chmodSync(file, 0o400);
      },
    ],
  ])("throws one line with the system's reason and what the person checks where %s, and does not read it as held (A4)", (_what, code, make) => {
    const runDir = runFolder();
    make(join(runDir, HOLD_FILE));
    let message = "";
    try {
      hold(runDir);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toMatch(new RegExp(`^Owlery's background process could not lock its folder: ${code}: .*\\. The folder has to stand on a disk that takes file locks, as the Mac's own does, and daemon\\.lock in it has to be a file you can write$`, "u"));
  });
});

describe("earlierEnded", () => {
  it("says of a held folder that every earlier daemon ended once the process `daemon.json` named has, and at once where it named none or this one's id, and cannot tell of a hold with no lock", async () => {
    const child = spawn("/bin/sleep", ["120"], { stdio: "ignore" });
    pids.push(child.pid as number);
    const taken = { held: true, descriptor: 3 } as const;
    const ended = earlierEnded(taken, child.pid);
    expect(ended?.()).toBe(false);
    const exited = new Promise((resolve) => child.once("exit", resolve));
    child.kill("SIGKILL");
    await exited;
    expect(ended?.()).toBe(true);
    expect([earlierEnded(taken, undefined)?.(), earlierEnded(taken, process.pid)?.()]).toEqual([true, true]);
    expect(earlierEnded({ held: true }, undefined)).toBeUndefined();
  });
});

describe("holderOf", () => {
  it.each([
    ["no file", undefined, undefined],
    ["an id and a newline", "4000001\n", 4000001],
    ["an id half written", "40000", undefined],
    ["zero", "0\n", undefined],
    ["other words", "a process\n", undefined],
  ])("gives of %s the id it holds or nothing", (_what, text, id) => {
    const runDir = runFolder();
    if (text !== undefined) writeFileSync(join(runDir, HOLD_FILE), text);
    expect(holderOf(runDir)).toBe(id);
  });
});

describe("lookAtHold", () => {
  it("gives the id a holder wrote and when it wrote it, and leaves the hold and its file as they stand", async () => {
    const runDir = runFolder();
    const { pid } = await holder(runDir);
    const look = { pid, wroteAt: statSync(join(runDir, HOLD_FILE)).mtimeMs };
    expect([lookAtHold(runDir), lookAtHold(runDir)]).toEqual([look, look]);
    expect(holdRunFolder(runDir)).toEqual({ held: false, holder: pid });
  });

  it("gives no id where the holder wrote none", async () => {
    const runDir = runFolder();
    await holder(runDir, { OWLERY_HOLDER_UNNAMED: "1" });
    expect(lookAtHold(runDir)).toMatchObject({ pid: undefined });
  });

  it("gives nothing where no process has the lock, whatever the file names, makes no file, and leaves the folder free for a daemon", () => {
    const runDir = runFolder();
    expect(lookAtHold(runDir)).toBeUndefined();
    expect(existsSync(join(runDir, HOLD_FILE))).toBe(false);
    writeFileSync(join(runDir, HOLD_FILE), `${String(process.pid)}\n`);
    expect(lookAtHold(runDir)).toBeUndefined();
    expect(hold(runDir).held).toBe(true);
  });

  it("takes another app's look at the same moment for no holder", () => {
    const runDir = runFolder();
    writeFileSync(join(runDir, HOLD_FILE), "1\n");
    // The two flags are macOS's: a lock that is shared, taken with the open.
    descriptors.push(openSync(join(runDir, HOLD_FILE), constants.O_RDONLY | constants.O_NONBLOCK | 0x10));
    expect(lookAtHold(runDir)).toBeUndefined();
  });
});
