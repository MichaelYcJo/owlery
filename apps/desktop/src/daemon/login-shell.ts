// How the daemon hands a line to the person's login shell, which `SHELL`
// names and `/bin/zsh` stands for where it is not set, and the `PATH` that
// shell gives. The lookup of `claude` (`claude-in-shell.ts`), the read of the
// `PATH`, a Claude Code pane and a setup's pane (`hooks.ts`) and a ready
// worktree's setup (`ready-setup-run.ts`) start their line here and nowhere
// else. The pane that opens the shell alone hands it no line
// (`pty.ts#loginShell`). The lines are written for a POSIX shell, so a shell
// that is not known as one reads its own configuration and is then replaced
// by `/bin/sh`, which runs the line with what the shell exports
// (docs/architecture.md, "Agent adapters").
import { spawn } from "node:child_process";
import { basename } from "node:path";
import type { Readable } from "node:stream";
import { homeFolder } from "./credential-places";
import { noGhSays } from "./gh-on-path";
import { terminalEnv } from "./pty";

/** The shells a POSIX line is handed to as it stands, by the last part of the shell's path. */
const POSIX_SHELLS = new Set(["zsh", "bash", "sh", "ksh", "dash", "mksh", "yash"]);

/** The shells that take `-l` beside no other option, so their name is what makes them login shells. */
const LOGIN_BY_NAME = new Set(["tcsh", "csh"]);

/** The variable that carries the line through a shell that is no POSIX shell, unset before the line runs. */
export const LINE_VARIABLE = "OWLERY_SHELL_LINE";

/**
 * What a shell that is no POSIX shell ends its own line with: it is replaced
 * by `/bin/sh`, which takes the line out of the environment and is replaced
 * by the `/bin/sh` that runs it, so the line runs in the process the shell
 * was started as and in a shell that holds nothing of this. The quoted text
 * holds no `'`, no `!`, no backslash and no line end, which fish, tcsh and
 * nushell each read otherwise inside single quotes.
 */
const THROUGH_SH = `exec /bin/sh -c 'set -- "$${LINE_VARIABLE}"; unset ${LINE_VARIABLE}; exec /bin/sh -c "$1"'`;

/** How a line is started: the program, its words, and what its environment gains. */
export interface ShellStart {
  command: string;
  args: string[];
  env: Record<string, string>;
}

/** The person's login shell, as each sentence names it. */
export function shellOf(env: NodeJS.ProcessEnv): string {
  return env.SHELL || "/bin/zsh";
}

/** The kind of a login shell: the last part of its path. */
export function kindOf(shell: string): string {
  return basename(shell);
}

/**
 * How `line`, written for a POSIX shell, is started in the person's
 * interactive login shell, so it finds the `PATH` and the names their
 * profile sets as it would in a terminal. `first` is what a shell that is no
 * POSIX shell runs before it hands the line on, written in its own words and
 * ending in its own separator; a POSIX shell is given the line alone. tcsh
 * and csh refuse `-l` beside another option, so `/bin/bash` starts them under
 * the name that makes them login shells, and is replaced by them; `-p` keeps
 * that bash from reading a file or a function its environment names.
 */
export function inLoginShell(env: NodeJS.ProcessEnv, line: string, first = ""): ShellStart {
  const shell = shellOf(env);
  const kind = kindOf(shell);
  if (POSIX_SHELLS.has(kind)) return { command: shell, args: ["-l", "-i", "-c", line], env: {} };
  const words = `${first}${THROUGH_SH}`;
  if (LOGIN_BY_NAME.has(kind)) return { command: "/bin/bash", args: ["-p", "-c", 'exec -a "$1" "$2" -i -c "$3"', "owlery", `-${kind}`, shell, words], env: { [LINE_VARIABLE]: line } };
  return { command: shell, args: ["-l", "-i", "-c", words], env: { [LINE_VARIABLE]: line } };
}

/**
 * The command a person types in a terminal to see whether their login shell
 * runs a line as Owlery asks it: the shell reads the files `inLoginShell` has
 * it read, with no terminal on its input and its output, and is replaced by
 * another program where Owlery's line has it replaced. It prints `ok` where
 * the shell runs the line, and also where Owlery's shell does not run one for
 * want of a variable the person's terminal sets, such as `TMUX`: the command
 * runs with that terminal's environment.
 */
