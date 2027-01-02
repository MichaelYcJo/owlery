// Builds the app from the tree, starts it with the binary the suite runs in,
// and speaks to its window through Electron's debugging port. A case that
// reads the window as a person sees it starts here, and so does one that
// reads what the main process holds, through that process's inspector.
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, join, relative } from "node:path";
import type { TestContext } from "vitest";
import { LINE_VARIABLE } from "../src/daemon/login-shell";
import { slugFor } from "../src/daemon/worktrees";
import { WINDOW_SIZE } from "../src/main/window-size";
import { SHELL_SIGNATURE } from "./claude-look-cases";
import { type HeldPress, holdPress } from "./built-app-held-press";
import { type Call, isInput, type KeyStroke, KEYS, missedPress, type MousePress, NOT_INPUT_SAYS, type Point, pressElement, pressKey, REFUSED_SAYS, typeText } from "./built-app-presses";
import { marks, runningCase } from "./case-mark";
import { DAEMON_ENDED, DaemonEnds, daemonPidIn } from "./daemon-ends";
import { PageDocuments } from "./page-documents";
import { scaleOf, scaleSwitch } from "./page-scale";
import { held, type Truth, truthOf } from "./page-truth";
import { removeFolder } from "./remove-folder";
import { buildInto, runApp, runAppDist } from "./run-app";
import { slowingOf, slowPage } from "./slowed-page";
import { standIn } from "./stand-ins";
import { letUnsavedEditsGo } from "./unsaved-edits-left";
// `STATE_MS` bounds `BuiltApp#until`, `BuiltApp#reload` and the presses' waits for their element (`built-app-presses.ts`) where the case names no other bound.
import { PAGE_POLL_MS, STATE_MS, until, within } from "./waits";

/**
 * Runs the app's start, or a wait of its stop, outside the async context of the case whose body called it, so it reads no
 * case's mark (`case-mark.ts`) and runs to its end after Vitest has ended that case too, as a hook's wait does. A stop that
 * an ended case's body began is the one its file's hook then awaits, and a start that its case's end left waiting, or
 * refused, would leave its app running with nothing to stop it.
 */
function outsideTheCase<T>(wait: () => Promise<T>): Promise<T> {
  return marks.exit(wait);
}

/**
 * The error a call of the built app fails with where the body of a case that Vitest has ended made it, read from the case's
 * mark (`case-mark.ts`), and undefined for any other call, a hook's among them. Vitest ends a case at its limit and runs the
 * next one while the ended case's body runs on: on the hosted runner in 2026-12 such a body went on reloading the window and
 * setting its throttle under the cases after it (issues #671 and #698). A call this refuses sends nothing to the app.
 */
function endedCall(call: string): Error | undefined {
  const made = runningCase();
  if (made?.ended !== true) return undefined;
  return new Error(`${call} was not sent: the case "${made.name}" made it, and Vitest had ended that case, so its body sends nothing more to the built app`);
}

/** The file of the daemon's run folder where the suite's stand-in for `gh` notes each call it was given, its arguments on a line. */
export const GH_CALLS = "gh.calls";

/** A word as `/bin/sh` reads it back whole, between single quotes. */
function quoted(word: string): string {
  return `'${word.replaceAll("'", `'\\''`)}'`;
}

/**
 * The folder that holds the `gh` the app's daemon is to find first (issue #855): the folder of the case's own stand-in,
 * `gh`, where the case names one, and otherwise `suite-gh` under `userData`, whose `gh` answers no call. That stand-in notes
 * the call's arguments in `GH_CALLS` of the daemon's run folder, says on its error stream that it is the suite's stand-in,
 * and exits 1, so no case reaches GitHub or the machine's login through the person's own `gh`. A stand-in of the tree
 * itself is refused: where the tree is a linked worktree, the daemon takes the main checkout's in its place
 * (`src/daemon/worktree-starts.ts`).
 */
function ghFolderOf(userData: string, gh: string | undefined): string {
  if (gh !== undefined) {
    if (basename(gh) !== "gh") throw new Error(`a case names its own stand-in for gh by a file named gh, and ${gh} is not one`);
    if (!relative(join(__dirname, ".."), gh).startsWith("..")) throw new Error(`${gh} stands in the tree, and where that is a linked worktree the daemon starts the main checkout's in its place, so a case makes its stand-in for gh outside (stand-ins.ts#standInFrom)`);
    return dirname(gh);
  }
  const folder = join(userData, "suite-gh");
  // A second start on a folder `userDataAt` named finds the folder an earlier start made, and writes its stand-in again.
  mkdirSync(folder, { recursive: true });
  standIn(join(folder, "gh"), [`printf '%s\\n' "$*" >> ${quoted(join(userData, "run", GH_CALLS))}`, `echo "the suite's stand-in for gh answers no call, since the case named no gh of its own (apps/desktop/test/built-app.ts): gh $*" >&2`, "exit 1"].join("\n"));
  return folder;
}

/** The name a login shell's stand-in takes: the shell's own, by which the daemon picks how it hands the shell a line, and `zsh` for a script, since each script a case gives as its shell runs under `/bin/sh` and reads the line as its last argument. */
function shellName(shell: string): string {
  return readFileSync(shell).subarray(0, 2).toString("latin1") === "#!" ? "zsh" : basename(shell);
}

