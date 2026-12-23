// What is Claude Code's alone in the panes the daemon resumes and the
// conversations it brings in: which conversations run now under a config
// folder, as the CLI's own live listing `claude agents --json` names them,
// run only under a folder that holds the CLI's state file; whether a config
// folder keeps a conversation, and with nothing written to it after a time,
// read from its transcript's name and time in the folder's `projects`; and
// the conversations a config folder keeps, each read from a bounded part of
// its transcript. The daemon reaches them through
// `RoleAdapter.runningConversations`, `RoleAdapter.keepsConversation` and
// `RoleAdapter.listConversations`, which name no vendor (docs/architecture.md,
// "What a session survives"). It opens every file of the CLI for reading
// alone and writes none.
import { existsSync, readdirSync, statSync } from "node:fs";
import { open, readdir } from "node:fs/promises";
import { join } from "node:path";
import type { KeptConversation, RunningConversation } from "./adapter";
import { failed, run } from "./claude-accounts";
import { stateFileOf } from "./claude-first-start";

/** The arguments of the CLI's live listing, which lists the sessions that run under the config folder `CLAUDE_CONFIG_DIR` names, or the default one, and starts none. */
export const AGENTS_ARGS: readonly string[] = ["agents", "--json"];

/** How long the daemon waits for the live listing before it reads it as one that cannot be read. Claude Code 2.1.335 answered in 0.12 to 0.14 seconds (probed 2026-12-05). */
export const LISTING_TIMEOUT_MS = 10_000;

/** The form of a conversation's id, which alone is joined into a path. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** What a reader of the listing says where it cannot read it. */
const CANNOT_SAY = "so it cannot say which conversations run.";

/**
 * Reads what `claude agents --json` printed: a JSON array of the sessions
 * that run, each an object whose `sessionId` is the conversation's id and
 * whose `pid` is its process where it is a whole number. Claude Code 2.1.335
 * printed `cwd`, `kind`, `name`, `pid`, `sessionId`, `startedAt` and `status`
 * in each (probed 2026-12-05). It throws, with a sentence, for an answer that
 * holds no JSON, no array, or a session with no id, so a listing whose shape
 * changed refuses rather than reads as none running.
 */
export function runningOf(printed: string): RunningConversation[] {
  let read: unknown;
  try {
    read = JSON.parse(printed);
  } catch {
    throw new Error(`claude ${AGENTS_ARGS.join(" ")} printed no JSON, ${CANNOT_SAY}`);
  }
  if (!Array.isArray(read)) throw new Error(`claude ${AGENTS_ARGS.join(" ")} printed no list of sessions, ${CANNOT_SAY}`);
  return read.map((entry: unknown) => {
    const { sessionId, pid } = (typeof entry === "object" && entry !== null ? entry : {}) as { sessionId?: unknown; pid?: unknown };
    if (typeof sessionId !== "string" || sessionId === "") throw new Error(`claude ${AGENTS_ARGS.join(" ")} listed a session with no id, ${CANNOT_SAY}`);
    return { conversation: sessionId, pid: typeof pid === "number" && Number.isInteger(pid) ? pid : null };
  });
}

/**
 * The adapter's `runningConversations`: `locate` finds the CLI and the PATH
 * of the person's login shell, `envOf` gives the environment a command is run
 * with under a config folder, or under none for null, `named` says, once the
 * CLI is found, whether a folder is one the CLI is told through
 * `CLAUDE_CONFIG_DIR`, and `home` is the person's home. The default login's
 * folder that the login shell names none for is not named: the CLI reads it
 * without the variable, and keeps its state file in the home. Where the
 * folder's state file, `.claude.json` of the folder or of the home
 * (`claude-first-start.ts#stateFileOf`), does not stand, the CLI has never run
 * under the folder, so no conversation runs there: it answers none and runs
 * nothing, since the listing would write that file and `backups/` into the
 * folder (probed 2026-12-05). Otherwise it runs the listing, which left
 * every file of a folder that had run the CLI as it was, and rejects, with a
 * sentence, where it exits otherwise than 0, runs past `timeoutMs` or prints
 * what `runningOf` refuses.
 */
