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
import { shellWord } from "./chain/says";
import { initializedIn, lookInside, pathsByName } from "./submodule-look";
import { git } from "./worktree-git";

/** What git's configuration has it ignore of each submodule, by the submodule's path. No `.gitmodules` is read. */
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

/** What a refusal adds where the path it names stands inside a submodule: where to commit it, and the command that has the chain pass over what a build writes there. Empty for any other path. */
export async function insideSays(worktree: string, path: string): Promise<string> {
  const submodule = (await initializedIn(worktree)).find((each) => path.startsWith(`${each}/`));
  if (submodule === undefined) return "";
  const [name = submodule] = [...(await pathsByName((args) => git(worktree, args)))].find(([, at]) => at === submodule) ?? [];
  return ` It stands in the submodule ${submodule}: commit it there, or have git ignore the new files a build writes there with \`git config ${shellWord(`submodule.${name}.ignore`)} untracked\`.`;
}
