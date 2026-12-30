// layer: app
// One daemon on a run folder, with the built daemon (`src/daemon/main.ts`):
// two starts of the app's `ensureDaemon` at once, a start on a folder another
// daemon holds and what it leaves there, a start whose lock the system
// refuses, a daemon that stands still past the app's first wait, and a daemon
// killed under the built app while a pane's process lives on, and the scratch
// folders a killed daemon left. Each daemon is started on a run folder of the case's own,
// and SHELL is a stand-in, so nothing of the person's starts where a daemon
// looks for a shell. The hold itself stands in `run-folder-hold.test.ts`, and
// the app's waits with stand-in daemons in `daemon-client.test.ts`.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { type Discovery, readDiscovery } from "../src/daemon/discovery";
import { HELD_EXIT, HOLD_FILE } from "../src/daemon/run-folder-hold";
import { answers, DaemonEnded, ensureDaemon } from "../src/main/daemon-client";
import { alive, BuiltApp, START_STOP_MS, untilGone } from "./built-app";
import { openReceiverPane, RECEIVER } from "./korean-pane";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { runAppDist } from "./run-app";
import { CASE_MS, pause, STATE_MS, until } from "./waits";

const daemonScript = (): string => join(runAppDist(), "daemon.js");
/** The lines of the run folder's log that hold the words. */
const logLines = (runDir: string, words: string): string[] => readFileSync(join(runDir, "daemon.log"), "utf8").split("\n").filter((line) => line.includes(words));

describe("two starts of the built daemon on one run folder", () => {
  const folders: string[] = [];
  const pids: number[] = [];
  const shell = process.env.SHELL;

  // `ensureDaemon` hands its daemon this process's environment.
  beforeAll(() => {
    process.env.SHELL = RECEIVER;
  });
  afterAll(() => {
    if (shell === undefined) delete process.env.SHELL;
    else process.env.SHELL = shell;
  });
  afterEach(async () => {
    const started = pids.splice(0).filter(alive);
    for (const pid of started) {
      process.kill(pid, "SIGCONT");
      process.kill(pid, "SIGTERM");
    }
    // A bound shorter than `STATE_MS` whose running out is a result: what is left after 10 s is killed.
    for (const pid of await untilGone(started, 10_000)) process.kill(pid, "SIGKILL");
    await untilGone(started, STATE_MS);
    for (const folder of folders.splice(0)) removeFolder(folder);
  });

  function runFolder(): string {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-held-")));
    folders.push(folder);
    return folder;
  }

  /** Starts the built daemon as the app does, and notes it for the case's end. */
  async function ensured(runDir: string): Promise<Discovery> {
    const found = await ensureDaemon(runDir, daemonScript());
    pids.push(found.pid);
    return found;
  }

  it.each([0, 50, 100, 150])("gives two calls of ensureDaemon %i ms apart the same daemon, and one daemon alone listens (A1)", async (gap) => {
    const runDir = runFolder();
    const first = ensured(runDir);
    // A wait that measures time on purpose: the gap between the two starts is the case's fact.
    await pause(gap, "the gap between the two starts");
    const [one, two] = await Promise.all([first, ensured(runDir)]);
    expect(two).toEqual(one);
    expect(readDiscovery(runDir)).toEqual(one);
    expect(await answers(one)).toBe(true);
    expect(await until(() => logLines(runDir, " listening on ")[0], "the daemon's `listening on` line")).toContain(`owlery daemon ${one.pid} `);
    expect(logLines(runDir, " listening on ")).toHaveLength(1);
  });

  /** Each path under the folder but the log, with its inode, mode, time of the last write and bytes: a write in place of the same bytes moves the time alone. */
  function filesOf(runDir: string): Record<string, string> {
    const names = readdirSync(runDir, { recursive: true, encoding: "utf8" }).filter((name) => name !== "daemon.log").sort();
    return Object.fromEntries(
      names.map((name) => {
        const path = join(runDir, name);
        const stat = lstatSync(path);
        return [name, `${stat.ino} ${stat.mode} ${stat.mtimeMs} ${stat.isFile() ? readFileSync(path, "utf8") : ""}`];
      }),
    );
  }

  it("exits 75 on a folder a daemon holds, with one line that names that daemon, and leaves every file of the folder as it stood (A2)", async () => {
    const runDir = runFolder();
    const holder = await ensured(runDir);
    const before = filesOf(runDir);
    expect(Object.keys(before)).toEqual(expect.arrayContaining(["daemon.json", "daemon.lock", "hooks.sock", "turns.sock", "claude-hooks.json"]));
    const second = spawn(process.execPath, [daemonScript()], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir }, stdio: ["ignore", "pipe", "pipe"] });
    pids.push(second.pid as number);
    let said = "";
    second.stdout.on("data", (chunk: Buffer) => (said += chunk.toString("utf8")));
    second.stderr.on("data", (chunk: Buffer) => (said += chunk.toString("utf8")));
    const end = await new Promise((resolve) => second.once("close", (code, signal) => resolve({ code, signal })));
    expect(end).toEqual({ code: HELD_EXIT, signal: null });
    expect(HELD_EXIT).toBe(75);
    expect(said).toBe(`another daemon holds the run folder ${runDir}: process ${holder.pid}, so this one, process ${second.pid}, did not start\n`);
    expect(filesOf(runDir)).toEqual(before);
    expect(await answers(holder)).toBe(true);
  });

  it("fails the start at once where the system takes no lock on the folder's file, with a line that gives its reason and what the person checks, and writes nothing else there (A4)", async () => {
    const runDir = runFolder();
    // The named pipe stands in for a disk that takes no file lock, which no case mounts.
    execFileSync("mkfifo", [join(runDir, HOLD_FILE)]);
    const failed = await ensureDaemon(runDir, daemonScript()).then(
      () => undefined,
      (error: unknown) => error,
    );
    expect(failed).toBeInstanceOf(DaemonEnded);
    expect((failed as Error).message).toBe(`the daemon did not start: Owlery's background process could not lock its folder: ENOTSUP: operation not supported on socket, open '${join(runDir, HOLD_FILE)}'. The folder has to stand on a disk that takes file locks, as the Mac's own does, and daemon.lock in it has to be a file you can write (exit code 1); see ${join(runDir, "daemon.log")}`);
    expect(readdirSync(runDir).sort()).toEqual([HOLD_FILE, "daemon.log"]);
  });

  it("gives the daemon that stood still past the first ask once it goes on, and none beside it (A5)", async () => {
    const runDir = runFolder();
    const first = await ensured(runDir);
    process.kill(first.pid, "SIGSTOP");
    const again = ensured(runDir);
    // The app started a second daemon and that one was refused, while the first stood still.
    await until(() => logLines(runDir, "another daemon holds the run folder")[0], "the refused daemon's line");
    process.kill(first.pid, "SIGCONT");
    expect(await again).toEqual(first);
    expect(alive(first.pid)).toBe(true);
    expect(logLines(runDir, " listening on ")).toHaveLength(1);
  });

  it("removes at its start each scratch folder a killed daemon left, and keeps the one a living process names (L1 and L2 of #1258)", async () => {
    const runDir = runFolder();
    const killed = await ensured(runDir);
    // Each name ends with characters of the run, since a shell of the machine whose command line holds this file's text would name a fixed one.
    mkdirSync(join(runDir, "scratch"));
    const [free, held] = [mkdtempSync(join(runDir, "scratch", "1-")), mkdtempSync(join(runDir, "scratch", "2-"))];
    for (const folder of [free, held]) mkdirSync(join(folder, "clone"));
    const outlived = spawn("/bin/sh", ["-c", "read held", held], { stdio: ["pipe", "ignore", "ignore"] });
    pids.push(outlived.pid as number);
    process.kill(killed.pid, "SIGKILL");
    expect(await untilGone([killed.pid], STATE_MS)).toEqual([]);
    const next = await ensured(runDir);
    expect(next.pid).not.toBe(killed.pid);
    const says = `the scratch folder ${free}, which no session has any more, was removed`;
    await until(() => logLines(runDir, says)[0], "the line of the removed folder");
    expect([existsSync(free), existsSync(held)]).toEqual([false, true]);
    expect(logLines(runDir, "the scratch folder")).toHaveLength(1);
  });
});

