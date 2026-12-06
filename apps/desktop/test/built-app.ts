// Builds the app from the tree, starts it with the binary the suite runs in,
// and speaks to its window through Electron's debugging port. A case that
// reads the window as a person sees it starts here, and so does one that
// reads what the main process holds, through that process's inspector.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "vitest";
import { slugFor } from "../src/daemon/worktrees";
import { WINDOW_SIZE } from "../src/main/window-size";
import { ownPath } from "./own-repository";
import { slowingOf, slowPage } from "./slowed-page";

const APP_DIR = join(__dirname, "..");

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * How long the app's main process, and each of its helpers, is given to end
 * once it is asked to, by the harness's stop or by the app's own quit,
 * before a case reads it as left. On 2026-11-29, with three built apps
 * started at once on a machine at loads of 46 to 85, the main process of an
 * app started in the background stayed runnable and got 30 ms of CPU or less
 * in the 10 s it was given before, while its daemon ended within 0.6 s; the
 * main processes that got CPU ended in 1.5 and 2.3 s (issue #444).
 */
export const APP_END_MS = 30_000;

/** How long `stop` waits for what it killed to be gone. */
const KILLED_MS = 5_000;

/** The longest `stop` takes, and a margin: what a hook or a case that awaits it gives itself. Vitest gives a hook 10 s unless it names another time. */
export const STOP_MS = APP_END_MS + KILLED_MS + 10_000;

/** An expression for `evaluate` that settles two frames after it starts. An observer's callback, a `ResizeObserver`'s among them, runs at the frame after the layout that changed what it observes, after that frame's `requestAnimationFrame` callbacks: a case that awaits this before it acts, as a person would, acts after the window's own answer to a change it made or saw, and a case that awaits it after a drawing reads what that answer left. */
export const FRAMES_PAST = `new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))`;

/**
 * The machine every start of the app reads in place of the one the suite runs
 * on, as `OWLERY_MACHINE` holds it: the owner's Mac as the framer's probe read
 * it on 2026-11-25, 36 GB of memory, 12 cores of which 6 are performance
 * cores, and 25.1 GB free of 494.4 GB. So a case reads the same proposals on
 * the owner's Mac and on the hosted runner.
 */
const SUITE_MACHINE = { memoryBytes: 38_654_705_664, cores: 12, performanceCores: 6, freeBytes: 25_088_950_272, totalBytes: 494_384_795_648 };

/** The guard of the `pty` layer (scripts/layers.mjs): it throws unless the running file is of the layer `app`, whose project sets `OWLERY_TEST_LAYER`. */
function appLayerOnly(what: string): void {
  const layer = process.env.OWLERY_TEST_LAYER;
  if (layer !== "app") throw new Error(`A case of a \`${layer}\` file started the built app with ${what}. A file whose cases start the built app opens with \`// layer: app\`.`);
}

/**
 * Builds the app from the tree as it stands into `folder`, as `node build.mjs <folder>` does. The `app` project's global setup
 * (`test/app-build.ts`) builds `dist/` with it once a run, before the first built-app file, and a case whose fact is the build
 * builds into a folder of its own with it, since every app the run starts loads `dist/`.
 */
export function buildInto(folder: string): void {
  // The suite's binary is Electron, which runs the build script as Node while the variable is set.
  execFileSync(process.execPath, [ownPath("apps/desktop/build.mjs", __filename), folder], { cwd: APP_DIR, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "pipe" });
}

/** Builds `dist/` from the tree as it stands, as the launch measurement times a build. */
export function buildApp(): void {
  appLayerOnly("buildApp");
  buildInto(join(APP_DIR, "dist"));
}

/** A port the system gave as free at this moment, so two worktrees that run the suite at once do not meet on one. Nothing listens on it once it is given. */
export function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => (address && typeof address === "object" ? resolve(address.port) : reject(new Error("the system gave no port"))));
    });
  });
}

/** True while a process with this id exists. */
export function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    // Another user's process answers EPERM, and is there.
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** Waits until none of the processes is left, `ms` at most, and returns the ones still there. */
export async function untilGone(pids: readonly number[], ms: number): Promise<number[]> {
  const deadline = Date.now() + ms;
  while (pids.some(alive) && Date.now() < deadline) await sleep(50);
  return pids.filter(alive);
}

