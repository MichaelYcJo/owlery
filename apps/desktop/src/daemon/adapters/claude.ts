// The Claude adapter: it launches the `claude` CLI the user installed and
// logged into, in headless mode, detached from the user's environment
// (docs/architecture.md, "Authentication of the Claude adapter" and "Role
// sessions run detached from the user's environment"). Owlery never turns a
// permission check off (docs/roadmap.md, milestone 1).
import { execFile, spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { terminalEnv } from "../pty";
import { writeWholeFile } from "../whole-file";
import type { RoleStage } from "../../shared/protocol-roles";
import type { Usage } from "../../shared/protocol-ledger";
import type { PermissionAction, RoleAdapter, RoleEvent, RoleRun, RoleStart } from "./adapter";
import { CONFIG_DIR_VARIABLE, claudeLogins, conversationsIn } from "./claude-accounts";
import { claudeRunning, keepsIn, keptIn } from "./claude-conversations";
import { stateFileOf } from "./claude-first-start";
import { loggedUsageIn } from "./claude-logged-usage";
import { commandReads } from "./claude-login-places";
import { claudeFile, lookedFrom, programFor } from "../claude-program";
import { CREDENTIAL_NAMES, homeFolder, homeOf, movedPlaces } from "../credential-places";
import { pathAt } from "../git-hooks";
import { signingOff } from "../role-signing";
import { namesFor } from "../session-path";
import { agentOf, rulesDigest, rulesText, sessionRulesFileName, toolsOf } from "./claude-roles";
import { type ProcessEnd, childEnd } from "../process-ends";
import { usageLess } from "../usage-sums";
import { loadWorkflow, type Stage, stageFor } from "../workflow";

/** How much of the end of what the CLI printed on its error stream a run keeps, in a string's characters. A crash prints its cause last. */
export const ERROR_OUTPUT_CHARS = 2000;

/** How long a stop waits, after it signalled the CLI's process group to end, before it kills the group where the CLI has not exited by then. */
export const KILL_AFTER_MS = 2000;

/**
 * The oldest version of Claude Code that Owlery's role sessions were checked
 * on: the oldest on which a run of `role:refusal` showed the sandbox refusing
 * a role's write (docs/architecture.md, "Options for launching Claude Code").
 * A role launch on an older one fails (`roleCheck`), since a Claude Code that
 * ignored the launch's `sandbox` block would run a role's allowed commands
 * bounded by nothing. A pane is launched on any version, and the person is
 * told to update.
 */
export const MIN_CLAUDE_VERSION = "2.1.329";

/** How much of a call a permission request tells a person, in a string's characters. */
export const PERMISSION_TEXT_CHARS = 2000;

/** What a cut text ends with, so a person knows the call holds more than they read. */
export const PERMISSION_CUT_MARK = " [cut: the call holds more than is shown]";

/** How long after the CLI's exit the run's `exit` waits for the CLI's streams to close, which a child the CLI started can hold open. */
const STREAMS_GRACE_MS = 300;

/** The last `ERROR_OUTPUT_CHARS` characters of a text, less a half of a character the cut would leave at its start. */
function lastOf(text: string): string {
  if (text.length <= ERROR_OUTPUT_CHARS) return text;
  const tail = text.slice(-ERROR_OUTPUT_CHARS);
  const first = tail.charCodeAt(0);
  // A character outside the basic plane is two of a string's, and the second of the two alone is no character.
  return first >= 0xdc00 && first <= 0xdfff ? tail.slice(1) : tail;
}

/**
 * The text a person reads of a call, `PERMISSION_TEXT_CHARS` characters at
 * most: the whole text where it fits, and otherwise its first characters
 * followed by `PERMISSION_CUT_MARK`, less a half of a character the cut
 * would leave before the mark.
 */
function firstOf(text: string): string {
  if (text.length <= PERMISSION_TEXT_CHARS) return text;
  const head = text.slice(0, PERMISSION_TEXT_CHARS - PERMISSION_CUT_MARK.length);
  const last = head.charCodeAt(head.length - 1);
  // A character outside the basic plane is two of a string's, and the first of the two alone is no character.
  return (last >= 0xd800 && last <= 0xdbff ? head.slice(0, -1) : head) + PERMISSION_CUT_MARK;
}

/**
 * The arguments of one headless session that works in `cwd`: stream-json in
 * and out, no settings of the user's or the repository's, no hooks, no auto
 * memory, no MCP server, the permission mode a session has with no settings
 * at all, and each call that mode asks a person about brought to the
 * session's own streams, where the adapter answers it. A role launch names
 * the built-in tools the session holds, as one value so that no other
 * reaches it, and adds the role bundle as a plugin of this session alone,
 * the role's agent of it, the model it is launched on where it has one,
 * the file of rules appended to the system prompt, the option that has its
 * stream carry each model call's counts as the call ends, the dollar cap
 * where it has one, the conversation it goes on with where it is given one, under
 * that conversation's own id, and the bundle's folder
 * among the folders the session works in, so it reads the bundle's other
 * documents. A role launch also turns Claude Code's own sandbox on in the
 * settings it passes, which on macOS runs each command under
 * `sandbox-exec`: its commands write in `sandbox.allowWrite` and
 * where that sandbox lets a command write by default, never in
 * `sandbox.denyWrite`, which wins over both; they read no file of
 * `sandbox.denyRead` but in `sandbox.allowRead`, so not the port and the
 * token of the daemon that listens on the loopback, no file of the
 * places where the person's credentials stand, and no `.env` file of the
 * home or of a folder Owlery keeps but the session's own and an example,
 * as `.env.example` (`../credential-places.ts#envReads`), or, at a judgment
 * for a repository, no file of those folders but the session's own and the
 * bundle's (`../unread-checkouts.ts`); and they reach no
 * host but the loopback. The runs of `pnpm run role:refusal` against Claude Code
 * 2.1.332 showed the default to hold its own temporary folder
 * `/tmp/claude-<uid>`, the session's folder, and the git folder of the
 * repository whose linked worktree the session ran in. No command can ask
 * to run outside it, a session whose sandbox cannot start does not start,
 * and a sandboxed command still asks the adapter as any other does. Its
 * scratch folder, where it has one, joins the folders the session works
 * in. A role launch has Claude Code read no `git status` at the session's
 * start, by `includeGitInstructions` here and by the variable `start` gives
 * beside it: that git is Claude Code's own, outside the sandbox, and runs a
 * filter of git's configuration as the worktree holds it. A refresh of an account's usage, which has no role, holds no tool at
 * all, takes one turn and writes no transcript. The look at the program a
 * `claude` starts is given its arguments (`../claude-program.ts`). No other launch is made: a
 * session with neither a role nor a refresh would keep Claude Code's
 * default tools, with no grant to answer its calls.
 */
export function claudeArgs(cwd: string, launch: RoleLaunch | "refresh"): string[] {
  return [
    "-p",
    "--input-format",
    "stream-json",
    "--output-format",
    "stream-json",
    // Claude Code refuses stream-json output under -p without it.
    "--verbose",
    "--setting-sources",
    "",
    "--settings",
    JSON.stringify({ disableAllHooks: true, autoMemoryEnabled: false, ...(launch === "refresh" ? {} : { includeGitInstructions: false, sandbox: sandboxOf(launch.sandbox, launch.scratch) }) }),
    "--strict-mcp-config",
    "--permission-mode",
    "default",
    "--permission-prompt-tool",
    "stdio",
    ...(launch === "refresh" ? ["--tools", "", "--max-turns", "1", "--no-session-persistence"] : ["--tools", launch.tools.join(","), "--plugin-dir", launch.bundleDir, "--agent", launch.agent, ...(launch.model === null ? [] : ["--model", launch.model]), "--append-system-prompt-file", launch.rulesFile, "--include-partial-messages", ...(launch.budgetUsd === undefined ? [] : ["--max-budget-usd", dollarsOf(launch.budgetUsd)]), ...(launch.resume === undefined ? [] : ["--resume", launch.resume])]),
    // Last, because it takes every argument that follows it as a folder.
    "--add-dir",
    cwd,
    ...(launch === "refresh" ? [] : [launch.bundleDir, ...(launch.scratch === null ? [] : [launch.scratch])]),
  ];
}

/** A dollar cap as the CLI is given it: fixed decimals to the millionth, trailing zeros cut, never the exponent form `String` gives a small amount. */
export function dollarsOf(amount: number): string {
  return amount.toFixed(6).replace(/\.?0+$/, "");
}

/** What a role launch adds to the arguments: the bundle, the role's agent, the model it is launched on, its start's or its stage's, or null for the CLI's default, its rules file and its tools, the folders its commands write in and are refused, the folders they read nothing of and the folders inside those they read again, and its scratch folder or none. */
export interface RoleLaunch {
  bundleDir: string;
  agent: string;
  model: string | null;
  rulesFile: string;
  tools: readonly string[];
  sandbox: { allowWrite: readonly string[]; denyWrite: readonly string[]; denyRead: readonly string[]; allowRead: readonly string[] };
  scratch: string | null;
  /** The dollar cap of the launch, as `--max-budget-usd`, or none. Claude Code 2.1.354 holds a session that goes on with a conversation to its own spend alone, though it reports the whole conversation's cost (probed 2026-12-22). */
  budgetUsd?: number;
  /** The conversation the launch goes on with, as `--resume`, or none. */
  resume?: string;
}

/**
 * The `sandbox` block of a role launch's settings, as Claude Code names its
 * keys, for the places of the session's commands and its scratch folder or
 * none. It names no `allowPty`, which where it reaches the sandbox opens
 * every `/dev/ttys*` device, the person's other terminals among them, and no
 * `excludedCommands`, which would run a command outside every bound.
 */
function sandboxOf(places: RoleLaunch["sandbox"], scratch: string | null): unknown {
  return {
    enabled: true,
    failIfUnavailable: true,
    allowUnsandboxedCommands: false,
    // A sandboxed command still reaches the adapter as a request, so the daemon's grant answers it.
    autoAllowBashIfSandboxed: false,
    // A command reads no file of `denyRead`: the daemon's run folder, whose `daemon.json` names the port and the token a client reaches the
    // daemon with on the loopback and has it act outside the sandbox, the places where the person's credentials stand, and the `.env` files
    // of the home and of the folders Owlery keeps but the session's own, or those folders whole for a judgment for a repository
    // (`../unread-checkouts.ts`). `allowRead` wins over it, and gives back the session's scratch folder, its own `.env` files and, where
    // the folders are not refused whole, each example of one, the shell snapshots each command starts from, the folder of the names it finds
    // first, and, where a refused place holds them, the session's worktree, its git folder and a judgment's role bundle.
    filesystem: { allowWrite: places.allowWrite, denyWrite: places.denyWrite, denyRead: places.denyRead, allowRead: places.allowRead },
    // No domain is allowed, and a host is refused with no request; a local server a test starts is reached on the loopback. A command
    // binds and reaches a Unix socket in the session's scratch folder alone, so the daemon's `hooks.sock` and `turns.sock` in the run
    // folder and every other socket of the machine stay refused; a session with no scratch folder binds none.
    network: { strictAllowlist: true, allowedDomains: [], allowLocalBinding: true, ...(scratch === null ? {} : { allowUnixSockets: [scratch] }) },
  };
}

/**
 * The variable by which Claude Code reads no `git status` at a session's
 * start. By its documentation, read 2026-12-31, it takes precedence over the
 * setting `includeGitInstructions` of any file, so it holds where a managed
 * setting, which wins over `--settings`, says otherwise. A role's launch gives
 * both, so a version of Claude Code that drops one still reads the other.
 */
const NO_GIT_STATUS = { CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS: "1" };

/**
 * The environment of a headless session: five names, and the config folder
 * where one is given, and nothing else of the daemon's, so no plugin, setting
 * or token comes in through a variable. `path` is the PATH of the user's
 * login shell, in which `start` names a relative folder as the main checkout's,
 * after the folder of names a session of a linked worktree, or of a
 * repository made from a main checkout, is given.
 * `configDir` is the folder of the session's account, or under
 * System default the one the user's login shell names, so a pane and a role
 * session of one work item run under one login; with neither the CLI keeps
 * its default folder. A daemon the app started from the Finder has no LANG,
 * and the session then cannot read or print Korean. A role's launch adds the
 * names that turn git's signing off (`../role-signing.ts#signingOff`) and
 * `NO_GIT_STATUS`.
 */
export function claudeEnv(env: NodeJS.ProcessEnv, path: string, configDir?: string | null): Record<string, string> {
  const session: Record<string, string> = {};
  if (env.HOME) session.HOME = env.HOME;
  if (env.USER) session.USER = env.USER;
  session.PATH = path;
  session.LANG = env.LANG || "en_US.UTF-8";
  session.CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD = "1";
  if (configDir) session[CONFIG_DIR_VARIABLE] = configDir;
  return session;
}

/** The prompt as the one line of stream-json input a session reads as a user's message. */
export function promptLine(prompt: string): string {
  return `${JSON.stringify({ type: "user", message: { role: "user", content: [{ type: "text", text: prompt }] } })}\n`;
}

/** The line that opens a session's input, before the prompt: the handshake of a host that answers the session's control requests. */
export const INITIALIZE_LINE = `${JSON.stringify({ type: "control_request", request_id: "owlery-initialize", request: { subtype: "initialize" } })}\n`;

/**
 * What the lookup has the shell print: the CLI's path, the shell's PATH, the
 * config folder the shell names, and the value of each name that moves a
 * place of the person's credentials (`../credential-places.ts#CREDENTIAL_NAMES`),
 * each on a marked line of its own, the config folder's and a name's empty
 * where the shell holds none. A name counts whether or not the shell exports
 * it, as zsh keeps `HISTFILE`.
 */
export const LOOKUP_SCRIPT = [
  `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' "$(command -v claude)" "$PATH" "\${${CONFIG_DIR_VARIABLE}:-}"`,
  `printf '__owlery_env_%s=%s\\n' ${Object.keys(CREDENTIAL_NAMES).map((name) => `${name} "\${${name}:-}"`).join(" ")}`,
].join("; ");

/**
 * The command that finds the CLI: the user's interactive login shell, as a
 * terminal pane opens it, because a daemon the app started has the app's PATH
 * and many profiles set PATH only for an interactive shell. The adapter starts
 * it with a pane's environment, so a profile that refuses a package script's
 * variables, as nvm does, still sets the PATH the session gets.
 */
export function lookupCommand(env: NodeJS.ProcessEnv): { command: string; args: string[] } {
  return { command: env.SHELL || "/bin/zsh", args: ["-l", "-i", "-c", LOOKUP_SCRIPT] };
}

/** Reads the marked lines out of what the shell printed, the config folder null where the shell named none, and in `names` each name of `CREDENTIAL_NAMES` with its value, without those whose line is empty or missing; nothing where it named no file as the CLI. */
export function parseLookup(printed: string): { cli: string; path: string; configDir: string | null; names: Record<string, string> } | undefined {
  const marked = (name: string): string | undefined => new RegExp(`^__owlery_${name}=(.*)$`, "m").exec(printed)?.[1];
  const cli = marked("cli");
  const path = marked("path");
  // An alias or a shell function is answered by its name, which is no file to launch.
  if (!cli?.startsWith("/") || !path) return undefined;
  const names = Object.fromEntries(Object.keys(CREDENTIAL_NAMES).map((name) => [name, marked(`env_${name}`) ?? ""]).filter(([, value]) => value !== "")) as Record<string, string>;
  return { cli, path, configDir: marked("config") || null, names };
}

/**
 * What a person is told of the CLI's version, from what the CLI printed for
 * `--version`: that it is older than `MIN_CLAUDE_VERSION` and how to update,
 * or null where it is that version or a newer one. The version is the first
 * three numbers joined by dots, each compared as a number. Null too where
 * the CLI printed no version, and the first session then says what failed.
 */
export function versionNotice(printed: string): string | null {
  const found = /(\d+)\.(\d+)\.(\d+)/.exec(printed);
  if (!found) return null;
  const oldest = MIN_CLAUDE_VERSION.split(".").map(Number);
  for (const [place, least] of oldest.entries()) {
    const number = Number(found[place + 1]);
    if (number > least) return null;
    if (number < least) return `Claude Code ${found[0]} is older than ${MIN_CLAUDE_VERSION}, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`;
  }
  return null;
}

interface TextBlock {
  type: "text";
  text: string;
}

function isTextBlock(block: unknown): block is TextBlock {
  if (typeof block !== "object" || block === null) return false;
  const { type, text } = block as Record<string, unknown>;
  return type === "text" && typeof text === "string" && text !== "";
}

/** A line of the output stream as the JSON object it holds; nothing where it holds none. */
function recordOf(line: string): Record<string, unknown> | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(line);
  } catch {
    return undefined;
  }
  return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : undefined;
}