// The case starts an app of its own.
describe("a killed daemon of the built app", { timeout: CASE_MS + START_STOP_MS }, () => {
  let app: BuiltApp | undefined;
  let repository: ReturnType<typeof temporaryRepository> | undefined;
  let pane: number | undefined;

  afterAll(async () => {
    if (pane !== undefined && alive(pane)) process.kill(pane, "SIGKILL");
    await app?.stop();
    repository?.remove();
  }, 60_000);

  it("leaves the folder to the daemon the window's next load starts, while the killed one's pane process lives on (A3)", async () => {
    repository = temporaryRepository();
    const received = join(repository.base, "received");
    app = await BuiltApp.start({ SHELL: join(__dirname, "fixtures", "hangup-shell.sh"), OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: received });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await openReceiverPane(app, repository.repo, received);
    pane = Number(readFileSync(`${received}.pid`, "utf8"));
    const runDir = join(app.userData, "run");
    const killed = app.daemonPid() as number;
    process.kill(killed, "SIGKILL");
    const next = await until(() => {
      const pid = app?.daemonPid();
      return pid === killed ? undefined : pid;
    }, "the daemon.json of the daemon the window's next load started");
    expect(alive(next)).toBe(true);
    expect(alive(pane)).toBe(true);
    expect(readFileSync(join(runDir, "daemon.lock"), "utf8")).toBe(`${next}\n`);
    // The first start took the folder: no daemon was refused.
    expect(logLines(runDir, "another daemon holds the run folder")).toEqual([]);
  });
});