export function tryLine(shell: string): string {
  const kind = kindOf(shell);
  if (LOGIN_BY_NAME.has(kind)) return `echo | /bin/bash -c 'exec -a -${kind} ${shell} -i -c "exec /bin/echo ok"' | cat`;
  return `echo | ${shell} -l -i -c '${POSIX_SHELLS.has(kind) ? "" : "exec /bin/"}echo ok' | cat`;
}

/** How a start of the login shell ended. */
export interface ShellEnd {
  /** The end of what the shell printed, at least its last `SHELL_CHARS` characters and at most twice as many. Of a shell that ran past its limit it is the whole lines it had printed until then, since a line the limit cut may be half a value. */
  stdout: string;
  code: number | null;
  signal: NodeJS.Signals | null;
  /** Whether the shell still ran at its limit and was signalled to end, or no shell was started since an earlier one still stands. */
  overdue: boolean;
  /** Whether the shell, or the earlier one in whose place none was started, still ran after SIGKILL. */
  standing: boolean;
  /** The system's error where no shell started, and null otherwise. */
  unstarted: string | null;
}

/** How much of the end of what a shell printed is kept, in a string's characters. The lookups' marked lines are the last a shell prints but for what its files print as it ends. */
export const SHELL_CHARS = 1_000_000;

/** How long after SIGTERM the shell's group is sent SIGKILL, in milliseconds: an interactive zsh, bash, tcsh and csh ignore SIGTERM, and a git a shell file waits for has to clean up (`bounded-git.ts`). */
const SHELL_GRACE_MS = 500;

/** How long after SIGKILL the system has to tell the shell's end before the shell is given up, in milliseconds: the end of a zsh was told within 10 on the owner's Mac (run 2027-01-01), and a machine under load takes longer. */
const SHELL_KILLED_MS = 2000;

/** The shells given up while they still ran, each by its login shell's path with the whole lines it had printed by its limit, until the system tells its end. */
const standing = new Set<{ shell: string; stdout: string }>();

/**
 * Runs a start of the login shell in the person's home folder, with nothing on
 * its input, so no file of the folder the app was started in takes part
 * (`credential-places.ts#homeFolder`). The shell leads
 * a session and a group of its own, and at the limit that group is ended, so
 * a program its files wait for ends with it. The group is signalled only
 * while the shell still runs, since only then does its number surely name the
 * shell's own group. So a program goes on that left the group, as an agent
 * that serves the person's terminals does, that an ended shell left behind,
 * or that outlives SIGTERM where the shell does not. What the shell prints
 * after its limit is not kept, since it then went on without what was ended.
 *
 * macOS can hold a process past SIGKILL while a disk or a network folder it
 * reads does not answer. Such a shell is given up, so nothing waits for it, and
 * until the system tells its end a further ask of the same login shell is
 * answered at once with what that shell had printed, and starts none, since it
 * would leave one more process that nothing can end. An ask that began before then has a shell of its own.
 */
export function askShell(start: ShellStart, env: NodeJS.ProcessEnv, timeoutMs: number): Promise<ShellEnd> {
  const shell = shellOf(env);
  const held = [...standing].filter((one) => one.shell === shell);
  if (held.length > 0) return Promise.resolve({ stdout: held.map((one) => one.stdout).join(""), code: null, signal: null, overdue: true, standing: true, unstarted: null });
  return new Promise((resolve) => {
    const child = spawn(start.command, start.args, { cwd: homeFolder(env), env: { ...terminalEnv(env), ...start.env }, detached: true, stdio: ["ignore", "pipe", "ignore"] });
    let stdout = "";
    let overdue = false;
    let kill: NodeJS.Timeout | undefined;
    // A process with no file descriptor left is given a child with no output at all, whose error is told a turn later.
    const output = child.stdout as Readable | undefined;
    output?.setEncoding("utf8").on("data", (text: string) => {
      if (overdue) return;
      stdout += text;
      if (stdout.length > 2 * SHELL_CHARS) stdout = stdout.slice(-SHELL_CHARS);
    });
    /** The shell's id while the shell runs, by what the system told of it. */
    const running = (): number | undefined => (child.exitCode === null && child.signalCode === null ? child.pid : undefined);
    /** Signals the shell's group while the shell runs, and says whether it ran. */
    const signalled = (name: NodeJS.Signals): boolean => {
      const pid = running();
      if (pid === undefined) return false;
      try {
        // The negative id names the group the shell leads, since it was started detached.
        process.kill(-pid, name);
      } catch {
        // The group is gone already.
      }
      return true;
    };
    const limit = setTimeout(() => {
      overdue = signalled("SIGTERM");
      // A program that goes on may hold the pipe, whose end the shell's end waits for.
      if (!overdue) output?.destroy();
      else
        kill = setTimeout(() => {
          signalled("SIGKILL");
          output?.destroy();
          kill = setTimeout(givenUp, SHELL_KILLED_MS);
        }, SHELL_GRACE_MS);
    }, timeoutMs);
    /** What the shell printed: the whole of it, or the whole lines of it where it ran past its limit. */
    const printed = (): string => (overdue ? stdout.slice(0, stdout.lastIndexOf("\n") + 1) : stdout);
    const end = (unstarted: string | null, stands = false): void => {
      clearTimeout(limit);
      clearTimeout(kill);
      resolve({ stdout: printed(), code: child.exitCode, signal: child.signalCode, overdue, standing: stands, unstarted });
    };
    /** Answers for a shell that outlived SIGKILL, and keeps that it stands until the system tells its end. */
    const givenUp = (): void => {
      if (running() === undefined) return;
      const one = { shell, stdout: printed() };
      standing.add(one);
      child.once("exit", () => standing.delete(one));
      end(null, true);
    };
    child.once("error", (error) => end(error.message));
    child.once("close", () => end(null));
  });
}

