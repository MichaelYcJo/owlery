// layer: logic
// What the keeper of ready worktrees decides from values
// (`src/daemon/ready-worktree.ts`): the switch a `setRepository` carries,
// which limit holds a ready worktree and the sentences of a failure; and
// its file, `ready-worktrees.json` (`src/daemon/ready-worktrees-file.ts`), and
// the digest of what an included path holds (`src/daemon/ready-made-from.ts`).
// The keeper over a repository stands in `ready-worktree.test.ts`.
import { chmodSync, mkdirSync, mkdtempSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PlanDisk } from "../src/shared/protocol-machine";
import { type MadeFrom, sameMadeFrom, walkDigest } from "../src/daemon/ready-made-from";
import { copyFailedSays, failedSays, heldBy, keepReadySetting } from "../src/daemon/ready-worktree";
import { type Keeping, READY_FILE, ReadyFile } from "../src/daemon/ready-worktrees-file";
import { readKeepings, writeKeepings } from "./ready-file";

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** An empty folder of the case's own. */
function folder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-ready-"));
  folders.push(made);
  return made;
}

const DISK: PlanDisk = { freeBytes: 50e9, keepFreeBytes: 10e9, needsBytes: 1e9, standing: 2, cap: 4 };

describe("the switch a `setRepository` carries", () => {
  it("leaves keeping as it is where absent, turns it off with null and on with the command shown, a text or null, and refuses anything else", () => {
    expect([keepReadySetting(undefined), keepReadySetting(null), keepReadySetting({ setupCommand: "pnpm install\n" }), keepReadySetting({ setupCommand: null })]).toEqual([undefined, null, { setupCommand: "pnpm install\n" }, { setupCommand: null }]);
    for (const refused of [true, "pnpm install", {}, { setupCommand: 3 }, [{ setupCommand: null }]]) expect(() => keepReadySetting(refused)).toThrow("keeping a worktree ready is turned on with the setup command the window showed");
  });
});

describe("which limit holds a ready worktree", () => {
  it("holds none where no disk was read, and none under the cap with the disk kept free", () => {
    expect([heldBy(undefined, false), heldBy(DISK, false), heldBy(DISK, true), heldBy({ ...DISK, cap: null }, false)]).toEqual([null, null, null, null]);
  });

  it("holds one that does not stand where one more would pass the cap, and one that stands where the worktrees that stand, it among them, pass it", () => {
    expect(heldBy({ ...DISK, standing: 4 }, false)).toBe("A ready worktree would be worktree 5 of a cap of 4.");
    expect(heldBy({ ...DISK, standing: 4 }, true)).toBeNull();
    expect(heldBy({ ...DISK, standing: 5 }, true)).toBe("The 5 worktrees that stand, this ready one among them, pass the cap of 4.");
  });

  it("holds one that does not stand where the free disk less the repository's largest worktree, or less nothing where none is measured, falls under what is kept free, and one that stands where the free disk is under it", () => {
    expect(heldBy({ ...DISK, freeBytes: 10.9e9 }, false)).toBe("The disk would fall under the 10 GB kept free: 10.9 GB free, and a worktree of this repository takes 1000 MB.");
    // What is free is rounded down, as every sentence that names it has it.
    expect(heldBy({ ...DISK, freeBytes: 9_960_000_000, needsBytes: null }, false)).toBe("The disk would fall under the 10 GB kept free: 9.9 GB free.");
    expect(heldBy({ ...DISK, freeBytes: 11e9 }, false)).toBeNull();
    expect(heldBy({ ...DISK, freeBytes: 9.9e9, needsBytes: null }, false)).toBe("The disk would fall under the 10 GB kept free: 9.9 GB free.");
    // The number a person set holds it in place of 10 GB, and 0 holds back none that the disk has room for (N2 of #1258).
    expect(heldBy({ ...DISK, freeBytes: 20.9e9, keepFreeBytes: 20e9 }, false)).toBe("The disk would fall under the 20 GB kept free: 20.9 GB free, and a worktree of this repository takes 1000 MB.");
    expect(heldBy({ ...DISK, freeBytes: 1e9, keepFreeBytes: 0 }, false)).toBeNull();
    expect(heldBy({ ...DISK, freeBytes: 10e9, needsBytes: null }, false)).toBeNull();
    expect([heldBy({ ...DISK, freeBytes: 10.5e9 }, true), heldBy({ ...DISK, freeBytes: 9.5e9 }, true)]).toEqual([null, "The disk would fall under the 10 GB kept free: 9.5 GB free, and a worktree of this repository takes 1000 MB."]);
  });
});

