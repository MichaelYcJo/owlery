// The decisions of a release's settle that read no git, no `gh` and no store
// (issue #239, `frame/design.md` *Scope* items 3, 7 and 8, H2 and H4):
// whether a read of the release's close reads its settle and what the settle
// then does, the name of the settle's branch, the title and the body of its
// pull request into the release's branch, whether Owlery merges that pull
// request where the person gave Owlery the release's merge (#1107's
// `frame/design.md` H3), and the sentences of a settle that waits, stopped,
// was merged, or keeps each directory the close waits for. The steps that start and merge a settle stand in
// `daemon-release-settle.ts`, the settle's commit and its pull request are
// made through the person's git and `gh` (`release-settle-github.ts`), and
// what the commit removes is the removal's own rule
// (`settle-removal.ts#readRemoval`).
import { INSPECTION_CHECK } from "../shared/protocol-github";
import type { SettleKept } from "../shared/protocol-settle";
import type { MergeReads } from "./chain/pull-request";
import { joinedWithAnd } from "./daemon-text";
import { RECORD_FILE } from "./decision-record";
import { changesStandSays } from "./merge-reviews";
import { type CloseMergeOwed, type ClosePullRequest, type CloseWorkItem, type OpenPullRequest, codeSpan } from "./release-close";
import type { SettlePullRequest } from "./release-settle-github";
import type { UnsettledDirectory } from "./settle";

/** How many characters of the tip's full id the settle's branch holds. */
const TIP_CHARS = 7;

/** The settle's branch of a release read at a tip (H2): `settle/v<version>-<tip>`, `<tip>` the first seven characters of the tip's full id, so each tip a release is settled at has a branch of its own. */
export function settleBranch(version: string, tip: string): string {
  return `settle/v${version}-${tip.slice(0, TIP_CHARS)}`;
}

/** The title of the settle's pull request (H4): `chore: settle the records of release <version>`. */
export function settleTitle(version: string): string {
  return `chore: settle the records of release ${version}`;
}

/**
 * The body of the settle's pull request (H4): the paragraph that says Owlery
 * opened it to settle release `version` because the repository's setting is
 * on and each work item of the release has merged into `branch`; the
 * paragraph that says the settle writes no rule change into the policy
 * documents and that each removed file stays in the repository's history;
 * the heading `## Directories it removes` and a line for each directory of
 * `removes`, where it removes one, which a settle that starts always does;
 * and, where the settle keeps one, the heading
 * `## Directories it keeps` and a line for each directory of `keeps`, with a
 * line under it for each row that keeps it: `Line <n> of decisions.md:` first
 * where the row names a line of the directory's record, then the row's words.
 * Each path and each row's words stand as a code span (`release-close.ts#codeSpan`),
 * so GitHub reads no closing keyword, no reference and no markup in what a
 * record holds.
 */
export function settleBody(release: { version: string; branch: string }, removes: readonly string[], keeps: readonly SettleKept[]): string {
  return [settleOpening(release), "", "Its one commit removes the work records Owlery's settle reader does not keep. It writes no rule change into the policy documents, and each file it removes stays in the repository's history.", "", ...settleDirectories(removes, keeps)].join("\n");
}

/** The paragraph that opens the body of the settle's pull request, the settle that judges's among them (#1633's `frame/design.md` H5): Owlery opened it to settle release `version` because the repository's setting is on and each work item of the release has merged into `branch`. */
export function settleOpening(release: { version: string; branch: string }): string {
  return `Owlery opened this pull request to settle release ${release.version}: the repository's setting "Settle a release once its work has merged" is on, and each work item of the release has merged into ${codeSpan(release.branch)}.`;
}

/** The lines of the body that name the directories the removal takes out and keeps, as `settleBody` states them: the heading `## Directories it removes` where it removes one, and `## Directories it keeps` where it keeps one. */
export function settleDirectories(removes: readonly string[], keeps: readonly SettleKept[]): string[] {
  const lines = removes.length === 0 ? [] : ["## Directories it removes", "", ...removes.map((directory) => `- ${codeSpan(directory)}`)];
  if (keeps.length > 0) {
    lines.push(...(lines.length === 0 ? [] : [""]), "## Directories it keeps", "");
    for (const { directory, rows } of keeps) {
      lines.push(`- ${codeSpan(directory)}`, ...rows.map(({ line, why }) => `  - ${line === null ? "" : `Line ${String(line)} of ${codeSpan(RECORD_FILE)}: `}${codeSpan(why)}`));
    }
  }
  return lines;
}

