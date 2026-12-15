// Whether a chain owes its pull request stage (`pullRequestOwed`) and whether
// the watch merges the open pull request (`mergeOwed`), from values alone,
// with the facts of the repository the merge reads.
import type { Inspection } from "../../shared/protocol-chain";
import type { PullRequest } from "../../shared/protocol-github";
import { matchesBranch, mergesInto } from "../../shared/protocol-route";
import type { RouteRows } from "../routing-declaration";
import { heavyUnreadSays } from "./says";

/** The `Destination` answer of a `routing.md` that sends the work to a pull request, as `pr-check/lib/routing.py#OPEN_PR` spells it. */
export const OPEN_PULL_REQUEST = "open the pull request";

/**
 * Whether the step `cleared` owes the pull request stage: the work item's
 * `routing.md` at the branch's head answers `Destination` with
 * `OPEN_PULL_REQUEST`, and the pull request the daemon stores for the work
 * item is none, is `closed`, or is `open` and was last pushed at a commit
 * that is not the branch's head. A `merged` one owes nothing. It reads no
 * record but the answer given, and what GitHub holds is the stored pull
 * request's: `stepOwed` stays a function of the records and git.
 */
export function pullRequestOwed(destination: string | null, stored: PullRequest | null, head: string): boolean {
  if (destination !== OPEN_PULL_REQUEST) return false;
  if (stored === null || stored.state === "closed") return true;
  return stored.state === "open" && stored.pushed !== head;
}

/** How GitHub merges a pull request: the methods `gh pr merge` names as `--squash`, `--merge` and `--rebase`. */
export type MergeMethod = "squash" | "merge" | "rebase";

/** What `github.ts#repositoryFacts` reads of the repository on GitHub: its default branch, and the method GitHub's merge button offers the person first. */
export interface RepositoryFacts {
  defaultBranch: string;
  method: MergeMethod;
}

/** The name of the check Owlery's pull request check posts, which a merge waits for among the newest runs of the checks GitHub lists. */
export const INSPECTION_CHECK = "inspection";

/**
 * Whether the watch owes a pull request Owlery's merge (`docs/iadd.md` *What
 * holds for every workflow* 7), from values alone: the `Merge` and
 * `Destination` answers of the work item's `routing.md` at the branch's
 * head, `chosen`, whether the person's latest answer in Owlery's window, in
 * the "New work item" form, in the dialog "Open a release" or in the work
 * item's view, chose the merge for
 * the work item (`StoredWorkItem.route`), which no file of the branch
 * changes, `chosenBase`, the base
 * the person chose it into, which is the work item's stored base as GitHub
 * names it (`github.ts#pushTarget`), or null where the work item stores
 * none, the pull request as `gh pr view` just gave it, `inspected` among it,
 * the branch's head the daemon read, the inspection the daemon reads at that
 * head, the patterns of the branches the person merges
 * (`daemon-repositories.ts#RepositoriesSubject.personMergesOf`) and what `github.ts#repositoryFacts` gave, or
 * null where it gave nothing. Where the routing delegates no merge or the
 * pull request is not open, nothing was asked of Owlery and `why` is null,
 * so an edit of `routing.md` can take the merge away. Otherwise it owes the
 * merge, with the repository's default method, only where the person chose
 * it, since any session on the branch can write the routing, so an edit of
 * the routing never grants a merge; the pull request's base is the base the
 * person chose, since a round's record, a pane's `gh pr create --base` or a
 * `gh pr edit --base` can name another; the base passes `mergesInto`
 * against GitHub's default branch, which the
 * merge is made against; the pull request is no draft; its head is the
 * branch's head the daemon read; the inspection is cleared there; and every
 * newest run of every check GitHub lists passed, with `INSPECTION_CHECK`
 * concluded `SUCCESS` among them, since a `NEUTRAL` or a `SKIPPED` one judged nothing; and
 * `unread` counts no heavy decision that stands decided and that the
 * person's look does not hold, and no step that stands left, so a decision
 * costly to undo, or an action that leaves the machine, is read by the
 * person before the merge (`heavyUnreadSays`). Where it
 * does not, `why` is the first of those that fails, as a sentence the window
 * shows, which at the base names the default branch or the patterns that
 * match the base.
 */
export function mergeOwed(given: {
  merge: RouteRows["merge"];
  destination: string | null;
  chosen: boolean;
  chosenBase: string | null;
  pullRequest: Pick<PullRequest, "state" | "head" | "checks" | "list"> & { base: string; draft: boolean; inspected: boolean };
  head: string;
  inspection: Inspection | null;
  personMerges: readonly string[];
  facts: RepositoryFacts | null;
  unread: { heavy: number; steps: number };
}): { owed: true; method: MergeMethod } | { owed: false; why: string | null } {
  const { pullRequest, facts } = given;
  if (given.merge !== "Owlery" || given.destination !== OPEN_PULL_REQUEST || pullRequest.state !== "open") return { owed: false, why: null };
  const held = (why: string): { owed: false; why: string } => ({ owed: false, why });
  if (!given.chosen) return held("The routing answers Merge Owlery, and the person did not choose the merge for this work item in Owlery's window, so Owlery does not merge it.");
  if (given.chosenBase === null) return held(`The pull request merges into ${pullRequest.base}, and the work item stores no base the person chose the merge into, so Owlery does not merge it.`);
  if (pullRequest.base !== given.chosenBase) return held(`The pull request merges into ${pullRequest.base}, and the person chose the merge into ${given.chosenBase} in Owlery's window, so Owlery does not merge it.`);
  if (facts === null) return held("Owlery merges no pull request while gh repo view does not give the repository's default branch and merge method.");
  if (!mergesInto(pullRequest.base, false, given.personMerges, facts.defaultBranch)) {
    if (pullRequest.base === facts.defaultBranch) return held(`Owlery never merges into ${pullRequest.base}, the repository's default branch.`);
    const matching = given.personMerges.filter((pattern) => matchesBranch(pullRequest.base, pattern, facts.defaultBranch));
    return held(`Owlery never merges into ${pullRequest.base}, which matches ${matching.join(", ")} of the branches you merge.`);
  }
  if (pullRequest.draft) return held("The pull request is a draft, and Owlery merges none.");
  if (pullRequest.head !== given.head) return held(`The pull request's head ${pullRequest.head.slice(0, 7)} is not the branch's head ${given.head.slice(0, 7)}, so Owlery does not merge it.`);
  if (given.inspection?.state !== "cleared") return held("No inspection is cleared at the pull request's head, so Owlery does not merge it.");
  if (pullRequest.checks === "pending") return held("A check on the pull request's head still runs, and Owlery merges once every check has passed.");
  const failed = pullRequest.list.find((check) => check.state === "failed");
  if (pullRequest.checks === "failed") return held(`The check ${failed?.name ?? "of the pull request"} failed on the pull request's head, so Owlery does not merge it.`);
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) return held(`GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the pull request's head, so Owlery does not merge it.`);
  if (given.unread.heavy > 0 || given.unread.steps > 0) return held(heavyUnreadSays);
  return { owed: true, method: facts.method };
}
