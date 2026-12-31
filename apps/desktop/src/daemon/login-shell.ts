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
import { execFile } from "node:child_process";
import { basename } from "node:path";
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

/** The command a person types in a terminal to see what their login shell does with a line Owlery starts in it, whose files it reads as `inLoginShell` has it read them: it prints `ok` where the shell runs the line. */
export function tryLine(shell: string): string {
  const kind = kindOf(shell);
  return LOGIN_BY_NAME.has(kind) ? `/bin/bash -c 'exec -a -${kind} ${shell} -i -c "echo ok"'` : `${shell} -l -i -c 'echo ok'`;
}

/** How a login shell that outlives its wait is ended: an interactive zsh, bash, tcsh and csh ignore SIGTERM, and `execFile` answers only once the shell is gone. */
export const SHELL_KILL = "SIGKILL";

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
export function loginPath(env: NodeJS.ProcessEnv, timeoutMs = 10_000): Promise<string | null> {
  const start = inLoginShell(env, PATH_SCRIPT);
  return new Promise((resolve) => {
    execFile(start.command, start.args, { env: { ...terminalEnv(env), ...start.env }, encoding: "utf8", timeout: timeoutMs, killSignal: SHELL_KILL }, (_error, stdout) => {
      resolve(printedPath(stdout));
    }).stdin?.end();
  });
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

  /** Why Owlery runs no `gh`, with what it cannot do without it: none stands on the login shell's `PATH`, or, where that shell gave no `PATH`, on the daemon's own, which stands in for it (`gate.ts#gateEnvironment`). */
  noGhSays(does: string): string {
    if (this.missing) return `the login shell (${shellOf(this.env)}) gave Owlery no PATH, and no gh stands on the PATH Owlery was started with, so Owlery cannot ${does}`;
    return `no gh stands on the PATH of the login shell, so Owlery cannot ${does}; GitHub's CLI is at https://cli.github.com`;
  }
}