/** The ids of the processes whose parent is the process, as `pgrep -P` lists them at this call: none where it has no child or has ended. */
function childrenOf(pid: number): number[] {
  try {
    return execFileSync("pgrep", ["-P", String(pid)], { encoding: "utf8" }).split("\n").filter((line) => line.trim() !== "").map(Number);
  } catch {
    // `pgrep` exits 1 where no process has the parent.
    return [];
  }
}

/**
 * Asks the main process and the others to end, and waits `ms` at most for
 * them and for the main process's helpers, its children as they stood before
 * the signal, which end with it and are not asked. It kills each one still
 * there then, waits for those to be gone, and answers with them, the main
 * process and the others first. A helper still running once its main process
 * has ended has another parent, so the helpers are read before the signal.
 */
export async function endWithHelpers(main: number, others: readonly number[], ms: number): Promise<number[]> {
  const helpers = childrenOf(main);
  const asked = [main, ...others];
  for (const pid of asked) if (alive(pid)) process.kill(pid, "SIGTERM");
  // The daemon is a child of the main process while both run, so it is named once.
  const left = await untilGone([...new Set([...asked, ...helpers])], ms);
  for (const pid of left) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // It ended after the wait read it.
    }
  }
  await untilGone(left, KILLED_MS);
  return left;
}

