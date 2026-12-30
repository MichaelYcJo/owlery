// The earlier releases of a commit: which release tags stand before the
// commit read, and which work items' directories they shipped (issue #1744,
// `frame/design.md` H1). Every reader of the settle takes the bound of a
// release from here (`settle.ts`).
//
// The bound is read from what the commit shares with the release tags, and
// not from the tags the commit reaches. A release merges into the default
// branch and is tagged there, so on an integration branch that goes on and
// never merges the default branch back, no later commit reaches that tag. The
// commit it shares with the tag is the tip the release merged where a merge
// commit took it, and an older one where a squash or a rebase did, and then
// the tag's own tree is what says which directories shipped. So the trees of
// both are read.
//
// It reads git's objects alone and writes nothing, so a tag that stands on
// the remote alone is none here. The close of a release fetches those before
// it reads (`daemon-release-close.ts`), and the settle command does not.
import { execGit } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** The names of the release tags, as `git tag --list` matches them. */
export const RELEASE_TAGS = "v[0-9]*";

/** The earlier releases of a commit. */
export interface EarlierReleases {
  /** The tag of the highest version among them, as git sorts versions, with one that goes on with a hyphen, such as a prerelease, before the version it opens with, or null where the commit has none. */
  since: string | null;
  /** The commits whose trees hold what they shipped, each by its full id, once: the commits the commit read shares with the release tags, and then those tags' own; none where the commit has none. */
  trees: string[];
}

/** What git prints for those arguments in the folder, waited for under the limit of every git of the daemon's (`bounded-git.ts#execGit`). Throws where git ends in any way but an exit of 0, or of 1 where `none` says that this exit means it found none, with what git said, or that it was ended. The settle's reads run it too (`settle.ts`). */
export function gitPrinted(folder: string, args: string[], none = false): Promise<string> {
  return new Promise((resolve, reject) => {
    execGit(args, { cwd: folder, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error === null || (none && error.code === 1)) return resolve(stdout);
      // A git that did not start, or that printed too much, says why in its error alone.
      const said = (typeof error.code === "string" ? error.message : stderr).trim();
      reject(new Error(`git ${args.join(" ")} failed${said === "" ? "" : `: ${said}`}`));
    });
  });
}

/** The lines of what git printed, without the empty one after the last. */
const linesOf = (printed: string): string[] => printed.split("\n").filter((line) => line !== "");

/**
 * The earlier releases of the commit, `HEAD` by default.
 *
 * The tags read are the release tags that stand on a commit, without each
 * that holds the commit and stands on another, so the release's own tag,
 * made by a merge commit, changes no reading of the commit it shipped. The
 * shared commits are the best common ancestors of the commit and those tags.
 * An earlier release is a tag that holds a shared commit and that no other
 * such tag reaches: the newest one of a line of releases, whose tree says
 * what still stood once it shipped. A tag on the commit itself is an earlier
 * release. Where no release tag stands, or none shares a commit with the
 * commit, there is none.
 *
 * A release's own tag made by a squash or a rebase does not hold the commit,
 * so it reads as an earlier release of that commit from then on.
 *
 * Throws with git's words where git cannot read the commit, the tags or what
 * they share: a tag not read is no release that never came. So it does where one of these
 * gits reached its limit or the daemon's stop ended it.
 */
export async function earlierReleases(folder: string, commit = "HEAD"): Promise<EarlierReleases> {
  // A person's `column.ui` or `tag.sort` changes neither the lines nor their order.
  const tags = async (...which: string[]): Promise<string[]> => linesOf(await gitPrinted(folder, ["-c", "versionsort.suffix=-", "tag", "--no-column", "--sort=version:refname", "--list", RELEASE_TAGS, ...which]));
  const named = (names: readonly string[]): string[] => names.map((name) => `refs/tags/${name}`);
  const read = new Set([...(await tags("--no-contains", commit)), ...(await tags("--points-at", commit))]);
  if (read.size === 0) return { since: null, trees: [] };
  const shared = linesOf(await gitPrinted(folder, ["merge-base", "--all", commit, ...named([...read])], true));
  if (shared.length === 0) return { since: null, trees: [] };
  const holding = (await tags(...shared.flatMap((one) => ["--contains", one]))).filter((name) => read.has(name));
  const last = linesOf(await gitPrinted(folder, ["merge-base", "--independent", ...named(holding)]));
  const since = (await tags(...last.flatMap((one) => ["--points-at", one]))).at(-1) ?? null;
  return { since, trees: [...new Set([...shared, ...last])] };
}

/** Each entry one of the trees holds under `threads`, a path from the repository's top such as `agentory/threads`, by its own path from there: the directories the earlier releases shipped, where the trees are theirs. Throws with git's words where git cannot read a tree. */
export async function heldIn(folder: string, trees: readonly string[], threads: string): Promise<Set<string>> {
  const held = new Set<string>();
  for (const tree of trees) for (const path of (await gitPrinted(folder, ["ls-tree", "-z", "--name-only", tree, "--", `${threads}/`])).split("\0")) if (path !== "") held.add(path);
  return held;
}
