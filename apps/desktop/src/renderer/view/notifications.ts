// The notifications, apart from the window that raises them: the ones for a
// request whose batch became ready, a work item parked with its questions, a
// chain that stopped, an inspection that lapsed, a pull request that made a
// line finish, a way back that ended, a check that failed at a pull
// request's head, a person's writing on a pull request, a session
// whose agent waits or finished, and a draft release of the repository a
// signed Owlery updates from that was published, and what a click on a
// session's notification opens. The one for a merge left to the person
// stands in `merge-left.ts` of the shared folder. Like every module of this folder, it draws
// nothing.
import { type CommentEvent, type FailedCheck, INSPECTION_CHECK, type PublishedDraft, type PullRequest } from "../../shared/protocol-github";
import type { Repository } from "../../shared/protocol-repository";
import type { AgentState, PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { APART_LINE, inspectionApart } from "./inspection-apart";
import { INSPECTION_LAPSED } from "./inspection-words";
import { lineStateOf, pullRequestRow } from "../../shared/line-state";
import { clearedAgainSays, handMadeLapse, wayBackEnds, writerOf } from "./came-back";
import { checkFailedSays, stateHeading } from "./line";
import { readyRequests } from "./questions";
import { tabLabel } from "./words";
import { chainOf, parkedWith, pullRequestOf } from "../../shared/work-item-reads";

/**
 * The notifications for the requests that became ready since the window's
 * lists were `before`: one for each request ready now with an open
 * question (`readyRequests`) that `before`, the work items and the archived
 * ones the window held, did not hold as ready. It is titled with the title
 * of the request's first work item, followed by " and N more" where the
 * request holds more, and says "Waiting for answers". None is given for a
 * request every work item of which is muted.
 */
export function batchNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[]): { request: number; title: string; body: string }[] {
  const held = new Set(readyRequests(before).map(({ request }) => request));
  return readyRequests(workItems)
    .filter(({ request, workItems: members }) => !held.has(request) && members.some(({ muted }) => !muted))
    .map(({ request, workItems: [first, ...more] }) => ({ request, title: `${first?.title ?? ""}${more.length > 0 ? ` and ${String(more.length)} more` : ""}`, body: "Waiting for answers" }));
}

/**
 * The notifications for the work items that were parked since the window's
 * lists were `before`: one for each of `workItems` that is parked now and
 * that `before`, the work items and the archived ones the window held, did
 * not hold as parked. It is titled with the work item's title. None is
 * given for a work item whose notifications are muted, nor for `inFront`,
 * the work item whose view is in front of a focused window. An archived
 * work item is not among `workItems`, so none is given for one.
 */
export function parkNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  const held = new Set(before.filter((workItem) => parkedWith(workItem)).map((workItem) => workItem.id));
  return workItems.filter((workItem) => parkedWith(workItem) && !held.has(workItem.id) && !workItem.muted && workItem.id !== inFront).map((workItem) => ({ workItemId: workItem.id, title: workItem.title, body: "Waiting for your answer" }));
}

/**
 * The notifications for the chains that stopped since the window's lists
 * were `before`: one for each of `workItems` whose chain is stopped now and
 * that `before`, the work items and the archived ones the window held, did
 * not hold with a stopped chain. It is titled with the work item's title
 * and says what a waiting pane's notification says. None is given for a
 * work item whose notifications are muted, nor for `inFront`, the work item
 * whose view is in front of a focused window. An archived work item is not
 * among `workItems`, so none is given for one.
 */
export function chainNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  const held = new Set(before.filter((workItem) => chainOf(workItem)?.state === "stopped").map((workItem) => workItem.id));
  return workItems
    .filter((workItem) => chainOf(workItem)?.state === "stopped" && !held.has(workItem.id) && !workItem.muted && workItem.id !== inFront)
    .map((workItem) => ({ workItemId: workItem.id, title: workItem.title, body: stateHeading("waiting") }));
}

/**
 * The notifications for the inspections that lapsed since the window's lists were
 * `before`: one for each of `workItems` whose inspection lapsed now and that
 * `before`, the work items and the archived ones the window held, held with
 * an inspection that holds. It is titled with the work item's title and says "Inspection
 * lapsed". An inspection the window first holds lapsed, as at its start, raises
 * none, since nothing the window held says when it lapsed. A lapse the
 * person's hand of what came back from the pull request made raises none
 * either (`came-back.ts#handMadeLapse`, #72 W7): the person pressed it, and
 * the line names what came back. None is given for a work item whose
 * notifications are muted, nor for `inFront`, the work item whose view is in
 * front of a focused window.
 */
export function lapseNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  const held = new Set(before.filter((workItem) => workItem.inspection?.state === "cleared").map((workItem) => workItem.id));
  return workItems
    .filter((workItem) => workItem.inspection?.state === "lapsed" && held.has(workItem.id) && !handMadeLapse(workItem) && !workItem.muted && workItem.id !== inFront)
    .map((workItem) => ({ workItemId: workItem.id, title: workItem.title, body: INSPECTION_LAPSED }));
}

