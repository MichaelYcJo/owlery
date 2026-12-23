// layer: app
// One app on a user data folder, with the built app: a second start on the
// folder of a running one, a start on another folder, a start after a kill,
// a start while the running one quits, a start on a folder that gives no
// lock, a start where the running app's lock lost its link, the lock around
// a restart into an update that failed, and the two starts that reach another
// app and are then given the lock: beside a frozen app, and beside one that
// ends just then. Every app starts in the background on a folder
// of the case's own, so no case reaches the app a person has open. What the running app does with an open of a person's
// stands in `single-instance.test.ts`.
import { spawn } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { alive, BuiltApp, STOP_MS, untilGone } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { runApp } from "./run-app";
import { STATE_MS, until } from "./waits";

describe("the built app opened again", { timeout: STOP_MS + 4 * STATE_MS }, () => {
  const apps: BuiltApp[] = [];
  const pids: number[] = [];
  const cleanups: (() => void)[] = [];

  afterEach(async () => {
    for (const pid of pids.splice(0).filter(alive)) process.kill(pid, "SIGKILL");
    for (const app of apps.splice(0).reverse()) await app.stop();
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  }, 3 * STOP_MS);

  function ground(): { folder: string; env: Record<string, string> } {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-app-")));
    cleanups.push(() => removeFolder(folder));
    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    return { folder, env: { OWLERY_WORKTREES: repository.root, SHELL: RECEIVER } };
  }

  /** Starts the app whole, and has its main process keep what each second start hands it. */
  async function started(folder: string, env: Record<string, string>): Promise<BuiltApp> {
    const app = await BuiltApp.start(env, { inspectMain: true, userDataAt: folder });
    apps.push(app);
    await until(() => app.daemonPid(), "the daemon.json of the app's daemon");
    await app.evaluateMain("(globalThis.opens = [], electron.app.on('second-instance', (_event, _argv, _folder, open) => globalThis.opens.push(open)), true)");
    return app;
  }
  const opens = (app: BuiltApp): Promise<unknown[]> => app.evaluateMain("globalThis.opens");
  /** Starts the app on a folder that gives it no lock, and answers how it ended and what it wrote to its standard error. */
  async function refused(folder: string, env: Record<string, string>): Promise<{ pid: number; end: { code: number | null; signal: string | null }; said: string }> {
    const startEnv: NodeJS.ProcessEnv = { ...process.env, ...env, CLAUDE_CONFIG_DIR: join(folder, "claude"), OWLERY_BACKGROUND: "1" };
    delete startEnv.ELECTRON_RUN_AS_NODE;
    const start = spawn(process.execPath, [runApp(), `--user-data-dir=${folder}`], { cwd: runApp(), env: startEnv, stdio: ["ignore", "ignore", "pipe"] });
    const pid = start.pid as number;
    pids.push(pid);
    let said = "";
    start.stderr.on("data", (chunk: Buffer) => (said += chunk.toString("utf8")));
    let end: { code: number | null; signal: string | null } | undefined;
    start.once("close", (code, signal) => (end = { code, signal }));
    return { pid, end: await until(() => end, "the end of the start that was refused the lock"), said };
  }
  const listening = (folder: string): number => readFileSync(join(folder, "run", "daemon.log"), "utf8").split("\n").filter((line) => line.includes(" listening on ")).length;

  it("hands the open to the running app and exits, with no window and no daemon of its own, and reaches no app on another folder (B1, B3, B4)", async () => {
    const one = ground();
    const other = ground();
    const app = await started(one.folder, one.env);
    // A start on a folder of its own runs whole beside the first, and tells it nothing.
    const beside = await started(other.folder, other.env);
    expect(await opens(app)).toEqual([]);
    const daemon = app.daemonPid();
    const discovery = readFileSync(join(one.folder, "run", "daemon.json"), "utf8");

    const second = await refused(one.folder, one.env);
    expect(second.end).toEqual({ code: 0, signal: null });
    expect(second.said).toContain(`so process ${second.pid} opens no window of its own.`);

    expect(await until(async () => ((await opens(app)).length > 0 ? opens(app) : undefined), "the open the second start handed over")).toEqual([{ background: true }]);
    expect(await app.pages()).toHaveLength(1);
    expect(await app.evaluateMain("electron.BrowserWindow.getFocusedWindow()")).toBeNull();
    expect(app.daemonPid()).toBe(daemon);
    expect(readFileSync(join(one.folder, "run", "daemon.json"), "utf8")).toBe(discovery);
    expect(listening(one.folder)).toBe(1);
    expect(readFileSync(join(one.folder, "run", "daemon.log"), "utf8")).not.toContain("another daemon holds the run folder");
    expect(alive(app.pid)).toBe(true);
    expect(await opens(beside)).toEqual([]);
    expect(await beside.pages()).toHaveLength(1);
  });

  it("finds the running app where the lock's link was taken away from it, as a start at the same moment does, and leaves it running and hearing opens (B10)", async () => {
    const { folder, env } = ground();
    const app = await started(folder, env);
    unlinkSync(join(folder, "SingletonLock"));
    for (const heard of [1, 2]) {
      const { pid, end, said } = await refused(folder, env);
      expect(end).toEqual({ code: 0, signal: null });
      expect(said).toContain(`so process ${pid} opens no window of its own.`);
      expect(await until(async () => ((await opens(app)).length >= heard ? opens(app) : undefined), "the open the refused start handed over")).toEqual(Array(heard).fill({ background: true }));
    }
    expect(alive(app.pid)).toBe(true);
    expect(await app.pages()).toHaveLength(1);
  });

  it("starts whole on the folder of an app that was killed, and attaches to the daemon that lived on (B5)", async () => {
    const { folder, env } = ground();
    const killed = await started(folder, env);
    const daemon = killed.daemonPid();
    process.kill(killed.pid, "SIGKILL");
    expect(await untilGone([killed.pid], STATE_MS)).toEqual([]);
    const next = await started(folder, env);
    expect(await next.pages()).toHaveLength(1);
    expect(next.daemonPid()).toBe(daemon);
    expect(listening(folder)).toBe(1);
  });

  it("starts whole beside an app that has begun to quit and has not ended (B7)", async () => {
    const { folder, env } = ground();
    const quitting = await started(folder, env);
    // The quit is held at its last step, after the app's own `before-quit` and the close of its window, so the process stands while the next one starts.
    await quitting.evaluateMain("(electron.app.on('will-quit', (event) => { globalThis.held = true; event.preventDefault(); }), setTimeout(() => electron.app.quit(), 0), true)");
    await until(async () => ((await quitting.evaluateMain<boolean>("globalThis.held === true")) ? true : undefined), "the quit held at its last step");
    const next = await started(folder, env);
    expect(alive(quitting.pid)).toBe(true);
    expect(await opens(quitting)).toEqual([]);
    expect(await next.pages()).toHaveLength(1);
    expect(next.daemonPid()).toBe(quitting.daemonPid());
    process.kill(quitting.pid, "SIGKILL");
  });

  /** Starts an app beside the one that has the folder's lock, and answers its process, its window's count once it has one, and its end where it ended first. */
  function beside(folder: string, env: Record<string, string>): { pid: number; ended: () => boolean; pages: () => Promise<number> } {
    const startEnv: NodeJS.ProcessEnv = { ...process.env, ...env, CLAUDE_CONFIG_DIR: join(folder, "claude"), OWLERY_BACKGROUND: "1" };
    delete startEnv.ELECTRON_RUN_AS_NODE;
    // The first app wrote its own port there.
    unlinkSync(join(folder, "DevToolsActivePort"));
    const start = spawn(process.execPath, [runApp(), "--remote-debugging-port=0", `--user-data-dir=${folder}`], { cwd: runApp(), env: startEnv, stdio: "ignore" });
    const pid = start.pid as number;
    pids.push(pid);
    let ended = false;
    start.once("exit", () => (ended = true));
    const open = async (): Promise<number | undefined> => {
      if (ended) throw new Error("the start beside the first app ended with no window");
      try {
        const port = readFileSync(join(folder, "DevToolsActivePort"), "utf8").split("\n")[0];
        const targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as { type: string }[];
        return targets.filter(({ type }) => type === "page").length || undefined;
      } catch {
        return undefined;
      }
    };
    return { pid, ended: () => ended, pages: () => until(open, "the window of the start beside the first app") };
  }
  const holder = (folder: string): number => Number(/-(\d+)$/.exec(readlinkSync(join(folder, "SingletonLock")))?.[1]);

  it("opens its window where a frozen app has the lock and ends while the start waits, and attaches to the daemon that lived on (B8)", async () => {
    const { folder, env } = ground();
    const frozen = await started(folder, env);
    const daemon = frozen.daemonPid();
    process.kill(frozen.pid, "SIGSTOP");
    const waits = beside(folder, env);
    // Electron ends a frozen app after 35 s here. The case ends it sooner, as a person can, once the start waits.
    await new Promise((resolve) => setTimeout(resolve, 4000));
    expect(waits.ended()).toBe(false);
    expect(holder(folder)).toBe(frozen.pid);
    process.kill(frozen.pid, "SIGKILL");
    expect(await waits.pages()).toBe(1);
    expect(holder(folder)).toBe(waits.pid);
    expect(frozen.daemonPid()).toBe(daemon);
    expect(listening(folder)).toBe(1);
  });

  it("opens its window where the running app ends just as the start reaches it (B7)", async () => {
    const { folder, env } = ground();
    const leaving = await started(folder, env);
    const daemon = leaving.daemonPid();
    // The app ends as it hears the open, before Electron answers it, so the start has reached it and is given the lock then, every time.
    await leaving.evaluateMain("(electron.app.on('second-instance', () => process.kill(process.pid, 'SIGKILL')), true)");
    // With a session of its inspector open the app stands still at its own kill, as a frozen one does.
    leaving.leaveMain();
    const next = beside(folder, env);
    expect(await next.pages()).toBe(1);
    expect(alive(leaving.pid)).toBe(false);
    expect(holder(folder)).toBe(next.pid);
    expect(leaving.daemonPid()).toBe(daemon);
    expect(listening(folder)).toBe(1);
  });

  it("ends on a folder it cannot write into, with no daemon, and says that no running app has the lock (B10)", async () => {
    const { folder, env } = ground();
    // A run folder an earlier start made still takes files, so a refused app that went on would leave its daemon's there.
    mkdirSync(join(folder, "run"));
    chmodSync(folder, 0o500);
    try {
      const { end, said } = await refused(folder, env);
      expect(end).toEqual({ code: 0, signal: null });
      // In the background the words of the dialog stand on the standard error alone.
      expect(said).toContain(`Owlery could not take its lock on the folder ${folder}, and found no running Owlery of yours that has it.`);
      expect(readdirSync(join(folder, "run"))).toEqual([]);
    } finally {
      chmodSync(folder, 0o700);
    }
  });

  it("lets the lock go as Electron's updater says that the restart into an update begins, and has it again once the restart answers that the app goes on (B7, B11)", async () => {
    const { folder, env } = ground();
    const app = await started(folder, env);
    const holds = (): Promise<boolean> => app.evaluateMain<boolean>("electron.app.hasSingleInstanceLock()");
    expect(await holds()).toBe(true);
    // No update is under way, so the updater's word is said here in its place, and nothing quits.
    await app.evaluateMain("electron.autoUpdater.emit('before-quit-for-update')");
    expect(await holds()).toBe(false);
    expect(await app.evaluate("window.owlery.restartUpdate()")).toBeNull();
    expect(await holds()).toBe(true);
  });
});