/** What a lookup has the login shell print of its `PATH`, on a marked line of its own. */
export const PATH_SCRIPT = `printf '\\n__owlery_path=%s\\n' "$PATH"`;

/** The value of the marked line `__owlery_<name>=` in what a login shell printed, whatever its profile printed around it, or nothing where it printed no such line. */
export function markedLine(printed: string, name: string): string | undefined {
  return new RegExp(`^__owlery_${name}=(.*)$`, "m").exec(printed)?.[1];
}

/** The `PATH` a login shell printed on its marked line, or null where it printed none, an empty one, or the words `$PATH` themselves, as a shell that reads no such name inside quotes does. */
export function printedPath(printed: string): string | null {
  const path = markedLine(printed, "path");
  return path === undefined || path === "" || path === "$PATH" ? null : path;
}

/**
 * The `PATH` the person's interactive login shell prints, as a terminal
 * pane's shell has it, or null where the shell gave none within the wait
 * (`printedPath`). A daemon the app started has the app's `PATH`, and many
 * profiles set theirs only for an interactive shell. The shell is started
 * with a pane's environment. Its exit code is its profile's last word and
 * decides nothing.
 */
export async function loginPath(env: NodeJS.ProcessEnv, timeoutMs = 10_000): Promise<string | null> {
  return printedPath((await askShell(inLoginShell(env, PATH_SCRIPT), env, timeoutMs)).stdout);
}

/** How soon after a read that gave no `PATH` the shell is asked again, in milliseconds: the watch of the pull requests reads it at each of its turns, and a shell that hangs costs each ask its whole wait. */
const ASK_AGAIN_MS = 60_000;

/** The `PATH` of the person's login shell: asked of the shell at the first read and kept for the daemon's life where the shell gave one. Where it gave none, that answer stands for `ASK_AGAIN_MS`, and the first read after it asks again. And what a person is told where no `gh` stands on it. */
export class ShellPath {
  private asked: Promise<string | null> | undefined;
  /** Whether the last ask that ended gave no `PATH`. It stands while a further ask runs. */
  private missing = false;
  /** When the ask `asked` holds ended with no `PATH`, by `now`, and null where it gave one or still runs. */
  private failedAt: number | null = null;

  constructor(
    private readonly env: NodeJS.ProcessEnv,
    private readonly timeoutMs?: number,
    private readonly now: () => number = Date.now,
  ) {}

  read(): Promise<string | null> {
    if (this.failedAt !== null && this.now() - this.failedAt >= ASK_AGAIN_MS) {
      this.failedAt = null;
      this.asked = undefined;
    }
    return (this.asked ??= loginPath(this.env, this.timeoutMs).then((path) => {
      this.missing = path === null;
      this.failedAt = path === null ? this.now() : null;
      return path;
    }));
  }

  /** Why Owlery runs no `gh`, with what it cannot do without it, in the words of `gh-on-path.ts#noGhSays`. `path` is the `PATH` it was looked for on: the login shell's, or, where that shell gave none, the daemon's own, which stands in for it (`gate.ts#gateEnvironment`). */
  noGhSays(path: string | undefined, does: string): string {
    return noGhSays(path, does, this.missing ? shellOf(this.env) : null);
  }
}