/**
 * Whether a read of a release's close reads the release's settle
 * (`frame/design.md` *Scope* item 3): at least one work item of the release
 * is not archived, each that is not archived holds a pull request that reads
 * `merged`, and the tip of the release's branch holds a directory the close
 * waits for the settle to remove (`settle.ts#readSettledAt`). An archived work
 * item holds nothing, as in the close (`release-close.ts#closeOwed`). Where it
 * does not hold, the settle does nothing and the close says what it says
 * (A5, A6).
 */
export function settleRead({ workItems, unsettled }: { workItems: readonly CloseWorkItem[]; unsettled: readonly UnsettledDirectory[] }): boolean {
  return workMerged(workItems) && unsettled.length > 0;
}

/** Whether the release's work has merged, as `settleRead` reads it: at least one work item is not archived, and each that is not archived holds a pull request that reads `merged`. */
export function workMerged(workItems: readonly CloseWorkItem[]): boolean {
  const live = workItems.filter((item) => !item.archived);
  return live.length > 0 && live.every((item) => item.pullRequest?.state === "merged");
}

/** What the settle of a release does at a read of its close: nothing, so the close says what it says; keep a sentence of what it waits for or why it stopped; start, pushing its branch and opening its pull request; have a settler judge the tip before the removal (#1633's `frame/design.md` *Scope* item 5); or judge Owlery's merge of its pull request of the tip, `found`, which is open (#1107's `frame/design.md` H3). */
export type SettleStep = { does: "nothing" } | { does: "say"; says: string } | { does: "start" } | { does: "judge" } | { does: "merge"; found: SettlePullRequest };

/**
 * What the settle does at a read of the close where `settleRead` holds, from
 * the pull requests open into the release's branch, the settle's pull request
 * of the tip as `release-settle-github.ts#findSettlePullRequest` found it, or
 * null where none is listed, the directories the removal removes at the tip
 * (`settle-removal.ts#readRemoval`), and `kept`, each directory the removal
 * keeps there that the close waits for (`settle.ts#readSettledAt`), with the
 * rows that keep it, `personMerges`, the sentence that the release's pull
 * request into the default branch waits for the person's merge where the read
 * is the one before that merge, or null where it is the close's own read or
 * the one before Owlery's merge, and `owlery`, whether the release's answer
 * gives Owlery its merge and its tag (`protocol-release.ts#releaseMergeOf`),
 * which covers the settle's pull request too (#1107), `judge`, whether
 * the settle owes a settler's judgment of the tip that has not ended yet
 * (#1633's `frame/design.md` A1), and `judged`, whether the settle's branch
 * holds a settler's judgment's commit (#1633's H4), which is read only where
 * that pull request is open and `owlery` holds. The first of these that
 * holds decides:
 *
 * - a pull request other than that open one is open into the branch, a
 *   settle's of an earlier tip among them: nothing, and the close's sentence
 *   names each pull request open into the branch (A5, A13);
 * - the settle's pull request of the tip is open: Owlery's merge of it is
 *   judged (`settleMergeOwed`) where `owlery` holds and `judged` does not,
 *   since no party has read what a settler wrote (#1633's A10), and
 *   otherwise it waits for the person's merge, with the sentence that a
 *   settler wrote into it where `judged` holds; nothing is pushed or opened
 *   again (A4, A9, and #1107's A1 and A2);
 * - `judge` holds and no pull request of the tip's settle is listed: a
 *   settler judges the tip before the removal, which may then remove a
 *   directory the removal keeps at the tip (#1633's A1);
 * - the removal removes no directory: the settle's own sentence, which names
 *   each directory of `kept` with the reasons the removal keeps it, since the
 *   close would say that the settle removes them (A7), and goes on to
 *   `personMerges` where it holds one; nothing where `kept` holds none;
 * - the settle's pull request of the tip was closed without a merge: it
 *   stopped for that tip (A11);
 * - that pull request merged: nothing, since the merge moved the tip, which
 *   the next read fetches;
 * - otherwise it starts (A4, A10).
 */
export function settleStep({ branch, openPullRequests, found, removes, kept, personMerges, owlery, judge, judged }: { branch: string; openPullRequests: readonly OpenPullRequest[]; found: SettlePullRequest | null; removes: readonly string[]; kept: readonly SettleKept[]; personMerges: string | null; owlery: boolean; judge: boolean; judged: boolean }): SettleStep {
  const settling = found?.state === "open" ? found.number : null;
  if (openPullRequests.some(({ number }) => number !== settling)) return { does: "nothing" };
  if (found?.state === "open") {
    if (judged) return { does: "say", says: settleSays.judged(found.number, branch) };
    return owlery ? { does: "merge", found } : { does: "say", says: settleSays.waits(found.number, branch) };
  }
  if (judge && found === null) return { does: "judge" };
  if (removes.length === 0) return kept.length === 0 ? { does: "nothing" } : { does: "say", says: settleSays.keeps(kept, personMerges) };
  if (found?.state === "closed") return { does: "say", says: settleSays.closed(found.number) };
  if (found?.state === "merged") return { does: "nothing" };
  return { does: "start" };
}

