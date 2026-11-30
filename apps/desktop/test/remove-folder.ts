// The removal of a folder a case made, made once. A recursive removal lists a
// folder and removes what it listed, so a file a process writes into the
// folder after that listing stops it with `ENOTEMPTY`. Such a process is one
// the case did not wait for, such as a git process of a daemon the case had
// not closed, and a second try would hide it, so the removal throws an error
// that names what came late. Under Electron 45.3.3's Node.js 24.22.3 the
// removal stops at the first folder it cannot remove and leaves the paths it
// had not reached yet beside the late ones (2026-11-30), so what stands after
// it is no list of what came late; the paths that stood before the removal
// are read first and left out of the name. `remove-folder.test.ts` holds the
// name against such a writer.
import { type Dirent, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

/** Each path under `folder`, relative to it, a folder before what it holds. A folder that went while it was read gives nothing, and so does a path that is not there or is no folder. */
function pathsUnder(folder: string, at = ""): string[] {
  let entries: Dirent[];
  try {
    entries = readdirSync(join(folder, at), { withFileTypes: true });
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code === "ENOENT" || code === "ENOTDIR") return [];
    throw error;
  }
  return entries.flatMap((entry) => {
    const path = join(at, entry.name);
    return entry.isDirectory() ? [path, ...pathsUnder(folder, path)] : [path];
  });
}

/**
 * Removes `folder` with every file in it, with one `rmSync`. Where a file
 * came into it during the removal (`ENOTEMPTY`), it throws an error naming
 * each path, relative to the folder, that stands under it after the removal
 * and did not before it, and leaves what stands. A folder that is not there
 * is no failure, a path that is a file is removed as one, and any other
 * failure is thrown as it came.
 */
export function removeFolder(folder: string): void {
  const before = new Set(pathsUnder(folder));
  try {
    rmSync(folder, { recursive: true, force: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOTEMPTY") throw error;
    const late = pathsUnder(folder).filter((path) => !before.has(path));
    throw new Error(`${folder} was not removed: a process the case did not wait for wrote into it during the removal, and these paths came into it: ${JSON.stringify(late.sort())}`, { cause: error });
  }
}