/** True while the process runs. One that ended and that its parent has not read yet is listed by the system and does not run. */
function running(pid: number): boolean {
  try {
    return !execFileSync("ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).trim().startsWith("Z");
  } catch {
    // `ps` exits 1 where no process has the id.
    return false;
  }
}

/**
 * Asks the processes to end and waits `ms` at most, without giving the event
 * loop a turn, so a handler of a signal can call it before the process exits.
 * It kills the ones still running then, and answers with them.
 */
export function endNow(pids: readonly number[], ms: number): number[] {
  const signal = (pid: number, name: NodeJS.Signals): void => {
    try {
      process.kill(pid, name);
    } catch {
      // It ended before the signal.
    }
  };
  for (const pid of pids) signal(pid, "SIGTERM");
  const deadline = Date.now() + ms;
  const pause = new Int32Array(new SharedArrayBuffer(4));
  while (pids.some(running) && Date.now() < deadline) Atomics.wait(pause, 0, 0, 50);
  const left = pids.filter(running);
  for (const pid of left) signal(pid, "SIGKILL");
  return left;
}

interface Pending {
  /** The call, as `PortError` names it: its method, and for an evaluate the start of its expression. */
  call: string;
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
}

/** What a debugging port answers a call still out with where the page starts a navigation. */
const NAVIGATED = "Inspected target navigated or closed";

/** How much of an evaluate's expression an error that names the call quotes. */
const CALL_QUOTE = 80;

/** The call as an error names it. */
function describeCall(method: string, params: Record<string, unknown>): string {
  const expression = typeof params.expression === "string" ? params.expression.replace(/\s+/g, " ").trim() : undefined;
  if (expression === undefined) return method;
  return `${method} of ${JSON.stringify(expression.length > CALL_QUOTE ? `${expression.slice(0, CALL_QUOTE)}...` : expression)}`;
}

/** An error the port answered a call with. It names the call, so a failed run's log says which call met it. */
class PortError extends Error {
  constructor(
    call: string,
    readonly answer: unknown,
  ) {
    super(`${call}: ${JSON.stringify(answer)}`);
  }

  /** Whether the page started a navigation while the call was out. */
  get navigated(): boolean {
    return (this.answer as { message?: unknown } | null)?.message === NAVIGATED;
  }
}

/** One session of a debugging port: of the window's page, or of the main process's inspector. */
class DebugSession {
  private nextId = 1;
  private readonly pending = new Map<number, Pending>();

  private constructor(private readonly socket: WebSocket) {
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as { id?: number; result?: unknown; error?: unknown };
      const waiting = message.id === undefined ? undefined : this.pending.get(message.id);
      if (!waiting || message.id === undefined) return;
      this.pending.delete(message.id);
      if (message.error) waiting.reject(new PortError(waiting.call, message.error));
      else waiting.resolve(message.result);
    });
  }

  /** Opens the session at the address a debugging port listed. */
  static async open(address: string): Promise<DebugSession> {
    const socket = new WebSocket(address);
    await new Promise<void>((resolve, reject) => {
      socket.addEventListener("open", () => resolve(), { once: true });
      socket.addEventListener("error", () => reject(new Error("the debugging port refused the session")), { once: true });
    });
    return new DebugSession(socket);
  }

  /** One call, answered with its result. */
  call<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { call: describeCall(method, params), resolve: resolve as (result: unknown) => void, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  /** The value of an expression. A promise is awaited. */
  async evaluate<T>(expression: string): Promise<T> {
    const answer = await this.call<{ result: { value: T }; exceptionDetails?: unknown }>("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (answer.exceptionDetails) throw new Error(`${expression}: ${JSON.stringify(answer.exceptionDetails)}`);
    return answer.result.value;
  }

  close(): void {
    this.socket.close();
  }
}

/** What a debugging port lists: a page, or the main process. */
interface Target {
  type: string;
  url: string;
  webSocketDebuggerUrl: string;
}

/** The built app, running with a user data folder of its own, and a session of its window's debugging port. */
export class BuiltApp {
  private stopped: Promise<number[]> | undefined;
  private focused = false;
  /** The mark the page's current document carries, which the start sets and each `reload` sets again. A document that loaded under the case in any other way carries none. */
  private document = "";
  private documents = 0;

  private constructor(
    private readonly child: ChildProcess,
    private readonly page: DebugSession,
    /** The session of the main process's inspector, where the start opened it. */
    private readonly main: DebugSession | undefined,
    /** The window's debugging port. */
    private readonly port: number,
    /** The folder `--user-data-dir` names. The daemon's run folder is `run` under it. */
    readonly userData: string,
  ) {}

  /**
   * Starts the app built in `dist/` and waits for its window's page. `env`
   * is added to the suite's own environment. The user data folder is a new
   * one under the system's temporary folder, so nothing is read from or
   * written to the person's own. The app is given a Claude Code config
   * folder of its own, `claude` under it, which does not stand, unless `env`
   * names another in `CLAUDE_CONFIG_DIR`. Under System default the daemon
   * reads the folder the stand-in for the login shell answers the lookup
   * with on its third line, which a case's stand-in prints from its own
   * environment, and so this one; it reads this one too where the lookup has
   * given no answer. A case that starts the app with the person's real login
   * shell reads the folder that shell names. The daemon reads `SUITE_MACHINE`
   * as the machine, through `OWLERY_MACHINE`, unless `env` names another. The app starts in the background, with
   * `OWLERY_BACKGROUND` set to `1`, so its window takes neither the system's
   * focus nor the person's keyboard, lets the person's pointer through and
   * draws nothing on the screen: the cases' pointer is the debugging port's
   * alone, and the page draws its frames for the cases. A caller that opens the app for a person
   * to type in passes `keepBackground`, and the variable stays as the
   * caller's own environment has it. A caller that reads what the main
   * process holds, such as the menu Electron built, passes `inspectMain`,
   * and the app starts with the main process's inspector open on a port of
   * its own, for `evaluateMain`. An app started in the background has its
   * window at the size the app makes it at (src/main/window-size.ts) on any
   * screen, and the start fails where its page has another size: the cases
   * read the screens as they are drawn at that size. A caller whose daemon
   * is to start on state no message of the protocol puts there, such as a
   * decision made without asking, passes `writeRun`: it is called with the
   * daemon's run folder, made new and empty and readable by the user alone,
   * before the app starts, and the daemon reads at its start what the
   * function wrote there. Where `OWLERY_TEST_SLOW` holds `1` in the suite's
   * environment, the start slows the window's page before it returns
   * (`slowed-page.ts`).
   */
  static async start(env: Record<string, string>, { keepBackground = false, inspectMain = false, writeRun }: { keepBackground?: boolean; inspectMain?: boolean; writeRun?: (runDir: string) => void } = {}): Promise<BuiltApp> {
    appLayerOnly("BuiltApp.start");
    const userData = realpathSync(mkdtempSync(join(tmpdir(), "owlery-app-")));
    if (writeRun) {
      const runDir = join(userData, "run");
      mkdirSync(runDir, { mode: 0o700 });
      try {
        writeRun(runDir);
      } catch (error) {
        rmSync(userData, { recursive: true, force: true });
        throw error;
      }
    }
    const port = await freePort();
    const mainPort = inspectMain ? await freePort() : undefined;
    // The Claude Code config folder of the app's own, which holds nothing unless the caller names another. The stand-in for the login shell prints it as the folder the shell names, so no case reads the person's settings.
    // The daemon reads `SUITE_MACHINE` in place of the machine, unless the caller names another.
    const appEnv: NodeJS.ProcessEnv = { ...process.env, CLAUDE_CONFIG_DIR: join(userData, "claude"), OWLERY_MACHINE: JSON.stringify(SUITE_MACHINE), ...env };
    // Without the variable the suite's binary starts as the app.
    delete appEnv.ELECTRON_RUN_AS_NODE;
    if (!keepBackground) appEnv.OWLERY_BACKGROUND = "1";
    // The inspector's switch is the binary's own, so it stands before the app's folder.
    const args = [...(mainPort === undefined ? [] : [`--inspect=${mainPort}`]), APP_DIR, `--remote-debugging-port=${port}`, `--user-data-dir=${userData}`];
    const child = spawn(process.execPath, args, { env: appEnv, stdio: "ignore" });
    try {
      const page = await DebugSession.open((await listed(port, (target) => target.type === "page", "the app opened no window")).webSocketDebuggerUrl);
      const main = mainPort === undefined ? undefined : await DebugSession.open((await listed(mainPort, () => true, "the main process opened no inspector")).webSocketDebuggerUrl);
      const started = new BuiltApp(child, page, main, port, userData);
      started.focused = await started.evaluate<boolean>("document.hasFocus()");
      await started.markDocument();
      const slowing = slowingOf();
      if (slowing !== null) await slowPage((method, params) => page.call(method, params), slowing);
      if (!keepBackground) {
        const size = await started.evaluate<[number, number]>("[window.innerWidth, window.innerHeight]");
        if (size[0] !== WINDOW_SIZE.width || size[1] !== WINDOW_SIZE.height) throw new Error(`the window's page is ${size.join(" by ")} and not ${WINDOW_SIZE.width} by ${WINDOW_SIZE.height}`);
      }
      return started;
    } catch (error) {
      child.kill("SIGTERM");
      if (child.pid !== undefined) for (const pid of await untilGone([child.pid], APP_END_MS)) process.kill(pid, "SIGKILL");
      rmSync(userData, { recursive: true, force: true });
      throw error;
    }
  }

  /** What `document.hasFocus()` answered when the session opened, before anything emulated the focus. */
  get focusedAtStart(): boolean {
    return this.focused;
  }

  /** The app's process id. */
  get pid(): number {
    return this.child.pid as number;
  }

  /** One call of the debugging port, answered with its result. */
  cdp<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.page.call<T>(method, params);
  }

  /** The value of an expression in the window's page. A promise is awaited. Where it fails and the page has loaded anew since the case's last reload, the message says so. */
  async evaluate<T>(expression: string): Promise<T> {
    try {
      return await this.page.evaluate<T>(expression);
    } catch (error) {
      const loaded = await this.loadedAnew();
      if (loaded === "" || !(error instanceof Error)) throw error;
      throw new Error(error.message + loaded, { cause: error });
    }
  }

  /** Marks the page's current document, so that a later document is told from it. */
  private async markDocument(): Promise<void> {
    this.documents += 1;
    const mark = `${Date.now()}-${this.documents}`;
    await this.page.evaluate(`void (window.__builtAppDocument = ${JSON.stringify(mark)})`);
    this.document = mark;
  }

  /** What a message adds where the page has loaded anew under the case, and nothing where it has not or where it cannot be read. */
  private async loadedAnew(): Promise<string> {
    try {
      const mark = await this.page.evaluate<string | undefined>("window.__builtAppDocument");
      return mark === this.document ? "" : "; the page loaded anew under the case, since the app's start or the case's last reload through `reload`";
    } catch {
      return "";
    }
  }

  /**
   * Loads the window's page again, as the page asks for it with
   * `location.reload()`, which the window's guard lets through where the page
   * stays on its own (src/main/navigation.ts), and returns once the new
   * document has loaded and `shown` holds in it. The port answers a call that
   * is still out when the page starts a navigation with an error, and the
   * calls of this wait are the ones that meet the navigation this call asked
   * for, so it reads that answer as the old page leaving and asks again. A
   * navigation the case did not ask for fails the call that meets it, in
   * every other call of the app. `what` names `shown` in the message of a
   * wait that ran out.
   */
  async reload(shown: string, what: string, ms = 15_000): Promise<void> {
    const deadline = Date.now() + ms;
    const mark = `${Date.now()}-${this.documents + 1}`;
    try {
      await this.page.evaluate("void (window.__builtAppLeaving = true, location.reload())");
    } catch (error) {
      if (!(error instanceof PortError && error.navigated)) throw error;
    }
    const arrived = `(window.__builtAppLeaving === undefined && document.readyState === "complete" && Boolean(${shown})) ? (window.__builtAppDocument = ${JSON.stringify(mark)}, true) : false`;
    for (;;) {
      try {
        if (await this.page.evaluate<boolean>(arrived)) break;
      } catch (error) {
        if (!(error instanceof PortError && error.navigated)) throw error;
      }
      if (Date.now() >= deadline) throw new Error(`the window never showed ${what}${await this.missedPress()}`);
      await sleep(100);
    }
    this.documents += 1;
    this.document = mark;
  }

  /**
   * The value of an expression in the main process, where the app started
   * with `inspectMain`. `electron` is in scope: the module the main process
   * itself requires. A promise is awaited.
   */
  evaluateMain<T>(expression: string): Promise<T> {
    if (!this.main) throw new Error("the app started without the main process's inspector");
    return this.main.evaluate<T>(`(() => { const electron = (typeof require === "function" ? require : process.mainModule.require)("electron"); return (${expression}); })()`);
  }

  /** The URL of each page the debugging port lists: one for each window the app holds, shown or not. */
  async pages(): Promise<string[]> {
    const targets = (await (await fetch(`http://127.0.0.1:${this.port}/json/list`)).json()) as Target[];
    return targets.filter((target) => target.type === "page").map((target) => target.url);
  }

  /**
   * Waits until an expression of the page is true, and says `what` never came
   * where it is not within `ms`. Where the last `click` did not click the
   * element it aimed at, the message says so too, and where the press and the
   * release of it landed; a message that names no click is one whose last
   * click reached its element, or one whose page could not be read. Where the
   * page has loaded anew since the app's start or the case's last `reload`,
   * the message says that too.
   */
  async until(expression: string, what: string, ms = 15_000): Promise<void> {
    const deadline = Date.now() + ms;
    for (;;) {
      if (await this.evaluate<boolean>(`Boolean(${expression})`)) return;
      if (Date.now() >= deadline) throw new Error(`the window never showed ${what}${await this.missedPress()}${await this.loadedAnew()}`);
      await sleep(100);
    }
  }

  /**
   * A click of the mouse in the middle of the element a selector finds, as a
   * person's click arrives. The element's middle is read in one call, and the
   * press and the release arrive in two more, so what the page draws between
   * any two of them can move the element away from the press or from the
   * release, and a release away from the press raises no click on the element.
   * The page notes what the press and the release arrived on, and whether a
   * click reached the element, for `until` to name where it missed.
   */
  async click(selector: string): Promise<void> {
    const at = await this.evaluate<{ x: number; y: number }>(
      `(() => {
        const selector = ${JSON.stringify(selector)};
        const element = document.querySelector(selector);
        const box = element.getBoundingClientRect();
        // One press is noted at a time: the last click's.
        window.__builtAppPress?.stop();
        const listened = [["pointerdown", arrived], ["pointerup", released], ["click", clicked]];
        const press = { selector, arrived: false, missed: null, released: false, releaseMissed: null, clicked: false, stop: () => { for (const [type, listener] of listened) window.removeEventListener(type, listener, true); } };
        // The element the selector finds when an event arrives is the one aimed at too, where the page drew it anew in between.
        const aimed = (on) => element.contains(on) || document.querySelector(selector)?.contains(on);
        // An element as its tag, its id, its classes and the first of its words.
        const named = (on) => {
          const name = on instanceof Element ? on.tagName.toLowerCase() + (on.id ? "#" + on.id : "") + (typeof on.className === "string" && on.className.trim() !== "" ? "." + on.className.trim().split(/\\s+/).join(".") : "") : String(on);
          const words = (on.textContent ?? "").trim().replace(/\\s+/g, " ").slice(0, 40).trim();
          return words === "" ? name : name + ' saying "' + words + '"';
        };
        // Each listener takes the first event of its type after the press, so a later press of another kind notes nothing here.
        function arrived(event) {
          window.removeEventListener("pointerdown", arrived, true);
          press.arrived = true;
          if (!aimed(event.target)) press.missed = named(event.target);
        }
        function released(event) {
          if (!press.arrived) return;
          window.removeEventListener("pointerup", released, true);
          press.released = true;
          if (!aimed(event.target)) press.releaseMissed = named(event.target);
        }
        // The page raises a click on the element under both the press and the release, so a release away from the press clicks something else or nothing.
        function clicked(event) {
          if (!press.released) return;
          press.stop();
          press.clicked = aimed(event.target);
        }
        for (const [type, listener] of listened) window.addEventListener(type, listener, true);
        window.__builtAppPress = press;
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      })()`,
    );
    await this.cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await this.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
  }

  /**
   * Where the last `click` did not click the element it aimed at, the words a failed wait adds to say so: its press raised no
   * pointerdown in the page, or landed on something else, or it arrived on the element and no click reached the element after
   * it, with where its release landed. Nothing where the click reached the element, and nothing where the page cannot be read.
   */
  private async missedPress(): Promise<string> {
    try {
      const press = await this.evaluate<{ selector: string; arrived: boolean; missed: string | null; released: boolean; releaseMissed: string | null; clicked: boolean } | null>(
        `window.__builtAppPress ? (({ selector, arrived, missed, released, releaseMissed, clicked }) => ({ selector, arrived, missed, released, releaseMissed, clicked }))(window.__builtAppPress) : null`,
      );
      if (!press || press.clicked) return "";
      const aimed = `; the last click aimed at ${press.selector}`;
      // A press outside the page, past its edge for one, raises no pointerdown in it.
      if (!press.arrived) return `${aimed} and no pointerdown of its press reached the page`;
      if (press.missed !== null) return `${aimed} and its press landed on ${press.missed}`;
      const release = !press.released ? "no pointerup of its release reached the page" : press.releaseMissed === null ? "its release arrived on it too" : `its release landed on ${press.releaseMissed}`;
      return `${aimed} and its press arrived on it, ${release}, and no click reached it`;
    } catch {
      return "";
    }
  }

  /**
   * The process id of the app's daemon, as `run/daemon.json` names it at this
   * call, or nothing where the folder holds no such file: before the daemon
   * wrote it, and after a daemon that stopped removed it. The file is read
   * at each call and no id is kept, so after a restart of the daemon this is
   * the new daemon's id, and `stop` never signals the id of one that ended.
   */
  daemonPid(): number | undefined {
    try {
      const pid = (JSON.parse(readFileSync(join(this.userData, "run", "daemon.json"), "utf8")) as { pid?: unknown }).pid;
      if (typeof pid === "number") return pid;
    } catch {
      // The run folder holds no daemon's file.
    }
    return undefined;
  }

  /**
   * Closes the session of the main process's inspector, for a case that has
   * the app quit: a process whose inspector holds a session waits at its end
   * until that session closes. `evaluateMain` is not to be called after it.
   */
  leaveMain(): void {
    this.main?.close();
  }

  /**
   * Stops the app and the daemon its run folder names at this call, each by
   * its process id, and removes the user data folder. The daemon outlives
   * the app while a pane's process runs, so it is stopped here. It waits
   * too for the app's helpers, the main process's children as they stood
   * before the signal, which end with the main process. It answers with the
   * process ids of the app, its helpers and the daemon that were still there
   * `APP_END_MS` after the app and the daemon were asked to end, which it
   * then kills. A second call answers what the first did.
   */
  stop(): Promise<number[]> {
    this.stopped ??= this.end();
    return this.stopped;
  }

  /**
   * Stops the app and the daemon and removes the user data folder before it
   * returns, for a run that a signal ends: `stop` needs turns of the event
   * loop that such a run does not get.
   */
  stopNow(): void {
    endNow(
      [this.child.pid, this.daemonPid()].filter((pid): pid is number => pid !== undefined),
      APP_END_MS,
    );
    rmSync(this.userData, { recursive: true, force: true });
  }

  private async end(): Promise<number[]> {
    this.page.close();
    this.main?.close();
    const daemon = this.daemonPid();
    const left = await endWithHelpers(this.pid, daemon === undefined ? [] : [daemon], APP_END_MS);
    rmSync(this.userData, { recursive: true, force: true });
    return left;
  }
}

