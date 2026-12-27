// A renamed branch's new name in the work item's records. Owlery finds a work
// item's directory by the branch its `routing.md` names, so a branch renamed
// without that row takes the records out of the window. This module finds the
// `routing.md` a rename of the branch has to write, says why the rename is
// refused where that file could not take the new name, and writes the name
// once the branch bears it. The order of these acts, and git's rename between
// them, are `daemon-work-items.ts#WorkItemsSubject.renameWorkItem`'s. A branch
// that a person renamed outside Owlery bears its new name before the row does,
// so here the module says why the records cannot take a name that stands
// (`routingToFollow`), and writes it (`routingTakes`), for
// `daemon-branch-follow.ts#BranchFollowSubject`.
import { existsSync, lstatSync } from "node:fs";
import { join, relative } from "node:path";
import { changesFrom } from "./branch-since-base";
import { fileAt } from "./commit-reads";
import { ROUTING_FILE, recordDirectories, workItemDirectories } from "./decision-record";
import { THREADS, branchesNamed, directoriesNaming, filesUnderThreads } from "./record-at-commit";
import { recordPathRefused, writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { declaredBranch, withBranch } from "./routing-declaration";
import { branchOfHead } from "./worktree-git";
import { underWay } from "./worktree-stands";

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
 * - where a directory names `to` already, in the worktree, or at the head
 *   where the head is read;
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
  // The directories that name the new name already: the branch would take their records for the work item's.
  const taken = new Set(stands ? namingHere(worktree, to).map((each) => relative(worktree, each)) : []);
  if (only === undefined || elsewhere) {
    let names: string[];
    try {
      // A plan and a rename ask git with no limit of their own, as `worktrees.ts#planBranchRename` does.
      const { signal } = new AbortController();
      const named = await branchesNamed(repo, await filesUnderThreads(repo, `refs/heads/${branch}`, signal), signal);
      names = directoriesNaming(named, branch);
      for (const each of directoriesNaming(named, to)) taken.add(`${THREADS}/${each}`);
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
  if (taken.size > 0) return { refused: `The branch ${branch} keeps its name, since ${[...taken].sort().join(" and ")} already ${taken.size > 1 ? "name" : "names"} ${to}, and Owlery would take the records there for the work item's. It can be renamed to another name.` };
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

/** Why a name that a branch bears already is not taken for the work item, as a clause with no period, and what has it taken, as the clause after "once", or null where the branch's old name alone does. */
export interface NotTaken {
  why: string;
  once: string | null;
}

/** Whether the work item's records can take the name its branch bears by now: why not, or the `routing.md` that holds the old name or the new one, null where the work item has no records. */
export type RowFound = NotTaken | { file: string | null };

/** Why a step failed, as a clause with no period. */
const clause = (error: unknown): string => closed(error).slice(0, -1);

/** The one `routing.md` of the worktree that names the branch `from` or, where none does, `to`, as it stands now, null where none names either, or why the work item's cannot be told or cannot take the name. */
function rowHere(worktree: string, from: string, to: string): RowFound {
  const [old, now] = [from, to].map((name) => namingHere(worktree, name).map((directory) => relative(worktree, directory))) as [string[], string[]];
  for (const [name, paths] of [[from, old], [to, now]] as const) if (paths.length > 1) return { why: `${paths.join(" and ")} both name the branch ${name}, and Owlery cannot tell which holds the work item's records`, once: "one of them alone names that branch" };
  if (old.length > 0 && now.length > 0) return { why: `${now.join()} already names the branch ${to}, beside the work item's records in ${old.join()}`, once: `${now.join()} names another branch` };
  const [path] = [...old, ...now];
  if (path === undefined) return { file: null };
  const file = join(worktree, path, ROUTING_FILE);
  try {
    const refused = recordPathRefused(worktree, file);
    if (refused !== null) throw new Error(refused);
    withBranch(repositoryFileText(file) ?? "", to);
    return { file };
  } catch (error) {
    return { why: `${relative(worktree, file)} cannot take the new name: ${clause(error)}`, once: "that file takes the name" };
  }
}

/** The work item a rename outside Owlery is followed for: `Renamed`, `branch` being the name the store holds, with the base it was made from, and whether an uncommitted change of its `routing.md` is one Owlery made and commits itself. */
export interface Followed extends Renamed {
  baseCommit: string | null;
  baseBranch: string | null;
  ownChange: boolean;
}

/**
 * Finds the `routing.md` that has to name `to`, the name the branch bears by
 * now, or says why the records cannot take it. It reads alone. A file that
 * names `to` already, as one the person wrote or one an earlier daemon wrote
 * before its end, is given too. The name is not taken:
 *
 * - while a rebase, a merge, a cherry-pick, a revert or a `git am` is under
 *   way in the worktree;
 * - where the records name the old name and the worktree's folder is gone, or
 *   stands on another branch or on none, whose files are not the branch's;
 * - where two directories of the worktree name the old name or the new one,
 *   or one names each;
 * - where the only directory that names `to` came with the base, so it holds
 *   the records of another work item;
 * - where the branch's head holds a directory that names the old name and the
 *   worktree holds none;
 * - where the file cannot take the name, or holds a change of the person's
 *   beside the row that no commit holds, in the worktree or in the index
 *   alone, which the commit of the name would take with it or write over,
 *   unless Owlery itself still owes a commit there (`Followed.ownChange`);
 * - where git cannot read the head.
 */
export async function routingToFollow(of: Followed, to: string): Promise<RowFound> {
  const { repo, worktree, branch, archivedAway } = of;
  const stands = existsSync(worktree);
  try {
    const under = stands ? await underWay(worktree) : null;
    if (under !== null) return { why: `${under} is under way in the worktree`, once: "that has ended" };
    const on = stands ? await branchOfHead(worktree) : null;
    const here: RowFound = on === to ? rowHere(worktree, branch, to) : { file: null };
    if ("why" in here) return here;
    const naming = stands ? namingHere(worktree, to).map((directory) => relative(worktree, directory)) : [];
    if (here.file === null) {
      const { signal } = new AbortController();
      const named = await branchesNamed(repo, await filesUnderThreads(repo, `refs/heads/${to}`, signal), signal);
      const old = [...directoriesNaming(named, branch).map((name) => `${THREADS}/${name}`), ...(stands ? namingHere(worktree, branch).map((directory) => relative(worktree, directory)) : [])];
      const [path] = old;
      if (path !== undefined) {
        const records = `the work item's records in ${path} name the branch ${branch}, and `;
        if (!stands) return { why: `${records}the worktree's folder ${worktree} is gone`, once: archivedAway ? "the work item is restored" : "the worktree stands there again" };
        if (on !== to) return { why: `${records}the worktree ${worktree} stands on ${on === null ? "no branch" : `the branch ${on}`}`, once: `the worktree stands on ${to}` };
        return { why: `${records}${path}/${ROUTING_FILE} in the worktree ${worktree} is missing or names no branch ${branch}`, once: "that file stands there as the branch's head holds it" };
      }
      naming.push(...directoriesNaming(named, to).map((name) => `${THREADS}/${name}`));
    }
    // A work item's own records name its branch on that branch first, so a directory that names it where the branch left the base is another work item's.
    const base = naming.length > 0 && of.baseCommit !== null ? await changesFrom(repo, of.baseCommit, of.baseBranch, `refs/heads/${to}`) : null;
    for (const path of base === null ? [] : new Set(naming)) {
      const text = await fileAt(repo, base as string, `${path}/${ROUTING_FILE}`);
      if (text !== null && declaredBranch(text) === to) return { why: `${path} already names the branch ${to}, and it holds the records of another work item`, once: "the branch has another name" };
    }
    if (here.file === null) return here;
    const path = relative(worktree, here.file);
    const committed = await fileAt(worktree, "HEAD", path);
    // What the row names is Owlery's to commit, so each text is read with one name in it, and with the line endings git writes into a commit, since `core.autocrlf` turns them at a checkout. The index is read beside the file: `git add` of the row would write over a change that stands there alone.
    const beside = (text: string | null): string => {
      const read = (text ?? "").replaceAll("\r\n", "\n");
      return declaredBranch(read) === null ? read : withBranch(read, to);
    };
    if (!of.ownChange && committed !== null && declaredBranch(committed) !== null && [repositoryFileText(here.file), await fileAt(worktree, "", path)].some((text) => beside(text) !== beside(committed))) return { why: `${path} holds a change beside the branch's name that no commit holds`, once: "that change is committed" };
    return here;
  } catch (error) {
    return { why: `Owlery could not read the work item's records: ${gitSaid(error).slice(0, -1)}`, once: "git can read them" };
  }
}

/**
 * Whether the records of the branch `to` tell that it is the work item's: a
 * directory at its head names the old branch, and the commit the branch left
 * its base at holds no such row there. It is asked where no commit of the work
 * item's branch is known to tell by. It throws where git cannot read the head.
 */
export async function recordsTell({ repo, branch, baseCommit, baseBranch }: Pick<Followed, "repo" | "branch" | "baseCommit" | "baseBranch">, to: string): Promise<boolean> {
  const { signal } = new AbortController();
  const naming = directoriesNaming(await branchesNamed(repo, await filesUnderThreads(repo, `refs/heads/${to}`, signal), signal), branch);
  if (naming.length === 0) return false;
  const base = baseCommit === null ? null : await changesFrom(repo, baseCommit, baseBranch, `refs/heads/${to}`);
  const before = await Promise.all(naming.map((name) => (base === null ? null : fileAt(repo, base, `${THREADS}/${name}/${ROUTING_FILE}`))));
  return before.some((text) => text === null || declaredBranch(text) !== branch);
}

/**
 * Writes the name `to` into the row of the file `routingToFollow` found, and
 * gives null once it stands there, where it stood there already and where no
 * file was found, or why it does not. The worktree's records are read again
 * first, in the same turn of the daemon's thread, since a directory can be
 * declared or changed while git answers.
 */
export function routingTakes(worktree: string, found: string | null, from: string, to: string): NotTaken | null {
  if (found === null) return null;
  const now = rowHere(worktree, from, to);
  if ("why" in now) return now;
  const path = relative(worktree, found);
  if (now.file !== found) return { why: `${path} changed while Owlery read it`, once: "Owlery has read it again" };
  try {
    const text = repositoryFileText(found) ?? "";
    if (declaredBranch(text) !== to) writeRecordFile(worktree, found, withBranch(text, to));
    return null;
  } catch (error) {
    return { why: `the new name cannot be written into ${path}: ${clause(error)}`, once: "that file can be written" };
  }
}
