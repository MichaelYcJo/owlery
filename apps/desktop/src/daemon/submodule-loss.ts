// What a removal of a worktree takes of the submodules that stand in it
// (`submodulesLost`), read through `submodule-look.ts`, for the loss a delete
// names (`worktree-loss.ts#readLoss`) and for the archive, which keeps no
// submodule (`worktree-archive.ts`). Nothing is changed by the read.
//
// A submodule's repository goes with the worktree where it stands in its
// folder or in the worktree's git directory, which git removes with it. The
// second holds one for a submodule that was deinitialized, and for each one
// where the folder is gone, so both are read, and the submodules inside each
// repository too. A repository that stands elsewhere stays with its commits,
// and only its files go.
//
// Whatever could not be read is a sentence among the files with changes, so a
// delete that would remove it needs the person's force.
import { realpath } from "node:fs/promises";
import { sep } from "node:path";
import { type HeldCommit, type SubmodulePlace, commitsHeld, lookWhole, modulePlace, modulesOf, pathsByName, pointersIn, unreadSays, wordsOf } from "./submodule-look";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** What a removal of a worktree takes of its submodules. */
export interface SubmodulesLost {
  /** Whether git removes the worktree only by force for the submodules in it alone: one is initialized there, or the worktree's git directory holds a folder `modules`. */
  forced: boolean;
  /** The paths of the submodules whose repositories go, those inside another among them, in order. */
  submodules: string[];
  /** The commits only those repositories hold, as `submodule-look.ts#commitsHeld` tells them, but for one the work item's base commit named there and what stands before it. Each subject stands after its submodule's path and a colon. */
  commits: HeldCommit[];
  /** The tracked files that changed inside the submodules, each by its path from the worktree's top, and then a sentence for each thing that was not read. */
  uncommitted: string[];
  untracked: string[];
  ignored: string[];
}

/** The paths of the submodules a worktree's git directory holds a repository of, one that was deinitialized among them, and of each folder there that is no repository Owlery reads, in order. */
export async function submodulesHeld(directory: string): Promise<string[]> {
  const modules = await modulesOf(directory);
  if (modules === null) return [];
  const paths = await namedIn(directory);
  return [...modules.held, ...modules.unread].map(({ name }) => paths.get(name) ?? name).sort();
}

/** The path of each submodule by its name, as the index of the worktree whose git directory is `directory` holds them. */
const namedIn = (directory: string): Promise<Map<string, string>> => pathsByName((args) => git(directory, ["--git-dir", directory, ...args]));

/**
 * What a removal of the worktree whose git directory is `directory` takes of
 * its submodules. `folder` is the worktree's folder, or null where it is
 * gone, and `skips` holds the paths of the submodules Owlery looks into no
 * further, which the caller names (`planted-gitlinks.ts#unlookedSays`).
 *
 * `baseCommit` is the commit the work item started at, or null where none is
 * known. The repositories that go were made for this worktree, so a commit
 * its tree names at a submodule's path came into one from a remote, though no
 * branch of the clone holds it, as in a shallow one. A pointer the branch
 * took later says nothing of the kind: a person can have made that commit
 * here. A submodule inside another is no path of that tree.
 *
 * It throws where git cannot read the worktree's own index.
 */
export async function submodulesLost(directory: string, folder: string | null, skips: ReadonlySet<string>, baseCommit: string | null): Promise<SubmodulesLost> {
  const { looked, filled } = folder === null ? { looked: [], filled: [] } : await lookWhole(folder, skips);
  const unread = looked.flatMap((look) => look.unread);
  // Read once, where the first repository goes. Where git cannot read the commit, each commit no remote's branch holds is named.
  let started: Promise<ReadonlyMap<string, string>> | null = null;
  const startedAt = (): Promise<ReadonlyMap<string, string>> => (started ??= baseCommit === null ? Promise.resolve(new Map()) : git(directory, ["--git-dir", directory, "ls-tree", "-r", "-z", baseCommit], BRANCH_OUTPUT_BYTES).then(pointersIn, () => new Map()));
  const roots = await Promise.all([directory, ...(folder === null ? [] : [folder])].map((root) => realpath(root)));
  const known = new Map(looked.flatMap(({ places }) => places).map((each) => [each.place.common, each]));
  // A submodule whose repository its folder did not lead to is said once, and not again for what stands in the git directory.
  const failed = new Set(looked.filter(({ places }) => places.length === 0).map(({ path }) => path));
  const taken = new Map<string, { path: string; commits: HeldCommit[] }>();
  /** Reads the repositories the folder `modules` of a git directory holds, each named by its path under `prefix`, and gives whether such a folder stands. */
  const holds = async (of: string, named: () => Promise<ReadonlyMap<string, string>>, prefix: string): Promise<boolean> => {
    const modules = await modulesOf(of);
    if (modules === null) return false;
    const paths = await named();
    for (const { name, why } of modules.unread) {
      const path = `${prefix}${paths.get(name) ?? name}`;
      if (!failed.has(path)) unread.push(unreadSays(path, why));
    }
    for (const { name, directory: held } of modules.held) {
      const path = `${prefix}${paths.get(name) ?? name}`;
      try {
        const place = await modulePlace(held);
        await takes(known.get(place.common) ?? { path, place });
      } catch (error) {
        unread.push(unreadSays(path, error));
      }
    }
    return true;
  };
  /** Reads the commits of a repository that goes, and the repositories inside it. */
  const takes = async ({ path, place }: { path: string; place: SubmodulePlace }): Promise<void> => {
    if (taken.has(place.common)) return;
    const one: { path: string; commits: HeldCommit[] } = { path, commits: [] };
    taken.set(place.common, one);
    if (skips.has(path)) return;
    const { commits, paths } = await commitsHeld(place, (await startedAt()).get(path) ?? null).catch((error: unknown) => {
      unread.push(`Owlery did not read the commits of ${path}: ${wordsOf(error)}`);
      return { commits: [], paths: new Map<string, string>() };
    });
    one.commits = commits.map(({ hash, subject }) => ({ hash, subject: `${path}: ${subject}` }));
    await holds(place.common, () => Promise.resolve(paths), `${path}/`);
  };
  const modules = await holds(directory, () => namedIn(directory), "");
  for (const each of known.values()) if (roots.some((root) => each.place.common.startsWith(`${root}${sep}`))) await takes(each);
  const goes = [...taken.values()].sort((one, other) => (one.path < other.path ? -1 : 1));
  const changes = looked.flatMap((look) => look.changes);
  return {
    forced: modules || looked.length > 0,
    submodules: goes.map(({ path }) => path),
    commits: goes.flatMap(({ commits }) => commits),
    uncommitted: [...changes.filter(({ tracked }) => tracked).map(({ path }) => path), ...new Set(unread)],
    untracked: [...changes.filter(({ tracked }) => !tracked).map(({ path }) => path), ...looked.flatMap((look) => look.filled), ...filled],
    ignored: looked.flatMap(({ ignored }) => ignored),
  };
}
