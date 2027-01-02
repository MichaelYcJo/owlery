// The rule of a work item's line state: the one state its line shows, the
// row of the rule that gave it, and since when it has lasted. The daemon
// runs it where it makes the lists of each `ready` and `inbox`, and a client
// runs it on a work item that carries no `state`. It reads the panes' events,
// the chain, the records and git, as the lists carry them, and never what a
// terminal prints. Like every module of this folder, it draws nothing.
import { openInBatch, requestBatch } from "./batch";
import { paneAtWork } from "./pane-at-work";
import type { Chain, TakenWork } from "./protocol-chain";
import type { Question } from "./protocol-decisions";
import type { CommentEvent, PullRequest } from "./protocol-github";
import type { PaneKindInfo, SessionInfo } from "./protocol-sessions";
import type { LineIs, LineState, LineWhy, WorkItem } from "./protocol-work-item";
import { chainOf, endingMerge, mergedWorkItem, parkedWith, pullRequestOf, questionsOf, runningStage } from "./work-item-reads";

/** The work item's panes whose process runs, the most recent first. */
function livePanes(workItem: WorkItem, sessions: readonly SessionInfo[]): SessionInfo[] {
  return sessions.filter((session) => session.workItemId === workItem.id && session.alive).sort((a, b) => b.id - a.id);
}

/** The pane a work item's line reads its state from where the work item is not parked: its most recent live pane of a kind that reports state, or nothing where it has none. An exited pane keeps its last state and is passed over, because nothing will change that state again. */
export function lineSession(workItem: WorkItem, sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): SessionInfo | undefined {
  return livePanes(workItem, sessions).find((session) => paneKinds.some((offered) => offered.kind === session.kind && offered.reportsState));
}

/**
 * The other work item's commit a work item's branch took before its base
 * held it, as the daemon read it at the branch's head (`WorkItem.took`),
 * while the work item's pull request has not merged. Null where the reading
 * names none, where the daemon holds no reading, for a daemon of an earlier
 * build, which sends none, and once the pull request merged, whose state the
 * line then takes. The line waits for it, and the preview and the view say
 * its sentence whole (`shared.ts#detail`).
 */
export function tookUnmerged(workItem: WorkItem): TakenWork | null {
  return workItem.took && !mergedWorkItem(workItem) ? workItem.took : null;
}

/** What a work item's request gives its line and its view (`batchWait`). */
export interface BatchWait {
  /** Whether the request is ready: each of its work items holds its batch, and a question of it stands open (`batch.ts#requestBatch`). While it is not, a work item of it is still being framed. */
  ready: boolean;
  /** How many questions of the work item's own batch stand open. */
  open: number;
}

/**
 * What a work item's request gives its line, read from `workItems`, the
 * work items beside it: where the work item is one of its request's
 * (`batch.ts#requestBatch`), the request ready and how many questions of
 * its own batch stand open, or the request not ready, while another of its
 * work items, or this one, holds no batch yet. Null for a work item of no
 * request, one that is archived, and one whose request is not ready and
 * holds no work item being framed, since every question of it is answered.
 * A work item whose chain stopped before its batch names a request of its
 * own from that stop on (`daemon-chain-start.ts#ChainStartSubject.chainSet`), or from the next daemon's start
 * where its daemon ended during the stage, so it is read in that request,
 * which is not ready while it holds no batch.
 */
export function batchWait(workItem: WorkItem, workItems: readonly WorkItem[]): BatchWait | null {
  const request = workItem.request ?? null;
  if (request === null) return null;
  const batch = requestBatch(workItems, request);
  if (!batch.workItems.some((member) => member.id === workItem.id)) return null;
  if (batch.ready) return { ready: true, open: openInBatch(questionsOf(workItem)).length };
  return batch.framing.length > 0 ? { ready: false, open: 0 } : null;
}

/**
 * Since when a work item has waited for the person on what it was asked or
 * where its chain stopped: the earliest of the times the daemon first read
 * each question it is parked with (`parked`), each open question of its
 * own batch where its request is ready (`waits`), and the time its chain
 * stopped at, all of them the daemon's clock. `chain` is the chain the line
 * reads, none where a merge ended its stop (`endingMerge`). Null where none of
 * them gives a time.
 */
