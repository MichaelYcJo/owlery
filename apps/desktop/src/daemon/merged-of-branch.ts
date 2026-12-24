// Which merged pull request of a branch's name is the branch's own merged
// work (#1899). A person can open a pull request of a work item's branch and
// merge it while the daemon looks for none, so the store holds none of it,
// and a name can also be an earlier part's of a work merged in parts, an
// earlier branch's, or a stranger's fork's. The list of the merged pull
// requests of a name, its reading, and the test on git's commits stand here.
// `merged-meanwhile.ts#MergedMeanwhile.beforeCreate` asks right before a pull
// request is opened, and reads and stores the one found. Nothing here stores.
import { type GitHubCli, ghCall } from "./github";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The fields of a merged pull request the list asks for: what names it, whether its branch stands in another repository, its head, its commits, of which `gh pr list` gives the first 100, the commit it merged as, and when it merged. */
export const MERGED_FIELDS = "number,url,isCrossRepository,headRefOid,commits,mergeCommit,mergedAt";

/** A merged pull request as the list gives it: `commits` holds its listed commits and its head, `mergeCommit` is null where GitHub names none, and `mergedAt` is GitHub's time of the merge in milliseconds, which GitHub gives to the second. */
export interface ListedMerged {
  number: number;
  url: string;
  fromFork: boolean;
  commits: string[];
  mergeCommit: string | null;
  mergedAt: number;
}

/** What tells the branch's own merged work: the person's `gh`, the worktree git is asked in, the names of the branch on the remote, the head to be sent, the commit the work item starts from, or null where none is recorded, and when the work item was made, on the Mac's clock (`made`). */
export interface MergedAsk {
  cli: GitHubCli;
  worktree: string;
  names: readonly string[];
  head: string;
  start: string | null;
  made: number;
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
    const { number, url, isCrossRepository, headRefOid, commits, mergeCommit, mergedAt } = (typeof entry === "object" && entry !== null ? entry : {}) as Record<string, unknown>;
    const held = Array.isArray(commits) ? [...commits.map(oidOf), oidOf(headRefOid)] : [null];
    const merged = mergeCommit === null ? null : oidOf(mergeCommit);
    const at = typeof mergedAt === "string" ? Date.parse(mergedAt) : Number.NaN;
    if (typeof number !== "number" || typeof url !== "string" || typeof isCrossRepository !== "boolean" || held.includes(null) || (mergeCommit !== null && merged === null) || Number.isNaN(at)) throw new Error("gh pr list printed a merged pull request Owlery does not read");
    return { number, url, fromFork: isCrossRepository, commits: held.filter((oid) => oid !== null), mergeCommit: merged, mergedAt: at };
  });
}

/**
 * The first of the listed pull requests that is the merged work of the branch
 * whose head is `head`, or null where none is. One is where it is this
 * repository's, not a fork's; where it did not merge before the work item was
 * made (`made`), since a work item made on the branch of an earlier part that
 * merged by a squash or a rebase starts from before that part, so its branch
 * holds that part's commits past the start and not the merge; where the head
 * holds a commit of it that `start` does not hold; and where the head does
 * not hold its merge commit, since a branch that does goes on from the merge,
 * as the next part of a work merged in parts. A commit the clone does not hold is one the head does not
 * hold. With no `start`, or one the clone does not hold, each commit of a
 * pull request that the head holds counts. GitHub's clock gives the merge and
 * the Mac's `made`, so a merge within their difference of the work item's
 * making can fall on the wrong side. It throws git's words where git fails.
 */
export async function ownMerged(listed: readonly ListedMerged[], { worktree, head, start, made }: Pick<MergedAsk, "worktree" | "head" | "start" | "made">): Promise<ListedMerged | null> {
  const own = listed.filter(({ fromFork, mergedAt }) => !fromFork && mergedAt >= made);
  // `--ignore-missing` passes over an id the clone has no object of, which git otherwise fails on.
  const lines = async (args: string[]): Promise<string[]> => (await git(worktree, ["rev-list", "--ignore-missing", ...args, "--"], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");
  const asked = [...new Set(own.flatMap(({ commits, mergeCommit }) => [...commits, ...(mergeCommit === null ? [] : [mergeCommit])]))];
  const here = asked.length === 0 ? [] : await lines(["--no-walk", ...asked]);
  if (here.length === 0) return null;
  const outsideHead = new Set(await lines([...here, "--not", head]));
  const outsideStart = new Set(start === null ? here : await lines([...here, "--not", start]));
  const held = new Set(here.filter((commit) => !outsideHead.has(commit)));
  return own.find(({ commits, mergeCommit }) => commits.some((commit) => held.has(commit) && outsideStart.has(commit)) && (mergeCommit === null || !held.has(mergeCommit))) ?? null;
}

/**
 * The merged pull request that is the branch's own merged work, or null where
 * none is: it lists the merged pull requests of each name in turn with one
 * `gh pr list`, whose own limit of 30 it keeps, and stops at the first name
 * whose list holds one (`ownMerged`). It throws, with the second half of a
 * sentence, where a list fails or does not read, and git's words where git
 * fails.
 */
export async function mergedOfBranch(ask: MergedAsk): Promise<ListedMerged | null> {
  for (const name of ask.names) {
    const found = await ownMerged(listedMerged(await ghCall(ask.cli, "pr", "list", ["--head", name, "--state", "merged", "--json", MERGED_FIELDS])), ask);
    if (found !== null) return found;
  }
  return null;
}
