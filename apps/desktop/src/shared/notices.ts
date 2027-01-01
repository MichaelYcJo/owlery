// The comparison: what changed between two lists of the daemon that a person
// is told, in which words, and what a click on it opens. The daemon's lists
// give every fact it reads and it reads nothing of the window's, so whichever
// process holds two lists of the daemon can run it (`noticesBetween`). What
// is told is one entry of `KINDS` for each subject: a session whose agent
// waits or finished, a work item parked with its questions, a chain that
// stopped, an inspection that lapsed, a pull request, which tells of a check
// that failed at its head, of a person's writing, of a way back that ended
// and of a line it made finish, a merge left to the person (`merge-left.ts`),
// a request whose batch became ready, work items that wait for each other
// (`rings.ts`), a draft release of the repository a signed Owlery updates from
// that was published, and a release whose close stopped for the person
// (`release-stops.ts`). Like every module of this
// folder, it draws nothing.
import { APART_LINE, inspectionApart } from "./inspection-apart";
import { clearedAgainSays, handMadeLapse, wayBackEnds, writerOf } from "./came-back";
import { lineStateOf, pullRequestRow } from "./line-state";
import { mergeLeftNotifications, tellsApart } from "./merge-left";
import { paneAtWork } from "./pane-at-work";
import { type CommentEvent, type FailedCheck, INSPECTION_CHECK, type PublishedDraft, type PullRequest } from "./protocol-github";
import type { Repository } from "./protocol-repository";
import type { PaneKindInfo, SessionInfo } from "./protocol-sessions";
import type { LineWhy, WorkItem } from "./protocol-work-item";
import { readyRequests } from "./ready-requests";
import { type NoticeRelease, releaseStopNotifications } from "./release-stops";
import { ringNotifications, ringsIn } from "./rings";
import { chainOf, endingMerge, parkedWith, pullRequestOf } from "./work-item-reads";
import { checkFailedSays, INSPECTION_LAPSED, stateHeading, tabLabel } from "./words";

/** What a click on a notice opens: the window alone, a work item's view, with the pane `pane` in front of it where one is named, the question screen at a request, or the dialog "Open a release" of a release's repository. */
export type Opens = { at: "window" } | { at: "work-item"; workItemId: number; pane: number | null } | { at: "request"; request: number } | { at: "release"; release: number };

/** What a click opens as a notice carries it (`Notice.opens`): `window`, `work-item/<id>`, `work-item/<id>/pane/<session id>`, `request/<id>` or `release/<id>`, the ids in decimal. */
export function opensText(opens: Opens): string {
  if (opens.at === "window") return "window";
  if (opens.at === "request") return `request/${String(opens.request)}`;
  if (opens.at === "release") return `release/${String(opens.release)}`;
  return `work-item/${String(opens.workItemId)}${opens.pane === null ? "" : `/pane/${String(opens.pane)}`}`;
}

/** What a text `opensText` wrote opens. Any other text, a target of a later build among them, opens the window alone. */
export function readOpens(text: string): Opens {
  const [, kind, id] = /^(request|release)\/(\d+)$/.exec(text) ?? [];
  if (kind !== undefined) return kind === "request" ? { at: "request", request: Number(id) } : { at: "release", release: Number(id) };
  const [, workItem, pane] = /^work-item\/(\d+)(?:\/pane\/(\d+))?$/.exec(text) ?? [];
  if (workItem === undefined) return { at: "window" };
  return { at: "work-item", workItemId: Number(workItem), pane: pane === undefined ? null : Number(pane) };
}

/** One notification as text and a target. */
export interface Notice {
  title: string;
  body: string;
  /** What a click on it opens (`opensText`). */
  opens: string;
  /** The ids of the work items it names as waiting for each other, where it tells of such a ring (`ringNotices`). No message carries it. */
  ring?: readonly number[];
}

