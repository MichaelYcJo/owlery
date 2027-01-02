// layer: process
// The app's client of the daemon (`src/main/daemon-client.ts`) with a
// stand-in daemon: the start of a daemon and its refusals, a start on a run
// folder another daemon holds, the stop of the
// one a run folder's `daemon.json` names, and the choice at a load to keep or
// replace a daemon of another build. Each case starts the stand-in as a
// process of its own. The reads that start no process are
// `daemon-client-reads.test.ts`'s.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { buildOf, type Discovery, readDiscovery } from "../src/daemon/discovery";
import { DaemonEnded, daemonForLoad, ensureDaemon, otherBuild, stopDaemon } from "../src/main/daemon-client";
import { DaemonStands } from "../src/main/held-daemon";
import { alive } from "./built-app";
import { asDaemonScript } from "./held-daemon-process";
import { recordReading } from "./recorded-times";
import { pause, STATE_MS, until } from "./waits";

const dirs: string[] = [];
const pids: number[] = [];
function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-daemon-client-"));
  dirs.push(dir);
  return dir;
}
/** Writes a script that stands in for the daemon's, and returns its path. */
function script(dir: string, body: string, name = "daemon.cjs"): string {
  const file = join(dir, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
  return file;
}
afterEach(() => {
  for (const pid of pids.splice(0)) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // It already ended.
    }
  }
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** Calls `ensureDaemon`, and gives what it rejected with, whether that was a `DaemonEnded`, and how long it took. */
async function refusal(runDir: string, daemonScript: string, timeoutMs?: number, notifier?: string): Promise<{ message: string; ended: boolean; names: number | undefined; ms: number }> {
  const started = Date.now();
  try {
    await ensureDaemon(runDir, daemonScript, timeoutMs, notifier);
  } catch (error) {
    return { message: (error as Error).message, ended: error instanceof DaemonEnded, names: error instanceof DaemonStands ? error.pid : undefined, ms: Date.now() - started };
  }
  throw new Error("ensureDaemon resolved");
}

describe("ensureDaemon", () => {
  it("gives the discovery of the daemon it started", async () => {
    const dir = scratch();
    const ws = createRequire(import.meta.url).resolve("ws");
    const daemon = script(
      dir,
      `const { WebSocketServer } = require(${JSON.stringify(ws)});
       const { writeFileSync } = require("node:fs");
       const { join } = require("node:path");
       const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
         const discovery = { port: server.address().port, token: "t", pid: process.pid, build: "0a1b" };
         writeFileSync(join(process.env.OWLERY_RUN_DIR, "daemon.json"), JSON.stringify(discovery));
       });
       server.on("connection", (socket) => socket.on("message", () => socket.send(JSON.stringify({ type: "ready" }))));`,
    );
    const found = await ensureDaemon(dir, daemon);
    pids.push(found.pid);
    expect(found.token).toBe("t");
    expect(found.build).toBe("0a1b");
    expect(JSON.parse(readFileSync(join(dir, "daemon.json"), "utf8"))).toEqual(found);
  });

  it("hands the daemon it starts the program that shows notifications in OWLERY_NOTIFIER, and none where it was given none, whatever its own environment holds (#1266, H4)", async () => {
    const before = process.env.OWLERY_NOTIFIER;
    process.env.OWLERY_NOTIFIER = "the app's own";
    try {
      for (const given of [undefined, '{"command":["/a"],"needs":"/a"}']) {
        const dir = scratch();
        await refusal(dir, script(dir, `require("node:fs").writeFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "saw"), process.env.OWLERY_NOTIFIER ?? "unset"); process.exit(3);`), STATE_MS, given);
        expect(readFileSync(join(dir, "saw"), "utf8")).toBe(given ?? "unset");
      }
    } finally {
      if (before === undefined) delete process.env.OWLERY_NOTIFIER;
      else process.env.OWLERY_NOTIFIER = before;
    }
  });

  it("rejects at once with the daemon's last line, its exit code and the log's path where the daemon exits before it answers, as a DaemonEnded", async () => {
    const dir = scratch();
    const daemon = script(dir, `console.error("starting"); console.error("listen EINVAL: no socket\\n"); process.exit(3);`);
    // The wait the case hands `ensureDaemon`: a call that did not see the exit would reject at its end, so a refusal before it is one that saw the exit.
    const waitMs = 5000;
    const { message, ended, ms } = await refusal(dir, daemon, waitMs);
    recordReading("the milliseconds ensureDaemon took to reject a daemon that exited before it answered", ms);
    expect(message).toBe(`the daemon did not start: listen EINVAL: no socket (exit code 3); see ${join(dir, "daemon.log")}`);
    expect(ended).toBe(true);
    expect(ms).toBeLessThan(waitMs);
  });

  it("names the exit code alone where the daemon wrote nothing in this start, whatever an earlier start left in the log", async () => {
    const dir = scratch();
    writeFileSync(join(dir, "daemon.log"), "an earlier start's line\n");
    const { message } = await refusal(dir, script(dir, `process.exit(4);`));
    expect(message).toBe(`the daemon did not start (exit code 4); see ${join(dir, "daemon.log")}`);
    expect(readFileSync(join(dir, "daemon.log"), "utf8")).toBe("an earlier start's line\n");
  });

  it("names the signal where one ended the daemon", async () => {
    const dir = scratch();
    const { message } = await refusal(dir, script(dir, `process.kill(process.pid, "SIGKILL"); setTimeout(() => {}, 30000);`));
    expect(message).toBe(`the daemon did not start (signal SIGKILL); see ${join(dir, "daemon.log")}`);
  });

  it("refuses a daemon that lives and does not answer once the wait is over, with the log's path alone, and not as a DaemonEnded", async () => {
    const dir = scratch();
    const daemon = script(
      dir,
      `require("node:fs").writeFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "pid"), String(process.pid));
       console.error("still starting");
       setTimeout(() => {}, 30000);`,
    );
    const waitMs = 600;
    const { message, ended, ms } = await refusal(dir, daemon, waitMs);
    pids.push(Number(readFileSync(join(dir, "pid"), "utf8")));
    recordReading("the milliseconds ensureDaemon took to reject a daemon at its limit of 600 ms", ms);
    // A call that waited past its limit for the daemon's own end, 30 s on, would name that end by its exit code.
    expect(message).toBe(`the daemon did not start; see ${join(dir, "daemon.log")}`);
    // The process lives, so the copy it runs from stays (src/main/daemon-files.ts).
    expect(ended).toBe(false);
    expect(ms).toBeGreaterThanOrEqual(waitMs);
    // The call gives up at the wait it was handed. A wait that ran its length twice would still pass the daemon's own end, so the bound is the wait twice.
    expect(ms).toBeLessThan(2 * waitMs);
  });
});

/**
 * A script that takes the hold of its run folder as the daemon does, and exits
 * with 75 where another process has it. Each start notes itself in `starts`.
 * Once it holds the folder it runs `held`, by default the server of a daemon
 * whose `daemon.json` carries the token "own".
 */
function holds(dir: string, held?: string): string {
  const ws = createRequire(import.meta.url).resolve("ws");
  return script(
    dir,
    `const { WebSocketServer } = require(${JSON.stringify(ws)});
     const { appendFileSync, constants, openSync, writeFileSync } = require("node:fs");
     const { join } = require("node:path");
     const at = (name) => join(process.env.OWLERY_RUN_DIR, name);
     appendFileSync(at("starts"), "s");
     try {
       writeFileSync(openSync(at("daemon.lock"), constants.O_RDWR | constants.O_CREAT | constants.O_TRUNC | constants.O_NONBLOCK | 0x20, 0o600), process.pid + "\\n");
     } catch (error) {
       if (error.code !== "EAGAIN") throw error;
       console.error("held");
       process.exit(75);
     }
     ${
       held ??
       `const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => writeFileSync(at("daemon.json"), JSON.stringify({ port: server.address().port, token: "own", pid: process.pid })));
        server.on("connection", (socket) => socket.on("message", () => socket.send(JSON.stringify({ type: "ready" }))));`
     }`,
    "dist/daemon.js",
  );
}

