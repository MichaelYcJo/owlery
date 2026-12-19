// The steps that start a release's settle (issue #239, `frame/design.md`
// *Scope* items 3, 6, 7 and 8, A4 to A16), and merge its pull request where
// the person gave Owlery the release's merge (#1107, H1 to H3, A1 to A12),
// which the close's read of a release calls where the repository's setting
// "Settle a release once its work has merged" is on
// (`daemon-release-close.ts#ReleaseCloseSubject`), from the facts that read
// has just made: the release's work items, the pull requests open into its
// branch, and its branch's tip as the close's fetch read it, settled or not.
// Where the settle is read, it finds the settle's pull request of the tip and
// reads what the removal removes there, decides what to do
// (`release-settle.ts#settleStep`), and, where the settle starts, pushes its
// branch and opens its pull request (`release-settle-github.ts`), or, where
// that pull request is open and Owlery holds the merge, judges and makes the
// merge (`mergeSettle`). It keeps nothing: each read finds the settle's branch
// and its pull request again on the remote and on GitHub, so a daemon that
// restarted, lost its releases or runs on another machine finds the same
// settle (`frame/plan.md` *Alternatives considered* row 19).
import { type Release, releaseMergeOf } from "../shared/protocol-release";
import { viewPullRequest } from "./github";
import type { MergeTurns } from "./merge-turns";
import type { CloseWorkItem, OpenPullRequest } from "./release-close";
import { delegatedMerge } from "./release-merge";
import { settleBody, settleBranch, settleMergeOwed, settleRead, settleSays, settleStep, settleTitle } from "./release-settle";
import { type SettlePullRequest, type SettleReach, findSettlePullRequest, openSettlePullRequest, pushSettle, readSettleHead } from "./release-settle-github";
import type { UnsettledDirectory } from "./settle";
import { readRemoval } from "./settle-removal";

/** What the close's read of a release found, which the settle reads: the release's work items, the pull requests open into its branch, the directories its tip holds that the close waits for the settle to remove, that tip, and `personMerges`, the sentence that the release's pull request into the default branch waits for the person's merge where the read is the one before that merge, or null in the close's own read and in the one before Owlery's merge. */
export interface SettleFacts {
  workItems: readonly CloseWorkItem[];
  openPullRequests: readonly OpenPullRequest[];
  unsettled: readonly UnsettledDirectory[];
  tip: string;
  personMerges: string | null;
}

/** Where the settle reaches git and `gh`, with the turns of the merges into each base, which Owlery's merge of the settle's pull request takes its turn from (`merge-turns.ts`, #1107's G9). */
export interface SettleMergeReach extends SettleReach {
  turns: Pick<MergeTurns, "take">;
}

/** The release as the settle reads it: its version, its branch and its remote, and the answer on its merge with the default branch it names (`protocol-release.ts#releaseMergeOf`). */
export type SettledRelease = Pick<Release, "version" | "branch" | "remote" | "answers" | "defaultBranch">;

/**
 * The settle of a release at a read of its close: the sentence the release
 * keeps in the place of the close's, or null where the settle does nothing and
 * the close says what it says. Where `release-settle.ts#settleRead` holds, it
 * finds the settle's pull request of the tip from the settle's branch
 * (`release-settle.ts#settleBranch`) into the release's branch, and reads what
 * the removal removes at the tip with the release's branch as the branch whose
 * own work it keeps (`settle-removal.ts#readRemoval`), and hands
 * `release-settle.ts#settleStep` each directory the removal keeps that the
 * close waits for, which the settle's sentence names where the removal
 * removes none (A7), going on to `personMerges` where it holds one, and
 * whether the release's answer gives Owlery the release's merge. Where
 * `release-settle.ts#settleStep` starts the settle, it pushes the settle's
 * branch, or takes one that already holds the settle of the tip (A10, A15),
 * and opens the settle's pull request with its title and its body, or takes
 * one another daemon opened. A branch of the name that holds another commit
 * stops the settle with its sentence. A call that fails gives the sentence of
 * a settle that did not start, with the call's words, and the next read tries
 * again (A14). Where it judges Owlery's merge of the open pull request, it
 * merges it as `mergeSettle` states, and a call of that merge that throws
 * throws out of it, so the close keeps its sentence of a read that failed.
 */
