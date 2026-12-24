// The one way the daemon writes a file of a work item's directory, under a
// worktree's records root: a round record, the record of decisions and
// questions, a `routing.md`. A worktree is a checkout the daemon did not
// write, so a commit of the branch can put a link at a work item's directory,
// at a folder below it or at a record's own path, and a write through one
// lands outside the worktree. So the path is checked before each write, part
// by part: each folder from the worktree's top to the file is a folder and
// no link, and nothing but a plain file stands at the file's own path. The
// folders that do not stand are made.
//
// The check and the write are two steps, so a link put in the way between
// them is written through. What the check holds off is a link a commit or an
// earlier session left, which is there when the write begins.
import { lstatSync, mkdirSync, type Stats } from "node:fs";
import { dirname, isAbsolute, join, relative, sep } from "node:path";
import { partialOf, writeWholeFile } from "./whole-file";

/** What stands at a path, a link as itself, or null where nothing does. It throws what refused the read otherwise. */
function standing(path: string): Stats | null {
  try {
    return lstatSync(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/**
 * Why `writeRecordFile` writes no record at `file`, as a sentence that does
 * not name the file, or null where what stands on the way to it refuses no
 * write. It changes nothing. It refuses where the path is the worktree's own
 * or outside it; where a part of the path above the file is a link, to a
 * folder inside the worktree or outside it alike, or is no folder; where a
 * link stands at the file's path, one that leads nowhere among them, or what
 * stands there is no plain file; and where a link stands at the path of the
 * partial file the write goes through. The parts above the worktree's top are
 * not read: a worktree reached through a link is the worktree. It throws what
 * refused a read of a part otherwise.
 */
export function recordPathRefused(worktree: string, file: string): string | null {
  const path = relative(worktree, file);
  const parts = path.split(sep);
  if (path === "" || parts[0] === ".." || isAbsolute(path)) return "the path is not inside the worktree.";
  let folder = "";
  for (const part of parts.slice(0, -1)) {
    folder = join(folder, part);
    const stands = standing(join(worktree, folder));
    // Nothing stands below a folder that does not.
    if (stands === null) return null;
    if (stands.isSymbolicLink()) return `${folder} is a link, and each folder above a record is a folder of the worktree itself.`;
    if (!stands.isDirectory()) return `${folder} is not a folder.`;
  }
  const stands = standing(file);
  if (stands?.isSymbolicLink()) return "a link stands at that path, and a record is a file of its own.";
  if (stands !== null && !stands.isFile()) return "what stands at that path is not a plain file.";
  // The path `writeWholeFile` writes before it renames, where a link would be written through.
  const partial = partialOf(file);
  if (standing(partial)?.isSymbolicLink()) return `a link stands at ${relative(worktree, partial)}, which the write goes through.`;
  return null;
}

/**
 * Writes `text` to `file`, a file inside the worktree, whole
 * (`whole-file.ts#writeWholeFile`), after making each folder above it that
 * does not stand. Where `recordPathRefused` gives a reason, it throws a
 * sentence that names the file by its path from the worktree's top with that
 * reason, with nothing written and no folder made.
 */
export function writeRecordFile(worktree: string, file: string, text: string): void {
  const refused = recordPathRefused(worktree, file);
  if (refused !== null) throw new Error(`Owlery writes no record at ${relative(worktree, file)}: ${refused}`);
  // One at a time below the worktree's top, so a worktree that is gone is not made again.
  let folder = worktree;
  for (const part of relative(worktree, dirname(file)).split(sep)) {
    folder = join(folder, part);
    if (folder !== worktree && standing(folder) === null) mkdirSync(folder);
  }
  writeWholeFile(file, text);
}