/** Starts a process that holds the run folder and answers nobody (`fixtures/run-folder-holder.cjs`), and gives its id. */
function silentHolder(dir: string, env: NodeJS.ProcessEnv = {}): Promise<number> {
  return started(dir, asDaemonScript(join(dir, "holder"), "run-folder-holder.cjs"), "held", env);
}

/** What a start says of a process that holds the folder and does not answer: which it is, what can hold it up, and the ways out. */
function silentIn(dir: string, pid: number | undefined): string {
  const [which, end] = pid === undefined ? ["", "restart the Mac"] : [` It is process ${pid}.`, 'choose "Quit Owlery Completely…" in the Owlery menu, which can end the process, and open Owlery again'];
  return `Owlery's background process does not answer.${which} A disk or a network folder that does not answer can hold it up. Eject or disconnect that one. Owlery connects by itself once the process answers. If it still does not answer, ${end}. See ${join(dir, "daemon.log")}`;
}

/** How many times a script of `holds` started on the folder. */
const starts = (dir: string): number => readFileSync(join(dir, "starts"), "utf8").length;

describe("ensureDaemon on a run folder another daemon holds", () => {
  it("gives the holder that answers later than a second, within the wait, and keeps it", async () => {
    const dir = scratch();
    // The holder answers a hello 2.5 s after it came, past the second each hello was once given, and each hello has a socket of its own.
    const holder = await started(
      dir,
      holds(
        dir,
        `const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => writeFileSync(at("daemon.json"), JSON.stringify({ port: server.address().port, token: "slow", pid: process.pid })));
         server.on("connection", (socket) => socket.on("message", () => setTimeout(() => socket.send(JSON.stringify({ type: "ready" })), 2500)));`,
      ),
      "daemon.json",
    );
    const found = await ensureDaemon(dir, holds(dir));
    expect(found).toMatchObject({ pid: holder, token: "slow" });
    expect(alive(holder)).toBe(true);
    expect(starts(dir)).toBeGreaterThan(1);
  });

  it("starts its own once a holder that was ending has ended, and gives that one (A6)", async () => {
    const dir = scratch();
    const holder = await silentHolder(dir, { OWLERY_HOLDER_MS: "1500" });
    const found = await ensureDaemon(dir, holds(dir));
    pids.push(found.pid);
    expect(found.token).toBe("own");
    // Its script took the hold, which it could not before the holder's end.
    expect(alive(holder)).toBe(false);
    expect(readFileSync(join(dir, "daemon.lock"), "utf8")).toBe(`${found.pid}\n`);
  });

  it("is not held up by a daemon.json an earlier daemon left, at whose port something listens that answers nothing", async () => {
    const dir = scratch();
    const other = createServer();
    const port = await new Promise<number>((resolve) => other.listen(0, "127.0.0.1", () => resolve((other.address() as { port: number }).port)));
    try {
      names(dir, { port, token: "gone", pid: 4_000_001 });
      await silentHolder(dir, { OWLERY_HOLDER_MS: "1500" });
      const found = await ensureDaemon(dir, holds(dir));
      pids.push(found.pid);
      expect(found.token).toBe("own");
    } finally {
      other.close();
    }
  });

  it.each([
    ["names it by the id its file gives", false],
    ["names no process where its file gives none", true],
  ])("rejects at the end of the wait where the holder never answers, %s, not as a DaemonEnded, and signals it nothing (A7)", async (_what, unnamed) => {
    const dir = scratch();
    const holder = await silentHolder(dir, unnamed ? { OWLERY_HOLDER_UNNAMED: "1" } : {});
    const waitMs = 1500;
    const { message, ended, names, ms } = await refusal(dir, holds(dir), waitMs);
    expect(message).toBe(silentIn(dir, unnamed ? undefined : holder));
    expect(names).toBe(unnamed ? undefined : holder);
    expect(ended).toBe(false);
    expect(ms).toBeGreaterThanOrEqual(waitMs);
    expect(alive(holder)).toBe(true);
  });

  it("names its own daemon where that one took the folder from a holder that ended and answers nothing (S33)", async () => {
    const dir = scratch();
    await silentHolder(dir, { OWLERY_HOLDER_MS: "500" });
    const { message, ended } = await refusal(dir, holds(dir, `writeFileSync(at("own"), String(process.pid)); setTimeout(() => {}, 30000);`), 4000);
    const own = Number(readFileSync(join(dir, "own"), "utf8"));
    pids.push(own);
    expect(message).toBe(silentIn(dir, own));
    expect(ended).toBe(false);
  });

  it("gives the daemon that answers where the one it started ended for another reason than the hold (A8)", async () => {
    const dir = scratch();
    const { pid, port } = await standingIn(dir, "other");
    const ends = script(dir, `require("node:fs").writeFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "daemon.json"), ${JSON.stringify(JSON.stringify({ port, token: "other", pid }))}); process.exit(3);`, "ends.cjs");
    expect(await ensureDaemon(dir, ends)).toEqual({ port, token: "other", pid });
  });
});

