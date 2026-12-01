// The real path of a folder, which several subjects of the daemon read to
// find the work item whose worktree a folder is. It reads no state of the
// daemon.
import { realpathSync } from "node:fs";

/** A folder's real path, or the path as given where it does not stand. */
export function realPathOf(folder: string): string {
  try {
    return realpathSync(folder);
  } catch {
    return folder;
  }
}