export function claudeRunning(options: { locate: () => Promise<{ cli: string; path: string }>; envOf: (path: string, folder: string | null) => Record<string, string>; named: (folder: string) => boolean; home: string; timeoutMs?: number }): (folder: string) => Promise<RunningConversation[]> {
  const { locate, envOf, named, home } = options;
  return async (folder) => {
    const { cli, path } = await locate();
    const given = named(folder) ? folder : null;
    if (!existsSync(stateFileOf(given, home))) return [];
    const ran = await run(cli, [...AGENTS_ARGS], envOf(path, given), options.timeoutMs ?? LISTING_TIMEOUT_MS);
    if (ran.exitCode !== 0) throw failed(AGENTS_ARGS.join(" "), ran);
    return runningOf(ran.stdout);
  };
}

/** The transcripts of the conversation `conversation` in the project folders of the config folder's `projects`, each with when it was last written, and none for an id that is no conversation's and where `projects` cannot be read. It reads names and times alone. */
export function transcriptsOf(folder: string, conversation: string): { path: string; writtenAt: number }[] {
  if (!CONVERSATION_ID.test(conversation)) return [];
  const projects = join(folder, "projects");
  let names: string[];
  try {
    names = readdirSync(projects);
  } catch {
    return [];
  }
  return names.flatMap((name) => {
    const path = join(projects, name, `${conversation}.jsonl`);
    try {
      return [{ path, writtenAt: statSync(path).mtimeMs }];
    } catch {
      return [];
    }
  });
}

/**
 * Whether the config folder `folder` keeps the conversation `conversation`:
 * whether its transcript, `<id>.jsonl`, stands in a project folder of the
 * folder's `projects`, which a folder Owlery made links into the person's,
 * and with `writtenBy` whether no transcript of that name there was written
 * after that time. It reads names and times, and nothing of a transcript.
 * A file beside the project folders keeps none. An id that is no
 * conversation's is kept nowhere, and so is any where `projects` cannot be
 * read.
 */
export function keepsIn(folder: string, conversation: string, writtenBy = Infinity): boolean {
  const written = transcriptsOf(folder, conversation);
  return written.length > 0 && written.every(({ writtenAt }) => writtenAt <= writtenBy);
}

/** The bytes read at a transcript's start and at its end, where it holds more than both (`keptIn`). A person's transcripts held 611 MB, the largest 57 MB (2026-12-05), and a line of a request's text that Claude Code 2.1.335 writes held up to 39 KB, so the end's bound holds several of them and a folder line among them. */
export const HEAD_BYTES = 64 * 1024;
export const TAIL_BYTES = 256 * 1024;

/** The most characters of a title or a first prompt the list keeps, its white space made one space each. */
const TITLE_CHARS = 200;

/** The lines a part of a transcript holds whole, each read as JSON where it is an object, in the file's order. A line a bound cuts reads as none: no part of one line's object short of the whole is an object. */
function linesOf(text: string): Record<string, unknown>[] {
  return text.split("\n").flatMap((line) => {
    try {
      const read: unknown = JSON.parse(line);
      return typeof read === "object" && read !== null && !Array.isArray(read) ? [read as Record<string, unknown>] : [];
    } catch {
      return [];
    }
  });
}

/** A text with its white space made one space each and its ends trimmed, cut to `TITLE_CHARS`, or null where none is left. */
function titleOf(text: string): string | null {
  const said = text.replace(/\s+/gu, " ").trim();
  return said === "" ? null : said.length > TITLE_CHARS ? `${said.slice(0, TITLE_CHARS - 1)}…` : said;
}