/**
 * Reads one line of the output stream for a request the CLI makes of its
 * host and waits for the answer to: its id, its subtype, and what it carries.
 * Nothing where the line is no such request, or names no id to answer under.
 */
export function controlRequestOf(line: string): { id: string; subtype: unknown; request: Record<string, unknown> } | undefined {
  const record = recordOf(line);
  if (record?.type !== "control_request" || typeof record.request_id !== "string") return undefined;
  const request = typeof record.request === "object" && record.request !== null ? (record.request as Record<string, unknown>) : {};
  return { id: record.request_id, subtype: request.subtype, request };
}

/** Whether a line of the output stream answers `INITIALIZE_LINE`. */
export function opened(line: string): boolean {
  const record = recordOf(line);
  return record?.type === "control_response" && recordOrNothing(record.response)?.request_id === "owlery-initialize";
}

/** The ids of the tool calls that a line of the output stream says failed: those of the `tool_result` blocks of a `user` message that hold `is_error`. */
export function failedCallsOf(line: string): string[] {
  const record = recordOf(line);
  const content = record?.type === "user" ? (record.message as { content?: unknown } | null | undefined)?.content : undefined;
  if (!Array.isArray(content)) return [];
  return content.map(recordOrNothing).flatMap((block) => (block?.type === "tool_result" && block.is_error === true && typeof block.tool_use_id === "string" ? [block.tool_use_id] : []));
}

