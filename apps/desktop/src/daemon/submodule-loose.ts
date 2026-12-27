// What the chain takes of the files changed inside a submodule: which of them
// are paths no commit holds (`looseInside`, for
// `commit-reads.ts#uncommittedPaths`), and what a refusal over one adds
// (`insideSays`).
//
// A build can write into a submodule files its repository does not ignore,
// and a person cannot always change that repository. Git's setting
// `submodule.<name>.ignore` says to pass over them, and the chain follows it
// where git's configuration of the repository holds it. It does not where
// `.gitmodules` alone does: a branch can write that file, and would so hide a
// change from a round and a broad gate. The Changes tab, the Files tab and a
// delete's loss follow neither and go on naming the files.
import { existsSync } from "node:fs";
import { join, posix } from "node:path";
import { shellWord } from "./chain/says";
import { initializedIn, lookInside, pathsByName } from "./submodule-look";
import { git } from "./worktree-git";

/** What git's configuration has it ignore of each submodule, by the submodule's path. The setting is read from git's configuration alone, and the path of each name from `.gitmodules`. */
async function ignoredOf(worktree: string): Promise<Map<string, string>> {
  // Git exits 1 where no key matches. The last value of a key is the one that holds.
  const printed = await git(worktree, ["config", "--null", "--get-regexp", "^submodule\\..*\\.ignore$"]).catch(() => "");
  if (printed === "") return new Map();
  const paths = await pathsByName((args) => git(worktree, args));
  return new Map(printed.split("\0").flatMap((entry): [string, string][] => {
    const [, name, value] = /^submodule\.(.*)\.ignore\n(.*)$/su.exec(entry) ?? [];
    return name === undefined || value === undefined ? [] : [[paths.get(name) ?? name, value]];
  }));
}

/**
 * The files changed or new inside the initialized submodules of a worktree,
 * by their paths from its top, but for those git's configuration of the
 * repository has it ignore: under `untracked` those git does not track there,
 * and under `dirty` and `all` each of them. The setting of a submodule holds
 * for the submodules inside it. A submodule whose commit moved is git's own to
 * name.
 */
export async function looseInside(worktree: string): Promise<string[]> {
  const changed = (await lookInside(worktree)).filter(({ changes }) => changes.length > 0);
  if (changed.length === 0) return [];
  const ignored = await ignoredOf(worktree);
  return changed.flatMap(({ path: submodule, changes }) => {
    const ignore = ignored.get(submodule);
    if (ignore === "dirty" || ignore === "all") return [];
    return changes.filter(({ tracked }) => tracked || ignore !== "untracked").map(({ path }) => path);
  });
}

/**
 * What a refusal adds where the path it names stands inside a submodule:
 * where to commit it, which is the innermost submodule around it, and then
 * those around that one; and for a file git does not track there, the command
 * that has the chain pass over such files (`looseInside`), with what else it
 * passes over then. Git tracks what the command does not hide, so any other
 * change is offered the way back in its place. A folder git gives whole, of a
 * submodule that was not made ready or of a repository nobody added, takes no
 * commit of its files. Empty for a path in no submodule.
 */
export async function insideSays(worktree: string, path: string): Promise<string> {
  const outer = (await initializedIn(worktree)).find((each) => path.startsWith(`${each}/`));
  if (outer === undefined) return "";
  const change = (await lookInside(worktree, outer)).flatMap(({ changes }) => changes).find((each) => each.path === path);
  if (change === undefined) return "";
  let at = posix.dirname(path);
  while (at !== outer && !existsSync(join(worktree, at, ".git"))) at = posix.dirname(at);
  const commit = path.endsWith("/")
    ? ` It is a folder in the submodule ${at}, and a commit there holds none of its files: move them out.`
    : ` It stands in the submodule ${at}: commit it there${at === outer ? "" : `, and then in each submodule around it, up to ${outer}`}`;
  if (change.tracked) return `${commit}, or take the change back.`;
  const [name = outer] = [...(await pathsByName((args) => git(worktree, args)))].find(([, stands]) => stands === outer) ?? [];
  return `${commit}${path.endsWith("/") ? "" : "."} Or run \`git config ${shellWord(`submodule.${name}.ignore`)} untracked\`, and the chain passes over each new file in ${outer}, your own among them, in every work item of the repository.`;
}