function waitedSince(workItem: WorkItem, chain: Chain | null | undefined, parked: readonly Question[] | null, waits: BatchWait | null): number | null {
  const asked = [...(parked ?? []), ...(waits?.ready ? openInBatch(questionsOf(workItem)) : [])];
  const times = [...asked.flatMap(({ since }) => (since === null ? [] : [since])), ...(chain?.state === "stopped" ? [chain.since] : [])];
  return times.length > 0 ? Math.min(...times) : null;
}

/**
 * The state and the row a pull request gives a line where its rows of the
 * rule hold (`lineState`, rows 18 to 21 and 24): an open one works while
 * its checks run, `checks`, and waits where one failed, `check`; a merged
 * one and a closed one finish, `merged` and `closed`; and an open one whose
 * checks passed, or that has none, finishes, `pull-request`. The window's
 * words for each stand in `pull-request-words.ts#pullRequestSays`, and those of a
 * check `inspection` that failed at an open pull request's cleared head in
 * `inspection-apart.ts#APART_LINE`. A pull request's notification
 * compares what two readings give.
 */
export function pullRequestRow(pullRequest: PullRequest): { is: LineIs; why: LineWhy } {
  if (pullRequest.state === "merged") return { is: "finished", why: "merged" };
  if (pullRequest.state === "closed") return { is: "finished", why: "closed" };
  if (pullRequest.checks === "pending") return { is: "working", why: "checks" };
  if (pullRequest.checks === "failed") return { is: "waiting", why: "check" };
  return { is: "finished", why: "pull-request" };
}

/**
 * The comment events of a pull request that hold its work item's line
 * (`lineState`, row 16): each person's event, not a bot's, that the person
 * has neither handed to the crafter nor set aside, that is no approval, and
 * whose thread GitHub does not read as resolved, in the order the pull
 * request holds them, oldest first (`protocol-github.ts#CommentEvent`). None
 * for a pull request that is not open, and none for one a daemon of an
 * earlier build sent, which holds no events.
 */
export function commentsHolding(pullRequest: PullRequest): CommentEvent[] {
  if (pullRequest.state !== "open") return [];
  return (pullRequest.comments ?? []).filter((event) => !event.bot && event.taken === null && event.review !== "approved" && event.place?.resolved !== true);
}