/** What the comparison reads of the daemon's lists at one time, as a `ready` or an `inbox` gives them. */
export interface NoticeLists {
  sessions: readonly SessionInfo[];
  workItems: readonly WorkItem[];
  archived: readonly WorkItem[];
  repositories: readonly Repository[];
  /** The releases the daemon keeps, or absent from a daemon that lists none, which reads as none. */
  releases?: readonly NoticeRelease[];
}

/**
 * What a caller keeps of lists until it compares the next ones with them
 * (`noticesBetween`, its `before`), where it cannot hold the lists
 * themselves: the daemon changes a pane's facts in place, and its lists
 * hold commits, changed files, records and texts that no kind reads. A
 * field is kept unless it is emptied here, so a kind that reads a new one of
 * the lists before reads it here too. The state of each line has to
 * stand in the lists (`WorkItem.state`), since the rule that gives it reads
 * some of what is emptied. Of the decisions, the steps and the lines not read
 * it keeps the ones that tell one hold of a merge left to the person apart
 * from another (`merge-left.ts#tellsApart`), and of a release its number, its
 * repository and the stop of its close (`release-stops.ts`).
 */
export function keptLists({ sessions, workItems, archived, repositories, releases }: NoticeLists): NoticeLists {
  const kept = ({ commitMarks: _marks, recorded: _recorded, ...workItem }: WorkItem): WorkItem => ({
    ...workItem,
    commits: null,
    changes: null,
    ...tellsApart(workItem),
    setup: null,
    questions: workItem.questions.map((question) => ({ ...question, asks: "", grounds: "", options: [], default: null })),
    chain: workItem.chain && { ...workItem.chain, says: "", stages: [] },
    pullRequest: workItem.pullRequest && { ...workItem.pullRequest, list: [] },
  });
  return {
    sessions: sessions.map((session) => ({ ...session, stateText: null, stateQuestions: null })),
    workItems: workItems.map(kept),
    archived: archived.map(kept),
    repositories: repositories.map(({ drafts: _drafts, failedTags: _tags, failingCases: _cases, ...repository }) => repository),
    ...(releases === undefined ? {} : { releases: releases.map(({ id, repositoryId, version, close }) => ({ id, repositoryId, version, close: close?.stops === undefined ? null : { stops: close.stops } })) }),
  };
}

/** What is in front of a focused window, which the person is looking at: the work item whose view is in front, or undefined where another screen is, the panes on the stage, and the repository whose dialog "Open a release" is open, or undefined where it is closed. */
export interface InFront {
  workItem: number | undefined;
  release?: number | undefined;
  panes: ReadonlySet<number>;
}

/** What the comparison is given. */
export interface Compared {
  before: NoticeLists;
  now: NoticeLists;
  paneKinds: readonly PaneKindInfo[];
  /** Null where no window is focused, so nothing is in front of the person. */
  inFront: InFront | null;
  /** The cleared commit of the last way back's end found for each work item, by its id, which the caller keeps across the lists. The comparison adds each end it finds (`pullRequestNotifications`). */
  endsTold: Map<number, string>;
  /** The last merge left to the person found for each work item, by its id, which the caller keeps across the lists. The comparison notes each it finds (`merge-left.ts#mergeLeftNotifications`). */
  mergesLeftTold: Map<number, string>;
  /** The last stop found of each release's close, by the release's id, which the caller keeps across the lists. The comparison notes each it finds (`release-stops.ts#releaseStopNotifications`). */
  releaseStopsTold: Map<number, string>;
}

/** What an entry of `KINDS` reads: what the comparison is given, with the work items and the archived ones of the lists before as `held`, and the work item in front, or undefined where none is, as `looking`. */
interface KindReads extends Compared {
  held: readonly WorkItem[];
  looking: number | undefined;
}

/** The notice of a change of a work item, whose click opens the work item. */
function ofWorkItem({ workItemId, title, body }: { workItemId: number; title: string; body: string }): Notice {
  return { title, body, opens: opensText({ at: "work-item", workItemId, pane: null }) };
}

