import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server, type Socket } from "node:net";
import { basename, dirname, join } from "node:path";
import type { PaneKind } from "../shared/protocol-sessions";
import type { WorkItemPorts } from "../shared/protocol-work-item";
import { CONFIG_DIR_VARIABLE } from "./adapters/claude-accounts";
import { MEMORY_DIR_VARIABLE, memoryFolderOf } from "./adapters/claude-memory";
import { personsStatusLine, STATUS_LINE_VARIABLE, statusLineOf } from "./adapters/claude-status-line";
import type { PaneCommand, PaneStart } from "./daemon-panes";
import { issueRecordSays } from "./issue-record";
import { inLoginShell, type ShellStart } from "./login-shell";
import { loginShell } from "./pty";
import { portsEnv, withoutPorts } from "./worktree-ports";

/**
 * The Claude Code hook events Owlery listens to: the inbox reads session state
 * from them, the daemon the agents a session started that have not ended
 * (`pane-agents.ts`), and the phone will read the conversation from them
 * (docs/architecture.md, "The phone: the terminal session as a chat").
 */
export const HOOK_EVENTS = [
  "SessionStart",
  "UserPromptSubmit",
  "PreToolUse",
  "PostToolUse",
  "PostToolUseFailure",
  "PermissionRequest",
  "Notification",
  "Stop",
  "StopFailure",
  "SubagentStart",
  "SubagentStop",
] as const;

export interface HookEvent {
  paneId: number;
  name: string;
  payload: Record<string, unknown>;
}

/**
 * How long a hook's command waits, at most, for Owlery to close the
 * connection of its event, in whole seconds as `nc` counts its wait. The
 * session waits for the command, so a listener that holds an event holds the
 * session's step for this long at most.
 */
export const HOOK_WAIT_MS = 2000;

/** What hears each event the hook socket receives. Where it gives a promise, the event's connection stays open until the promise settles, and the hook's command waits for that close for `HOOK_WAIT_MS` at most; whatever else it gives holds nothing. */
export type HookListener = (event: HookEvent) => unknown;

interface CommandHook {
  type: "command";
  command: string;
}
export interface HookSettings {
  hooks: Record<string, { matcher: string; hooks: CommandHook[] }[]>;
}

// The hook sends the pane's id and the event's JSON to Owlery's socket with the
// macOS `nc`, and always exits 0, so a session goes on when Owlery is not there.
// The pane and the socket come from the pane's environment, so one file serves
// every pane. `nc` is given the socket's name from inside the socket's folder,
// because macOS refuses a socket path over 104 bytes and a run folder can be
// longer than that. Where the folder is gone `nc` does not run, so the event
// reaches no socket of the same name in the session's own folder. Once the
// event is sent, `nc` waits for Owlery to close the connection, for
// `HOOK_WAIT_MS` at most, and the session waits for the hook meanwhile
// (`HookServer`).
const RELAY = `{ printf '%s\\n' "$OWLERY_PANE_ID"; cat; } | { cd "\${OWLERY_HOOK_SOCKET%/*}" && /usr/bin/nc -U -w ${String(HOOK_WAIT_MS / 1000)} "\${OWLERY_HOOK_SOCKET##*/}"; } >/dev/null 2>&1 || true`;

/** The hook settings Owlery passes to the `claude` it launches. They add hooks to the user's own settings and change none of theirs; the settings of a pane whose person's status line the daemon read add Owlery's status line command beside them, which replaces the command of the person's `statusLine` and runs it (`claude-status-line.ts`). */
export function hookSettings(): HookSettings {
  const hooks: HookSettings["hooks"] = {};
  for (const event of HOOK_EVENTS) hooks[event] = [{ matcher: "*", hooks: [{ type: "command", command: RELAY }] }];
  return { hooks };
}

/** Writes the hook settings into Owlery's own directory and returns the file's path. */
export function writeHookSettings(dir: string): string {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "claude-hooks.json");
  writeFileSync(file, JSON.stringify(hookSettings(), null, 2), { mode: 0o600 });
  return file;
}

/**
 * Runs `act` with the process's working directory moved into `dir`, and moves
 * it back before returning, whether `act` returned or threw. Nothing else runs
 * in between: `act` is synchronous, and the daemon runs on one thread, as the
 * chain command does. A Unix socket is bound and reached through it by its
 * file name, since macOS refuses a socket path over 104 bytes.
 */
export function inside(dir: string, act: () => void): void {
  const back = process.cwd();
  process.chdir(dir);
  try {
    act();
  } finally {
    process.chdir(back);
  }
}