/**
 * What the window shows open that Escape closes: each modal dialog by its id, each menu by its label, and each combobox whose
 * list is expanded by its id, such as the "Issue" field of the "New work item" form. Escape closes such a list before the
 * dialog it stands in, so a press that closed only the list counts as one that closed something (issue #440). A combobox is
 * named alone, since a fold of the sidebar is expanded too and Escape does not fold it.
 */
const LEFT_OPEN = `[...document.querySelectorAll('dialog[open], [role="menu"], [role="combobox"][aria-expanded="true"]')].map((part) => part.tagName === "DIALOG" ? "the dialog " + (part.id || "with no id") : part.getAttribute("role") === "combobox" ? "the list of " + (part.id || "a field with no id") : "the menu " + JSON.stringify(part.getAttribute("aria-label") ?? part.id))`;
/** Escape, as `Input.dispatchKeyEvent` takes it. */
const ESCAPE = { code: "Escape", key: "Escape", windowsVirtualKeyCode: 27 };

/**
 * The `afterEach` hook of a file whose cases share one started app, which
 * `app` gives. The window opens no dialog and no menu while one stands
 * open, so a case that fails with one open would fail every later case that
 * opens one. After a case that failed, it presses Escape, as a person closes
 * a dialog, a menu or a field's list, until nothing `LEFT_OPEN` names stands
 * open, and it throws with what
 * stays open where a press closes nothing. After a case that passed it does
 * nothing: a passing case that leaves something open still fails the next.
 */