/**
 * Starts a script the case wrote, on the suite's own binary as Node, with
 * `dir` as its run folder, and waits until it wrote `wrote` there. Its
 * process id is noted, so the case's end kills it where it is still there.
 * `env` is added to its environment.
 */
async function started(dir: string, file: string, wrote: string, env: NodeJS.ProcessEnv = {}): Promise<number> {
  const child = spawn(process.execPath, [file], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: dir, ...env }, stdio: "ignore" });
  const pid = child.pid as number;
  pids.push(pid);
  await until(() => (existsSync(join(dir, wrote)) ? true : undefined), `the script's ${wrote}`);
  return pid;
}

/**
 * A script that stands in for the daemon: it answers `ready` to a hello that
 * carries `token` and closes the socket of any other, and writes its port
 * into the file `port` of its run folder once it listens. `atSigterm` is
 * what it does at SIGTERM, and without it the signal ends it. `lists` are
 * the fields its `ready` carries beside the type.
 */
function standIn(dir: string, token: string, atSigterm?: string, lists: object = {}): string {
  const ws = createRequire(import.meta.url).resolve("ws");
  return script(
    dir,
    `const { WebSocketServer } = require(${JSON.stringify(ws)});
     const { renameSync, writeFileSync } = require("node:fs");
     const { join } = require("node:path");
     ${atSigterm === undefined ? "" : `process.on("SIGTERM", () => { ${atSigterm} });`}
     // Written whole, by a rename: the case reads the file as soon as it stands.
     const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
       writeFileSync(join(process.env.OWLERY_RUN_DIR, "port.part"), String(server.address().port));
       renameSync(join(process.env.OWLERY_RUN_DIR, "port.part"), join(process.env.OWLERY_RUN_DIR, "port"));
     });
     server.on("connection", (socket) => socket.on("message", (raw) => {
       if (JSON.parse(String(raw)).token === ${JSON.stringify(token)}) {
         // Each hello it answers is noted in "hellos", one letter each.
         require("node:fs").appendFileSync(join(process.env.OWLERY_RUN_DIR, "hellos"), "h");
         socket.send(JSON.stringify({ ...${JSON.stringify(lists)}, type: "ready" }));
       } else socket.close();
     }));`,
  );
}