/** What a call of each of Claude Code's tools does, and the name of the input's field that holds the file it reads or writes. A tool that is not here does something else. */
const CALLS: Record<string, { action: PermissionAction; path?: string }> = {
  Edit: { action: "write", path: "file_path" },
  Write: { action: "write", path: "file_path" },
  NotebookEdit: { action: "write", path: "notebook_path" },
  Read: { action: "read", path: "file_path" },
  Bash: { action: "run" },
};

/**
 * The neutral event of a request to use a tool: what the call does, the file
 * it names, and what a person reads of it, which is the path, the command,
 * or the input as JSON. `held` is the tools the session's launch named. A
 * request for a tool that is not among them is a call of another kind,
 * whatever the tool does, so no role's rule allows it: the CLI keeps such a
 * tool from a session, and this holds where it does not.
 */
function permissionEvent(id: string, request: Record<string, unknown>, held: readonly string[] | undefined): RoleEvent {
  const tool = typeof request.tool_name === "string" ? request.tool_name : "";
  const input = typeof request.input === "object" && request.input !== null ? (request.input as Record<string, unknown>) : {};
  const given = held === undefined || held.includes(tool);
  const call = given && Object.hasOwn(CALLS, tool) ? CALLS[tool]! : { action: "other" as const };
  const named = call.path === undefined ? undefined : input[call.path];
  const path = typeof named === "string" ? named : null;
  const read = path ?? (call.action === "run" && typeof input.command === "string" ? input.command : JSON.stringify(request.input ?? {}));
  return { type: "permission", id, tool, action: call.action, path, text: firstOf(read) };
}

