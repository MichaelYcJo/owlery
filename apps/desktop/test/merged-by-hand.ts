// A pull request of a work item's branch that a person opened and merged on
// GitHub by hand, for the cases that find it: what the stand-in for `gh`
// (`chain-run.ts#ghStandIn`) prints of it in the list by a branch's name and
// at its address, and the push and the squash merge on the bare remote. The
// cases stand in `chain-merged-by-hand.test.ts`, before a pull request opens,
// and in `look-merged-by-hand.test.ts`, at the look.
import type { GhAnswer } from "./chain-run";
import { head } from "./chain-work-item";
import { git } from "./repositories";

export const BY_HAND_URL = "https://github.com/owner/project/pull/7";

/** What `gh pr list --state merged` prints of a pull request that holds the commits given, the last its head, and merged into `main` as `merge`, after each work item of these cases was made. */
export const merged = (commits: readonly string[], merge: string, given: object = {}): object => ({ number: 7, url: BY_HAND_URL, isCrossRepository: false, baseRefName: "main", headRefOid: commits.at(-1), commits: commits.map((oid) => ({ oid })), mergeCommit: { oid: merge }, mergedAt: "2099-01-01T00:00:00Z", ...given });

/** What `gh pr view` prints of pull request #`number` in the state given, at its head, with its merge commit where it merged. */
export const viewed = (number: number, state: "CLOSED" | "MERGED" | "OPEN", at: string, merge: string | null = null): GhAnswer => ({ out: JSON.stringify({ number, url: `https://github.com/owner/project/pull/${String(number)}`, state, isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, mergeCommit: merge === null ? null : { oid: merge }, statusCheckRollup: [] }) });

/** The person's push of the branch to the remote under the name given, and the squash merge of it that GitHub commits there, which the clone does not fetch: what the list of merged pull requests prints of it, its head and its merge commit. */
export function mergedByHand(worktree: string, remote: string, name: string) {
  const at = head(worktree);
  git(worktree, "push", "--quiet", "origin", "main:refs/heads/main", `${at}:refs/heads/${name}`);
  const merge = git(remote, "commit-tree", `${at}^{tree}`, "-p", "main", "-m", "feat: greet (#7)").trim();
  git(remote, "update-ref", "refs/heads/main", merge);
  return { at, merge, pull: merged(git(worktree, "rev-list", "--reverse", `main..${at}`).trim().split("\n"), merge) };
}
