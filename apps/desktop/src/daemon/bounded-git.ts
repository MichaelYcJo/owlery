// The start of a git of the daemon's process under a limit. Git waits for as
// long as a folder that does not answer holds it, or a program it starts runs:
// a hook, a clean filter, a merge driver or a file system monitor. So what
// waits for git needs an end of its own. A git of the daemon's starts here or
// in a module that has an end of its own for it, as a push, a fetch and a
// snapshot do. `execGit` runs one git and gives what `execFile` gives of it, and
// `gitWith` one with a text on its input, as its exit code and what it printed.
// `commitRunner` runs the commands of one act under one limit and the
// caller's signal, and says whether git was ended. Each git is under way for
// the daemon's stop (`under-way.ts`), which ends it as its limit does, but for
// one that deletes a worktree's files.
import { type ChildProcessByStdio, spawn } from "node:child_process";
import type { Readable, Writable } from "node:stream";
import { gitStart, hookEnvironment, HooksUnread, startOf, startWithoutHooks } from "./git-hooks";
import { pastSettings } from "./git-past-settings";
import { commandAt, namingPointers } from "./submodule-pointers";
import { begins, endedLate, LATE_GIT_MS, readsEnded } from "./under-way";
import type { StartsIn } from "./worktree-starts";

/** How long, in milliseconds, one git of the daemon's may run where its caller names no other limit. A checkout of a large repository, and a hook that prepares a worktree, take minutes. */
export const GIT_LIMIT_MS = 10 * 60_000;

/** How long, in milliseconds, the `git add` and the `git commit` of one commit of Owlery's may run together before the one under way is ended. */
export const COMMIT_LIMIT_MS = 5 * 60_000;

/** How long, in milliseconds, after the SIGTERM that ends a git its group is sent SIGKILL, where git has not exited by then, the pipe it printed to is still open, or a process of its group still runs. A caller can give git itself longer (`CommitBounds.graceMs`), and what git started and left has this long after git's exit then. */
export const COMMIT_END_GRACE_MS = 2000;

/** How much of what a git of `commitRunner` printed is kept. */
const COMMIT_PRINTED_CHARS = 64 * 1024;

/** How many bytes git may print to an `execGit` that names no count: what `execFile` allows. */
const PRINTED_BYTES = 1024 * 1024;

/** How often, in milliseconds, an ended git's group is asked for a process that still runs, once git's pipe closed. */
const GROUP_POLL_MS = 25;

/** The limit this process gives a git whose caller names none. */
let limitOfProcess = GIT_LIMIT_MS;

/** How long, in milliseconds, one git of this process may run where its caller names no other limit. */
export const gitLimitMs = (): number => limitOfProcess;

/** Sets what `gitLimitMs` gives, or `GIT_LIMIT_MS` again where none is given. A daemon sets it as it is made (`daemon.ts#DaemonOptions.gitLimitMs`), so of two daemons in one process the later one's holds. */
export function setGitLimit(limitMs = GIT_LIMIT_MS): void {
  limitOfProcess = limitMs;
}

/** The bounds of the git of one act, a commit among them: how long its commands may run together, `COMMIT_LIMIT_MS` where none is given; a signal that ends it, and what a git that signal ended is told with; how long an ended git may take to exit; and the environment its git runs with, the daemon's own where none is given. */
export interface CommitBounds {
  limitMs?: number;
  ended?: AbortSignal;
  /** What says, from a git's arguments, that `ended` ended it or kept it from its start; that the commit was ended where none is given. */
  aborted?: (args: readonly string[]) => string;
  /** How long an ended git may take to exit before it is killed, `COMMIT_END_GRACE_MS` where none is given: a git that takes back the files it wrote needs longer. */
  graceMs?: number;
  /** Why a git does not start in a folder, asked before each git the runner starts there, or null where it does: a repository a stage planted stands inside it (`planted-gitlinks-kept.ts#whyNoGit`), which a `merge` and an `add` enter, and a hook of a person's own commit or push may. */
  holds?: (folder: string) => Promise<string | null>;
  /** The environment of each git the runner starts. A person's own commit from the view runs with the `PATH` of their login shell (`hand-commit.ts`), and every commit of Owlery's with the daemon's environment. */
  env?: Record<string, string>;
  /** Which hooks of the repository the git runs where it is not the folder it is for that says so (`git-hooks.ts`): `kept` for the one git of an act that runs them in a linked worktree too, `none` for one that takes back or puts back what Owlery made and runs them nowhere, `of` the worktree a git for another folder enters, whose environment it then has, and `given` for a git whose `env` the caller had from `git-hooks.ts` already. */
  hooks?: "kept" | "none" | "given" | { of: string };
}

