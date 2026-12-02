// A work item's line, apart from the page that draws it: its state and how
// long it has lasted, its words, its marks, its badge and its counts, in the
// inbox, the sidebar and the summary.
import { openInBatch, requestBatch } from "../../shared/batch";
import type { Look } from "../../shared/protocol";
import type { TakenWork } from "../../shared/protocol-chain";
import type { PullRequest } from "../../shared/protocol-github";
import type { AgentState, AskedQuestion, PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { CLEARED_LINE, INSPECTION_LAPSED, reviewedLine } from "./inspection-words";
import { STAGES } from "./stages";
import { ageOf } from "./words";
import { chainOf, mergedWorkItem, parkedWith, pullRequestOf, questionsOf, runningStage } from "./work-item";

/** The words a work item's line carries of its setup, in its second row: "Setting up" while it runs, "Setup failed" where it failed, and nothing where it succeeded or the repository named none. */
export function setupMark(workItem: WorkItem): string {
  const state = workItem.setup?.state;
  return state === "running" ? "Setting up" : state === "failed" ? "Setup failed" : "";
}

/** The work item's panes whose process runs, the most recent first. */
function livePanes(workItem: WorkItem, sessions: readonly SessionInfo[]): SessionInfo[] {
  return sessions.filter((session) => session.workItemId === workItem.id && session.alive).sort((a, b) => b.id - a.id);
}

/** The pane a work item's line reads its state from where the work item is not parked: its most recent live pane of a kind that reports state, or nothing where it has none. */
export function lineSession(workItem: WorkItem, sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): SessionInfo | undefined {
  return livePanes(workItem, sessions).find((session) => paneKinds.some((offered) => offered.kind === session.kind && offered.reportsState));
}

/** What the place of a work item's branch says, and a line's last fact, where the work item has no branch yet. */
const NO_BRANCH = "No branch yet";

/** What the place of a work item's branch shows, in a line's preview and a view's head: the branch's name, or `NO_BRANCH` where it has none, which `none` says is drawn in the sans and not as a name. */
export function branchPlace(branch: string | null): { text: string; none: boolean } {
  return branch === null ? { text: NO_BRANCH, none: true } : { text: branch, none: false };
}

export interface InboxLine {
  title: string;
  /** The work item's branch, or null where it has none yet. */
  branch: string | null;
  /** `waiting` for a work item parked with questions for the person, for one whose chain stopped, and for one whose request is ready with questions of its batch open, whatever its panes say. `working` for one whose chain is running, where no pane of it waits for the person. Otherwise, where its pane neither works nor waits, the state its pull request or its inspection gives (`branchLine`), and otherwise what the work item's agent is doing, or null where no live pane of it says. */
  state: AgentState | null;
  /** How many commits the branch gained, or empty where it gained none or none were read. */
  commits: string;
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

/**
 * The state and the words a pull request gives a line: a merged one and a
 * closed one finish, as "Merged" and "Closed"; an open one works while its
 * checks run, "Checks running", waits where one failed, "Check failed:"
 * with the first failed check's name, and finishes where they passed,
 * "Checks passed", or where it has none, "Pull request open".
 */
export function pullRequestSays(pullRequest: PullRequest): { state: AgentState; text: string } {
  if (pullRequest.state !== "open") return { state: "finished", text: pullRequest.state === "merged" ? "Merged" : "Closed" };
  if (pullRequest.checks === "pending") return { state: "working", text: "Checks running" };
  if (pullRequest.checks === "failed") return { state: "waiting", text: `Check failed: ${pullRequest.list.find((check) => check.state === "failed")?.name ?? ""}` };
  return { state: "finished", text: pullRequest.checks === "passed" ? "Checks passed" : "Pull request open" };
}

/**
 * Whether something says more on a work item's line than its inspection and its
 * pull request, `pane` being the state of the pane the line reads: the work
 * item is parked with questions, its chain runs or stopped, or its pane
 * works or waits. A finished pane and a chain that rests say no more.
 */
function saysMoreThanTheBranch(workItem: WorkItem, pane: AgentState | null): boolean {
  const chain = chainOf(workItem)?.state;
  return parkedWith(workItem) !== null || chain === "running" || chain === "stopped" || pane === "working" || pane === "waiting";
}

/**
 * What a work item's pull request gives its line where nothing says more,
 * `pane` being the state of the pane the line reads: the state and the words
 * of `pullRequestSays`. Null where the work item has no pull request, where
 * something says more (`saysMoreThanTheBranch`), and where the inspection the
 * branch's head holds lapsed and the pull request did not merge: the
 * lapsed inspection then gives the line (`inspectionLine`), and the check that fails is
 * most often the inspection check on the commit that lapsed it.
 */
export function pullRequestLine(workItem: WorkItem, pane: AgentState | null): { state: AgentState; text: string } | null {
  const pullRequest = pullRequestOf(workItem);
  if (pullRequest === null || saysMoreThanTheBranch(workItem, pane)) return null;
  if (pullRequest.state !== "merged" && workItem.inspection?.state === "lapsed") return null;
  return pullRequestSays(pullRequest);
}

/**
 * What the inspection the branch's head holds gives a work item's line where
 * nothing says more (`saysMoreThanTheBranch`): a lapsed inspection waits, "Inspection
 * lapsed", since the work item needs a new inspection, and an inspection that holds
 * finishes, "Cleared". A head whose route takes no inspection and whose rounds
 * hold (`WorkItem.reviewed`) says `reviewedLine`'s words, and gives the line no state
 * of its own: it keeps the one the line takes with no inspection, until the
 * inbox's states say more (#56). Null for no inspection, an inspection the daemon has not read, and
 * a daemon of an earlier build, which sends none. It is read after the
 * pull request (`branchLine`).
 */
function inspectionLine(workItem: WorkItem, pane: AgentState | null): { state: AgentState | null; text: string } | null {
  const inspection = workItem.inspection;
  if (saysMoreThanTheBranch(workItem, pane)) return null;
  if (!inspection) return workItem.reviewed ? { state: null, text: reviewedLine(workItem) } : null;
  return inspection.state === "lapsed" ? { state: "waiting", text: INSPECTION_LAPSED } : { state: "finished", text: CLEARED_LINE };
}

/**
 * What the branch's head gives a work item's line where nothing says more,
 * and which of the two gives it: its pull request's state and words
 * (`pullRequestLine`), and otherwise its inspection's (`inspectionLine`). So a merged
 * pull request says more than a lapsed inspection, a lapsed inspection more than an
 * open or closed pull request, and any pull request more than an inspection that
 * holds.
 */
function branchLine(workItem: WorkItem, pane: AgentState | null): { says: "pull-request" | "inspection"; state: AgentState | null; text: string } | null {
  const pulled = pullRequestLine(workItem, pane);
  if (pulled) return { says: "pull-request", ...pulled };
  const cleared = inspectionLine(workItem, pane);
  return cleared && { says: "inspection", ...cleared };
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
 * work items the window holds: where the work item is one of its request's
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
 * One line of the inbox: the work item, its state, and its new commits. A
 * work item parked with questions for the person waits, whatever its panes
 * say, and so does one whose chain stopped, one whose request is ready
 * with questions of its batch open (`waits`, `batchWait`), and one whose
 * branch took another work item's unmerged commit while its pull request
 * has not merged (`tookUnmerged`), so each stands with the work items that
 * wait for the person. A work item whose request is not ready takes its
 * state from what else the line reads. Otherwise the state is that of its most
 * recent live pane of a kind that reports state. An exited pane keeps its last
 * state and is passed over, because nothing will change that state again.
 * A work item whose chain is running is at work whatever that pane says,
 * but where the pane waits for the person: the pane of the session that
 * built the branch stays finished while the rounds run. Where none of
 * these says more and the pane neither works nor waits, the line takes the
 * state its pull request or its inspection gives (`branchLine`): a lapsed inspection
 * waits, as the work item needs a new inspection.
 */
export function inboxLine(workItem: WorkItem, sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], waits: BatchWait | null = null): InboxLine {
  const reporting = lineSession(workItem, sessions, paneKinds);
  const count = workItem.newCommits ?? 0;
  const chain = chainOf(workItem)?.state;
  const pane = reporting ? reporting.state : null;
  return {
    title: workItem.title,
    branch: workItem.branch,
    state: parkedWith(workItem) || chain === "stopped" || waits?.ready || tookUnmerged(workItem) ? "waiting" : chain === "running" && pane !== "waiting" ? "working" : (branchLine(workItem, pane)?.state ?? pane),
    commits: count > 0 ? `${count} new ${count === 1 ? "commit" : "commits"}` : "",
  };
}

/**
 * Since when a line's state has lasted, which its age is counted from: for
 * a work item parked with questions, one whose chain stopped and one whose
 * request is ready with questions of its own batch open (`waits`), the
 * earliest of the times the daemon first read one of those open questions
 * at and the time the chain stopped at, all of them the daemon's clock. A
 * work item whose ready request waits on other work items' questions alone
 * has none, since nothing of its own was read at a time.
 * Otherwise, where the work item's chain runs a stage and the pane the line
 * reads, `session`, does not wait for the person, the time that stage
 * started at. Otherwise the time of that pane's state. Null
 * where none gives one, for a work item whose chain is between two stages
 * and alone says that it works, for one whose branch took another work
 * item's unmerged commit (`tookUnmerged`), since the daemon keeps no time of
 * that reading, and for one whose pull request or inspection
 * gives the line its state (`branchLine`): its pane's time is that of
 * another state, the daemon reads no time at which the checks began to
 * run, failed or passed, and it stores no state of the inspection, so nothing it
 * sends says when the inspection cleared or lapsed.
 */
export function lineSince(workItem: WorkItem, session: SessionInfo | undefined, waits: BatchWait | null = null): number | null {
  const parked = [...(parkedWith(workItem) ?? []), ...(waits?.ready ? openInBatch(questionsOf(workItem)) : [])];
  const chain = chainOf(workItem);
  if (parked.length === 0 && chain?.state !== "stopped") {
    if (waits?.ready) return null;
    if (tookUnmerged(workItem) || branchLine(workItem, session?.state ?? null)?.state) return null;
    if (chain?.state === "running" && session?.state !== "waiting") {
      const stage = runningStage(workItem);
      if (stage) return stage.startedAt;
      if (session?.state !== "working") return null;
    }
    return session?.stateSince ?? null;
  }
  const stopped = chain?.state === "stopped" ? chain.since : null;
  const times = [...parked.flatMap(({ since }) => (since === null ? [] : [since])), ...(stopped === null ? [] : [stopped])];
  return times.length > 0 ? Math.min(...times) : null;
}

/** A work item as the lists and the sidebar show it: with its line, the pane whose state the line reads where the work item is not parked, and what its request gives the line where it gives anything. */
export interface Entry {
  workItem: WorkItem;
  line: InboxLine;
  session: SessionInfo | undefined;
  waits?: BatchWait;
}

/** Every work item with its line and that line's pane, in the order the daemon lists them, each request read from the work items given (`batchWait`). */
export function workItemEntries(workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): Entry[] {
  return workItems.map((workItem) => {
    const waits = batchWait(workItem, workItems);
    return { workItem, line: inboxLine(workItem, sessions, paneKinds, waits), session: lineSession(workItem, sessions, paneKinds), ...(waits === null ? {} : { waits }) };
  });
}

/** The agent states in the order a person must act on them, which is the order of the inbox's sentence and of its groups. */
export const STATES_BY_URGENCY: readonly AgentState[] = ["waiting", "working", "finished"];

/** The waiting state's own words, "Needs you", as they follow a count: one work item needs the person, and two need the person. */
export function needsYou(count: number): string {
  return count === 1 ? "needs you" : "need you";
}

/** Each agent state as the inbox's sentence says it, after its count: the state's own words, which agree with the count where the state's words are a verb. */
const STATE_IN_SENTENCE: Record<AgentState, (count: number) => string> = { waiting: needsYou, working: () => "working", finished: () => "finished" };

/**
 * The inbox's sentence: how many work items are in each agent state, as in
 * "1 needs you, 2 working". A state no line is in is left out, and the
 * sentence is empty where no line has a state.
 */
export function inboxSummary(lines: readonly InboxLine[]): string {
  return STATES_BY_URGENCY.map((state) => ({ state, count: lines.filter((line) => line.state === state).length }))
    .filter(({ count }) => count > 0)
    .map(({ state, count }) => `${count} ${STATE_IN_SENTENCE[state](count)}`)
    .join(", ");
}

/** A line's state in words: the heading of its group in the inbox, which the preview and a view say as well, with the state's age. */
export function stateHeading(state: AgentState | null): string {
  if (state === null) return "Asleep";
  return { waiting: "Needs you", working: "Working", finished: "Finished" }[state];
}

export interface InboxGroup<Entry> {
  /** The state of every line of the group, or null for the lines with no state. */
  state: AgentState | null;
  heading: string;
  entries: Entry[];
}

/**
 * The inbox's lines in their groups: the states in the order a person must
 * act on them, then the lines with no state. A group no line is in is left
 * out, and inside a group the lines keep the order they were given in.
 */
export function inboxGroups<Entry extends { line: InboxLine }>(entries: readonly Entry[]): InboxGroup<Entry>[] {
  return [...STATES_BY_URGENCY, null]
    .map((state) => ({ state, heading: stateHeading(state), entries: entries.filter((entry) => entry.line.state === state) }))
    .filter((group) => group.entries.length > 0);
}

/** The marks a work item's line carries after its title, each with the words a pointer and a screen reader are told: one where it is pinned, and one where its notifications are muted. */
export function lineMarks(workItem: WorkItem): { mark: "pinned" | "muted"; words: string }[] {
  return [...(workItem.pinned ? [{ mark: "pinned" as const, words: "Pinned" }] : []), ...(workItem.muted ? [{ mark: "muted" as const, words: "Notifications muted" }] : [])];
}

/** What a line, and a chain's foot, say while a session or a heavy command of the work item waits for the machine, with how many go before it. */
export function machineWaits(ahead: number): string {
  return ahead > 0 ? `Waiting for the machine (${ahead} ahead)` : "Waiting for the machine";
}

/** A state in its heading's words and how long it has lasted, as in "Needs you, 12 min": the state alone where it has no time. */
export function stateWithAge(state: AgentState | null, since: number | null | undefined, now: number): string {
  const age = ageOf(since, now);
  return age ? `${stateHeading(state)}, ${age}` : stateHeading(state);
}

/** What an agent that waits for the person to allow a call of a tool asks, in the window's words: "Asks to use Bash". */
function asksToUse(tool: string): string {
  return `Asks to use ${tool}`;
}

/** What a pane's state carried, as a person reads it: its text, or for a pane that waits with a tool's name and no text, which tool it asks for. */
function saidBy(session: SessionInfo | undefined): string | null {
  if (!session || session.state === null) return null;
  if (session.stateText) return session.stateText;
  return session.state === "waiting" && session.stateTool ? asksToUse(session.stateTool) : null;
}

/** The questions a pane's agent asks the person, as the event that began its state carried them: none where that event asked none, and against a daemon of a build before them, which sends no such field. */
function askedBy(session: SessionInfo | undefined): AskedQuestion[] {
  return session?.stateQuestions ?? [];
}

/** How many more questions there are than the one a line says, as in " (and 2 more questions)", or nothing where there are none. */
function moreQuestions(more: number): string {
  return more > 0 ? ` (and ${more} more ${more === 1 ? "question" : "questions"})` : "";
}

/**
 * What the agent of a work item's line says, under its head: the label of
 * the pane's kind and "asks" while the agent waits, "said" otherwise.
 * `waiting` says that the agent waits for the person, which the card of its
 * words shows by its edge. `questions` are the questions the agent asks the
 * person in its pane, each with its choices, which the card lists in place
 * of the text, and none where it asks none. Nothing where the state carried
 * neither a text nor, for a pane that waits, a tool's name.
 */
export function stateSays(session: SessionInfo | undefined, paneKinds: readonly PaneKindInfo[]): { head: string; text: string; waiting: boolean; questions: AskedQuestion[] } | null {
  const text = saidBy(session);
  if (!session || text === null) return null;
  const kind = paneKinds.find((offered) => offered.kind === session.kind);
  const waiting = session.state === "waiting";
  return { head: `${kind ? kind.label : session.kind} ${waiting ? "asks" : "said"}`, text, waiting, questions: askedBy(session) };
}

/** What the card says under a question an agent asks that takes more than one choice, and nothing under one that takes one. */
export function choiceNote(question: AskedQuestion): string {
  return question.multiple ? "More than one may be chosen." : "";
}

/**
 * The text of a line's second row, and which kind of text it is: for a work
 * item parked with questions the first question, followed by how many more
 * it waits on, as in " (and 2 more questions)"; otherwise, where its
 * request is ready (`waits`, `batchWait`), "Waiting for answers" with how
 * many questions of its own batch stand open, as in "Waiting for answers (3
 * questions)", or "Waiting for its request's answers" where none of its own
 * does; otherwise, where the work
 * item's chain stopped, the chain's sentence, which says the stage and why, as the
 * daemon wrote it; otherwise, where the work item's branch took another
 * work item's unmerged commit (`tookUnmerged`), the sentence the daemon sends
 * of it (`TakenWork.says`), which names the commit that took it and says
 * how to take that work; otherwise, where `ahead` says a headless session or a
 * heavy command of the work item waits for the machine (`machineAhead`),
 * "Waiting for the machine" and how many go before it, as in "Waiting for
 * the machine (2 ahead)";
 * otherwise, where the chain runs a stage and the line's
 * pane does not wait for the person, the stage in short, who runs it and
 * what it is, as in "Proofer, round 2" and "Inspector, verdict", and "Broad
 * gate" for the broad gate, which no role runs; otherwise, where its
 * request is not ready, "Its request is still being framed"; otherwise, where the agent
 * asks the person a question in its pane, the first question and the
 * labels of its choices, followed by how many more questions it asks, as
 * in "Which
 * library formats the dates? date-fns · dayjs (and 1 more question)";
 * otherwise, where the work item's pull request or its inspection gives the line
 * its state, their words (`branchLine`), as in "Checks running", "Check
 * failed: build", "Inspection lapsed" and "Cleared"; otherwise what the agent's
 * state carried, otherwise the newest commit's
 * subject, otherwise the branch. While a search is typed it is the branch,
 * where the letters that match are marked.
 */
export function lineText(workItem: WorkItem, session: SessionInfo | undefined, searching: boolean, ahead: number | null = null, waits: BatchWait | null = null): { says: "question" | "batch" | "chain" | "took" | "machine" | "stage" | "state" | "pull-request" | "inspection" | "commit" | "branch"; text: string } {
  const open = searching ? null : parkedWith(workItem);
  if (open) return { says: "question", text: `${open[0]?.asks ?? ""}${moreQuestions(open.length - 1)}` };
  if (!searching && waits?.ready) return { says: "batch", text: waits.open > 0 ? `Waiting for answers (${String(waits.open)} ${waits.open === 1 ? "question" : "questions"})` : "Waiting for its request's answers" };
  const chain = searching ? null : chainOf(workItem);
  if (chain?.state === "stopped") return { says: "chain", text: chain.says };
  const took = searching ? null : tookUnmerged(workItem);
  if (took) return { says: "took", text: took.says };
  if (!searching && ahead !== null) return { says: "machine", text: machineWaits(ahead) };
  const stage = searching || session?.state === "waiting" ? null : runningStage(workItem);
  if (stage) return { says: "stage", text: STAGES[stage.kind].short(stage.round) };
  if (!searching && waits?.ready === false) return { says: "batch", text: "Its request is still being framed" };
  const asked = searching ? [] : askedBy(session);
  const first = asked[0];
  if (first) return { says: "state", text: `${first.asks}${first.options.length > 0 ? ` ${first.options.map(({ label }) => label).join(" · ")}` : ""}${moreQuestions(asked.length - 1)}` };
  const branched = searching ? null : branchLine(workItem, session?.state ?? null);
  if (branched) return { says: branched.says, text: branched.text };
  const said = searching ? null : saidBy(session);
  if (said !== null) return { says: "state", text: said };
  const newest = searching ? undefined : workItem.commits?.[0];
  return newest ? { says: "commit", text: newest.subject } : { says: "branch", text: workItem.branch ?? NO_BRANCH };
}

/**
 * How many commits a work item's branch gained since the person last looked:
 * its count now less its count in the look, and all of them for a work item
 * the look does not hold. None where no look is recorded, and where the
 * daemon gave no count on either side.
 */
export function gainedSince(workItem: WorkItem, look: Look | null): number {
  if (!look || workItem.newCommits === null) return 0;
  const before = look.workItems.find((item) => item.id === workItem.id);
  if (!before) return workItem.newCommits;
  return before.newCommits === null ? 0 : Math.max(0, workItem.newCommits - before.newCommits);
}

/** A line's badge: the commits its branch gained since the look, as in "3 new", or nothing where it gained none. */
export function lineBadge(workItem: WorkItem, look: Look | null): string {
  const gained = gainedSince(workItem, look);
  return gained > 0 ? `${gained} new` : "";
}
