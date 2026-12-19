// The steps that start a release's settle (issue #239, `frame/design.md`
// *Scope* items 3, 6, 7 and 8, A4 to A16), which the close's read of a release
// calls where the repository's setting "Settle a release once its work has
// merged" is on (`daemon-release-close.ts#ReleaseCloseSubject`), from the
// facts that read has just made: the release's work items, the pull requests
// open into its branch, and its branch's tip as the close's fetch read it,
// settled or not. Where the settle is read, it finds the settle's pull request
// of the tip and reads what the removal removes there, decides what to do
// (`release-settle.ts#settleStep`), and, where the settle starts, pushes its
// branch and opens its pull request (`release-settle-github.ts`). It keeps
// nothing: each read finds the settle's branch and its pull request again on
// the remote and on GitHub, so a daemon that restarted, lost its releases or
// runs on another machine finds the same settle (`frame/plan.md`
// *Alternatives considered* row 19).
import type { Release } from "../shared/protocol-release";
import type { CloseWorkItem, OpenPullRequest } from "./release-close";
import { settleBody, settleBranch, settleRead, settleSays, settleStep, settleTitle } from "./release-settle";
import { type SettleReach, findSettlePullRequest, openSettlePullRequest, pushSettle } from "./release-settle-github";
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
 * removes none (A7), going on to `personMerges` where it holds one. Where
 * `release-settle.ts#settleStep` starts the settle, it pushes the settle's
 * branch, or takes one that already holds the settle of the tip (A10, A15),
 * and opens the settle's pull request with its title and its body, or takes
 * one another daemon opened. A branch of the name that holds another commit
 * stops the settle with its sentence. A call that fails gives the sentence of
 * a settle that did not start, with the call's words, and the next read tries
 * again (A14).
 */
export async function startSettle(release: Pick<Release, "version" | "branch" | "remote">, reach: SettleReach, facts: SettleFacts): Promise<string | null> {
  if (!settleRead(facts)) return null;
  try {
    const branch = settleBranch(release.version, facts.tip);
    const [found, removal] = await Promise.all([findSettlePullRequest(reach.cli, branch, release.branch), readRemoval(reach.folder, facts.tip, { name: release.branch, of: "release" })]);
    // The directories the close waits for that the removal keeps, which the settle's sentence names where it removes none (A7).
    const kept = removal.keeps.filter(({ directory }) => facts.unsettled.some((each) => each.directory === directory));
    const step = settleStep({ branch: release.branch, openPullRequests: facts.openPullRequests, found, removes: removal.removes, kept, personMerges: facts.personMerges });
    if (step.does === "nothing") return null;
    if (step.does === "say") return step.says;
    const pushed = await pushSettle(reach, { remote: release.remote, branch, tip: facts.tip, removes: removal.removes });
    if (pushed.stands === "other") return settleSays.other(branch, release.remote, pushed.commit, facts.tip);
    const opened = await openSettlePullRequest(reach.cli, { branch, base: release.branch, title: settleTitle(release.version), body: settleBody(release, removal.removes, removal.keeps) });
    return settleSays.waits(opened.number, release.branch);
  } catch (error) {
    return settleSays.failed(release.version, error instanceof Error ? error.message : String(error));
  }
}
