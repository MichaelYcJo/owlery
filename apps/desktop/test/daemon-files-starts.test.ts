// layer: process
// A build's daemon files outside the app's folder (`src/main/daemon-files.ts`)
// where a case starts a process: a stand-in daemon started through
// `ensureDaemon` from a copy whose modules were emptied, and the extended
// attributes a copy takes, read with macOS's `xattr`. Each case builds a
// stand-in app folder under a temporary folder of its own, and kills each
// daemon it started by the id the start gave. The cases that start no process
// stand in `daemon-files.test.ts`.
import { spawnSync } from "node:child_process";
import { accessSync, constants, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { answeringDaemon, ensureDaemon } from "../src/main/daemon-client";
import { findOrStart, wholeCopy } from "../src/main/daemon-files";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's own, by its real path. */
function folder(): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), "owlery-daemon-files-")));
  cleanups.push(() => rmSync(made, { recursive: true, force: true }));
  return made;
}

/** Writes `text` at `path` under `base`, making the folders above it. */
function put(base: string, path: string, text: string, mode = 0o644): void {
  mkdirSync(dirname(join(base, path)), { recursive: true });
  writeFileSync(join(base, path), text, { mode });
}

/** Every file under a folder, by its path from the folder. */
function filesOf(top: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(top, path));
    }
  };
  walk(top);
  return found.sort();
}

/**
 * A script that stands in for the daemon's: it loads `ws` by its name, as the
 * built daemon's script does, so Node finds it under `node_modules` above the
 * script. Where `ws` cannot be loaded it says the first line of why and exits
 * 1. Otherwise it answers `ready` to any hello, and writes a `daemon.json`
 * that names its process and its script, whole, once it listens.
 */
const STAND_IN_DAEMON = `let server;
try {
  server = require("ws").WebSocketServer;
} catch (error) {
  console.error(String(error.message).split("\\n")[0]);
  process.exit(1);
}
const { renameSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const listening = new server({ host: "127.0.0.1", port: 0 }, () => {
  const file = join(process.env.OWLERY_RUN_DIR, "daemon.json");
  writeFileSync(file + ".part", JSON.stringify({ port: listening.address().port, token: "t", pid: process.pid, script: process.argv[1] }));
  renameSync(file + ".part", file);
});
listening.on("connection", (socket) => socket.on("message", () => socket.send(JSON.stringify({ type: "ready" }))));
`;

describe("findOrStart, with a daemon that does not start from its copy", () => {
  it("rejects with the daemon's last line where the daemon started from a copy whose modules were emptied ends before it answers, removes the copy, and starts the daemon from a copy made again at the next start", async () => {
    const base = folder();
    const app = join(base, "app");
    put(app, "dist/daemon.js", STAND_IN_DAEMON);
    put(app, "dist/chain.js", "the chain command");
    put(app, "dist/held-stop.js", "the second thread of a stop");
    put(app, "dist/ignored-files.js", "the thread that reads the files git ignores");
    put(app, "dist/record-filter.js", "the program a crafter's git stores the records by");
    put(app, "dist/bundle/agents/crafter.md", "a role's definition");
    // The module the suite runs with, as a folder of the stand-in app's own, as a package holds it.
    cpSync(dirname(createRequire(import.meta.url).resolve("ws/package.json")), join(app, "node_modules", "ws"), { recursive: true, dereference: true });
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const pids: number[] = [];
    cleanups.push(() => {
      for (const pid of pids) {
        try {
          process.kill(pid, "SIGKILL");
        } catch {
          // It already ended.
        }
      }
    });
    const acts = {
      appDir: app,
      runDir,
      packaged: true,
      answering: () => answeringDaemon(runDir),
      start: (script: string) => ensureDaemon(runDir, script),
    };
    const script = await wholeCopy(app, runDir);
    const copy = dirname(script);
    rmSync(join(copy, "node_modules"), { recursive: true });
    mkdirSync(join(copy, "node_modules"));

    await expect(findOrStart(acts)).rejects.toThrow(`the daemon did not start: Cannot find module 'ws' (exit code 1); see ${join(runDir, "daemon.log")}`);
    expect(existsSync(copy)).toBe(false);

    const found = await findOrStart(acts);
    pids.push(found.pid);
    expect(found.script).toBe(script);
    expect(filesOf(copy)).toEqual(["bundle/agents/crafter.md", "chain.js", "daemon.js", "held-stop.js", "ignored-files.js", "record-filter.js", ...filesOf(join(app, "node_modules", "ws")).map((path) => join("node_modules", "ws", path))].sort());
  });
});

describe("wholeCopy on macOS", () => {
  // The form of the value the files of an app installed from a downloaded `.dmg` carry, as the frame's probe read it on
  // 2026-12-14, with the name of the program that downloaded the image replaced.
  const QUARANTINE = "01c1;6b0e4dd7;a browser;1B05CFE4-3B3A-4BC6-81A7-722FAAD761AD";
  // macOS's own tool, by its path: a Mac's `PATH` can find another program named `xattr` first, such as the one of
  // Python's `xattr` package, which takes no `-r` (#1566).
  const XATTR = "/usr/bin/xattr";

  it.runIf(process.platform === "darwin")("makes no file of the copy carry com.apple.quarantine where each file of the app's folder carries it, gives each its source's bytes, and keeps node-pty's helper one that can be run", async () => {
    const base = folder();
    const app = join(base, "app");
    put(app, "dist/daemon.js", "the daemon's script");
    put(app, "dist/chain.js", "the chain command");
    put(app, "dist/held-stop.js", "the second thread of a stop");
    put(app, "dist/ignored-files.js", "the thread that reads the files git ignores");
    put(app, "dist/record-filter.js", "the program a crafter's git stores the records by");
    put(app, "dist/bundle/agents/crafter.md", "a role's definition");
    put(app, "node_modules/node-pty/build/Release/pty.node", "node-pty's native file");
    put(app, "node_modules/node-pty/build/Release/spawn-helper", "#!/bin/sh\nexit 0\n", 0o755);
    expect(spawnSync(XATTR, ["-r", "-w", "com.apple.quarantine", QUARANTINE, app]).status).toBe(0);
    const sources = filesOf(app);
    // Each file of the stand-in app folder carries the attribute, so a copy that kept a file's attributes would carry it too.
    for (const path of sources) expect(spawnSync(XATTR, ["-p", "com.apple.quarantine", join(app, path)], { encoding: "utf8" }).stdout.trim(), path).toBe(QUARANTINE);
    const runDir = join(base, "run");

    const copy = dirname(await wholeCopy(app, runDir));

    const listed = spawnSync(XATTR, ["-r", copy], { encoding: "utf8" });
    expect(listed.status).toBe(0);
    expect(listed.stdout.split("\n").filter((line) => line.includes("com.apple.quarantine"))).toEqual([]);
    const copied = filesOf(copy);
    expect(copied).toEqual(sources.map((path) => (path.startsWith("dist/") ? path.slice("dist/".length) : path)).sort());
    for (const path of sources) expect(readFileSync(join(copy, path.startsWith("dist/") ? path.slice("dist/".length) : path)).equals(readFileSync(join(app, path))), path).toBe(true);
    const helper = join(copy, "node_modules/node-pty/build/Release/spawn-helper");
    expect(() => accessSync(helper, constants.X_OK)).not.toThrow();
    expect(spawnSync(helper).status).toBe(0);
  });
});
