// Which merged pull request of a branch's name is the branch's own merged
// work (#1899). A person can open a pull request of a work item's branch and
// merge it while the daemon looks for none, so the store holds none of it,
// and a name can also be an earlier part's of a work merged in parts, an
// earlier branch's, a stranger's fork's, one that merged into another branch
// than the work item's base (#1953), or a shared branch's that the work item's
// branch was cut from. The list of the merged pull requests of a name, its
// reading, and the test, on what the list gives and on git's commits, stand
// here.
// `merged-meanwhile.ts#MergedMeanwhile.beforeCreate` asks right before a pull
// request is opened, and reads and stores the one found. Nothing here stores.
import { ROUTING_FILE } from "./decision-record";
import { type GitHubCli, ghCall } from "./github";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The fields of a merged pull request the list asks for: what names it, whether its branch stands in another repository, the branch it merged into, its head, its commits, of which `gh pr list` gives the first 100, the commit it merged as, and when it merged. */
export const MERGED_FIELDS = "number,url,isCrossRepository,baseRefName,headRefOid,commits,mergeCommit,mergedAt";

/** A merged pull request as the list gives it: `base` is the branch it merged into, as GitHub names it, `commits` holds its listed commits and its head, `mergeCommit` is null where GitHub names none, and `mergedAt` is GitHub's time of the merge in milliseconds, which GitHub gives to the second. */
export interface ListedMerged {
  number: number;
  url: string;
  fromFork: boolean;
  base: string;
  commits: string[];
  mergeCommit: string | null;
  mergedAt: number;
}

/** The name a branch's upstream still gives on the remote though the clone holds no remote-tracking branch of it, as after a fetch that prunes (`pull-request-find.ts#BranchRefs.pruned`), with the work item's directory from the repository's top, joined with `/`, whose `routing.md` a merged pull request of that name has to hold (`ownMerged`). */
export interface PrunedName {
  name: string;
  directory: string;
}

/** What tells the branch's own merged work: the person's `gh`, a folder of the clone git is asked in, the names of the branch on the remote, the name a pruned upstream gives, or null where none does (`pruned`), the head to be sent, the commit the work item starts from, or null where none is recorded, when the work item was made, on the Mac's clock (`made`), and the branch its pull request would merge into, as GitHub names it, or null where none can be told (`base`). */
export interface MergedAsk {
  cli: GitHubCli;
  worktree: string;
  names: readonly string[];
  pruned: PrunedName | null;
  head: string;
  start: string | null;
  made: number;
  base: string | null;
}

/** The id of the commit an `oid` field names, or null where the value holds none. The ids go to git as arguments, so a text that is no id is none. */
function oidOf(value: unknown): string | null {
  const oid = typeof value === "object" && value !== null ? (value as { oid?: unknown }).oid : value;
  return typeof oid === "string" && /^[0-9a-f]{40,64}$/u.test(oid) ? oid : null;
}

/** The merged pull requests `gh pr list` printed (`MERGED_FIELDS`), in its order. It throws where the text is no list, and where a pull request of it lacks a field or holds one of another shape, a `mergeCommit` that is null aside. */
export function listedMerged(printed: string): ListedMerged[] {
  let value: unknown;
  try {
    value = JSON.parse(printed);
  } catch {
    value = undefined;
  }
  if (!Array.isArray(value)) throw new Error("gh pr list printed no list Owlery reads");
  return value.map((entry: unknown): ListedMerged => {
    const { number, url, isCrossRepository, baseRefName, headRefOid, commits, mergeCommit, mergedAt } = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
    const held = Array.isArray(commits) ? [...commits.map(oidOf), oidOf(headRefOid)] : [null];
    const merged = mergeCommit === null ? null : oidOf(mergeCommit);
    const at = typeof mergedAt === "string" ? Date.parse(mergedAt) : Number.NaN;
    if (typeof number !== "number" || typeof url !== "string" || typeof isCrossRepository !== "boolean" || typeof baseRefName !== "string" || held.includes(null) || (mergeCommit !== null && merged === null) || Number.isNaN(at)) throw new Error("gh pr list printed a merged pull request Owlery does not read");
    return { number, url, fromFork: isCrossRepository, base: baseRefName, commits: held.filter((oid) => oid !== null), mergeCommit: merged, mergedAt: at };
  });
}

