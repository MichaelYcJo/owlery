// layer: process
// The hold a daemon takes on a folder other daemons look for
// (`src/daemon/held-folder.ts`, #2247), against macOS's own lock: who gets it,
// what frees it, and what becomes of a folder that a look takes as it is made.
// The daemon that holds its judgment's folder, and the one that starts beside
// it, are `judgment-worktree.test.ts`'s.
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type FolderHold, holdLeft, makeHeld } from "../src/daemon/held-folder";
import { O_EXLOCK } from "../src/daemon/run-folder-hold";
import { alive, untilGone } from "./built-app";
import { removeFolder } from "./remove-folder";
import { STATE_MS, until } from "./waits";

/** What happens to a folder between its making and the lock, and the code with which the system refuses each lock, where a case says so. */
const system = vi.hoisted(() => ({ made: undefined as ((folder: string) => void) | undefined, refuses: undefined as string | undefined }));
vi.mock("node:fs", async (original) => {
  const fs = await original<typeof import("node:fs")>();
  const mkdirSync = ((...given: Parameters<typeof fs.mkdirSync>) => {
    const made = fs.mkdirSync(...given);
    system.made?.(String(given[0]));
    return made;
  }) as typeof fs.mkdirSync;
  const openSync: typeof fs.openSync = (...given) => {
    if (system.refuses !== undefined && (Number(given[1]) & O_EXLOCK) !== 0) throw Object.assign(new Error(`${system.refuses}: refused by the case`), { code: system.refuses });
    return fs.openSync(...given);
  };
  return { ...fs, mkdirSync, openSync };
});

let base = "";
const holds: FolderHold[] = [];
const pids: number[] = [];
beforeEach(() => void (base = mkdtempSync(join(tmpdir(), "owlery-held-"))));
afterEach(async () => {
  Object.assign(system, { made: undefined, refuses: undefined });
  for (const hold of holds.splice(0)) hold.release();
  const started = pids.splice(0).filter(alive);
  for (const pid of started) process.kill(pid, "SIGKILL");
  await untilGone(started, STATE_MS);
  removeFolder(base);
});

/** Keeps a hold until the case's end, and says whether there is one. */
const kept = (hold: FolderHold | null): boolean => hold !== null && holds.push(hold) > 0;

/** A new folder of the case's. */
function folderOf(name: string): string {
  const folder = join(base, name);
  mkdirSync(folder);
  return folder;
}

describe("the hold on a folder", () => {
  it("is another process's until that one was killed, and then whoever asks first gets it, while a program works in the folder all along", async () => {
    const folder = folderOf("worked-in");
    const script = join(base, "holder.cjs");
    writeFileSync(script, `const fs = require("node:fs");\nfs.openSync(process.argv[2], ${String(O_EXLOCK)});\nfs.writeFileSync(process.argv[2] + "/held", "");\nsetInterval(() => undefined, 1000);\n`);
    const child = spawn(process.execPath, [script, folder], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
    pids.push(child.pid!);
    await until(() => (existsSync(join(folder, "held")) ? true : undefined), "the holder's hold");
    expect(holdLeft(folder)).toBeNull();
    child.kill("SIGKILL");
    await untilGone([child.pid!], STATE_MS);
    expect(kept(holdLeft(folder))).toBe(true);
    // A second one of this process gets none either, until the first let it go.
    expect(holdLeft(folder)).toBeNull();
    holds.pop()!.release();
    expect(kept(holdLeft(folder))).toBe(true);
  });

  it("is none on a folder that is gone, and throws where nothing says that the folder was left: at a link, at a file, where the person may not read it and on a disk that takes no lock", () => {
    const folder = folderOf("left");
    const [link, file, shut] = [join(base, "link"), join(base, "file"), folderOf("shut")];
    symlinkSync(folder, link);
    writeFileSync(file, "");
    chmodSync(shut, 0o000);
    expect(holdLeft(join(base, "gone"))).toBeNull();
    for (const [at, why] of [[link, /^(?:ELOOP|ENOTDIR)/u], [file, /^ENOTDIR/u], [shut, /^EACCES/u]] as const) expect(() => kept(holdLeft(at)), at).toThrow(why);
    chmodSync(shut, 0o700);
    system.refuses = "ENOTSUP";
    expect(() => kept(holdLeft(folder))).toThrow(/^ENOTSUP/u);
  });

  it("is taken on a folder as it is made, and on another one where a look of another daemon took the first between the two", () => {
    const names = ["removed", "being-removed", "the-third", "a-fourth"];
    const seen: string[] = [];
    system.made = (folder) => {
      seen.push(folder);
      if (seen.length === 1) rmSync(folder, { recursive: true });
      if (seen.length === 2) expect(kept(holdLeft(folder))).toBe(true);
    };
    const { folder, hold } = makeHeld(() => join(base, names.shift()!));
    holds.push(hold);
    expect([folder, seen.length, holdLeft(folder)]).toEqual([join(base, "the-third"), 3, null]);
  });

  it("is none on a disk that takes no lock, where the folder is given all the same, and a lock refused for another reason leaves no folder", () => {
    system.refuses = "ENOTSUP";
    const { folder, hold } = makeHeld(() => join(base, "made"));
    hold.release();
    expect(existsSync(folder)).toBe(true);
    system.refuses = "EMFILE";
    expect(() => makeHeld(() => join(base, "another"))).toThrow(/^EMFILE/u);
    expect(readdirSync(base)).toEqual(["made"]);
  });
});