/** What one git run under a commit's bounds gave: its exit code, null where a signal ended it or it was not started; what it printed; and why it was ended, or null where it was not. */
export interface BoundedGit {
  code: number | null;
  said: string;
  ended: string | null;
}

/** The command a git was asked for, without the options before it, as a person reads it: `git worktree remove` for `-c a=b worktree remove --force`. */
export function commandOf(args: readonly string[]): string {
  const at = commandAt(args);
  const command = args[at] ?? "";
  return `git ${command === "worktree" ? `${command} ${args[at + 1] ?? ""}` : command}`.trimEnd();
}

/** The sentence, without its period, that says a git was ended at its limit. */
export const overdue = (args: readonly string[], limitMs: number): string => `${commandOf(args)} did not end in ${String(limitMs / 1000)} seconds and was ended`;

/** The sentence, without its period, that says a git the daemon's close ended was ended, for the `aborted` of an act that is no commit. */
export const endedAtClose = (args: readonly string[]): string => `${commandOf(args)} was ended as Owlery's daemon closed`;

/** The commands, by the name `commandOf` gives them, that delete a worktree's files: the removal, and the making once it was ended. */
const [REMOVES, MAKES] = ["git worktree remove", "git worktree add"];

/** How `start` runs one git: `waitMs` is how long it may run and `overdue` what says that it was ended then, `aborted` what says that `ended` ended it, and `graceMs` how long an ended git may take to exit. Past `keep` bytes of an output, `whole` ends git, and otherwise what follows is dropped. */
interface Start {
  cwd: string;
  input?: string;
  env?: NodeJS.ProcessEnv;
  waitMs: number;
  overdue: string;
  ended?: AbortSignal;
  aborted: string;
  graceMs: number;
  keep: number;
  whole: boolean;
  hooks?: CommitBounds["hooks"];
}

/** Where one git starts, and with which environment. */
type Starting = StartsIn & Pick<Start, "env">;

/** How one git ended: what it printed; its exit code, or the signal that ended it; why it was ended, and whether it had exited by itself before that; and the error of a git that did not start or that printed more than `keep` bytes, or null. */
interface Over {
  stdout: Buffer;
  stderr: Buffer;
  code: number | null;
  signal: NodeJS.Signals | null;
  ended: string | null;
  exitedFirst: boolean;
  error: Error | null;
}

/** How a git that was not started ended, with why as what it wrote to its error output. */
const unstarted = (said: string, ended: string | null, code: number | null): Over => ({ stdout: Buffer.alloc(0), stderr: Buffer.from(said), code, signal: null, ended, exitedFirst: false, error: null });

/**
 * What one git starts with: where, as `worktree-starts.ts` states, and its
 * environment, its hooks as `git-hooks.ts` states and its other programs as
 * `git-programs.ts` does, or how the git ended where the configuration could
 * not be read: as a git that failed with git's words, or that was ended at
 * the limit, by the signal or by the daemon's close.
 */
async function startingOf(args: readonly string[], options: Pick<Start, "cwd" | "env" | "waitMs" | "overdue" | "ended" | "aborted" | "hooks">): Promise<Starting | { over: Over }> {
  const { hooks } = options;
  const bounds = { limitMs: options.waitMs, ended: options.ended };
  try {
    if (hooks === "given") return { ...(await startOf(options.cwd, bounds)), env: options.env };
    if (hooks === "none") return await startWithoutHooks(options.cwd, bounds, options.env, args);
    if (typeof hooks === "object") return { ...(await startOf(options.cwd, bounds)), env: await hookEnvironment(hooks.of, options.env, bounds, { args }) };
    return await gitStart(options.cwd, options.env, bounds, { args, hooks });
  } catch (error) {
    if (!(error instanceof HooksUnread)) throw error;
    if (error.by === "close") return { over: unstarted("", endedAtClose(args), null) };
    if (error.by !== null) return { over: unstarted("", error.by === "limit" ? options.overdue : options.aborted, null) };
    if (typeof error.code === "string") return { over: { ...unstarted("", null, null), error: Object.assign(new Error(error.message), { code: error.code }) } };
    return { over: unstarted(error.message, null, error.code) };
  }
}

