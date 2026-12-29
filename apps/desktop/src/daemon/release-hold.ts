// The hold a release's close puts on the merges a person gave Owlery into the
// release's branch (issue #1739, `frame/design.md` H1 to H3), from values
// alone: whether a release holds, which release holds the merges into a
// branch, which work items and pull requests the close leaves out while it
// holds, what a read of the release's settle moves the hold to, and what the
// held work item is told. It reads no git, no `gh`, no store and no clock.
// The close writes the hold's start and its lift into the release's `close`
// (`daemon-release-close.ts`), which the store keeps (`releases.ts`), the
// watch asks for the hold before a merge it makes
// (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), and a take-on asks
// whether its release holds (`release-take-on.ts#takeOnRefusal`).
import { type Release, ofRelease, releaseMergeOf, releaseTag } from "../shared/protocol-release";
import { mergesInto } from "../shared/protocol-route";
import { type WatchedItem, mergeChosen } from "./pull-request-watch";
import type { SettleStep } from "./release-settle";
import type { VersionOwed } from "./version-files";

/** The hold a merge waits for: the version of the release that holds it, the sentence the work item's view shows (`holdSays`), and `heldForPerson` where the release's close itself waits for a person's act (`mergeHold`). */
export interface MergeHold {
  release: string;
  says: string;
  heldForPerson?: true;
}

/** Who ends the hold on the merges into a branch now: `none` where no release holds them, `goes` where the close of the one that does goes on without the person, so the merge comes once it ends (`daemon-release-close.ts#ReleaseCloseSubject.stays`), and `stops` where it does not. */
export type HoldEnds = "none" | "goes" | "stops";

/** What a read of the close moves a release's hold to: begun, where it does not stand already, or lifted. */
export type HoldMove = "begins" | "lifts";

/**
 * Whether a release holds the merges into its branch (H1): one that reads
 * `closing` holds unless its close's `holdsSince` is null, so one an earlier
 * build moved there, which holds no such field, does; one that reads
 * `opening` or `open` holds only where that field is a number; and one that
 * reads `closed`, or a state this build does not know, does not.
 */
export function holds({ state, close }: Pick<Release, "state" | "close">): boolean {
  if (state === "closing") return close?.holdsSince !== null;
  return (state === "opening" || state === "open") && typeof close?.holdsSince === "number";
}

/** The merges a hold is asked for: those into `base`, as GitHub names it, in the repository `repositoryId`. */
interface MergesInto {
  repositoryId: number;
  base: string;
}

/** The release that holds the merges into a branch, or undefined where none does: the release of that repository on that branch that holds (`holds`), the one opened first where several do, the lower id first where two opened at one clock reading (A13). */
export function holdingRelease(releases: readonly Release[], { repositoryId, base }: MergesInto): Release | undefined {
  return releases.filter((release) => release.repositoryId === repositoryId && release.branch === base && holds(release)).sort((one, other) => one.openedAt - other.openedAt || one.id - other.id)[0];
}

/**
 * The hold on a merge into `base`, or null where no release holds it
 * (`holdingRelease`).
 * `closes` is whether the daemon's options turn the close of releases on
 * (`daemon-release-close.ts#ReleaseCloseOptions.releaseClose`): a daemon that
 * runs no close would end no hold, so there no release holds (A12). The hold
 * is marked `heldForPerson` where the release's close cannot end without a
 * person's act: the sentence it last kept waits for one
 * (`ReleaseClose.heldForPerson`), or its pull request stands and the person
 * kept its merge and its tag (`protocol-release.ts#releaseMergeOf`), whatever
 * that sentence says meanwhile.
 */
export function mergeHold(releases: readonly Release[], { closes, ...into }: MergesInto & { closes: boolean }): MergeHold | null {
  const first = closes ? holdingRelease(releases, into) : undefined;
  if (first === undefined) return null;
  const persons = first.close?.heldForPerson === true || (first.close !== null && first.close.pullRequest !== null && releaseMergeOf(first) !== "owlery");
  return { release: first.version, says: holdSays(first), ...(persons ? { heldForPerson: true as const } : {}) };
}

/** A work item as `heldBack` reads it, each member but `keepsMerge` as `repositories.ts#StoredWorkItem` holds it. `keepsMerge` says that a routing of the work item keeps the merge with the person, or that the caller could not read whether one does (`release-left-out.ts#mayLeaveOut`), and is absent where the caller asked nothing. */
export type HeldItem = Pick<WatchedItem, "id" | "archivedAt" | "route"> & { baseBranch: string | null; pullRequest: { number: number; state: string } | null; keepsMerge?: boolean };

/** What a holding release leaves out of the reads of its close: the ids of the work items whose merge its hold keeps back, and the numbers of the pull requests they store. */
export interface HeldBack {
  workItems: ReadonlySet<number>;
  pullRequests: ReadonlySet<number>;
}