/** The notices of the sessions that now wait or finished (`notificationFor`). A click on one opens the session's work item with the session's pane in front, and the window alone for a session without a work item. */
function sessionNotices({ before, now, paneKinds, inFront }: KindReads): Notice[] {
  const held = new Map(before.sessions.map((session) => [session.id, session]));
  return now.sessions.flatMap((session) => {
    const told = notificationFor(held.get(session.id), session, inFront?.panes.has(session.id) ?? false, now.workItems, paneKinds, now.archived);
    const opens = opensText(session.workItemId === null ? { at: "window" } : { at: "work-item", workItemId: session.workItemId, pane: session.id });
    return told === null ? [] : [{ ...told, opens }];
  });
}

/** The notices of the rings of work items that wait for each other made since `before`, the ring each work item stood on then, by its id (`rings.ts#ringNotifications`). A click on one opens the first of them whose notifications are not muted. */
export function ringNotices(before: ReadonlyMap<number, readonly number[]>, workItems: readonly WorkItem[]): Notice[] {
  return ringNotifications(before, workItems).map((told) => ({ ...ofWorkItem(told), ring: told.ring }));
}

/** What the comparison tells of, one entry for each subject, in the order the notices of one comparison are given. */
const KINDS: readonly ((reads: KindReads) => Notice[])[] = [
  sessionNotices,
  ({ held, now, looking }) => parkNotifications(held, now.workItems, looking).map(ofWorkItem),
  ({ held, now, looking }) => chainNotifications(held, now.workItems, looking).map(ofWorkItem),
  ({ held, now, looking }) => lapseNotifications(held, now.workItems, looking).map(ofWorkItem),
  ({ held, now, looking, paneKinds, endsTold }) => pullRequestNotifications(held, now.workItems, now.sessions, paneKinds, looking, endsTold).map(ofWorkItem),
  ({ held, now, looking, mergesLeftTold }) => mergeLeftNotifications(held, now.workItems, looking, mergesLeftTold).map(ofWorkItem),
  ({ held, now }) => batchNotifications(held, now.workItems).map(({ request, title, body }) => ({ title, body, opens: opensText({ at: "request", request }) })),
  ({ held, now }) => ringNotices(ringsIn(held), now.workItems),
  ({ before, now }) => publishNotifications(before.repositories, now.repositories).map((told) => ({ ...told, opens: opensText({ at: "window" }) })),
  ({ before, now, inFront, releaseStopsTold }) => releaseStopNotifications(before.releases ?? [], now.releases ?? [], now.repositories, inFront?.release, releaseStopsTold).map(({ release, title, body }) => ({ title, body, opens: opensText({ at: "release", release }) })),
];

/** The notices of what changed between two lists, in the order of `KINDS`. A caller's first lists after it starts or connects have no `before`, so it compares none with them and tells nothing of what they hold, but that the daemon tells of a ring nobody was told of (`ringNotices`). */
export function noticesBetween(compared: Compared): Notice[] {
  const reads: KindReads = { ...compared, held: [...compared.before.workItems, ...compared.before.archived], looking: compared.inFront?.workItem };
  return KINDS.flatMap((kind) => kind(reads));
}

/**
 * The notifications for the requests that became ready since the lists were
 * `before`: one for each request ready now with an open
 * question (`readyRequests`) that `before`, the work items and the archived
 * ones those lists held, did not hold as ready. It is titled with the title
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
 * The notifications for the work items that were parked since the lists were
 * `before`: one for each of `workItems` that is parked now and
 * that `before`, the work items and the archived ones those lists held, did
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
 * The notifications for the chains that stopped since the lists
 * were `before`: one for each of `workItems` whose chain is stopped now and
 * that `before`, the work items and the archived ones those lists held, did
 * not hold with a stopped chain. It is titled with the work item's title
 * and says what a waiting pane's notification says. None is given for a chain
 * a person stopped (`Chain.stoppedByPerson`), who pressed it themselves, for a
 * work item whose pull request merged, whose stop asks nothing of the person
 * (`work-item-reads.ts#endingMerge`), for a work item whose notifications are muted, nor for `inFront`, the work item
 * whose view is in front of a focused window. An archived work item is not
 * among `workItems`, so none is given for one.
 */