/** Starts a stand-in daemon in `dir`, and gives its process id and its port. It writes no `daemon.json`: the case does. */
async function standingIn(dir: string, token: string, atSigterm?: string, lists?: object): Promise<{ pid: number; port: number }> {
  const pid = await started(dir, standIn(dir, token, atSigterm, lists), "port");
  return { pid, port: Number(readFileSync(join(dir, "port"), "utf8")) };
}

/** A port nothing listens on: the system gave it as free, and the listener that took it is closed. */
function deadPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });
}

function names(dir: string, discovery: { port: number; token: string; pid: number; build?: string }): void {
  writeFileSync(join(dir, "daemon.json"), JSON.stringify(discovery));
}

describe("stopDaemon", () => {
  it("ends the process the run folder's daemon.json names, where a daemon answers at the file's address with the file's token", async () => {
    const dir = scratch();
    const { pid, port } = await standingIn(dir, "t");
    names(dir, { port, token: "t", pid });
    await stopDaemon(dir);
    expect(alive(pid)).toBe(false);
  });

  it("signals nobody where nothing answers at the file's address: the process the file names lives on", async () => {
    const dir = scratch();
    const pid = await started(dir, script(dir, `require("node:fs").writeFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "up"), ""); setTimeout(() => {}, 30000);`), "up");
    names(dir, { port: await deadPort(), token: "t", pid });
    await stopDaemon(dir);
    // A wait that measures time on purpose: a signal that was sent has ended the process within it, since the stop waits for the process it signalled.
    await pause(300, "a signal the stop sent");
    expect(alive(pid)).toBe(true);
  });

  it("signals nobody where the daemon at the file's address does not answer the file's token", async () => {
    const dir = scratch();
    const { pid, port } = await standingIn(dir, "its own");
    names(dir, { port, token: "another", pid });
    await stopDaemon(dir);
    // A wait that measures time on purpose: a signal that was sent has ended the process within it, since the stop waits for the process it signalled.
    await pause(300, "a signal the stop sent");
    expect(alive(pid)).toBe(true);
  });

  it("fails with the process's id where the daemon outlives the wait, and signals nothing else", async () => {
    const dir = scratch();
    // The stand-in notes each SIGTERM it was sent, and stays.
    const { pid, port } = await standingIn(dir, "t", `require("node:fs").appendFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "signals"), "t");`);
    names(dir, { port, token: "t", pid });
    const started = Date.now();
    await expect(stopDaemon(dir, 400)).rejects.toThrow(new DaemonStands(`Owlery's background process did not stop. It is process ${pid}.`, pid));
    expect(Date.now() - started).toBeGreaterThanOrEqual(400);
    expect(alive(pid)).toBe(true);
    expect(readFileSync(join(dir, "signals"), "utf8")).toBe("t");
  });
});

