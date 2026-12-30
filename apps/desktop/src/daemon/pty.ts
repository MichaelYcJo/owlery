import * as pty from "node-pty";
import { TerminalInput } from "./terminal-input";

export interface SpawnOptions {
  command: string;
  args: string[];
  cwd: string;
  cols: number;
  rows: number;
  env?: NodeJS.ProcessEnv;
}

// Variables that describe the process the app was started from rather than
// the user's configuration. Electron's own would make a CLI run as Electron's
// Node or lose its console. A Claude Code session's would make a `claude` in
// the pane take itself for that session's child, and they carry the session's
// messaging token. The pane opens a login shell, which restores whatever the
// user set in their own profile.
const INHERITED_ONLY = new Set([
  "ELECTRON_RUN_AS_NODE",
  "ELECTRON_NO_ATTACH_CONSOLE",
  "CLAUDECODE",
  "CLAUDE_PID",
  "CLAUDE_EFFORT",
  "CLAUDE_CODE_ENTRYPOINT",
  "CLAUDE_CODE_EXECPATH",
  "CLAUDE_CODE_PLUGIN_DIRS",
]);
const INHERITED_PREFIXES = ["CLAUDE_CODE_SESSION_", "CLAUDE_CODE_CHILD_", "CLAUDE_CODE_MESSAGING_"];

// The variables a package script gives the app it starts, as
// `pnpm -C apps/desktop start` does. nvm refuses to load while
// `npm_config_prefix` is set, so a login shell in the pane found no `node`.
// The prefixes are lower case, as the scripts spell them, so the user's own
// `PNPM_HOME`, set in their profile, stays.
const SCRIPT_ONLY = new Set(["PNPM_SCRIPT_SRC_DIR", "INIT_CWD", "NODE", "NODE_PATH"]);
const SCRIPT_PREFIXES = ["npm_", "pnpm_"];

function inheritedOnly(key: string): boolean {
  return (
    INHERITED_ONLY.has(key) ||
    INHERITED_PREFIXES.some((prefix) => key.startsWith(prefix)) ||
    SCRIPT_ONLY.has(key) ||
    SCRIPT_PREFIXES.some((prefix) => key.startsWith(prefix))
  );
}

/** `path` without the folders inside a `node_modules` folder, which a package script puts first: a command in the pane would run the app's own copy of a tool before the user's. */
function withoutPackageFolders(path: string): string {
  return path
    .split(":")
    .filter((folder) => !folder.split("/").includes("node_modules"))
    .join(":");
}

/**
 * The environment a terminal pane gives its process: the user's own, without
 * what the process that started the app gave it, with a terminal type, true
 * colour, and a UTF-8 locale where the app inherited none.
 * An app opened from the Finder starts without LANG, and the shell then cannot
 * read or print Korean.
 */
export function terminalEnv(base: NodeJS.ProcessEnv): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(base)) {
    if (value !== undefined && !inheritedOnly(key)) env[key] = value;
  }
  if (env.PATH !== undefined) env.PATH = withoutPackageFolders(env.PATH);
  env.TERM = "xterm-256color";
  env.COLORTERM = "truecolor";
  if (!env.LANG) env.LANG = "en_US.UTF-8";
  return env;
}

/** The user's login shell, which the pane opens so their CLIs run as they do in a terminal. */
export function loginShell(env: NodeJS.ProcessEnv): { command: string; args: string[] } {
  return { command: env.SHELL || "/bin/zsh", args: ["-l"] };
}

/** What a person reads where the system refused to start a process, as at its limit on processes or on terminals, which node-pty tells as `posix_spawnp failed.` whatever the cause; any other error's own words. */
function refusedSays(error: unknown): string {
  const words = error instanceof Error ? error.message : String(error);
  return words === "posix_spawnp failed." ? "The system started no process (posix_spawnp failed). Too many processes or terminals may be open. Close some, and try again." : words;
}

/** One process running in a pseudo-terminal, as one terminal pane shows it. */
export class TerminalSession {
  private readonly input: TerminalInput;
  /** Whether the terminal has closed, which comes before the exit is told. Its descriptor's number may be another file's from then on. */
  private readonly closed: () => boolean;
  private wasKilled = false;

  private constructor(private readonly proc: pty.IPty) {
    // Members node-pty's types do not name. The library destroys the socket as it closes the descriptor, on this thread.
    const { fd, _socket } = proc as unknown as { fd: number; _socket: { destroyed: boolean } };
    this.closed = () => _socket.destroyed;
    this.input = new TerminalInput({ fd, closed: this.closed });
  }

  /** Starts the command in a terminal of its own. It throws where no process starts, with a sentence each caller shows a person as it is (`refusedSays`). */
  static spawn(options: SpawnOptions): TerminalSession {
    let proc: pty.IPty;
    try {
      proc = pty.spawn(options.command, options.args, {
        name: "xterm-256color",
        cwd: options.cwd,
        cols: options.cols,
        rows: options.rows,
        env: terminalEnv(options.env ?? process.env),
      });
    } catch (error) {
      throw new Error(refusedSays(error), { cause: error });
    }
    return new TerminalSession(proc);
  }

  get pid(): number {
    return this.proc.pid;
  }

  onData(listener: (data: string) => void): void {
    this.proc.onData(listener);
  }

  /** Whether `kill` has signalled the process. A program that catches the signal can still exit with a code of its own. A kill that comes once the process has ended by itself, and before its exit is told, reads as true too. */
  get killed(): boolean {
    return this.wasKilled;
  }

  /** Calls `listener` at the process's end with its exit code and the signal that ended it, 0 where none did. A process a signal ended reports the code 0. */
  onExit(listener: (exitCode: number, signal: number) => void): void {
    this.proc.onExit(({ exitCode, signal }) => listener(exitCode, signal ?? 0));
  }

  /** Hands the process the input the window sent, such as what a person typed, in the order of the calls, through the session's own queue and not node-pty's write (`terminal-input.ts`). Once the terminal has closed it writes nothing. */
  write(data: string): void {
    this.input.write(data);
  }

  /** Gives the terminal the size of its pane. Once the terminal has closed it sets none, as node-pty throws on such a size, and the throw would end the daemon and every pane with it. */
  resize(cols: number, rows: number): void {
    if (this.closed()) return;
    this.proc.resize(Math.max(1, cols), Math.max(1, rows));
  }

  /**
   * Signals the process, and writes Control-Q, which resumes output a person
   * stopped with Control-S, unless the program set its terminal otherwise
   * (`docs/architecture.md` *Overall layout*). The patch of node-pty
   * (`patches/`) makes a pane's process wait at its end until its output is
   * read, and a stopped terminal gives a reader none, so without the resume a
   * process with output left would not end.
   *
   * The byte goes through the queue of what a person typed, so it is written
   * within this call where no key waits and the terminal is not full, and
   * otherwise waits behind the keys that do. No key typed before the kill
   * lands after it. Where the terminal closes before it has taken them, or a
   * write fails for another reason than a full terminal, the keys and the
   * byte are dropped.
   */
  kill(): void {
    this.wasKilled = true;
    this.proc.kill();
    this.input.write("\x11");
  }
}