/**
 * Whether Owlery merges the settle's pull request of the tip, which the list
 * read open and the one pull request open into the release's branch `branch`,
 * where the release's answer gives Owlery the release's merge (#1107's
 * `frame/design.md` H3, A3 to A7): its view reads it open, since one that
 * reads merged, as where another daemon merged it since the list, holds with
 * the sentence that it merged and is asked no second merge (A10), and one
 * that reads closed holds with the settle's sentence of a closed pull
 * request; its base is `branch`, it is no draft, no newest run of a
 * check GitHub lists at its head failed or still runs, a neutral or a skipped
 * one letting the merge go, the check `INSPECTION_CHECK` concluded `SUCCESS`
 * among them, a head whose `INSPECTION_CHECK` reads `passed` and that is
 * still not inspected, as where `github.ts#viewPullRequestUpdated` could not
 * read a status's description, holding with the sentence that Owlery could
 * not read whether the check judged the work, and `settle` holds, which says
 * that its head is the settle's commit of the tip
 * (`release-settle-github.ts#readSettleHead`, H2), read in that order. Where
 * all of those hold and `reads` is null, it answers `read`, so the reads of
 * GitHub a merge takes are made only for a merge owed on every other
 * condition (`release-merge.ts#delegatedMerge`, H1). Given
 * `reads`, it owes the merge with the method the repository and the base's
 * rules allow, only where the reviews were read and no request for changes
 * stands among them, the head holds the base's tip and every newest run of
 * each workflow at the head ended and passed, a request for changes first,
 * as the close judges the release's pull request
 * (`release-close.ts#closeMergeOwed`). Where it does not, `says` is the first
 * that fails.
 */
export function settleMergeOwed({ branch, tip, pullRequest, settle, reads }: { branch: string; tip: string; pullRequest: ClosePullRequest; settle: boolean; reads: MergeReads | null }): CloseMergeOwed {
  const held = (says: string): { owed: false; says: string } => ({ owed: false, says });
  const named = `the settle's pull request #${String(pullRequest.number)}`;
  if (pullRequest.state === "merged") return held(`The settle's pull request #${String(pullRequest.number)} merged into ${codeSpan(branch)}, and the close goes on at its next read.`);
  if (pullRequest.state === "closed") return held(settleSays.closed(pullRequest.number));
  if (pullRequest.base !== branch) return held(`Owlery merges ${named} only into ${codeSpan(branch)}, the release's branch, and it merges into ${codeSpan(pullRequest.base)}.`);
  if (pullRequest.draft) return held(`Owlery merges ${named} once it is no draft.`);
  if (pullRequest.checks === "pending") return held(`A check on the head of ${named} still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.`);
  const failed = pullRequest.list.find((check) => check.state === "failed");
  if (pullRequest.checks === "failed") return held(`The check ${failed?.name ?? "of the pull request"} failed on the head of ${named}, so Owlery does not merge it.`);
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) {
    if (pullRequest.inspectionCheck?.state === "passed") return held(`Owlery could not read from GitHub whether the check ${INSPECTION_CHECK} on the head of ${named} judged the work, so it does not merge it until a later read does.`);
    return held(`GitHub lists no check ${INSPECTION_CHECK} that concluded SUCCESS on the head of ${named}, so Owlery does not merge it.`);
  }
  if (!settle) return held(settleSays.notSettle(pullRequest.number, pullRequest.head, tip, branch));
  if (reads === null) return { owed: "read" };
  if (reads.reviews.holds) return held(reads.reviews.changes.length > 0 ? settleSays.changesHeld(pullRequest.number, reads.reviews.changes) : reads.reviews.why);
  if (reads.method.method === null) return held(reads.method.why);
  if (!reads.tip.holds) return held(reads.tip.why);
  if (!reads.runs.ended) return held(reads.runs.why);
  return { owed: true, method: reads.method.method };
}

