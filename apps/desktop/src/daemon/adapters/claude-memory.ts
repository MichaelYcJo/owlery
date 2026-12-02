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
// itself. The variable also moves a subagent's user-scope memory, kept in
// `<folder>/agent-memory`, so a folder is named only where that memory
// stays where it was. The folder is read at each launch, and nothing is
// stored.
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

/** Why a launch names no memory folder for a config folder: the folder is not known yet, it holds no `projects` that resolves, its `projects` is its own, the link's target is not named `projects`, or its `agent-memory` is not the real folder's. */
export type NoMemoryFolder = "unknown" | "no projects" | "own projects" | "projects named otherwise" | "agent-memory apart";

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
 * The folder a Claude Code pane whose config folder is `configDir` is told
 * its memory stands under, read now. It is `D`, the real parent of the real
 * path `R` of `configDir/projects`, exactly where all of these hold:
 * `configDir` is known; `configDir/projects` resolves; `R` is not the real
 * path of `configDir` followed by `projects`, so `projects` is a link of its
 * own; `R`'s last name is `projects`; and nothing stands at
 * `configDir/agent-memory`, a link that leads nowhere counting as something,
 * or it and `D/agent-memory` resolve to one real path. In every other case
 * it names none, with the first condition that failed.
 */
export function memoryFolderOf(configDir: string | null): MemoryFolder {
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
  return { folder };
}