/** A value as one word of a shell's command line, whatever it holds. */
export function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

/**
 * What a Claude Code pane that carries the owl chain is launched with: the
 * role bundle's folder, the file of the pane's head, and the launcher of the
 * chain command, with the file of the direct head beside them, which a pane
 * of a work item on the direct route carries in their place (`DirectHead`).
 * `pane-chain.ts` writes the three files and says which folder carries the
 * chain.
 */
export interface PaneChain {
  bundleDir: string;
  headFile: string;
  launcher: string;
  directHeadFile: string;
}

/** What a Claude Code pane of a work item on the direct route carries in a folder on the owl chain: the file of the direct head alone, and no bundle and no chain command. */
export interface DirectHead {
  headFile: string;
  bundleDir?: never;
  launcher?: never;
}

/** What a Claude Code pane carries: the owl chain, or the direct head. */
export type PaneCarried = PaneChain | DirectHead;

/**
 * The command of a Claude Code pane: the user's interactive login shell, as
 * `login-shell.ts#inLoginShell` starts a line in it, so `claude` is found on
 * the PATH their profile sets, replaced by `claude` with Owlery's hook
 * settings. With `cli`, the file an alias of theirs names for `claude`
 * (`claude-in-shell.ts`), that file is started in place of the name, since
 * the line runs no alias. The pane ends when `claude` does. Where the pane
 * carries the owl chain, `claude` loads the role bundle as a plugin of this
 * session alone and appends the pane's head to its system prompt. Both reach
 * it on its command line, so no settings file of the person's is written.
 * With `continueLatest`, `claude` starts on the latest conversation of the
 * folder the pane runs in, which Claude Code chooses, and ends at once where
 * the folder holds none. With `accountDir`, the folder of the pane's
 * account, `claude` is started through `env` with that folder as its config
 * folder: the variable is set in the command, after the login profile ran,
 * because a profile that exports its own replaces a value of the pane's
 * environment. Without it no config folder is set, and `claude` reads the
 * folder the shell gives it. With `memoryDir`, the folder that holds the
 * real `projects` of the config folder the pane's `claude` reads, as
 * `claude-memory.ts#memoryFolderOf` judges it from that config folder and
 * the folder the pane opens in, `env` also sets `MEMORY_DIR_VARIABLE`
 * to it, after the config folder's variable where there is one, so a write
 * of the session's auto-memory asks nobody. Where neither is given, `claude`
 * is started with no `env`. With `resume`, the id of a conversation,
 * `claude` starts on that conversation, and the command ends with it in place of
 * `--continue`, since the two choose a conversation each. A pane that
 * carries the direct head alone appends that head to its system prompt and
 * loads no bundle. With `told`, the paragraph of the issue's record a pane
 * of a work item made from an issue is told (`issue-record.ts#issueRecordSays`),
 * `claude` appends that paragraph to its system prompt after the head where
 * the pane carries one, and the conversation's option comes after it.
 */
export function claudePaneCommand(env: NodeJS.ProcessEnv, settingsFile: string, continueLatest = false, chain: PaneCarried | null = null, accountDir: string | null = null, resume: string | null = null, told: string | null = null, memoryDir: string | null = null, cli: string | null = null): ShellStart {
  const set = [...(accountDir === null ? [] : [`${CONFIG_DIR_VARIABLE}=${shellQuote(accountDir)}`]), ...(memoryDir === null ? [] : [`${MEMORY_DIR_VARIABLE}=${shellQuote(memoryDir)}`])];
  const under = set.length === 0 ? "" : `env ${set.join(" ")} `;
  const bundle = chain?.bundleDir === undefined ? "" : ` --plugin-dir ${shellQuote(chain.bundleDir)}`;
  const carried = chain === null ? "" : `${bundle} --append-system-prompt-file ${shellQuote(chain.headFile)}`;
  const paragraph = told === null ? "" : ` --append-system-prompt ${shellQuote(told)}`;
  const conversation = resume !== null ? ` --resume ${shellQuote(resume)}` : continueLatest ? " --continue" : "";
  return inLoginShell(env, `exec ${under}${cli === null ? "claude" : shellQuote(cli)} --settings ${shellQuote(settingsFile)}${carried}${paragraph}${conversation}`);
}

