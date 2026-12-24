// Where a work item's committed records are read (issue #1922,
// `frame/design.md` H1): the folder git is run in, and the work item's
// directory in it. The daemon's readers of a commit's records that also answer
// for a work item with no folder take that place from here
// (`daemon-record.ts#RecordSubject.placeOf`): the facts of the branch's head
// and the inspection sheet (`daemon-reads.ts`), the late reversals
// (`late-reversals.ts`) and the look for a pull request
// (`pull-request-find.ts`). A reader that writes in the worktree, or reads what
// no commit holds, looks in the worktree itself
// (`decision-record.ts#workItemDirectory`).
import { existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import type { WorkItem } from "../shared/protocol-work-item";
import { workItemDirectory } from "./decision-record";
import type { Held } from "./repositories";
import type { StoredRecord } from "./worktree-archive";

/** The place of a work item's committed records: a folder of the clone git is run in, and the work item's directory as an absolute path under that folder. The directory need not stand on disk there, so a reader that takes a place reads a commit and never the disk. */
export interface RecordPlace {
  folder: string;
  directory: string;
}

/** The directory of a place from the top of its folder, joined with `/`, as git names a path. */
export function placePath({ folder, directory }: RecordPlace): string {
  return relative(folder, directory).split(sep).join("/");
}

/** The directory of a work item in its worktree as `decision-record.ts#workItemDirectory` finds it, from the worktree's top, joined with `/`, or null where it finds none. */
export function directoryFromTop({ worktree, branch }: Pick<WorkItem, "worktree" | "branch">): string | null {
  const directory = workItemDirectory(worktree, branch);
  return directory === null ? null : placePath({ folder: worktree, directory });
}

/** Whether git can run in the worktree's folder: whether it holds a `.git`. A folder that is still being copied back can hold the work item's directory and no `.git` yet, and git reads nothing in it then. */
const worktreeStands = (worktree: string): boolean => existsSync(join(worktree, ".git"));

/** The place of a work item's records in its worktree, or null where no worktree stands at the path and where it holds no directory of the work item. */
export function worktreePlace({ worktree, branch }: Pick<WorkItem, "worktree" | "branch">): RecordPlace | null {
  const directory = worktreeStands(worktree) ? workItemDirectory(worktree, branch) : null;
  return directory === null ? null : { folder: worktree, directory };
}

/**
 * The place of a work item's records, the first of these that gives one:
 *
 * - its worktree, with the directory found there;
 * - the store of the archive that removed its folder, `stored`: the
 *   repository's folder, with the directory the store names;
 * - its branch, where its folder is gone and no such store stands: the
 *   repository's folder, with the directory `onBranch` gives, the one the last
 *   read of the branch that was answered found there, or null.
 *
 * Null where none does.
 */
export function recordPlace({ item, repository }: Held, stored: StoredRecord | undefined, onBranch: () => string | null): RecordPlace | null {
  const inWorktree = worktreePlace(item);
  if (inWorktree !== null) return inWorktree;
  const path = stored !== undefined ? (stored.copy?.path ?? null) : existsSync(item.worktree) ? null : onBranch();
  return path === null ? null : { folder: repository.folder, directory: join(repository.folder, path) };
}

/** Whether git could still run in the folder of a place, asked once what was read there was read: a worktree can go meanwhile, and the reads of git that were left then failed. The repository's own folder is not asked for. */
export function placeStood({ folder }: RecordPlace, { worktree }: Pick<WorkItem, "worktree">): boolean {
  return folder !== worktree || worktreeStands(worktree);
}