export function chainNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  const held = new Set(before.filter((workItem) => chainOf(workItem)?.state === "stopped").map((workItem) => workItem.id));
  return workItems
    .filter((workItem) => chainOf(workItem)?.state === "stopped" && chainOf(workItem)?.stoppedByPerson !== true && endingMerge(workItem) === null && !held.has(workItem.id) && !workItem.muted && workItem.id !== inFront)
    .map((workItem) => ({ workItemId: workItem.id, title: workItem.title, body: stateHeading("waiting") }));
}

/**
 * The notifications for the inspections that lapsed since the lists were
 * `before`: one for each of `workItems` whose inspection lapsed now and that
 * `before`, the work items and the archived ones those lists held, held with
 * an inspection that holds. It is titled with the work item's title and says "Inspection
 * lapsed". An inspection the first lists hold lapsed raises none, since no
 * earlier lists say when it lapsed. A lapse the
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

/** The rows of the rule of a line's state that a work item's branch gives, after its inspection lapsed: its pull request's and a cleared inspection's, whose merge may wait for a release (`line-state.ts#lineState`, rows 18 to 24). */
const BRANCH_ROWS: readonly string[] = ["checks", "check", "merged", "closed", "release", "cleared", "pull-request"];

/** The rows of that rule that a chain or a request gives and a merge ends (`line-state.ts#lineState`, rows 3, 4, 7, 10, 11 and 13). */
const ENDED_ROWS: readonly string[] = ["request", "stopped", "prerequisites", "usage", "framing"] satisfies LineWhy[];

/**
 * Whether the merge of a work item's pull request is told now though the pull
 * request read finished before, because the chain or the request held the
 * line then, `why` being the row that gave it: a chain of `earlier` that ran,
 * from before the merge was read, or a row a merge ends. A chain that began to
 * run after the merge was read, as where its start crossed that read, held
 * back nothing, since the merge was read with no chain running. Where no chain
 * ran, a question of the work item's own or a pane that held the line is no
 * such row, so its end does not tell the merge.
 */
function mergeHeldBack(earlier: WorkItem, why: string | null, merged: PullRequest): boolean {
  const chain = chainOf(earlier);
  if (chain?.state === "running") return chain.since <= merged.readAt;
  return why !== null && ENDED_ROWS.includes(why);
}

/** The failed-check events of `pullRequest` that `was`, the work item's pull request as the lists held it before, did not hold: an event is the same while its check's name, its head and its `since` are (`protocol-github.ts#FailedCheck`), so a later run of the check at the same head is told. */
function newFailures(pullRequest: PullRequest, was: PullRequest | null): FailedCheck[] {
  const held = was?.failedChecks ?? [];
  return (pullRequest.failedChecks ?? []).filter((event) => !held.some((earlier) => earlier.name === event.name && earlier.head === event.head && earlier.since === event.since));
}

/** The person's events of `pullRequest`, not a bot's, that the person has neither handed nor set aside and that `was`, the work item's pull request as the lists held it before, did not hold: an event is the same while its kind and its id are (`protocol-github.ts#CommentEvent`). */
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
 * lists were `before`, the work items and the archived ones those
 * lists held, in the order of `workItems`, each titled with the work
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
 *   as for a work item a later list adds. The first lists the
 *   caller holds are its first `before`, so an event they hold is told by none.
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
 *   `before`. A pull request that opens is one that finishes. A merge is told
 *   too where the state in `before` was finished already but the chain or the
 *   request held the line there (`mergeHeldBack`), so a merge read while the
 *   chain ran is told as the chain ends, once for the two. It says that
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
    const whyBefore = earlier ? lineStateOf(earlier, before, sessions, paneKinds).why : null;
    const cleared = workItem.cameBack?.cleared ?? null;
    const ending = wayBackEnds(earlier, whyBefore, workItem, why);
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
    const heldBack = earlier !== undefined && why === "merged" && mergeHeldBack(earlier, whyBefore, pullRequest);
    return was !== null && pullRequestRow(was).is === gives && !heldBack ? changed : [...changed, told(stateHeading(gives))];
  });
}

