// layer: app
// One app on a user data folder, with the built app: a second start on the
// folder of a running one, a start on another folder, a start after a kill,
// and a start while the running one quits. Every app starts in the
// background on a folder of the case's own, so no case reaches the app a
// person has open. What the running app does with an open of a person's
// stands in `single-instance.test.ts`.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { refusedSays } from "../src/main/single-instance";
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

    const env: NodeJS.ProcessEnv = { ...process.env, ...one.env, CLAUDE_CONFIG_DIR: join(one.folder, "claude"), OWLERY_BACKGROUND: "1" };
    delete env.ELECTRON_RUN_AS_NODE;
    const second = spawn(process.execPath, [runApp(), `--user-data-dir=${one.folder}`], { cwd: runApp(), env, stdio: ["ignore", "ignore", "pipe"] });
    pids.push(second.pid as number);
    let said = "";
    second.stderr.on("data", (chunk: Buffer) => (said += chunk.toString("utf8")));
    let end: { code: number | null; signal: string | null } | undefined;
    second.once("close", (code, signal) => (end = { code, signal }));
    expect(await until(() => end, "the end of the second start")).toEqual({ code: 0, signal: null });
    expect(said).toContain(`${refusedSays(one.folder, second.pid as number)}\n`);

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
});