/**
 * The login shell the app is given in place of `shell`: a stand-in named by `shellName` under `userData` that runs `shell` with
 * its own arguments, and where those, or the variable that carries a line through a shell that is no POSIX shell, are the
 * daemon's lookup of the login shell's `PATH` (`src/daemon/login-shell.ts#PATH_SCRIPT`, which
 * `src/daemon/claude-in-shell.ts#LOOKUP_SCRIPT` holds too and which prints a line that opens `__owlery_path=`), puts `folder`
 * first on the `PATH` the shell printed and exits as the shell exited. The daemon calls the first `gh` on that `PATH`, and a
 * person's profile can put its own folders before any the shell was started with. A pane's shell and every other start of
 * it is `shell` itself, run in its place.
 */
function shellFinding(userData: string, shell: string, folder: string): string {
  const own = join(userData, "suite-shell");
  mkdirSync(own, { recursive: true });
  return standIn(
    join(own, shellName(shell)),
    [
      `real=${quoted(shell)}`,
      `case "$*\${${LINE_VARIABLE}:-}" in`,
      "  *__owlery_path=*) ;;",
      '  *) exec "$real" "$@" ;;',
      "esac",
      'printed=$("$real" "$@")',
      "code=$?",
      'printf \'%s\\n\' "$printed" | while IFS= read -r line || [ -n "$line" ]; do',
      '  case "$line" in',
      `    __owlery_path=?*) printf '%s\\n' "__owlery_path="${quoted(folder + delimiter)}"\${line#__owlery_path=}" ;;`,
      "    *) printf '%s\\n' \"$line\" ;;",
      "  esac",
      "done",
      'exit "$code"',
    ].join("\n"),
  );
}

/**
 * How long the app's main process is given to end once a case has it quit,
 * before the case reads it as left, and how long the harness's stop gives
 * the main process and then the daemons and the helpers together. On
 * 2026-11-29, with three built apps started at once on a machine at loads of
 * 46 to 85, the main process of an app started in the background stayed
 * runnable and got 30 ms of CPU or less in the 10 s it was given before,
 * while its daemon ended within 0.6 s; the main processes that got CPU ended
 * in 1.5 and 2.3 s (issue #444).
 */
export const APP_END_MS = 30_000;

/** What of `APP_END_MS` a stop keeps for the daemons, however long the app took. */
const DAEMON_END_MS = 5_000;

/** How long a stop waits for what it killed to be gone. */
const KILLED_MS = 5_000;

/** The longest a stop takes, and a margin: what a hook or a case that awaits it gives itself. It is `APP_END_MS`, a wait for the app it killed and one for the daemons it killed, and 5 s for the rest, such as the list of the processes and the folder's removal. Vitest gives a hook 10 s unless it names another time. */
export const STOP_MS = APP_END_MS + 2 * KILLED_MS + 5_000;

/**
 * The bounds of a start and of a stop of the app together: the start's wait for the window and its page, `STATE_MS`, and
 * `STOP_MS`, which a start that fails takes too, since it ends the app it spawned. A hook that starts an app takes it as its
 * least limit, and a case that starts one takes it beside `CASE_MS`, the time for what the case does with the app, so that a
 * start or a stop past its own bound fails with that bound's message and not at the case's limit. A start with `inspectMain`
 * waits `STATE_MS` more, for the inspector.
 */
export const START_STOP_MS = STATE_MS + STOP_MS;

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

/** The guard of every layer but `app` (scripts/layers.mjs): it throws unless the running file is of the layer `app`, whose project sets `OWLERY_TEST_LAYER`. */
function appLayerOnly(what: string): void {
  const layer = process.env.OWLERY_TEST_LAYER;
  if (layer !== "app") throw new Error(`A case of a \`${layer}\` file started the built app with ${what}. A file whose cases start the built app opens with \`// layer: app\`.`);
}