/** What a daemon that runs nothing lists in its `ready`: a pane that ended, which keeps its last state, headless sessions that ended, and chains that do not run. */
const IDLE = {
  sessions: [{ id: 1, alive: false, state: "working" }],
  headless: [
    { id: 1, state: "finished" },
    { id: 2, state: "failed" },
  ],
  workItems: [
    { id: 1, chain: null },
    { id: 2, chain: { state: "stopped" } },
    { id: 3, chain: { state: "parked" } },
    { id: 4, chain: { state: "rested" } },
  ],
};

/** What a daemon lists that runs one thing beside what `IDLE` lists, by the thing it runs. */
const RUNS: [string, object][] = [
  ["a live pane", { ...IDLE, sessions: [...IDLE.sessions, { id: 2, alive: true, state: null }] }],
  ["a working headless session", { ...IDLE, headless: [...IDLE.headless, { id: 3, state: "working" }] }],
  ["a queued headless session", { ...IDLE, headless: [...IDLE.headless, { id: 3, state: "queued" }] }],
  ["a running chain", { ...IDLE, workItems: [...IDLE.workItems, { id: 5, chain: { state: "running" } }] }],
];

/**
 * The script the app would start, in a stand-in: it notes that it started,
 * writes the run folder's `daemon.json` with its own build, the SHA-256 of
 * its bytes, once it listens, and answers any hello with lists that hold
 * nothing.
 */
