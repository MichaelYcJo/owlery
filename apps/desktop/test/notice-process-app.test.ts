// layer: app
// The app's own program as it shows notices for the daemon, and the click on
// one, in the built app (#1266, P2, P6 and C1 to C4). Everything starts in the
// background, so macOS is handed nothing and is asked for no permission: the
// process answers that it kept each notice, and a click is what Electron would
// hand the main process, said to it here. What macOS shows, and its own click,
// are the owner's run on the signed app.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readlinkSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { noticeId, notifierOf } from "../src/daemon/notifier";
import { notifierText } from "../src/main/notice-process";
import { alive, atRestAfterFailure, BuiltApp, formPlanOf, STOP_MS } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { temporaryRepository } from "./repositories";
import { runApp, runAppDist } from "./run-app";
import { until } from "./waits";

describe("the app's own program that shows notices, beside the app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let runDir: string;
  const pids: number[] = [];

  const title = (): Promise<string | null> => app.evaluate(`document.getElementById("work-item-view").hidden ? null : document.getElementById("view-title").textContent`);
  const inFront = (name: string): string => `!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(name)}`;

  async function create(name: string): Promise<void> {
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.type("#work-item-repo", made.repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", name);
    await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
    await app.until(formPlanOf(name), `the plan of the folder for ${name}`);
    await app.click("#work-item-create");
    await app.until(inFront(name), `the view of ${name}`);
  }

  beforeAll(async () => {
    made = temporaryRepository();
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: made.root }, { inspectMain: true });
    runDir = join(app.userData, "run");
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await create("Alpha");
    await create("Beta");
  }, 120_000);

  afterAll(async () => {
    for (const pid of pids.filter(alive)) process.kill(pid, "SIGKILL");
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  /** Says to the main process what Electron says at the start a click made, and in the running app at a click. */
  const click = (opens: string, folder = runDir): string => `electron.app.emit("ready", {}, ${JSON.stringify({ identifier: noticeId(folder, opens) })})`;

  it("opens the work item a click names: in the window that stands, and once the page has the daemon's lists where the click came first (C1, C2)", async () => {
    await app.evaluateMain(click("work-item/1"));
    await app.until(inFront("Alpha"), "the view of Alpha, whose notification was clicked");
    // The page that loads now asks for the lists anew, and opens on another screen without a click.
    await app.evaluateMain(`(electron.BrowserWindow.getAllWindows()[0].webContents.once("did-start-loading", () => ${click("work-item/2")}), true)`);
    await app.reload(inFront("Beta"), "the view of Beta, whose notification was clicked as the page loaded");
  }, 120_000);

  it("leaves the screen in front where the click names another run folder or a work item that is gone (C3, C4)", async () => {
    await app.evaluate(`(window.__clicked = 0, window.owlery.onNoticeClicked(() => (window.__clicked += 1)), true)`);
    const before = await title();
    for (const [at, said] of [click("work-item/1", "/another/run"), click("work-item/99")].entries()) {
      await app.evaluateMain(said);
      await app.until(`window.__clicked === ${String(at + 1)}`, "the word of the click");
      // The page asked for the click as the word came, so an answer to a later ask comes once it has its own.
      expect(await app.evaluate(`window.owlery.clickedNotice()`)).toBeNull();
      expect(await title()).toBe(before);
    }
  }, 60_000);

  it("runs beside the app with no window, no place in the Dock, no lock, no daemon and no file among the app's own, and keeps each notice in the background (P2, P6)", async () => {
    await app.evaluateMain("(globalThis.opens = 0, electron.app.on('second-instance', () => (globalThis.opens += 1)), true)");
    const daemon = app.daemonPid();
    const lock = readlinkSync(join(app.userData, "SingletonLock"));
    const own = notifierOf(notifierText({ given: undefined, background: false, platform: "darwin", program: process.execPath, appDir: runApp(), scripts: runAppDist(), runDir }))!;
    expect(existsSync(own.needs)).toBe(true);
    const [program, ...words] = own.command;
    const env: NodeJS.ProcessEnv = { ...process.env, OWLERY_BACKGROUND: "1" };
    delete env.ELECTRON_RUN_AS_NODE;
    const folder = join(runDir, "notices");
    const noted = join(folder, "DevToolsActivePort");
    const ids = [noticeId(runDir, "work-item/1"), noticeId(runDir, "window")];
    const kept = ids.map((id) => `kept ${id}\n`).join("");
    /** Starts the process, reads it, hands it the notices, and gives what was read once it ended. The process ends itself 12 s after its start, so one that ended before it was handed them answers for none, and its reads give nothing. */
    const reads = async () => {
      rmSync(noted, { force: true });
      const shows = spawn(program, [...words, "--remote-debugging-port=0"], { env, detached: true, stdio: ["pipe", "pipe", "ignore"] });
      pids.push(shows.pid as number);
      let said = "";
      shows.stdout.setEncoding("utf8").on("data", (text: string) => (said += text));
      shows.stdin.on("error", () => undefined);
      let end: unknown;
      shows.once("close", (code, signal) => (end = { code, signal }));
      const port = await until(() => (end !== undefined ? "" : existsSync(noted) ? readFileSync(noted, "utf8").split("\n")[0] || undefined : undefined), "the debugging port of the process that shows notices");
      // A wait that measures time on purpose: a start that went on as the app would make its window, its lock and its daemon in it, and nothing says that it will not.
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(async (answer) => ((await answer.json()) as { type: string }[]).filter(({ type }) => type === "page"), () => undefined);
      const type = spawnSync("/usr/bin/lsappinfo", ["info", "-only", "ApplicationType", String(shows.pid)], { encoding: "utf8" }).stdout;
      const files = ["SingletonLock", "run"].filter((name) => existsSync(join(folder, name)));
      shows.stdin.end(JSON.stringify({ notices: ids.map((id) => ({ id, title: "Alpha", body: "Needs you" })) }));
      await until(() => end, "the end of the process that shows notices");
      return said === "" ? undefined : { pages, type, files, end, said };
    };
    // On a slow machine a process may end before its reads are done, and another is started then.
    // What macOS holds the process as: `UIElement` has no place in the Dock and takes no focus by itself, where a start that sets nothing is `Foreground`. The app leaves that to the process itself, whether or not it started in the background.
    expect(await until(reads, "a process that answered once it was read")).toEqual({ pages: [], type: '"ApplicationType"="UIElement"\n', files: [], end: { code: null, signal: "SIGKILL" }, said: kept });
    expect(readlinkSync(join(app.userData, "SingletonLock"))).toBe(lock);
    expect(await app.evaluateMain("globalThis.opens")).toBe(0);
    expect(app.daemonPid()).toBe(daemon);
    expect(await app.pages()).toHaveLength(1);
  }, 120_000);

  it("is named to no daemon by an app started in the background, which asks macOS for no permission at a load of its page (P6)", async () => {
    // The environment the daemon was started with, which taking a variable out later does not change.
    const started = execFileSync("/bin/ps", ["-E", "-ww", "-o", "command=", "-p", String(app.daemonPid())], { encoding: "utf8" });
    expect(started).toContain(`OWLERY_RUN_DIR=${runDir}`);
    expect(started).not.toContain("OWLERY_NOTIFIER=");
    await app.evaluateMain("(globalThis.asked = 0, electron.Notification.getHistory = async () => ((globalThis.asked += 1), []), true)");
    await app.reload(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    expect(await app.evaluateMain("globalThis.asked")).toBe(0);
  }, 60_000);
});
