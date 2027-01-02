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
//
// A write puts a whole file in the place of the one that stands, and a change
// of a file that a session left is written into the file itself
// (`rewriteRecordFile`).
//
// Each write is told to whoever asks (`onRecordWrite`), so what holds the
// records' texts while a stage's session runs (`session-record.ts`) knows
// Owlery's own writes from the session's. The one record written past it, by
// `daemon-line-comments.ts`, is written only while no chain runs.
import { chmodSync, closeSync, constants, ftruncateSync, lstatSync, mkdirSync, openSync, readFileSync, rmSync, type Stats, writeSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { repositoryFileText } from "./repository-file";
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

/** Why nothing is written or removed at `file` for what stands above it, as `recordPathRefused` states it, or null where nothing there refuses it. */
function foldersRefused(worktree: string, file: string): string | null {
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
  return null;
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
  const refused = foldersRefused(worktree, file);
  if (refused !== null) return refused;
  const stands = standing(file);
  if (stands?.isSymbolicLink()) return "a link stands at that path, and a record is a file of its own.";
  if (stands !== null && !stands.isFile()) return "what stands at that path is not a plain file.";
  // The path `writeWholeFile` writes before it renames, where a link would be written through.
  const partial = partialOf(file);
  if (standing(partial)?.isSymbolicLink()) return `a link stands at ${relative(worktree, partial)}, which the write goes through.`;
  return null;
}

/** One write of a record: the file, its text before the write, null where none stood or none could be read, the text written, and the change that gave it, applied to a text that need not be the one that stood, or null where the writer gave none. */
export interface RecordWrite {
  file: string;
  stood: string | null;
  text: string;
  change: ((stood: string | null) => string) | null;
}

/** Whoever is told of each write of a record. */
const told = new Set<(write: RecordWrite) => void>();

/** Has `tell` told of each write `writeRecordFile` makes, in the turn that made it, until what it gives is called. */
export function onRecordWrite(tell: (write: RecordWrite) => void): () => void {
  told.add(tell);
  return () => void told.delete(tell);
}

/** The text at `file` for `RecordWrite.stood`. */
function stoodAt(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

/**
 * Writes `text` to `file`, a file inside the worktree, whole
 * (`whole-file.ts#writeWholeFile`), after making each folder above it that
 * does not stand. Where `recordPathRefused` gives a reason, it throws a
 * sentence that names the file by its path from the worktree's top with that
 * reason, with nothing written and no folder made. A writer whose text is a
 * change of the text that stood gives that `change`, which a write while a
 * stage's session runs owes (`onRecordWrite`, `session-record.ts`).
 */
export function writeRecordFile(worktree: string, file: string, text: string, change: RecordWrite["change"] = null): void {
  const path = relative(worktree, file);
  const refused = recordPathRefused(worktree, file);
  if (refused !== null) throw new Error(`Owlery writes no record at ${path}: ${refused}`);
  // One at a time below the worktree's top, so a worktree that is gone is not made again.
  let folder = worktree;
  for (const part of path.split(sep).slice(0, -1)) {
    folder = join(folder, part);
    if (standing(folder) === null) mkdirSync(folder);
  }
  const stood = told.size === 0 ? null : stoodAt(file);
  writeWholeFile(file, text);
  for (const tell of told) tell({ file, stood, text, change });
}

/**
 * Changes the text of the plain file at `file`, a file inside the worktree,
 * to what `change` gives for the bytes that stand, or leaves it where that is
 * null. The text is written into the file that stands, where
 * `writeRecordFile` puts another in its place, so a program that a session
 * left running and that holds the file open to append goes on in the file git
 * reads, and the file keeps its mode. The read and the write stand in one turn
 * of the thread. A file that has a second name, which may stand outside the
 * worktree, and one its owner cannot write get another in their place, with
 * the mode they had. It throws as `writeRecordFile` does, with nothing
 * written, and where a write fails, such as on a full disk, it puts the text
 * that stood back and throws what refused the write. It tells of the write
 * with `again`, the change as one of a text.
 */
export function rewriteRecordFile(worktree: string, file: string, change: (stood: Buffer) => string | null, again: RecordWrite["change"] = null): void {
  const refused = recordPathRefused(worktree, file);
  if (refused !== null) throw new Error(`Owlery writes no record at ${relative(worktree, file)}: ${refused}`);
  const { mode, nlink } = lstatSync(file);
  if (nlink > 1 || (mode & constants.S_IWUSR) === 0) {
    const text = change(readFileSync(file));
    if (text === null) return;
    writeRecordFile(worktree, file, text, again);
    return chmodSync(file, mode & 0o777);
  }
  const at = openSync(file, constants.O_RDWR | constants.O_NOFOLLOW);
  try {
    const before = readFileSync(at);
    const text = change(before);
    if (text === null) return;
    const after = Buffer.from(text);
    const writes = (bytes: Buffer): void => {
      for (let wrote = 0; wrote < bytes.length; ) wrote += writeSync(at, bytes, wrote, bytes.length - wrote, wrote);
      ftruncateSync(at, bytes.length);
    };
    try {
      writes(after);
    } catch (error) {
      try {
        writes(before);
      } catch {
        // The caller is told why the text was not written, not why what stood could not be put back.
      }
      throw error;
    }
    for (const tell of told) tell({ file, stood: before.toString("utf8"), text, change: again });
  } finally {
    closeSync(at);
  }
}

/** Removes what stands at a record's path, a link as itself and a folder with what it holds, and nothing where nothing stands. It throws, with nothing removed, where a part of the path above it is a link or no folder, as `recordPathRefused` states. */
export function removeRecordFile(worktree: string, file: string): void {
  const refused = foldersRefused(worktree, file);
  if (refused !== null) throw new Error(`Owlery removes nothing at ${relative(worktree, file)}: ${refused}`);
  rmSync(file, { recursive: true, force: true });
}