/**
 * The state of a work item's line, read from the work item, `workItems`
 * beside it, which its request is read from (`batchWait`), the panes'
 * sessions and the kinds of pane. The first row that holds gives it, in
 * this order, a wait for the person first from any source, then work from
 * any source, then what the branch gives, then a pane that finished:
 *
 *  1. `waiting`, `question`: the record holds a question that parks the work item and has no answer (`parkedWith`);
 *  2. `waiting`, `batch`: its request is ready and a question of its own batch stands open;
 *  3. `waiting`, `request`: its request is ready and only other work items' questions stand open, unless a merge ended that wait;
 *  4. `waiting`, `stopped`: its chain stopped, unless a merge ended that stop;
 *  5. `waiting`, `took`: its branch took another work item's unmerged commit and its pull request has not merged (`tookUnmerged`);
 *  6. `waiting`, `pane`: its newest live pane of a kind that reports state waits (`lineSession`);
 *  7. `waiting`, `prerequisites`: its chain rests on the work its build is built after (`Chain.waits` `prerequisites`), and nothing on this machine ends the wait for an issue of it (`WaitedIssue.person`), unless a merge ended the wait;
 *  8. `working`, `stage`: its chain runs and its newest stage works, a stage whose session waits for the machine among them (`runningStage`);
 *  9. `working`, `between`: its chain runs and no stage works;
 * 10. `working`, `usage`: its chain rests on its account's usage limit (`Chain.waits` `usage`), which starts it again by itself, so nothing waits for the person, unless a merge ended the wait;
 * 11. `working`, `prerequisites`: its chain rests on the work its build is built after, and row 7 does not hold, a chain that holds no list of the issues among them, unless a merge ended the wait;
 * 12. `working`, `pane-stage`: a pane's session runs a stage of its chain through the chain command (`WorkItem.paneStage`);
 * 13. `working`, `framing`: its request is not ready, since a work item of it holds no batch yet, unless a merge ended that wait;
 * 14. `working`, `pane`: that pane is at work: its session works, or an agent the session started has not ended (`pane-at-work.ts#paneAtWork`);
 * 15. `lapsed`, `lapsed`: the inspection its head holds lapsed and its pull request has not merged;
 * 16. `waiting`, `wrote`: its pull request is open and holds a person's writing that asks something and that the person has neither handed to the crafter nor set aside (`commentsHolding`);
 * 17. `waiting`, on the merge the person delegated, its pull request being open: `changes` where the daemon's last read of it held that merge for a review that requests changes (`PullRequest.changesHold`), and otherwise `merge` where that read left it to the person (`PullRequest.personHold`);
 * 18. `working`, `checks`: its pull request is open and its checks run;
 * 19. `waiting`, `check`: its pull request is open and a check failed;
 * 20. `finished`, `merged`: its pull request merged;
 * 21. `finished`, `closed`: its pull request closed;
 * 22. `cleared`, `release`: the inspection its head holds is cleared, its pull request is open, and the daemon's last read of it that succeeded held the merge the person delegated for a release that closes (`PullRequest.releaseHold`);
 * 23. `cleared`, `cleared`: the inspection its head holds is cleared;
 * 24. `finished`, `pull-request`: its pull request is open and its checks passed, or it has none;
 * 25. `finished`, `reviewed`: its route takes no inspection and its head owes the step `reviewed` (`WorkItem.reviewed`);
 * 26. `finished`, `pane`: that pane's session finished its turn, and row 14 does not hold;
 * 27. null, null: none of these, a line asleep.
 *
 * A merge ended what the chain and the request waited for once the work
 * item's pull request merged and its chain does not run (`endingMerge`). Rows
 * 3, 4, 7, 10, 11 and 13 then give nothing, and a question of its own (rows 1
 * and 2), a pane (rows 6, 12 and 14) or the merge (row 20) gives the line.
 *
 * `since` is, for rows 1, 2 and 4, the earliest of the times the daemon
 * first read each open question of row 1 or 2 and the time a stopped chain
 * stopped where row 4 could still hold (`waitedSince`); for row 8 the stage's start; for rows 7, 10 and
 * 11 the time the chain took its rest (`Chain.since`); for row 16 the
 * earliest of the times the daemon first read each event that holds the line
 * (`CommentEvent.since`); for rows 6, 9, 12, 13, 14, 25 and 26 the time of
 * the state of the pane the line reads, where one stands, but for a pane that
 * row 14 finds at work by an agent alone, whose state's time is another
 * thing's; and null otherwise, since the daemon keeps no time of the other
 * rows' readings.
 */
export function lineState(workItem: WorkItem, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): LineState {
  const pane = lineSession(workItem, sessions, paneKinds);
  const paneSince = pane?.stateSince ?? null;
  const at = (is: LineIs | null, why: LineWhy | null, since: number | null): LineState => ({ is, why, since });
  const parked = parkedWith(workItem);
  const ended = endingMerge(workItem) !== null;
  const chain = ended ? null : chainOf(workItem);
  const request = batchWait(workItem, workItems);
  // A question of its own batch that the person can answer now is all a merge leaves of the request's wait.
  const waits = ended && request?.open === 0 ? null : request;
  if (parked) return at("waiting", "question", waitedSince(workItem, chain, parked, waits));
  if (waits?.ready) return waits.open > 0 ? at("waiting", "batch", waitedSince(workItem, chain, parked, waits)) : at("waiting", "request", null);
  if (chain?.state === "stopped") return at("waiting", "stopped", waitedSince(workItem, chain, parked, waits));
  if (tookUnmerged(workItem)) return at("waiting", "took", null);
  if (pane?.state === "waiting") return at("waiting", "pane", paneSince);
  const onWork = chain?.state === "rested" && chain.waits === "prerequisites" ? chain : null;
  if (onWork?.waitsFor?.some(({ person }) => person === true)) return at("waiting", "prerequisites", onWork.since);
  if (chain?.state === "running") {
    const stage = runningStage(workItem);
    return stage ? at("working", "stage", stage.startedAt) : at("working", "between", paneSince);
  }
  if (chain?.state === "rested" && chain.waits === "usage") return at("working", "usage", chain.since);
  if (onWork) return at("working", "prerequisites", onWork.since);
  if (workItem.paneStage) return at("working", "pane-stage", paneSince);
  if (waits) return at("working", "framing", paneSince);
  if (pane && paneAtWork(pane)) return at("working", "pane", pane.state === "working" ? paneSince : null);
  const pullRequest = pullRequestOf(workItem);
  const inspection = workItem.inspection ?? null;
  if (inspection?.state === "lapsed" && pullRequest?.state !== "merged") return at("lapsed", "lapsed", null);
  const holding = pullRequest ? commentsHolding(pullRequest) : [];
  if (holding.length > 0) return at("waiting", "wrote", Math.min(...holding.map(({ since }) => since)));
  if (pullRequest?.state === "open" && (pullRequest.changesHold?.length ?? 0) > 0) return at("waiting", "changes", null);
  if (pullRequest?.state === "open" && pullRequest.personHold !== undefined) return at("waiting", "merge", null);
  const pulled = pullRequest && pullRequestRow(pullRequest);
  if (pulled && pulled.why !== "pull-request") return at(pulled.is, pulled.why, null);
  // A pull request that is not open gave its row above, so the one that holds a release here is open.
  if (inspection?.state === "cleared") return at("cleared", pullRequest?.releaseHold === undefined ? "cleared" : "release", null);
  if (pulled) return at(pulled.is, pulled.why, null);
  if (workItem.reviewed) return at("finished", "reviewed", paneSince);
  if (pane?.state === "finished") return at("finished", "pane", paneSince);
  return at(null, null, null);
}