/**
 * The first of the listed pull requests that is the merged work of the branch
 * whose head is `head`, or null where none is. One is where it is this
 * repository's, not a fork's; where it merged into `base`, since a merge into
 * another branch did not bring the work into the base, or where `base` is
 * null; where it did not merge before the work item was
 * made (`made`), since a work item made on the branch of an earlier part that
 * merged by a squash or a rebase starts from before that part, so its branch
 * holds that part's commits past the start and not the merge; where the head
 * holds a commit of it that `start` does not hold; where the head does
 * not hold its merge commit, since a branch that does goes on from the merge,
 * as the next part of a work merged in parts; and, where `directory` is given
 * for a pull request of a pruned upstream's name (`PrunedName`), where one of
 * those commits the head holds and `start` does not holds that directory's
 * `routing.md`, since the upstream can also be a shared branch the work item's
 * branch was cut from, whose commits hold none of its records. With a
 * `directory` of null no record is asked for. A commit the clone does not hold is one the head does not
 * hold. With no `start`, or one the clone does not hold, each commit of a
 * pull request that the head holds counts. GitHub's clock gives the merge and
 * the Mac's `made`, so a merge within their difference of the work item's
 * making can fall on the wrong side. It throws git's words where git fails.
 */
export async function ownMerged(listed: readonly ListedMerged[], { worktree, head, start, made, base }: Pick<MergedAsk, "worktree" | "head" | "start" | "made" | "base">, directory: string | null): Promise<ListedMerged | null> {
  const own = listed.filter(({ fromFork, mergedAt, base: into }) => !fromFork && mergedAt >= made && (base === null || into === base));
  // `--ignore-missing` passes over an id the clone has no object of, which git otherwise fails on.
  const lines = async (args: string[]): Promise<string[]> => (await git(worktree, ["rev-list", "--ignore-missing", ...args, "--"], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");
  const asked = [...new Set(own.flatMap(({ commits, mergeCommit }) => [...commits, ...(mergeCommit === null ? [] : [mergeCommit])]))];
  const here = asked.length === 0 ? [] : await lines(["--no-walk", ...asked]);
  if (here.length === 0) return null;
  const outsideHead = new Set(await lines([...here, "--not", head]));
  const outsideStart = new Set(start === null ? here : await lines([...here, "--not", start]));
  const held = new Set(here.filter((commit) => !outsideHead.has(commit)));
  for (const each of own) {
    const past = each.commits.filter((commit) => held.has(commit) && outsideStart.has(commit));
    if (past.length === 0 || (each.mergeCommit !== null && held.has(each.mergeCommit))) continue;
    if (directory === null || (await recorded(worktree, past, directory))) return each;
  }
  return null;
}

/** Whether one of the commits holds the `routing.md` of the directory, given from the repository's top. The newest is asked first, since the commits after the one that wrote the records hold them unless one takes them out. It throws git's words where git fails. */
async function recorded(worktree: string, commits: readonly string[], directory: string): Promise<boolean> {
  for (const commit of [...commits].reverse()) if ((await git(worktree, ["ls-tree", "--full-tree", "--name-only", commit, "--", `${directory}/${ROUTING_FILE}`])).trim() !== "") return true;
  return false;
}

/**
 * The merged pull request that is the branch's own merged work, or null where
 * none is: it lists the merged pull requests of each name in turn, and then
 * of the one a pruned upstream gives, each with one
 * `gh pr list`, whose own limit of 30 it keeps, and stops at the first name
 * whose list holds one (`ownMerged`, which asks the work item's record of one
 * of a pruned upstream's name). It throws, with the second half of a
 * sentence, where a list fails or does not read, and git's words where git
 * fails.
 */
export async function mergedOfBranch(ask: MergedAsk): Promise<ListedMerged | null> {
  const asked = [...ask.names.map((name) => ({ name, directory: null })), ...(ask.pruned === null ? [] : [ask.pruned])];
  for (const { name, directory } of asked) {
    const found = await ownMerged(listedMerged(await ghCall(ask.cli, "pr", "list", ["--head", name, "--state", "merged", "--json", MERGED_FIELDS])), ask, directory);
    if (found !== null) return found;
  }
  return null;
}