/** Runs one git as `begin` states, with what `startingOf` gives it. The reading of the hooks' names counts against the git's time. */
async function start(args: readonly string[], options: Start): Promise<Over> {
  const began = Date.now();
  const given = await startingOf(args, options);
  if ("over" in given) return given.over;
  return new Promise((done) => begin(args, { ...options, ...given, waitMs: options.waitMs - (Date.now() - began) }, done));
}

/**
 * Starts one git as the leader of a process group of its own, with no input
 * but the text `input` where one is given, so what the repository runs for
 * it is in that group and reads the end of its input at once. Where its time
 * passes or `ended` fires while it runs, the group is sent SIGTERM, and
 * `graceMs` later SIGKILL where git has not exited. Where it has, the
 * SIGKILL comes `COMMIT_END_GRACE_MS` after the exit, or at `graceMs` where
 * that is sooner, where the pipe git printed to is still open or a process of
 * the group still runs. The first signal is never SIGKILL, since a git killed by it in the middle of a
 * commit leaves `index.lock`, and every later git that writes the index
 * fails until a person removes it. The SIGKILL follows, since a hook that
 * ignores SIGTERM outlives git. An ended git is over once it has exited and
 * the SIGKILL was sent, since a process that left git's group, such as one in
 * a session of its own, can hold the pipe open past both signals. A git that
 * is not ended is over when the pipe closes, which is when all it printed
 * has arrived. `done` is called once.
 *
 * The daemon's close ends a git that still runs some seconds after the close
 * began, and one that started after that, once it ran for `LATE_GIT_MS`, as
 * the limit does, and says `endedAtClose` of it. It leaves a git that deletes
 * a worktree's files to its own limit: a `git worktree remove`, and a
 * `git worktree add` that was ended and takes back what it wrote.
 *
 * Git is given what
 * `git-past-settings.ts` and `submodule-pointers.ts` state for its command
 * beside `args`, and what `startingOf` gave.
 */
