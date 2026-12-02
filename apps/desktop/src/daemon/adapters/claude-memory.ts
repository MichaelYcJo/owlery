// Where Claude Code keeps a config folder's auto-memory, and which folder a
// Claude Code pane's launch names for it (docs/architecture.md,
// "Authentication of the Claude adapter"). Claude Code keeps a repository's
// memory in `<config folder>/projects/<project>/memory` and lets a session
// write there with no question. Where `projects` is a link, as it is in an
// account folder Owlery made (`claude-accounts.ts#linkOwn`), the write
// resolves outside the session's folders, and Claude Code asks a person at
// each one (#533). `MEMORY_DIR_VARIABLE` names the folder that stands in the
// config folder's place when Claude Code builds that path, so a pane given
// the folder that holds the real `projects` writes its memory where it stood
// before, with no question, and Claude Code still derives `<project>`
// itself. The variable also moves two kinds of a subagent's memory: its
// user-scope memory, from `<config folder>/agent-memory` to
// `<folder>/agent-memory`, and its local-scope memory, from the working
// copy's `.claude/agent-memory-local` to
// `<folder>/projects/<project>/agent-memory-local`. So a folder is named
// only where the config folder's `agent-memory` is the real folder's or
// stands nowhere, and where nothing stands at the pane's folder's
// `.claude/agent-memory-local`, so no notes a subagent already kept go out
// of its reach. A subagent's first local-scope notes in a pane given the
// folder still stand under `<folder>/projects/<project>/agent-memory-local`,
// which every working copy of the repository shares, and a session of that
// working copy started without the variable does not read them. The folder
// is read at each launch, and nothing is stored.
import { lstatSync, realpathSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/**
 * The variable Claude Code reads as the folder whose `projects` holds a
 * session's auto-memory, in the config folder's place. Claude Code's
 * documentation does not list it: it was read in the executable of Claude
 * Code 2.1.334 and probed on 2.1.330 and 2.1.334 against a stand-in model,
 * and `pnpm run pane:memory` in `apps/desktop` shows whether the CLI on
 * `PATH` still reads it.
 */
export const MEMORY_DIR_VARIABLE = "CLAUDE_CODE_REMOTE_MEMORY_DIR";

/** Why a launch names no memory folder for a config folder: the folder is not known yet, it holds no `projects` that resolves, its `projects` is its own, the link's target is not named `projects`, its `agent-memory` is not the real folder's, or the folder the pane opens in keeps a subagent's local-scope memory at `.claude/agent-memory-local`. */
export type NoMemoryFolder = "unknown" | "no projects" | "own projects" | "projects named otherwise" | "agent-memory apart" | "agent-memory-local kept";

/** The folder a launch names for a config folder's memory, or none and why. */
export type MemoryFolder = { folder: string } | { folder: null; because: NoMemoryFolder };

/** The real path of `path`, or null where it resolves to nothing. */
function realOf(path: string): string | null {
  try {
    return realpathSync(path);
  } catch {
    return null;
  }
}

/** Whether anything stands at a path, a link that leads nowhere among it. */
function stands(path: string): boolean {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}

/**
 * The folder a Claude Code pane whose config folder is `configDir` and which
 * opens in `paneFolder` is told its memory stands under, read now. It is
 * `D`, the real parent of the real path `R` of `configDir/projects`, exactly
 * where all of these hold: `configDir` is known; `configDir/projects`
 * resolves; `R` is not the real path of `configDir` followed by `projects`,
 * so `projects` is a link of its own; `R`'s last name is `projects`; nothing
 * stands at `configDir/agent-memory`, a link that leads nowhere counting as
 * something, or it and `D/agent-memory` resolve to one real path; and
 * nothing stands at `paneFolder/.claude/agent-memory-local`, a link that
 * leads nowhere counting as something. In every other case it names none,
 * with the first condition that failed.
 */
export function memoryFolderOf(configDir: string | null, paneFolder: string): MemoryFolder {
  if (configDir === null) return { folder: null, because: "unknown" };
  const projects = realOf(join(configDir, "projects"));
  if (projects === null) return { folder: null, because: "no projects" };
  const config = realOf(configDir);
  if (config === null || projects === join(config, "projects")) return { folder: null, because: "own projects" };
  if (basename(projects) !== "projects") return { folder: null, because: "projects named otherwise" };
  const folder = dirname(projects);
  const memory = join(configDir, "agent-memory");
  if (stands(memory)) {
    const kept = realOf(memory);
    if (kept === null || kept !== realOf(join(folder, "agent-memory"))) return { folder: null, because: "agent-memory apart" };
  }
  if (stands(join(paneFolder, ".claude", "agent-memory-local"))) return { folder: null, because: "agent-memory-local kept" };
  return { folder };
}