function thisBuild(dir: string): string {
  const ws = createRequire(import.meta.url).resolve("ws");
  return script(
    dir,
    `const { WebSocketServer } = require(${JSON.stringify(ws)});
     const { createHash } = require("node:crypto");
     const { readFileSync, writeFileSync } = require("node:fs");
     const { join } = require("node:path");
     writeFileSync(join(process.env.OWLERY_RUN_DIR, "this-build-started"), "");
     const server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
       const build = createHash("sha256").update(readFileSync(__filename)).digest("hex");
       writeFileSync(join(process.env.OWLERY_RUN_DIR, "daemon.json"), JSON.stringify({ port: server.address().port, token: "this", pid: process.pid, build }));
     });
     server.on("connection", (socket) => socket.on("message", () => socket.send(JSON.stringify({ type: "ready", sessions: [], headless: [], workItems: [] }))));`,
    "this-build.cjs",
  );
}

/** What a stand-in that stays at SIGTERM does: it notes the signal in the file `signals` of its run folder. */
const NOTES_SIGTERM = `require("node:fs").appendFileSync(require("node:path").join(process.env.OWLERY_RUN_DIR, "signals"), "t");`;

/** A load of the window on the run folder `dir` whose attach finds the daemon that answers or starts `daemonScript`, as `ensureDaemon` does. */
function load(dir: string, daemonScript: string, replaced: Set<string | undefined>, options?: { stopMs?: number }): Promise<Discovery> {
  return daemonForLoad(dir, daemonScript, replaced, () => ensureDaemon(dir, daemonScript), options);
}