/** What a person typed in a line of type `user`: its text, where it is no note of the CLI's (`isMeta`), no subagent's, no tool's result and no command the CLI records in tags, and null otherwise. */
function promptOf(line: Record<string, unknown>): string | null {
  if (line.type !== "user" || line.isMeta === true || line.isSidechain === true) return null;
  const { content } = (typeof line.message === "object" && line.message !== null ? line.message : {}) as { content?: unknown };
  const text = typeof content === "string" ? content : Array.isArray(content) ? (content as { type?: unknown; text?: unknown }[]).find((block) => block.type === "text" && typeof block.text === "string")?.text : undefined;
  if (typeof text !== "string" || text.trimStart().startsWith("<")) return null;
  return titleOf(text);
}

/**
 * One transcript, read from the `head` bytes at its start and the `tail`
 * bytes at its end, or whole where it holds no more than both: the folder
 * and the branch of its newest line that names a folder, in the end's part
 * where one stands whole there and else in the start's, a branch that names
 * no branch (`HEAD`) read as none; its newest title (`ai-title`), and else
 * its first prompt in the start's part; and its file's modified time. A
 * subagent's line (`isSidechain`) names nothing. Where no line names a
 * folder, or the file cannot be opened, it is listed as not read.
 */
async function readTranscript(path: string, conversation: string, bounds: { head: number; tail: number }): Promise<KeptConversation> {
  let handle;
  try {
    handle = await open(path, "r");
  } catch {
    return { conversation, lastAt: 0, read: false };
  }
  try {
    const { size, mtimeMs } = await handle.stat();
    const part = async (from: number, length: number): Promise<string> => {
      const buffer = Buffer.alloc(length);
      const { bytesRead } = await handle.read(buffer, 0, length, from);
      return buffer.subarray(0, bytesRead).toString("utf8");
    };
    const whole = size <= bounds.head + bounds.tail;
    const start = linesOf(await part(0, whole ? size : bounds.head));
    const end = whole ? [] : linesOf(await part(size - bounds.tail, bounds.tail));
    const placed = (lines: Record<string, unknown>[]) => lines.findLast((line) => typeof line.cwd === "string" && line.cwd !== "" && line.isSidechain !== true);
    const place = placed(end) ?? placed(start);
    if (place === undefined) return { conversation, lastAt: mtimeMs, read: false };
    const branch = typeof place.gitBranch === "string" && place.gitBranch !== "" && place.gitBranch !== "HEAD" ? place.gitBranch : null;
    const titled = (lines: Record<string, unknown>[]) => lines.findLast((line) => line.type === "ai-title" && typeof line.aiTitle === "string");
    const title = titled(end) ?? titled(start);
    const named = title === undefined ? null : titleOf(title.aiTitle as string);
    return { conversation, lastAt: mtimeMs, read: true, folder: place.cwd as string, branch, title: named ?? start.map(promptOf).find((prompt) => prompt !== null) ?? null };
  } catch {
    return { conversation, lastAt: 0, read: false };
  } finally {
    await handle.close();
  }
}

/**
 * The adapter's `listConversations`: the conversations the config folder
 * `folder` keeps, each a transcript `<id>.jsonl` named for a conversation's
 * id in a project folder of its `projects`, which a folder Owlery made links
 * into the person's. A subagent's transcript stands in a folder of its
 * parent's (`<id>/subagents/`), and a file named for no conversation is no
 * conversation, so neither is listed. Each is read as `readTranscript`
 * reads it, from a bounded part at its start and its end, and opened for
 * reading alone. A folder whose `projects` cannot be read keeps none.
 */
export async function keptIn(folder: string, bounds: { head: number; tail: number } = { head: HEAD_BYTES, tail: TAIL_BYTES }): Promise<KeptConversation[]> {
  const projects = join(folder, "projects");
  let names: string[];
  try {
    names = await readdir(projects);
  } catch {
    return [];
  }
  const kept: KeptConversation[] = [];
  for (const name of names) {
    let files: string[];
    try {
      files = await readdir(join(projects, name));
    } catch {
      continue;
    }
    for (const file of files) {
      const conversation = file.endsWith(".jsonl") ? file.slice(0, -".jsonl".length) : "";
      if (CONVERSATION_ID.test(conversation)) kept.push(await readTranscript(join(projects, name, file), conversation, bounds));
    }
  }
  return kept;
}