export async function startSettle(release: SettledRelease, reach: SettleMergeReach, facts: SettleFacts): Promise<string | null> {
  if (!settleRead(facts)) return null;
  const branch = settleBranch(release.version, facts.tip);
  const owlery = releaseMergeOf(release) === "owlery";
  const failed = (error: unknown): string => settleSays.failed(release.version, error instanceof Error ? error.message : String(error));
  let found: SettlePullRequest | null;
  let removal: Awaited<ReturnType<typeof readRemoval>>;
  try {
    [found, removal] = await Promise.all([findSettlePullRequest(reach.cli, branch, release.branch), readRemoval(reach.folder, facts.tip, { name: release.branch, of: "release" })]);
  } catch (error) {
    return failed(error);
  }
  // The directories the close waits for that the removal keeps, which the settle's sentence names where it removes none (A7).
  const kept = removal.keeps.filter(({ directory }) => facts.unsettled.some((each) => each.directory === directory));
  const step = settleStep({ branch: release.branch, openPullRequests: facts.openPullRequests, found, removes: removal.removes, kept, personMerges: facts.personMerges, owlery });
  if (step.does === "nothing") return null;
  if (step.does === "say") return step.says;
  if (step.does === "merge") return mergeSettle(release, reach, { found: step.found, branch, tip: facts.tip, removes: removal.removes });
  try {
    const pushed = await pushSettle(reach, { remote: release.remote, branch, tip: facts.tip, removes: removal.removes });
    if (pushed.stands === "other") return settleSays.other(branch, release.remote, pushed.commit, facts.tip);
    const opened = await openSettlePullRequest(reach.cli, { branch, base: release.branch, title: settleTitle(release.version), body: settleBody(release, removal.removes, removal.keeps) });
    return owlery ? settleSays.opened(opened.number, release.branch) : settleSays.waits(opened.number, release.branch);
  } catch (error) {
    return failed(error);
  }
}

/**
 * Owlery's merge of the settle's pull request of the tip, `found`, which the
 * list read open (#1107's `frame/design.md` H1 to H3): it reads the pull
 * request through the person's `gh` (`github.ts#viewPullRequest`) and, where
 * that view reads it open, whether its head is the settle's commit of the tip
 * `tip` without the directories of `removes`
 * (`release-settle-github.ts#readSettleHead`, H2), after a fetch of the
 * settle's branch `branch`, judges both (`release-settle.ts#settleMergeOwed`),
 * and, where the merge is owed on those, merges it through
 * `release-merge.ts#delegatedMerge` in its turn of the merges into the release
 * branch, with the reads of the turn judged by the same decision and the
 * pull request's base read again as the last read of GitHub. A view that
 * reads the pull request merged or closed, as where another daemon merged it
 * since the list read it open (A10), fetches nothing, since GitHub may have
 * deleted the merged branch, and asks no merge. It gives the sentence of what
 * holds the merge, GitHub's words where GitHub refused it, as it refuses a
 * pull request merged or closed after the view (A8), the sentence that
 * Owlery merged it (A9), or null where the daemon's close ended the wait for
 * the turn. A call that throws, the view, the fetch or a read of the turn
 * among them, throws out of it.
 */
async function mergeSettle(release: SettledRelease, { folder, cli, turns }: SettleMergeReach, given: { found: SettlePullRequest; branch: string; tip: string; removes: readonly string[] }): Promise<string | null> {
  const viewed = await viewPullRequest(cli, given.found.url);
  const settle = viewed.state === "open" && (await readSettleHead({ folder, cli }, { remote: release.remote, branch: given.branch, tip: given.tip, removes: given.removes, head: viewed.head }));
  const judged = { branch: release.branch, tip: given.tip, pullRequest: viewed, settle };
  const first = settleMergeOwed({ ...judged, reads: null });
  if (first.owed === false) return first.says;
  const end = await delegatedMerge({ folder, cli, turns, pullRequest: viewed, judge: (reads) => settleMergeOwed({ ...judged, reads }) });
  if (!end.asked) return end.says;
  return end.after.state === "merged" ? settleSays.merged(viewed.number, release.branch) : settleSays.unmerged(viewed.number);
}