describe("the sentences of a ready setup that failed", () => {
  it("says the setup's own failure, or the command's exit code where it gives none; and a copy's failure, or how many paths failed with the first", () => {
    expect([failedSays({ exitCode: 2, failure: null }), failedSays({ exitCode: 0, failure: "The setup command was ended by SIGTERM." })]).toEqual(["The setup command exited with 2.", "The setup command was ended by SIGTERM."]);
    expect(copyFailedSays({ failed: [], failure: null })).toBeNull();
    expect(copyFailedSays({ failed: [], failure: "fatal: not a git repository" })).toBe("fatal: not a git repository");
    expect(copyFailedSays({ failed: [{ path: ".env", why: "EACCES" }, { path: "node_modules/", why: "ENOSPC" }], failure: null })).toBe("2 included paths could not be copied; .env: EACCES");
    expect(copyFailedSays({ failed: [{ path: ".env", why: "EACCES" }], failure: null })).toBe("1 included path could not be copied; .env: EACCES");
  });
});

const MADE: MadeFrom = { commit: "a".repeat(40), include: ".env\n", setup: "pnpm install\n", paths: { ".env": "d1", "node_modules/": "d2" } };
const KEEPING: Keeping = {
  command: "pnpm install\n",
  state: "ready",
  why: null,
  since: 1,
  made: MADE,
  worktree: { folder: "/w/project/.owlery-ready-a1b2c3", ports: { first: 41000, count: 10 }, setup: { copied: [".env"], copiedCount: 1, failedCopies: [], command: "pnpm install\n", paneId: null, state: "succeeded", exitCode: 0, failure: null, startedAt: 1, endedAt: 2 } },
  kilobytes: 4_096,
  taking: null,
};

/** A keeping whose ready worktree a creation is taking. */
const TAKING: Keeping = { ...KEEPING, state: "waiting", worktree: null, taking: { from: "/w/project/.owlery-ready-a1b2c3", to: "/w/project/fix-the-login-bug" } };

describe("the keeper's file", () => {
  it("reads back what it wrote, the keepings by the main checkout's folder and apart from them the ready worktrees leaving, readable by the user alone", () => {
    const runDir = folder();
    writeKeepings(runDir, new Map([["/r/project", KEEPING], ["/r/other", { ...KEEPING, state: "held", why: "held", made: null, worktree: null, kilobytes: null }], ["/r/taking", TAKING]]), new Map([["/w/leaving/.owlery-ready-d4e5f6", "/r/leaving"]]));
    expect(readKeepings(runDir)).toEqual({ keepings: new Map([["/r/project", KEEPING], ["/r/other", { ...KEEPING, state: "held", why: "held", made: null, worktree: null, kilobytes: null }], ["/r/taking", TAKING]]), leaving: new Map([["/w/leaving/.owlery-ready-d4e5f6", "/r/leaving"]]) });
    expect(statSync(join(runDir, READY_FILE)).mode & 0o777).toBe(0o600);
  });

  it("reads keeping off and no ready worktree leaving everywhere where no run folder is given, the file is absent, as an earlier build's run folder holds none, or does not read; keeping off for an entry that does not read; and no ready worktree leaving from a file an earlier build of this work wrote, which holds no list of them, or for an entry of the list that does not read", () => {
    const runDir = folder();
    const none = { keepings: new Map(), leaving: new Map() };
    const unkept = new ReadyFile(undefined);
    expect([{ keepings: unkept.keepings, leaving: unkept.leaving }, readKeepings(runDir)]).toEqual([none, none]);
    for (const text of ["{ not json", "null", JSON.stringify({ repositories: null, leaving: null }), JSON.stringify({ repositories: [], leaving: ["/r/leaving"] })]) {
      writeFileSync(join(runDir, READY_FILE), text);
      expect(readKeepings(runDir)).toEqual(none);
    }
    writeFileSync(join(runDir, READY_FILE), JSON.stringify({ repositories: { "/r/project": KEEPING, "/r/odd": { ...KEEPING, state: "asleep" }, "/r/bare": { ...KEEPING, made: { commit: 1 } }, "/r/half": { ...TAKING, taking: { from: "/w/project/.owlery-ready-a1b2c3" } }, "/r/untaken": { ...KEEPING, taking: undefined } } }));
    expect(readKeepings(runDir)).toEqual({ keepings: new Map([["/r/project", KEEPING]]), leaving: new Map() });
    writeFileSync(join(runDir, READY_FILE), JSON.stringify({ repositories: {}, leaving: { "/w/leaving/.owlery-ready-d4e5f6": "/r/leaving", "/w/odd/.owlery-ready-a1b2c3": 1, "/w/none/.owlery-ready-b2c3d4": null } }));
    expect(readKeepings(runDir)).toEqual({ keepings: new Map(), leaving: new Map([["/w/leaving/.owlery-ready-d4e5f6", "/r/leaving"]]) });
  });
});