/**
 * The values of the `init` line's `apiKeySource` that name a key, the three
 * the executable of Claude Code 2.1.330 gives one (read 2026-11-23). Only
 * under one of them is a turn's cost taken as what the account is billed.
 */
const KEY_SOURCES: readonly string[] = ["ANTHROPIC_API_KEY", "apiKeyHelper", "/login managed key"];

/**
 * Reads one line of the output stream for the session's login: true where
 * it is the `init` line and its `apiKeySource` names a key, false where it is
 * the `init` line and names none, another value or no string, and nothing
 * where it is another line.
 */
export function keyedLogin(line: string): boolean | undefined {
  const record = recordOf(line);
  if (record?.type !== "system" || record.subtype !== "init") return undefined;
  return typeof record.apiKeySource === "string" && KEY_SOURCES.includes(record.apiKeySource);
}

/**
 * Reads one line of the output stream for the session's own name: the id of
 * the `init` line's `session_id` and the model of its `model`, null for an
 * `init` line whose id is no string or an empty one, and nothing where it is
 * another line. A model that is no string, or an empty one, is null.
 */
export function sessionOf(line: string): { id: string; model: string | null } | null | undefined {
  const record = recordOf(line);
  if (record?.type !== "system" || record.subtype !== "init") return undefined;
  if (typeof record.session_id !== "string" || record.session_id === "") return null;
  return { id: record.session_id, model: typeof record.model === "string" && record.model !== "" ? record.model : null };
}

/** A value of the stream as a number, and null where it is no number. */
function numberOf(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

/**
 * What a turn used, from its `result` line: the cost of `total_cost_usd`,
 * and one model for each key of `modelUsage`, in the order the line names
 * them (a name that is a whole number comes first, as JavaScript orders an
 * object's keys), with its four counts and its cost. Null where the line
 * holds neither a numeric cost nor a `modelUsage` object. `keyed` is whether
 * the session's login names a key: the cost is marked as converted unless it
 * does. The cost is a guess where a model's `costBasis`, the name of the price
 * table the CLI priced it by, is `unknown`: the CLI knew no price for that
 * model and still reported an amount. A model with no `costBasis`, as an older
 * CLI writes it, marks nothing.
 */
function usageOf(record: Record<string, unknown>, keyed: boolean): Usage | null {
  const reported = record.modelUsage;
  const models = typeof reported === "object" && reported !== null && !Array.isArray(reported) ? (reported as Record<string, unknown>) : undefined;
  const costUsd = numberOf(record.total_cost_usd);
  if (costUsd === null && models === undefined) return null;
  const unpriced = Object.values(models ?? {}).some((used) => recordOrNothing(used)?.costBasis === "unknown");
  return {
    costUsd,
    converted: !keyed,
    ...(costUsd !== null && unpriced ? { guessed: true as const } : {}),
    models: Object.entries(models ?? {}).map(([model, used]) => {
      const counts = typeof used === "object" && used !== null ? (used as Record<string, unknown>) : {};
      return {
        model,
        inputTokens: numberOf(counts.inputTokens),
        outputTokens: numberOf(counts.outputTokens),
        cacheReadTokens: numberOf(counts.cacheReadInputTokens),
        cacheWriteTokens: numberOf(counts.cacheCreationInputTokens),
        costUsd: numberOf(counts.costUSD),
      };
    }),
  };
}

/** How the stream names a limit's state, as the reference's `SDKRateLimitEvent` names it, read into the neutral event's. */
const LIMIT_STATUS: Readonly<Record<string, "ok" | "near" | "reached">> = { allowed: "ok", allowed_warning: "near", rejected: "reached" };

const recordOrNothing = (value: unknown): Record<string, unknown> | undefined => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined);

/**
 * The limit events of a `rate_limit_event` line, from its `rate_limit_info`.
 * The reference's type names `status`, `utilization` and `resetsAt`, and no
 * window. The run recorded in `test/fixtures/claude-stream.jsonl`, a turn far
 * from any limit, carried the line with `rateLimitType` naming its window and
 * `unifiedWindows` holding each window's three values, and the line is read
 * as that run printed it: one event for each window of `unifiedWindows`,
 * named by its key, and where it holds none, one event of the line's own
 * values named by `rateLimitType`. A value the line does not hold in the
 * reference's form is null: a status the reference does not name, a
 * utilization outside 0 to 1, since nothing says what another range would
 * mean, and a reset at or before the epoch. `resetsAt` is read as seconds
 * since the epoch, as Claude Code's status line gives a reset, and a value
 * too large for seconds before the year 5000 as milliseconds.
 */
