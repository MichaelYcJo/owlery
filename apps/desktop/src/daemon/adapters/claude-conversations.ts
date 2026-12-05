// What is Claude Code's alone in the panes the daemon resumes: which
// conversations run now under a config folder, as the CLI's own live listing
// `claude agents --json` names them, run only under a folder that holds the
// CLI's state file, and whether a config folder keeps a conversation, read
// from whether its transcript stands in the folder's `projects`. The daemon
// reaches it through `RoleAdapter.runningConversations` and
// `RoleAdapter.keepsConversation`, which name no vendor (docs/architecture.md,
// "What a session survives"). It opens every file of the CLI for reading
// alone and writes none.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { RunningConversation } from "./adapter";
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

/**
 * Whether the config folder `folder` keeps the conversation `conversation`:
 * whether its transcript, `<id>.jsonl`, stands in a project folder of the
 * folder's `projects`, which a folder Owlery made links into the person's.
 * It reads names alone, and nothing of a transcript. An id that is no
 * conversation's is kept nowhere, and so is any where `projects` cannot be
 * read.
 */
export function keepsIn(folder: string, conversation: string): boolean {
  if (!CONVERSATION_ID.test(conversation)) return false;
  const projects = join(folder, "projects");
  let names: string[];
  try {
    names = readdirSync(projects);
  } catch {
    return false;
  }
  return names.some((name) => existsSync(join(projects, name, `${conversation}.jsonl`)));
}
