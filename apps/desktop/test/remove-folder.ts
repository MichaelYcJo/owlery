// The removal of a folder a case made, made once. A recursive removal lists a
// folder and removes what it listed, so a file a process writes into the
// folder after that listing stops it with `ENOTEMPTY`. Such a process is one
// the case did not wait for, such as a git process of a daemon the case had
// not closed, and a second try would hide it, so the removal throws an error
// that names what that process wrote. Under Electron 45.3.3's Node.js 24.22.3
// the removal stops at the first folder it cannot remove and leaves the paths
// it had not reached yet beside the written ones (2026-11-30), so what stands
// after it is no list of what was written. So each path is read before the
// removal, with what tells whether it was written since, and one that stands
// as it stood is left out of the name. `remove-folder.test.ts` holds the name
// against such a writer.
import { type Dirent, lstatSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

/** What the read gives, or nothing where the path went while its folder was read. */
function standing<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code === "ENOENT" || code === "ENOTDIR") return undefined;
    throw error;
  }
}

/**
 * Each path under `folder`, relative to it, with its mark: the path's inode,
 * which another file or folder made at the path does not share, and for a
 * path that is no folder the time it was last written. A folder's own time
 * moves as the removal takes what it holds, so its mark leaves that out. A
 * path that went while it was read gives nothing, and so does a `folder` that
 * is not there or is no folder.
 */
function pathsUnder(folder: string, at = ""): [string, string][] {
  const entries: Dirent[] = standing(() => readdirSync(join(folder, at), { withFileTypes: true })) ?? [];
  return entries.flatMap((entry): [string, string][] => {
    const path = join(at, entry.name);
    const stat = standing(() => lstatSync(join(folder, path), { bigint: true }));
    if (stat === undefined) return [];
    return stat.isDirectory() ? [[path, String(stat.ino)], ...pathsUnder(folder, path)] : [[path, `${String(stat.ino)} ${String(stat.mtimeNs)}`]];
  });
}

/**
 * Removes `folder` with every file in it, with one `rmSync`, or with the
 * `remove` a case gives in its place. Where something a process wrote during
 * the removal keeps the folder from going (`ENOTEMPTY`), it throws an error
 * and leaves what stands. A write the removal still took raises nothing. The
 * error names each path, relative to the folder, that stands under it after
 * the removal and came into it or was written during the removal, and says
 * that none stands where what the process wrote went again. A folder that is
 * not there is no failure, a path that is a file is removed as one, and any
 * other failure is thrown as it came.
 */
export function removeFolder(folder: string, remove = (at: string): void => rmSync(at, { recursive: true, force: true })): void {
  const before = new Map(pathsUnder(folder));
  try {
    remove(folder);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOTEMPTY") throw error;
    const written = pathsUnder(folder).flatMap(([path, mark]) => (before.get(path) === mark ? [] : [path]));
    const named = written.length === 0 ? "nothing it wrote stands there now" : `these paths came into it or were written: ${JSON.stringify(written.sort())}`;
    throw new Error(`${folder} was not removed: a process the case did not wait for wrote into it during the removal, and ${named}`, { cause: error });
  }
}