/** What the notification of a published draft says of each offer the daemon read (`protocol-github.ts#PublishedDraft`): whether installed signed apps are offered the version, and why not where they are not. */
export const OFFER_SAYS: Readonly<Record<NonNullable<PublishedDraft["offer"]>, string>> = {
  offered: "Installed signed apps are offered this version.",
  "not-latest": "Installed signed apps are not offered this version, because GitHub's latest release is another.",
  "no-update": "Installed signed apps are not offered this version, because the release holds no update files.",
};

/**
 * The notifications for the drafts published since the lists were
 * `before` (H5 of #1259): one for each release a repository of
 * `repositories` holds as published whose `offer` is not null, which only a
 * release of the repository a signed Owlery updates from has, and that the
 * same repository in `before` did not hold by its tag. It is titled with the
 * release's title, or its tag where it has none, followed by "is published",
 * and says whether installed signed apps are offered it (`OFFER_SAYS`). The
 * first lists the caller holds are its first `before` and raise none, so a
 * window that connects after a publish raises none for it.
 */
export function publishNotifications(before: readonly Repository[], repositories: readonly Repository[]): { title: string; body: string }[] {
  return repositories.flatMap((repository) => {
    const held = new Set((before.find((earlier) => earlier.id === repository.id)?.published ?? []).map((release) => release.tag));
    return (repository.published ?? []).flatMap(({ tag, title, offer }) => (offer === null || held.has(tag) ? [] : [{ title: `${title === "" ? tag : title} is published`, body: OFFER_SAYS[offer] }]));
  });
}

/** What a notification says a session does, or null where it tells of nothing: that it waits, or that it finished, which it did not while an agent it started works (`pane-at-work.ts#paneAtWork`). */
function tellsOf(session: Pick<SessionInfo, "alive" | "state" | "agentWorks">): "waiting" | "finished" | null {
  if (session.state === "waiting") return "waiting";
  return session.state === "finished" && !paneAtWork(session) ? "finished" : null;
}

/**
 * The notification for a session that stood as `previous` in the lists
 * before, or undefined where they did not hold it, or null where none is
 * shown: one is shown when the session comes to wait or to be finished
 * (`tellsOf`), so a turn that ends beside an agent the session started is
 * told once that agent has ended too. A session that waited already is told
 * of again where the wait it shows began later, as the wait for what an
 * agent of it asks beside a turn the person interrupted does, and not where
 * it shows an earlier wait again. The end of the pane's process alone
 * finishes nothing: it cuts such an agent, and raises none. None is shown
 * where `inFront` holds: the pane is on the stage of a focused window,
 * so the person is looking at it, whether or not it has the keyboard. None
 * is shown for a session of a work item whose notifications are muted, nor
 * for one of an `archived` work item, which `workItems` does not hold.
 */
export function notificationFor(
  previous: Pick<SessionInfo, "alive" | "state" | "stateSince" | "agentWorks"> | undefined,
  session: SessionInfo,
  inFront: boolean,
  workItems: readonly WorkItem[],
  paneKinds: readonly PaneKindInfo[],
  archived: readonly WorkItem[] = [],
): { title: string; body: string } | null {
  const tells = tellsOf(session);
  if (tells === null || inFront) return null;
  const asksAnew = tells === "waiting" && (session.stateSince ?? 0) > (previous?.stateSince ?? 0);
  if (previous && ((tellsOf(previous) === tells && !asksAnew) || (!session.alive && previous.state === session.state))) return null;
  const workItem = workItems.find((item) => item.id === session.workItemId);
  if (workItem?.muted || archived.some((item) => item.id === session.workItemId)) return null;
  return {
    title: workItem ? workItem.title : tabLabel(session, [session], paneKinds),
    body: stateHeading(tells),
  };
}