export function atRestAfterFailure(app: () => BuiltApp | undefined): (context: TestContext) => Promise<void> {
  return async ({ task }) => {
    const started = app();
    if (task.result?.state !== "fail" || started === undefined) return;
    let open = await started.evaluate<string[]>(LEFT_OPEN);
    // A press closes one thing at most, a submenu before its menu among them, and the window holds a few at once.
    for (let press = 0; open.length > 0 && press < 10; press += 1) {
      const before = JSON.stringify(open);
      await started.cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", ...ESCAPE });
      await started.cdp("Input.dispatchKeyEvent", { type: "keyUp", ...ESCAPE });
      const deadline = Date.now() + 2_000;
      do {
        await sleep(100);
        open = await started.evaluate<string[]>(LEFT_OPEN);
      } while (JSON.stringify(open) === before && Date.now() < deadline);
      if (JSON.stringify(open) === before) break;
    }
    if (open.length > 0) throw new Error(`Escape did not close what the failed case left open: ${open.join(", ")}`);
  };
}

/**
 * The page's expression that holds once the "New work item" form shows the
 * plan of the folder for `title`: the worktree it names ends in the title's
 * slug, or in the slug with the number the daemon adds where that folder is
 * taken. A case waits on it before it presses Create. The form asks a plan
 * of the name it generates as it opens and a plan of each name typed after,
 * so a wait on any plan drawn can end on the generated name's while the
 * title's is asked, and the title's lines can wrap onto another count of
 * rows, which moves Create away from the press.
 */
export function formPlanOf(title: string): string {
  return `/\\/${slugFor(title)}(-\\d+)?$/.test(document.getElementById("work-item-worktree").textContent)`;
}

/** The first target a debugging port lists that `wanted` takes, once the app has opened it. It fails with `missing` where none came in thirty seconds. */
async function listed(port: number, wanted: (target: Target) => boolean, missing: string): Promise<Target> {
  const deadline = Date.now() + 30_000;
  for (;;) {
    try {
      const targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as Target[];
      const target = targets.find(wanted);
      if (target) return target;
    } catch {
      // The app is not listening yet.
    }
    if (Date.now() >= deadline) throw new Error(missing);
    await sleep(200);
  }
}