/**
 * What a release leaves out of the reads of its close (H2), from every work
 * item the daemon keeps: nothing where it does not hold (`holds`), and
 * otherwise each work item of its repository, whichever release it belongs
 * to, that is not archived, whose stored pull request does not read merged,
 * whose base is the release's branch, and whose merge the person gave Owlery
 * (`pull-request-watch.ts#mergeChosen`) into a base Owlery may merge into
 * (`protocol-route.ts#mergesInto`, with `personMerges`, the patterns of the
 * branches the person merges in the repository), with the number of the pull
 * request it stores. The close waits for the work to merge and that merge
 * waits for the close, so neither would end without this. One the caller
 * marks so (`HeldItem.keepsMerge`) is not left out, whatever the store says:
 * the watch may never merge it, so the close waits for it and names it.
 */
export function heldBack(release: Release, workItems: readonly { repository: { id: number }; item: HeldItem }[], personMerges: readonly string[]): HeldBack {
  const held =
    holds(release) && mergesInto(release.branch, false, personMerges, release.defaultBranch)
      ? workItems.filter(({ repository, item }) => repository.id === release.repositoryId && item.archivedAt === null && item.pullRequest?.state !== "merged" && ofRelease(item.baseBranch, release.branch) && mergeChosen(item) && item.keepsMerge !== true).map(({ item }) => item)
      : [];
  return { workItems: new Set(held.map(({ id }) => id)), pullRequests: new Set(held.flatMap(({ pullRequest }) => (pullRequest === null ? [] : [pullRequest.number]))) };
}

/**
 * The sentence of a held work item (H3): the release that closes, the tag the
 * merge waits for, where the window says what the close waits for, and the
 * ways past the hold. Those are the person's own merge and, until the close
 * read the release's pull request merged (`ReleaseClose.mergeCommit`), the
 * close, without a merge, of the release's pull request, or of the pull
 * request of a settle the release's close still waits for. The sentence says
 * that condition of the settle's, since a close that needs nothing of its
 * settle goes on past that pull request closed (`liftsHold`), so closing it
 * then stops nothing. Once the close read the release's pull request merged,
 * the sentence says that the tag does not stand on that merge yet, which holds
 * where the tag is missing and where it stands on another commit
 * (`release-close.ts#closeSays.tagElsewhere`), and does not offer to close a
 * pull request that has merged (A8). It repeats nothing of what the close
 * waits for, which a later read of the close changes.
 */
export function holdSays({ version, close }: Pick<Release, "version" | "close">): string {
  const tag = releaseTag(version);
  const waits = `the row of release ${version} in the dialog "Open a release" says what its close waits for`;
  const merge = `merge this pull request yourself, by "Merge" or on GitHub`;
  if ((close?.mergeCommit ?? null) !== null) return `Release ${version} is closing: its pull request has merged, and its tag ${tag} does not stand on that merge yet, so Owlery holds this merge until it does; ${waits}. To go ahead sooner, ${merge}.`;
  return `Release ${version} is closing, so Owlery holds this merge until the release's tag ${tag} stands; ${waits}. To go ahead sooner, ${merge}, or, while the release's own pull request is open, or that of a settle its close still waits for, close that one without a merge, which stops the close.`;
}

/**
 * What a read of the release's settle moves the hold to, or null where it
 * changes nothing (H1), from the settle's pull request of the branch's tip as
 * the read found it, or null where none is listed, what the version files
 * owe at the tip, and what the settle does (`release-settle.ts#settleStep`):
 * that pull request closed without a merge lifts the hold where the close
 * waits for something that settle would bring (`liftsHold`); otherwise a settle
 * the read owes, one that starts, has a settler judge the tip, or whose open
 * pull request waits for Owlery's or the person's merge, begins it. A settle
 * that waits for another pull request into the branch, for a version that
 * does not read, or for a directory a person mends, begins none.
 */
export function settleHold(found: { state: string } | null, version: VersionOwed, step: SettleStep): HoldMove | null {
  if (found?.state === "closed") return "lifts";
  if (step.does === "judge" || step.does === "start" || step.does === "merge") return "begins";
  return step.does === "say" && found?.state === "open" && version.is !== "refused" ? "begins" : null;
}

/**
 * Whether the settle's pull request of the branch's tip, read closed without
 * a merge, lifts the hold at a read of the close (#1837's H2): only where the
 * tip holds something the close waits for and that settle would bring, a
 * directory it removes, which is one with no reason beside it, or a move of
 * the version files. No read that failed gives either: it gives a directory a
 * reason, refuses the version, has the close wait for a work item, or ends the
 * read of the close. What else the close waits for and the release's state
 * change nothing here.
 */
export function liftsHold({ unsettled, version }: { unsettled: readonly { why: string | null }[]; version: VersionOwed }): boolean {
  return unsettled.some(({ why }) => why === null) || version.is === "moves";
}