function begin(args: readonly string[], options: Omit<Start, "env"> & Starting, done: (over: Over) => void): void {
  const { input, ended } = options;
  const child = spawn("git", [...options.first, ...pastSettings(namingPointers(args))], { cwd: options.cwd, detached: true, stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"], ...(options.env === undefined ? {} : { env: options.env }) }) as ChildProcessByStdio<Writable | null, Readable, Readable>;
  // A git that exits before it read all of its input closes the pipe, and its exit code says why.
  child.stdin?.on("error", () => undefined);
  child.stdin?.end(input);
  let why: string | null = null;
  let error: Error | null = null;
  let code: number | null = null;
  let by: NodeJS.Signals | null = null;
  let ending = false;
  let exited = false;
  let exitedFirst = false;
  let killed = false;
  let settled = false;
  let grace: NodeJS.Timeout | undefined;
  let killAt = 0;
  /** Sends the group a signal, or none where 0 is given, and gives whether a process of it took it. */
  const signal = (name: NodeJS.Signals | 0): boolean => {
    if (child.pid === undefined) return false;
    try {
      // The negative id names the group git leads. While a process of the group runs, the id names no other group.
      return process.kill(-child.pid, name);
    } catch {
      // The group is gone already.
      return false;
    }
  };
  const settle = (): void => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    clearTimeout(grace);
    ended?.removeEventListener("abort", onEnded);
    over();
    done({ stdout: Buffer.concat(stdout.chunks), stderr: Buffer.concat(stderr.chunks), code, signal: by, ended: why, exitedFirst, error });
  };
  /** Sets the time the ended group is sent SIGKILL: in `waitMs`, and no later than `killAt`. */
  const killIn = (waitMs: number): void => {
    clearTimeout(grace);
    grace = setTimeout(() => {
      killed = true;
      signal("SIGKILL");
      // Git has exited where only what it started holds the pipe, and that may be a process outside the group.
      if (exited) settle();
    }, Math.max(0, Math.min(waitMs, killAt - Date.now())));
  };
  const end = (): void => {
    if (settled || ending) return;
    ending = true;
    exitedFirst = exited;
    signal("SIGTERM");
    killAt = Date.now() + options.graceMs;
    killIn(exited ? COMMIT_END_GRACE_MS : options.graceMs);
  };
  const endAs = (reason: string): void => {
    if (settled || ending) return;
    why = reason;
    end();
  };
  const kept = (name: "stdout" | "stderr"): { chunks: Buffer[]; bytes: number } => {
    const held: { chunks: Buffer[]; bytes: number } = { chunks: [], bytes: 0 };
    // A git that did not start for want of a file descriptor has no pipes, and its `error` event says why.
    (child[name] as Readable | undefined)?.on("data", (chunk: Buffer) => {
      if (held.bytes >= options.keep && !options.whole) return;
      const room = options.keep - held.bytes;
      held.bytes += chunk.length;
      if (!options.whole || chunk.length <= room) held.chunks.push(chunk);
      else if (error === null) {
        held.chunks.push(chunk.subarray(0, room));
        error = Object.assign(new RangeError(`${name} maxBuffer length exceeded`), { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" });
        end();
      }
    });
    return held;
  };
  const stdout = kept("stdout");
  const stderr = kept("stderr");
  const name = commandOf(args);
  const late = readsEnded() && name !== REMOVES && options.waitMs > LATE_GIT_MS;
  const timer = setTimeout(
    () => {
      if (late) endedLate(name);
      endAs(late ? endedAtClose(args) : options.overdue);
    },
    late ? LATE_GIT_MS : Math.max(0, options.waitMs),
  );
  const over = begins({ name, deletes: () => name === REMOVES || (name === MAKES && ending), end: () => endAs(endedAtClose(args)), kill: () => void signal("SIGKILL") });
  const onEnded = (): void => endAs(options.aborted);
  ended?.addEventListener("abort", onEnded, { once: true });
  child.on("error", (failed) => {
    error = failed;
    settle();
  });
  child.on("exit", (exitCode, exitSignal) => {
    exited = true;
    code = exitCode;
    by = exitSignal;
    if (killed) settle();
    else if (ending) killIn(COMMIT_END_GRACE_MS);
  });
  const closed = (): void => {
    if (settled) return;
    // A process of an ended git's group that holds no pipe is still to end, by the SIGTERM or by the SIGKILL.
    if (ending && !killed && signal(0)) setTimeout(closed, GROUP_POLL_MS);
    else settle();
  };
  child.on("close", closed);
}

/**
 * A runner of the git commands of one act under its bounds, which
 * starts each git in the folder given and gives what `BoundedGit` states.
 * The limit is counted from the call that makes the runner, so the commands
 * it runs share it. Each git is started and ended as `start` states, where
 * the limit passes or `ended` fires while it runs. A git whose turn comes
 * after `ended` fired is not started, nor is one `holds` gives a reason
 * against, which it then gives as why it was ended, and one whose turn comes
 * after the limit is ended as it starts. A git given `as` runs with that
 * environment and those hooks in the place of the act's.
 */
export function commitRunner(bounds: CommitBounds = {}): (folder: string, args: string[], input?: string, as?: Pick<Start, "env" | "hooks">) => Promise<BoundedGit> {
  const limitMs = bounds.limitMs ?? COMMIT_LIMIT_MS;
  const until = Date.now() + limitMs;
  const { ended, env, holds, aborted = () => "the commit was ended", graceMs = COMMIT_END_GRACE_MS } = bounds;
  return async (cwd, args, input, as = { env, hooks: bounds.hooks }) => {
    const run: Start = { cwd, input, waitMs: until - Date.now(), overdue: overdue(args, limitMs), ended, aborted: aborted(args), graceMs, keep: COMMIT_PRINTED_CHARS, whole: false, ...as };
    // The hooks are read before `holds` is asked, so nothing stands between its answer and git's start.
    const given = ended?.aborted ? null : await startingOf(args, run);
    const held = (await holds?.(cwd)) ?? null;
    if (held !== null) return { code: null, said: "", ended: held };
    if (given === null || ended?.aborted) return { code: null, said: "", ended: aborted(args) };
    const over = "over" in given ? given.over : await new Promise<Over>((done) => begin(args, { ...run, ...given, waitMs: until - Date.now() }, done));
    const stderr = over.error?.message ?? over.stderr.toString("utf8");
    return { code: over.code, said: `${stderr}${over.stdout.toString("utf8")}`.trim(), ended: over.ended };
  };
}

/** Where and how `execGit` runs git: the options of `execFile` by the same names, but `input`, the text git reads on its input, `limitMs`, `gitLimitMs` where none is given, and `hooks`, as `CommitBounds.hooks` states `given`. */
interface ExecOptions {
  cwd: string;
  env?: NodeJS.ProcessEnv;
  maxBuffer?: number;
  input?: string;
  limitMs?: number;
  hooks?: "given";
}

/** Why a git of `execGit` failed: its message; its exit code, null where a signal ended it, or the name of the error of a git that did not start or that printed more than `maxBuffer` bytes; and `ended` where the limit or the daemon's close ended it, so what it was asked is not known. */
type ExecError = Error & { code: number | string | null; ended?: true };

/**
 * Runs one git in a folder under a limit, and gives `done` what `execFile`
 * gives its callback: null or why git failed, and what it printed. Git runs
 * as `start` states, so git and what it started are ended at the limit.
 * A git ended so gives no output, and the sentence that names the command
 * and the limit, or the daemon's close where that ended it, both as its error's message and as what it wrote to its
 * error output, so a caller that reads either says it. A git that had exited
 * by itself by then, where a program it started still held its pipe, gives
 * what it gave.
 */
export function execGit(args: readonly string[], options: ExecOptions & { encoding: "utf8" }, done: (error: ExecError | null, stdout: string, stderr: string) => void): void;
export function execGit(args: readonly string[], options: ExecOptions & { encoding: "buffer" }, done: (error: ExecError | null, stdout: Buffer, stderr: Buffer) => void): void;
export function execGit(args: readonly string[], options: ExecOptions & { encoding: "utf8" | "buffer" }, done: ((error: ExecError | null, stdout: string, stderr: string) => void) | ((error: ExecError | null, stdout: Buffer, stderr: Buffer) => void)): void {
  const limitMs = options.limitMs ?? gitLimitMs();
  const give = (error: ExecError | null, stdout: Buffer, stderr: Buffer): void => {
    if (options.encoding === "buffer") (done as (error: ExecError | null, stdout: Buffer, stderr: Buffer) => void)(error, stdout, stderr);
    else (done as (error: ExecError | null, stdout: string, stderr: string) => void)(error, stdout.toString("utf8"), stderr.toString("utf8"));
  };
  const over = ({ stdout, stderr, code, ended, exitedFirst, error }: Over): void => {
    if (error !== null) return give(Object.assign(error, { code: (error as NodeJS.ErrnoException).code ?? null }), stdout, stderr);
    if (ended !== null && !exitedFirst) return give(Object.assign(new Error(ended), { code: null, ended: true as const }), Buffer.alloc(0), Buffer.from(ended));
    give(code === 0 ? null : Object.assign(new Error(`Command failed: git ${args.join(" ")}\n${stderr.toString("utf8")}`), { code }), stdout, stderr);
  };
  // A git the system refuses to start, as with an environment that holds a null byte, throws, and is told as one that did not start.
  start(args, { cwd: options.cwd, input: options.input, env: options.env, waitMs: limitMs, overdue: overdue(args, limitMs), aborted: "", graceMs: COMMIT_END_GRACE_MS, keep: options.maxBuffer ?? PRINTED_BYTES, whole: true, hooks: options.hooks }).then(over, (error: unknown) =>
    over({ ...unstarted("", null, null), error: error instanceof Error ? error : new Error(String(error)) }),
  );
}

/** Runs git in `cwd` with `input` on its standard input, and gives its exit code and what it printed, under the limit `execGit` states: a git ended at it gives no exit code, and says so as its error output. `env` is git's environment, the daemon's own where none is given. The reading of the paths to copy (`included-paths.ts`), the restore of an archive (`worktree-archive.ts`) and the read of what an index passes over (`index-copy.ts`) run it. */
export function gitWith(cwd: string, args: string[], input: string, env?: NodeJS.ProcessEnv): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    execGit(args, { cwd, encoding: "utf8", maxBuffer: Infinity, input, env }, (error, stdout, stderr) => {
      // A code that is no number is the name of why git did not start, which its message says.
      if (typeof error?.code === "string") resolve({ code: null, stdout, stderr: error.message });
      else resolve({ code: error === null ? 0 : error.code, stdout, stderr });
    });
  });
}
