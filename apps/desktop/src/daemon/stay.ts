// The stay: the time during which a daemon that is not at work goes on
// because of work that goes on without the person, decided from values alone.
// The idle exit (`daemon-clients.ts#ClientsSubject.checkIdle`) holds what the
// daemon is at work on, a client or an agent among it, and asks here what is
// owed once none of that keeps it, and what a person is told of the waits that
// an end at the limit leaves. Each wait is said by the subject that owns it,
// from what that subject last read. Nothing of the stay is stored: a daemon
// that starts counts its own.
import { type Notice, type NoticeLists, opensText } from "../shared/notices";
import { releaseTitle } from "../shared/release-stops";

/** A wait that keeps a daemon that is not at work: a followed pull request of which a check runs, or whose next read says whether one does (`checks`, `watch-waits.ts`), a merge a person gave Owlery that goes on without them (`merge`, there too), or a build that waits for the work it is built after (`build`), each with its work item's id; a release whose close goes on without the person (`release`, `daemon-release-close.ts#ReleaseCloseSubject.stays`), with the release's id, and `othersOpen` where it waits for a pull request into its branch that is no work item's of it, which Owlery does not merge; or an act under way (`act`, `acts.ts#Acts.changing`), once however many are. A wait but an act is `unsettled` where its last read did not say whether it still stands, as one GitHub did not answer. */
export type Wait = { is: "checks" | "merge" | "build"; workItemId: number; unsettled?: true } | { is: "release"; releaseId: number; unsettled?: true; othersOpen?: true } | { is: "act" };

/** How long waits alone keep the daemon, in milliseconds, from the moment it was last at work: six hours, the tree's own bound on checks that do not end (`base-bring-up.ts#CHECKS_LIMIT_MS`), and as long as GitHub lets a job of a runner it hosts run. */
export const STAY_LIMIT_MS = 6 * 60 * 60_000;

/** How many times each wait is read once the limit has passed, at most, an idle wait apart, where a read leaves one unsettled: a Mac that wakes past the limit can have no network for some time. A Mac that slept between two of them begins them again (`daemon-clients.ts#ClientsSubject.lastRead`), so they are this many while it is awake on end. */
export const LAST_READS = 6;

/** Why a daemon that is not at work ends by itself: nothing was left to wait for, or waits kept it for as long as they may. */
export type IdleCause = "idle" | "wait limit";

/** What the stay is judged from. */
export interface StayReads {
  /** The waits that stand now. */
  waits: readonly Wait[];
  /** When the daemon was last at work, on the clock of `now`. */
  since: number;
  /** The clock now. It is the system's, which goes on while the Mac sleeps. */
  now: number;
  /** Whether each wait was read again just now, by the read that comes before an end. */
  readAgain: boolean;
  /** How many such reads were made in a row, that one among them. */
  lastReads: number;
}

/**
 * What a daemon that is not at work owes once its idle wait has passed: the
 * end where nothing is waited for, or where a wait still stands after the
 * last read; another idle wait while a wait stands within the limit; and,
 * once the limit has passed, that last read of each wait first, since a Mac
 * that slept past the limit has read none of what ended meanwhile. Where that
 * read left a wait unsettled, it is not the last one: another idle wait and
 * another read follow, `LAST_READS` reads at most.
 */
export function stayOwes({ waits, since, now, readAgain, lastReads }: StayReads): { ends: IdleCause } | "stays" | "reads" {
  if (waits.length === 0) return { ends: "idle" };
  if (now - since < STAY_LIMIT_MS) return "stays";
  if (!readAgain) return "reads";
  return lastReads < LAST_READS && waits.some((wait) => wait.is !== "act" && wait.unsettled === true) ? "stays" : { ends: "wait limit" };
}

/** What a person is told of a merge, and of a release's close, that the daemon stops waiting for as it ends at the limit (`STAY_LIMIT_MS`, whose hours the words name). Neither ends in a period, since a group of notices goes on after the first one's words (`daemon-notices.ts#toTell`). */
export const STOPPED_WAITING = {
  merge: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open",
  release: "Owlery stopped waiting for the release's close in the background after six hours. The close goes on once Owlery is open",
  releaseOthersOpen: "Owlery stopped waiting for the release's close in the background after six hours. The close still waits for a pull request into its branch to merge or close",
} as const;

/** The same for `merges` merges and `releases` releases that one notice counts, one of them at least, with how many `others` it counts beside them (`daemon-notices.ts#toTell`). It names what Owlery stopped waiting for and says of none of them that it goes on by itself, since a release can wait for more than Owlery. */
export function stoppedWaitingFor({ merges, releases, others }: { merges: number; releases: number; others: number }): string {
  const count = (many: number, one: string): string[] => (many === 0 ? [] : [`${String(many)} ${one}${many === 1 ? "" : "s"}`]);
  const beside = others === 0 ? "" : `, and ${count(others, "other thing").join("")} happened`;
  return `Owlery stopped waiting for ${[...count(merges, "merge"), ...count(releases, "release")].join(" and ")} in the background after six hours${beside}. Open Owlery to go on`;
}

/**
 * The notices for the waits that still stand where the daemon ends at the
 * limit, from the lists as they are then: one for each merge a person gave
 * Owlery, titled with its work item and opening it, but for a work item whose
 * notifications are muted, and one for each release, which opens the dialog
 * "Open a release" of its repository and says so where the close waits for a
 * pull request that Owlery does not merge. A check, a build and an act are told by
 * none. No comparison of two lists gives these, since the end of a wait
 * changes nothing the lists hold.
 */
export function noticesAtLimit(waits: readonly Wait[], { workItems, repositories, releases = [] }: Pick<NoticeLists, "workItems" | "repositories" | "releases">): Notice[] {
  return waits.flatMap<Notice>((wait) => {
    if (wait.is === "merge") {
      const workItem = workItems.find(({ id }) => id === wait.workItemId);
      return workItem === undefined || workItem.muted ? [] : [{ title: workItem.title, body: STOPPED_WAITING.merge, opens: opensText({ at: "work-item", workItemId: workItem.id, pane: null }) }];
    }
    if (wait.is !== "release") return [];
    const release = releases.find(({ id }) => id === wait.releaseId);
    const repository = repositories.find(({ id }) => id === release?.repositoryId);
    return release === undefined || repository === undefined ? [] : [{ title: releaseTitle(release, repository), body: wait.othersOpen === true ? STOPPED_WAITING.releaseOthersOpen : STOPPED_WAITING.release, opens: opensText({ at: "release", release: release.id }) }];
  });
}
