// layer: process
// How the harness of the built app ends the app with its daemons and helpers, and ends processes at once, shown with plain processes in place of the app's, and the limit of its hook that puts an app at rest, over a stand-in for the app on a clock the case moves. The stops of the app itself stand in `built-app-stop.test.ts` and `built-app-user-data.test.ts`.
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UNSAVED_EDITS_FOLDER } from "../src/daemon/unsaved-edits";
import { type BuiltApp, alive, atRestAfterFailure, endApp, endAppNow, endNow, untilGone } from "./built-app";
import { removeFolder } from "./remove-folder";
import { STATE_MS, until } from "./waits";

/** What stands in for a `ps` of the harness: its arguments, and the real call. A case sets it, and the calls of the others are the real ones. */
const listing = vi.hoisted(() => ({ ps: undefined as ((args: readonly string[], real: () => unknown) => unknown) | undefined }));
vi.mock("node:child_process", async (original) => {
  const actual = await original<typeof import("node:child_process")>();
  const run = actual.execFileSync as (...call: unknown[]) => unknown;
  return { ...actual, execFileSync: (file: string, args: readonly string[], options: unknown) => (listing.ps === undefined ? run(file, args, options) : listing.ps(args, () => run(file, args, options))) };
});

describe.each([
  ["endApp", endApp],
  ["endAppNow", endAppNow],
])("%s", (name, end) => {
  /** The stand-ins' scripts and notes, and `data`, the app's user data folder. */
  let base: string;
  let userData: string;
  let notes: string;
  const started: ChildProcess[] = [];

  /** How long the daemon's stand-in takes to end once it is asked. */
  const DAEMON_TAKES_MS = 500;
  // Each notes its id once it stands. The app asked to end starts a daemon, waits until that one stands, and ends. One told to stay does not end, and starts its helper as it starts.
  const NOTE = `const { appendFileSync, readFileSync } = require("node:fs"); const { spawn } = require("node:child_process"); const note = (line) => appendFileSync(process.env.NOTES, line + "\\n"); const stays = process.env.STAYS === "1"; setInterval(() => {}, 1000);`;
  const APP = `${NOTE}
    process.on("SIGTERM", () => {
      if (stays) return;
      const daemon = spawn(process.execPath, [require("node:path").join(__dirname, "daemon.js")], { detached: true, stdio: "ignore", env: { ...process.env, OWLERY_RUN_DIR: process.env.RUN } });
      daemon.unref();
      setInterval(() => { if (readFileSync(process.env.NOTES, "utf8").includes("daemon " + daemon.pid + "\\n")) { note("app ended"); process.exit(0); } }, 10);
    });
    if (stays) spawn(process.execPath, [require("node:path").join(__dirname, "helper.js"), "--type=gpu-process", "--user-data-dir=" + process.env.DATA], { stdio: "ignore" });
    note("app " + process.pid);`;
  const DAEMON = `${NOTE} process.on("SIGTERM", () => { if (!stays) setTimeout(() => { note("daemon ended"); process.exit(0); }, ${DAEMON_TAKES_MS}); }); note("daemon " + process.pid);`;
  const OTHER = `${NOTE} note(process.env.AS + " " + process.pid);`;
  const HELPER = `${NOTE} note("helper " + process.pid);`;

  beforeEach(() => {
    base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-ending-")));
    userData = join(base, "data");
    notes = join(base, "notes");
    mkdirSync(userData);
    for (const [name, script] of Object.entries({ "app.js": APP, "daemon.js": DAEMON, "chain.js": OTHER, "helper.js": HELPER })) writeFileSync(join(base, name), script);
  });

  afterEach(async () => {
    listing.ps = undefined;
    const pids = [...started.splice(0).map((child) => child.pid as number), ...ids()];
    for (const pid of pids.filter(alive)) process.kill(pid, "SIGKILL");
    await untilGone(pids, STATE_MS);
    removeFolder(base);
  });

  const lines = (): string[] => (existsSync(notes) ? readFileSync(notes, "utf8").trim().split("\n") : []);
  /** The id each stand-in noted, or those of the stand-ins that note `as`. */
  const ids = (as?: string): number[] => lines().flatMap((line) => {
    const [, who, pid] = /^(\w+) (\d+)$/u.exec(line) ?? [];
    return pid === undefined || (as !== undefined && who !== as) ? [] : [Number(pid)];
  });

  /** Starts a stand-in and waits until `stand` that note `as` stand. */
  async function standing(as: string, script: string, args: string[], env: Record<string, string>, stand = 1): Promise<ChildProcess> {
    const child = spawn(process.execPath, [join(base, script), ...args], { stdio: "ignore", env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", NOTES: notes, DATA: userData, RUN: join(userData, "run"), ...env } });
    started.push(child);
    await until(() => (ids(as).length >= stand ? true : undefined), `the stand-in of ${as}`, { read: lines });
    return child;
  }

  it("asks the daemons of the run folder to end once the app has ended, one the app started as it ended among them, gives them what the app left of its time, answers that it killed none, and leaves another folder's daemon and another program of the run folder running", async () => {
    const run = join(userData, "run");
    const first = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: run });
    const beside = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: `${run}-beside` }, 2);
    const other = await standing("other", "chain.js", [], { OWLERY_RUN_DIR: run, AS: "other" });
    const app = await standing("app", "app.js", [], {});
    expect(await end(app, userData, { app: STATE_MS, daemon: DAEMON_TAKES_MS / 10 })).toEqual([]);
    expect(lines().filter((line) => line.endsWith(" ended"))).toEqual(["app ended", "daemon ended", "daemon ended"]);
    const [, , fromTheApp] = ids("daemon");
    expect(await untilGone([app.pid as number, first.pid as number, fromTheApp as number], STATE_MS)).toEqual([]);
    expect([beside.pid as number, other.pid as number].map(alive)).toEqual([true, true]);
  });

  it("kills an app, a daemon and a helper that do not end, answers with them, and leaves running a helper of an app that still runs on the folder", async () => {
    const daemon = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: join(userData, "run"), STAYS: "1" });
    const app = await standing("app", "app.js", [], { STAYS: "1" });
    await until(() => ids("helper")[0], "the app's helper", { read: lines });
    const [helper] = ids("helper");
    // Its parent is this case's process, which runs on.
    const beside = await standing("beside", "chain.js", ["--type=gpu-process", `--user-data-dir=${userData}`], { AS: "beside" });
    // The shares run out on purpose: what is left then is what the stop kills.
    expect(await end(app, userData, { app: 300, daemon: 300 })).toEqual([app.pid, daemon.pid, helper]);
    // Gone at the return. This process has read the end of its own children only where the call gave the event loop a turn.
    const killed = [app.pid as number, daemon.pid as number, helper as number];
    expect(name === "endAppNow" ? await untilGone(killed, STATE_MS) : killed.filter(alive)).toEqual([]);
    expect(alive(beside.pid as number)).toBe(true);
  });

  /** An app that has ended, and whose end this process has read. */
  async function endedApp(): Promise<ChildProcess> {
    const app = await standing("other", "chain.js", [], { AS: "other" });
    const ended = new Promise((resolve) => app.once("exit", resolve));
    app.kill("SIGKILL");
    await ended;
    return app;
  }

  it("sends no signal to the id of an app that has ended, and still ends the daemon it left", async () => {
    const daemon = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: join(userData, "run") });
    const app = await endedApp();
    const kill = vi.spyOn(process, "kill");
    try {
      expect(await end(app, userData)).toEqual([]);
      const signalled = kill.mock.calls.filter(([, name]) => name !== 0).map(([pid, name]) => [pid, name]);
      expect(signalled).toEqual([[daemon.pid, "SIGTERM"]]);
    } finally {
      kill.mockRestore();
    }
  });

  it("does not kill an id it has seen gone, though the system gave it to another program before the bound", async () => {
    const env = { OWLERY_RUN_DIR: join(userData, "run"), STAYS: "1" };
    await standing("daemon", "daemon.js", [], env);
    await standing("daemon", "daemon.js", [], env, 2);
    const app = await endedApp();
    // Both daemons stay. The one asked first reads as gone at the first read after it was asked, and its id as a running program's at each later one.
    let first: number | undefined;
    let gone = false;
    const reads = (pid: number): boolean => pid === first && !gone && (gone = true);
    const real = process.kill.bind(process);
    const kill = vi.spyOn(process, "kill").mockImplementation((pid, name) => {
      if (name === "SIGTERM") first ??= pid;
      if (name === 0 && reads(pid)) throw Object.assign(new Error("kill ESRCH"), { code: "ESRCH" });
      return real(pid, name);
    });
    listing.ps = (args, answer) => {
      if (args.includes("stat=") && reads(Number(args.at(-1)))) throw Object.assign(new Error("ps exits 1"), { status: 1, stderr: "" });
      return answer();
    };
    try {
      const killed = await end(app, userData, { app: 0, daemon: 300 });
      const signals = (pid: number | undefined) => kill.mock.calls.filter(([to, name]) => to === pid && name !== 0).map(([, name]) => name);
      const [second] = ids("daemon").filter((pid) => pid !== first);
      expect(gone).toBe(true);
      expect([signals(first), signals(second)]).toEqual([["SIGTERM"], ["SIGTERM", "SIGKILL"]]);
      expect(killed).toEqual([second]);
    } finally {
      kill.mockRestore();
    }
  });

  // The stop that takes no turn of the event loop also reads with `ps` whether a process still runs.
  const READS = name === "endAppNow" ? [["environment", "-E"], ["state", "stat="]] : [["environment", "-E"]];
  const FAILURES = [
    ["cannot be started", { message: "spawnSync /bin/ps EAGAIN", status: null, stderr: undefined }],
    ["ends with its own error", { message: "Command failed: /bin/ps", status: 1, stderr: "ps: malloc failed\n" }],
  ] as const;
  it.each(READS.flatMap(([what, word]) => FAILURES.map(([how, failure]) => [how, what, word, failure] as const)))("fails where a `ps` %s for a process's %s, and does not answer that the process ended", async (_how, _what, word, { message, ...given }) => {
    const daemon = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: join(userData, "run"), STAYS: "1" });
    const app = await endedApp();
    listing.ps = (args, answer) => {
      if (args.includes(word as string) && args.at(-1) === String(daemon.pid)) throw Object.assign(new Error(message), given);
      return answer();
    };
    await expect((async () => end(app, userData, { app: 0, daemon: 300 }))()).rejects.toThrow(message);
    expect(alive(daemon.pid as number)).toBe(true);
  });
});