function limitsOf(record: Record<string, unknown>): RoleEvent[] {
  const info = recordOrNothing(record.rate_limit_info);
  if (info === undefined) return [];
  const limitOf = (values: Record<string, unknown>, window: unknown): RoleEvent => {
    const { status, utilization, resetsAt } = values;
    const used = numberOf(utilization);
    const resets = numberOf(resetsAt);
    return {
      type: "limit",
      status: typeof status === "string" && Object.hasOwn(LIMIT_STATUS, status) ? LIMIT_STATUS[status]! : null,
      used: used !== null && used >= 0 && used <= 1 ? used : null,
      resetsAt: resets === null || resets <= 0 ? null : resets < 1e11 ? resets * 1000 : resets,
      window: typeof window === "string" && window !== "" ? window : null,
    };
  };
  const windows = Object.entries(recordOrNothing(info.unifiedWindows) ?? {}).flatMap(([window, values]) => {
    const held = recordOrNothing(values);
    return held === undefined ? [] : [limitOf(held, window)];
  });
  return windows.length > 0 ? windows : [limitOf(info, info.rateLimitType)];
}

/** The model calls that opened and have not closed: for each, by the id the stream names it with, its model, its input and cache counts and how long the provider keeps what it wrote to its cache, which its `message_start` carries. */
export type OpenCalls = Map<string, { model: string; counted: { inputTokens: number | null; cacheReadTokens: number | null; cacheWriteTokens: number | null }; cacheMs: number | undefined }>;

/** The lifetimes a call's `cache_creation` counts its cache writes under, by the names the API gives them, the shorter first, each in milliseconds. */
const CACHE_LIFETIMES: readonly (readonly [string, number])[] = [
  ["ephemeral_5m_input_tokens", 5 * 60_000],
  ["ephemeral_1h_input_tokens", 60 * 60_000],
];

/** How long the provider keeps what a call wrote to its cache, from the counts of its usage: the shorter of the lifetimes it wrote tokens under, or nothing where it names none. */
function cacheMsOf(counts: Record<string, unknown>): number | undefined {
  const written = recordOrNothing(counts.cache_creation) ?? {};
  return CACHE_LIFETIMES.find(([name]) => (numberOf(written[name]) ?? 0) > 0)?.[1];
}

/**
 * What a `stream_event` line, which a launch with `--include-partial-messages`
 * prints for each piece of a call, says of a call's counts. A call's
 * `message_start` is kept in `open` with its model, its input and cache
 * counts and the lifetime of its cache writes, and says nothing yet. Its `message_delta` carries the call's final
 * `output_tokens`, as the call ends: the `assistant` line carries the count
 * as the call opened, 1 for a call that wrote 777 (read 2026-12-16 on 2.1.347).
 * It closes the call and gives one `used` event. A line of another kind of
 * event, and a `message_delta` of a call that opened unseen, give none.
 */
function callEventsOf(record: Record<string, unknown>, keyed: boolean, open: OpenCalls): RoleEvent[] {
  const event = recordOrNothing(record.event);
  if (event === undefined) return [];
  const id = record.api_message_id;
  if (typeof id !== "string") return [];
  if (event.type === "message_start") {
    const message = recordOrNothing(event.message);
    const counts = recordOrNothing(message?.usage) ?? {};
    if (typeof message?.model === "string" && message.model !== "") open.set(id, { model: message.model, counted: { inputTokens: numberOf(counts.input_tokens), cacheReadTokens: numberOf(counts.cache_read_input_tokens), cacheWriteTokens: numberOf(counts.cache_creation_input_tokens) }, cacheMs: cacheMsOf(counts) });
    return [];
  }
  const call = open.get(id);
  if (event.type !== "message_delta" || call === undefined) return [];
  open.delete(id);
  const { model, counted, cacheMs } = call;
  return [{ type: "used", usage: { costUsd: null, converted: !keyed, models: [{ model, ...counted, outputTokens: numberOf(recordOrNothing(event.usage)?.output_tokens), costUsd: null }] }, ...(cacheMs === undefined ? {} : { cacheMs }) }];
}

/**
 * Maps one line of the output stream to neutral events: the text blocks of an
 * `assistant` message, the `result` line with what the turn used, what a
 * `rate_limit_event` line says of the account's limit, a request to use a
 * tool, and the withdrawal of one, and with `open`, which a launch's run
 * keeps, each model call's counts as the call ends. Every other line is dropped, a
 * control line of another kind among them, and so is a line that is not
 * JSON. The `init` line gives no event here: a run reports its `session`
 * from `sessionOf`, once. `held` is the tools a role launch named, and
 * nothing for a refresh, which names none: a request for a tool outside
 * them is reported as a call of another kind, with no path. `keyed` is whether the session's login
 * names a key (`keyedLogin`), and false where nothing said so.
 */
export function eventsForLine(line: string, held?: readonly string[], keyed = false, open?: OpenCalls): RoleEvent[] {
  const record = recordOf(line);
  if (!record) return [];
  if (record.type === "control_request") {
    const control = controlRequestOf(line);
    return control?.subtype === "can_use_tool" ? [permissionEvent(control.id, control.request, held)] : [];
  }
  if (record.type === "control_cancel_request") return typeof record.request_id === "string" ? [{ type: "permission-withdrawn", id: record.request_id }] : [];
  if (record.type === "assistant") {
    const content = (record.message as { content?: unknown } | null | undefined)?.content;
    if (!Array.isArray(content)) return [];
    return content.filter(isTextBlock).map((block) => ({ type: "text", text: block.text }));
  }
  if (record.type === "rate_limit_event") return limitsOf(record);
  if (record.type === "stream_event") return open === undefined ? [] : callEventsOf(record, keyed, open);
  if (record.type === "result") {
    return [
      {
        type: "result",
        text: typeof record.result === "string" ? record.result : "",
        isError: record.is_error === true,
        usage: usageOf(record, keyed),
        // The subtype of a turn the CLI ended at the cap `--max-budget-usd` gave (read 2026-12-16 on 2.1.347).
        ...(record.subtype === "error_max_budget_usd" ? { budget: true as const } : {}),
      },
    ];
  }
  return [];
}

/** The errors a `result` line that ended with one names, joined as one text, or null where it names none. */
function errorsOf(record: Record<string, unknown>): string | null {
  const errors = record.is_error === true && Array.isArray(record.errors) ? record.errors.filter((error): error is string => typeof error === "string" && error !== "") : [];
  return errors.length === 0 ? null : errors.join("; ");
}

