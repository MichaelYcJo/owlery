// A renamed branch's new name in the work item's records. Owlery finds a work
// item's directory by the branch its `routing.md` names, so a branch renamed
// without that row takes the records out of the window. This module finds the
// `routing.md` a rename of the branch has to write, says why the rename is
// refused where that file could not take the new name, and writes the name
// once the branch bears it. The order of these acts, and git's rename between
// them, are `daemon-work-items.ts#WorkItemsSubject.renameWorkItem`'s.
import { existsSync, lstatSync } from "node:fs";
import { join, relative } from "node:path";
import { ROUTING_FILE, recordDirectories, workItemDirectories } from "./decision-record";
import { THREADS, branchesNamed, directoriesNaming, filesUnderThreads } from "./record-at-commit";
import { recordPathRefused, writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { declaredBranch, withBranch } from "./routing-declaration";
import { branchOfHead } from "./worktree-git";

/** The work item a rename of its branch is asked for: the repository's folder, its worktree, the branch's name before the rename, and whether an archive removed the worktree's folder. */
export interface Renamed {
  repo: string;
  worktree: string;
  branch: string;
  archivedAway: boolean;
}

/** Whether the work item's records can take a new name: why not, as the sentence the person reads, or the `routing.md` the name is written into, null where no directory names the branch and the rename writes none. */
export type RoutingFound = { refused: string } | { file: string | null };

/** Why a step failed, closed as a sentence. */
const closed = (error: unknown): string => `${(error instanceof Error ? error.message : String(error)).replace(/[.\s]+$/u, "")}.`;

/** Git's own words of a read that failed, without the command line Node writes before them. */
const gitSaid = (error: unknown): string => closed(new Error((error instanceof Error ? error.message : String(error)).replace(/^Command failed: [^\n]*\n(?=.*\S)/su, "")));

/** Whether the directory's `routing.md` is a link to a file that names the branch. `workItemDirectories` reads no link, and the pull request's check does. */
function linksTo(directory: string, branch: string): boolean {
  const file = join(directory, ROUTING_FILE);
  try {
    return lstatSync(file).isSymbolicLink() && declaredBranch(repositoryFileText(file, "followed") ?? "") === branch;
  } catch {
    return false;
  }
}

/** Every directory of the worktree's records that names the branch, one whose `routing.md` is a link among them. */
function namingHere(worktree: string, branch: string): string[] {
  return [...workItemDirectories(worktree, branch), ...recordDirectories(worktree).filter((directory) => linksTo(directory, branch))].sort();
}

/** The refusal where two directories or more name the branch. */
const severalSays = (branch: string, paths: readonly string[], where: string): string => `The branch ${branch} keeps its name, since ${paths.join(" and ")} both name it ${where}, and Owlery cannot tell which holds the work item's records. It can be renamed once one of them alone names it.`;

/** Why the `routing.md` cannot take the name `to` as it stands, as a sentence, or null where a read shows no reason. */
function rowRefused(worktree: string, file: string, branch: string, to: string): string | null {
  const refused = (why: unknown): string => `The branch ${branch} keeps its name, since ${relative(worktree, file)} cannot take the new one: ${closed(why)} It can be renamed once that file takes the name.`;
  try {
    const path = recordPathRefused(worktree, file);
    if (path !== null) return refused(path);
    withBranch(repositoryFileText(file) ?? "", to);
    return null;
  } catch (error) {
    return refused(error);
  }
}

/**
 * Finds the `routing.md` a rename of the branch to `to` writes, and refuses
 * the rename where that file cannot be told or cannot take the name. It reads
 * alone. The branch's head is read where the worktree gives no one directory
 * that names the branch, and where the worktree stands on another branch,
 * whose files are not the ones the branch's records are committed from. The
 * rename is refused:
 *
 * - where two directories name the branch, in the worktree, or at the head
 *   where the worktree has none;
 * - where git cannot read the head;
 * - where a directory names the branch at the head, and the worktree's folder
 *   is gone, stands on another branch, or holds no directory that does;
 * - where the file is a link, has a link above it, or holds a row that cannot
 *   name `to`.
 *
 * Where no directory names the branch in either place there is no file to
 * write, and the rename is not refused.
 */
export async function routingFound({ repo, worktree, branch, archivedAway }: Renamed, to: string): Promise<RoutingFound> {
  const stands = existsSync(worktree);
  const here = stands ? namingHere(worktree, branch) : [];
  if (here.length > 1) return { refused: severalSays(branch, here.map((each) => relative(worktree, each)), "in the worktree") };
  const on = stands ? await branchOfHead(worktree) : null;
  const elsewhere = on !== null && on !== branch;
  const [only] = here;
  if (only === undefined || elsewhere) {
    let names: string[];
    try {
      // A plan and a rename ask git with no limit of their own, as `worktrees.ts#planBranchRename` does.
      const { signal } = new AbortController();
      names = directoriesNaming(await branchesNamed(repo, await filesUnderThreads(repo, `refs/heads/${branch}`, signal), signal), branch);
    } catch (error) {
      return { refused: `The branch ${branch} keeps its name, since Owlery could not read the records at its head: ${gitSaid(error)} It can be renamed once git can read them.` };
    }
    const [name] = names;
    const path = `${THREADS}/${name ?? ""}`;
    if (names.length > 1) return { refused: severalSays(branch, names.map((each) => `${THREADS}/${each}`), "at its head") };
    if (name !== undefined) {
      const keeps = `The branch ${branch} keeps its name, since the work item's records in ${path} name it and cannot take the new one`;
      if (!stands) return { refused: `${keeps}: the worktree's folder ${worktree} is gone. The branch can be renamed once ${archivedAway ? "the work item is restored" : "its worktree stands there again"}.` };
      if (elsewhere) return { refused: `${keeps}: the worktree ${worktree} stands on the branch ${on}. The branch can be renamed once the worktree stands on it again.` };
      return { refused: `${keeps}: ${path}/${ROUTING_FILE} in the worktree ${worktree} is missing or names no branch ${branch}. The branch can be renamed once that file stands there as the branch's head holds it.` };
    }
  }
  if (only === undefined) return { file: null };
  const file = join(only, ROUTING_FILE);
  const refused = rowRefused(worktree, file, branch, to);
  return refused === null ? { file } : { refused };
}

/** Writes the `routing.md` once with the text it holds, right before git renames the branch, so what would refuse the later write refuses the rename. Gives why the file cannot take the name, or null where it can. */
export function routingTried(worktree: string, file: string, branch: string, to: string): string | null {
  const refused = rowRefused(worktree, file, branch, to);
  if (refused !== null) return refused;
  try {
    writeRecordFile(worktree, file, repositoryFileText(file) ?? "");
    return null;
  } catch (error) {
    return `The branch ${branch} keeps its name, since the new one cannot be written into ${relative(worktree, file)}: ${closed(error)} It can be renamed once that file can be written.`;
  }
}

/**
 * Writes the name `to` into the row of the one directory of the worktree that
 * names `from`, once git renamed the branch, and gives whether it did, and
 * where a file still names `from`, the sentence that says which, why, and
 * which row the person writes. The worktree is read again, since a
 * directory can be declared or taken back while git renames: where none
 * names `from` and `checked`, the file the rename was checked on, is gone or
 * names another branch by now, there is nothing to write and nothing to say.
 */
export function routingRenamed(worktree: string, checked: string | null, from: string, to: string): { written: boolean; said: string | null } {
  const files = namingHere(worktree, from).map((directory) => join(directory, ROUTING_FILE));
  const says = (named: readonly string[], why: string): { written: false; said: string } => ({
    written: false,
    said: `The branch is now ${to}, but ${named.map((file) => relative(worktree, file)).join(" and ")} still ${named.length > 1 ? "name" : "names"} ${from}: ${why} Owlery finds the work item's records again once you write the row \`| Branch | ${to} |\` there${named.length > 1 ? ", in the one that is the work item's" : ""}.`,
  });
  if (files.length > 1) return says(files, "Owlery cannot tell which is the work item's.");
  const file = files[0] ?? checked;
  if (file === null) return { written: false, said: null };
  try {
    const text = repositoryFileText(file);
    if (text === null || declaredBranch(text) !== from) return { written: false, said: null };
    writeRecordFile(worktree, file, withBranch(text, to));
    return { written: true, said: null };
  } catch (error) {
    return says([file], closed(error));
  }
}