describe("daemonForLoad", () => {
  it("gives the daemon its attach act gives, which it calls once, after the daemon of another build it replaced is gone, and starts no daemon of its own", async () => {
    const dir = scratch();
    const earlier = await standingIn(dir, "earlier", undefined, IDLE);
    names(dir, { port: earlier.port, token: "earlier", pid: earlier.pid });
    const given: Discovery = { port: 1, token: "given", pid: process.pid, build: "0a1b" };
    const earlierAliveAtAttach: boolean[] = [];
    const attach = async (): Promise<Discovery> => {
      earlierAliveAtAttach.push(alive(earlier.pid));
      return given;
    };
    expect(await daemonForLoad(dir, thisBuild(dir), new Set(), attach)).toBe(given);
    expect(earlierAliveAtAttach).toEqual([false]);
    expect(existsSync(join(dir, "this-build-started"))).toBe(false);
  });

  it("replaces a daemon of another build whose lists show it runs nothing: it ends it, starts the script, and gives the daemon it started, which is of the script's build", async () => {
    const dir = scratch();
    const earlier = await standingIn(dir, "earlier", undefined, IDLE);
    names(dir, { port: earlier.port, token: "earlier", pid: earlier.pid });
    const app = thisBuild(dir);
    const found = await load(dir, app, new Set());
    pids.push(found.pid);
    expect(alive(earlier.pid)).toBe(false);
    expect(found.pid).not.toBe(earlier.pid);
    expect(found.token).toBe("this");
    expect(otherBuild(found, app)).toBe(false);
    expect(readDiscovery(dir)).toEqual(found);
  });

  it("keeps a daemon of the script's own build that runs nothing, signals it nothing, starts nothing, asks it for no lists, and gives it", async () => {
    const dir = scratch();
    const app = thisBuild(dir);
    const own = await standingIn(dir, "own", NOTES_SIGTERM, IDLE);
    names(dir, { port: own.port, token: "own", pid: own.pid, build: buildOf(app) });
    expect(await load(dir, app, new Set())).toEqual({ port: own.port, token: "own", pid: own.pid, build: buildOf(app) });
    expect(alive(own.pid)).toBe(true);
    expect(existsSync(join(dir, "signals"))).toBe(false);
    expect(existsSync(join(dir, "this-build-started"))).toBe(false);
    // One hello, `ensureDaemon`'s: the lists of a daemon of the script's own build are not asked for.
    expect(readFileSync(join(dir, "hellos"), "utf8")).toBe("h");
  });

  it.each([...RUNS, ["no lists", {}] as [string, object]])("keeps a daemon of another build whose ready holds %s, signals it nothing, starts nothing, and gives it", async (_what, lists) => {
    const dir = scratch();
    const kept = await standingIn(dir, "kept", NOTES_SIGTERM, lists);
    names(dir, { port: kept.port, token: "kept", pid: kept.pid });
    expect(await load(dir, thisBuild(dir), new Set())).toEqual({ port: kept.port, token: "kept", pid: kept.pid });
    expect(alive(kept.pid)).toBe(true);
    expect(existsSync(join(dir, "signals"))).toBe(false);
    expect(existsSync(join(dir, "this-build-started"))).toBe(false);
  });

  it.each([
    ["of one build", "0a1b"],
    ["whose daemon.json holds no build", undefined],
  ])("replaces a daemon %s once: a second daemon of that build that runs nothing is kept and signalled nothing, as another app of that build on the run folder would leave it", async (_what, build) => {
    const dir = scratch();
    const replaced = new Set<string | undefined>();
    const first = await standingIn(dir, "first", undefined, IDLE);
    names(dir, { port: first.port, token: "first", pid: first.pid, build });
    pids.push((await load(dir, thisBuild(dir), replaced)).pid);
    expect(alive(first.pid)).toBe(false);

    // The second runs in a folder of its own, so its files stand apart from the first's.
    const own = scratch();
    const second = await standingIn(own, "second", NOTES_SIGTERM, IDLE);
    names(dir, { port: second.port, token: "second", pid: second.pid, build });
    expect(await load(dir, thisBuild(dir), replaced)).toEqual({ port: second.port, token: "second", pid: second.pid, ...(build === undefined ? {} : { build }) });
    expect(alive(second.pid)).toBe(true);
    expect(existsSync(join(own, "signals"))).toBe(false);
  });

  it("keeps a daemon of another build that says a change is under way, signals it nothing, and replaces it at a later load once it says none, though checks it waits for still run (#2049, S9 and S16)", async () => {
    const dir = scratch();
    const replaced = new Set<string | undefined>();
    const waits = { ...IDLE, workItems: [...IDLE.workItems, { id: 5, chain: null, pullRequest: { state: "open", checks: "pending" } }] };
    const changing = await standingIn(dir, "changing", NOTES_SIGTERM, { ...waits, changing: true });
    names(dir, { port: changing.port, token: "changing", pid: changing.pid, build: "0a1b" });
    const app = thisBuild(dir);
    expect(await load(dir, app, replaced)).toMatchObject({ pid: changing.pid });
    expect([alive(changing.pid), existsSync(join(dir, "signals")), existsSync(join(dir, "this-build-started"))]).toEqual([true, false, false]);
    // The daemon once its change has ended, a stand-in of its own in a folder of its own.
    const own = scratch();
    const over = await standingIn(own, "over", undefined, waits);
    names(dir, { port: over.port, token: "over", pid: over.pid, build: "0a1b" });
    const found = await load(dir, app, replaced);
    pids.push(found.pid);
    expect([alive(over.pid), found.token]).toEqual([false, "this"]);
  });

  it("starts nothing where the stop of a daemon it replaces fails, and rejects with the stop's sentence", async () => {
    const dir = scratch();
    const stays = await standingIn(dir, "stays", NOTES_SIGTERM, IDLE);
    names(dir, { port: stays.port, token: "stays", pid: stays.pid });
    await expect(load(dir, thisBuild(dir), new Set(), { stopMs: 400 })).rejects.toThrow(new DaemonStands(`Owlery's background process did not stop. It is process ${stays.pid}.`, stays.pid));
    expect(readFileSync(join(dir, "signals"), "utf8")).toBe("t");
    expect(existsSync(join(dir, "this-build-started"))).toBe(false);
    expect(readDiscovery(dir)?.pid).toBe(stays.pid);
  });
});