/**
 * Reads one line of a role launch's output for whether the session runs on a
 * checked version of Claude Code and holds the role's agent. The `init` line
 * names the version as `claude_code_version`, and it is read first: a version
 * older than `MIN_CLAUDE_VERSION` fails the launch with `versionNotice`'s
 * sentence, and a line that names none fails it too, since an older Claude
 * Code starts with no error whatever it does with the launch's `sandbox`
 * block. Claude Code starts a plain session, with no error, for an
 * agent's name it does not hold and for a plugin folder that is not there
 * (2.1.330, probed 2026-11-22), and only its `init` line shows it: the
 * session's agents, and the plugins that did not load. The agent's name
 * decides: a session that lists it goes on whatever plugin did not load,
 * because a session holds Claude Code's built-in plugins beside the bundle
 * and an error of one of them is not the bundle's. Where the agent is
 * missing, the first plugin that did not load is named as the reason, and
 * the agent's name where no plugin is listed. `seen` is true once the line
 * settles it, the `init` line or a `result` that arrived with none before
 * it, and `failure` is then why the launch failed, or null. A `result` with
 * none before it that names the CLI's own errors fails the launch with them:
 * Claude Code 2.1.354 ends so where it is to go on with a conversation it does
 * not find (probed 2026-12-22).
 */
export function roleCheck(line: string, agent: string): { seen: boolean; failure: string | null } {
  const record = recordOf(line);
  if (!record) return { seen: false, failure: null };
  if (record.type === "result") return { seen: true, failure: errorsOf(record) ?? "the session did not say which agents it holds" };
  if (record.type !== "system" || record.subtype !== "init") return { seen: false, failure: null };
  const version: unknown = record.claude_code_version;
  if (typeof version !== "string" || !/\d+\.\d+\.\d+/.test(version)) return { seen: true, failure: "the session did not say which version of Claude Code it is, so its sandbox was not checked" };
  const older = versionNotice(version);
  if (older !== null) return { seen: true, failure: older };
  if (Array.isArray(record.agents) && record.agents.includes(agent)) return { seen: true, failure: null };
  // The agent is missing. A plugin that did not load is the likelier cause, and its message says more than the name does.
  const errors: unknown = record.plugin_errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first: unknown = errors[0];
    const message = typeof first === "object" && first !== null ? (first as { message?: unknown }).message : undefined;
    return { seen: true, failure: `the role bundle did not load: ${typeof message === "string" ? message : JSON.stringify(first)}` };
  }
  return { seen: true, failure: `the session does not hold the agent ${agent}` };
}

/**
 * The adapter for the user's own Claude Code. `env` is the daemon's
 * environment: it names the login shell, and gives the session its home, user
 * and locale. `bundleDir` is the role bundle's folder and `rulesDir` the
 * folder the adapter writes each role's rules file into, and below it the
 * programs a session finds first (`../session-path.ts`); an adapter given
 * neither launches no role, and so only the refresh of an account's usage.
 * `version` is Owlery's, which the digest of a launch's rules covers
 * (`claude-roles.ts#rulesDigest`); an adapter given none names no digest.
 * `signature` stands in the place of Claude Code's own
 * (`../claude-program.ts#takeSignature`).
 */