/**
 * The names of the variables a pane's command sets for that one pane, which
 * `paneCommands` and `setupPaneCommand` read here and nowhere else: its id,
 * the hook socket it reports to, the runner of heavy commands where the
 * daemon wrote one, on the owl chain the chain command, the work item's base
 * and its route, the memory folder a Claude Code pane's command line
 * sets for `claude` (`claudePaneCommand`), and the person's status line
 * command a Claude Code pane carries with the account it was launched
 * under (`claude-status-line.ts`). A process started in an Owlery
 * pane holds the pane's, so a daemon, and the broad gate's command, started
 * there takes none of them from its own environment
 * (`withoutPaneVariables`): a pane holds them only where its own command
 * sets them, so a `claude` such a daemon starts under another config folder
 * keeps its memory under that folder's own judgment. The run folder is the
 * daemon's, set by the app that starts it, and stays. So does
 * `CONFIG_DIR_VARIABLE`, which a shell's command sets where the pane's
 * account names a folder: a person may set it in their own environment, and
 * under System default Owlery leaves it as they set it. The ports of the
 * pane's work item are dropped beside them (`worktree-ports.ts#withoutPorts`),
 * so a daemon started in a pane gives its own panes none of that pane's.
 */
export const PANE_VARIABLES = { id: "OWLERY_PANE_ID", hookSocket: "OWLERY_HOOK_SOCKET", runner: "OWLERY_RUN", chain: "OWLERY_CHAIN", base: "OWLERY_BASE", route: "OWLERY_ROUTE", memory: MEMORY_DIR_VARIABLE, statusLine: STATUS_LINE_VARIABLE, statusLineAccount: "OWLERY_STATUS_LINE_ACCOUNT" } as const;

/** `env` without the variables of the pane a process was started from (`PANE_VARIABLES`) and without the ports of that pane's work item (`worktree-ports.ts#withoutPorts`). */
export function withoutPaneVariables<T extends NodeJS.ProcessEnv | Record<string, string>>(env: T): T {
  const kept = withoutPorts(env);
  for (const name of Object.values(PANE_VARIABLES)) delete kept[name];
  return kept;
}

/**
 * The daemon's `commandFor`: a pane's command by its kind, with the pane's id
 * and the hook socket in its environment, where the hook command reads both.
 * A Claude Code pane continues where the start asks it, and resumes the
 * conversation the start names, and a shell does neither.
 * `carries` says what a Claude Code pane of a start carries of the owl
 * chain, so this module reads no repository itself, and the person's
 * settings only through `claude-status-line.ts#personsStatusLine`, below. A
 * pane that carries the chain also holds the launcher of the chain
 * command in `OWLERY_CHAIN`, the work item's base in `OWLERY_BASE` where
 * the start names one, and the person's answer on the work item's route in
 * `OWLERY_ROUTE` where the start names one, as one line of JSON that
 * `chain/routing.ts#routeAnswerOf` reads, with `"in":"pane"` where the person
 * gave it in a Claude Code pane. A pane that carries the direct head holds
 * none of the three. Where the start names the record of the issue its work
 * item was made from, a Claude Code pane is told the record's paragraph
 * (`issue-record.ts#issueRecordSays`), whatever it carries of the chain.
 * A Claude Code pane takes `statusLineFile`, where the daemon wrote one,
 * where the person's own status line command is read for the start's
 * config folder, folder and main checkout
 * (`claude-status-line.ts#personsStatusLine`), and
 * then holds that command in `STATUS_LINE_VARIABLE`, or no such variable
 * where the person keeps none, and the id of the account the start names in
 * `PANE_VARIABLES.statusLineAccount`, which Owlery's command sends with each
 * JSON, or no such variable where the start names none; every other Claude
 * Code pane takes `settingsFile`. A shell is asked nothing, carries nothing
 * and is told nothing, in whatever folder it opens. Where the start
 * names the folder of the pane's account, a Claude Code pane is given it in
 * its command (`claudePaneCommand`) and a shell in its environment, so a
 * `claude` the person types there takes it unless their profile sets its
 * own. Under System default neither is given an account's folder. Where the start
 * names the config folder a Claude Code pane's `claude` reads, the pane's
 * command is also given the folder that holds that folder's real
 * `projects`, read at this launch, where `claude-memory.ts#memoryFolderOf`
 * names one for that config folder and the folder the pane opens in, and a
 * shell is given none. Where the daemon
 * wrote the runner of heavy commands (`pane-chain.ts#writeRunner`), a shell
 * and a Claude Code pane hold its path in `OWLERY_RUN`, as a worktree setup
 * pane does (`setupPaneCommand`); a sign-in pane, which runs the command its
 * account's login gives, holds none. Where the start names the ports the
 * work item holds, a shell and a Claude Code pane hold them as
 * `worktree-ports.ts#portsEnv` names them, as a worktree setup pane does; a
 * sign-in pane, which belongs to no work item, holds none. `aliasedCli`
 * gives, at each launch, the file an alias of the person's names for `claude`
 * (`adapters/adapter.ts#RoleAdapter.aliasedCli`), or null, and a Claude Code
 * pane then starts `claude` by its name.
 */