/** The rows of the rule of a line's state that a work item's branch gives, after its inspection lapsed: its pull request's and a cleared inspection's, whose merge may wait for a release (`line-state.ts#lineState`, rows 16 to 22). */
const BRANCH_ROWS: readonly string[] = ["checks", "check", "merged", "closed", "release", "cleared", "pull-request"];

/** The failed-check events of `pullRequest` that `was`, the work item's pull request as the window held it before, did not hold: an event is the same while its check's name, its head and its `since` are (`protocol-github.ts#FailedCheck`), so a later run of the check at the same head is told. */
function newFailures(pullRequest: PullRequest, was: PullRequest | null): FailedCheck[] {
  const held = was?.failedChecks ?? [];
  return (pullRequest.failedChecks ?? []).filter((event) => !held.some((earlier) => earlier.name === event.name && earlier.head === event.head && earlier.since === event.since));
}

/** The person's events of `pullRequest`, not a bot's, that the person has neither handed nor set aside and that `was`, the work item's pull request as the window held it before, did not hold: an event is the same while its kind and its id are (`protocol-github.ts#CommentEvent`). */
function newWriting(pullRequest: PullRequest, was: PullRequest | null): CommentEvent[] {
  const held = was?.comments ?? [];
  return (pullRequest.comments ?? []).filter((event) => !event.bot && event.taken === null && !held.some((earlier) => earlier.kind === event.kind && earlier.id === event.id));
}

/** What the notification of new writing on a pull request says, `events` being the new events, oldest first: the author of the first and "wrote on the pull request", followed by how many came where more than one did, as in "dana wrote on the pull request (3 new)". */
export function writingSays(events: readonly Pick<CommentEvent, "author">[]): string {
  return `${writerOf(events[0]?.author ?? null)} wrote on the pull request${events.length > 1 ? ` (${String(events.length)} new)` : ""}`;
}

/**
 * The notifications for the work items whose pull request changed since the
 * window's lists were `before`, the work items and the archived ones the
 * window held, in the order of `workItems`, each titled with the work
 * item's title:
 *
 * - one for each failed-check event the pull request holds that the work
 *   item's pull request in `before` did not hold (`newFailures`), in the
 *   order of its events, which says "Check failed:" and the check's name
 *   (`frame/design.md` P4 of #70), and for the check `inspection` also that
 *   Owlery reads the inspection cleared, where it does at the same head of an open pull request in
 *   these lists (`inspection-apart.ts#inspectionApart`, W2 of #1542). A check that fails while the line
 *   already waits, one that fails at a new head and one that runs again
 *   and fails again at the same head, are each told, and
 *   so is each event where `before` holds no pull request of the work item,
 *   as for a work item a later list adds. The lists a window finds as it
 *   connects are its first `before`, so an event they hold is told by none.
 *   A daemon of an earlier build sends no events, so its failed
 *   checks are told by none;
 * - then one where the pull request holds a person's events that the work
 *   item's pull request in `before` did not hold (`newWriting`), which says
 *   who wrote the first of them and how many came (`writingSays`,
 *   `frame/design.md` C5 of #71). Where `before` holds no
 *   pull request of the work item, each event is told but for those the
 *   person already handed or set aside. A bot's event is told by none, and so is the
 *   writing a daemon of an earlier build, which sends no events, read;
 * - then one where the pull request made the line finish: its line's state,
 *   as the daemon sent it or the rule gives it with `sessions`
 *   (`line-state.ts#lineStateOf`), comes from one of `BRANCH_ROWS`, and the
 *   state the pull request gives (`line-state.ts#pullRequestRow`) is
 *   finished and is not the state the work item's pull request gave in
 *   `before`. A pull request that opens is one that finishes. It says that
 *   state's heading, as a pane's notification says it. None is given while
 *   the inspection the branch's head holds lapsed, since the inspection
 *   gives the line then and raised its own notification when it lapsed
 *   (`lapseNotifications`).
 * - in place of that one, one where the work item's way back ended since
 *   `before` (`came-back.ts#wayBackEnds`, #72 W7): what came back names a
 *   cleared commit and its line comes from a cleared inspection or a pull
 *   request whose checks passed, and in `before` it did not. It says that the
 *   inspection cleared again and names what came back
 *   (`came-back.ts#clearedAgainSays`), and the pull request's own
 *   notification of a finish is not given for the same change. Where
 *   `endsTold` already names that cleared commit for the work item, neither
 *   is given.
 *
 * `endsTold` is the cleared commit of the last way back's end found for each
 * work item, by its id, which the caller keeps across the lists: the call
 * adds each end it finds, a muted work item's and the one in front among
 * them, so a way back's end is told once. Right after the push GitHub may
 * list no check of the new head, so the line comes from the cleared
 * inspection, then from the checks that run, and then from the cleared
 * inspection again, and two lists alone read an end at the first and the
 * third.
 *
 * None is given for a work item whose notifications are muted, nor for
 * `inFront`, the work item whose view is in front of a focused window. An
 * archived work item is not among `workItems`, so none is given for one.
 */