/** The state a client reads for a work item's line: the one the daemon sent (`WorkItem.state`), and the rule's, read beside `workItems`, for a work item that carries none, from a daemon of an earlier build or a look an earlier build wrote. */
export function lineStateOf(workItem: WorkItem, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): LineState {
  return workItem.state ?? lineState(workItem, workItems, sessions, paneKinds);
}

/**
 * The work items given, each with the state of its line (`lineState`), read
 * beside the others given, in the order given. A build that waits for an
 * issue of a work item here (`WaitedIssue.workItems`) carries `person` on
 * that issue where none of its work items goes on, read from the same rule
 * that gives their own lines, so the two say one thing in every list. A work
 * item goes on where its line works, or waits for the person by itself; where
 * its chain rests on a hold that starts it again (`Chain.waits`); where its
 * pull request merged, since the hold's next turn judges that merge and starts
 * the build or marks the issue itself; and where its line is cleared, its pull
 * request is open, `merges`, the ids of the work items whose merge the person
 * and the routing gave Owlery, holds it, and nothing only the person ends
 * keeps Owlery from that merge (`PullRequest.heldForPerson`). A hold that
 * carries that mark leaves the build with the person whether or not the work
 * item's own line waits on it too, as at a draft, so its line is read here as
 * it stands without the hold (`PullRequest.personHold`). One whose line
 * is asleep or lapsed, finished with no merge, or cleared with a merge Owlery
 * does not make by itself, moves only by the person.
 */
export function withLineStates(workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], merges: ReadonlySet<number> = new Set()): WorkItem[] {
  const lined = workItems.map((workItem) => ({ ...workItem, state: lineState(workItem, workItems, sessions, paneKinds) }));
  const goesOn = (id: number): boolean =>
    lined.some((workItem) => {
      if (workItem.id !== id) return false;
      const pullRequest = pullRequestOf(workItem);
      const apart = pullRequest?.heldForPerson === true && pullRequest.personHold !== undefined ? { ...workItem, pullRequest: { ...pullRequest, personHold: undefined } } : null;
      const { is } = apart === null ? workItem.state : lineState(apart, workItems, sessions, paneKinds);
      return is === "working" || is === "waiting" || chainOf(workItem)?.waits !== undefined || pullRequest?.state === "merged" || (is === "cleared" && merges.has(id) && pullRequest?.state === "open" && pullRequest.heldForPerson !== true);
    });
  return lined.map((workItem) => {
    const chain = chainOf(workItem);
    if (!chain?.waitsFor?.some(({ workItems: its }) => its !== undefined)) return workItem;
    const waitsFor = chain.waitsFor.map((waited) => (waited.workItems === undefined || waited.workItems.some(goesOn) ? waited : { ...waited, person: true as const }));
    const marked = { ...workItem, chain: { ...chain, waitsFor } };
    return { ...marked, state: lineState(marked, workItems, sessions, paneKinds) };
  });
}