/** Builds the run's app from the tree as it stands into its `dist/` (`run-app.ts`), as the launch measurement times a build. */
export function buildApp(): void {
  appLayerOnly("buildApp");
  buildInto(runAppDist());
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

/**
 * Waits until none of the processes is left, `ms` at most, and returns the ones still there. Its running out is a result:
 * at the bound it gives the ones left, for the caller to kill or to name, and does not fail. An id it saw gone is not read
 * again, since the system may have given it to another program by the bound. The wait is `waits.ts#within`'s, read every
 * 50 ms.
 */
export async function untilGone(pids: readonly number[], ms: number): Promise<number[]> {
  let left = pids.filter(alive);
  await within(() => ((left = left.filter(alive)).length > 0 ? undefined : true), { ms, poll: 50 });
  return left;
}

/** The app's processes that outlive its main process on a user data folder: its helpers, and the daemons of its run folder. */
interface Outliving {
  helpers: number[];
  daemons: number[];
}

/**
 * The processes of the user data folder that still run once the app's main
 * process has ended, as `ps` lists them at this call, by the folder and
 * never by a name alone. A daemon is the app's program on a script
 * `daemon.js` whose environment names the folder's `run` in
 * `OWLERY_RUN_DIR`, whether or not it has written `daemon.json`, which it
 * writes last in its start. A helper is a process of Chromium's whose
 * `--user-data-dir` is the folder and whose parent has ended, so a helper of
 * another app that still runs on the folder is none.
 */
function outliving(userData: string): Outliving {
  const helpers: number[] = [];
  const daemons: number[] = [];
  const inRunFolder = `OWLERY_RUN_DIR=${join(userData, "run")}`;
  // Every process of the machine with its arguments, which can pass Node's own limit on what a command prints.
  for (const line of execFileSync("/bin/ps", ["-axww", "-o", "pid=,ppid=,command="], { encoding: "utf8", maxBuffer: Infinity }).split("\n")) {
    const [, pid, parent, command] = /^\s*(\d+)\s+(\d+)\s+(.*)$/u.exec(line) ?? [];
    if (pid === undefined || command === undefined) continue;
    if (parent === "1" && command.includes(" --type=") && holds(command, `--user-data-dir=${userData}`)) helpers.push(Number(pid));
    else if (/\/MacOS\/[^/]+ \/(?!.* \/).*\/daemon\.js$/u.test(command) && holds(environmentOf(Number(pid)), inRunFolder)) daemons.push(Number(pid));
  }
  return { helpers, daemons };
}

/** Whether `word` stands whole among the words of what `ps` printed. */
function holds(printed: string, word: string): boolean {
  return ` ${printed.trim()} `.includes(` ${word} `);
}

/** What `ps` prints of the process, or nothing where it has ended. A `ps` that gave no answer, such as one the machine could not start, fails the stop: read as an end, it would leave the process running on the folder. */
function printedOf(pid: number, ...columns: string[]): string {
  try {
    return execFileSync("/bin/ps", [...columns, "-p", String(pid)], { encoding: "utf8", maxBuffer: Infinity });
  } catch (error) {
    // `ps` exits 1 and prints nothing where no process has the id. Where it fails itself, such as for want of memory, it exits 1 too and says why on its error stream.
    const { status, stderr } = error as { status?: number | null; stderr?: string };
    if (status === 1 && stderr === "") return "";
    throw error;
  }
}

/** The process's command followed by its environment, as `ps -E` prints it, or nothing where it has ended. */
function environmentOf(pid: number): string {
  return printedOf(pid, "-E", "-ww", "-o", "command=");
}

/** Sends the process a signal, where it has not ended. */
function signal(pid: number, name: NodeJS.Signals): void {
  try {
    process.kill(pid, name);
  } catch {
    // It ended before the signal.
  }
}

/** A wait of a stop: until none of the processes runs, `ms` at most. Its answer is the ones that still run. */
interface StopWait {
  pids: readonly number[];
  ms: number;
}

/** The steps that end processes: `asked` are asked to, `beside` end by themselves, and each one of either that still runs after `ms` is killed. It answers with those it killed. */
function* endingEach(asked: readonly number[], beside: readonly number[], ms: number): Generator<StopWait, number[], number[]> {
  for (const pid of asked) signal(pid, "SIGTERM");
  const left = yield { pids: [...asked, ...beside], ms };
  for (const pid of left) signal(pid, "SIGKILL");
  if (left.length > 0) yield { pids: left, ms: KILLED_MS };
  return left;
}

/** How long a stop gives the app's main process, and at least its daemons and helpers, which also have what the main process left of its own. */
export interface StopShares {
  app: number;
  daemon: number;
}

const STOP_SHARES: StopShares = { app: APP_END_MS - DAEMON_END_MS, daemon: DAEMON_END_MS };

/**
 * The order of every stop of the app: its main process ends first, and the
 * daemons of its run folder are asked to end once it is gone. An app that
 * still runs starts a daemon in place of one that ended, so the daemons
 * listed while it ran could miss one, and one the stop does not wait for
 * writes into the folder as the stop removes it (issue #1318). The helpers
 * end with the main process and are waited for. A main process whose end
 * this process has read is not signalled, since its id may be another's by
 * then. It answers with the processes it killed.
 */
function* ending(app: ChildProcess, userData: string, shares: StopShares): Generator<StopWait, number[], number[]> {
  const by = Date.now() + shares.app + shares.daemon;
  const stands = app.pid !== undefined && app.exitCode === null && app.signalCode === null;
  const main = yield* endingEach(stands ? [app.pid as number] : [], [], shares.app);
  const { helpers, daemons } = outliving(userData);
  return [...main, ...(yield* endingEach(daemons, helpers, Math.max(by - Date.now(), shares.daemon)))];
}

/** Ends the app and the daemons of its run folder, in the order `ending` gives, and answers with the processes it killed. */
export async function endApp(app: ChildProcess, userData: string, shares = STOP_SHARES): Promise<number[]> {
  const steps = ending(app, userData, shares);
  let step = steps.next();
  while (step.done !== true) step = steps.next(await untilGone(step.value.pids, step.value.ms));
  return step.value;
}

/** `endApp` without giving the event loop a turn, so a handler of a signal can call it before the process exits. */
export function endAppNow(app: ChildProcess, userData: string, shares = STOP_SHARES): number[] {
  const steps = ending(app, userData, shares);
  let step = steps.next();
  while (step.done !== true) step = steps.next(untilGoneNow(step.value.pids, step.value.ms));
  return step.value;
}

/** True while the process runs. One that ended and that its parent has not read yet is listed by the system and does not run. */
function running(pid: number): boolean {
  return /^[^Z]/u.test(printedOf(pid, "-o", "stat=").trim());
}

/** Waits until none of the processes runs, `ms` at most, and returns the ones that still do, without giving the event loop a turn. An id it saw gone is not read again, as in `untilGone`. */
function untilGoneNow(pids: readonly number[], ms: number): number[] {
  // A wait that does not go through `waits.ts`: a signal's handler gets no turn of the event loop, which every wait of
  // that module takes between its reads, so this one blocks the thread between them.
  const deadline = Date.now() + ms;
  const pause = new Int32Array(new SharedArrayBuffer(4));
  let left = pids.filter(running);
  while (left.length > 0 && Date.now() < deadline) {
    Atomics.wait(pause, 0, 0, 50);
    left = left.filter(running);
  }
  return left;
}

/**
 * Asks the processes to end and waits `ms` at most, without giving the event
 * loop a turn, so a handler of a signal can call it before the process exits.
 * It kills the ones still running then, and answers with them.
 */
export function endNow(pids: readonly number[], ms: number): number[] {
  for (const pid of pids) signal(pid, "SIGTERM");
  const left = untilGoneNow(pids, ms);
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

/** What a call fails with where its session's connection has closed, as when the app has ended: the port answers it no more. */
const closedConnection = (call: string): Error => new Error(`${call}: the connection to the debugging port has closed, as it does when the app ends`);

/** One session of a debugging port: of the window's page, or of the main process's inspector. */
class DebugSession {
  private nextId = 1;
  private readonly pending = new Map<number, Pending>();
  /** Each point a mouse event was sent to, in the order sent. */
  readonly pointerSent: Point[] = [];

  private constructor(private readonly socket: WebSocket) {
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data)) as { id?: number; result?: unknown; error?: unknown };
      const waiting = message.id === undefined ? undefined : this.pending.get(message.id);
      if (!waiting || message.id === undefined) return;
      this.pending.delete(message.id);
      if (message.error) waiting.reject(new PortError(waiting.call, message.error));
      else waiting.resolve(message.result);
    });
    socket.addEventListener("close", () => {
      for (const { call, reject } of this.pending.values()) reject(closedConnection(call));
      this.pending.clear();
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

  /** One call, answered with its result. It sends nothing, and fails at once, where the body of a case Vitest has ended made it (`endedCall`) or the connection has closed, and a call still out as it closes fails then. */
  call<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const call = describeCall(method, params);
    const refused = endedCall(call);
    if (refused !== undefined) return Promise.reject(refused);
    if (this.socket.readyState !== WebSocket.OPEN) return Promise.reject(closedConnection(call));
    if (method === "Input.dispatchMouseEvent") this.pointerSent.push({ x: Number(params.x), y: Number(params.y) });
    return new Promise<T>((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { call, resolve: resolve as (result: unknown) => void, reject });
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

/** Removes the app's user data folder once, where the start made it (`remove-folder.ts`), and leaves the folder a caller named with `userDataAt`, which is that caller's to remove: the screenshot run's hold removes its folder whole, and removes nothing where it lost the hold, since the next run's app may stand at that name by then (`screenshots-folder.ts`). */
function removeUserData(userData: string, made: boolean): void {
  if (made) removeFolder(userData);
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

  private constructor(
    private readonly child: ChildProcess,
    private readonly page: DebugSession,
    /** The marks of the window's documents, which the start sets and each `reload` sets again. A document that loaded under the case in any other way carries none. */
    private readonly documents: PageDocuments,
    /** The daemons of the app's run folder that ended since the start spawned the app (`daemon-ends.ts`). */
    private readonly daemons: DaemonEnds,
    /** The session of the main process's inspector, where the start opened it. */
    private readonly main: DebugSession | undefined,
    /** The window's debugging port. */
    private readonly port: number,
    /** The folder `--user-data-dir` names. The daemon's run folder is `run` under it. */
    readonly userData: string,
    /** Whether the start made `userData`, and the stop removes it: a folder `userDataAt` named is its caller's. */
    private readonly madeUserData: boolean,
  ) {}

  /**
   * Starts the run's app (`run-app.ts`) and waits until its window shows its own
   * page, the file the app's main process loads, and that page has loaded,
   * `STATE_MS` at most for the window's listing and its page together; the
   * read that finds the page marks it (`page-documents.ts`). `env`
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
   * focus nor the person's keyboard and stands past every display, where the
   * person's pointer does not reach it and no screen shows it: the cases'
   * pointer is the debugging port's alone, and the page draws its frames for
   * the cases (src/main/background.ts). macOS opens no menu of a field there,
   * so a case that opens one has the page draw it (`menu-in-page.ts`). A
   * caller that opens the app for a person to type in passes `keepBackground`, and the variable stays as the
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
   * (`slowed-page.ts`). Every start, a measurement's, the screenshot run's
   * and one that passes `keepBackground` among them, has the app draw its
   * page at one pixel to the point, or at the scale `OWLERY_TEST_SCALE`
   * names, through Chromium's switch `--force-device-scale-factor`, and
   * fails before it spawns the app or makes a folder where the variable
   * holds a value that names no scale (`page-scale.ts`). The `gh` the daemon calls is a stand-in (issue #855):
   * the case's own, a file named `gh` that `gh` names, or else the suite's,
   * which answers no call and notes it in `GH_CALLS` of the run folder. The
   * app's login shell is a stand-in that runs the shell `env` or the suite's
   * environment names and puts the folder of that `gh` first on the `PATH` it
   * answers the daemon's lookup with, and the same folder stands first on the
   * app's own `PATH`, which the daemon reads where the shell answers none
   * (`shellFinding`). The start runs outside the case whose body called it,
   * so it goes on to its end after Vitest has ended that case
   * (`outsideTheCase`). `userDataAt` names the app's folder where a view
   * draws it, so it stands at a name no run varies, or where a case starts
   * the app again on the folder an app it quit left, so the second start
   * reads what the first left; it is made where it does not stand, and left
   * at the app's stop and at a start that fails, since it is the caller's to
   * remove, where the folder of a random name is removed.
   */
  static async start(env: Record<string, string>, options: { keepBackground?: boolean; inspectMain?: boolean; writeRun?: (runDir: string) => void; gh?: string; userDataAt?: string } = {}): Promise<BuiltApp> {
    appLayerOnly("BuiltApp.start");
    return outsideTheCase(() => BuiltApp.launch(env, options));
  }

  /** `start`'s work, which `start` runs outside the case that called it. */
  private static async launch(env: Record<string, string>, { keepBackground = false, inspectMain = false, writeRun, gh, userDataAt }: { keepBackground?: boolean; inspectMain?: boolean; writeRun?: (runDir: string) => void; gh?: string; userDataAt?: string }): Promise<BuiltApp> {
    // The scale and the run's app folder are read first, so a value refused ends the start before anything stands to be undone.
    const scale = scaleOf();
    const appFolder = runApp();
    // A caller that names a folder has the app's folder there, at a name no run varies, where a view draws it (the screenshot run, `screenshots-folder.ts`), and removes it itself; otherwise the folder is new under the temporary folder, and removed here.
    if (userDataAt !== undefined) mkdirSync(userDataAt, { recursive: true });
    const userData = realpathSync(userDataAt ?? mkdtempSync(join(tmpdir(), "owlery-app-")));
    const madeUserData = userDataAt === undefined;
    /** Ends a start that failed: the app stopped where it was spawned, with the daemons of its run folder (`endApp`), and the user data folder removed where the start made it. It throws what failed, whose message then says too where that end failed. */
    const failed = async (error: unknown, child?: ChildProcess): Promise<never> => {
      try {
        if (child !== undefined) await endApp(child, userData);
        removeUserData(userData, madeUserData);
      } catch (left) {
        if (error instanceof Error) error.message += `; and the end of the failed start failed: ${left instanceof Error ? left.message : String(left)}`;
      }
      throw error;
    };
    // The Claude Code config folder of the app's own, which holds nothing unless the caller names another. The stand-in for the login shell prints it as the folder the shell names, so no case reads the person's settings.
    // The daemon reads `SUITE_MACHINE` in place of the machine, unless the caller names another, and takes a shell stand-in for Claude Code.
    const appEnv: NodeJS.ProcessEnv = { ...process.env, CLAUDE_CONFIG_DIR: join(userData, "claude"), OWLERY_MACHINE: JSON.stringify(SUITE_MACHINE), OWLERY_CLAUDE_SIGNATURE: SHELL_SIGNATURE, ...env };
    try {
      if (writeRun) {
        const runDir = join(userData, "run");
        mkdirSync(runDir, { mode: 0o700 });
        writeRun(runDir);
      }
      const ghFolder = ghFolderOf(userData, gh);
      appEnv.SHELL = shellFinding(userData, appEnv.SHELL || "/bin/zsh", ghFolder);
      appEnv.PATH = `${ghFolder}${delimiter}${appEnv.PATH ?? ""}`;
    } catch (error) {
      return failed(error);
    }
    const port = await freePort();
    const mainPort = inspectMain ? await freePort() : undefined;
    // Without the variable the suite's binary starts as the app.
    delete appEnv.ELECTRON_RUN_AS_NODE;
    if (!keepBackground) appEnv.OWLERY_BACKGROUND = "1";
    // The inspector's switch is the binary's own, so it stands before the app's folder.
    const args = [...(mainPort === undefined ? [] : [`--inspect=${mainPort}`]), appFolder, `--remote-debugging-port=${port}`, `--user-data-dir=${userData}`, scaleSwitch(scale)];
    // Read before the app is spawned, so what an earlier app's daemons left in the folder counts for no end under this one.
    const daemons = new DaemonEnds(join(userData, "run"), alive);
    // The app runs in its own folder, as `electron .` runs it in `apps/desktop`, whatever folder the case's run started in, such as a fixture run's (`fixture-projects.ts`).
    const child = spawn(process.execPath, args, { cwd: appFolder, env: appEnv, stdio: "ignore" });
    try {
      // The port lists the window's page before the window's first load has put the app's page in it, so the start waits for that page itself (issue #1315); the listing and the load share one bound, the start's wait for its window.
      const windowBy = Date.now() + STATE_MS;
      const page = await DebugSession.open((await listed(port, (target) => target.type === "page", "the app opened no window")).webSocketDebuggerUrl);
      const documents = new PageDocuments({ evaluate: (expression) => page.evaluate(expression), navigated: (error) => error instanceof PortError && error.navigated }, realpathSync(join(appFolder, "dist", "index.html")));
      const focused = await documents.untilOwnPage(Math.max(0, windowBy - Date.now()));
      const main = mainPort === undefined ? undefined : await DebugSession.open((await listed(mainPort, () => true, "the main process opened no inspector")).webSocketDebuggerUrl);
      const started = new BuiltApp(child, page, documents, daemons, main, port, userData, madeUserData);
      started.focused = focused;
      const slowing = slowingOf();
      if (slowing !== null) await slowPage((method, params) => page.call(method, params), slowing);
      if (!keepBackground) {
        const size = await started.evaluate<[number, number]>("[window.innerWidth, window.innerHeight]");
        if (size[0] !== WINDOW_SIZE.width || size[1] !== WINDOW_SIZE.height) throw new Error(`the window's page is ${size.join(" by ")} and not ${WINDOW_SIZE.width} by ${WINDOW_SIZE.height}`);
      }
      return started;
    } catch (error) {
      return failed(error, child);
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

  /**
   * One call of the debugging port, answered with its result. It throws,
   * sending nothing, for a method of the `Input` domain: a case presses the
   * window through `click`, `press`, `key` and `type`, which wait for what
   * they press, `press` holding the button down until the case releases it,
   * and sends a press of the page as it stands through `rawInput`.
   */
  cdp<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    if (isInput(method)) throw new Error(REFUSED_SAYS(method));
    // A reload the case asks for through the port reads the same type as one the page asks for, so the harness notes it for the clause of a failure (`page-documents.ts#PageDocuments.loadedAnew`).
    if (method === "Page.reload") this.documents.portReloaded = true;
    return this.page.call<T>(method, params);
  }

  /**
   * One call of the debugging port's `Input` domain, sent as the page stands,
   * with no wait: for a press whose fact is the page as it stands, such as a
   * press of a disabled control, a second press while the first waits for its
   * answer, a press and its release sent apart at no element, a hover, a
   * drag, a wheel or a composition. A press at a point of an element is
   * `click`'s, with the point, and a press of an element whose release the
   * case sends later is `press`'s. It throws, sending nothing, for any other
   * method.
   */
  rawInput<T = unknown>(method: string, params: Record<string, unknown>): Promise<T> {
    if (!isInput(method)) throw new Error(NOT_INPUT_SAYS(method));
    return this.page.call<T>(method, params);
  }

  /** Each point of the page the harness sent a mouse event to, a press's and a hover's among them, in the order sent, which tells the harness's moves from others (`pointer-notes.ts`). */
  get pointerSent(): readonly Point[] {
    return this.page.pointerSent;
  }

  /** The page's session as the presses call it. */
  private get send(): Call {
    return (method, params) => this.page.call(method, params);
  }

  /** `evaluate`, as the presses call it. */
  private get read(): <T>(expression: string) => Promise<T> {
    return (expression) => this.evaluate(expression);
  }

  /** The value of an expression in the window's page. A promise is awaited. Where it fails and the page has loaded anew since the app's start or the case's last reload, the message says so, and how the new page came (`page-documents.ts#PageDocuments.loadedAnew`), and then where the daemon ended (`sayingEnd`). */
  async evaluate<T>(expression: string): Promise<T> {
    try {
      return await this.page.evaluate<T>(expression);
    } catch (error) {
      const clauses = (await this.documents.loadedAnew()) + this.daemons.clause();
      if (clauses === "" || !(error instanceof Error)) throw error;
      throw new Error(error.message + clauses, { cause: error });
    }
  }

  /** A call of the app, whose failure says too that a daemon of the app's run folder ended since the app's start, and how, where one did (`daemon-ends.ts#DaemonEnds.clause`) and the failure does not say it yet. */
  private async sayingEnd<T>(call: Promise<T>): Promise<T> {
    try {
      return await call;
    } catch (error) {
      const clause = error instanceof Error && !error.message.includes(DAEMON_ENDED) ? this.daemons.clause() : "";
      if (clause === "" || !(error instanceof Error)) throw error;
      throw new Error(error.message + clause, { cause: error });
    }
  }

  /** Whether the page has loaded anew under the case, since the app's start or the case's last `reload`, or null where the page cannot be read (`page-documents.ts#PageDocuments.anew`). */
  loadedAnew(): Promise<boolean | null> {
    return this.documents.anew();
  }

  /**
   * Loads the window's page again, as the page asks for it with
   * `location.reload()`, which the window's guard lets through where the page
   * stays on its own (src/main/navigation.ts), and returns once the new
   * document has loaded and `shown` holds in it, `ms` at most counted from the
   * call (`page-documents.ts#PageDocuments.reload`). A navigation the case did
   * not ask for fails the call that meets it, in every other call of the app.
   * `what` names `shown` in the message of a wait that ran out. It fails
   * where `shown` is a promise (`page-truth.ts`).
   */
  async reload(shown: string, what: string, ms = STATE_MS): Promise<void> {
    await this.sayingEnd(this.documents.reload(shown, what, ms, async () => `the window never showed ${what}${await missedPress(this.read)}`));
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
    const refused = endedCall("BuiltApp#pages");
    if (refused !== undefined) throw refused;
    const targets = (await (await fetch(`http://127.0.0.1:${this.port}/json/list`)).json()) as Target[];
    return targets.filter((target) => target.type === "page").map((target) => target.url);
  }

  /**
   * Waits until an expression of the page is true, and says `what` never came
   * where it is not within `ms`, `STATE_MS` unless the case names another.
   * Where the last `click` or `press` did not click the
   * element it aimed at, the message says so too, and where the press and the
   * release of it landed; a message that names no click is one whose last
   * click reached its element, or one whose page could not be read. Where the
   * page has loaded anew since the app's start or the case's last `reload`,
   * the message says that too, and how the new page came, and then where the
   * daemon ended (`sayingEnd`). A wait on a promise fails at its first
   * reading, since a promise is always true (`page-truth.ts`). The wait is `waits.ts#until`'s, which reads the
   * page every `PAGE_POLL_MS`. Each call of `BuiltApp` that reaches the app,
   * this one and the presses among them, fails at once where the body of a
   * case Vitest has ended makes it (`endedCall`).
   */
  async until(expression: string, what: string, ms = STATE_MS): Promise<void> {
    const refused = endedCall(`BuiltApp#until of ${JSON.stringify(what)}`);
    if (refused !== undefined) throw refused;
    const fails = async (): Promise<string> => `the window never showed ${what}${await missedPress(this.read)}${await this.documents.loadedAnew()}`;
    await this.sayingEnd(until(async () => (held(await this.evaluate<Truth>(truthOf(expression)), what, expression) ? true : undefined), what, { ms, poll: PAGE_POLL_MS, fails }));
  }

  /**
   * A click of the mouse in the middle of the element a selector finds, or at
   * the point of it `press.at` names, as a person's click arrives, once the
   * element stands in the page there, is enabled and holds still, `ms` at
   * most (`built-app-presses.ts#pressElement`). `press` names another button,
   * the modifier keys held, and whether the pointer comes there first. A
   * press that lands on another element is kept from the page and sent again.
   * It answers the point it pressed. The page notes what the press and the
   * release arrived on, and whether a click reached the element, for `until`
   * to name where it missed.
   */
  click(selector: string, press: MousePress = {}, ms = STATE_MS): Promise<Point> {
    const refused = endedCall(`BuiltApp#click of ${JSON.stringify(selector)}`);
    if (refused !== undefined) return Promise.reject(refused);
    return this.sayingEnd(pressElement(this.send, this.read, selector, press, ms));
  }

  /** A press of the main button at the middle of the element a selector finds, waited for and noted as `click`'s, whose release the case sends later with the answer's `release` (`built-app-held-press.ts#holdPress`). */
  press(selector: string, ms = STATE_MS): Promise<HeldPress> {
    const refused = endedCall(`BuiltApp#press of ${JSON.stringify(selector)}`);
    if (refused !== undefined) return Promise.reject(refused);
    return this.sayingEnd(holdPress(this.send, this.read, selector, ms));
  }

  /** A press and a release of a key, once the element `holder` finds stands in the page, is enabled, holds still and holds the keyboard, `ms` at most (`built-app-presses.ts#pressKey`). */
  key(holder: string, stroke: KeyStroke, ms = STATE_MS): Promise<void> {
    const refused = endedCall(`BuiltApp#key of ${JSON.stringify(stroke.key)} at ${JSON.stringify(holder)}`);
    if (refused !== undefined) return Promise.reject(refused);
    return this.sayingEnd(pressKey(this.send, this.read, holder, stroke, ms));
  }

  /** Words typed as an input method commits them, once the element `holder` finds stands in the page, is enabled, holds still and holds the keyboard, `ms` at most (`built-app-presses.ts#typeText`). */
  type(holder: string, text: string, ms = STATE_MS): Promise<void> {
    const refused = endedCall(`BuiltApp#type at ${JSON.stringify(holder)}`);
    if (refused !== undefined) return Promise.reject(refused);
    return this.sayingEnd(typeText(this.send, this.read, holder, text, ms));
  }

  /**
   * The process id of the app's daemon, as `run/daemon.json` names it at this
   * call, or nothing where the folder holds no such file: before the daemon
   * wrote it, and after a daemon that stopped removed it. The file is read
   * at each call and no id is kept, so after a restart of the daemon this is
   * the new daemon's id. `stop` does not read it (`outliving`).
   */
  daemonPid(): number | undefined {
    return daemonPidIn(join(this.userData, "run"));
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
   * Stops the app, then every daemon of its run folder, each by its process
   * id (`ending`), and removes the user data folder where the start made it,
   * and not one `userDataAt` named (`removeUserData`). A daemon outlives the
   * app while a pane's process runs, so it is stopped here. It waits too for
   * the app's helpers, which end with the main process. It answers with the
   * process ids of the app, its daemons and its helpers that did not end
   * within their share of `APP_END_MS`, which it killed. It fails where a
   * process wrote into the folder during the removal and kept it from going,
   * naming each path that came into it or was written meanwhile
   * (`remove-folder.ts`). A second call answers what the first did.
   */
  stop(): Promise<number[]> {
    this.stopped ??= this.end();
    return this.stopped;
  }

  /**
   * Stops the app, its daemons and its helpers as `stop` does, and removes the
   * user data folder where the start made it, before it returns, for a run
   * that a signal ends: `stop` needs turns of the event loop that such a run
   * does not get.
   */
  stopNow(): void {
    endAppNow(this.child, this.userData);
    removeUserData(this.userData, this.madeUserData);
  }

  private async end(): Promise<number[]> {
    this.page.close();
    this.main?.close();
    const left = await outsideTheCase(() => endApp(this.child, this.userData));
    removeUserData(this.userData, this.madeUserData);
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

/** How many times the hook that puts an app at rest presses Escape: a press closes one thing at most, a submenu before its menu among them, and the window holds a few at once. */
const REST_PRESSES = 10;

/** How long that hook waits for a press to close something. A bound shorter than `STATE_MS` whose fact is the wait running out: two presses in a row that closed nothing by then end the presses. */
const CLOSES_MS = 2_000;

/** The time past which that hook starts no press: the waits for what each closed, and one `STATE_MS` that the presses share, each of which waits until the page takes a key. */
const REST_MS = STATE_MS + REST_PRESSES * CLOSES_MS;

/** The time that hook lets the unsaved edits go in (`unsaved-edits-left.ts`), which its steps share: a failed case leaves one work item's edit, and each step comes in a moment where the window works. */
const EDITS_MS = 2 * STATE_MS;

/** The time that hook gives a file's own act after it, which is the bound of `STATE_MS` of each of the four steps that put the Files tab of a work item's view in front, and two more, for a file of the tree opened and drawn or for what the file sets right beside them. */
const NEXT_MS = 6 * STATE_MS;

/** The page's expression that holds once a screen stands in front, as it does once the window has taken the daemon's lists. */
export const SCREEN = `["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`;

/** Empties the search above the sidebar, which filters the lines and the lists while it holds a letter. */
const EMPTY_SEARCH = `(() => { const field = document.getElementById("search-field"); if (field.value === "") return; field.value = ""; field.dispatchEvent(new Event("input")); })()`;

/**
 * Presses Escape, as a person closes a dialog, a menu or a field's list, until nothing `LEFT_OPEN` names stands open, and
 * throws with what stays open where the presses close nothing more or their time has passed. One press that closes nothing
 * is followed by another: the "Issue" field of the "New work item" form takes the first Escape for itself where it holds
 * the keyboard and shows no list (#512).
 */
async function closeLeftOpen(app: BuiltApp): Promise<void> {
  let open = await app.evaluate<string[]>(LEFT_OPEN);
  let idle = 0;
  const by = Date.now() + REST_MS;
  for (let press = 0; open.length > 0 && idle < 2 && press < REST_PRESSES && Date.now() < by; press += 1) {
    const before = JSON.stringify(open);
    // Escape goes to whatever holds the keyboard, which the page's body holds.
    await app.key("body", KEYS.Escape, Math.min(STATE_MS, Math.max(0, by - Date.now())));
    const changed = await within(
      async () => {
        const now = await app.evaluate<string[]>(LEFT_OPEN);
        return JSON.stringify(now) === before ? undefined : now;
      },
      { ms: CLOSES_MS, poll: PAGE_POLL_MS },
    );
    idle = changed === undefined ? idle + 1 : 0;
    open = changed ?? open;
  }
  if (open.length > 0) throw new Error(`Escape did not close what the failed case left open: ${open.join(", ")}`);
}

/**
 * The `afterEach` hook of a file whose cases share one started app, which
 * `app` gives, and the hook's limit. A file spreads both into its
 * `afterEach`, since Vitest's own 10 s for a hook end before its steps do and
 * name none of them. After a case that failed it puts away what the case left
 * in the window, in one of two ways.
 *
 * A file that gives `start` has the window's page loaded anew. That takes
 * whatever stands in the page alone: a dialog, a list, a menu, the keyboard's
 * place, a send or a read the case changed or keeps, and a text no hand-over
 * took to the daemon. The daemon answers what the old page still asked to a
 * connection that has gone. Then `start` runs, the act that puts back what the
 * file's cases start from: the part of the window in front, what the file
 * itself put into the page before its first case, and what stands beside the
 * page, in the daemon, on the disk or in the debugging port.
 *
 * A file that gives none goes on in the page as it stands, since what it put
 * there before its first case, or the view it opened then, is what its later
 * cases read. The hook presses Escape until nothing stands open
 * (`closeLeftOpen`) and empties the search above the sidebar, and what else
 * the case changed in the page stays.
 *
 * In both, the hook lets go the unsaved edits of the Files tab, over which the
 * window asks before each other file and which a new page takes back from the
 * daemon (`letUnsavedEditsGo`), before `start`. After a case that passed the
 * hook does nothing: a passing case that leaves something open still fails the
 * next. Nor does it where the app has ended, as in a file whose last cases
 * quit it.
 */
export function atRestAfterFailure(app: () => BuiltApp | undefined, start?: () => unknown): [hook: (context: TestContext) => Promise<void>, limit: number] {
  const hook = async ({ task }: TestContext): Promise<void> => {
    const started = app();
    if (task.result?.state !== "fail" || started === undefined || !alive(started.pid)) return;
    if (start === undefined) {
      await closeLeftOpen(started);
      await started.evaluate(EMPTY_SEARCH);
    } else await started.reload(SCREEN, "a screen in front, once the page was loaded again after a failed case");
    await letUnsavedEditsGo(started, Date.now() + EDITS_MS);
    await start?.();
  };
  return [hook, (start === undefined ? REST_MS + CLOSES_MS : STATE_MS + NEXT_MS) + EDITS_MS + 3_000];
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

/** The first target a debugging port lists that `wanted` takes, once the app has opened it. It fails with `missing` where none came within `STATE_MS`. `start` calls it outside the case that started the app. */
function listed(port: number, wanted: (target: Target) => boolean, missing: string): Promise<Target> {
  const find = async (): Promise<Target | undefined> => {
    try {
      const targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as Target[];
      return targets.find(wanted);
    } catch {
      // The app is not listening yet.
      return undefined;
    }
  };
  return until(find, missing, { poll: 200, fails: () => missing });
}
