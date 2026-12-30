// The two sides of a merge of the base that stopped in conflict, as the
// crafter's pass on it is told to read them (A2 of #920): the paths git left
// unmerged in the worktree (`unmergedPaths`), and for each, the commits of
// the base's side that changed it since the branch last shared a commit with
// the base, with each work item's directory those commits changed
// (`mergeSides`), and which of the paths have a merge program
// (`programPaths`). The branch's side is the work item's own directory, which
// the pass's prompt names. The prompt is `merge-pass-stages.ts#mergePrompt`'s.
//
// The module writes nothing in the worktree and asks git alone.
import { posix } from "node:path";
import { onIndexCopy } from "./index-copy";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** One commit of the base's side, whole, with its subject. */
export interface SideCommit {
  commit: string;
  subject: string;
}

/** One path in conflict, with each commit of the base's side that changed it, the oldest first, and each work item's directory those commits changed, from the worktree's top, in the order the commits first changed them. */
export interface PathSides {
  path: string;
  commits: SideCommit[];
  records: string[];
}

/** How the reads below have git write a path: a letter outside ASCII as itself, so a path both reads print is spelt alike. */
const PATHS_AS_THEY_ARE = ["-c", "core.quotePath=false"];

/** The paths git left unmerged in the worktree, from its top, in git's order, read on a copy of the index (`index-copy.ts`), so the index of the merge stays as it was. It throws git's words where git cannot say, and why where the copy cannot be made. */
export async function unmergedPaths(worktree: string): Promise<string[]> {
  const printed = await onIndexCopy(worktree, (env) => git(worktree, [...PATHS_AS_THEY_ARE, "diff", "--name-only", "--diff-filter=U"], undefined, env));
  return printed.split("\n").filter((path) => path !== "");
}

/** The values of the attribute `merge` that name no program: git's own merges, and a path given none. */
const GIT_MERGES = new Set(["unspecified", "set", "unset", "text", "binary", "union"]);

/** The paths of `paths` that git's attributes give a merge program, in that order. It throws git's words where git cannot say. */
export async function programPaths(worktree: string, paths: readonly string[]): Promise<string[]> {
  // Three fields for each path: the path, the attribute's name and its value.
  const printed = (await git(worktree, ["check-attr", "-z", "merge", "--", ...paths])).split("\0");
  return paths.filter((_, at) => !GIT_MERGES.has(printed[at * 3 + 2] ?? "unspecified"));
}

/** What opens each commit's line in the log `mergeSides` reads: a byte no path or subject git prints holds. */
const COMMIT_MARK = "\u0001";

/**
 * For each path of `paths`, in that order, each commit the base's commit
 * `commit` holds and the branch's head before the merge `onto` does not, that
 * changed the path in its own diff, the oldest first, and each folder of
 * `threads`, the folder that holds the work items' directories, from the
 * worktree's top, directly under which those commits changed a path. A merge
 * commit of the base's side changes no path here: the commits it brought are
 * among those `onto` does not hold. A rename is read as the removal of one
 * path and the addition of another. One `git log` reads them all. It throws
 * git's words where git cannot read either commit.
 */
export async function mergeSides(worktree: string, onto: string, commit: string, paths: readonly string[], threads: string): Promise<PathSides[]> {
  const printed = await git(worktree, [...PATHS_AS_THEY_ARE, "log", "--reverse", "--name-only", `--format=${COMMIT_MARK}%H %s`, `${onto}..${commit}`], BRANCH_OUTPUT_BYTES);
  const logged: { commit: SideCommit; changed: string[] }[] = [];
  for (const line of printed.split("\n")) {
    if (line.startsWith(COMMIT_MARK)) {
      const read = line.slice(COMMIT_MARK.length);
      const space = read.indexOf(" ");
      logged.push({ commit: { commit: space < 0 ? read : read.slice(0, space), subject: space < 0 ? "" : read.slice(space + 1) }, changed: [] });
    } else if (line !== "") logged.at(-1)?.changed.push(line);
  }
  const folder = `${threads.split("\\").join("/").replace(/\/+$/u, "")}/`;
  return paths.map((path) => {
    const touched = logged.filter(({ changed }) => changed.includes(path));
    const records = touched.flatMap(({ changed }) => changed.filter((each) => each.startsWith(folder) && each.indexOf("/", folder.length) > folder.length).map((each) => posix.join(folder, each.slice(folder.length, each.indexOf("/", folder.length)))));
    return { path, commits: touched.map(({ commit: each }) => each), records: [...new Set(records)] };
  });
}