export function paneCommands(env: NodeJS.ProcessEnv, settingsFile: string, socketPath: string, carries: (start: PaneStart) => PaneCarried | null = () => null, runner: string | null = null, statusLineFile: string | null = null, aliasedCli: () => string | null = () => null): (kind: PaneKind, id: number, start: PaneStart) => PaneCommand {
  return (kind, id, start) => {
    const carried = kind === "claude" ? carries(start) : null;
    const person = kind === "claude" && statusLineFile !== null ? personsStatusLine(start.configDir ?? null, start.folder, start.mainCheckout ?? null) : null;
    const settings = person === null || statusLineFile === null ? settingsFile : statusLineFile;
    const chain = carried?.launcher === undefined ? null : carried;
    const account: Record<string, string> = kind === "claude" || start.accountDir === null ? {} : { [CONFIG_DIR_VARIABLE]: start.accountDir };
    const route = start.route ?? null;
    const told = start.issueRecord === undefined ? null : issueRecordSays(start.issueRecord.number, start.issueRecord.path);
    const memory = kind === "claude" ? memoryFolderOf(start.configDir ?? null, start.folder).folder : null;
    const opened: ShellStart = kind === "claude" ? claudePaneCommand(env, settings, start.continueLatest, carried, start.accountDir, start.resume ?? null, told, memory, aliasedCli()) : { ...loginShell(env), env: {} };
    return {
      ...opened,
      env: {
        ...opened.env,
        [PANE_VARIABLES.id]: String(id),
        [PANE_VARIABLES.hookSocket]: socketPath,
        ...(person === null || person.command === null ? {} : { [PANE_VARIABLES.statusLine]: person.command }),
        ...(person === null || start.accountId === undefined ? {} : { [PANE_VARIABLES.statusLineAccount]: String(start.accountId) }),
        ...runnerEnv(runner),
        ...portsEnv(start.ports ?? null),
        ...account,
        ...(chain === null ? {} : { [PANE_VARIABLES.chain]: chain.launcher, ...(start.base === null ? {} : { [PANE_VARIABLES.base]: start.base }), ...(route === null ? {} : { [PANE_VARIABLES.route]: JSON.stringify({ route: route.route, destination: route.destination, answered: route.answered, ...(route.in === "pane" ? { in: route.in } : {}) }) }) }),
      },
    };
  };
}

/**
 * The command of a setup pane: the command the setup runs, the person's own
 * or the one a repository's `.worktreesetup` holds, passed whole to the user's interactive login shell, as a Claude Code
 * pane's command is (`login-shell.ts#inLoginShell`), so it finds the PATH
 * their profile sets. It is a line for a POSIX shell: a login shell of
 * another kind hands it to `/bin/sh`. The pane ends when the command does. Its
 * environment holds the pane's id, the runner of heavy commands where
 * the daemon wrote one, so a repository's setup can wait its turn, and the
 * ports the work item holds where it holds a block
 * (`worktree-ports.ts#portsEnv`), so a setup can write them where the
 * repository's server reads its port.
 */
export function setupPaneCommand(env: NodeJS.ProcessEnv, command: string, id: number, runner: string | null = null, ports: WorkItemPorts | null = null): PaneCommand {
  const start = inLoginShell(env, command);
  return { ...start, env: { ...start.env, [PANE_VARIABLES.id]: String(id), ...runnerEnv(runner), ...portsEnv(ports) } };
}

/** What a pane's environment holds of the runner of heavy commands: its path in `OWLERY_RUN`, or nothing where the daemon wrote none. */
function runnerEnv(runner: string | null): Record<string, string> {
  return runner === null ? {} : { [PANE_VARIABLES.runner]: runner };
}

/** Reads the pane's id on the first line and the hook's JSON after it; anything else is no event. */
export function parseEvent(text: string): HookEvent | undefined {
  const newline = text.indexOf("\n");
  if (newline < 0) return undefined;
  const paneId = Number.parseInt(text.slice(0, newline), 10);
  let payload: unknown;
  try {
    payload = JSON.parse(text.slice(newline + 1));
  } catch {
    return undefined;
  }
  if (!Number.isInteger(paneId) || typeof payload !== "object" || payload === null || Array.isArray(payload)) return undefined;
  const record = payload as Record<string, unknown>;
  const name = typeof record.hook_event_name === "string" ? record.hook_event_name : "unknown";
  return { paneId, name, payload: record };
}