describe("endNow", () => {
  it("ends processes at once, one that its parent has not read yet among them, and kills one that stays", async () => {
    // A shell that ignores the request to end and waits on its input. It says once it ignores it.
    const stays = spawn("sh", ["-c", 'trap "" TERM; echo stands; read line'], { stdio: ["pipe", "pipe", "ignore"] });
    await new Promise((resolve) => stays.stdout.once("data", resolve));
    const quits = spawn("sleep", ["60"], { stdio: "ignore" });
    // The event loop had no turn since that start, so the ended process is still listed: it is read as ended, and the call does not wait for its bound. A call that read it as running would wait the bound out and answer with it.
    expect(endNow([quits.pid!], 5_000)).toEqual([]);
    expect(endNow([stays.pid!], 300)).toEqual([stays.pid]);
    expect(endNow([stays.pid!], 2_000)).toEqual([]);
  });
});

describe("the hook that puts an app at rest", () => {
  afterEach(() => void vi.useRealTimers());

  it.each([4, 11])("ends inside its own limit over a page that takes each key just inside its bound, with %i things open, and names what still stands", async (left) => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    const after = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
    const open = Array.from({ length: left }, (_, at) => `the dialog ${String(at)}`);
    let presses = 0;
    // What stands in for the app: it takes a key 100 ms inside the bound it is given, and closes one thing 1.8 s later.
    const app = {
      pid: process.pid,
      evaluate: async () => [...open],
      key: async (_selector: string, _key: unknown, ms: number) => {
        presses += 1;
        await after(Math.max(0, ms - 100));
        void after(1_800).then(() => open.shift());
      },
    } as unknown as BuiltApp;
    const [hook, limit] = atRestAfterFailure(() => app);
    const began = Date.now();
    const ended = hook({ task: { result: { state: "fail" } } } as unknown as TestContext).then(
      () => ({ at: Date.now() - began, says: undefined }),
      (error: Error) => ({ at: Date.now() - began, says: error.message }),
    );
    await vi.advanceTimersByTimeAsync(2 * limit);
    const { at, says } = await ended;
    expect(at).toBeLessThan(limit);
    expect(says).toBe(`Escape did not close what the failed case left open: ${Array.from({ length: left - presses }, (_, nth) => `the dialog ${String(presses + nth)}`).join(", ")}`);
  });

  // A hook that is given the act its file starts from loads the page anew and presses no key.
  it.each([
    { given: "no act to start from", lets: false, says: "waiting for the daemon keeping no unsaved edit of the work item 7" },
    { given: "an act to start from", lets: false, says: "waiting for the daemon keeping no unsaved edit of the work item 7" },
    { given: "an act to start from", lets: true, says: "nothing" },
  ])("ends inside its own limit, given $given, over an unsaved edit whose steps each come just inside their bound, which the daemon lets go: $lets", async ({ given, lets, says: expected }) => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    const userData = mkdtempSync(join(tmpdir(), "owlery-rest-hook-"));
    try {
      const kept = join(userData, "run", UNSAVED_EDITS_FOLDER);
      mkdirSync(kept, { recursive: true });
      writeFileSync(join(kept, "7.json"), JSON.stringify({ path: "notes.txt" }));
      // What stands in for the app: nothing stands open, the work item's view and its Files tab stand in front, and each click and each wait takes the bound it is given but for 100 ms.
      const steps: string[] = [];
      const step = async (what: string, ms: number): Promise<void> => {
        steps.push(what);
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, ms - 100)));
      };
      const app = {
        pid: process.pid,
        userData,
        evaluate: async (expression: string) => (expression.startsWith("[...") ? [] : expression.startsWith("Number(") ? 0 : expression.startsWith("(()") ? "other.txt" : true),
        until: (_expression: string, what: string, ms: number) => step(what, ms),
        click: async (selector: string, _press: unknown, ms: number) => {
          await step(selector, ms);
          if (lets && selector === "#discard-edit-confirm") rmSync(join(kept, "7.json"));
        },
        reload: (_shown: string, _what: string, ms = STATE_MS) => step("the page loaded anew", ms),
      } as unknown as BuiltApp;
      const starts = given === "an act to start from";
      const [hook, limit] = atRestAfterFailure(() => app, starts ? () => step("the start", 6 * STATE_MS) : undefined);
      const began = Date.now();
      const ended = hook({ task: { result: { state: "fail" } } } as unknown as TestContext).then(
        () => ({ at: Date.now() - began, says: "nothing" }),
        (error: Error) => ({ at: Date.now() - began, says: error.message }),
      );
      await vi.advanceTimersByTimeAsync(2 * limit);
      const { at, says } = await ended;
      expect(at).toBeLessThan(limit);
      expect(says).toContain(expected);
      expect(steps).toContain("#discard-edit-confirm");
      expect([steps[0] === "the page loaded anew", steps.at(-1) === "the start"]).toEqual([starts, lets]);
    } finally {
      vi.useRealTimers();
      removeFolder(userData);
    }
  });
});