export function claudeAdapter(env: NodeJS.ProcessEnv, options: { lookupTimeoutMs?: number; bundleDir?: string; rulesDir?: string; version?: string; signature?: string } = {}): RoleAdapter {
  type Lookup = NonNullable<ReturnType<typeof parseLookup>>;
  // Asked of the login shell once per daemon process, for the sessions and the notices together; a lookup that failed is asked again, and so is one whose `claude` could not be read.
  let found: Promise<Lookup> | undefined;
  // What the lookup answered, once it has: the default login's folder is read from it without a wait.
  let answered: Lookup | undefined;

  const lookup = (): Promise<Lookup> => {
    const { command, args } = lookupCommand(env);
    return new Promise((resolve, reject) => {
      execFile(command, args, { cwd: homeFolder(env), env: terminalEnv(env), encoding: "utf8", timeout: options.lookupTimeoutMs ?? 10_000 }, (error, stdout) => {
        // The exit code is the profile's last word, not the lookup's: what was printed decides.
        const result = parseLookup(stdout);
        if (result) {
          answered = result;
          resolve(result);
        }
        else if (error && "killed" in error && error.killed) reject(new Error(`the login shell (${command}) did not answer where claude is`));
        else reject(new Error(`claude was not found by the login shell (${command})`));
      }).stdin?.end();
    });
  };

  const located = (): Promise<Lookup> =>
    (found ??= lookup().then(async (result) => ({ ...result, cli: await claudeFile(result.cli) })).catch((error: unknown) => {
      found = undefined;
      throw error;
    }));

  /** The rules a role's launch from a stage reads: the text of its rules file, and the digest that covers that text, the definition the stage runs, the repository's own or the bundle's file, and Owlery's version (`RoleRun.rules`), or null with no version, which stands for the documents a session opens later. It throws where the bundle lacks a file. */
  const rulesAt = (bundleDir: string, stage: Stage): { text: string; rules: string | null } => {
    const text = rulesText(bundleDir, stage);
    return { text, rules: options.version === undefined ? null : rulesDigest(text, stage.definition ?? readFileSync(join(bundleDir, stage.agent), "utf8"), options.version) };
  };

  /**
   * What a role launch adds to the arguments, after taking the pair's stage
   * and writing the stage's rules file: whole, so a session that starts
   * meanwhile never reads half of one. The stage is the one the start gives,
   * the stage of the work item's workflow the daemon read, and where the
   * start gives none, the pair's stage of the bundle's workflow
   * (`workflow.ts#loadWorkflow`), which throws naming the file and the key
   * where it refuses the file. Both are read again at each launch, so a
   * launch holds the bundle as it stands: the agent, the documents and the
   * model. A `model` the start gives is launched on in place of the stage's.
   * The tools and the places are the pair's grant's, whatever the stage
   * holds. The folder
   * and the file are the user's alone, as the daemon's other files are. The
   * session's commands write where `commands` lets them, and are refused the
   * bundle's folder beside what `commands` refuses. They read no file of the
   * folders `commands` names unread, but of the scratch folder, of what
   * `commands` has them read again and of what `start` gives back once it
   * knows the session's config folder, where it also adds to the refused
   * ones the places the login shell moves and Claude Code's own (`claude-login-places.ts#commandReads`).
   */
  const launchOf = (role: RoleStage, commands: RoleStart["commands"], scratch: string | undefined, model: RoleStart["model"], given: RoleStart["stage"], budgetUsd: RoleStart["budgetUsd"], resume: string | undefined): RoleLaunch & { rules: string | null } => {
    if (!commands) throw new Error("the Claude adapter launches a role only with the places its commands may write, and was given none");
    const { bundleDir, rulesDir } = options;
    if (!bundleDir) throw new Error("this adapter was given no role bundle, so it launches no role");
    if (!rulesDir) throw new Error("this adapter was given no folder for the rules files, so it launches no role");
    const stage = given ?? stageFor(loadWorkflow(bundleDir), role);
    const { text, rules } = rulesAt(bundleDir, stage);
    mkdirSync(rulesDir, { recursive: true, mode: 0o700 });
    const rulesFile = join(rulesDir, sessionRulesFileName(role, text));
    writeWholeFile(rulesFile, text);
    return { rules, bundleDir, agent: agentOf(stage), model: model === undefined ? stage.model : model, rulesFile, tools: toolsOf(role), sandbox: { allowWrite: commands.write, denyWrite: [...commands.refuse, bundleDir], denyRead: commands.unread, allowRead: [...(scratch === undefined ? [] : [scratch]), ...commands.again] }, scratch: scratch ?? null, ...(budgetUsd === undefined ? {} : { budgetUsd }), ...(resume === undefined ? {} : { resume }) };
  };

  // The folder the login shell names, which a pane's `claude` reads, and `.claude` of the home where it names none, as Claude Code itself reads it.
  const defaultLoginFolder = (): string | null => (answered === undefined ? null : (answered.configDir ?? join(env.HOME || homedir(), ".claude")));
  // The default login's state file: `.claude.json` of the folder the login shell names, and of the home where it names none.
  const ownStateFile = (): string | null => (answered === undefined ? null : stateFileOf(answered.configDir, env.HOME || homedir()));

  return {
    name: "claude",
    features: ["role-tools", "permission-requests", "accounts", "limit-refresh", "limits"],
    async start({ prompt, cwd, role, accountDir, refresh, commands, scratch, model, stage, budgetUsd, resume }, listener) {
      // The daemon launches a role's session or a refresh. A session that is neither would hold Claude Code's default tools with no grant to answer its calls, so none is launched.
      if (!role && refresh !== true) throw new Error("the Claude adapter launches a role or a refresh of an account's usage, and was given neither");
      const made = role ? launchOf(role, commands, scratch, model, stage, budgetUsd, resume?.conversation) : "refresh";
      const { cli, path, configDir, names } = await located();
      // The account's folder, and under System default the folder the login shell names, as a pane of the work item would run under it.
      const folder = accountDir ?? configDir;
      // A role's commands are refused the places the login shell moves a login to, which the daemon's environment need not hold, and Claude Code's own, its login's among them; no caller names either.
      const home = homeOf(env);
      // In a linked worktree, and in a repository made from a main checkout, the session's `git` and `claude` are those of the main checkout (`session-path.ts`, `claude-program.ts`), and its commands read the folder of names, which stands in the run folder.
      const main = await lookedFrom(cwd, env);
      // A folder the shell's `PATH` names relatively is the main checkout's or the home's (`git-programs.ts#leadingNowhere`), and one in a linked worktree is as `worktree-starts.ts#outsideWorktrees` gives it, since Claude Code finds its own git by it, outside the sandbox.
      const shells = pathAt(cwd, { HOME: home, PATH: path }) ?? path;
      const own = main === null || !options.rulesDir ? [] : [await namesFor(join(options.rulesDir, "programs"), cwd, main, claudeEnv(env, shells, folder), commands?.unread ?? [])];
      const launch = made === "refresh" ? made : { ...made, sandbox: { ...made.sandbox, ...commandReads({ ...made.sandbox, allowRead: [...made.sandbox.allowRead, ...own], denyRead: [...made.sandbox.denyRead, ...movedPlaces(home, names)] }, home, [configDir, folder], commands?.own ?? []) } };
      const paths = [...own, shells];
      const given = { ...claudeEnv(env, paths.join(":"), folder), ...(launch === "refresh" ? {} : { ...signingOff(), ...NO_GIT_STATUS }) };
      const program = await programFor(cli, main, { args: claudeArgs(main ?? cwd, "refresh"), env: given, opens: INITIALIZE_LINE, answers: opened }, { signature: options.signature }).catch((error: unknown) => {
        // The reason names a way on, which is another `claude` in the login shell, so the next start asks the shell again.
        found = undefined;
        throw error;
      });
      // Pipes, not a terminal: stream-json is one JSON value per line. The CLI leads a process group of its own, so a
      // signal to the group also reaches what the CLI started in it, such as a tool's shell.
      const child = spawn(program.file, [...program.before, ...claudeArgs(cwd, launch), ...program.after], { cwd, ...(program.argv0 === undefined ? {} : { argv0: program.argv0 }), env: { ...program.env, ...given, PATH: [...paths, ...program.path].join(":") }, stdio: ["pipe", "pipe", "pipe"], detached: true });
      await new Promise<void>((resolve, reject) => {
        child.once("spawn", resolve);
        child.once("error", reject);
      });
      // A process that ended early closes its input; its exit says so.
      child.stdin.on("error", () => {});
      let errorOutput = "";
      child.stderr.setEncoding("utf8");
      child.stderr.on("data", (text: string) => {
        errorOutput = lastOf(errorOutput + text);
      });
      let exited = false;
      let reported = false;
      let grace: NodeJS.Timeout | undefined;
      const report = (end: ProcessEnd): void => {
        if (reported) return;
        reported = true;
        clearTimeout(grace);
        // Nothing follows the exit. A child the CLI started may still hold the streams, and what it prints is not the
        // run's: the daemon's ends of the pipes close here, so the reader of the lines gets nothing more and the
        // child's later writes fail. At a `close` the streams have ended already, and this changes nothing.
        child.stdout.destroy();
        child.stderr.destroy();
        listener({ type: "exit", ...end, errorOutput });
      };
      const exit = new Promise<void>((resolve) => {
        child.once("exit", (code, signal) => {
          exited = true;
          resolve();
          grace = setTimeout(() => report(childEnd(code, signal)), STREAMS_GRACE_MS);
        });
      });
      // `close` follows the last line of output, unless a child the CLI started holds the streams past the grace.
      child.once("close", (code, signal) => report(childEnd(code, signal)));
      // The handshake, then one message. The input stays open for the answers to the session's requests, and ends at
      // the result, so the session ends after one turn.
      child.stdin.write(INITIALIZE_LINE);
      child.stdin.write(promptLine(prompt));
      // The requests the session waits on, by their ids, each with the input of its call, which an allowance gives back unchanged.
      const waiting = new Map<string, unknown>();
      // The requests made, by the id of the tool call each asked for, which the call's result names it by.
      const requested = new Map<string, string>();
      const respond = (response: object): void => {
        child.stdin.write(`${JSON.stringify({ type: "control_response", response })}\n`);
      };
      const answer: RoleRun["answer"] = (id, given) => {
        if (!waiting.has(id)) return;
        const input = waiting.get(id);
        waiting.delete(id);
        respond({ subtype: "success", request_id: id, response: given.allow ? { behavior: "allow", updatedInput: input } : { behavior: "deny", message: given.reason } });
      };
      const signal = (name: NodeJS.Signals): void => {
        // Once the CLI has exited its group may be gone, and the group's id may name another's processes.
        if (exited || child.pid === undefined) return;
        try {
          // The negative id names the group the CLI leads.
          process.kill(-child.pid, name);
        } catch {
          // The group is gone already.
        }
      };
      let stopping: Promise<void> | undefined;
      const stop = (): Promise<void> =>
        (stopping ??= (async () => {
          signal("SIGTERM");
          const kill = setTimeout(() => signal("SIGKILL"), KILL_AFTER_MS);
          await exit;
          clearTimeout(kill);
        })());
      // A role launch is not the role's until its first line names a checked version and says the session holds the agent. `unchecked` is that
      // agent until the line that settles it, and `refused` is set where it failed the launch: the listener then
      // hears the reason as the run's result, the CLI is stopped, and nothing more of its output is reported.
      let unchecked = launch === "refresh" ? undefined : launch.agent;
      let refused = false;
      // Whether the session's login names a key, as the first `init` line says, and nothing until that line: a result
      // that comes before any is marked as converted, and a later `init` line changes nothing.
      let keyed: boolean | undefined;
      // The session's own id and its model, as the first `init` line names them, and nothing until that line. The listener
      // hears them once, and a first `init` line that names no id leaves the session unnamed whatever a later one names.
      let named: ReturnType<typeof sessionOf>;
      // The model calls that opened and have not closed, by the id the stream names them with.
      const open: OpenCalls = new Map();
      const lines = createInterface({ input: child.stdout });
      lines.on("line", (line) => {
        if (refused) return;
        if (unchecked !== undefined) {
          const { seen, failure } = roleCheck(line, unchecked);
          if (seen) unchecked = undefined;
          if (failure !== null) {
            refused = true;
            listener({ type: "result", text: failure, isError: true, usage: null });
            void stop();
            return;
          }
        }
        keyed ??= keyedLogin(line);
        if (named === undefined) {
          named = sessionOf(line);
          if (named) listener({ type: "session", ...named });
        }
        const control = controlRequestOf(line);
        if (control?.subtype === "can_use_tool") {
          waiting.set(control.id, control.request.input);
          if (typeof control.request.tool_use_id === "string") requested.set(control.request.tool_use_id, control.id);
        }
        // The CLI waits for an answer to every request it makes, so one the adapter does not take is answered as an error.
        else if (control) respond({ subtype: "error", request_id: control.id, error: `Owlery answers no control request of the subtype ${String(control.subtype)}` });
        for (const event of eventsForLine(line, launch === "refresh" ? undefined : launch.tools, keyed === true, open)) {
          if (event.type === "permission-withdrawn") waiting.delete(event.id);
          // The turn is over, and the end of the input ends the session. An answer given after it is written nowhere: the ended stream takes none.
          if (event.type === "result") child.stdin.end();
          // A session that goes on with a conversation reports what the whole of it used, so what its earlier starts used is taken away.
          listener(event.type === "result" && event.usage !== null && resume !== undefined ? { ...event, usage: usageLess(event.usage, resume.used) } : event);
        }
        for (const id of failedCallsOf(line)) if (requested.has(id)) listener({ type: "call-failed", id: requested.get(id)! });
      });
      // The CLI's own process, whose resident memory the daemon reads as the agent's.
      return { stop, answer, ...(child.pid === undefined ? {} : { pid: child.pid }), ...(launch === "refresh" || launch.rules === null ? {} : { rules: launch.rules }) };
    },
    rulesOf(role, stage) {
      try {
        const { bundleDir } = options;
        return bundleDir === undefined ? null : rulesAt(bundleDir, stage ?? stageFor(loadWorkflow(bundleDir), role)).rules;
      } catch {
        // The start reads the same files, and fails with the sentence that names the one it lacks.
        return null;
      }
    },
    async notice() {
      try {
        const { cli, path } = await located();
        // The CLI is run anew at each call, with a session's environment, so the answer is the version a session would run now.
        // What it printed decides, whatever its exit code, and a CLI that does not answer in the lookup's time has printed nothing.
        const printed = await new Promise<string>((resolve) => {
          execFile(cli, ["--version"], { cwd: homeFolder(env), env: claudeEnv(env, path), encoding: "utf8", timeout: options.lookupTimeoutMs ?? 10_000 }, (_error, stdout) => resolve(stdout)).stdin?.end();
        });
        return versionNotice(printed);
      } catch {
        // No CLI was found, or it could not be run: the first session says what failed.
        return null;
      }
    },
    defaultLoginFolder,
    conversationsOf: conversationsIn,
    // The CLI the lookup finds signs a folder in and out, under the environment a role session is given, so no variable of the daemon's reaches it.
    logins: claudeLogins({ locate: located, envOf: (path, folder) => claudeEnv(env, path, folder), ownFolder: defaultLoginFolder, ownStateFile }),
    // The live listing runs as the sign-in does. The default login's folder the login shell names none for is read as a pane under System default reads it, with no config folder named.
    runningConversations: claudeRunning({ locate: located, envOf: (path, folder) => claudeEnv(env, path, folder), named: (folder) => answered?.configDir !== null || folder !== defaultLoginFolder(), home: env.HOME || homedir() }),
    keepsConversation: keepsIn,
    listConversations: (folder) => keptIn(folder),
    loggedUsage: loggedUsageIn,
  };
}