/**
 * The listener the daemon's process gives its hook socket: it hands each
 * event to the daemon (`daemon.ts#Daemon.agentEvent`) and gives back what
 * the daemon gives, so the prompt's connection waits for its start
 * snapshot. With `log`, it writes each event's pane, name and field names,
 * and no value, since a hook's values carry the person's prompts.
 */
export function eventsTo(daemon: { agentEvent(paneId: number, name: string, payload: Record<string, unknown>): Promise<void> | undefined }, log?: (line: string) => void): HookListener {
  return ({ paneId, name, payload }) => {
    log?.(`hook pane=${String(paneId)} ${name} ${Object.keys(payload).sort().join(",")}`);
    return daemon.agentEvent(paneId, name, payload);
  };
}

/** What hears each status line's JSON the hook socket receives from a Claude Code pane's status line command (`claude-status-line.ts#statusLineCommand`), with the pane's id and the id of the account the pane's process was launched under, or null where the send names none. Nothing it gives holds the connection. */
export type StatusLineListener = (paneId: number, accountId: number | null, json: Record<string, unknown>) => void;

/**
 * A Unix socket, readable by the user alone, that receives the hook events of
 * the panes and the JSON their status lines hand over. The connection of an event whose listener gives a promise stays
 * open until the promise settles, so the hook's command, and the session's
 * step it runs at, waits for it; `nc` stops waiting after `HOOK_WAIT_MS`, and
 * the connection stays open on this side until the promise settles or the
 * socket closes.
 */
export class HookServer {
  private readonly listeners: HookListener[] = [];
  private readonly statusLineListeners: StatusLineListener[] = [];
  // The connections still open, which the close ends rather than waits for.
  private readonly open = new Set<Socket>();

  private constructor(
    private readonly server: Server,
    readonly socketPath: string,
  ) {}

  /**
   * Listens at `socketPath`, an absolute path of any length the file system takes.
   * macOS refuses a socket path over 104 bytes, counted on the string the system is
   * given, so the socket is bound by its file name from inside its folder. Node binds
   * during the call of `listen`, so the working directory is moved for that call alone.
   */
  static listen(socketPath: string): Promise<HookServer> {
    if (existsSync(socketPath)) rmSync(socketPath);
    // A connection stays open after the hook's side has ended, until the socket closes it.
    const server = createServer({ allowHalfOpen: true });
    const hooks = new HookServer(server, socketPath);
    server.on("connection", (socket) => hooks.accept(socket));
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      inside(dirname(socketPath), () =>
        server.listen(basename(socketPath), () => {
          chmodSync(socketPath, 0o600);
          resolve(hooks);
        }),
      );
    });
  }

  onEvent(listener: HookListener): void {
    this.listeners.push(listener);
  }

  onStatusLine(listener: StatusLineListener): void {
    this.statusLineListeners.push(listener);
  }

  /**
   * Stops listening, ends each connection still held, and removes the socket file. Node
   * removes it during the call of `close`, by the name the server was bound with, so the
   * call is made from inside the socket's folder: made from anywhere else it would leave
   * the socket and remove a file of that name from the working directory.
   */
  close(): Promise<void> {
    for (const socket of this.open) socket.destroy();
    return new Promise((resolve) => inside(dirname(this.socketPath), () => this.server.close(() => resolve())));
  }

  private accept(socket: Socket): void {
    this.open.add(socket);
    socket.on("close", () => this.open.delete(socket));
    // The hook's `nc` ends its side once the event is sent, so the event is read whole at the end.
    let buffer = "";
    socket.setEncoding("utf8");
    socket.on("data", (chunk: string) => {
      buffer += chunk;
    });
    socket.on("end", () => {
      const event = parseEvent(buffer);
      const given = event === undefined ? [] : this.listeners.map((listener) => listener(event));
      // What is no hook's event may be a status line's JSON, which holds nothing.
      const line = event === undefined ? statusLineOf(buffer) : undefined;
      if (line !== undefined) for (const listener of this.statusLineListeners) listener(line.paneId, line.accountId, line.json);
      // The connection closes once what each listener gave has settled; `nc` stops waiting for the close after the hook's wait.
      void Promise.allSettled(given).then(() => socket.end());
    });
    socket.on("error", () => socket.destroy());
  }
}