/** The sentences of a release's settle that the release's row shows in the place of the close's (`frame/design.md` *Scope* item 7). */
export const settleSays = {
  /** The settle's pull request of the tip is open into the release's branch `branch`, and its merge is the person's: the release's answer kept the release's merge with the person, or gave it to Owlery under words that no longer grant it (#1107's A2). */
  waits: (number: number, branch: string): string => `Owlery opened the pull request #${String(number)} to settle the release, and it waits for your merge into ${codeSpan(branch)}.`,
  /** The settle's pull request of the tip is open into the release's branch `branch`, and its branch holds what a settler's session wrote, which no party has read, so Owlery does not merge it whatever the release's answer on its merge, and the close goes on once the person merged it (#1633's `frame/design.md` A10). */
  judged: (number: number, branch: string): string =>
    `Owlery opened the pull request #${String(number)} to settle the release, and a settler's session wrote into it, which no one has read, so Owlery does not merge it: it waits for your merge into ${codeSpan(branch)}, and the close goes on once you merged it.`,
  /** Owlery opened the settle's pull request into the release's branch `branch` at this read, and merges it itself, since the release's answer gave Owlery the release's merge (#1107's A1). */
  opened: (number: number, branch: string): string => `Owlery opened the pull request #${String(number)} to settle the release, and merges it into ${codeSpan(branch)} once its checks have passed.`,
  /** The head GitHub names for the settle's pull request is not the settle's commit of the tip, as where a commit was pushed onto the settle's branch, so its merge is the person's (#1107's A3). */
  notSettle: (number: number, head: string, tip: string, branch: string): string => `The head ${head.slice(0, 7)} of the settle's pull request #${String(number)} is not the settle Owlery made of the tip ${tip.slice(0, 7)}, so Owlery does not merge it, and it waits for your merge into ${codeSpan(branch)}.`,
  /** Owlery's merge of the settle's pull request holds while the requests for changes of `authors` stand, oldest first (`merge-reviews.ts#changesStandSays`), and the person's own merge on GitHub goes over them (#1107's A5). */
  changesHeld: (number: number, authors: readonly (string | null)[]): string => `Owlery holds the merge of the settle's pull request #${String(number)} ${changesStandSays(authors)}, and your own merge of the pull request on GitHub goes over ${authors.length > 1 ? "them" : "it"}.`,
  /** Owlery merged the settle's pull request into the release's branch `branch` at this read, and the next read of the close fetches the tip that merge made (#1107's A9). */
  merged: (number: number, branch: string): string => `Owlery merged the settle's pull request #${String(number)} into ${codeSpan(branch)}, and the close goes on at its next read.`,
  /** GitHub took Owlery's merge of the settle's pull request and does not read it merged after, so the next read judges it again. */
  unmerged: (number: number): string => `GitHub does not read the settle's pull request #${String(number)} as merged after Owlery's merge, so the close reads it again.`,
  /** The settle's pull request of the tip was closed without a merge, so no other opens for that tip (A11). */
  closed: (number: number): string => `The settle's pull request #${String(number)} was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand.`,
  /**
   * Every directory the close waits for is one the removal keeps, a directory
   * whose `routing.md` declares the release's branch or one the reader cannot
   * read, so no settle starts: each is named with the reasons the removal
   * keeps it (A7). Where `personMerges` is the sentence that the release's
   * pull request waits for the person's merge, the close itself waits for
   * none of them, so the sentence says to mend or remove them before that
   * merge and goes on to `personMerges`.
   */
  keeps: (kept: readonly SettleKept[], personMerges: string | null = null): string => {
    const named = joinedWithAnd(kept.map(({ directory, rows }) => `${directory} (${rows.map(({ why }) => why).join("; ")})`));
    const them = kept.length === 1 ? "it" : "them";
    return personMerges === null
      ? `Owlery's settle keeps ${named}, which the close of the release waits for, so it starts no settle: mend or remove ${them} by hand.`
      : `Owlery's settle keeps ${named}, so it starts no settle: mend or remove ${them} by hand before you merge the release's pull request. ${personMerges}`;
  },
  /** A branch of the settle's name stands on the remote at a commit that is no settle of the tip, and nothing is pushed over it (A10). */
  other: (branch: string, remote: string, commit: string, tip: string): string => `The branch ${codeSpan(branch)} stands on the remote ${remote} at ${commit.slice(0, 7)}, which is no settle of the tip ${tip.slice(0, 7)}, so Owlery pushed nothing over it: remove the branch, or settle the records by hand.`,
  /** A call of the settle that failed, with the call's own words; the next read tries again (A14). */
  failed: (version: string, words: string): string => `Owlery could not start the settle of release ${version}, and tries again at the next read: ${words.replace(/\.+$/u, "")}.`,
};