describe("what a ready worktree was made from", () => {
  it("reads the same where the commit, both texts and each path's digest are the same, in any order, and differs where any of them does", () => {
    expect(sameMadeFrom(MADE, { ...MADE, paths: { "node_modules/": "d2", ".env": "d1" } })).toBe(true);
    const others: Partial<MadeFrom>[] = [{ commit: "b".repeat(40) }, { include: null }, { setup: "npm ci\n" }, { own: { command: "make\n" } }, { own: { patterns: ".env\n" } }, { paths: { ".env": "d1" } }, { paths: { ".env": "d9", "node_modules/": "d2" } }];
    for (const other of others) expect(sameMadeFrom(MADE, { ...MADE, ...other })).toBe(false);
    // One an earlier build wrote names no setup of the person's, which reads as none set (#1094).
    expect([sameMadeFrom(MADE, { ...MADE, own: {} }), sameMadeFrom({ ...MADE, own: { command: "make\n" } }, { ...MADE, own: { command: "make\n" } })]).toEqual([true, true]);
  });

  it("digests a path and every entry under it by kind, size and modification time, without following a link, and changes where an entry changes, comes or goes", async () => {
    const top = folder();
    const path = join(top, "node_modules");
    mkdirSync(join(path, "pkg"), { recursive: true });
    writeFileSync(join(path, "pkg", "index.js"), "module.exports = 1;\n");
    symlinkSync(join(top, "elsewhere"), join(path, "link"));
    const first = await walkDigest(path);
    expect(await walkDigest(path)).toBe(first);
    // A link's target is not read: what stands there changes nothing.
    mkdirSync(join(top, "elsewhere"));
    writeFileSync(join(top, "elsewhere", "file"), "x");
    expect(await walkDigest(path)).toBe(first);
    utimesSync(join(path, "pkg", "index.js"), new Date(2_000_000_000_000), new Date(2_000_000_000_000));
    const touched = await walkDigest(path);
    expect(touched).not.toBe(first);
    writeFileSync(join(path, "pkg", "more.js"), "");
    const added = await walkDigest(path);
    expect(added).not.toBe(touched);
    rmSync(path, { recursive: true });
    expect(await walkDigest(path)).not.toBe(added);
  });

  it("digests a folder it cannot list as one that holds nothing below it, and throws for none", async () => {
    const path = join(folder(), "closed");
    mkdirSync(path);
    writeFileSync(join(path, "inside"), "x");
    chmodSync(path, 0o000);
    try {
      expect(await walkDigest(path)).toMatch(/^[0-9a-f]{64}$/u);
    } finally {
      chmodSync(path, 0o755);
    }
  });

  it("reads an `.asar` file as the file it is under the Electron the daemon runs on, so a change of the archive's modification time changes the digest", async () => {
    // Electron's own `fs` reads an archive as a folder and refuses to copy it, so the case copies and touches it through `original-fs`.
    const original = createRequire(process.execPath)("original-fs") as typeof import("node:fs");
    const path = join(folder(), "node_modules");
    mkdirSync(path);
    const archive = join(path, "app.asar");
    original.copyFileSync(join(dirname(process.execPath), "..", "Resources", "default_app.asar"), archive);
    try {
      original.utimesSync(archive, new Date(1_000_000_000_000), new Date(1_000_000_000_000));
      const first = await walkDigest(path);
      original.utimesSync(archive, new Date(2_000_000_000_000), new Date(2_000_000_000_000));
      expect(await walkDigest(path)).not.toBe(first);
    } finally {
      original.rmSync(archive, { force: true });
    }
  });
});