export function pullRequestNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], inFront: number | undefined, endsTold: Map<number, string> = new Map()): { workItemId: number; title: string; body: string }[] {
  return workItems.flatMap((workItem) => {
    const pullRequest = pullRequestOf(workItem);
    if (pullRequest === null) return [];
    const earlier = before.find((item) => item.id === workItem.id);
    const why = lineStateOf(workItem, workItems, sessions, paneKinds).why;
    const cleared = workItem.cameBack?.cleared ?? null;
    const ending = wayBackEnds(earlier, earlier ? lineStateOf(earlier, before, sessions, paneKinds).why : null, workItem, why);
    const ends = ending && workItem.cameBack && endsTold.get(workItem.id) !== cleared ? workItem.cameBack : null;
    if (ends !== null && cleared !== null) endsTold.set(workItem.id, cleared);
    if (workItem.muted || workItem.id === inFront) return [];
    const told = (body: string) => ({ workItemId: workItem.id, title: workItem.title, body });
    const was = earlier ? pullRequestOf(earlier) : null;
    const wrote = newWriting(pullRequest, was);
    const apart = inspectionApart(workItem) !== null;
    const changed = [...newFailures(pullRequest, was).map((event) => told(apart && event.name === INSPECTION_CHECK ? APART_LINE : checkFailedSays(event.name))), ...(wrote.length > 0 ? [told(writingSays(wrote))] : [])];
    // An end told already, at the same cleared commit, tells nothing more, and no finish of the pull request either.
    if (ending) return ends === null ? changed : [...changed, told(clearedAgainSays(ends))];
    const gives = pullRequestRow(pullRequest).is;
    if (why === null || !BRANCH_ROWS.includes(why) || gives !== "finished") return changed;
    return was !== null && pullRequestRow(was).is === gives ? changed : [...changed, told(stateHeading(gives))];
  });
}

/** What the notification of a published draft says of each offer the daemon read (`protocol-github.ts#PublishedDraft`): whether installed signed apps are offered the version, and why not where they are not. */
export const OFFER_SAYS: Readonly<Record<NonNullable<PublishedDraft["offer"]>, string>> = {
  offered: "Installed signed apps are offered this version.",
  "not-latest": "Installed signed apps are not offered this version, because GitHub's latest release is another.",
  "no-update": "Installed signed apps are not offered this version, because the release holds no update files.",
};

/**
 * The notifications for the drafts published since the window's lists were
 * `before` (H5 of #1259): one for each release a repository of
 * `repositories` holds as published whose `offer` is not null, which only a
 * release of the repository a signed Owlery updates from has, and that the
 * same repository in `before` did not hold by its tag. It is titled with the
 * release's title, or its tag where it has none, followed by "is published",
 * and says whether installed signed apps are offered it (`OFFER_SAYS`). The
 * window's first lists after it connects are its `before` and raise none, so
 * a window that connects after a publish raises none for it.
 */
export function publishNotifications(before: readonly Repository[], repositories: readonly Repository[]): { title: string; body: string }[] {
  return repositories.flatMap((repository) => {
    const held = new Set((before.find((earlier) => earlier.id === repository.id)?.published ?? []).map((release) => release.tag));
    return (repository.published ?? []).flatMap(({ tag, title, offer }) => (offer === null || held.has(tag) ? [] : [{ title: `${title === "" ? tag : title} is published`, body: OFFER_SAYS[offer] }]));
  });
}

/**
 * The notification for a session whose state was `previous`, or null where
 * none is shown: one is shown when the state becomes waiting or finished, and
 * never where `inFront` holds: the pane is on the stage of a focused window,
 * so the person is looking at it, whether or not it has the keyboard. None
 * is shown for a session of a work item whose notifications are muted, nor
 * for one of an `archived` work item, which `workItems` does not hold.
 */
export function notificationFor(
  previous: AgentState | null,
  session: SessionInfo,
  inFront: boolean,
  workItems: readonly WorkItem[],
  paneKinds: readonly PaneKindInfo[],
  archived: readonly WorkItem[] = [],
): { title: string; body: string } | null {
  if (session.state === previous || inFront) return null;
  if (session.state !== "waiting" && session.state !== "finished") return null;
  const workItem = workItems.find((item) => item.id === session.workItemId);
  if (workItem?.muted || archived.some((item) => item.id === session.workItemId)) return null;
  return {
    title: workItem ? workItem.title : tabLabel(session, [session], paneKinds),
    body: session.state === "waiting" ? stateHeading("waiting") : stateHeading("finished"),
  };
}

/**
 * What a click on a session's notification opens, as the window's lists stand
 * at the click, or null where it opens no view: the session's work item,
 * where the list still holds it, with the session's pane in front where the
 * daemon still lists that pane, and with no pane named where it is closed. A
 * session without a work item opens nothing.
 */
export function notificationOpens(session: Pick<SessionInfo, "id" | "workItemId">, workItems: readonly WorkItem[], sessions: readonly SessionInfo[]): { workItemId: number; pane: number | null } | null {
  const workItem = workItems.find((item) => item.id === session.workItemId);
  if (!workItem) return null;
  return { workItemId: workItem.id, pane: sessions.some((listed) => listed.id === session.id) ? session.id : null };
}
