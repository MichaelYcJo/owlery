// What the window says and sends, apart from the page that shows it, so the
// cases can read it without a browser. The kinds of pane, with their labels,
// are the daemon's list from `ready`: nothing here names one.
import { KEEP_AWAKE_CHOICES } from "../shared/keep-awake";
import type { DaemonEnd, InstalledApp } from "../shared/ipc";
import { agentsSays, CAP_NAMES, capRefusal, heavyRanSays, heavySays, PANES_WITHOUT_CAP, panesSays, planWarning, readingSays, SCROLLBACK_WITHOUT_DAEMON, scrollbackSays, worktreesSays } from "../shared/machine";
import { type Account, type AccountLimit, type AccountRefresh, accountFor, type AgentState, type AskedQuestion, BASE_FETCH_MS, type BaseFetch, type Cap, type Chain, type ClientMessage, type CommitMark, type ServerMessage, type ChainStage, type ChainStageKind, type Decision, type DecisionKind, type FileChange, type Group, type HeadlessInfo, type HeavyPlace, type HeavyRan, type HeadlessState, JUDGED_LABEL, type KeepAwake, type KeepAwakeChoice, type LeftStep, type Look, type Machine, losesWork, type PaneKind, type PaneKindInfo, type PlanDisk, type PullRequest, type PullRequestCheck, type Question, type LedgerEntry, type PairKey, pairKey, type Recorded, type RecordsPlace, type RecordsPlan, type Repository, ROOT, type RouteChoice, type RouteName, type DestinationChoice, DEFAULT_BRANCH_PATTERN, mergesInto, PERSON_MERGES_DEFAULT, type Running, type Inspection, type BackRecords, type ListedIssue, type SessionInfo, SYSTEM_DEFAULT_ID, TAB_COLOURS, type TabColour, type TakenWork, type Unread, type WorkItem, type WorkItemIssue, type WorkItemLoss, type WorkItemRoute, ROUTE_OPTIONS, DESTINATION_LABELS } from "../shared/protocol";
import { type Back, composeBack, costWords, joined, type StageLine } from "../shared/inspection-sheet";
import { inBatch, openInBatch, type RequestBatch, requestBatch } from "../shared/batch";

/**
 * A tab's label among `tabs`, the open panes of its work item in the tabs'
 * order: the name a person gave the tab, where it has one; otherwise
 * "Setup" for `setupPane`, the pane the work item's setup record names, and
 * for any other pane its kind, as the daemon labels it, alone where it is
 * the one pane of its kind but the setup pane, and otherwise followed by its
 * place among those panes, from 1. A named pane keeps its place among them,
 * so a name changes no other tab's number. The daemon's id of a pane counts
 * every pane it started, so it is no tab's to show. The work item's title is
 * the view's header's to say.
 */
export function tabLabel(session: SessionInfo, tabs: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], setupPane: number | null = null): string {
  if (typeof session.name === "string") return session.name;
  if (session.id === setupPane) return SETUP_HEAD;
  const kind = paneKinds.find((offered) => offered.kind === session.kind);
  const name = kind ? kind.label : session.kind;
  const same = tabs.filter((tab) => tab.kind === session.kind && tab.id !== setupPane);
  return same.length > 1 ? `${name} ${same.findIndex((tab) => tab.id === session.id) + 1}` : name;
}

/** The label of the pane a setup runs in, and the head of the section that says the setup. */
export const SETUP_HEAD = "Setup";

/** The word that names each colour of a tab, in its menu's row, in its tooltip and to a screen reader. */
export const COLOUR_WORDS: Readonly<Record<TabColour, string>> = { green: "Green", blue: "Blue", pink: "Pink" };
/** The word of the row's swatch that takes a tab's colour off. */
export const NO_COLOUR = "No colour";

/** What a pane's tab says to a pointer that rests on it and to a screen reader: its label, followed by its colour's word where it has a colour, as "Shell 2, Blue". */
export function tabSays(label: string, colour: TabColour | null): string {
  return colour === null ? label : `${label}, ${COLOUR_WORDS[colour]}`;
}

/** The words a work item's line carries of its setup, in its second row: "Setting up" while it runs, "Setup failed" where it failed, and nothing where it succeeded or the repository named none. */
export function setupMark(workItem: WorkItem): string {
  const state = workItem.setup?.state;
  return state === "running" ? "Setting up" : state === "failed" ? "Setup failed" : "";
}

/** What the "Setup" section of the preview and a view says of a work item's setup. */
export interface SetupSection {
  /** How the command ended, or that it runs and for how long. */
  says: string;
  /** The command the setup's record holds, without the white space at its ends, which "Run setup again" carries, or nothing where it names none. */
  command: string;
  /** The paths copied from the main checkout, as the daemon listed them. */
  copied: string[];
  /** How many more paths were copied than are listed, as "and 5 more", or nothing. */
  more: string;
  /** The paths that were not copied, each with why. */
  failed: { path: string; why: string }[];
  /** Whether the view offers "Run setup again": while no setup pane's process is alive, which is while the setup does not run. */
  runAgain: boolean;
}

/**
 * The "Setup" section of a work item, or nothing where its repository named
 * no setup or a daemon of an earlier build sent none. Its sentence is the
 * daemon's own where the daemon said why the setup failed, and otherwise
 * says how long the command has run, that no command was named, or the code
 * the command ended with. It names the command the record holds, the one a
 * run again carries.
 */
export function setupSection(workItem: WorkItem, now: number): SetupSection | null {
  const setup = workItem.setup ?? null;
  if (setup === null) return null;
  const running = setup.state === "running";
  const ended = setup.command === null ? "No command runs: .worktreesetup names none." : setup.exitCode === null ? "The command ended." : `The command ended with code ${setup.exitCode}.`;
  const says = running ? `The command has run for ${ageOf(setup.startedAt, now)}.` : (setup.failure ?? ended);
  const more = setup.copiedCount - setup.copied.length;
  return { says, command: setup.command?.trim() ?? "", copied: [...setup.copied], more: more > 0 ? `and ${more} more` : "", failed: setup.failedCopies.map(({ path, why }) => ({ path, why })), runAgain: !running };
}

/** The tooltip of "Run setup again", which runs the command the section names and no other. */
export const RUN_SETUP_SAYS = "Copy what is missing from the main checkout and run the command this section names in a new pane. Where .worktreesetup holds another command now, none runs, and the section names the new one.";

/** The first kind of pane that reports its agent's state: the one the "New work item" form starts on. */
export function agentKind(paneKinds: readonly PaneKindInfo[]): PaneKind | undefined {
  return paneKinds.find((offered) => offered.reportsState)?.kind;
}

/** One choice of the pane bar of a work item's view: the button's text, its tooltip where it has one, and what its press starts. */
export interface PaneChoice {
  kind: PaneKind;
  text: string;
  hint: string | null;
  continueLatest: boolean;
}

/**
 * The choices of a work item's pane bar, in the daemon's order of kinds: each
 * kind's own, and after it, for a kind that declares `continues`, the choice
 * that starts a pane of it on the latest conversation of the worktree. A
 * daemon of an earlier build sends no `continues`, and its kinds get one
 * choice each.
 */
export function paneChoices(paneKinds: readonly PaneKindInfo[]): PaneChoice[] {
  return paneKinds.flatMap(({ kind, label, continues }) => {
    const own: PaneChoice = { kind, text: `+ ${label}`, hint: null, continueLatest: false };
    return continues === true ? [own, { kind, text: `+ ${label} (continue)`, hint: "Start on the latest conversation of this worktree", continueLatest: true }] : [own];
  });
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

/** The questions of a work item's record, in the order of the file: the ones the daemon sends, or none for a daemon of an earlier build, which sends no such field. */
function questionsOf(workItem: WorkItem): readonly Question[] {
  return (workItem.questions as Question[] | undefined) ?? [];
}

/** The questions of a work item's record that park it, in the order of the file: each that was not asked in the batch (`batch.ts#inBatch`), which the question screen holds. */
function parkQuestions(workItem: WorkItem): Question[] {
  return questionsOf(workItem).filter((question) => !inBatch(question));
}

/** A work item's chain: the one the daemon sends, null where no chain ran for the work item, and undefined for a daemon of an earlier build, which sends no such field. */
function chainOf(workItem: WorkItem): Chain | null | undefined {
  return workItem.chain as Chain | null | undefined;
}

/**
 * The stage a work item's chain runs now: the newest of its stages, where
 * the chain is running and that stage works, and otherwise null. A chain
 * between two stages runs none, and neither does a chain a daemon that
 * started again reads as stopped, whose newest stage may still say that it
 * works.
 */
function runningStage(workItem: WorkItem): ChainStage | null {
  const chain = chainOf(workItem);
  const newest = chain?.stages.at(-1);
  return chain?.state === "running" && newest?.state === "working" ? newest : null;
}

/** A work item's pull request, as the daemon last read it: the one the daemon sends, or null for a daemon of an earlier build, which sends no such field. */
function pullRequestOf(workItem: WorkItem): PullRequest | null {
  return (workItem.pullRequest as PullRequest | null | undefined) ?? null;
}

/** Whether a work item's pull request merged, which takes its decisions off its line, the summary and the filter of the decisions, as an archive does. */
function mergedWorkItem(workItem: WorkItem): boolean {
  return pullRequestOf(workItem)?.state === "merged";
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
function pullRequestSays(pullRequest: PullRequest): { state: AgentState; text: string } {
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
function pullRequestLine(workItem: WorkItem, pane: AgentState | null): { state: AgentState; text: string } | null {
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

/**
 * The questions a work item is parked with, while it is parked: the
 * questions of its record that park it and have no answer, in the order of
 * the file. A question of the batch is none of them: the question screen
 * holds it with its request's (`batchWait`). Null once the person answered
 * every one, for a work item that never was parked, and for a daemon of an
 * earlier build, which sends no such field.
 */
export function parkedWith(workItem: WorkItem): Question[] | null {
  const open = parkQuestions(workItem).filter((question) => question.answer === null);
  return open.length > 0 ? open : null;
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
const STATES_BY_URGENCY: readonly AgentState[] = ["waiting", "working", "finished"];

/** The waiting state's own words, "Needs you", as they follow a count: one work item needs the person, and two need the person. */
function needsYou(count: number): string {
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

/**
 * The entries with the pinned work items before the others. The pinned keep
 * their order among themselves, and so do the others. A list puts it over
 * the entries of one of its parts: a repository's in the sidebar, a state's
 * group in the inbox, which `inboxGroups` cuts from entries in this order,
 * and the whole of the history.
 */
export function pinnedFirst<E extends { workItem: WorkItem }>(entries: readonly E[]): E[] {
  return [...entries.filter((entry) => entry.workItem.pinned), ...entries.filter((entry) => !entry.workItem.pinned)];
}

/** The marks a work item's line carries after its title, each with the words a pointer and a screen reader are told: one where it is pinned, and one where its notifications are muted. */
export function lineMarks(workItem: WorkItem): { mark: "pinned" | "muted"; words: string }[] {
  return [...(workItem.pinned ? [{ mark: "pinned" as const, words: "Pinned" }] : []), ...(workItem.muted ? [{ mark: "muted" as const, words: "Notifications muted" }] : [])];
}

/** The decisions made for a work item in place of asking, in the order they were recorded: the ones the daemon sends, or none for a daemon of an earlier build, which sends no such field. */
function decisionsOf(workItem: WorkItem): readonly Decision[] {
  return (workItem.decisions as Decision[] | undefined) ?? [];
}

/** A work item as the look holds it, or nothing where no look is recorded and where the look does not hold the work item. The look is what the person has seen. */
function lookedAt(workItem: WorkItem, look: Look | null): WorkItem | undefined {
  return look?.workItems.find((item) => item.id === workItem.id);
}

/**
 * The mark a work item's line carries for the steps left for the person and
 * the decisions made for it in place of asking: first how many heavy
 * decisions the person has not seen, "1 heavy", then how many steps of its
 * record stand `left`, "1 step for you", then how many other decisions the person
 * has not seen, and how many reversals wait for a stage, with the words of
 * `wordOwedMark` after them. `text` is what the line shows, each a count with
 * words after it as the window counts, "1 heavy, 1 step for you, 2 decided, 1
 * reversed", and `title` is what it says to a pointer, "1 heavy decision, 1 step for you, 2
 * decisions without asking, 1 reversed": on a crowded line the shown words
 * are cut from their end. A step `taken` is in no count. A decision the person has not seen is one that
 * stands as made, its state `decided`, and that the look does not hold for
 * the work item, told by its id; where no look is recorded the person has
 * seen none. A heavy decision is one whose record holds a `heavy:` line, and
 * a decision a daemon of an earlier build sent holds none. A reversal waits while its decision's state is `reversed`,
 * whatever the look holds. A decision that is `applied` or `carried` is in
 * neither count. No count where all are zero, and none for a work item
 * whose pull request merged, whose view still lists every decision; `text`
 * and `title` are empty where there is no count and no such words. No
 * step and no decision changes the line's state or its group.
 */
export function decisionMark(workItem: WorkItem, look: Look | null): { text: string; title: string } {
  const owed = wordOwedMark(workItem);
  const joined = (...words: string[]): string => [...words, owed].filter((word) => word !== "").join(", ");
  if (mergedWorkItem(workItem)) return { text: owed, title: owed };
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? decisionsOf(before).map((decision) => decision.id) : []);
  const unread = decisionsOf(workItem).filter((decision) => decision.state === "decided" && !seen.has(decision.id));
  const weighed = unread.filter((decision) => (decision.heavy ?? null) !== null).length;
  const unseen = unread.length - weighed;
  const reversed = decisionsOf(workItem).filter((decision) => decision.state === "reversed").length;
  const waits = reversed === 0 ? "" : `${reversed} reversed`;
  const left = stepsOf(workItem).filter((step) => step.state === "left").length;
  const steps = left === 0 ? "" : `${left} ${left === 1 ? "step" : "steps"} for you`;
  return {
    text: joined(weighed === 0 ? "" : `${weighed} heavy`, steps, unseen === 0 ? "" : `${unseen} decided`, waits),
    title: joined(weighed === 0 ? "" : `${weighed} heavy ${weighed === 1 ? "decision" : "decisions"}`, steps, unseen === 0 ? "" : `${unseen} ${unseen === 1 ? "decision" : "decisions"} without asking`, waits),
  };
}

/** The steps left for the person on a work item, as the daemon read them in its record, and none where a daemon of an earlier build sent no such field. */
function stepsOf(workItem: WorkItem): readonly LeftStep[] {
  return workItem.steps ?? [];
}

/** The head the preview and a work item's view list the steps left for the person under. */
export const STEPS_HEAD = "Steps for you";

export interface StepLine {
  /** The step's id, which "Mark taken" sends. */
  id: number;
  /** What the step asks of the person. */
  does: string;
  /** How the person takes it. */
  how: string;
  /** Why it is left to the person, after "Grounds: ". */
  grounds: string;
  /** Whether the person marked it taken: a step taken reads "Taken", and one left offers "Mark taken". */
  taken: boolean;
}

/** The lines of the steps left for the person on a work item, every one of them, taken or not, in the order of its record. */
export function stepLines(workItem: WorkItem): StepLine[] {
  return stepsOf(workItem).map(({ id, does, how, grounds, state }) => ({ id, does, how, grounds: `Grounds: ${grounds}`, taken: state === "taken" }));
}

/** The head the preview and a work item's view list the decisions under. */
export const DECISIONS_HEAD = "Decided without asking";

/** Each kind of decision as its line says it. */
const DECISION_KIND: Record<DecisionKind, string> = { route: "Route", default: "Default taken", scope: "Scope chosen", answered: "Answered from the tree", chosen: "Chosen, easiest to undo", fold: "Fold judged", local: "Changed on the machine" };

export interface DecisionLine {
  id: number;
  /** The decision's kind in words. */
  kind: string;
  /** What was decided. */
  says: string;
  /** Why, after "Grounds: ". */
  grounds: string;
  /** Who decided, after "Decided by ", or empty where the record does not say. */
  by: string;
  /** Why the decision is costly to undo, after "Heavy: ", or empty where its record holds no `heavy:` line. */
  heavy: string;
  /** How long the decision has been in its state, in the words of an age: since the daemon first read it as made, or as reversed, applied or carried. Empty where the daemon sent no time. */
  age: string;
  /** For a decision that no longer stands as made: that a person reversed it, that a commit took the reversal in or that it was carried to another home, and the message the person gave. Null while it stands. A work item's view offers "Reverse" on a line that stands. */
  reversed: { head: string; message: string } | null;
}

/** The lines of the decisions made for a work item in place of asking, every one of them, whatever its state: the heavy ones first, then the others, each group the last of the record first. */
export function decisionLines(workItem: WorkItem, now: number): DecisionLine[] {
  const latest = [...decisionsOf(workItem)].reverse();
  const weighs = (decision: Decision): boolean => (decision.heavy ?? null) !== null;
  return [...latest.filter(weighs), ...latest.filter((decision) => !weighs(decision))].map(({ id, kind, says, grounds, heavy, by, state, reversal, landed, since }) => ({
    id,
    kind: DECISION_KIND[kind] ?? kind,
    says,
    grounds: `Grounds: ${grounds}`,
    by: by ? `Decided by ${by}` : "",
    heavy: heavy ? `Heavy: ${heavy}` : "",
    age: since === null ? "" : ageOf(since, now),
    reversed: state === "decided" ? null : { head: state === "applied" ? `Applied in ${landed ?? ""}` : state === "carried" ? `Carried to ${landed ?? ""}` : "Reversed", message: reversal ?? "" },
  }));
}

/**
 * What the preview and a work item's view say, under the list of the
 * decisions, of each block and line the daemon's reader did not read: its
 * line in the file it stands in, `decisions.md` for the work item's record
 * and `routing.md` for a `route` block of its routing (`Unread.file`), and
 * the reader's reason, in the order the daemon sends them. Nothing was
 * decided on such a line, and no decision, question or judgment of the
 * route was read from it. None for a daemon of an earlier build, which
 * sends no such field.
 */
export function unreadLines(workItem: WorkItem): string[] {
  return ((workItem.unread as Unread[] | undefined) ?? []).map(({ line, why, file }) => `Line ${line} of ${file ?? "decisions.md"} was not read: ${why}`);
}

/**
 * What the preview and a work item's view say, above the decisions, of a
 * word of the person's, a reversal, an answer or a step marked taken, that the work item's
 * record holds and no commit holds yet (`WorkItem.wordOwed`), and whether
 * it is a failure. While the word waits for a session: why, and that
 * Owlery commits it once that has ended. Where its commit failed: git's
 * reason, and that Owlery tries again. Null where nothing is owed, and for
 * a daemon of an earlier build, which sends no such field.
 */
export function wordOwedSays(workItem: WorkItem): { text: string; failed: boolean } | null {
  const owed = workItem.wordOwed ?? null;
  if (owed === null) return null;
  return owed.waits === "retry"
    ? { text: `The record holds a word of yours that was not committed: ${owed.why}. Owlery tries again.`, failed: true }
    : { text: `The record holds a word of yours that no commit holds yet: ${owed.why}. Owlery commits it once that has ended.`, failed: false };
}

/**
 * What the preview and a work item's view say, beside the sentence of a
 * word of the person's (`wordOwedSays`), of the person's change of the
 * work item's route in its view that no commit of its `routing.md` holds
 * yet (`WorkItem.routeOwed`), and whether it is a failure. While the change
 * waits: why, and that Owlery commits it once that has ended. Where its
 * commit failed: the reason, and that Owlery tries again. Null where no
 * change waits, and for a daemon of an earlier build, which sends no such
 * field. The inbox's line carries no mark of it.
 */
export function routeOwedSays(workItem: WorkItem): { text: string; failed: boolean } | null {
  const owed = workItem.routeOwed ?? null;
  if (owed === null) return null;
  return owed.waits === "retry"
    ? { text: `Your change of the route was not committed: ${owed.why}. Owlery tries again.`, failed: true }
    : { text: `Your change of the route is not in routing.md yet: ${owed.why}. Owlery commits it once that has ended.`, failed: false };
}

/** The words a work item's line carries after the count of its decisions where the commit of a word of the person's failed, and nothing otherwise: a word that waits for a working session is the usual case and marks no line. */
export function wordOwedMark(workItem: WorkItem): string {
  return workItem.wordOwed?.waits === "retry" ? "word not committed" : "";
}

/** The heading of the approval line's section in the preview and in a view's right column. */
export const APPROVAL_HEAD = "Approval line";

/** The four roles of the approval line, in its order. */
const ROLES = ["framer", "crafter", "proofer", "inspector"] as const;
export type Role = (typeof ROLES)[number];

/** The roles whose stages each route runs, in the line's order (`docs/iadd.md` *A work item's route*). No route holds the framer: the role bundle holds none. The direct route holds the crafter's place, which a routing's direct draws, the one the orchestrator judged and the one whose block the person removed alike, since its records stand; the direct route the person chooses makes no records and draws no line. The two are told apart by the destination: a route read from a routing carries the one its rows give (`daemon/chain.ts#routeChoiceOf`), and the direct route the person chose is the stored answer, which takes none (`shared/protocol.ts#isRouteChoice`). A route added to `RouteName` without its row here does not compile. */
const ROUTE_PLACES: Record<RouteName, readonly Role[]> = {
  whole: ["crafter", "proofer", "inspector"],
  left: ["crafter", "proofer", "inspector"],
  inspection: ["crafter", "inspector"],
  review: ["crafter", "proofer"],
  direct: ["crafter"],
};

/** Whether the orchestrator judged a work item's route: its `left` holds a judgment. */
function judgedRoute(workItem: WorkItem): boolean {
  return (workItem.route?.left?.judged ?? null) !== null;
}

/** Each role as a person reads its name: with one capital. */
const ROLE_NAME: Record<Role, string> = { framer: "Framer", crafter: "Crafter", proofer: "Proofer", inspector: "Inspector" };

/** One place of the approval line: a role, how far it came, and its words. */
export interface ApprovalPlace {
  role: Role;
  /** The role's name, with one capital. */
  name: string;
  /** The class of the marks that gives the place its shape and its colour: `no-agent` for a place not started and for the inspector's place that says "Gate passed", which has started. */
  state: "waiting" | "working" | "finished" | "failed" | "no-agent";
  /** Two words at most, under the name. */
  note: string;
  /** What the mark says after the role's name and a colon, before an age. */
  label: string;
  /** The time the mark's age counts from, or null where its words carry no age. */
  since: number | null;
  /** The line of text this place puts under the places, the role's name, a colon and the text, or null where it has none. Plain text, never markup. */
  under: string | null;
}

/** The words of the broad gate where the window names it: on the gate's line at the view's foot, on the approval line, and on a line of the inbox while the gate runs. */
export const GATE_HEAD = "Broad gate";

/**
 * Each kind of stage a chain runs: the stage in short, as a line of the
 * inbox names it while it runs, who runs it and what it is, and the place
 * it marks on the approval line, with the note under the role's name and
 * the mark's words while it works. The orchestrator's kinds belong to
 * none of the four roles and mark no place, and neither does the pull
 * request stage, which the daemon runs after the inspection. The broad gate is no role's
 * session, so its words name no role, and it marks the inspector's place,
 * since the inspection rests on it. `failed` is what the place says where the
 * stage failed, for a kind whose failure is no failure of its role: a
 * broad gate that failed leaves the inspector's place waiting for the person.
 * Every other kind's place then reads "Failed", with the failed mark. It
 * holds one row for each of `CHAIN_STAGE_KINDS`, so a kind added to the
 * protocol without its row here does not compile.
 */
const STAGES: Record<ChainStageKind, { short: (round: number) => string; marks: { role: Role; note: (round: number) => string; label: (round: number) => string; failed?: Pick<ApprovalPlace, "state" | "note" | "label"> } | null }> = {
  route: { short: () => "Orchestrator, route", marks: null },
  frame: { short: () => "Framer, frame", marks: { role: "framer", note: () => "Framing", label: () => "Framing" } },
  build: { short: (phase) => `Crafter, phase ${phase}`, marks: { role: "crafter", note: (phase) => `Phase ${phase}`, label: (phase) => `Building phase ${phase}` } },
  round: { short: (round) => `Proofer, round ${round}`, marks: { role: "proofer", note: (round) => `Round ${round}`, label: (round) => `Round ${round}` } },
  "fix-pass": { short: () => "Crafter, fix pass", marks: { role: "crafter", note: () => "Fix pass", label: (round) => `Fix pass on round ${round}` } },
  judgment: { short: () => "Orchestrator, judgment", marks: null },
  ruling: { short: () => "Orchestrator, ruling", marks: null },
  gate: { short: () => GATE_HEAD, marks: { role: "inspector", note: () => GATE_HEAD, label: () => GATE_HEAD, failed: { state: "waiting", note: "Gate failed", label: "Gate failed" } } },
  inspection: { short: () => "Inspector, verdict", marks: { role: "inspector", note: () => "Judging", label: () => "Judging" } },
  "pull-request": { short: () => "Pull request", marks: null },
};

/** A commit as a place's words show it: its first seven characters. */
function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

/** What a lapsed inspection is called, in two words: on the inspector's place, in a notification, in a line's second row and at the head of the inspection's place. */
const INSPECTION_LAPSED = "Inspection lapsed";

/** What an inspection that holds says in the second row of a line that holds no pull request. */
const CLEARED_LINE = "Cleared";

/** What a line's second row and the inspection's place say of a head whose route takes no inspection and whose rounds hold (`WorkItem.reviewed`). */
export const REVIEWED_LINE = "Reviewed: the route takes no inspection";

/** What they say in its place where a routing's rows read direct, as the orchestrator's judgment of direct writes them, which runs no round, so the person's look decides that the work is done. */
export const DIRECT_LINE = "Direct: your look decides it is done";

/** The words of a head that owes the step `reviewed`: `DIRECT_LINE` under a routing's direct, judged or with its block removed, which carries a destination (`ROUTE_PLACES`), and `REVIEWED_LINE` under every other route. */
function reviewedLine(workItem: WorkItem): string {
  return workItem.route?.route === "direct" && workItem.route.destination !== null ? DIRECT_LINE : REVIEWED_LINE;
}

/** What the inspection's place says of a work item on the review alone that holds no inspection, before the head owes the step `reviewed`. */
export const REVIEW_ROUTE_LINE = "Review only: the route takes no inspection";

/** What it says of a work item on the direct route that holds no inspection, the person's direct and a routing's direct alike, before the head owes the step `reviewed`. */
export const DIRECT_ROUTE_LINE = "Direct: the route takes no inspection";

/**
 * The words of the inspection's place for a work item that holds no
 * inspection and whose route takes none, which is a route whose row of
 * `ROUTE_PLACES` holds no inspector, the review alone and direct:
 * `reviewedLine`'s words where the head owes the step `reviewed`
 * (`WorkItem.reviewed`), and otherwise `REVIEW_ROUTE_LINE` for the review
 * alone and `DIRECT_ROUTE_LINE` for direct. Null where the work item holds
 * an inspection, carries no route, or carries a route that takes one, a
 * route left to the orchestrator among them (#442).
 */
export function untakenSays(workItem: WorkItem): string | null {
  const route = workItem.route?.route;
  if (workItem.inspection || route === undefined || ROUTE_PLACES[route].includes("inspector")) return null;
  if (workItem.reviewed) return reviewedLine(workItem);
  return route === "review" ? REVIEW_ROUTE_LINE : DIRECT_ROUTE_LINE;
}

/**
 * The inspection's place for a work item's inspection, which the daemon read from the
 * branch's head commit: the state its drawing takes, `none`, `untaken`,
 * `cleared` or `lapsed`, the words it says to a pointer and to a screen
 * reader, which the preview and the head of the view's foot also show
 * beside it, and `why`, the inspection's sentence that the line under that
 * head says where the inspection lapsed, and empty otherwise. No
 * inspection, an inspection the daemon has not read and a daemon of an
 * earlier build, which sends none, all say "No inspection yet", but where
 * `untaken` gives the words of a route that takes no inspection
 * (`untakenSays`): the place is then `untaken` and says those words. A
 * cleared commit is shown in short.
 */
export function inspectionShown(inspection: Inspection | null | undefined, untaken: string | null = null): { state: "none" | "untaken" | Inspection["state"]; words: string; why: string } {
  if (!inspection) return untaken === null ? { state: "none", words: "No inspection yet", why: "" } : { state: "untaken", words: untaken, why: "" };
  const commit = shortCommit(inspection.commit);
  return inspection.state === "lapsed" ? { state: inspection.state, words: `${INSPECTION_LAPSED}, cleared at ${commit}`, why: inspection.why ?? "" } : { state: inspection.state, words: `Cleared at ${commit}`, why: "" };
}

/** The label of the back's tab, which stands before the panes' tabs of a work item's view. */
export const BACK_TAB = "Inspection sheet";

/** What the back's place says until the records and the ledger have both answered. */
export const BACK_READING = "Reading the records.";

/**
 * Whether the strip of a work item's view holds the back's tab: where the
 * work item's inspection is an inspection, cleared or lapsed, where its records count a
 * round or hold a frame, a gate's run or a verdict, where the daemon sent
 * its chain, or where a place of its approval line has started
 * (`placeStarted`), as the crafter's on commits alone or a role's whose
 * stage a pane runs, so every place of the approval line a press can reach
 * has a sheet to open, which says where the role has no stage. A null
 * inspection and one the daemon sent none of, as before it read the
 * branch, hold no inspection alike.
 */
export function hasBack(workItem: WorkItem): boolean {
  const recorded = workItem.recorded;
  return Boolean(workItem.inspection) || (recorded !== undefined && (recorded.rounds > 0 || recorded.framed || recorded.gate !== null || recorded.verdict !== null)) || workItem.chain !== null || (approvalPlaces(workItem)?.some(placeStarted) ?? false);
}

/** Whether a stage of this kind is a stage of the role, by the place the kind marks on the approval line (`STAGES`): none of the orchestrator's kinds and no stage of a role where no role is picked. */
export function markedBy(kind: ChainStageKind, role: Role | null): boolean {
  return STAGES[kind].marks?.role === role;
}

/** The kind of the stage whose record names a commit by each mark of the view's commits: a round's `target:`, the gate's run, and the inspection's verdict and the lapse it reads. */
const MARK_KINDS: Record<CommitMark["by"], ChainStageKind> = { round: "round", gate: "gate", verdict: "inspection", lapse: "inspection" };

/** Whether a mark of the view's commits is lit while a role is picked: where the stage that named its commit is of the role (`markedBy`). */
export function litBy(by: CommitMark["by"], role: Role | null): boolean {
  return markedBy(MARK_KINDS[by], role);
}

/** The button of a stage line that names a record, while its record is hidden and while it is shown. */
export const RECORD_SHOWS = "Show the record";
export const RECORD_HIDES = "Hide the record";

/** What stands under a stage line where its record was asked for and the daemon has not answered yet. */
export const RECORD_READING = "Reading the record.";

/** The sentence after a record's text that the daemon cut, with the count of the characters it sent. */
export function recordCutSays(text: string): string {
  return `Owlery shows the first ${text.length.toLocaleString("en-US")} characters of this record.`;
}

/** What a stage that ran outside the daemon says in its line's second row. */
export const OUTSIDE_STAGE_SAYS = "Ran outside Owlery's daemon, which read no session and no cost of it.";

/** Paths as a sentence names them, each in backticks. */
function pathsSaid(paths: readonly string[]): string {
  return joined(paths.map((path) => `\`${path}\``));
}

/**
 * The sentences of a stage line's second row, each left out where its value
 * is null: the commit it read, left out on a round's own line, whose part's
 * title names it; its session under its account and on its model; the
 * agent's definition it was given and the documents after it; the records
 * it left; and, for a stage the records alone name, that it ran outside the
 * daemon. A commit, a session's id, a model and a path stand in backticks.
 */
export function stageFacts(line: StageLine): string[] {
  const facts: string[] = [];
  if (line.read !== null && line.kind !== "round") facts.push(`Read \`${shortCommit(line.read)}\`.`);
  if (line.session !== null) facts.push(`Session \`${line.session.id}\`${line.session.account === null ? "" : ` under ${line.session.account}`}${line.session.model === null ? "" : `, on \`${line.session.model}\``}.`);
  const given = line.given ?? null;
  if (given !== null) facts.push(`Given ${pathsSaid([given.agent, ...given.documents])}.`);
  if (line.record.length > 0) facts.push(`${line.record.length === 1 ? "Record" : "Records"} ${pathsSaid(line.record)}.`);
  if (line.outside) facts.push(OUTSIDE_STAGE_SAYS);
  return facts;
}

/** The sentence at the sheet's head where a picked role has no stage on it, with the head commit the records were read at in short and the role as its name with no capital, or null where one of its lines stands, or for the proofer a round's part. */
export function noStageSays(back: Back, head: string, role: Role): string | null {
  const lines = [...back.before, ...back.rounds.flatMap((round) => round.stages), ...back.after];
  if (lines.some((line) => markedBy(line.kind, role)) || (role === "proofer" && back.rounds.length > 0)) return null;
  return `The records at \`${shortCommit(head)}\` hold no stage of the ${role}'s.`;
}

/**
 * Whether a work item's view, entered now, opens to the back: where it is
 * entered with no pane and the work item's inspection, in the lists the window
 * holds at the call, is an inspection, cleared or lapsed. A view entered with a
 * pane, as from a session's notification, opens to that pane. The tab in
 * front is decided here and by a person's press, and by no later list.
 */
export function opensToBack(workItem: WorkItem | undefined, pane: number | undefined): boolean {
  return pane === undefined && Boolean(workItem?.inspection);
}

/**
 * What the back was asked at: the work item's inspection, its records' counts and
 * its chain, as one key. The window asks again where a later list gives
 * another key, and an inspection the daemon sent none of differs from a null one,
 * which says the daemon read the branch and found no inspection.
 */
export function backKey(workItem: WorkItem): string {
  return JSON.stringify({ inspection: workItem.inspection === undefined ? "not read" : workItem.inspection, recorded: workItem.recorded ?? null, chain: workItem.chain });
}

/**
 * The parts of a text of the back, in order: the words between two
 * backticks are code, which the window draws in the fixed-width face. A
 * backtick with no partner after it stands as written.
 */
export function codeParts(text: string): { text: string; code: boolean }[] {
  const parts: { text: string; code: boolean }[] = [];
  let rest = text;
  for (;;) {
    const open = rest.indexOf("`");
    const close = open === -1 ? -1 : rest.indexOf("`", open + 1);
    if (close === -1) break;
    if (open > 0) parts.push({ text: rest.slice(0, open), code: false });
    parts.push({ text: rest.slice(open + 1, close), code: true });
    rest = rest.slice(close + 1);
  }
  if (rest !== "") parts.push({ text: rest, code: false });
  return parts;
}

/**
 * What the back's place shows: the back composed from the records and the
 * ledger once both have answered (../shared/inspection-sheet, `composeBack`), the
 * daemon's refusal where either was refused, and `BACK_READING` until then.
 */
export function backShown(answers: { records: BackRecords | null; ledger: { entries: readonly LedgerEntry[]; unread: number } | null; refusal: string | null }): Back | string {
  if (answers.refusal !== null) return answers.refusal;
  if (answers.records === null || answers.ledger === null) return BACK_READING;
  return composeBack(answers.records, answers.ledger.entries, answers.ledger.unread);
}

/** A count with its noun, one or many. */
function counted(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * A failed stage's failure as the window says it under the places. The
 * daemon writes it as a clause with no capital and no full stop, which its
 * own sentence of the chain wraps, and a CLI's own error can be any text.
 * The first word gains a capital where it is letters alone, with or without
 * marks that end it before a space or the text's end, so a path, a file's
 * name, an address and a number stand as written, and the text gains a full
 * stop where it ends with none.
 */
function asSentence(failure: string): string {
  const text = failure.trim();
  if (text === "") return text;
  const opened = /^\p{Ll}\p{L}*[,:;.!?]*(?=\s|$)/u.test(text) ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  return /[.?!]$/u.test(opened) ? opened : `${opened}.`;
}

/** A place's state and words, before its name and its line of text are added. */
type Reached = Pick<ApprovalPlace, "state" | "note" | "label" | "since"> & { text: string | null };

const NOT_STARTED: Reached = { state: "no-agent", note: "Not started", label: "Not started", since: null, text: null };

/** How far a role came by what the work item's records say, for the crafter by the branch's commits, and for the inspector by the inspection the branch's head holds before the verdict the worktree holds. */
function byRecords(role: Role, workItem: WorkItem, recorded: Recorded): Reached {
  switch (role) {
    case "framer":
      return recorded.framed ? { state: "finished", note: "Framed", label: "Framed", since: null, text: null } : NOT_STARTED;
    case "crafter": {
      const commits = workItem.newCommits ?? 0;
      if (commits < 1) return NOT_STARTED;
      const note = counted(commits, "commit", "commits");
      return { state: "finished", note, label: note, since: null, text: null };
    }
    case "proofer": {
      if (recorded.rounds < 1) return NOT_STARTED;
      const note = counted(recorded.rounds, "round", "rounds");
      return { state: "finished", note, label: note, since: null, text: null };
    }
    case "inspector": {
      // Whether an inspection holds is the inspection the branch's head holds, and a verdict that clears in the worktree alone is no verdict.
      const inspection = workItem.inspection ?? null;
      if (inspection !== null) return { ...(inspection.state === "lapsed" ? { state: "waiting", note: INSPECTION_LAPSED } : { state: "finished", note: "Cleared" }), label: inspectionShown(inspection).words, since: null, text: inspection.why };
      const verdict = recorded.verdict;
      if (verdict === null || verdict.is === "cleared") return recorded.gate === null ? NOT_STARTED : { state: "no-agent", note: "Gate passed", label: `Gate passed at ${shortCommit(recorded.gate)}`, since: null, text: null };
      const { state, note } = ({ withheld: { state: "failed", note: "Withheld" }, undecided: { state: "waiting", note: "Undecided" } } as const)[verdict.is];
      return { state, note, label: `${note} at ${shortCommit(verdict.commit)}`, since: null, text: verdict.says };
    }
  }
}

/**
 * How far a role came by the newest stage of the work item's chain, where
 * that stage is in the state `state`, or null where it says nothing of the
 * role: it is of another role's kind or of the orchestrator's, it is in
 * the other state or finished, or no chain ran. The role's place works
 * where the chain runs the stage, with the stage's start as the time its
 * age counts from, and failed where the stage failed, with the stage's
 * failure as a sentence for its text. A broad gate that failed is no
 * failure of the inspector: its place then waits, and reads "Gate failed".
 */
function byChain(role: Role, workItem: WorkItem, state: "working" | "failed"): Reached | null {
  const newest = chainOf(workItem)?.stages.at(-1);
  const marks = newest === undefined ? null : STAGES[newest.kind].marks;
  if (newest === undefined || marks === null || marks.role !== role) return null;
  if (state === "failed" && newest.state === "failed") return { ...(marks.failed ?? { state: "failed", note: "Failed", label: `${marks.label(newest.round)} failed` }), since: null, text: newest.failure === null ? null : asSentence(newest.failure) };
  if (state === "working" && runningStage(workItem) === newest) return { state: "working", note: marks.note(newest.round), label: marks.label(newest.round), since: newest.startedAt, text: null };
  return null;
}

/**
 * How far a role came by the stage a pane's session runs through the chain
 * command (`WorkItem.paneStage`), or null where the work item carries none,
 * the stage is of another role, or the daemon's chain runs a stage. The
 * role's place works, with the note and the words of the stage's kind and
 * the time the daemon was first told of it, or its broad gate asked for its
 * turn, as the time its age counts from. The daemon's own broad gate asks
 * for its turn as a pane's does, so while the daemon's chain runs a stage,
 * that stage says the place and the pane's stage says none.
 */
function byPane(role: Role, workItem: WorkItem): Reached | null {
  const stage = workItem.paneStage ?? null;
  const marks = stage === null ? null : STAGES[stage.kind].marks;
  if (stage === null || marks === null || marks.role !== role || runningStage(workItem) !== null) return null;
  return { state: "working", note: marks.note(stage.round), label: marks.label(stage.round), since: stage.since, text: null };
}

/**
 * The places of a work item's approval line, in the order framer, crafter,
 * proofer and inspector, or null for a work item that carries no
 * `recorded`, one a daemon of an earlier build sent or one of the look, and
 * for a work item on the direct route the person chose, which makes no
 * records, which carries no destination. A routing's direct, the one the
 * orchestrator judged and the one whose block the person removed alike,
 * keeps its records and holds the crafter's place (`ROUTE_PLACES`). A work item that carries no route,
 * as one made before routes were offered or in a repository not on the Owl
 * Chain, holds the places of the whole Owl Chain's roles, the crafter's, the
 * proofer's and the inspector's, and the framer's only where something says
 * of it, since no route of Owlery's runs a framer. A work
 * item whose `route` names one holds the place of each role whose stages
 * the route runs (`ROUTE_PLACES`), and the place of each other role where
 * something says of it: every state below but the records' "Not started"
 * (`NOT_STARTED`), so a frame, an inspection, a gate's run, a question or a
 * stage of a role out of the route still stands. A place's state is the
 * first of these that holds. It waits where an open
 * question of the work item names its role, exactly, as the asker, with
 * that question's text under the line. It works where the work item's chain
 * runs a stage of its role, and where the daemon's chain runs no stage and
 * the work item's `paneStage`, the stage a pane's session runs through the
 * chain command, is of its role. It failed where the chain's newest stage
 * is of its role and failed, with the stage's failure under the line. The
 * broad gate and the inspection are the inspector's place's: it works while either
 * runs, and waits, with "Gate failed", where the newest stage is a broad
 * gate that failed. Otherwise the records say how far it came, and for the
 * inspector the inspection the branch's head holds: finished where it holds, and
 * waiting, with "Inspection lapsed" and the inspection's sentence under the line, where
 * a later commit lapsed it. It reads the work item alone, so no pane's agent
 * state, no hook and no session changes it.
 */
export function approvalPlaces(workItem: WorkItem): ApprovalPlace[] | null {
  const recorded = workItem.recorded;
  const route = workItem.route?.route ?? null;
  if (recorded === undefined || (route === "direct" && workItem.route?.destination === null)) return null;
  const inRoute: readonly Role[] = ROUTE_PLACES[route ?? "whole"];
  const open = parkedWith(workItem) ?? [];
  return ROLES.flatMap((role) => {
    const asked = open.find(({ by }) => by === role);
    const reached: Reached = asked ? { state: "waiting", note: "Needs you", label: "Needs you", since: asked.since, text: asked.asks } : (byChain(role, workItem, "working") ?? byPane(role, workItem) ?? byChain(role, workItem, "failed") ?? byRecords(role, workItem, recorded));
    if (!inRoute.includes(role) && reached === NOT_STARTED) return [];
    const name = ROLE_NAME[role];
    const { text, ...shown } = reached;
    return [{ role, name, ...shown, under: text === null ? null : `${name}: ${text}` }];
  });
}

/** The words of a work item's route on the head of its approval line: a route the orchestrator judged, and a routing's direct whose block the person removed, by its judged words (`JUDGED_LABEL`), and every other as the form's "Route" field names the route (`ROUTE_OPTIONS`), or null where the work item carries no route and for the direct route the person chose, which carries no destination and draws no line. */
export function approvalRoute(workItem: WorkItem): string | null {
  const route = workItem.route?.route;
  if (route === "direct") return workItem.route?.destination === null ? null : JUDGED_LABEL.direct;
  if (route !== undefined && route !== "left" && judgedRoute(workItem)) return JUDGED_LABEL[route];
  return ROUTE_OPTIONS.find((option) => option.value === route)?.label ?? null;
}

/** Whether a place has started, which every state but the records' "Not started" says (`NOT_STARTED`): in a work item's view such a place is a button. */
export function placeStarted(place: ApprovalPlace): boolean {
  return place.note !== NOT_STARTED.note;
}

/** What a place's mark says to a pointer and to a screen reader: the role's name, a colon, and its words, with the age where it has one, as in "Proofer: Needs you, 12 min". */
export function placeWords(place: ApprovalPlace, now: number): string {
  const age = ageOf(place.since, now);
  return `${place.name}: ${place.label}${age ? `, ${age}` : ""}`;
}

export interface QuestionLine {
  /** The question's id, which its answer names it by. */
  id: number;
  asks: string;
  /** While the work item is parked, who asks, after "Asked by ", or empty where the record does not say. Empty once the questions are answered. */
  by: string;
  /** While the work item is parked, why the question is the person's, after "Grounds: ". Empty once the questions are answered. */
  grounds: string;
  /** While the work item is parked, the answers the asker names, each with what it implies and, for the question's default, the mark "Default". None once the questions are answered. */
  options: { label: string; implies: string; mark: string }[];
  /** The option chosen as the section is drawn: the question's default, or null where it has none and once the questions are answered. */
  chosen: number | null;
  /** The person's answer, or null while the question is open. */
  answer: string | null;
}

export interface AskedSection {
  /** "Waiting for your answer" while the work item is parked, and "Answered" afterwards. */
  head: string;
  /** For how long the questions have waited, as in "Asked 12 min ago", or have been answered, as in "Answered 3 min ago". Empty where the daemon sent no time. */
  age: string;
  /** Whether the section takes answers. */
  parked: boolean;
  /** What tells one drawing of the section from the next: it differs between two work items, two sets of questions of one, and a park and its answer. A view draws the section again only where it differs, so a field the person types in is not drawn over. */
  key: string;
  questions: QuestionLine[];
}

/**
 * The section of a work item's view that holds the questions it is parked
 * with and takes the person's answers, or after the answer lists each
 * question with its answer. It reads the questions that park alone: the
 * batch's are the question screen's and `batchSection`'s. While a question
 * that parks is open, the section holds the open ones and no other,
 * whatever the look holds.
 * After the answer it holds each answered question until the look holds
 * that question as answered for the work item: `look` is the look the
 * window holds, and while it holds none every answered question is listed.
 * Null once the look holds each as answered, for a work item whose record
 * holds no question that parks, and for a daemon of an earlier build, which
 * sends none.
 */
export function askedSection(workItem: WorkItem, now: number, look: Look | null): AskedSection | null {
  const open = parkedWith(workItem);
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? questionsOf(before).flatMap(({ id, answer }) => (answer === null ? [] : [id])) : []);
  const shown = open ?? parkQuestions(workItem).filter(({ id }) => !seen.has(id));
  if (shown.length === 0) return null;
  const parked = open !== null;
  const times = shown.flatMap(({ since }) => (since === null ? [] : [since]));
  // The questions have waited since the first of them was read, and have all been answered since the last of them was.
  const age = times.length === 0 ? "" : `${parked ? "Asked" : "Answered"} ${ageOf(parked ? Math.min(...times) : Math.max(...times), now)} ago`;
  return {
    head: parked ? "Waiting for your answer" : "Answered",
    age,
    parked,
    key: `${workItem.id}:${parked ? "open" : "answered"}:${shown.map(({ id }) => id).join(",")}`,
    questions: shown.map((question) => (parked ? openLine(question) : { id: question.id, asks: question.asks, by: "", grounds: "", options: [], chosen: null, answer: question.answer })),
  };
}

/** An open question as a form that takes its answer draws it: who asks where the record says, its grounds, each option with the mark "Default" on the question's default, and that default chosen. A default that names no option of its question chooses none. */
function openLine({ id, asks, grounds, by, options, default: taken, answer }: Question): QuestionLine {
  const fallback = options.findIndex(({ label }) => label === taken);
  return {
    id,
    asks,
    by: by ? `Asked by ${by}` : "",
    grounds: `Grounds: ${grounds}`,
    options: options.map(({ label, implies }) => ({ label, implies, mark: label === taken ? "Default" : "" })),
    chosen: fallback >= 0 ? fallback : null,
    answer,
  };
}

/** A question of the batch as the question screen draws it: as a park's form draws an open question (`openLine`), and whether it takes the person's own words under "Another answer", which a question whose answer sets the route or a stage's model does not, since a route and a model are each an option's label. */
export interface BatchQuestionLine extends QuestionLine {
  other: boolean;
}

/** A ready request as the question screen lists it (`questionScreen`). */
export interface ScreenRequest {
  request: number;
  /** When the request became ready, from the time the daemon first read the last of its open questions, as in "Handed over 12 min ago", or "Handed over" where the daemon sent no time. */
  head: string;
  /** What tells one drawing of the request from the next: it differs between two requests and two sets of their open questions. The screen draws a request again only where it differs, so a choice and a typed answer stay. */
  key: string;
  /** Each work item of the request that holds an open question of its batch, in the order they were made, with those questions in the order of its record. */
  workItems: { id: number; title: string; issue: string; questions: BatchQuestionLine[] }[];
}

/** The question screen (`questionScreen`). */
export interface QuestionScreen {
  /** The sentence that counts, as in "3 questions for 2 work items", or "No question waits for you." where no request is listed. */
  head: string;
  requests: ScreenRequest[];
}

/** The latest time the daemon first read an open question of the batch of a request's work items at, or null where it sent none: when the request became ready. */
function readyAt(workItems: readonly WorkItem[]): number | null {
  const times = workItems.flatMap((workItem) => openInBatch(questionsOf(workItem)).flatMap(({ since }) => (since === null ? [] : [since])));
  return times.length > 0 ? Math.max(...times) : null;
}

/** The ready requests of the work items given (`batch.ts#requestBatch`), the one that became ready first first (`readyAt`), and among those with no time the lower request first. */
export function readyRequests(workItems: readonly WorkItem[]): RequestBatch<WorkItem>[] {
  const requests = [...new Set(workItems.flatMap(({ request }) => (request === null || request === undefined ? [] : [request])))];
  const at = (batch: RequestBatch<WorkItem>): number => readyAt(batch.workItems) ?? Number.POSITIVE_INFINITY;
  return requests
    .map((request) => requestBatch(workItems, request))
    .filter((batch) => batch.ready)
    .sort((a, b) => at(a) - at(b) || a.request - b.request);
}

/** What the sidebar says beside "Questions": how many requests are ready with an open question, or nothing where none is. */
export function questionsCount(workItems: readonly WorkItem[]): string {
  const ready = readyRequests(workItems).length;
  return ready > 0 ? String(ready) : "";
}

/**
 * The question screen, from the work items the window holds: each ready
 * request (`readyRequests`) with each of its work items that holds an open
 * question of its batch, its title, its issue's number where it has one, and
 * each such question as a form draws an open one (`openLine`), its default
 * chosen. The head counts the open questions and the work items that hold
 * them across the requests listed. A request that is not ready is not
 * listed.
 */
export function questionScreen(workItems: readonly WorkItem[], now: number): QuestionScreen {
  const requests = readyRequests(workItems).map((batch): ScreenRequest => {
    const asking = batch.workItems.flatMap((workItem) => {
      const open = openInBatch(questionsOf(workItem));
      return open.length === 0 ? [] : [{ id: workItem.id, title: workItem.title, issue: issueMark(workItem)?.text ?? "", questions: open.map((question) => ({ ...openLine(question), other: (question.sets ?? null) === null })) }];
    });
    const at = readyAt(batch.workItems);
    return { request: batch.request, head: at === null ? "Handed over" : `Handed over ${ageOf(at, now)} ago`, key: `${String(batch.request)}:${asking.map(({ id, questions }) => `${String(id)}=${questions.map((question) => question.id).join(",")}`).join(";")}`, workItems: asking };
  });
  const questions = requests.reduce((count, { workItems: asking }) => count + asking.reduce((more, { questions: open }) => more + open.length, 0), 0);
  const asking = requests.reduce((count, { workItems: listed }) => count + listed.length, 0);
  return { head: questions === 0 ? "No question waits for you." : `${String(questions)} ${questions === 1 ? "question" : "questions"} for ${String(asking)} ${asking === 1 ? "work item" : "work items"}`, requests };
}

/**
 * The answers an `answerBatch` carries for a request of the screen, one for
 * each of its open questions: for the question at each place of each work
 * item, `choices` holds the index of the option chosen, "other" where the
 * person chose to give another answer, or null where they chose nothing,
 * and `typed` the words in its field for another answer, each as
 * `answersFor` reads them for one work item.
 */
export function batchAnswers(request: Pick<ScreenRequest, "workItems">, choices: readonly (readonly (number | "other" | null)[])[], typed: readonly (readonly string[])[]): { workItemId: number; questionId: number; answer: string }[] {
  return request.workItems.flatMap(({ id, questions }, place) => answersFor(questions, choices[place] ?? [], typed[place] ?? []).map(({ questionId, answer }) => ({ workItemId: id, questionId, answer })));
}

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

/** The section of a work item's view that lists the questions of its batch (`batchSection`). */
export interface BatchSection {
  /** "Waiting for your answers" while a question of the work item's batch stands open, and "Answered in the batch" afterwards. */
  head: string;
  waiting: boolean;
  /** The request "Answer the questions" opens the question screen at, or null where the section holds no such button: once the questions are answered, and while the request is not ready, which the screen does not list. */
  opens: number | null;
  /** Each question with its answer, or null while it stands open. The section holds no field: the screen takes the answers. */
  questions: { id: number; asks: string; answer: string | null }[];
}

/**
 * The section of a work item's view that lists the questions of its batch:
 * while one of them stands open, the open ones, with no field, and the
 * request to open the question screen at where the request is ready
 * (`batchWait`, read from `workItems`, the work items the window holds);
 * afterwards each answered question with its answer, until the look holds
 * that question as answered for the work item, as a park's section lists
 * its answers (`askedSection`). Null once the look holds each as answered,
 * and for a work item that holds no question of the batch.
 */
export function batchSection(workItem: WorkItem, workItems: readonly WorkItem[], look: Look | null): BatchSection | null {
  const asked = questionsOf(workItem).filter(inBatch);
  const open = openInBatch(asked);
  if (open.length > 0) return { head: "Waiting for your answers", waiting: true, opens: batchWait(workItem, workItems)?.ready ? (workItem.request ?? null) : null, questions: open.map(({ id, asks }) => ({ id, asks, answer: null })) };
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? questionsOf(before).flatMap(({ id, answer }) => (answer === null ? [] : [id])) : []);
  const shown = asked.filter(({ id }) => !seen.has(id));
  return shown.length === 0 ? null : { head: "Answered in the batch", waiting: false, opens: null, questions: shown.map(({ id, asks, answer }) => ({ id, asks, answer })) };
}

/**
 * What a key pressed on the question screen does: "send" sends the answers
 * of the request the keyboard stands in, "next" moves the keyboard to the
 * next question, and null leaves the key to the page. Return with the
 * Command key, or with Control on a keyboard without it (`mac`), and no
 * other modifier sends. Return with no modifier in a field for another
 * answer (`on` `field`) moves on, and so does Tab with no modifier on an
 * option (`on` `option`); Tab on "Another answer" (`on` `other`) is the
 * page's, so it reaches that answer's field. During a composition no key is
 * the screen's: the event says so, or its key code is 229, the code of a
 * key the input source took, so the field keeps what was composed.
 */
export function questionKey(key: { key: string; shift: boolean; ctrl: boolean; alt: boolean; meta: boolean; isComposing: boolean; keyCode: number }, on: "option" | "other" | "field" | null, mac: boolean): "send" | "next" | null {
  if (key.isComposing || key.keyCode === 229) return null;
  const command = mac ? key.meta && !key.ctrl : key.ctrl && !key.meta;
  if (key.key === "Enter" && command && !key.shift && !key.alt) return "send";
  const plain = !key.meta && !key.ctrl && !key.alt && !key.shift;
  if (!plain) return null;
  if (key.key === "Enter" && on === "field") return "next";
  return key.key === "Tab" && on === "option" ? "next" : null;
}

/**
 * The answers an `answerQuestions` carries, one for each question of the
 * section: for the question at each place, `choices` holds the index of the
 * option the person chose, "other" where they chose to give another answer,
 * or null where they chose nothing, and `typed` the words in its field for
 * another answer. An option gives its label, "other" the words as typed,
 * and nothing chosen, or a choice that names no option, an empty answer,
 * which the daemon refuses with the question's number.
 */
export function answersFor(questions: readonly Pick<QuestionLine, "id" | "options">[], choices: readonly (number | "other" | null)[], typed: readonly string[]): { questionId: number; answer: string }[] {
  return questions.map(({ id, options }, place) => {
    const choice = choices[place] ?? null;
    return { questionId: id, answer: choice === "other" ? (typed[place] ?? "") : choice === null ? "" : (options[choice]?.label ?? "") };
  });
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
 * none, since nothing the window held says when it lapsed. None is given for
 * a work item whose notifications are muted, nor for `inFront`, the work
 * item whose view is in front of a focused window.
 */
export function lapseNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  const held = new Set(before.filter((workItem) => workItem.inspection?.state === "cleared").map((workItem) => workItem.id));
  return workItems
    .filter((workItem) => workItem.inspection?.state === "lapsed" && held.has(workItem.id) && !workItem.muted && workItem.id !== inFront)
    .map((workItem) => ({ workItemId: workItem.id, title: workItem.title, body: INSPECTION_LAPSED }));
}

/**
 * The notifications for the work items whose pull request made their lines
 * begin to wait or finish since the window's lists were `before`: one for
 * each of `workItems` whose line takes its state from its pull request
 * (`pullRequestLine`, with the pane of `sessions` the line reads), where
 * that state is waiting or finished and is not the state the work item's
 * pull request gave in `before`, the work items and the archived ones the
 * window held. A pull request that opens is one that finishes. It is titled
 * with the work item's title and says what a pane's notification says.
 * None is given while the inspection the branch's head holds lapsed, since the
 * inspection gives the line then and raised its own notification when it lapsed
 * (`lapseNotifications`). None is given for a work item whose notifications are muted, nor for
 * `inFront`, the work item whose view is in front of a focused window. An
 * archived work item is not among `workItems`, so none is given for one.
 */
export function pullRequestNotifications(before: readonly WorkItem[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], inFront: number | undefined): { workItemId: number; title: string; body: string }[] {
  return workItems
    .filter((workItem) => !workItem.muted && workItem.id !== inFront)
    .flatMap((workItem) => {
      const line = pullRequestLine(workItem, lineSession(workItem, sessions, paneKinds)?.state ?? null);
      if (line === null || line.state === "working") return [];
      const earlier = before.find((item) => item.id === workItem.id);
      const was = earlier ? pullRequestOf(earlier) : null;
      return was !== null && pullRequestSays(was).state === line.state ? [] : [{ workItemId: workItem.id, title: workItem.title, body: stateHeading(line.state) }];
    });
}

/** The name of a work item's repository: the one the daemon sends, or the last part of the repository's folder for a daemon of an earlier build, which sends none. */
export function repoNameOf(workItem: WorkItem): string {
  return (workItem.repoName as string | undefined) ?? workItem.repo.split("/").filter(Boolean).at(-1) ?? workItem.repo;
}

/**
 * What the status line says of the daemon in place of its state: that the
 * daemon is of another build than the one the app would start, with the
 * menu's entry that replaces it, or nothing. `otherBuild` is the main
 * process's answer (src/shared/ipc.ts, `DaemonConnection`), the sentence's
 * one source.
 */
export function daemonNotice(otherBuild: boolean): string {
  return otherBuild ? `Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it.` : "";
}

/** What the window shows where a request's refusal goes, in place of the daemon's sentence, where the daemon does not know the request. The daemon's own sentence names the request's type and no entry of a menu, since the phone speaks the same protocol. */
export const UNKNOWN_REQUEST_SAYS = `Owlery's background process is from another build and does not know this request. Choose "Restart Daemon…" from the menu to replace it.`;
/** What the window shows where a request's refusal goes, once the wait of `answerWaits` ended a request the daemon has not answered. */
export const NOT_ANSWERED_SAYS = `Owlery's background process is from another build and has not answered. Choose "Restart Daemon…" from the menu to replace it.`;
/** How long the window waits for the answer to a request, against a daemon whose `ready` holds no `answersUnknown`. It is the time the daemon gives a silent pane before the window says it waits (src/daemon/daemon-panes.ts, `SILENT_START_MS`). */
export const ANSWER_WAIT_MS = 10_000;

/** The sentence the window shows for a refusal: its own, which names "Restart Daemon…", where the daemon said it does not know the request (`unknown`), and the daemon's otherwise. */
export function refusalSays(refusal: { message: string; unknown?: true }): string {
  return refusal.unknown === true ? UNKNOWN_REQUEST_SAYS : refusal.message;
}

/** What the waits of `answerWaits` do in the window around them. */
export interface AnswerWaitsWorld {
  /** Runs `run` after `ms`, and gives what stops it. */
  after(ms: number, run: () => void): () => void;
  /** Takes the refusal a wait that ended made, which the window hands on as the daemon's own (src/renderer/renderer.ts, `onMessage`). */
  refuse(error: Extract<ServerMessage, { type: "error" }>): void;
}

/** The waits on the daemon's answers, told of each request the window sends and of each message the daemon sends. */
export interface AnswerWaits {
  /** Takes the daemon's `ready`. Against one that holds no `answersUnknown`, each request sent from then on but a creation has a wait. */
  ready(message: { answersUnknown?: true }): void;
  /** Takes a message the window sent. A request is one that carries a numeric `requestId`. */
  sent(message: ClientMessage): void;
  /** Takes a message of the daemon. One that names a request with a wait ends that wait. */
  answered(message: ServerMessage): void;
}

/**
 * The waits that end a request a daemon of an earlier build leaves open. A
 * daemon whose `ready` holds `answersUnknown` answers each request, a
 * refusal among the answers, so against it no request has a wait. Against
 * one whose `ready` holds none, each request but a creation has a wait of
 * `ANSWER_WAIT_MS`: an answer that names the request before it is over
 * ends it, and otherwise it ends the request as a refusal that says
 * `NOT_ANSWERED_SAYS`, once. An answer that comes after it is the window's
 * to take as an answer to a request it no longer waits for. A creation
 * (`createWorkItem`) has no wait: every daemon from 0.0.2 on knows it and
 * answers it by its id, after a fetch of the base and a copy of the included
 * paths that can outlast the wait, and a refusal before that answer would
 * turn the form's Create button back on while the daemon still creates, so
 * a second press would make a second work item. Nothing is armed before
 * the daemon's `ready`.
 */
export function answerWaits(world: AnswerWaitsWorld): AnswerWaits {
  let armed = false;
  /** What stops each wait under way, by its request's id. */
  const open = new Map<number, () => void>();
  const requestOf = (message: object): number | undefined => {
    const { requestId } = message as { requestId?: unknown };
    return typeof requestId === "number" ? requestId : undefined;
  };
  return {
    ready(message) {
      armed = message.answersUnknown !== true;
    },
    sent(message) {
      const requestId = requestOf(message);
      if (!armed || requestId === undefined || message.type === "createWorkItem" || open.has(requestId)) return;
      const stop = world.after(ANSWER_WAIT_MS, () => {
        if (!open.delete(requestId)) return;
        world.refuse({ type: "error", requestId, message: NOT_ANSWERED_SAYS });
      });
      open.set(requestId, stop);
    },
    answered(message) {
      const requestId = requestOf(message);
      if (requestId === undefined) return;
      open.get(requestId)?.();
      open.delete(requestId);
    },
  };
}

/**
 * What the status line says in place of the daemon's state, or nothing: the
 * window's own notice first, then what there is to say of the daemon
 * (`daemonNotice`), then what the daemon said of a `repositories.json` it
 * could not read and kept aside, then what the daemon's adapter said of its
 * agent, such as that the installed one is older than the oldest version
 * checked. The kept file stands before the agent's notice because it names a
 * loss a person can still undo, and after the other build's because the
 * restart that notice asks for changes which daemon reads the file. `store`
 * is null where the daemon read its file, and `agent` where the adapter said
 * nothing.
 */
export function statusNotice(own: string, daemon: string, store: string | null, agent: string | null): string {
  return own || daemon || store || agent || "";
}

/**
 * The repositories and the archived work items of a `ready` or an `inbox`.
 * A daemon of a build before the repositories sends neither list and
 * answers none of the messages that came with them: the window then holds
 * no repository. Such a daemon wrote no build into its `daemon.json`
 * either, so the main process answers that it is of another build, and
 * `daemonNotice` gives the sentence for it.
 */
export function daemonLists(message: { repositories?: Repository[]; archived?: WorkItem[] }): { repositories: Repository[]; archived: WorkItem[] } {
  if (message.repositories === undefined) return { repositories: [], archived: [] };
  return { repositories: message.repositories, archived: message.archived ?? [] };
}

export interface SidebarRepository {
  id: number;
  /** The repository's folder, which tells two repositories of one name apart. */
  repo: string;
  name: string;
  /** The one character the sidebar shows before the name, or null where a person set none. */
  icon: string | null;
  /** How many work items are listed under it, in its groups and out of them: those the search and the filter leave. */
  count: number;
  /** Its work items that stand in no group of its own, each with the places of its title that match what is typed. */
  entries: (Entry & { marks: [number, number][] })[];
  /** Its groups, in the order they were made, each with the work items that stand in it. */
  groups: { id: number; name: string; entries: SidebarRepository["entries"] }[];
  /** The version of Owlery whose pull request check the repository's workflow fetches, where the daemon read it older than its own, or null. The row then holds the button `checkButton` names. */
  olderCheck: string | null;
  /** The folder of the root in the earlier form the daemon read in the repository's main checkout, or null. The row then holds the button `earlierButton` names. */
  earlier: string | null;
}

/**
 * The sidebar's repositories: each repository the daemon keeps that is not
 * hidden, in the daemon's order, with the work items that name it by its id
 * and that the search and the filter leave. Its ungrouped work items come
 * first, and then each of its groups with its own, in the order the groups
 * were made, a group with no work item among them. In each of those lists
 * the pinned ones stand first, and each part is in the order given. A work
 * item whose group its repository does not hold is among the ungrouped. A
 * repository with no work item is listed. While a search is typed or a
 * state is chosen, a repository none of whose work items is left is not,
 * and neither is a group none of whose work items is left. The window makes
 * up no repository: a work item whose repository the daemon did not send is
 * under none. Each carries the version of its older check and its root in
 * the earlier form as the daemon sent them, and null where the daemon sent
 * none: the window compares no versions and reads no folder itself.
 */
export function sidebarTree(repositories: readonly Repository[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], query = "", state: StateFilter = "all"): SidebarRepository[] {
  const left = matchWorkItems(workItemEntries(workItems, sessions, paneKinds), query, state);
  const narrowing = query !== "" || state !== "all";
  return repositories
    .filter((repository) => !repository.hidden)
    .map((repository) => {
      const own = left.filter((entry) => entry.workItem.repoId === repository.id);
      const listed = (entries: typeof own) => pinnedFirst(entries).map((entry) => ({ ...entry, marks: markRanges(entry.line.title, query) }));
      const groups = repository.groups.map(({ id, name }) => ({ id, name, entries: listed(own.filter((entry) => entry.workItem.groupId === id)) })).filter((group) => !narrowing || group.entries.length > 0);
      const entries = listed(own.filter((entry) => !repository.groups.some((group) => group.id === entry.workItem.groupId)));
      return { id: repository.id, repo: repository.folder, name: repository.name, icon: repository.icon, count: own.length, entries, groups, olderCheck: recordsOf(repository)?.olderCheck ?? null, earlier: recordsOf(repository)?.earlier ?? null };
    })
    .filter((repository) => !narrowing || repository.count > 0);
}

/** The repositories the sidebar does not list, in the daemon's order, and what the button under the sidebar's repositories says of them: how many they are, or nothing where none is hidden. */
export function hiddenRepositories(repositories: readonly Repository[]): { says: string; hidden: Repository[] } {
  const hidden = repositories.filter((repository) => repository.hidden);
  return { says: hidden.length === 0 ? "" : hidden.length === 1 ? "1 hidden repository" : `${hidden.length} hidden repositories`, hidden };
}

/** The sessions a dialog names before an act that ends them: the lines of those that run, which end, and the lines of those that wait for the machine, which leave the queue. */
export interface SessionsNamed {
  running: string[];
  queued: string[];
}

/** One section of a session dialog: its head and its lines. */
export interface SessionSection {
  caption: string;
  lines: string[];
}

/** The sections a session dialog draws, the running sessions first, and none for a kind that holds no line. Each head stands here and nowhere else. */
export function sessionSections(named: SessionsNamed): SessionSection[] {
  return [
    { caption: "Running sessions that end", lines: named.running },
    { caption: "Sessions waiting for the machine that leave the queue", lines: named.queued },
  ].filter(({ lines }) => lines.length > 0);
}

/** Whether two lists hold the same values in the same places, each pair compared by `Object.is`: a dialog's part drawn from one of them is drawn from the other too, so it needs no drawing anew. A list that holds the other and more is not the same. */
export function sameValues(last: readonly unknown[], next: readonly unknown[]): boolean {
  return last.length === next.length && last.every((value, at) => Object.is(value, next[at]));
}

/** What a repository's removal takes off Owlery's lists and ends, as its dialog names it: the work items, each by its title, and the sessions that run or wait for the machine, each by a line of words and, in `running`, by its id. */
export interface Removal {
  workItems: { id: number; title: string; archived: boolean }[];
  sessions: SessionsNamed;
  running: Running;
}

/**
 * What removing a repository takes with it: every work item the repository
 * holds, the archived after the others, and every session of one of them
 * that runs or waits for the machine. A pane runs while its process is
 * alive, and is named by its tab's label and its work item. A headless
 * session runs while it is working and waits while it is queued, and is
 * named by its stage (`sessionName`) and its work item among the sessions
 * of its kind. `running` is what the removal sends the daemon, the ids of
 * both kinds, so the daemon ends the sessions the person was told of and no
 * other.
 */
export function removalOf(repository: Repository, workItems: readonly WorkItem[], archived: readonly WorkItem[], sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): Removal {
  const held = [...workItems, ...archived].filter((workItem) => workItem.repoId === repository.id);
  const running = held.map((workItem) => ({ workItem, ...runningIn(workItem, sessions, headless, paneKinds) }));
  const panes = running.flatMap(({ workItem, panes }) => panes.map(({ id, label }) => ({ id, says: `${label} in ${workItem.title}` })));
  const working = running.flatMap(({ workItem, working }) => working.map(({ id, name }) => ({ id, says: `${name} in ${workItem.title}` })));
  const queued = running.flatMap(({ workItem, queued }) => queued.map(({ id, name }) => ({ id, says: `${name} in ${workItem.title}` })));
  return {
    workItems: held.map((workItem) => ({ id: workItem.id, title: workItem.title, archived: workItem.archivedAt !== null })),
    sessions: { running: [...panes, ...working].map(({ says }) => says), queued: queued.map(({ says }) => says) },
    running: { panes: panes.map(({ id }) => id), headless: [...working, ...queued].map(({ id }) => id) },
  };
}

/** Whether a headless session runs for whoever would end it, or names the account it runs under: one that works, and one that waits for the machine, which starts once a place frees. */
function headlessRuns(session: HeadlessInfo): boolean {
  return session.state === "working" || session.state === "queued";
}

/** How a session of a pair is named where no stage of its chain names it: the role and the stage of the pair, so the crafter's build and its fix pass read apart. */
const ROLE_STAGE_SAYS: Record<PairKey, string> = {
  "framer at frame": "Framer, frame",
  "crafter at build": "Crafter, build",
  "proofer at round": "Proofer, round",
  "crafter at fix-pass": "Crafter, fix pass",
  "inspector at inspection": "Inspector, verdict",
  "orchestrator at judgment": "Orchestrator, judgment",
};

/**
 * The words that name a headless session of `workItem` where the window
 * lists it outside the daemon's chain's own list: the stage of the work
 * item's chain the session runs, as in "Proofer, round 2"; where the chain
 * holds no stage of it, as between the `machine` that queues a stage and
 * the `inbox` that carries it, its role and stage, as in "Proofer, round";
 * and for a session with no role, which only a daemon before release 0.0.5
 * started, its number, as in "Session 3". It is never the prompt, which is
 * the stage's whole prompt.
 */
export function sessionName(info: HeadlessInfo, workItem: WorkItem | undefined): string {
  const stage = workItem ? chainOf(workItem)?.stages.find((each) => each.headlessId === info.id) : undefined;
  if (stage) return STAGES[stage.kind].short(stage.round);
  return info.role ? ROLE_STAGE_SAYS[pairKey(info.role)] : `Session ${info.id}`;
}

/** The sessions of one work item that run or wait: its panes whose process is alive, each with its tab's label, its headless sessions that are working, and apart from them those that wait for the machine, each with its name (`sessionName`). */
function runningIn(workItem: WorkItem, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): { panes: { id: number; label: string }[]; working: { id: number; name: string }[]; queued: { id: number; name: string }[] } {
  const tabs = paneTabs(workItem, sessions);
  const inState = (state: HeadlessInfo["state"]): { id: number; name: string }[] => headless.filter((session) => session.workItemId === workItem.id && session.state === state).map((session) => ({ id: session.id, name: sessionName(session, workItem) }));
  return {
    panes: tabs.filter((tab) => tab.alive).map((tab) => ({ id: tab.id, label: tabLabel(tab, tabs, paneKinds, workItem.setup?.paneId ?? null) })),
    working: inState("working"),
    queued: inState("queued"),
  };
}

/**
 * What archiving a work item ends: each of its running sessions, and apart
 * from them each of its sessions that wait for the machine, as the dialog
 * before the archive names them, a pane by its tab's label and a headless
 * session by its stage (`sessionName`). `running` is what the archive sends
 * the daemon, the ids of both kinds, so the daemon ends the sessions the
 * person was told of and no other. Where it names none, the archive asks
 * nothing first.
 */
export function archivalOf(workItem: WorkItem, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): { sessions: SessionsNamed; running: Running } {
  const { panes, working, queued } = runningIn(workItem, sessions, headless, paneKinds);
  return {
    sessions: { running: [...panes.map(({ label }) => label), ...working.map(({ name }) => name)], queued: queued.map(({ name }) => name) },
    running: { panes: panes.map(({ id }) => id), headless: [...working, ...queued].map(({ id }) => id) },
  };
}

/** The words of the dialog that asks before the daemon ends, for a restart or for a complete quit: its head, what ends and what stays, and the button that ends it. */
export function daemonEnding(chosen: DaemonEnd): { head: string; says: string; button: string } {
  if (chosen === "restart") {
    return {
      head: "Restart the daemon",
      says: "A restart ends every running session and starts Owlery's background process again, from this build. The panes' tabs and what the chain's sessions answered go with the old process. Work items, their folders and their branches stay as they are.",
      button: "Restart",
    };
  }
  return {
    head: "Quit Owlery completely",
    says: "This ends every running session, stops Owlery's background process and quits Owlery. The panes' tabs and what the chain's sessions answered go with the process. Work items, their folders and their branches stay as they are.",
    button: "Quit",
  };
}

/**
 * Every session the window holds that runs or waits for the machine, as the
 * dialog that asks before the daemon ends names it: each live pane, then
 * each headless session that works, and apart from them each headless
 * session that waits. A session of a work item the window lists, archived
 * or not, reads as a repository's removal names it (`removalOf`). A live
 * pane of no listed work item reads as its kind's label alone, after the
 * others, and a headless session of none by its name alone (`sessionName`),
 * after those of its kind. The daemon's end carries no list: it ends what
 * runs at that moment.
 */
export function runningSessions(workItems: readonly WorkItem[], archived: readonly WorkItem[], sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], paneKinds: readonly PaneKindInfo[]): SessionsNamed {
  const listed = [...workItems, ...archived];
  const running = listed.map((workItem) => ({ workItem, ...runningIn(workItem, sessions, headless, paneKinds) }));
  const known = new Set(listed.map((workItem) => workItem.id));
  const unlisted = (state: HeadlessInfo["state"]): string[] => headless.filter((session) => session.state === state && !known.has(session.workItemId)).map((session) => sessionName(session, undefined));
  return {
    running: [
      ...running.flatMap(({ workItem, panes }) => panes.map(({ label }) => `${label} in ${workItem.title}`)),
      ...sessions.filter((session) => session.alive && (session.workItemId === null || !known.has(session.workItemId))).map((session) => tabLabel(session, [session], paneKinds)),
      ...running.flatMap(({ workItem, working }) => working.map(({ name }) => `${name} in ${workItem.title}`)),
      ...unlisted("working"),
    ],
    queued: [...running.flatMap(({ workItem, queued }) => queued.map(({ name }) => `${name} in ${workItem.title}`)), ...unlisted("queued")],
  };
}

/** One entry of a loss list: a commit by its short hash and its subject, or a path, the branch's name among them. */
export type LossRow = { hash: string; subject: string } | { path: string };

/** One kind of thing a loss names, as a dialog draws it: its heading with its count, a row for each entry the loss lists, and how many more there are where the daemon cut the list, or nothing. */
export interface LossSection {
  caption: string;
  rows: LossRow[];
  more: string;
}

/**
 * What a dialog names of a loss, a section for each kind the loss holds
 * something of, in this order: the branch and the folder a delete removes,
 * which its heading names; the commits nothing else holds, each by its hash
 * and its subject; the tracked files with a change that is not committed;
 * the untracked files; and the ignored files and folders, which a removal
 * of the folder takes with it. The heading of each of the four last kinds
 * counts what the loss counts, the entries the daemon left out among them,
 * and counts one in the singular.
 */
export function lossSections(loss: WorkItemLoss): LossSection[] {
  const section = (caption: string, rows: LossRow[], count: number): LossSection[] => (rows.length === 0 ? [] : [{ caption, rows, more: count > rows.length ? `and ${count - rows.length} more` : "" }]);
  const paths = (listed: readonly string[]): LossRow[] => listed.map((path) => ({ path }));
  const removed = paths([...(loss.branch === null ? [] : [loss.branch]), ...(loss.worktree === null ? [] : [loss.worktree])]);
  const removedHead = loss.branch === null ? "The folder removed from disk" : loss.worktree === null ? "The branch removed from disk" : "The branch and the folder removed from disk";
  return [
    ...section(removedHead, removed, removed.length),
    ...section(
      counted(loss.commitCount, "commit no other branch, no remote and no tag holds", "commits no other branch, no remote and no tag holds"),
      loss.commits.map(({ hash, subject }) => ({ hash, subject })),
      loss.commitCount,
    ),
    ...section(counted(loss.uncommittedCount, "file with changes that are not committed", "files with changes that are not committed"), paths(loss.uncommitted), loss.uncommittedCount),
    ...section(counted(loss.untrackedCount, "untracked file", "untracked files"), paths(loss.untracked), loss.untrackedCount),
    ...section(counted(loss.ignoredCount, "ignored file or folder, which goes with the folder", "ignored files and folders, which go with the folder"), paths(loss.ignored), loss.ignoredCount),
  ];
}

/**
 * What the delete dialog says before its lists, of the loss the daemon
 * answered with, or of none while the answer is awaited: why the delete
 * cannot run, that work would be lost, that the folder stays where git reads
 * nothing in the repository's folder, or what the delete removes, the local
 * branch only where the loss names one. Where the delete can run, and the
 * work item's branch is one Owlery did not make (`keptBranch`), it then says
 * that the branch stays.
 */
export function deleteSays(loss: WorkItemLoss | null, workItem?: Pick<WorkItem, "branch" | "ownsBranch">): string {
  if (loss === null) return "Reading what a delete would remove.";
  if (loss.blocked !== null) return loss.blocked;
  if (loss.unreachable) return "Git reads nothing in the repository's folder. A delete takes the work item off Owlery's lists, and its folder stays on disk.";
  const kept = workItem === undefined ? null : keptBranch(workItem);
  const stays = kept === null ? "" : ` The branch ${kept} stays, since Owlery did not make it.`;
  if (losesWork(loss)) return `A delete would lose the work named below. It runs only with Force delete checked.${stays}`;
  return `${loss.branch === null ? "A delete removes the work item's worktree" : "A delete removes the work item's worktree and its local branch"}, and takes the work item off Owlery's lists.${stays}`;
}

/** The work item's branch where a delete leaves it, since Owlery did not make it, or null where the work item has none or Owlery made it. A daemon of an earlier build sends no `ownsBranch`, and made every work item's branch. */
function keptBranch(workItem: Pick<WorkItem, "branch" | "ownsBranch">): string | null {
  return workItem.ownsBranch === false ? workItem.branch : null;
}

/**
 * The delete dialog's two controls, for the loss the daemon answered with,
 * or for none while the answer is awaited, and for whether "Force delete"
 * is checked. The checkbox is shown where the delete would lose work. The
 * "Delete" button is off until the loss has arrived, while the delete is
 * blocked, and while work would be lost and the checkbox is not checked.
 */
export function deleteChoice(loss: WorkItemLoss | null, force: boolean): { forceShown: boolean; enabled: boolean } {
  if (loss === null) return { forceShown: false, enabled: false };
  const loses = losesWork(loss);
  return { forceShown: loses, enabled: loss.blocked === null && (!loses || force) };
}

/**
 * The controls of a repository's removal dialog and what it says, for how
 * many work items the repository holds, for its two choices, "Also delete
 * the work items' worktrees, and the local branches Owlery made" and "Also move the
 * repository's folder to the Trash", for the loss of each work item as far
 * as the daemon has answered, and for whether "Force delete" is checked.
 *
 * The first choice is shown where the repository holds a work item. The
 * Trash's choice can be taken where it holds none or the first is taken: a
 * linked worktree of a repository that moved to the Trash no longer works.
 * Where the work items are deleted, "Force delete" is shown where one of
 * them would lose work, and "Remove" is off until every loss has arrived,
 * while one is blocked, and while one would lose work and the checkbox is
 * not checked.
 */
export function removalChoice(workItems: number, deletes: boolean, trash: boolean, losses: readonly (WorkItemLoss | undefined)[], force: boolean): { deleteShown: boolean; trashEnabled: boolean; forceShown: boolean; enabled: boolean; says: string } {
  const trashEnabled = workItems === 0 || deletes;
  const trashes = trash && trashEnabled;
  const loses = deletes && losses.some((loss) => loss !== undefined && losesWork(loss));
  const lists = workItems === 0 ? "Owlery will no longer list the repository." : "Owlery will no longer list the repository or its work items.";
  const says = deletes
    ? trashes
      ? `${lists} Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below, and the repository's folder then moves to the Trash, whole. Nothing on a remote is removed.`
      : `${lists} Each work item's worktree, and the local branch Owlery made for it, are deleted, as named below. The repository's folder stays, and nothing on a remote is removed.`
    : trashes
      ? `${lists} Its folder moves to the Trash, whole, and nothing in it is erased.`
      : "Owlery will no longer list the repository or its work items. Nothing on disk is removed: the repository's folder, each worktree's folder and each branch stay where they are.";
  return {
    deleteShown: workItems > 0,
    trashEnabled,
    forceShown: loses,
    enabled: !deletes || (losses.every((loss) => loss !== undefined && loss.blocked === null) && (!loses || force)),
    says,
  };
}

/** What a removal that deletes its work items sends beside what it names: the stamp of each work item's loss as the dialog showed it, by the work item's id, and whether the person checked "Force delete". */
export function deletionOf(workItemIds: readonly number[], losses: ReadonlyMap<number, WorkItemLoss>, force: boolean): { stamps: Record<number, string>; force: boolean } {
  const stamps: Record<number, string> = {};
  for (const id of workItemIds) {
    const loss = losses.get(id);
    if (loss !== undefined) stamps[id] = loss.stamp;
  }
  return { stamps, force };
}

/** A repository's archived work items as its archived screen lists them: the one archived last first, and two archived at one time in the order given. */
export function archivedIn(repositoryId: number, archived: readonly WorkItem[]): WorkItem[] {
  return archived.filter((workItem) => workItem.repoId === repositoryId).sort((a, b) => (b.archivedAt ?? 0) - (a.archivedAt ?? 0));
}

/** The head of the screen that lists a repository's archived work items. */
export function archivedHead(repositoryName: string): string {
  return `Archived in ${repositoryName}`;
}

/**
 * The history screen's lines: the work items whose agent finished, the
 * pinned ones first, and among the pinned and among the others the one that
 * finished last first. Two that finished at one time keep the order given,
 * and one whose time the daemon did not send stands last.
 */
export function historyLines<E extends { workItem: WorkItem; line: InboxLine; session: SessionInfo | undefined }>(entries: readonly E[]): E[] {
  const since = (entry: E) => entry.session?.stateSince ?? Number.NEGATIVE_INFINITY;
  return pinnedFirst(entries.filter((entry) => entry.line.state === "finished").sort((a, b) => (since(a) === since(b) ? 0 : since(b) > since(a) ? 1 : -1)));
}

/**
 * The places in `text` where what is typed stands, in any case of letters:
 * each a start and an end, in order, and none over another. Nothing where
 * nothing is typed.
 */
export function markRanges(text: string, query: string): [number, number][] {
  const ranges: [number, number][] = [];
  if (query === "") return ranges;
  const typed = query.toLowerCase();
  for (let at = 0; at + query.length <= text.length; ) {
    if (text.slice(at, at + query.length).toLowerCase() === typed) {
      ranges.push([at, at + query.length]);
      at += query.length;
    } else {
      at += 1;
    }
  }
  return ranges;
}

/** What the filter shows: every state, one agent state, the work items with no state, or the work items with a decision made without asking that the person may still act on. */
export type StateFilter = "all" | AgentState | "none" | "decided";

/** The filter's choices: "All", the heading of each of the inbox's groups, in their order, and last the head the decisions are listed under. */
export function filterChoices(): { value: StateFilter; label: string }[] {
  return [{ value: "all", label: "All" }, ...[...STATES_BY_URGENCY, null].map((state) => ({ value: state ?? ("none" as const), label: stateHeading(state) })), { value: "decided", label: DECISIONS_HEAD }];
}

/** The label of a choice of the filter, as `filterChoices` names it. */
function filterLabel(state: StateFilter): string {
  return filterChoices().find((choice) => choice.value === state)?.label ?? state;
}

/**
 * The sidebar's filter as its control marks it: on while a state other than
 * All is chosen or a search is typed, and saying to a pointer the state it
 * shows and what is typed.
 */
export function filterMark(query: string, state: StateFilter): { on: boolean; says: string } {
  const says = `Showing: ${filterLabel(state)}`;
  return { on: query !== "" || state !== "all", says: query === "" ? says : `${says}, matching "${query}"` };
}

/**
 * The work items a search and a filter leave, in the order given: those
 * whose title, branch or repository's name holds what is typed, and whose
 * line is in the state chosen. Where the decisions are chosen, the filter
 * leaves the work items that hold a decision whose state is `decided` or
 * `reversed`, whatever their lines' states: one the person may reverse, or
 * a reversal no stage has taken in. A work item whose pull request merged
 * is not among them.
 */
export function matchWorkItems<E extends { workItem: WorkItem; line: InboxLine }>(entries: readonly E[], query: string, state: StateFilter): E[] {
  return entries.filter(({ workItem, line }) => {
    if (state === "decided") {
      if (mergedWorkItem(workItem) || !decisionsOf(workItem).some((decision) => decision.state === "decided" || decision.state === "reversed")) return false;
    } else if (state !== "all" && (line.state ?? "none") !== state) return false;
    return query === "" || [workItem.title, ...(workItem.branch === null ? [] : [workItem.branch]), repoNameOf(workItem)].some((text) => markRanges(text, query).length > 0);
  });
}

/** How many work items a search leaves, of how many, as the search field says it. */
export function matchCount(matched: number, total: number): string {
  return `${matched} of ${total}`;
}

/** The same in words, as the head of a list says it. */
export function matchSentence(matched: number, total: number, query: string): string {
  return `${matchCount(matched, total)} ${total === 1 ? "work item matches" : "work items match"} "${query}" in title, branch or repository`;
}

/**
 * What a list says in place of its lines, `total` being the screen's work
 * items and `shown` the ones a search and a filter leave: nothing where it
 * has a line.
 */
export function emptyList(screen: "inbox" | "history" | "archived", total: number, shown: number): string {
  if (shown > 0) return "";
  if (total > 0) return "No work item matches.";
  return { inbox: "No work items yet.", history: "Nothing has finished yet.", archived: "No work item of this repository is archived." }[screen];
}

/** The button under the sentence of the empty sidebar, which chooses All in the filter and empties the search field. */
export const SHOW_EVERY_WORK_ITEM = "Show every work item";

/**
 * What the sidebar says in place of its repositories, `listed` being how
 * many it lists: what narrows it, and how many repositories the daemon keeps
 * that are not hidden. Nothing where nothing narrows it, where it lists a
 * repository, and where every repository is hidden, which the button of the
 * hidden repositories says.
 */
export function emptySidebar(repositories: readonly Repository[], listed: number, query: string, state: StateFilter): string {
  const kept = repositories.filter((repository) => !repository.hidden).length;
  if ((query === "" && state === "all") || listed > 0 || kept === 0) return "";
  const what = query === "" ? `No work item stands under "${filterLabel(state)}"` : state === "all" ? `No work item matches "${query}"` : `No work item under "${filterLabel(state)}" matches "${query}"`;
  return `${what}, ${kept === 1 ? "so the sidebar does not list its repository" : `so the sidebar lists none of its ${kept} repositories`}.`;
}

/** What changed of a work item's inspection since the look: an inspection cleared, or an inspection lapsed. */
export type InspectionSince = "cleared" | "lapsed";

export interface Change {
  workItem: WorkItem;
  /** The work item's line as the lists now give it. */
  line: InboxLine;
  /** The pane whose state that line reads where the work item is not parked. The age the summary's line says is counted as `lineSince` gives it, with `waits`. */
  session: SessionInfo | undefined;
  /** What the work item's request gives its line (`batchWait`), where it gives anything. */
  waits?: BatchWait;
  /** What changed, opening with the inspection where it cleared or lapsed since the look, and with the present state otherwise. */
  sentence: string;
  /** How many decisions made without asking the work item holds that the look does not hold for it. */
  decided: number;
  /** Whether its inspection cleared or lapsed since the look (`inspectionSinceLook`), or null where neither. */
  inspectionSince: InspectionSince | null;
}

/** Each agent state as a change's sentence opens with it. */
const STATE_IN_CHANGE: Record<AgentState, string> = { waiting: "Needs you.", working: "Is working.", finished: "Finished." };

/** How many decisions were made without asking, as a change's sentence and the summary's sentence end with it. */
function madeWithoutAsking(decided: number): string {
  return `${decided} ${decided === 1 ? "decision" : "decisions"} made without asking.`;
}

/**
 * What changed of a work item's inspection between the look, `before` being the
 * look's copy of the work item or undefined where the look does not hold it,
 * and the present work item. An inspection cleared where the present inspection holds
 * and the look did not hold the work item `cleared` at the same commit, and
 * it lapsed where the present inspection lapsed and the look did not hold the
 * work item `lapsed` at the same commit. A work item the look does not hold
 * counts its inspection as since the look. Null where neither: where the present
 * work item has no inspection, where either side carries no `inspection`, which says
 * the daemon had read no branch for it, as just after it started, or that a
 * build before the look kept the inspection wrote the look, and where the inspection
 * lapsed on a work item whose pull request merged, since the merged pull
 * request says more than a lapsed inspection on the line (`branchLine`).
 */
export function inspectionSinceLook(before: WorkItem | undefined, workItem: WorkItem): InspectionSince | null {
  const inspection = workItem.inspection;
  if (!inspection || (before && before.inspection === undefined)) return null;
  const then = before?.inspection ?? null;
  if (then !== null && then.state === inspection.state && then.commit === inspection.commit) return null;
  if (inspection.state === "lapsed" && mergedWorkItem(workItem)) return null;
  return inspection.state === "cleared" ? "cleared" : "lapsed";
}

/**
 * The words a change's sentence opens with where its inspection cleared or
 * lapsed: the cleared commit in short and how many review rounds the work
 * item's directory holds, the count left out where the daemon sent none or
 * it is 0, or "Inspection lapsed." and the inspection's own sentence as the daemon sent
 * it.
 */
function inspectionSaid(workItem: WorkItem, since: InspectionSince): string {
  const inspection = workItem.inspection as Inspection;
  if (since === "lapsed") return inspection.why ? `${INSPECTION_LAPSED}. ${inspection.why}` : `${INSPECTION_LAPSED}.`;
  const rounds = workItem.recorded?.rounds ?? 0;
  return rounds > 0 ? `Cleared at ${shortCommit(inspection.commit)} after ${counted(rounds, "review round", "review rounds")}.` : `Cleared at ${shortCommit(inspection.commit)}.`;
}

/**
 * One work item's change against the look, worked out whether or not
 * anything differs, and whether anything does: its line differs in the state
 * or in the count of new commits from its line in the look, it holds a
 * decision made without asking that the look does not hold for it, its inspection
 * cleared or lapsed since the look (`inspectionSinceLook`), or the look does not
 * hold it. A park and its answer both change the line's state. A decision
 * is told from the look's by its id, so one the look holds adds nothing,
 * reversed since or not, and a look written before the decisions holds none.
 * A change's sentence opens with the inspection where it cleared or lapsed, and
 * with the present state otherwise, and ends with how many such decisions
 * the work item holds; a work item whose pull request merged holds none.
 * A count the daemon gave on one side alone says nothing of a change. Each
 * side is read through `inboxLine` with its own sessions and its own work
 * items' requests (`batchWait`), and no session of
 * one is matched to a session of the other: a session's id starts again with
 * the daemon, and a work item's id does not. Where one side carries no
 * `inspection`, as a look written by a build before the look kept the inspection
 * reading, or a work item the daemon has read no branch for since it
 * started, that side is read with the other side's inspection where the two
 * states are compared; the change's line is the present one as it stands.
 * A side that keeps an inspection reading, a null among them, is read with its own.
 */
function changeOf(look: Look, workItem: WorkItem, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): { change: Change; differs: boolean } {
  const waits = batchWait(workItem, workItems);
  const line = inboxLine(workItem, sessions, paneKinds, waits);
  const before = look.workItems.find((item) => item.id === workItem.id);
  const inspectionSince = inspectionSinceLook(before, workItem);
  const said = [inspectionSince ? inspectionSaid(workItem, inspectionSince) : line.state === null ? "No agent is running." : STATE_IN_CHANGE[line.state]];
  const looked = new Set(before ? decisionsOf(before).map((decision) => decision.id) : []);
  // A merge takes the work item's decisions off the summary, as an archive does.
  const decided = mergedWorkItem(workItem) ? 0 : decisionsOf(workItem).filter((decision) => !looked.has(decision.id)).length;
  let differs = true;
  if (!before) {
    said.push("New since you were last here.");
  } else {
    const rise = before.newCommits === null || workItem.newCommits === null ? 0 : workItem.newCommits - before.newCommits;
    const held = before.inspection === undefined ? { ...before, inspection: workItem.inspection } : before;
    const present = workItem.inspection === undefined ? { ...workItem, inspection: before.inspection } : workItem;
    differs = inspectionSince !== null || rise !== 0 || decided !== 0 || inboxLine(held, look.sessions, paneKinds, batchWait(held, look.workItems)).state !== inboxLine(present, sessions, paneKinds, waits).state;
    if (rise > 0) said.push(`${rise} new ${rise === 1 ? "commit" : "commits"} since you were last here.`);
  }
  if (decided > 0) said.push(madeWithoutAsking(decided));
  return { change: { workItem, line, session: lineSession(workItem, sessions, paneKinds), ...(waits === null ? {} : { waits }), sentence: said.join(" "), decided, inspectionSince }, differs };
}

/**
 * Changes in the order the summary lists them: the work items whose inspection was
 * given since the look, then the ones whose inspection lapsed, each in the order
 * given, which is the daemon's, then the others in the order of the inbox's
 * groups.
 */
function summaryOrder(changes: readonly Change[]): Change[] {
  return [...changes.filter((change) => change.inspectionSince === "cleared"), ...changes.filter((change) => change.inspectionSince === "lapsed"), ...inboxGroups(changes.filter((change) => change.inspectionSince === null)).flatMap((group) => group.entries)];
}

/**
 * The work items that changed since the person last looked (`changeOf`), in
 * the order the summary lists them (`summaryOrder`).
 */
export function changesSince(look: Look, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): Change[] {
  return summaryOrder(workItems.map((workItem) => changeOf(look, workItem, workItems, sessions, paneKinds)).filter(({ differs }) => differs).map(({ change }) => change));
}

/**
 * The changes of the work items whose ids `ids` names, worked out against
 * the look from the present lists, in the order the summary lists them. A
 * work item of the set whose line nothing differs from the look any more is
 * kept, and its sentence says its state alone; one the lists no longer hold,
 * as after an archive, has no change, and a work item the set does not name
 * has none either.
 */
export function changesOf(look: Look, ids: readonly number[], workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): Change[] {
  return summaryOrder(workItems.filter((workItem) => ids.includes(workItem.id)).map((workItem) => changeOf(look, workItem, workItems, sessions, paneKinds).change));
}

/**
 * The work items the summary lists, worked out at a load: `ids`, the work
 * items that changed since the look, and `unread`, the ones the load's lists
 * carried without an inspection reading, which may still join (`changedSetAfter`).
 */
export interface ChangedSet {
  ids: number[];
  unread: number[];
}

/** The changed set of a load, from the look and the lists the load carried. */
export function changedSet(look: Look, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): ChangedSet {
  return { ids: changesSince(look, workItems, sessions, paneKinds).map((change) => change.workItem.id), unread: workItems.filter((workItem) => workItem.inspection === undefined).map((workItem) => workItem.id) };
}

/**
 * The changed set after new lists: each work item the load carried without a
 * inspection reading and these lists carry with one leaves `unread`, and joins
 * `ids` where its inspection cleared or lapsed since the look (`inspectionSinceLook`).
 * So an inspection the daemon read after the load joins once, and no other change
 * after the load joins. A work item these lists do not hold, or carry still
 * without a reading, stays in `unread`.
 */
export function changedSetAfter(look: Look, set: ChangedSet, workItems: readonly WorkItem[]): ChangedSet {
  const read = workItems.filter((workItem) => set.unread.includes(workItem.id) && workItem.inspection !== undefined);
  const joins = read.filter((workItem) => !set.ids.includes(workItem.id) && inspectionSinceLook(look.workItems.find((item) => item.id === workItem.id), workItem) !== null);
  return { ids: [...set.ids, ...joins.map((workItem) => workItem.id)], unread: set.unread.filter((id) => !read.some((workItem) => workItem.id === id)) };
}

/** The inspections counted in the summary's sentence, before the states: "2 cleared", "1 inspection lapsed". */
function inspectionsCounted(changes: readonly { inspectionSince: InspectionSince | null }[]): string[] {
  const given = changes.filter((change) => change.inspectionSince === "cleared").length;
  const lapsed = changes.filter((change) => change.inspectionSince === "lapsed").length;
  return [...(given > 0 ? [`${given} cleared`] : []), ...(lapsed > 0 ? [`${counted(lapsed, "inspection", "inspections")} lapsed`] : [])];
}

/**
 * The summary screen's sentence: the changed work items whose inspection cleared
 * since the look counted as cleared and the ones whose inspection lapsed as lapsed
 * inspections, then the others by their present state, as the inbox's sentence
 * counts every work item, so each is counted once; or how many changed where
 * none of them has an inspection so counted or a state. The decisions made without
 * asking since the look are counted apart: where the changed work items hold
 * any, their sum follows after a full stop.
 */
export function summarySentence(changes: readonly { line: InboxLine; decided: number; inspectionSince: InspectionSince | null }[]): string {
  const parts = [...inspectionsCounted(changes), inboxSummary(changes.filter((change) => change.inspectionSince === null).map((change) => change.line))].filter((part) => part !== "");
  const said = parts.join(", ") || `${changes.length} work ${changes.length === 1 ? "item" : "items"} changed`;
  const decided = changes.reduce((sum, change) => sum + change.decided, 0);
  return decided > 0 ? `${said}. ${madeWithoutAsking(decided)}` : said;
}

/**
 * What stands in the place of the summary's sentence: the sentence where a
 * work item changed, and otherwise why the screen holds no line.
 */
export function summaryHead(hasLook: boolean, changes: readonly { line: InboxLine; decided: number; inspectionSince: InspectionSince | null }[]): string {
  if (!hasLook) return "No earlier look is recorded.";
  return changes.length > 0 ? summarySentence(changes) : "Nothing changed since you were last here.";
}

/** What the sidebar's bell says to a pointer and to a screen reader: how many work items need the person, in the waiting state's own words, and that a press shows them alone. */
export function bellSays(waiting: number): string {
  return waiting > 0 ? `${waiting} ${needsYou(waiting)}. Show them alone.` : "Show the work items that need you alone.";
}

/** How many work items changed, as the sidebar says it beside "Summary": nothing where none did. */
export function summaryCount(changed: number): string {
  return changed > 0 ? `${changed} new` : "";
}

export interface SummaryControls {
  /** The control Enter presses: it opens the view of a work item, or the inbox. */
  main: { label: string; opens: number | "inbox" };
  second: { label: string; opens: "inbox" } | null;
  hint: string;
}

/** Whether a line that waits waits on the person's answer: an open question, or a pane that waits, `session` being the pane the line reads. */
function waitsOnAnAnswer(workItem: WorkItem, session: SessionInfo | undefined): boolean {
  return parkedWith(workItem) !== null || session?.state === "waiting";
}

/**
 * The summary screen's controls. Where a changed work item waits, the main
 * one opens a line and the inbox stands beside it: the first line, in the
 * order given, whose work item waits on an open question or a pane that
 * waits, as "Answer the first question", and where none does, the first
 * that waits for another reason, as a lapsed inspection, a stopped
 * chain or a failed check, as "Open the first that needs you". The hint
 * names the line Enter opens, which may stand after a line that waits for
 * another reason. Otherwise the inbox is the main control and the only one.
 */
export function summaryControls(changes: readonly { workItem: WorkItem; line: InboxLine; session: SessionInfo | undefined }[]): SummaryControls {
  const inbox = { label: "Open the inbox", opens: "inbox" as const };
  const waiting = changes.filter((change) => change.line.state === "waiting");
  const answers = waiting.find((change) => waitsOnAnAnswer(change.workItem, change.session));
  const waits = answers ?? waiting[0];
  if (!waits) return { main: inbox, second: null, hint: "Enter opens it." };
  return answers
    ? { main: { label: "Answer the first question", opens: waits.workItem.id }, second: inbox, hint: "Enter opens the first question." }
    : { main: { label: "Open the first that needs you", opens: waits.workItem.id }, second: inbox, hint: "Enter opens the first that needs you." };
}

/**
 * The status line where the window has nothing else to say: that the daemon
 * runs, how many agents do, and that the daemon keeps the Mac awake where
 * `keepsAwake` says its hold stands. Against a daemon that keeps no cap an
 * agent is a live pane of a kind that reports its state. Where the daemon
 * keeps the caps, the count is the daemon's, which holds its working
 * headless sessions too, it is said against the cap, and the sessions that
 * wait for the machine are counted after it. Where nothing runs and nothing
 * waits the line says "no agent" either way.
 */
export function daemonStatus(sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], keepsAwake: boolean, machine: Machine | null = null): string {
  const agents = machine ? machine.agents.running : sessions.filter((session) => session.alive && paneKinds.some((offered) => offered.kind === session.kind && offered.reportsState)).length;
  const waiting = machine?.agents.queue.length ?? 0;
  const counted = agents === 0 && waiting === 0 ? "no agent" : `${agents === 1 ? "1 agent" : `${agents} agents`}${machine ? ` of ${machine.agents.set ?? machine.agents.proposed}` : ""}`;
  return `Daemon running, ${counted}${waiting > 0 ? `, ${waiting} waiting` : ""}${keepsAwake ? ", keeping the Mac awake" : ""}`;
}

/** What a line, and a chain's foot, say while a session or a heavy command of the work item waits for the machine, with how many go before it. */
function machineWaits(ahead: number): string {
  return ahead > 0 ? `Waiting for the machine (${ahead} ahead)` : "Waiting for the machine";
}

/** How many sessions go before the first of a work item's sessions that wait for the machine, in the daemon's queue, or null where none of them waits and against a daemon that keeps no cap. */
export function queuedAhead(workItemId: number, headless: readonly HeadlessInfo[], machine: Machine | null): number | null {
  const at = machine?.agents.queue.findIndex((id) => headless.some((info) => info.id === id && info.workItemId === workItemId)) ?? -1;
  return at < 0 ? null : at;
}

/**
 * How many go before a work item's wait for the machine, or null where none
 * of it waits: a session of it that waits for the cap on agents
 * (`queuedAhead`), and a heavy command of its worktree that waits for its
 * turn (`WorkItem.machineWait`). Where both wait, the one that began to wait
 * first is the line's, and a session the daemon gave no time of its wait is
 * taken as the first.
 */
export function machineAhead(workItem: WorkItem, headless: readonly HeadlessInfo[], machine: Machine | null): number | null {
  const session = queuedAhead(workItem.id, headless, machine);
  const heavy = workItem.machineWait ?? null;
  if (heavy === null) return session;
  if (session === null) return heavy.ahead;
  const first = machine?.agents.queue.find((id) => headless.some((info) => info.id === id && info.workItemId === workItem.id));
  const since = headless.find((info) => info.id === first)?.queuedAt ?? Number.NEGATIVE_INFINITY;
  return since <= heavy.since ? session : heavy.ahead;
}

/** Why a heavy command that waits stands where it does in the queue, in the words of the Machine dialog. */
const HEAVY_PLACE_SAYS: Record<HeavyPlace, string> = { gate: "one step from its inspection", review: "under review", build: "still being built", outside: "in no work item" };

/**
 * The heavy commands that run and wait, as the Machine dialog lists them
 * under the limit on heavy commands, in the queue's order: each by its work
 * item's title, or the last part of its folder where no work item the
 * window holds runs there, and on the line under it whether it runs or
 * waits, the command's name, the reason for the place of one that waits,
 * and how long it has run or waited. Nothing against a daemon that sent no
 * `machine`.
 */
export function heavyQueue(machine: Machine | null, workItems: readonly WorkItem[], now: number): { title: string; detail: string }[] {
  return (machine?.heavy.queue ?? []).map(({ workItemId, folder, name, place, state, since }) => {
    const title = workItems.find((workItem) => workItem.id === workItemId)?.title ?? folder.split("/").filter(Boolean).at(-1) ?? folder;
    const parts = [state === "running" ? "Running" : "Waiting", name, ...(state === "waiting" ? [HEAVY_PLACE_SAYS[place]] : []), ageOf(since, now)];
    return { title, detail: parts.join(" · ") };
  });
}

/** What each heavy command of each repository took, as the Machine dialog lists it: the repository's name and the command's, and on the line under them the runs, the longest, the most memory and the highest load. */
export function heavyRanRows(ran: readonly HeavyRan[]): { title: string; detail: string }[] {
  return ran.map((row) => ({ title: `${row.repoName} · ${row.name}`, detail: heavyRanSays(row, ageOf(0, row.longestMs)) }));
}

/** How many sessions go before the session of the stage a work item's running chain begins, in the daemon's queue, or null where that session does not wait for the machine, where the chain does not run, and against a daemon that keeps no cap. A session of the work item that no stage of its chain names counts for nothing here. */
export function stageAhead(workItem: WorkItem, machine: Machine | null): number | null {
  const chain = chainOf(workItem);
  const id = chain?.state === "running" ? chain.stages.at(-1)?.headlessId : undefined;
  const at = id === undefined || id === null ? -1 : (machine?.agents.queue.indexOf(id) ?? -1);
  return at < 0 ? null : at;
}

/** The sessions that wait for the machine, as the Machine dialog lists them under the agent row in the order they start: each by its work item's title and what it waits to run, by its stage's name (`sessionName`). A session the window holds no line of is listed by its number. */
export function machineQueue(machine: Machine | null, headless: readonly HeadlessInfo[], workItems: readonly WorkItem[]): { title: string; waits: string }[] {
  return (machine?.agents.queue ?? []).map((id) => {
    const info = headless.find((each) => each.id === id);
    const workItem = info ? workItems.find((item) => item.id === info.workItemId) : undefined;
    return { title: workItem?.title ?? "", waits: info ? sessionName(info, workItem) : `Session ${id}` };
  });
}

/**
 * What the control that chooses when the Mac is kept awake shows: the
 * daemon's choice, and the words that name it to a pointer. Nothing against
 * a daemon that sent no `keepAwake`, one of an earlier build or one that can
 * hold nothing, and the control is then hidden.
 */
export function keepAwakeControl(keepAwake: KeepAwake | null): { choice: KeepAwakeChoice; title: string } | null {
  if (!keepAwake) return null;
  return { choice: keepAwake.choice, title: `Keep awake: ${KEEP_AWAKE_CHOICES.find(({ value }) => value === keepAwake.choice)?.label ?? keepAwake.choice}` };
}

/** One cap's row of the Machine dialog: its name, the value its field shows, or null for an empty field, its proposal, or null where there is none, whether it follows its proposal, and the sentence that states the proposal. */
export interface CapRow {
  cap: Cap;
  label: string;
  value: number | null;
  proposed: number | null;
  isDefault: boolean;
  says: string;
}

/**
 * What the Machine dialog shows: what the daemon read of the machine, in one
 * sentence, and a row for each cap, whose field holds the value a person set or
 * else the proposal. The scrollback's row stands after the panes', and not
 * against a daemon of an earlier build, which sends no scrollback. Nothing
 * against a daemon that sent no `machine`, one of an earlier build or one
 * given no reader, and the Machine button is then hidden.
 */
export function machineDialog(machine: Machine | null): { reading: string; rows: CapRow[] } | null {
  if (!machine) return null;
  const { reading, agents, worktrees, panes, heavy, scrollback } = machine;
  const row = (cap: Cap, set: number | null, proposed: number | null, says: string): CapRow => ({ cap, label: CAP_NAMES[cap].label, value: set ?? proposed, proposed, isDefault: set === null, says });
  return {
    reading: readingSays(reading),
    rows: [
      row("agents", agents.set, agents.proposed, agentsSays(reading, agents)),
      row("worktrees", worktrees.set, worktrees.proposed, worktreesSays(reading, worktrees)),
      row("panes", panes.set, panes.proposed, panesSays(reading, panes.proposed)),
      ...(scrollback === undefined ? [] : [row("scrollback", scrollback.set, scrollback.proposed, scrollbackSays())]),
      row("heavyCommands", heavy.set, heavy.proposed, heavySays(heavy)),
    ],
  };
}

/**
 * What a Save of the Machine dialog sends, from its rows as they were drawn
 * and each field as the person left it: the text in the field, and whether
 * "Use the default" was pressed since. A row that already follows its
 * proposal sends nothing while its field still shows the proposal, so the
 * cap keeps following it. A row a person set returns to its proposal, as
 * null, where "Use the default" was pressed or its field emptied. A value
 * that is no whole number from 1, or over the row's most, the limit on heavy
 * commands over the machine's `cores`, is refused here in the daemon's own
 * sentence, and nothing is sent.
 */
export function capChanges(rows: readonly CapRow[], fields: Readonly<Record<Cap, { text: string; toDefault: boolean }>>, cores?: number): { caps: Partial<Record<Cap, number | null>> } | { refusal: string } {
  const caps: Partial<Record<Cap, number | null>> = {};
  for (const row of rows) {
    const field = fields[row.cap];
    const text = field.text.trim();
    if (field.toDefault || text === "") {
      if (!row.isDefault) caps[row.cap] = null;
      continue;
    }
    const value = /^\d+$/.test(text) ? Number(text) : text;
    const refusal = capRefusal(row.cap, value, cores);
    if (refusal !== null) return { refusal };
    if (value !== row.value) caps[row.cap] = value as number;
  }
  return { caps };
}

/** What the status line tells once `taken` is taken back: nothing where it still told `taken`, and any other notice as it stands. */
export function noticeWithout(notice: string, taken: string): string {
  return notice === taken ? "" : notice;
}

/**
 * How long ago a time is, `at` and `now` being times in milliseconds: in
 * minutes under an hour, in hours and minutes under a day, and in days from
 * then on. Nothing where there is no time, as for a pane with no state and
 * for a daemon of an earlier build, which sends none.
 */
export function ageOf(at: number | null | undefined, now: number): string {
  if (at == null) return "";
  const minutes = Math.floor((now - at) / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return "less than a minute";
  if (hours < 1) return `${minutes} min`;
  if (days < 1) return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/** When the person was last here, in the words of an age. */
export function lastHere(at: number, now: number): string {
  return `You were last here ${ageOf(at, now)} ago.`;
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

/**
 * How far a work item's branch is ahead of its base and behind it: as the
 * preview's sentence, "6 commits ahead of main, 2 behind", and as the base's
 * fact in a view, "main · 6 ahead · 2 behind". Ahead counts the commits the
 * base branch does not hold, and behind the commits the base holds that the
 * branch does not. Where no base branch is recorded it is left out with
 * behind, and the count is of the commits since its base commit. A count
 * is left out where the daemon read none, and behind is left out where a
 * daemon of an earlier build sent no such field.
 */
export function ahead(workItem: WorkItem): { sentence: string; fact: string } {
  const base = workItem.baseBranch ?? null;
  const count = (base === null ? workItem.newCommits : workItem.aheadOfBase) ?? null;
  const behind = base === null ? null : (workItem.behindBase ?? null);
  const sentence = count === null ? "" : `${count} ${count === 1 ? "commit" : "commits"} ahead${base === null ? "" : ` of ${base}`}${behind === null ? "" : `, ${behind} behind`}`;
  const fact = [base, count === null ? null : `${count} ahead`, behind === null ? null : `${behind} behind`].filter((part) => part !== null).join(" · ");
  return { sentence, fact: fact || "Not recorded" };
}

/** The lines added and removed, as in "+12 \u22123", or nothing where git counted none, as for a binary file. */
export function lineCounts(added: number | null, removed: number | null): string {
  return added === null || removed === null ? "" : `+${added} \u2212${removed}`;
}

/** How many more of something there are than are listed, or what to say of none listed at all; nothing where every one is listed. */
function listFoot(listed: number, total: number | null, one: string, many: string, none: string): string {
  if (listed === 0 && !total) return none;
  const more = (total ?? listed) - listed;
  return more > 0 ? `${more} more ${more === 1 ? one : many}` : "";
}

/** A mark of a commit's line: which record named the commit, its words, the whole words it says to a pointer and to a screen reader, and whether it carries the inspection's place. */
export interface CommitLineMark {
  by: CommitMark["by"];
  words: string;
  says: string;
  inspection: boolean;
}

export interface CommitLine {
  hash: string;
  subject: string;
  /** The lines the commit added and removed. */
  counts: string;
  age: string;
  /** Whether the branch gained the commit since the person last looked. */
  gained: boolean;
  /** What the records at the branch's head name of the commit, in the order rounds, gate, verdict and lapse. */
  marks: CommitLineMark[];
}

/** The words of a verdict's mark on the commit it names, and the whole words it says. */
const VERDICT_MARKS: Record<Extract<CommitMark, { by: "verdict" }>["is"], { words: string; says: string }> = {
  cleared: { words: "Cleared", says: "The inspection cleared this commit" },
  withheld: { words: "Withheld", says: "The inspector withheld its verdict on this commit" },
  undecided: { words: "Undecided", says: "The inspector left its verdict on this commit undecided" },
};

/**
 * The marks of the commit a line lists by its short `hash`: the work item's
 * `commitMarks` whose commit it shortens. The rounds on the commit join in
 * one mark, "Round 2" or "Rounds 3 and 4", then stand the gate's run, which
 * says "Gate passed" as the approval line's inspector place does, the
 * verdict, in its word, and the lapse. The verdict's mark carries the
 * inspection's place where the work item's inspection names its commit.
 */
function commitLineMarks(workItem: WorkItem, hash: string): CommitLineMark[] {
  const held = (workItem.commitMarks ?? []).filter(({ commit }) => commit.startsWith(hash));
  const marks: CommitLineMark[] = [];
  const rounds = held.flatMap((mark) => (mark.by === "round" ? [mark.round] : [])).sort((a, b) => a - b);
  if (rounds.length > 0) {
    const listed = joined(rounds.map(String));
    marks.push({ by: "round", words: `${rounds.length === 1 ? "Round" : "Rounds"} ${listed}`, says: `Review ${rounds.length === 1 ? "round" : "rounds"} ${listed} read the branch to this commit`, inspection: false });
  }
  if (held.some(({ by }) => by === "gate")) marks.push({ by: "gate", words: "Gate passed", says: "The broad gate passed at this commit", inspection: false });
  const verdict = held.find((mark) => mark.by === "verdict");
  if (verdict !== undefined) marks.push({ by: "verdict", ...VERDICT_MARKS[verdict.is], inspection: !!workItem.inspection && verdict.commit.startsWith(workItem.inspection.commit) });
  if (held.some(({ by }) => by === "lapse")) marks.push({ by: "lapse", words: "Lapsed it", says: "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records", inspection: false });
  return marks;
}

/**
 * A work item's commits as the preview and a view list them, newest first:
 * the first `gained` of them are the ones the branch gained since the look,
 * and each carries the marks the records at the branch's head name of it.
 * The foot says how many more the branch holds than the daemon sent, or that
 * it holds none. Nothing where the daemon read no commits.
 */
export function commitLines(workItem: WorkItem, gained: number, now: number): { lines: CommitLine[]; foot: string } | null {
  const commits = workItem.commits ?? null;
  if (commits === null) return null;
  return {
    lines: commits.map((commit, at) => ({ hash: commit.hash, subject: commit.subject, counts: lineCounts(commit.added, commit.removed), age: ageOf(commit.at, now), gained: at < gained, marks: commitLineMarks(workItem, commit.hash) })),
    foot: listFoot(commits.length, workItem.newCommits, "commit", "commits", "No commit yet."),
  };
}

/**
 * The files a work item's branch changed, each with its lines, under the
 * count of all of them and the sums of their lines. The foot says how many
 * more there are than the daemon sent, or that there is none. Nothing where
 * the daemon read no changes.
 */
export function fileLines(workItem: WorkItem): { sum: string; lines: { path: string; counts: string }[]; foot: string } | null {
  const changes = workItem.changes ?? null;
  if (changes === null) return null;
  return {
    sum: changes.files === 0 ? "" : `${changes.files} ${changes.files === 1 ? "file" : "files"}, ${lineCounts(changes.added, changes.removed)}`,
    lines: changes.list.map((file: FileChange) => ({ path: file.path, counts: lineCounts(file.added, file.removed) })),
    foot: listFoot(changes.list.length, changes.files, "file", "files", "No file changed yet."),
  };
}

/**
 * What the fact "Route" of a work item's view says, or null where the work
 * item carries no route. A route the orchestrator judged names the route it
 * chose by its judged words (`JUDGED_LABEL`), the day and the grounds; a
 * route left to it and not judged yet says that the whole Owl Chain stands
 * until it judges; a routing's direct whose block the person removed, which
 * carries a destination and keeps its records, is `JUDGED_LABEL.direct`; a
 * route the person chose is its label in `ROUTE_OPTIONS`.
 */
export function routeFact(route: WorkItemRoute | null | undefined): string | null {
  if (!route) return null;
  const label = (name: RouteName): string => ROUTE_OPTIONS.find((option) => option.value === name)?.label ?? name;
  const judged = route.left?.judged ?? null;
  if (judged !== null) return `${route.route === "left" ? label(route.route) : JUDGED_LABEL[route.route]}, judged by the orchestrator on ${judged.day}: ${judged.grounds}`;
  if (route.left || route.route === "left") return "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges.";
  if (route.route === "direct" && route.destination !== null) return JUDGED_LABEL.direct;
  return label(route.route);
}

/** The facts of a view's right column, in their order: the issue the work item was picked from, as its number and its title, whose `link` is the issue's address and what a pointer over it is told, where it has one; the agent, which is the label of the kind of the pane the state is read from, when the work item was started, its base, its route where it carries one (`routeFact`), "Questions" where its batch held none for the person, with the grounds of its `batch: none` block, and its worktree. */
export function viewFacts(entry: Entry, paneKinds: readonly PaneKindInfo[], now: number, account = ""): { label: string; value: string; link?: { url: string; says: string } }[] {
  const kind = paneKinds.find((offered) => offered.kind === entry.session?.kind);
  const { issue } = entry.workItem;
  const mark = issueMark(entry.workItem);
  const route = routeFact(entry.workItem.route);
  return [
    ...(issue && mark ? [{ label: "Issue", value: `${mark.text} ${issue.title}`, link: { url: mark.url, says: mark.says } }] : []),
    { label: "Agent", value: kind ? kind.label : "None" },
    ...(account === "" ? [] : [{ label: "Account", value: account }]),
    { label: "Started", value: `${ageOf(entry.workItem.createdAt, now)} ago` },
    { label: "Base", value: ahead(entry.workItem).fact },
    ...(route === null ? [] : [{ label: "Route", value: route }]),
    ...((entry.workItem.noBatch ?? null) === null ? [] : [{ label: "Questions", value: `None needed you. ${entry.workItem.noBatch ?? ""}` }]),
    { label: "Worktree", value: entry.workItem.worktree },
  ];
}

/** What a work item's view shows of its pull request, under the inspection's place. */
export interface PullRequestFacts {
  /** The pull request's number, as in "Pull request #12", which opens `url`. */
  head: string;
  url: string;
  /** Its state: "Open", "Merged" or "Closed". */
  state: string;
  /** The result of its checks: "Checks running", "Checks passed", "1 check failed" or "No checks". */
  checks: string;
  /** Each check the daemon kept, in its order, the failed ones first: its name, the mark of its state, the state's word, and the address its row opens, or null. */
  rows: { name: string; mark: HeadlessMark; words: string; link: string | null }[];
  /** How many more checks GitHub listed than the daemon kept, or nothing. */
  foot: string;
  /** Why Owlery did not merge a pull request whose work item delegated the merge to it, or why its merge did not go through, as the daemon said it (`PullRequest.held`), or nothing. */
  held: string;
  /** Why the last read failed, where it did, or nothing. */
  failure: string;
}

const PULL_REQUEST_STATE: Record<PullRequest["state"], string> = { open: "Open", merged: "Merged", closed: "Closed" };
const CHECK_SAYS: Record<PullRequestCheck["state"], { mark: HeadlessMark; words: string }> = { pending: { mark: "working", words: "Running" }, passed: { mark: "finished", words: "Passed" }, failed: { mark: "failed", words: "Failed" } };

/**
 * The facts of a work item's pull request as its view lists them, as GitHub
 * last answered the daemon: the number with its address, the state, the
 * result of the checks and each check's row. Why Owlery held a merge it was
 * delegated stands under the rows. A read that failed keeps the facts of the
 * read before it, and its sentence stands under them. Null for a work item
 * without a pull request.
 */
export function pullRequestFacts(workItem: WorkItem): PullRequestFacts | null {
  const pullRequest = pullRequestOf(workItem);
  if (pullRequest === null) return null;
  const failed = pullRequest.list.filter((check) => check.state === "failed").length;
  const checks = { none: "No checks", pending: "Checks running", passed: "Checks passed", failed: `${counted(failed, "check", "checks")} failed` }[pullRequest.checks];
  const failure = pullRequest.failure === null ? "" : `The last read failed, so the facts above are from the read before it: ${pullRequest.failure}`;
  return {
    head: `Pull request #${String(pullRequest.number)}`,
    url: pullRequest.url,
    state: PULL_REQUEST_STATE[pullRequest.state],
    checks,
    rows: pullRequest.list.map((check) => ({ name: check.name, ...CHECK_SAYS[check.state], link: check.link })),
    foot: listFoot(pullRequest.list.length, pullRequest.listCount, "check", "checks", ""),
    held: pullRequest.held ?? "",
    failure: failure === "" || /[.?!]$/u.test(failure) ? failure : `${failure}.`,
  };
}

/** The keys a list says under its preview: the two that move through it, the one that opens the selected line's menu, and the one that opens the "New work item" form, with the Control key where the keyboard has no Command key. */
export function keyHints(screen: "inbox" | "history" | "archived", mac: boolean): string[] {
  return [`J K move through the ${screen === "archived" ? "archived work items" : screen}`, "M opens the menu", `${mac ? "\u2318N" : "Ctrl N"} opens a new work item`];
}

/**
 * The work item whose line is selected, `ids` being the work items in the
 * order their lines are displayed: the one that was `selected` while it is
 * listed, and otherwise the first line's. Nothing where the inbox has no line.
 */
export function selectedLine(ids: readonly number[], selected: number | undefined): number | undefined {
  return selected !== undefined && ids.includes(selected) ? selected : ids[0];
}

/** The work item selected after a key moved the selection one line, which stops at each end of the list. */
export function moveSelection(ids: readonly number[], selected: number | undefined, key: "next" | "previous"): number | undefined {
  const from = selectedLine(ids, selected);
  if (from === undefined) return undefined;
  const at = ids.indexOf(from) + (key === "next" ? 1 : -1);
  return ids[Math.min(Math.max(at, 0), ids.length - 1)];
}

/**
 * What a key does on a screen that holds a list, the inbox screen, the
 * history screen or the archived screen, or null where the window leaves it
 * alone. What `open` does there is the window's to say. J and K are read
 * by their place on the keyboard, so they act under any input source. No key
 * is read while a screen the window does not name as one is in front, a
 * dialog is open, a menu is open (a repository's, a work item's or a
 * pane's), the focus is in a field or a modifier key is held. Enter on a
 * control is that control's own press.
 */
export function inboxKey(
  key: { code: string; modified: boolean },
  where: { inboxInFront: boolean; dialogOpen: boolean; menuOpen: boolean; inField: boolean; onControl: boolean },
): "next" | "previous" | "open" | null {
  if (!where.inboxInFront || where.dialogOpen || where.menuOpen || where.inField || key.modified) return null;
  if (key.code === "KeyJ") return "next";
  if (key.code === "KeyK") return "previous";
  if (key.code === "Enter" && !where.onControl) return "open";
  return null;
}

/**
 * What a key pressed with the Command key does on every screen, or null
 * where the window leaves it alone: K puts the focus in the search field,
 * N opens the "New work item" form, and W closes the pane in front. The
 * Control key stands for the Command key where the keyboard has none. On a
 * Mac keyboard alone, F opens the find bar over the pane in front where a
 * pane is in front, `paneInFront`, and G goes to the next match while the
 * bar is open, `finding`, and to the previous one with the Shift key as
 * well. Control+F and Control+G stay the shell's on another keyboard. The
 * key is read by its place on the keyboard, and not while a dialog is open,
 * a menu is open or another modifier key is held as well, the Shift key of
 * G apart. The application menu binds none of these keys, since a menu
 * takes its key before the page sees it (src/main/menu.ts).
 */
export function commandKey(
  key: { code: string; meta: boolean; ctrl: boolean; alt: boolean; shift: boolean },
  where: { mac: boolean; dialogOpen: boolean; menuOpen: boolean; paneInFront: boolean; finding: boolean },
): "search" | "new" | "closePane" | "find" | "findNext" | "findPrevious" | null {
  const command = where.mac ? key.meta && !key.ctrl : key.ctrl && !key.meta;
  if (!command || key.alt || where.dialogOpen || where.menuOpen) return null;
  if (where.mac && where.finding && key.code === "KeyG") return key.shift ? "findPrevious" : "findNext";
  if (key.shift) return null;
  if (key.code === "KeyK") return "search";
  if (key.code === "KeyN") return "new";
  if (where.mac && where.paneInFront && key.code === "KeyF") return "find";
  return key.code === "KeyW" ? "closePane" : null;
}

/** The most matches the find bar counts. The search add-on is let count one more, so the bar tells 1,000 matches from more (./work-item-view, `searchOf`). */
export const FIND_LIMIT = 1000;

/** What the find bar holds: the field's text, and whether "Match case" and "Regular expression" are on. */
export interface FindBar {
  text: string;
  matchCase: boolean;
  regex: boolean;
}

/**
 * What the find bar searches for: the field's text, matched in its case
 * only where "Match case" is on, and read as a regular expression only
 * where "Regular expression" is on. Where the field is empty nothing is
 * searched, and the answer is null. A regular expression is read with the
 * flags the search add-on reads it with, and one that does not read is
 * refused with the sentence the bar shows in its count's place, since the
 * add-on would throw on it.
 */
export function findQuery(bar: FindBar): { term: string; caseSensitive: boolean; regex: boolean } | { refusal: string } | null {
  if (bar.text === "") return null;
  if (bar.regex) {
    try {
      new RegExp(bar.text, bar.matchCase ? "g" : "gi");
    } catch {
      return { refusal: "Not a regular expression" };
    }
  }
  return { term: bar.text, caseSensitive: bar.matchCase, regex: bar.regex };
}

/**
 * The words of the find bar's count, from what the search add-on says of
 * its results: how many it found, which it orders from the oldest line, and
 * the index among them of the match in front. The bar counts from the
 * newest match, the one nearest the end of the output, which is 1: "3 of
 * 17". Where it found none it says "No match". The add-on counts one past
 * `FIND_LIMIT` at most, and names no match in front where that match is not
 * among those it counted, past the limit or printed since it last counted.
 * Past the limit the bar says "More than 1,000 matches". A match printed
 * since is counted again before the page draws (./work-item-view, `find`),
 * so the bar does not show these words for it.
 */
export function findCount(results: { resultIndex: number; resultCount: number }): string {
  if (results.resultCount === 0) return "No match";
  if (results.resultCount > FIND_LIMIT || results.resultIndex < 0) return `More than ${FIND_LIMIT.toLocaleString("en-US")} matches`;
  return `${(results.resultCount - results.resultIndex).toLocaleString("en-US")} of ${results.resultCount.toLocaleString("en-US")}`;
}

/**
 * Whether a pane's close asks the person first: its session is working, so
 * the close would end an agent in the middle of a turn. A session works
 * where its process runs and its state is `working`. A kind that reports no
 * state never asks, and the function reads no kind (docs/architecture.md,
 * "Rules that keep it portable").
 */
export function closeAsks(session: SessionInfo): boolean {
  return session.alive && session.state === "working";
}

/**
 * What the dialog that asks before a close of panes says: a sentence that
 * names each pane of the close whose session is working, `working` being
 * their tabs' labels in the tabs' order, one at least, and says how many
 * panes the close ends, `count`, and the words of the button that closes
 * them. A close of one pane says what the dialog said before a close took
 * several.
 */
export function closeSays(working: readonly string[], count: number): { says: string; confirm: string } {
  const named = working.length > 1 ? `${working.slice(0, -1).join(", ")} and ${working.at(-1)} are` : `${working[0]} is`;
  const closing = count === 1 ? "the pane" : `${count} panes`;
  return { says: `${named} working. Closing ${closing} ends ${working.length > 1 ? "their sessions" : "its session"}.`, confirm: count === 1 ? "Close pane" : `Close ${count} panes` };
}

/**
 * The text a pane is handed for the files dropped on it, `paths` being each
 * file's path in the order of the drop, empty for a file that is on no
 * disk. Each path is written as a shell reads one word: a backslash stands
 * before every ASCII character that is not a letter, a digit or one of
 * `/ . _ - + = : , @ %`, and a character outside ASCII is written as it is.
 * The paths are joined by one space, and one space follows the last, so the
 * person types on after it. A file with no path is left out, and so is a
 * path that holds a control character, which a terminal would read as a
 * key. Where no path is left the text is empty.
 */
export function droppedText(paths: readonly string[]): string {
  return paths
    .filter((path) => path !== "" && !/[\u0000-\u001f\u007f]/.test(path))
    .map((path) => `${path.replace(/[ -~]/g, (character) => (/[A-Za-z0-9/._\-+=:,@%]/.test(character) ? character : `\\${character}`))} `)
    .join("");
}

/** What a paste into a pane hands the pane's program: the text of the paths of files, the paste's own text, which the terminal pastes itself, or the path of the image the main process writes from the clipboard. */
export type PasteAct = { kind: "paths"; text: string } | { kind: "text" } | { kind: "image" } | null;

/**
 * What a paste into a pane hands the pane's program, from what the paste
 * holds: `paths`, the path of each file it holds, empty for a file that is
 * on no disk, whether it holds text, and whether it holds an image. Files
 * that are on a disk, as after a copy in Finder, are handed as their paths,
 * written as dropped files' paths are (`droppedText`). Otherwise a paste
 * that holds text is the terminal's own, though an image stands beside the
 * text. Otherwise an image is handed as the path of a file the main process
 * writes from it (src/main/clipboard.ts), so the CLI of any agent reads it
 * as a file. A paste that holds none of the three hands nothing.
 */
export function pasteAct(held: { paths: readonly string[]; text: boolean; image: boolean }): PasteAct {
  const text = droppedText(held.paths);
  if (text !== "") return { kind: "paths", text };
  if (held.text) return { kind: "text" };
  return held.image ? { kind: "image" } : null;
}

/** What a key of a pane that the window reads does: it sends a line feed, or one of the three bytes a shell reads as an editing key. */
export type PaneKeyAct = "lineFeed" | "lineStart" | "lineEnd" | "deleteToLineStart";

/** The byte the pane's process is handed for each: a line feed, and Control+A, Control+E and Control+U. A shell reads the first two as the line's start and its end. bash reads Control+U as a deletion of what stands before the cursor, and zsh as a deletion of the whole line. */
export const PANE_KEY_BYTES: Record<PaneKeyAct, string> = { lineFeed: "\n", lineStart: "\u0001", lineEnd: "\u0005", deleteToLineStart: "\u0015" };

/**
 * What a key pressed in a pane does in place of what the terminal would
 * send for it, or null where the terminal reads the key itself. Enter with
 * the Shift key and no other modifier is the key that sends a line feed,
 * which a program such as Claude Code reads as a line break where Enter
 * submits. On a Mac keyboard, `mac`, three keys with the Command key and no
 * other modifier are the editing keys of macOS: the left arrow goes to the
 * line's start, the right arrow to its end, and Backspace sends Control+U,
 * which deletes what stands before the cursor in bash and the whole line in
 * zsh. On a keyboard without the Command key the three stay the
 * terminal's. During a composition every key is the terminal's: the event
 * says so, or its key code is 229, the code of a key the input source took.
 * The application menu binds none of these keys (src/main/menu.ts).
 */
export function paneKey(key: { key: string; shift: boolean; ctrl: boolean; alt: boolean; meta: boolean; isComposing: boolean; keyCode: number }, mac: boolean): PaneKeyAct | null {
  if (key.isComposing || key.keyCode === 229) return null;
  if (key.key === "Enter") return key.shift && !key.ctrl && !key.alt && !key.meta ? "lineFeed" : null;
  if (!mac || !key.meta || key.shift || key.ctrl || key.alt) return null;
  if (key.key === "ArrowLeft") return "lineStart";
  if (key.key === "ArrowRight") return "lineEnd";
  return key.key === "Backspace" ? "deleteToLineStart" : null;
}

/** What an item of a pane's menu does. */
export type PaneMenuAct = "copy" | "paste" | "selectAll" | "find" | "clear" | "reset" | "account" | "close";

/** An item of a pane's menu: its words, the keys that do the same, empty where no key of the window does, what it does, and whether it can be pressed. */
export interface PaneMenuItem {
  text: string;
  keys: string;
  act: PaneMenuAct;
  enabled: boolean;
}

/**
 * The items of a pane's menu, in their order, with null where a rule stands
 * between two groups. On a Mac keyboard "Copy", "Paste", "Find…" and
 * "Close Pane" show the keys that do the same, and no other item shows one,
 * since no key of the window does what it does. On another keyboard no item
 * shows a key, and "Find…" is the one way to the find bar (`commandKey`).
 * "Copy" can be pressed only where the terminal holds a `selection`.
 * "Change Account…" stands before "Close Pane" only where the pane's account
 * can be changed (`paneAccountChange`), and shows no key.
 */
export function paneMenu(mac: boolean, selection: boolean, changesAccount = false): (PaneMenuItem | null)[] {
  const item = (text: string, act: PaneMenuAct, keys = "", enabled = true): PaneMenuItem => ({ text, keys: mac ? keys : "", act, enabled });
  return [item("Copy", "copy", "\u2318C", selection), item("Paste", "paste", "\u2318V"), item("Select All", "selectAll"), item("Find\u2026", "find", "\u2318F"), null, item("Clear Screen", "clear"), item("Reset Terminal", "reset"), null, ...(changesAccount ? [item("Change Account\u2026", "account")] : []), item("Close Pane", "close", "\u2318W")];
}

/** A text of a pane's line that may name a path, with where it stands in the line's text: from `start` to before `end`, and the line and the column the pane printed after it, where it printed them. */
export interface PathCandidate {
  text: string;
  start: number;
  end: number;
  line?: number;
  column?: number;
}

/**
 * The texts of a line a pane printed that may each name a path, for the
 * main process to say what stands there (src/main/paths.ts). A candidate is
 * a run of characters between spaces that holds a slash and not `://`, the
 * mark of an address, which the link add-on finds. Around it are cut the
 * quotes and the brackets a sentence puts there, the punctuation that
 * closes one, and a line number with its column, written as `:12` or
 * `:12:5`, which the candidate keeps beside its text and outside the range
 * it stands at. A run that names nothing but its slashes, dots and tildes is no
 * candidate: `//` opens a comment on every other line of a program, and
 * would read as the root folder. A bare name is none either, since `docs`
 * is a word of a sentence and a folder of most worktrees.
 */
export function pathCandidates(line: string): PathCandidate[] {
  const found: PathCandidate[] = [];
  for (const run of line.matchAll(/\S+/g)) {
    if (run[0].includes("://")) continue;
    let start = /^["'`([{<]*/.exec(run[0])?.[0].length ?? 0;
    let text = run[0].slice(start);
    // A path that ends in the folder above keeps its dots.
    while (/["'`)\]}>.,;:!?]$/.test(text) && !/\/\.\.?$/.test(text)) text = text.slice(0, -1);
    const place = /:(\d+)(?::(\d+))?$/.exec(text);
    if (place) text = text.slice(0, place.index);
    if (!text.includes("/") || /^[/.~]*$/.test(text)) continue;
    start += run.index;
    found.push({ text, start, end: start + text.length, ...(place ? { line: Number(place[1]), ...(place[2] === undefined ? {} : { column: Number(place[2]) }) } : {}) });
  }
  return found;
}

/** What a link of a pane leads to: an address of the web, the worktree of another work item the window lists, a file, with the line and the column the pane printed after its path, or any other path a folder stands at. */
export type LinkTarget = { kind: "web"; address: string } | { kind: "workItem"; path: string; workItemId: number } | { kind: "file"; path: string; line?: number; column?: number } | { kind: "path"; path: string };

/** What a person does with a link: open its address in the browser, put its work item's view in front, open its file in the editor, show its path in Finder, or copy the address or the path. */
export type LinkAct = "browser" | "workItem" | "editor" | "finder" | "copy";

/** Who opens a file a pane printed: the editor the person chose, Finder, which shows it in its folder, or nobody yet, where a click asks the person for an editor. */
export type FileOpener = { editor: string } | "finder" | "ask";

/**
 * Who opens a file a pane printed, from the editor the main process keeps
 * as the person's choice, `chosen`, and the editors of its list the Mac
 * holds, `installed` (src/main/openers.ts). The chosen editor opens it where
 * the Mac holds it, and Finder shows it where the person chose Finder or
 * the chosen editor is gone. Where no choice was made a click asks, on a Mac
 * that holds an editor of the list, and Finder shows the file on one that
 * holds none, as it shows a folder.
 */
export function fileOpener(editor: { chosen: string | null; installed: readonly string[] }): FileOpener {
  if (editor.chosen === null) return editor.installed.length > 0 ? "ask" : "finder";
  return editor.chosen !== "finder" && editor.installed.includes(editor.chosen) ? { editor: editor.chosen } : "finder";
}

/** The target of a link the terminal found as an address: a web address, as the URL's parser writes it, where it is an `http` or `https` one, and none otherwise. The main process opens no other address (src/main/links.ts). */
export function webTarget(address: string): LinkTarget | null {
  if (!URL.canParse(address)) return null;
  const url = new URL(address);
  return url.protocol === "http:" || url.protocol === "https:" ? { kind: "web", address: url.href } : null;
}

/**
 * The target of a path the main process found a file or a folder at, whole.
 * Where `file` is given a file stands there, and the target is that file
 * with the line and the column it holds. A folder is the worktree of a work
 * item the window lists, where it is one, and another path otherwise. The
 * worktree of the work item whose view is on screen, `viewing`, is another
 * path, since a click that opened the view already on screen would do
 * nothing.
 */
export function pathTarget(path: string, workItems: readonly WorkItem[], viewing: number | undefined, file?: { line?: number; column?: number }): LinkTarget {
  if (file) return { kind: "file", path, ...(file.line === undefined ? {} : { line: file.line }), ...(file.column === undefined ? {} : { column: file.column }) };
  const workItem = workItems.find((listed) => listed.worktree === path && listed.id !== viewing);
  return workItem ? { kind: "workItem", path, workItemId: workItem.id } : { kind: "path", path };
}

/** A row of a link's card: its words, what it does, and the click that does the same: one with the key held, one with the key and the Shift key held, or none. */
type LinkRow = { text: string; act: LinkAct; click: "key" | "shiftKey" | null };

// What a person can do with a link of each kind of target but a file, in the order the card's rows stand in. `linkRows` gives a file's.
const LINK_ROWS: Record<Exclude<LinkTarget["kind"], "file">, readonly LinkRow[]> = {
  web: [
    { text: "Open in browser", act: "browser", click: "key" },
    { text: "Copy link", act: "copy", click: null },
  ],
  workItem: [
    { text: "Open work item", act: "workItem", click: "key" },
    { text: "Open in Finder", act: "finder", click: "shiftKey" },
  ],
  path: [
    { text: "Show in Finder", act: "finder", click: "key" },
    { text: "Copy path", act: "copy", click: null },
  ],
};

/** The rows of a link's card for a kind of target, and for a file the rows its opener gives: a path's where Finder shows it, and otherwise the editor's row on the click with the key and Finder's on the click with the Shift key as well. `linkClick` and `linkCard` both read them, so a row never names a click that does something else. */
function linkRows(kind: LinkTarget["kind"], opener: FileOpener): readonly LinkRow[] {
  if (kind !== "file") return LINK_ROWS[kind];
  if (opener === "finder") return LINK_ROWS.path;
  return [
    { text: opener === "ask" ? "Open in an editor\u2026" : `Open in ${opener.editor}`, act: "editor", click: "key" },
    { text: "Show in Finder", act: "finder", click: "shiftKey" },
    { text: "Copy path", act: "copy", click: null },
  ];
}

/**
 * What a click on a link in a pane does, from the kind of its target and
 * the keys held, or null where the click stays the terminal's, which
 * selects text with it. The key is the Command key, and the Control key
 * where the keyboard has none: on a Mac the Control key with a click is the
 * secondary click. With the Shift key held as well the click does what the
 * target's rows give that click, and what the click with the key alone does
 * where they give it nothing. A file's rows are its opener's (`linkRows`),
 * and a file whose opener is not given is shown in Finder, as a path is.
 */
export function linkClick(kind: LinkTarget["kind"], click: { meta: boolean; ctrl: boolean; shift: boolean }, mac: boolean, opener: FileOpener = "finder"): LinkAct | null {
  if (!(mac ? click.meta : click.ctrl)) return null;
  const rows = linkRows(kind, opener);
  const row = (click.shift ? rows.find((listed) => listed.click === "shiftKey") : undefined) ?? rows.find((listed) => listed.click === "key");
  return row ? row.act : null;
}

/** A link's card: the whole target on its first line, and a row for each thing a person can do with it, with the keys that do it, empty where no click does. */
export interface LinkCard {
  title: string;
  rows: { text: string; keys: string; act: LinkAct }[];
}

/** How long, in milliseconds, the pointer rests on a link before its card shows, and how long the card stays once the pointer is on neither the link nor the card, which is the time the pointer has to go from one to the other. */
export const CARD_SHOW_MS = 300;
export const CARD_LEAVE_MS = 200;

/** The card of a link: its target whole, the address or the path, and its rows, each with the click that does what it names, as `linkClick` answers that click on a keyboard that is a Mac's or is not, for a file with the same `opener`. A row that copies names no click. */
export function linkCard(target: LinkTarget, mac: boolean, opener: FileOpener = "finder"): LinkCard {
  const keys = { key: mac ? "\u2318 Click" : "Ctrl Click", shiftKey: mac ? "\u21e7 \u2318 Click" : "Shift Ctrl Click" };
  return {
    title: target.kind === "web" ? target.address : target.path,
    rows: linkRows(target.kind, opener).map(({ text, act, click }) => ({ text, keys: click === null ? "" : keys[click], act })),
  };
}

/**
 * Whether a link's card stays at a key pressed in the pane, from the key
 * event's `key`. It stays at a modifier key pressed by itself, the Command,
 * Shift, Control or Option key: the card's rows name clicks made with those
 * keys held, so a person who reads one holds the key and then clicks. Any
 * other key takes the card away, with or without a modifier key held.
 */
export function cardStaysAt(key: string): boolean {
  return key === "Meta" || key === "Shift" || key === "Control" || key === "Alt";
}

/**
 * Whether a key opens a menu: M alone, read by its place on the keyboard, or
 * F10 with the Shift key. On macOS no key raises the event a press of the
 * right button raises, so the window reads the key itself. `modified` says
 * that the Command, the Control or the Option key is held. The key is not
 * read in a field, a terminal's among them, while a dialog is open or while
 * a menu is open.
 */
export function menuKey(key: { code: string; shift: boolean; modified: boolean }, where: { dialogOpen: boolean; menuOpen: boolean; inField: boolean }): boolean {
  if (where.dialogOpen || where.menuOpen || where.inField || key.modified) return false;
  return key.shift ? key.code === "F10" : key.code === "KeyM";
}

/**
 * What the menu's key opens a menu for: the work item of the line the
 * keyboard is on, or the repository of the row it is on, and where it is on
 * neither, the work item of the `selected` line of the list in front.
 * Nothing where no list is in front or the list has no line.
 */
export function menuTarget(on: { workItem?: number; repository?: number }, selected: number | undefined): { workItem: number } | { repository: number } | null {
  if (on.workItem !== undefined) return { workItem: on.workItem };
  if (on.repository !== undefined) return { repository: on.repository };
  return selected === undefined ? null : { workItem: selected };
}

/**
 * What the press of a menu's item does. On a work item's menu: opens the
 * rename dialog, sets the work item's pin, its mute or the group it stands
 * in, where `groupId` null is none, archives it, opens
 * the dialog of its delete, opens the issue it was picked from on GitHub
 * (`link`), or, on an archived one's, restores it. On a
 * repository's: opens its settings, its
 * icon's dialog or its removal's, hides it, opens the screen of its archived
 * work items, or, for `group`, opens the dialog of a new group. On both:
 * writes a text to the clipboard, or, from an item of the "Open in" submenu,
 * opens a folder in Finder, where `app` is null, or in an installed app.
 * On a pane's tab's menu: opens the dialog that renames the pane `id`, sets
 * its tab's colour, where `colour` null takes the colour off, or closes the
 * panes `ids` names, in the tabs' order, after one dialog where the session
 * of any of them is working.
 */
export type MenuAction =
  | { do: "rename" | "route" | "account" | "archive" | "restore" | "delete"; id: number }
  | { do: "open"; folder: string; app: string | null }
  | { do: "link"; url: string }
  | { do: "copy"; text: string }
  | { do: "set"; id: number; pinned?: boolean; muted?: boolean; groupId?: number | null }
  | { do: "settings" | "icon" | "records" | "archived" | "group" | "hide" | "remove"; id: number }
  | { do: "pane"; accountId: number | null }
  | { do: "closePanes"; ids: number[] }
  | { do: "renamePane"; id: number }
  | { do: "colourPane"; id: number; colour: TabColour | null };

/** One item of a menu or of a submenu, which a press acts on: its words, the sentence a pointer over it is told, what its press does, and whether a rule stands above it, where another part of the menu begins. */
export interface MenuItem {
  label: string;
  /** What a press does, in other words than the label's. */
  description: string;
  action: MenuAction;
  divides: boolean;
}

/** An entry of a menu that opens a submenu beside it and does nothing else: its words, the sentence a pointer over it is told, the items of its submenu, and whether a rule stands above it. An item of a submenu opens no submenu, so a menu has one level under it. */
export interface Submenu {
  label: string;
  /** What the submenu lists, in other words than the label's. */
  description: string;
  opens: readonly MenuItem[];
  divides: boolean;
}

/** One item of a row of a menu, which a press acts on: its words, which a screen reader is told in place of a label it draws, the sentence a pointer over it is told, what its press does, the colour of the mark it draws, or null for the mark of no colour, and whether it is the one of the row that holds. */
export interface MenuRowItem {
  label: string;
  /** What a press does, opening with the item's words, since the item draws a mark and no words. */
  description: string;
  action: MenuAction;
  colour: TabColour | null;
  checked: boolean;
}

/** An entry of a menu that stands as a row of items, one of which holds, in place of one item: the row's words, which a screen reader is told, the sentence a pointer over the row is told, its items, and whether a rule stands above it. The arrow keys reach its items as they reach every other item of the menu. */
export interface MenuRow {
  label: string;
  /** What the row's items choose, in other words than the label's. */
  description: string;
  row: readonly MenuRowItem[];
  divides: boolean;
}

/** One entry of a menu: an item a press acts on, one that opens a submenu, or a row of items. */
export type MenuEntry = MenuItem | Submenu | MenuRow;

/**
 * Where a submenu stands, as the left and top of its box: its left edge at
 * the right edge of the `menu` that opens it, and its top edge at `top`, the
 * top edge of the item it opens from. Where its right edge would pass the
 * window's, `within`, its right edge stands at the menu's left edge. Where
 * neither side has room for its `size`, it is moved inside the window and
 * covers part of the menu. Where its bottom edge would pass the window's, it
 * is moved up, and never above the window's top or left of its left edge.
 */
export function submenuPlace(menu: { left: number; right: number }, top: number, size: { width: number; height: number }, within: { width: number; height: number }): { left: number; top: number } {
  const beside = menu.right + size.width <= within.width ? menu.right : menu.left - size.width >= 0 ? menu.left - size.width : Math.min(menu.right, within.width - size.width);
  return { left: Math.max(0, beside), top: Math.max(0, Math.min(top, within.height - size.height)) };
}

/** The "Open in" entry of a menu, with `whose` naming the folder in its descriptions. Its submenu lists Finder, then each of `apps` in the order they arrive, which is the editors before the terminals. Where no app is installed, or the main process has not answered yet, the submenu holds Finder alone. */
function openEntries(folder: string, whose: string, apps: readonly InstalledApp[]): Submenu {
  return {
    label: "Open in",
    description: `Choose where ${whose} folder opens: Finder, or an editor or a terminal installed on this Mac.`,
    opens: [
      { label: "Finder", description: `Show ${whose} folder in a Finder window.`, action: { do: "open", folder, app: null }, divides: false },
      ...apps.map(({ name, kind }) => ({ label: name, description: `Start ${name}, ${kind === "editor" ? "an editor" : "a terminal"}, on ${whose} folder.`, action: { do: "open" as const, folder, app: name }, divides: false })),
    ],
    divides: true,
  };
}

/**
 * A work item's menu, in its order: Rename; "Route…", which opens the
 * dialog that changes the work item's route and where its run ends; "Open in", whose submenu lists
 * Finder and each installed editor and terminal; "Open issue #<number> on
 * GitHub", where the work item was picked from an issue; Copy path, and Copy
 * branch name where the work item has a branch; "Account…", after "Route…", where `accounts` says the window offers a
 * choice of account (`offersAccounts`); Pin or Unpin, and Mute notifications or Unmute notifications; "Move
 * to" for each of `groups`, the groups of its repository, but the one it
 * stands in, and "Move out of" that one; Archive and Delete. The menu of an
 * archived work item holds Restore, "Open in", the issue's item, the two copies and Delete.
 * The folder that is opened and copied is the work item's worktree.
 */
export function workItemMenu(workItem: WorkItem, apps: readonly InstalledApp[], groups: readonly Group[], accounts = false): MenuEntry[] {
  const { id, worktree: folder } = workItem;
  const mark = issueMark(workItem);
  const open: MenuEntry[] = [openEntries(folder, "the work item's", apps), ...(mark === null ? [] : [{ label: mark.says, description: `Open ${mark.url} in the browser.`, action: { do: "link" as const, url: mark.url }, divides: false }])];
  const { branch } = workItem;
  const copies: MenuItem[] = [
    { label: "Copy path", description: "Put the worktree folder's whole path on the clipboard.", action: { do: "copy", text: folder }, divides: true },
    ...(branch === null ? [] : [{ label: "Copy branch name", description: `Put ${branch} on the clipboard.`, action: { do: "copy" as const, text: branch }, divides: false }]),
  ];
  // A delete removes the branch only where Owlery made it, which a daemon of an earlier build, sending no `ownsBranch`, did for every work item. A work item with no branch has none Owlery made.
  const removes = workItem.ownsBranch !== false ? "Remove the work item's worktree and its local branch from disk" : "Remove the work item's worktree from disk";
  const remove = (divides: boolean): MenuItem => ({ label: "Delete", description: `${removes}, after a dialog names what would be lost. Nothing on a remote is removed.`, action: { do: "delete", id }, divides });
  // A rename makes the branch of a work item with no branch yet, and renames only a branch Owlery made (../shared/protocol, `renameWorkItem`).
  const renames = branch === null ? "Give the work item another name, and make its branch from that name." : workItem.ownsBranch === false ? "Give the work item another name. Its branch keeps its name, since Owlery did not make it." : "Give the work item another name, and its branch too where the branch was never pushed.";
  const own = groups.find((group) => group.id === workItem.groupId);
  const moves: MenuItem[] = [
    ...groups.filter((group) => group !== own).map((group) => ({ label: `Move to ${group.name}`, description: `List the work item under the heading ${group.name} of its repository in the sidebar.`, action: { do: "set" as const, id, groupId: group.id }, divides: false })),
    ...(own ? [{ label: `Move out of ${own.name}`, description: "List the work item among its repository's ungrouped work items again.", action: { do: "set" as const, id, groupId: null }, divides: false }] : []),
  ].map((entry, at) => ({ ...entry, divides: at === 0 }));
  if (workItem.archivedAt !== null) return [{ label: "Restore", description: "Put the work item back among the repository's work items, with the panes it had.", action: { do: "restore", id }, divides: false }, ...open, ...copies, remove(true)];
  return [
    { label: "Rename", description: renames, action: { do: "rename", id }, divides: false },
    { label: "Route…", description: "Change the stages that run for this work item and where its run ends, with why.", action: { do: "route", id }, divides: false },
    ...(accounts ? [{ label: "Account…", description: "Choose the account the work item's new sessions run under.", action: { do: "account" as const, id }, divides: false }] : []),
    ...open,
    ...copies,
    workItem.pinned
      ? { label: "Unpin", description: "Let the work item stand among the others of its list again.", action: { do: "set", id, pinned: false }, divides: true }
      : { label: "Pin", description: "Keep the work item at the top of its list.", action: { do: "set", id, pinned: true }, divides: true },
    workItem.muted
      ? { label: "Unmute notifications", description: "Let this work item's sessions notify you again.", action: { do: "set", id, muted: false }, divides: false }
      : { label: "Mute notifications", description: "Raise no notification for this work item's sessions. Its line still shows its state.", action: { do: "set", id, muted: true }, divides: false },
    ...moves,
    { label: "Archive", description: "Take the work item off the lists and end its sessions. Its folder and its branch stay on disk, and a restore brings it back.", action: { do: "archive", id }, divides: true },
    remove(false),
  ];
}

/**
 * A repository's menu, in its order: Settings, Change icon and "Records and
 * check…", which a repository of a daemon of an earlier build, one that
 * sends no `records`, does not have; Show archived work items and New group;
 * "Open in", whose submenu lists Finder and each installed editor and
 * terminal; Copy path; Hide from sidebar and Remove. The folder that is
 * opened and copied is the repository's.
 */
export function repositoryMenu(repository: Repository, apps: readonly InstalledApp[]): MenuEntry[] {
  const { id, folder } = repository;
  const records: MenuItem[] = recordsOf(repository) === null ? [] : [{ label: "Records and check…", description: "See the place for work records and the pull request check of this repository, and set them up where it lacks one.", action: { do: "records", id }, divides: false }];
  return [
    { label: "Settings", description: "Change the name the sidebar shows and the branch new work items start from.", action: { do: "settings", id }, divides: false },
    { label: "Change icon", description: "Choose one character to show before the repository's name.", action: { do: "icon", id }, divides: false },
    ...records,
    { label: "Show archived work items", description: "List the work items of this repository that were archived.", action: { do: "archived", id }, divides: true },
    { label: "New group", description: "Make a heading to gather some of this repository's work items under.", action: { do: "group", id }, divides: false },
    openEntries(folder, "the repository's", apps),
    { label: "Copy path", description: "Put the repository folder's whole path on the clipboard.", action: { do: "copy", text: folder }, divides: true },
    { label: "Hide from sidebar", description: "Take the repository out of the sidebar. Its work items stay in the inbox.", action: { do: "hide", id }, divides: true },
    { label: "Remove", description: "Take the repository and its work items off Owlery's lists. Nothing on disk is removed unless you choose it in the dialog.", action: { do: "remove", id }, divides: false },
  ];
}

/** What a repository holds of the records place, or null for a repository of a daemon of an earlier build, which sends none: the window then offers no setup for it. */
export function recordsOf(repository: Repository): RecordsPlace | null {
  return (repository as { records?: RecordsPlace }).records ?? null;
}

/** Whether a repository lacks a part of the records place a setup would write: its root or its check's workflow. A registration of such a repository opens the dialog of the records place. */
export function lacksRecords(repository: Repository): boolean {
  const records = recordsOf(repository);
  return records !== null && (records.root === null || records.check === null);
}

/**
 * The repository a registration of `folder` was answered for, given the
 * repositories the window held when the answer arrived and the ones it holds
 * now: the one the lists gained, and where they gained none, the repository
 * whose folder is the one typed. None otherwise: a folder inside a
 * repository names it only to the daemon, which may read another
 * repository there than the one the lists hold above it.
 */
export function registered(folder: string, before: readonly Repository[], now: readonly Repository[]): Repository | undefined {
  const gained = now.filter((repository) => !before.some((known) => known.id === repository.id));
  if (gained.length === 1) return gained[0];
  const typed = folder.replace(/\/+$/, "");
  return now.find((repository) => repository.folder === typed);
}

/** What the daemon answered a plan of the records place with: the plan, or the error it refused the plan with. */
export type RecordsPlanned = RecordsPlan | { error: string };

/** The words of the dialog of the records place, and the state of its field and of its buttons. */
export interface RecordsWords {
  head: string;
  /** What Owlery does in the repository and what is out of scope, said whatever the plan holds. */
  scope: string;
  /** Of a plan that moves the check: the version the workflow fetches the check at and the version the commit moves it to. Empty otherwise. */
  move: string;
  /** The branch and the subject of the commit a setup or a move makes, or empty where it makes none. */
  commit: string;
  /** Why the setup cannot run, or the daemon's refusal of the plan, or empty. */
  blocked: string;
  /** Each file of a plan that writes one: a file the setup writes with its whole text, and a file that stands with the sentence that it is kept. A move shows the workflow alone, with its whole text and the sentence that it is written over the committed file. */
  files: { path: string; text: string | null; says: string }[];
  /** Of a plan that moves the check: each work item whose records the daemon's readers refuse at its branch's head or did not read, by its title with its entry's sentence, under a head where any is named, and what those readers read, which leaves out the ones named as not read. Null for a plan that moves nothing. */
  unread: { head: string; items: { name: string; why: string }[]; says: string } | null;
  /** For a repository that holds every part: its root, its workflow and its broad gate command. */
  holds: string[];
  /** The field of the broad gate command: off where `config.json` stands, with the key's value. */
  gate: { shown: boolean; enabled: boolean; label: string; value: string; says: string };
  /** Of the workflow the plan names: how an administrator makes the inspection check required. Empty until a plan names one. */
  required: string;
  submit: { shown: boolean; enabled: boolean; label: string };
  cancel: string;
}

/** What the dialog of the records place says of the inspection check a workflow posts, by the workflow's path: it posts `inspection`, which an administrator makes required on GitHub. Nothing for no workflow. */
function requiredCheck(workflow: string | null): string {
  const unchanged = "Owlery changes no setting of the repository on GitHub.";
  if (workflow === null) return "";
  return `The workflow posts its verdict as the check \`inspection\` on each pull request's head commit. To hold a pull request until it is cleared, an administrator of the repository requires \`inspection\` on GitHub, in the repository's rules for the base branch, under the rule that requires status checks to pass. A pull request from a fork gets no \`inspection\` check, so a required one holds it until an administrator lets it through. ${unchanged}`;
}

/**
 * What the dialog of the records place says of a repository, given the plan
 * the daemon answered with, or null until it answers, the command the field
 * holds, and the command the plan was asked for. The scope's sentence
 * stands before anything is written, whatever the plan holds. A plan that
 * writes a file is shown whole, and the button that commits is on only
 * where the plan is of the command the field holds, is not blocked, and
 * writes no `config.json` with an empty command. A plan that writes none
 * and is not blocked is a repository that holds every part: the dialog
 * shows what it holds, and no button to commit. One that writes none and is
 * blocked is shown as a plan that writes a file is, with the refusal: the
 * repository has no folder for a root, git ignores where a work item's
 * records go below its root, something other than a folder stands there,
 * or its checkout does not hold a file of the place as its commit does.
 * Whichever the plan, the dialog says of the workflow it names, written or
 * kept, how an administrator makes the inspection check required on GitHub. A plan that moves
 * the check says the version the workflow fetches the check at and the one
 * the commit moves it to, shows the workflow alone with the text written
 * over the committed file, names each work item whose records the daemon's
 * readers refuse or did not read and what those readers read, hides the
 * field, and offers
 * "Move and commit", on where the plan is not blocked. A plan that moves
 * the records from a root in the earlier form says where they stand and
 * what the commit does with them, that an inspection cleared before the
 * move lapses at its commit, names each file that moves with the path
 * it moves to and whether it is rewritten, each file the commit removes and
 * the workflow it writes whole, says that a rule that requires the check
 * the removed workflow posted has to require `inspection`, hides the field, and offers "Move and
 * commit", on where the plan is not blocked.
 */
export function recordsDialog(repository: Repository, plan: RecordsPlanned | null, command: string, plannedFor: string | null): RecordsWords {
  const head = `Records and check: ${repository.name}`;
  const scope = "Owlery commits work records to this repository. A repository that cannot keep work records in its tree is out of scope for Owlery.";
  const label = "Broad gate command";
  const off = { shown: true, enabled: false, label: "Set up and commit" };
  const unplanned = { head, scope, move: "", commit: "", files: [], unread: null, holds: [], gate: { shown: false, enabled: false, label, value: "", says: "" }, required: "", cancel: "Not now" };
  if (plan === null) return { ...unplanned, blocked: "", submit: off };
  if ("error" in plan) return { ...unplanned, blocked: plan.error, submit: off };
  const held = recordsOf(repository);
  const config = plan.files.find((file) => file.path.endsWith("/config.json"));
  const required = requiredCheck(plan.files.find((file) => file.path.startsWith(".github/workflows/"))?.path ?? null);
  // The key's place and its value, as the daemon last read them.
  const kept = config === undefined ? "" : held?.broadGate == null ? `No \`Broad gate\` key in \`${config.path}\`.` : `Kept in \`${config.path}\`, under \`Broad gate\`.`;
  const migration = plan.migration ?? null;
  if (migration !== null) {
    const { from, moves, removes } = migration;
    const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
    return {
      ...unplanned,
      move: `The work records of this repository stand in \`${from}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. The commit moves each file to \`${ROOT}/\`, with its records rewritten in IADD's forms and every other line as it stands. It rewrites no earlier commit. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared. A repository whose rules require the check the removed workflow posted requires a check no workflow posts once this commit lands: an administrator requires \`inspection\` in its place.`,
      commit,
      blocked: plan.blocked ?? "",
      files: [
        ...moves.map((move) => ({ path: move.from, text: null, says: move.rewritten ? `\`${move.from}\` moves to \`${move.to}\`, rewritten in IADD's forms.` : `\`${move.from}\` moves to \`${move.to}\` as it stands.` })),
        ...removes.map((path) => ({ path, text: null, says: `The commit removes \`${path}\`.` })),
        ...plan.files.filter((file) => file.text !== null).map((file) => ({ ...file, says: "The commit writes this file whole." })),
      ],
      // Owlery's workflow stands once the move is committed, written by it or kept.
      required: requiredCheck(".github/workflows/owlery-inspection.yml"),
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  if (plan.blocked === null && plan.files.every((file) => file.text === null)) {
    const [readme, , workflow] = plan.files;
    const gate = config === undefined || held?.broadGate == null ? kept : `Broad gate: \`${held.broadGate}\`, kept in \`${config.path}\` under \`Broad gate\``;
    return {
      ...unplanned,
      blocked: "",
      required,
      holds: [`Records: \`${readme?.path.replace(/README\.md$/, "") ?? ""}\``, `Check: \`${workflow?.path ?? ""}\``, gate],
      submit: { ...off, shown: false },
      cancel: "Close",
    };
  }
  const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
  const move = plan.move ?? null;
  if (move !== null) {
    // The one file a move writes is the workflow, over the committed one; the files it keeps are not shown.
    const moved = plan.files.filter((file) => file.text !== null);
    const named = (plan.unread ?? []).map(({ title, why }) => ({ name: title, why }));
    const readers = "with the readers that cases hold to the check's answers. It read none of the check's other arms.";
    const read = `Owlery read the round records, the broad gate's run and the inspection of each work item of this repository at its branch's head, ${readers}`;
    // An entry can be a work item that was not read, so where any is named the sentence leaves those out by their own words.
    const readBut = `Owlery read the round records, the broad gate's run and the inspection at its branch's head of each work item of this repository but those named here as not read, ${readers}`;
    return {
      ...unplanned,
      move: `\`${moved[0]?.path ?? ""}\` fetches the pull request check of Owlery ${move.from}, older than this app. The commit moves it to Owlery ${move.to}.`,
      commit,
      blocked: plan.blocked ?? "",
      files: moved.map((file) => ({ ...file, says: `The commit writes this text over the committed \`${file.path}\`, whole.` })),
      unread:
        named.length > 0
          ? { head: "Work items whose records Owlery's readers refuse or did not read", items: named, says: `${readBut} Once the check moves, it may refuse the pull requests of the work items named.` }
          : { head: "", items: [], says: `${read} They refuse no work item's records, and the moved check may still refuse a pull request through another arm.` },
      required,
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  const writesConfig = config !== undefined && config.text !== null;
  const proposed = writesConfig && plan.proposedBroadGate !== null && command === plan.proposedBroadGate;
  return {
    head,
    scope,
    move: "",
    commit,
    blocked: plan.blocked ?? "",
    files: plan.files.map((file) => ({ ...file, says: file.text === null ? `\`${file.path}\` stands and is kept.` : "" })),
    unread: null,
    holds: [],
    gate: {
      shown: config !== undefined,
      enabled: writesConfig,
      label,
      value: writesConfig ? command : (held?.broadGate ?? ""),
      says: writesConfig ? `Kept in \`${config.path}\`, under \`Broad gate\`.${proposed ? " Owlery read this command from the repository's `package.json`: change it where the repository's whole check is another." : ""}` : kept,
    },
    required,
    submit: { ...off, enabled: plan.blocked === null && plannedFor === command && (!writesConfig || command.trim() !== "") },
    cancel: "Not now",
  };
}

/** What a pointer over the "+" button at the sidebar's top is told: it creates a work item, and its form is where a repository is registered alone. */
export const NEW_WORK_ITEM_SAYS = "Create a work item: a new worktree in a repository, on a branch picked in the form or made later. The form can also register a repository alone.";
/** What a pointer over the form's choice "Register the repository only" is told. */
export const REGISTER_ONLY_SAYS = "Add the repository to the sidebar without creating a work item, a branch or a worktree.";

/** The two icon buttons of a repository's row: the name of each, which a screen reader is told, and what a pointer over it is told that a press does. */
export function rowButtons(repositoryName: string): Record<"add" | "menu", { name: string; says: string }> {
  return {
    add: { name: `New work item in ${repositoryName}`, says: `Create a work item in ${repositoryName}: a new worktree.` },
    menu: { name: `Menu of ${repositoryName}`, says: `Open the menu of ${repositoryName}: its settings, its icon, hiding it and removing it.` },
  };
}

/** The button a repository's row holds before its "+" where its main checkout holds a root in the earlier form, `root`, and no records root: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the records. */
export function earlierButton(repositoryName: string, root: string): { label: string; says: string } {
  return { label: "Records in the earlier form", says: `The work records of ${repositoryName} stand in \`${root}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. Open to read the commit that moves them to IADD's forms.` };
}

/** The button a repository's row holds before its "+" where its pull request check is of an older Owlery than the app: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the check. */
export function checkButton(repositoryName: string, version: string): { label: string; says: string } {
  return { label: `Check ${version}`, says: `The pull request check of ${repositoryName} is Owlery ${version}'s, older than this app. Open to read the commit that moves it.` };
}

/** What the daemon answered a rename's plan with: what a `renamePlan` carries, or the error it refused the plan with. */
export type RenamePlanned = { branch: string | null; blocked: string | null } | { error: string };

/**
 * The rename dialog's choice "Rename the branch too", given the plan the
 * dialog holds for the name typed, or null until the daemon has answered,
 * and whether the work item has a branch: whether the person can take the
 * choice, whether it stands taken and cannot be taken back (`makes`), and
 * what the dialog says under it. For a work item with a branch it says the
 * branch the rename gives, or why the branch keeps its name. For one with no
 * branch yet, the rename makes its branch (../shared/protocol, `renameWorkItem`), so
 * the choice stands taken where the plan names the branch it makes, and it
 * says why none can be made where the plan is blocked.
 */
export function renameChoice(plan: RenamePlanned | null, branched: boolean): { enabled: boolean; makes: boolean; says: string } {
  if (plan === null) return { enabled: false, makes: false, says: "" };
  if ("error" in plan) return { enabled: false, makes: false, says: plan.error };
  if (plan.blocked !== null || plan.branch === null) return { enabled: false, makes: false, says: plan.blocked ?? "" };
  if (!branched) return { enabled: false, makes: true, says: `The rename makes the branch ${plan.branch}.` };
  return { enabled: true, makes: false, says: `The branch becomes ${plan.branch}.` };
}

/**
 * The tabs of a work item's view: its panes as the daemon lists them, whether
 * their process runs or has exited, in the order of their ids. An exited
 * pane keeps its tab until it is closed, and the daemon keeps its last output.
 */
export function paneTabs(workItem: WorkItem, sessions: readonly SessionInfo[]): SessionInfo[] {
  return sessions.filter((session) => session.workItemId === workItem.id).sort((a, b) => a.id - b.id);
}

/**
 * The menu of a pane's tab, `session` being its pane and `tabs` the panes of
 * its work item in the tabs' order (`paneTabs`), in its order: "Rename…",
 * which opens the dialog that names the pane; the row of colours, Green,
 * Blue, Pink and No colour, which checks the tab's colour, or No colour
 * where it has none; and, under a rule, "Close Pane"; "Close Other Panes",
 * which closes every other pane of the work item, exited ones among them,
 * where the work item has another tab; and "Close Panes to the Right", which
 * closes every pane whose tab stands after this one, where one does.
 * "Rename…" and the row stand only where the session carries a `name`
 * field, null or a name: a daemon of an earlier build sends none, keeps no
 * name and no colour, and would answer no request to set one. An item that
 * would close nothing is left out, since the form of a menu draws no item
 * disabled. Each close item closes its panes through one close, which asks once
 * where any of them is working (./work-item-view, `closePanes`).
 */
export function tabMenu(session: SessionInfo, tabs: readonly SessionInfo[]): MenuEntry[] {
  const others = tabs.filter((tab) => tab.id !== session.id).map((tab) => tab.id);
  const at = tabs.findIndex((tab) => tab.id === session.id);
  const right = at === -1 ? [] : tabs.slice(at + 1).map((tab) => tab.id);
  const marks = session.name !== undefined;
  const close = (label: string, description: string, ids: number[], divides = false): MenuItem[] => (ids.length === 0 ? [] : [{ label, description, action: { do: "closePanes", ids }, divides }]);
  const held = session.colour ?? null;
  const swatch = (colour: TabColour | null, label: string, description: string): MenuRowItem => ({ label, description, action: { do: "colourPane", id: session.id, colour }, colour, checked: colour === held });
  const named: MenuEntry[] = marks
    ? [
        { label: "Rename…", description: "Give this pane's tab a name of its own, which the window names the pane by everywhere.", action: { do: "renamePane", id: session.id }, divides: false },
        {
          label: "Colour",
          description: "Mark this pane's tab with a colour, which its tooltip names.",
          row: [
            ...TAB_COLOURS.map((colour) => swatch(colour, COLOUR_WORDS[colour], `${COLOUR_WORDS[colour]} draws a ${colour} bar along the bottom of this pane's tab.`)),
            swatch(null, NO_COLOUR, `${NO_COLOUR} takes the colour's bar off this pane's tab.`),
          ],
          divides: false,
        },
      ]
    : [];
  return [
    ...named,
    ...close("Close Pane", "End this pane's process and close its tab. Where its session is working, a dialog asks first.", [session.id], marks),
    ...close("Close Other Panes", "End every other pane of the work item and close their tabs. Where a session among them is working, a dialog asks first.", others),
    ...close("Close Panes to the Right", "End the panes whose tabs stand after this one and close their tabs. Where a session among them is working, a dialog asks first.", right),
  ];
}

/**
 * The pane in front when a view shows `tabs`: the one that was `last` in
 * front in that view where it is still a tab, and otherwise the live pane
 * with the highest id, or the tab with the highest id where none is alive.
 * Nothing where there is no tab.
 */
export function paneInFront(tabs: readonly SessionInfo[], last: number | undefined): number | undefined {
  if (tabs.some((tab) => tab.id === last)) return last;
  const recent = [...tabs].sort((a, b) => b.id - a.id);
  return (recent.find((tab) => tab.alive) ?? recent[0])?.id;
}

/** The most panes a work item's view shows side by side: the cap a person set on panes, the proposal where none is set, and `PANES_WITHOUT_CAP` where the daemon keeps no cap. */
export function paneCap(machine: Machine | null): number {
  return machine === null ? PANES_WITHOUT_CAP : (machine.panes.set ?? machine.panes.proposed);
}

/** The lines of history a pane's terminal holds: the scrollback a person set, its proposal where none is set, and `SCROLLBACK_WITHOUT_DAEMON` where the daemon sends no scrollback, as one of an earlier build or one given no reader of the machine. */
export function paneScrollback(machine: Machine | null): number {
  return machine?.scrollback === undefined ? SCROLLBACK_WITHOUT_DAEMON : (machine.scrollback.set ?? machine.scrollback.proposed);
}

/** The title of "Side by side", which names the cap on the panes it shows. */
export function sideBySideTitle(cap: number): string {
  return cap === 1 ? "Show one of this work item's panes at a time" : `Show up to ${String(cap)} of this work item's panes at once`;
}

/**
 * Where each of `count` tiles stands where "Side by side" lays the stage out:
 * in the tabs' order, row by row, in two columns for 2 to 4 tiles, three for
 * 5 to 9 and four for 10 to 16, the last tile spanning what is left of its
 * row. One tile, or none, is no grid, and has one column.
 */
export function stageGrid(count: number): { columns: number; tiles: { row: number; column: number; span: number }[] } {
  const columns = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const tiles = Array.from({ length: count }, (_, place) => ({ row: Math.floor(place / columns) + 1, column: (place % columns) + 1, span: place === count - 1 ? columns - (place % columns) : 1 }));
  return { columns, tiles };
}

/**
 * The panes on the stage of a view that shows `tabs`, in the tabs' order,
 * and the one of them in front, which has the keyboard. `recent` is the panes
 * that were in front in that view, the most recent first. The view's stage
 * order is the panes of `recent` that are still tabs, in that order, and
 * then the tabs that are not in `recent`, which were never in front, the
 * highest id first. The pane in front is `paneInFront`'s for the first of
 * `recent`. Where "Side by side" is not pressed, it is alone on the stage.
 * Where it is pressed, the stage holds up to `most` panes, the cap on panes
 * side by side (`paneCap`): the one in
 * front, then the panes of the stage order. A pressed tab is the first of
 * `recent`, so it takes the place of the shown pane last in the stage order.
 * A closed pane that `recentKept` left first takes no place: the stage holds
 * the first `most` panes of the stage order, and the pane in front is
 * `paneInFront`'s among them. Where fewer than `most` of the tabs
 * were in front, tabs never in front are among them, and one of those can
 * be the pane in front.
 */
export function stageOf(tabs: readonly SessionInfo[], recent: readonly number[], sideBySide: boolean, most: number): { front: number | undefined; shown: number[] } {
  const ids = tabs.map((tab) => tab.id);
  const never = ids.filter((id) => !recent.includes(id)).sort((a, b) => b - a);
  // A set keeps each pane at the first place it is named.
  const byRecency = [...new Set([...recent.filter((id) => ids.includes(id)), ...never])];
  const closedFirst = sideBySide && recent.length > 0 && !ids.includes(recent[0] as number);
  const candidates = closedFirst ? tabs.filter((tab) => byRecency.slice(0, most).includes(tab.id)) : tabs;
  const front = paneInFront(candidates, recent[0]);
  if (front === undefined) return { front, shown: [] };
  if (!sideBySide) return { front, shown: [front] };
  const top = [...new Set([front, ...byRecency])].slice(0, most);
  return { front, shown: ids.filter((id) => top.includes(id)) };
}

/**
 * The panes that were in front in a view, the most recent first, once the
 * daemon lists only `listed`. A pane it no longer lists leaves, except the
 * first one: that one stays as the pane last in front, so `paneInFront`
 * finds it is no tab and gives the live pane with the highest id, which
 * `stageOf` takes from the first panes of its stage order, as many as the cap,
 * where "Side by side" is pressed, tabs never in front among them where
 * fewer of the tabs were in front, or the one of those panes with the
 * highest id where none of them runs. Were it taken out, the pane in front
 * before it would come in front, an exited one included.
 */
export function recentKept(recent: readonly number[], listed: ReadonlySet<number>): number[] {
  return recent.filter((pane, place) => place === 0 || listed.has(pane));
}

/** Whether the window tells a pane's process the size of the pane's screen: only where the daemon lists the pane with its process running. The pseudo-terminal of a process that exited is closed, and a daemon built before it ignored such a size failed on it. */
export function tellsSize(sessions: readonly SessionInfo[], pane: number): boolean {
  return sessions.some((session) => session.id === pane && session.alive);
}

/** A screen of the pool, by its place there, and a pane. */
export interface ScreenAndPane {
  screen: number;
  pane: number;
}

/**
 * What the pool of terminal screens does when the stage shows `stage`,
 * `holds` being the pane each screen holds now, or nothing for a free one. A
 * pane that stays on the stage keeps its screen. The screen of a pane that
 * left is given back, `back`. A pane that comes on takes the first free
 * screen, one given back here among them, and only where none is free a new
 * one, whose place is one past the pool's end, `taken`. `holds` is the pool
 * after both.
 */
export function screenMoves(holds: readonly (number | undefined)[], stage: readonly number[]): { holds: (number | undefined)[]; back: ScreenAndPane[]; taken: ScreenAndPane[] } {
  const after = holds.map((pane) => (pane !== undefined && stage.includes(pane) ? pane : undefined));
  const back = holds.flatMap((pane, screen) => (pane !== undefined && after[screen] === undefined ? [{ screen, pane }] : []));
  const taken: ScreenAndPane[] = [];
  for (const pane of stage) {
    if (after.includes(pane)) continue;
    const free = after.indexOf(undefined);
    const screen = free === -1 ? after.length : free;
    after[screen] = pane;
    taken.push({ screen, pane });
  }
  return { holds: after, back, taken };
}

/**
 * What the window does with a `replay` or an `output` of a pane, `awaited`
 * being the replays it asked for with an `attach` and has not received: the
 * count after the message, and whether the message is written into the
 * pane's screen. The last replay asked for is written and no other, since it
 * holds what the earlier ones held. Output before it is dropped, since the
 * replay holds that too.
 */
export function replayStep(awaited: number, kind: "replay" | "output"): { awaited: number; write: boolean } {
  if (kind === "output") return { awaited, write: awaited === 0 };
  return { awaited: Math.max(0, awaited - 1), write: awaited === 1 };
}

/** What a screen's turns need of its terminal: a piece it is handed is drawn later, in the order the pieces were handed, and `drawn` runs once the terminal has drawn that piece. */
export interface TerminalWrites {
  write(data: string, drawn?: () => void): void;
}

/** Whose a terminal screen is: the pane on it, and the pane that what its terminal hands the window goes to. */
export interface ScreenTurns {
  /** The pane on the screen, or nothing while the screen is free. */
  readonly pane: number | undefined;
  /** Puts `pane` on the screen. Where `drawnBefore` holds, the window drew the pane before, and nothing is sent in this turn until the terminal has drawn a piece written in it with `answered` false, which is the pane's replay. */
  take(pane: number, drawnBefore?: boolean): void;
  /** Takes the screen back from the pane on it, and empties the terminal after what it has still to draw. */
  giveBack(): void;
  /** Hands the terminal what the pane on the screen printed. Where `answered` is false, nothing is sent until the terminal has drawn it, and once it is drawn a pane that came back is sent what it is sent again. */
  write(data: string, answered: boolean): void;
  /** The pane that what the terminal hands the window now goes to, or nothing where it is sent to nobody. */
  receiver(): number | undefined;
}

/**
 * The turns of the panes on one terminal screen, kept in the order of the
 * terminal's writes. A terminal hands the window what a person types and
 * what it answers a program's question with through one path. A person's
 * keys arrive at once. An answer arrives when the terminal draws the
 * question, which can be after the screen passed to another pane. So nothing
 * is sent until the terminal has drawn everything it was handed before the
 * pane on the screen took it, and what a person types in that span is not
 * sent either. Nothing is sent while the terminal draws a piece written
 * with `answered` false, and nothing from a free screen.
 *
 * A pane the window drew before and that takes the screen again is sent
 * nothing from its take until the terminal has drawn its replay. The screen
 * was emptied when the pane before it left, so until then the terminal
 * holds none of the modes the pane's program set, such as pastes in
 * brackets, and would encode a paste or a key without them. What a person
 * types or pastes in that span is dropped. A pane the window draws for the
 * first time is sent what it is sent before its replay: the terminal's
 * answers to that replay's questions must reach its program, and they leave
 * by the same path as a person's keys.
 */
export function screenTurns(term: TerminalWrites): ScreenTurns {
  let pane: number | undefined;
  // The turns the screen has had, and the turn whose output the terminal has reached.
  let turn = 0;
  let reached = 0;
  // The pieces the terminal is drawing whose answers are not sent.
  let muted = 0;
  // Whether the pane on the screen came back, and the terminal has not yet drawn the replay written in this turn.
  let unreplayed = false;
  return {
    get pane() {
      return pane;
    },
    take(next, drawnBefore = false) {
      pane = next;
      turn += 1;
      unreplayed = drawnBefore;
      const taken = turn;
      // An empty piece is drawn in its place among the others, so its callback runs once the terminal has drawn everything handed to it before this turn.
      term.write("", () => {
        reached = taken;
      });
    },
    giveBack() {
      pane = undefined;
      // The reset is handed to the terminal as output is, so what it has still to draw of the pane that leaves is drawn before the reset and not into the next pane's screen.
      term.write("\u001bc");
    },
    write(data, answered) {
      if (answered) {
        term.write(data);
        return;
      }
      muted += 1;
      const written = turn;
      term.write(data, () => {
        muted -= 1;
        // A replay written in an earlier turn says nothing of the modes of the pane on the screen now.
        if (written === turn) unreplayed = false;
      });
    },
    receiver: () => (reached === turn && muted === 0 && !unreplayed ? pane : undefined),
  };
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

/**
 * What the "New work item" form sends of its fields, in a creation and in a
 * plan, or why it sends nothing. `name` is the name the window generated for
 * this opening of the form, and the title may be empty: the daemon then names
 * the work item by `name`. `base` is the menu's choice, and null where the
 * menu holds none or the request is a plan. `branch` is the branch picked to
 * check out (`branchMenu`), and null where none is picked or the request is
 * a plan: the daemon then makes the worktree with no branch. `issues` are
 * the numbers of the issues picked in the "Issue" field, in the order picked,
 * and none where none is picked or the request is a plan. An empty folder
 * is refused here, in the form's own words. The daemon refuses every folder
 * that is not absolute, since it would run git with one in the daemon's own
 * folder.
 */
export function workItemFields(repo: string, title: string, name: string, base: string | null, branch: string | null, issues: readonly number[] = []): { repo: string; title: string; name: string; base?: string; branch?: string; issues?: number[] } | { error: string } {
  const fields = { repo: repo.trim(), title: title.trim(), name, ...(base === null ? {} : { base }), ...(branch === null ? {} : { branch }), ...(issues.length === 0 ? {} : { issues: [...issues] }) };
  if (!fields.repo) return { error: "Choose the repository folder." };
  return fields;
}

/** The folder the form registers a repository by, where "Register the repository only" is chosen: the repository field's text without the spaces around it. An empty one is refused here, in the words a creation's is. */
export function registerFields(repo: string): { folder: string } | { error: string } {
  const folder = repo.trim();
  return folder ? { folder } : { error: "Choose the repository folder." };
}

/** A local branch a worktree of the repository has checked out, and that worktree's folder, as a `workItemPlan` names it. */
export interface HeldBranch {
  branch: string;
  folder: string;
}

/** What the daemon answered a plan with: what a `workItemPlan` carries, its `disk` null where it sent none, its `held` null where it sent none, as a daemon of an earlier build, which cuts the plan's branch at the creation, and `owl`, `defaultBranch` and `personMerges` false, null and `PERSON_MERGES_DEFAULT` where it sent none; or the error it refused the plan with. */
export type PlanAnswered = { branch: string; worktree: string; localBases: string[]; remoteBases: string[]; held: HeldBranch[] | null; defaultBase: string | null; setupCommand: string | null; includes: boolean; disk: PlanDisk | null; owl: boolean; defaultBranch: string | null; personMerges: string[] } | { error: string };

/**
 * What the "New work item" form holds of its latest plan: the daemon's
 * answer, and `repo`, the repository field's text the plan was asked for,
 * without the spaces around it.
 */
export type FormPlan = { repo: string } & PlanAnswered;

/**
 * Which of the form's plans a message from the daemon answers, by its request
 * id: the `latest` one, which the form shows, an `earlier` one, which it does
 * not, or none, `other`. `asked` holds the ids of the plans not yet answered.
 */
export function planAnswer(latest: number | undefined, asked: ReadonlySet<number>, requestId: number): "latest" | "earlier" | "other" {
  if (!asked.has(requestId)) return "other";
  return requestId === latest ? "latest" : "earlier";
}

/** The plan the form holds, where it was asked for the text the repository field holds now. */
function planOf(plan: FormPlan | null, repo: string): FormPlan | null {
  return plan !== null && plan.repo === repo.trim() ? plan : null;
}

/** A part of the words in the form's place of the branch: a branch's name, `fact`, which the form sets in `--font-fact`, or words around one. */
export interface PlanPart {
  text: string;
  fact: boolean;
}

/**
 * The local branch a creation checks out for a remote's branch the form
 * offers, such as `release` for `origin/release`: the name after the
 * remote's, which the plan does not name apart, so the first slash is read
 * as the end of it.
 */
function localOf(remoteBranch: string): string {
  return remoteBranch.slice(remoteBranch.indexOf("/") + 1);
}

/**
 * What the place of the branch says of a creation (`planLine`), where the
 * plan names the branches worktrees hold, given the branch picked in the
 * form's "Branch" menu, or "" for none: that the first commit or a rename
 * makes the branch the plan names, or, where `issue` says an issue is
 * picked, that the creation makes it with the issue's record; that a local
 * branch is checked out, and
 * that a remote's branch is checked out as a local branch of its name that
 * tracks it, or as the local branch of that name where one stands, as the
 * daemon does (../shared/protocol, `createWorkItem`).
 */
function branchParts(plan: { branch: string; localBases: string[] }, picked: string, issue: boolean): PlanPart[] {
  const words = (text: string): PlanPart => ({ text, fact: false });
  const name = (text: string): PlanPart => ({ text, fact: true });
  if (picked === "") return issue ? [words("Makes "), name(plan.branch), words(" with the issue's record.")] : [words("No branch yet. The first commit or a rename makes "), name(plan.branch), words(".")];
  if (plan.localBases.includes(picked)) return [words("Checks out "), name(picked), words(".")];
  const local = localOf(picked);
  if (plan.localBases.includes(local)) return [words("Checks out "), name(local), words(".")];
  return [words("Checks out "), name(local), words(", tracking "), name(picked), words(".")];
}

/**
 * What the form shows under the name: what the creation does of the branch,
 * as `branchParts` says it for `picked`, the branch the "Branch" menu holds
 * or "" for none, and for `issues`, how many issues are picked; the folder the work item will get, and the setup its
 * repository names, before the person creates it: the copy where
 * `.worktreeinclude` stands, and the command `.worktreesetup` holds; and the
 * warning of the room the worktrees would take, one for each issue picked
 * and one where none is, where the daemon sent its disk
 * (`shared/machine.ts#planWarning`). With two issues or more picked, each
 * work item takes a branch and a folder of its issue's title, so the place
 * names neither, and holds the setup and the warning alone. Where the plan names no held
 * branches, as a daemon of an earlier build's, which cuts the plan's branch
 * at the creation, the place shows that branch's name alone. Where the
 * daemon refused the plan, `failed`, its message stands in the branch's
 * place. Nothing where the form holds no answer for the repository field's
 * text.
 */
export function planLine(plan: FormPlan | null, repo: string, picked: string, issues = 0): { branch: PlanPart[]; worktree: string; setup: string; warning: string; failed: boolean } {
  const shown = planOf(plan, repo);
  if (shown === null) return { branch: [], worktree: "", setup: "", warning: "", failed: false };
  if ("error" in shown) return { branch: [{ text: shown.error, fact: false }], worktree: "", setup: "", warning: "", failed: true };
  const setup = [shown.includes ? "Copies the ignored files .worktreeinclude names from the main checkout." : null, shown.setupCommand === null ? null : `Then runs: ${shown.setupCommand.trim()}`].filter((sentence) => sentence !== null).join(" ");
  const warning = shown.disk === null ? "" : planWarning(shown.disk, Math.max(issues, 1));
  if (issues > 1) return { branch: [], worktree: "", setup, warning, failed: false };
  const branch = shown.held === null ? [{ text: shown.branch, fact: true }] : branchParts(shown, picked, issues > 0);
  return { branch, worktree: shown.worktree, setup, warning, failed: false };
}

/** A branch the person picked in the form's "Branch" menu, and the repository field's text it was picked under. */
export interface BranchChoice {
  repo: string;
  branch: string;
}

/** An option of the form's "Branch" menu: the branch, the words it shows, and whether it cannot be picked, as a branch a worktree has checked out. */
export interface BranchOption {
  value: string;
  label: string;
  disabled: boolean;
}

/**
 * The form's "Branch" menu, under "Starts from": whether it is `shown`, the
 * `local` branches and the `remote` ones, each as an option, and the `value`
 * picked, "" for "No branch yet", which stands first and is chosen when the
 * form opens. A branch a worktree has checked out, the main checkout among
 * them, cannot be picked, and its label ends in that worktree's folder; so
 * does a remote's branch whose local branch of its name is held, which the
 * daemon would check out. The value is the person's choice while the
 * repository field's text is the one it was made under and the menu offers
 * it, and otherwise "". The menu is hidden where the plan names no held
 * branches, as a daemon of an earlier build's, which picks no branch, and
 * holds nothing where the form holds no answer for the field's text or the
 * daemon refused the plan.
 */
export function branchMenu(plan: FormPlan | null, choice: BranchChoice | null, repo: string): { shown: boolean; local: BranchOption[]; remote: BranchOption[]; value: string } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { shown: true, local: [], remote: [], value: "" };
  if (shown.held === null) return { shown: false, local: [], remote: [], value: "" };
  const held = shown.held;
  const option = (value: string, local: string): BranchOption => {
    const holder = held.find(({ branch }) => branch === local);
    return holder === undefined ? { value, label: value, disabled: false } : { value, label: `${value}, checked out in ${holder.folder}`, disabled: true };
  };
  const local = shown.localBases.map((branch) => option(branch, branch));
  const remote = shown.remoteBases.map((branch) => option(branch, localOf(branch)));
  const kept = choice !== null && choice.repo === shown.repo && [...local, ...remote].some((offered) => offered.value === choice.branch && !offered.disabled) ? choice.branch : "";
  return { shown: true, local, remote, value: kept };
}

/** An issue as a read of one gives it (../shared/protocol, `readIssue`): what a list gives, and its state. */
export type ReadIssue = ListedIssue & { state: "open" | "closed" };

/** What the "Issue" field of the form holds of its list of the repository's open issues, at one opening: not asked yet, asked, the issues the daemon listed, the newest with whether it cut them and the ones assigned to the person, or the sentence of its refusal, with whether a list asked again could answer otherwise, which it cannot where the daemon is of a build that lists no issues. */
export type IssueList = { state: "unasked" } | { state: "listing" } | { state: "listed"; issues: ListedIssue[]; assigned: ListedIssue[]; cut: boolean } | { state: "refused"; says: string; again: boolean };

/** What the field holds of the read of one issue by its number: asked, the issue read, or the sentence of its refusal. */
export type IssueRead = { state: "reading" } | { state: "read"; issue: ReadIssue } | { state: "refused"; says: string };

/** What the field holds of the search of GitHub for one words typed, at one opening of the form, kept by the words: asked, the issues the search found in `gh`'s order with whether they are as many as the daemon asks for, or the sentence of its refusal. */
export type IssueSearch = { state: "searching" } | { state: "found"; issues: ListedIssue[]; cut: boolean } | { state: "refused"; says: string };

/** No search asked at an opening. */
const NO_SEARCHES: ReadonlyMap<string, IssueSearch> = new Map();

/** The group a row of the field's list stands in: the issues assigned to the person, the newest, which a read of a number joins, and the issues GitHub's search found that neither holds. */
export type IssueGroup = "assigned" | "newest" | "found";

/** A row of the field's list: the issue's number, its title and its address, its labels and its assignees' logins in one text, the name of the work item the window holds that carries the issue, or null, whether the issue is closed, which only a read reaches, and the group it stands in. */
export interface IssueRow {
  number: number;
  title: string;
  url: string;
  facts: string;
  carriedBy: string | null;
  closed: boolean;
  group: IssueGroup;
}

/** What the field says where the daemon is of a build that lists no issues: its refusal says it does not know the request, or the window's wait ended the request unanswered (`answerWaits`). */
export const ISSUES_OLDER_SAYS = `Owlery's background process is from another build and lists no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says, after the words typed match no listed issue, where the daemon is of a build that searches no issues: its refusal of a search says it does not know the request, or the window's wait ended it. */
export const SEARCH_OLDER_SAYS = `Owlery's background process is from another build and searches no issues. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the field says where the repository the form names lacks the records place, which the creation from an issue writes the issue's record into. */
export const ISSUE_NEEDS_RECORDS = `A work item picked from an issue needs the records place, which this repository does not hold yet. "Records and check…" in its menu sets it up.`;

/** The sentence a refusal of a list, a search or a read of issues is shown with, and whether it says the daemon is of an earlier build, which does not know the request. */
export function issueRefusal(refusal: { message: string; unknown?: true }): { says: string; older: boolean } {
  const older = refusal.unknown === true || refusal.message === NOT_ANSWERED_SAYS;
  return { says: older ? ISSUES_OLDER_SAYS : refusal.message, older };
}

/** The repository, as `owner/name`, and the number an issue's address on GitHub names, or null for a text that is no issue's address, such as a pull request's. */
export function issueAddress(text: string): { repo: string; number: number } | null {
  const found = /^https?:\/\/[^/\s]+\/([^/\s]+\/[^/\s]+)\/issues\/([0-9]+)\/?(?:[?#]\S*)?$/u.exec(text.trim());
  if (!found) return null;
  const number = Number(found[2]);
  return Number.isSafeInteger(number) && number >= 1 ? { repo: found[1] ?? "", number } : null;
}

/** The issue a text typed in the field names by its number: `7` or `#7`, with no repository, or an issue's address, with the repository it names. Null where the text names none, so its words filter the list. */
export function typedIssue(text: string): { number: number; repo: string | null } | null {
  const typed = /^#?([0-9]+)$/u.exec(text.trim());
  if (!typed) return issueAddress(text);
  const number = Number(typed[1]);
  return Number.isSafeInteger(number) && number >= 1 ? { number, repo: null } : null;
}

/** Whether an issue's address names the repository `repo`, as GitHub names one, whatever the case of its letters. */
function ofRepository(url: string, repo: string): boolean {
  return issueAddress(url)?.repo.toLowerCase() === repo.toLowerCase();
}

/** A row of the list for an issue, in its group, with the work item of `carriers` that carries the issue's address. */
function issueRow(issue: ListedIssue, closed: boolean, carriers: readonly Pick<WorkItem, "title" | "issue">[], group: IssueGroup = "newest"): IssueRow {
  const facts = [issue.labels.join(", "), issue.assignees.join(", ")].filter((part) => part !== "").join(" · ");
  return { number: issue.number, title: issue.title, url: issue.url, facts, carriedBy: carriers.find((carrier) => carrier.issue?.url === issue.url)?.title ?? null, closed, group };
}

/** The listed issues in the order the list shows them, each once: the ones assigned to the person first, in the daemon's order, then the newest that are not among them. */
function listedIssues(list: IssueList): { issue: ListedIssue; group: "assigned" | "newest" }[] {
  if (list.state !== "listed") return [];
  const mine = new Set(list.assigned.map((issue) => issue.url));
  return [...list.assigned.map((issue) => ({ issue, group: "assigned" as const })), ...list.issues.filter((issue) => !mine.has(issue.url)).map((issue) => ({ issue, group: "newest" as const }))];
}

/** The words the field searches for the text typed: the text with the spaces around and between its words cut to one, or "" for none. */
function searchWords(typed: string): string {
  return typed.trim().split(/\s+/u).join(" ");
}

/** The search kept for the words of the text typed, where the text names no issue by its number or its address and holds words. */
function typedSearch(typed: string, searches: ReadonlyMap<string, IssueSearch>): { words: string; search: IssueSearch | undefined } | null {
  const words = searchWords(typed);
  return words === "" || typedIssue(typed) !== null ? null : { words, search: searches.get(words) };
}

/**
 * The rows of the field's list for the text typed in it, the issues
 * assigned to the person first, then the newest, then the issues GitHub's
 * search found for the words typed, each issue once. A typed number or
 * address names one issue: the listed one of that number, or else the one
 * the read of that number gave, which may be closed, and none where the
 * address names another repository than the issue's own. Otherwise every
 * word typed filters the listed issues by the number, the title, a label or
 * an assignee's login, whatever the case of its letters, and after them
 * stands each issue the search of `searches` for those words found that no
 * row before it holds by its address and whose address names the repository
 * the listed issues name, in `gh`'s order. Each row names the
 * work item of `carriers`, the work items the window holds, that carries the
 * issue's address, and the issue can still be picked.
 */
export function issueRows(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, carriers: readonly Pick<WorkItem, "title" | "issue">[], searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): IssueRow[] {
  const listed = listedIssues(list);
  const asked = typedIssue(typed);
  if (asked !== null) {
    const fits = (url: string): boolean => asked.repo === null || ofRepository(url, asked.repo);
    const held = listed.find(({ issue }) => issue.number === asked.number && fits(issue.url));
    if (held) return [issueRow(held.issue, false, carriers, held.group)];
    const read = reads.get(asked.number);
    return read?.state === "read" && fits(read.issue.url) ? [issueRow(read.issue, read.issue.state === "closed", carriers)] : [];
  }
  const words = typed.trim().toLowerCase().split(/\s+/u).filter((word) => word !== "");
  const rows = listed.filter(({ issue }) => words.every((word) => [`#${String(issue.number)}`, issue.title, ...issue.labels, ...issue.assignees].some((text) => text.toLowerCase().includes(word)))).map(({ issue, group }) => issueRow(issue, false, carriers, group));
  const search = typedSearch(typed, searches)?.search;
  const repo = listedRepository(list);
  if (search?.state !== "found" || repo === null) return rows;
  const shown = new Set(rows.map((row) => row.url));
  // gh joins its own `repo:` to the words, and words such as `x ) OR ( y` reach past it, so a found issue stands only where its address names the repository the listed issues name, as a typed address must.
  return [...rows, ...search.issues.filter((issue) => !shown.has(issue.url) && ofRepository(issue.url, repo)).map((issue) => issueRow(issue, false, carriers, "found"))];
}

/** The words that stand above the first row of each group of the list. */
const ISSUE_GROUP_HEADS: Record<IssueGroup, string> = { assigned: "Assigned to you", newest: "Newest open issues", found: "Found on GitHub" };

/** The words that stand above a row of the list: its group's words above the first row of the group, "Assigned to you", "Newest open issues" or "Found on GitHub", and nothing above any row where every row is of the newest. */
export function issueRowHead(rows: readonly IssueRow[], at: number): string {
  const row = rows[at];
  if (row === undefined || rows[at - 1]?.group === row.group) return "";
  return row.group === "newest" && rows.every((each) => each.group === "newest") ? "" : ISSUE_GROUP_HEADS[row.group];
}

/** The repository the listed issues' addresses name, where the list holds one. */
function listedRepository(list: IssueList): string | null {
  const first = listedIssues(list)[0]?.issue;
  return first === undefined ? null : (issueAddress(first.url)?.repo ?? null);
}

/** The words the field asks the daemon to search for the text typed, cut as `searchWords` cuts them: where the list is read, the text names no issue by its number or its address, the daemon has not refused a search as a request it does not know (`unknown`), and the field has not asked for those words at this opening, or the search it asked was refused, so words typed again are searched again. Null otherwise. */
export function issueToSearch(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch>, unknown: boolean): string | null {
  if (list.state !== "listed" || unknown) return null;
  const asked = typedSearch(typed, searches);
  return asked === null || (asked.search !== undefined && asked.search.state !== "refused") ? null : asked.words;
}

/** The number the field asks the daemon to read for the text typed: a typed number or address that no listed issue holds and that the field has not asked for at this opening, and not an address of another repository than the one the listed issues name. Null otherwise. */
export function issueToRead(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>): number | null {
  const asked = typedIssue(typed);
  if (asked === null || reads.has(asked.number)) return null;
  if (list.state !== "listed") return asked.number;
  const listedRepo = listedRepository(list);
  if (asked.repo !== null && listedRepo !== null && listedRepo.toLowerCase() !== asked.repo.toLowerCase()) return null;
  return listedIssues(list).some(({ issue }) => issue.number === asked.number) ? null : asked.number;
}

/** The head of the list: the repository the listed issues' addresses name, where the list holds one. */
export function issueListHead(list: IssueList): string {
  const repo = listedRepository(list);
  return repo === null ? "" : `Open issues of ${repo}`;
}

/** What stands under the list's last row: for the words typed, that the search of GitHub for them is under way, or that it found as many issues as the daemon asks for; and with nothing typed, where the daemon cut the newest open issues, how many of them the list holds and that words search them all, or a number reaches another. */
export function issueListFoot(list: IssueList, typed: string, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES): string {
  const asked = typedSearch(typed, searches);
  if (asked?.search?.state === "searching") return `Searching GitHub for "${asked.words}"…`;
  if (asked?.search?.state === "found" && asked.search.cut) return `The first ${String(asked.search.issues.length)} issues GitHub's search found. Type more words for fewer.`;
  return list.state === "listed" && list.cut && typed.trim() === "" ? `The ${String(list.issues.length)} newest open issues. Type words to search them all, or a number.` : "";
}

/**
 * What the field says under itself, and whether it offers "List again":
 * first, of each issue `picked` that is closed, that it is closed; then why the list
 * could not be read, with "List again" where the refusal says another list
 * could answer otherwise; that it lists; for a typed number or address, that
 * it is read, why the read was refused, as for a pull request's number, or
 * that the address is of another repository than the issues the daemon
 * reads; that the repository has no open issue; and, for words typed that
 * no row answers, why the search of `searches` for them was refused, that no
 * open issue matches them once the search found none, or, where the daemon
 * refused a search as a request it does not know (`unknown`), that no
 * listed issue matches them and that the daemon searches no issues. Where
 * `recordsLacking` says the repository lacks the records place, that
 * sentence follows.
 */
export function issueSays(list: IssueList, typed: string, reads: ReadonlyMap<number, IssueRead>, rows: readonly IssueRow[], picked: readonly IssueRow[], recordsLacking: boolean, searches: ReadonlyMap<string, IssueSearch> = NO_SEARCHES, unknown = false): { text: string; again: boolean } {
  const closed = picked.flatMap((row) => (row.closed ? [`#${String(row.number)} is closed.`] : []));
  const said = (first: string, again = false) => ({ text: [...closed, first, recordsLacking ? ISSUE_NEEDS_RECORDS : ""].filter((part) => part !== "").join(" "), again });
  if (list.state === "refused") return said(list.says, list.again);
  if (list.state === "listing") return said("Listing the open issues…");
  const asked = typedIssue(typed);
  if (asked !== null) {
    if (rows.length > 0) return said("");
    const read = reads.get(asked.number);
    if (read?.state === "reading") return said(`Reading #${String(asked.number)}…`);
    if (read?.state === "refused") return said(read.says);
    const of = (read?.state === "read" ? issueAddress(read.issue.url)?.repo : undefined) ?? listedRepository(list);
    return said(asked.repo !== null && of !== null && of.toLowerCase() !== asked.repo.toLowerCase() ? `${typed.trim()} is an issue of ${asked.repo}, and the issues read here are of ${of}.` : "");
  }
  if (list.state !== "listed") return said("");
  if (typed.trim() === "") return said(listedIssues(list).length === 0 ? "The repository has no open issue. Type the number of a closed one." : "");
  const search = typedSearch(typed, searches);
  if (rows.length > 0 || search === null) return said("");
  if (unknown) return said(`No listed issue matches "${search.words}". Type a number for another. ${SEARCH_OLDER_SAYS}`);
  if (search.search?.state === "refused") return said(search.search.says);
  return said(search.search?.state === "found" ? `No open issue matches "${search.words}". Type a number for another.` : "");
}

/** What a key in the "Issue" field does (`issueKey`): open the list, move its highlight to a row or to none, pick a row in place of the pick, add a row to the pick, or close the list. */
export type IssueKeyAct = { act: "open" } | { act: "move"; to: number | null } | { act: "pick"; at: number } | { act: "add"; at: number } | { act: "close" };

/** What a key in the field does: where the list is closed, ↓ opens it, and every other key is the dialog's, so Return presses "Create" and Escape closes the form. While it is open, ↓ and ↑ move the highlight among `count` rows from `active`, the highlighted row or null for none, Return picks the highlighted row in place of the pick, ⌘Return (`command`) adds it to the pick, and either closes the list where no row is highlighted, and Escape closes the list. Null for a key the field leaves to the dialog. */
export function issueKey(key: string, open: boolean, count: number, active: number | null, command = false): IssueKeyAct | null {
  if (!open) return key === "ArrowDown" ? { act: "open" } : null;
  if (key === "ArrowDown") return { act: "move", to: count === 0 ? null : active === null ? 0 : Math.min(active + 1, count - 1) };
  if (key === "ArrowUp") return { act: "move", to: count === 0 ? null : active === null ? count - 1 : Math.max(active - 1, 0) };
  if (key === "Enter") return active !== null && active < count ? { act: command ? "add" : "pick", at: active } : { act: "close" };
  if (key === "Escape") return { act: "close" };
  return null;
}

/** The issues picked once the person picked `row`: `row` alone in place of the pick, or, where `add` says ⌘ was held, the pick with `row` after it, which an issue already picked does not join twice. */
export function issuePick(picked: readonly IssueRow[], row: IssueRow, add: boolean): IssueRow[] {
  if (!add) return [row];
  return picked.some(({ number }) => number === row.number) ? [...picked] : [...picked, row];
}

/** The option of the form's "Open" that hands one issue over with no pane, its value, which names no kind of pane, its words, and the hint under the field while it is chosen. */
export const HAND_OVER_OPTION = { value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." } as const;

/**
 * What the "New work item" form shows for `count` issues picked, with `open`
 * the value "Open" holds and `route` the route "Route" holds, null where the
 * field does not stand: with two or more, `several`, under which "Open" is
 * hidden; with exactly one, on any route but direct, which the daemon refuses
 * an issue on, `offers`, under which "Open" offers `HAND_OVER_OPTION`; and
 * `handsOver` with two or more, or with one where "Open" holds that option,
 * under which "Name" and "Branch" are hidden, since each work item takes its
 * issue's title and a branch Owlery makes from it and the creation opens no
 * pane. It also gives the words of the form's main button.
 */
export function pickedForm(count: number, open: string | null = null, route: RouteName | null = null): { several: boolean; offers: boolean; handsOver: boolean; create: string } {
  if (count > 1) return { several: true, offers: false, handsOver: true, create: `Create ${String(count)} work items` };
  const offers = count === 1 && route !== "direct";
  return { several: false, offers, handsOver: offers && open === HAND_OVER_OPTION.value, create: "Create" };
}

/** The row highlighted once the text typed changed: the first, where something is typed and a row matches, so Return picks it, and none for an empty field, where ↓ highlights the first. */
export function issueActive(typed: string, count: number): number | null {
  return typed.trim() !== "" && count > 0 ? 0 : null;
}

/** What a work item's line, its menu and its view show of the issue it was picked from: its number as `#50`, its address, and what a pointer over it is told. Null for a work item with none, and for one of a daemon of an earlier build, which sends no issue. */
export function issueMark(workItem: Pick<WorkItem, "issue">): { text: string; url: string; says: string } | null {
  const issue: WorkItemIssue | null | undefined = workItem.issue;
  if (!issue) return null;
  const text = `#${String(issue.number)}`;
  return { text, url: issue.url, says: `Open issue ${text} on GitHub` };
}

/** What the form says where Create is pressed before it shows the plan of the repository field's text. */
export const PLAN_AWAITED = "Wait until the form shows what this folder's work item gets, its setup among it.";

/**
 * The setup command the form shows for the repository field's text, whole,
 * which a creation carries so the daemon runs no other: the plan's, or none
 * where the daemon refused the plan. Nothing while the form holds no answer
 * for the field's text, as after a key in it and before the plan answers,
 * and the form then creates nothing.
 */
export function shownSetup(plan: FormPlan | null, repo: string): { setupCommand: string | null } | null {
  const shown = planOf(plan, repo);
  if (shown === null) return null;
  return { setupCommand: "error" in shown ? null : shown.setupCommand };
}

/** A base a person chose in the form's menu, and the repository field's text it was chosen under. */
export interface BaseChoice {
  repo: string;
  base: string;
}

/**
 * The form's menu of the branches a work item can start from: the default
 * base `first`, then the `local` branches and the `remote` ones without it,
 * and the `value` chosen. The value is the person's choice while the
 * repository field's text is the one it was made under and the plan lists it,
 * and otherwise the default base, or the first base listed where the
 * repository has none. The menu holds nothing, and its value is null, where
 * the form holds no answer for the repository field's text or the answer
 * lists no base.
 */
export function baseMenu(plan: FormPlan | null, choice: BaseChoice | null, repo: string): { first: string | null; local: string[]; remote: string[]; value: string | null } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { first: null, local: [], remote: [], value: null };
  const first = shown.defaultBase;
  const local = shown.localBases.filter((base) => base !== first);
  const remote = shown.remoteBases.filter((base) => base !== first);
  const listed = [...(first === null ? [] : [first]), ...local, ...remote];
  const kept = choice !== null && choice.repo === shown.repo && listed.includes(choice.base) ? choice.base : null;
  return { first, local, remote, value: kept ?? listed[0] ?? null };
}

/**
 * What the "New work item" form holds of the fetch of one base it asked the
 * daemon for: `awaited` until an answer comes, then what a `baseFetched`
 * carries, or the error the daemon refused the request with.
 */
export type BaseAnswer = "awaited" | BaseFetch | { error: string };

/** How long, in milliseconds, the form says that it fetches a base with no answer: the daemon's own limit for a fetch and two seconds more. A daemon of a build before the fetch never answers, and against it `answerWaits` ends the request first, after `ANSWER_WAIT_MS`. */
export const BASE_ANSWER_MS = BASE_FETCH_MS + 2_000;

/** The name the form keeps the fetch of a base under: the repository field's text without the spaces around it, and the base. No branch's name holds a line break. */
export function baseKey(repo: string, base: string): string {
  return `${repo.trim()}\n${base}`;
}

/**
 * Whether the form asks the daemon to fetch `base`, the value its menu
 * holds: where the plan it holds for the repository field's text lists the
 * base among the remotes' branches and not among the local ones, which the
 * daemon reads first, and `asked`, the keys of the bases asked for since the
 * form opened, does not hold it. Never under `only`, the choice "Register
 * the repository only", which starts no work item.
 */
export function asksFetch(plan: FormPlan | null, base: string | null, repo: string, only: boolean, asked: { has(key: string): boolean }): boolean {
  const shown = planOf(plan, repo);
  if (only || base === null || shown === null || "error" in shown) return false;
  return shown.remoteBases.includes(base) && !shown.localBases.includes(base) && !asked.has(baseKey(repo, base));
}

/** What the form's "Route" and "When it is done" fields show and send (`routeFields`). */
export interface RouteFields {
  /** Whether the two fields stand: not where the form registers a repository alone, not before the plan of the repository field's text answers, and not where the plan says the repository is not on the owl chain. */
  shown: boolean;
  route: RouteName;
  routeHint: string;
  /** Whether "When it is done" stands: not for the direct route. */
  destinationShown: boolean;
  destinations: { value: DestinationChoice; label: string }[];
  destination: DestinationChoice | null;
  destinationHint: string;
}

/**
 * The form's "Route" and "When it is done", from the route and the
 * destination the fields hold and the base the menu holds (`baseMenu`).
 * "When it is done" offers "Open the pull request", which it holds when the
 * form opens, "Stop at the branch", and "Merge into <base>" where the base,
 * without a remote's name, is not the default branch and matches none of the
 * patterns of the branches the person merges (`shared/protocol.ts#mergesInto`),
 * the base named without the remote's name, as GitHub names the branch the
 * pull request merges into. The merge's hint names the default branch first
 * among the branches the person merges, whatever the patterns hold. Under the
 * review alone it offers "Stop at the branch" alone, and
 * under the direct route it does not stand. A destination the field no
 * longer offers gives way to the first one offered.
 */
export function routeFields(plan: FormPlan | null, repo: string, only: boolean, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteFields {
  const shown = planOf(plan, repo);
  const answered = shown !== null && !("error" in shown) ? shown : null;
  const routeHint = ROUTE_OPTIONS.find((option) => option.value === route)?.hint ?? "";
  const remote = answered !== null && base !== null && answered.remoteBases.includes(base) && !answered.localBases.includes(base);
  const into = base === null ? null : remote ? localOf(base) : base;
  const merges = answered !== null && base !== null && mergesInto(base, remote, answered.personMerges, answered.defaultBranch);
  const destinations: RouteFields["destinations"] =
    route === "direct" ? [] : route === "review" ? [{ value: "stop", label: DESTINATION_LABELS.stop }] : [{ value: "pull-request", label: DESTINATION_LABELS["pull-request"] }, { value: "stop", label: DESTINATION_LABELS.stop }, ...(merges ? [{ value: "merge" as const, label: `Merge into ${into ?? ""}` }] : [])];
  const chosen = destinations.find((offered) => offered.value === destination)?.value ?? destinations[0]?.value ?? null;
  const hints: Record<DestinationChoice, string> = {
    "pull-request": "Owlery opens the pull request once the inspection is cleared.",
    stop: "The branch stays where the chain leaves it.",
    merge: `Owlery merges the pull request into ${into ?? ""} once its inspection is cleared at its head and every check has passed. It never merges into a branch you merge: ${[DEFAULT_BRANCH_PATTERN, ...(answered?.personMerges ?? PERSON_MERGES_DEFAULT).filter((pattern) => pattern !== DEFAULT_BRANCH_PATTERN)].map((pattern) => (pattern === DEFAULT_BRANCH_PATTERN ? (answered?.defaultBranch ?? "the default branch") : pattern)).join(", ")}.`,
  };
  return { shown: !only && answered !== null && answered.owl, route, routeHint, destinationShown: route !== "direct", destinations, destination: chosen, destinationHint: chosen === null ? "" : hints[chosen] };
}

/** What a creation sends of the two fields: the route and the destination where they stand, and nothing where they do not, so the work item stores no route. */
export function routeOf(fields: RouteFields): RouteChoice | undefined {
  return fields.shown ? { route: fields.route, destination: fields.route === "direct" ? null : fields.destination } : undefined;
}

/** What the route dialog of a work item says in place of its fields where the plan of the work item's repository says the repository is not on the Owl Chain. */
export const ROUTE_NOT_ON_CHAIN = "This repository is not on the Owl Chain, so its work items have no route.";

/** What the route dialog adds to the hint of "Direct, no records": a pane opened before the change names the old route to its session, which its start reads before the daemon's store. */
export const DIRECT_PANES_SAYS = "Panes opened before the change carry the Owl Chain until you close them.";

/**
 * The route and the destination the route dialog of a work item opens on:
 * "Whole Owl Chain" with "Open the pull request" for a routing's direct
 * that carries a destination, and so keeps its records, which the dialog's
 * "Route" does not offer, whether the orchestrator judged it or the
 * routing was written so, and for a work item that carries no route;
 * otherwise "Leave it to the orchestrator" where the route was left to the
 * orchestrator (`WorkItemRoute.left`), judged or not; and otherwise the
 * work item's route and destination. A destination "When it is done" does
 * not offer gives way to the first one it offers (`routeFields`).
 */
export function routeOpening(route: WorkItemRoute | null | undefined): { route: RouteName; destination: DestinationChoice } {
  if (!route || (route.route === "direct" && route.destination !== null)) return { route: "whole", destination: "pull-request" };
  const destination = route.destination ?? "pull-request";
  return { route: route.left != null ? "left" : route.route, destination };
}

/** What the route dialog of a work item shows (`routeDialog`): the form's two fields, and the sentence that stands in their place. */
export interface RouteDialog extends RouteFields {
  /** `ROUTE_NOT_ON_CHAIN` where the plan says the repository is not on the Owl Chain, and nothing otherwise. */
  says: string;
}

/**
 * The route dialog of a work item: the form's "Route" and "When it is done"
 * (`routeFields`) for the work item's repository, `repo`, from the plan the
 * dialog asked for it, and for the work item's stored base, with the
 * dialog's choices of the route and the destination. Under "Direct, no
 * records" the route's hint ends with `DIRECT_PANES_SAYS`. Where the plan
 * says the repository is not on the Owl Chain the dialog holds no field and
 * says so, and before the plan answers, and where it was refused, it holds
 * no field and says nothing.
 */
export function routeDialog(plan: FormPlan | null, repo: string, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteDialog {
  const fields = routeFields(plan, repo, false, route, destination, base);
  const shown = planOf(plan, repo);
  const offChain = shown !== null && !("error" in shown) && !shown.owl;
  return { ...fields, routeHint: route === "direct" ? `${fields.routeHint} ${DIRECT_PANES_SAYS}` : fields.routeHint, says: offChain ? ROUTE_NOT_ON_CHAIN : "" };
}

/**
 * What the form says under its menu "Starts from" of `base`, the menu's
 * value, from what it holds of that base's fetch: that the branch is being
 * fetched, the commit the remote's branch is at, or why it could not be
 * fetched, the commit it starts at and how long the clone has held that
 * commit, which is not how long ago the clone last fetched. A refusal is said
 * in its own words. Nothing for a local base, for a base no fetch was asked
 * of or answered for, and with no base in the menu.
 */
export function baseSays(base: string | null, answer: BaseAnswer | null | undefined, now: number): string {
  if (base === null || answer == null) return "";
  if (answer === "awaited") return `Fetching ${base}…`;
  if ("error" in answer) return answer.error;
  const commit = answer.commit.slice(0, 7);
  if (answer.fetch === "fetched") return `Fetched: ${base} is at ${commit}.`;
  if (answer.fetch === "none") return "";
  const held = answer.since === null ? "" : `, which the clone has held for ${ageOf(answer.since, now)}`;
  return `${base} could not be fetched (${String(answer.failure)}). It starts as last fetched, at ${commit}${held}.`;
}

/** What the window's status line says once a creation is answered whose base's fetch was answered after the person pressed Create: `baseSays`'s sentence of a branch that could not be fetched, and nothing of any other answer. */
export function lateSays(base: string, answer: BaseAnswer | null, now: number): string {
  return answer !== null && answer !== "awaited" && "fetch" in answer && answer.fetch === "kept" ? baseSays(base, answer, now) : "";
}

/** What the form holds of a base's fetch once `BASE_ANSWER_MS` has passed since it asked: nothing where no answer came, and the answer where one did. */
export function unanswered(answer: BaseAnswer | null): BaseAnswer | null {
  return answer === "awaited" ? null : answer;
}

/**
 * The settings dialog's menu of the bases a repository's new work items can
 * start from: the `local` branches and the `remote` ones, whole, as the plan
 * the dialog asked for lists them, and the `value` chosen, the base the
 * repository has, or an empty string for the first choice, the repository's
 * default branch. A base the repository has and the plan does not list
 * stands among the local ones, so the menu shows the choice the daemon
 * keeps. It stands alone until the daemon answers, and where it refuses.
 */
export function settingsBases(plan: PlanAnswered | null, chosen: string | null): { local: string[]; remote: string[]; value: string } {
  const listed = plan !== null && !("error" in plan) ? { local: plan.localBases, remote: plan.remoteBases } : { local: [], remote: [] };
  const known = chosen === null || listed.local.includes(chosen) || listed.remote.includes(chosen);
  return { local: known ? [...listed.local] : [...listed.local, chosen], remote: [...listed.remote], value: chosen ?? "" };
}

/**
 * What the settings dialog sends for a repository: the name where it is
 * another than the one a person gave, null for an empty one, and the base
 * where the menu's value is another than the repository's, null for the
 * first choice, and the account where the menu's value, an account's id, is another than the one
 * set on the repository, null for the first choice, which leaves it to the
 * default, and the patterns of the branches the person merges where the
 * field's patterns (`mergePatterns`) are other than the repository's, null
 * for an empty field, which leaves the default branch alone. A field that
 * did not change is left out, and an object with none is nothing to send.
 */
export function settingsFields(repository: Repository, name: string, base: string, account: string = String(repository.accountId ?? ""), merges: string = mergesText(repository)): { name?: string | null; defaultBase?: string | null; accountId?: number | null; personMerges?: string[] | null } {
  const named = name.trim() || null;
  const chosen = base || null;
  const set = account === "" ? null : Number(account);
  const patterns = mergePatterns(merges);
  return {
    ...(named === repository.customName ? {} : { name: named }),
    ...(chosen === repository.defaultBase ? {} : { defaultBase: chosen }),
    ...(set === (repository.accountId ?? null) ? {} : { accountId: set }),
    ...(JSON.stringify(patterns) === JSON.stringify(repository.personMerges ?? null) ? {} : { personMerges: patterns }),
  };
}

/** The patterns of the branches the person merges as the settings field holds them: separated by commas or white space, the blank ones and one written twice left out, and null where none is left. */
export function mergePatterns(text: string): string[] | null {
  const patterns = [...new Set(text.split(/[\s,]+/u).filter((pattern) => pattern !== ""))];
  return patterns.length === 0 ? null : patterns;
}

/** What the settings field of the branches the person merges holds when the dialog opens: the repository's patterns with a comma and a space between them, and nothing where it holds none, so the field's placeholder names the default. */
export function mergesText(repository: Pick<Repository, "personMerges">): string {
  return (repository.personMerges ?? []).join(", ");
}

/** What the settings dialog says under the field of the branches the person merges: that the default branch is never merged into whatever the patterns hold (`shared/protocol.ts#mergesInto`), naming the one the plan gave where it gave one, how a pattern is written, and that the daemon refuses a pattern with the rest of a ruleset's syntax (`shared/protocol.ts#unreadPattern`). */
export function mergesHint(defaultBranch: string | null): string {
  return `Owlery never merges a pull request into the default branch${defaultBranch === null ? "," : `, ${defaultBranch},`} nor into a branch these patterns match. Write them as a GitHub ruleset does, with commas between them: * matches within one part of a name, ** across /, and ${DEFAULT_BRANCH_PATTERN} names the default branch. Owlery refuses a pattern with any other part of a ruleset's syntax, such as ? or ~ALL.`;
}

/** The accounts a daemon keeps and the id of the default one, as the window holds them. */
export interface HeldAccounts {
  accounts: Account[];
  defaultId: number;
  /** Whether the daemon refreshes an account's usage; no where absent. */
  refreshesUsage?: boolean;
}

/** The accounts and the default a `ready` or an `accounts` message carries, with whether the daemon refreshes usage, or null for a daemon of an earlier build, which sends no accounts: the window then shows no account control and no account's name. */
export function heldAccounts(message: { accounts?: Account[]; defaultAccountId?: number; refreshesUsage?: boolean }): HeldAccounts | null {
  if (message.accounts === undefined || message.defaultAccountId === undefined) return null;
  return { accounts: [...message.accounts], defaultId: message.defaultAccountId, refreshesUsage: message.refreshesUsage === true };
}

/** Whether the window offers a choice of account: only where the daemon keeps an account beside System default, since with System default alone there is nothing to choose. */
export function offersAccounts(held: HeldAccounts | null): boolean {
  return held !== null && held.accounts.some((account) => account.id !== SYSTEM_DEFAULT_ID);
}

/** The name of the account of `id`, or nothing where the window holds no account of it. */
export function accountName(held: HeldAccounts, id: number): string {
  return held.accounts.find((account) => account.id === id)?.name ?? "";
}

/** The account a repository gives its work items: the one set on it, else the default. */
function repositoryAccount(repository: Repository | undefined, held: HeldAccounts): number {
  return repository?.accountId ?? held.defaultId;
}

/**
 * The name a line of the inbox shows of a work item's account: the work
 * item's own where it differs from the one its repository gives, else the
 * first live pane's, or headless session's that works or waits for the
 * machine, of the work item whose
 * account differs from it, and nothing where every one is the repository's,
 * or where the window holds no accounts.
 */
export function lineAccount(workItem: WorkItem, repository: Repository | undefined, sessions: readonly SessionInfo[], headless: readonly HeadlessInfo[], held: HeldAccounts | null): string {
  if (held === null) return "";
  const given = repositoryAccount(repository, held);
  const differs = (id: number | null | undefined): id is number => id !== null && id !== undefined && id !== given;
  if (differs(workItem.accountId)) return accountName(held, workItem.accountId);
  const running = [
    ...sessions.filter((session) => session.alive && session.workItemId === workItem.id).map((session) => session.accountId),
    ...headless.filter((session) => headlessRuns(session) && session.workItemId === workItem.id).map((session) => session.accountId),
  ].find(differs);
  return running === undefined ? "" : accountName(held, running);
}

/** The name a work item's view shows of the account its sessions take where they name none of their own (`accountFor`): its own, else its repository's, else the default. Nothing where the window holds no accounts. */
export function viewAccount(workItem: WorkItem, repository: Repository | undefined, held: HeldAccounts | null): string {
  if (held === null) return "";
  return accountName(held, accountFor(null, workItem, { accountId: repositoryAccount(repository, held) }, held.defaultId));
}

/** The name a pane's tab shows of the pane's account: the account it was launched under where that differs from the one its work item gives, and nothing for a pane launched under none, under the work item's, or where the window holds no accounts. */
export function tabAccount(session: SessionInfo, workItem: WorkItem, repository: Repository | undefined, held: HeldAccounts | null): string {
  if (held === null || session.accountId === null || session.accountId === undefined) return "";
  const given = accountFor(null, workItem, { accountId: repositoryAccount(repository, held) }, held.defaultId);
  return session.accountId === given ? "" : accountName(held, session.accountId);
}

/**
 * One row of the Accounts dialog: the account's id and name, its folder in
 * words, whether it is the default, whether it keeps its name and is never
 * removed, as System default does, its sign-in in words, and whether it
 * offers "Sign in", as an account with a folder does. System default's
 * sign-in is the person's own terminal's, so its row says nothing of it.
 * Then its usage: one line for each limit value its sessions handed over,
 * its last refresh in words, and whether it offers "Refresh usage".
 */
export interface AccountRow {
  id: number;
  name: string;
  folder: string;
  isDefault: boolean;
  fixed: boolean;
  signIn: string | null;
  offersSignIn: boolean;
  usage: string[];
  refreshed: string | null;
  offersRefresh: boolean;
}

/** What the Accounts dialog says beside "Refresh usage", before the press. */
export const REFRESH_SAYS = "A refresh starts one short Claude Code session under the account, and uses a little of its limit.";

/** A limit's name as the agent names it, in words where Owlery knows the name, and as the agent wrote it otherwise. */
function windowWords(window: string | null): string {
  if (window === null) return "Usage limit";
  return { five_hour: "5-hour limit", seven_day: "Weekly limit", seven_day_opus: "Weekly Opus limit", seven_day_sonnet: "Weekly Sonnet limit" }[window] ?? window;
}

/** One limit value in words, `now` being the window's clock: its name, each value the agent gave and no other, and how long ago it arrived. */
function limitWords(limit: AccountLimit, now: number): string {
  const said = [
    ...(limit.status === null ? [] : [{ ok: "within the limit", near: "near the limit", reached: "the limit is reached" }[limit.status]]),
    ...(limit.used === null ? [] : [`${String(Math.round(limit.used * 100))}% used`]),
    ...(limit.resetsAt === null ? [] : [limit.resetsAt > now ? `resets in ${ageOf(now, limit.resetsAt)}` : "its reset time has passed"]),
  ];
  return `${windowWords(limit.window)}: ${said.length === 0 ? "Claude Code gave no value" : said.join(", ")}, as of ${ageOf(limit.at, now)} ago`;
}

/** An account's last refresh in words, `now` being the window's clock: that it runs, or how it ended, whether Claude Code handed over a value, and the cost its turn reported. Nothing where none ran. */
function refreshWords(refresh: AccountRefresh | null, now: number): string | null {
  if (refresh === null) return null;
  if (refresh.state === "running") return "Refreshing the usage\u2026";
  const cost = refresh.usage === null || refresh.usage.costUsd === null ? "It reported no cost." : `It cost ${costWords(refresh.usage.costUsd)}${refresh.usage.converted ? ", converted at API prices and not charged" : ""}.`;
  if (refresh.error !== null) return `The refresh ${ageOf(refresh.at, now)} ago failed: ${refresh.error} ${cost}`;
  return refresh.handed === 0 ? `The refresh ${ageOf(refresh.at, now)} ago ended, and Claude Code handed over no usage value. ${cost}` : `Refreshed ${ageOf(refresh.at, now)} ago. ${cost}`;
}

/** An account's sign-in in words, as the agent last gave it, `now` being the window's clock: whether a login stands, and the time until it ends where the agent named an end. Once that time is past the login may have ended, which the agent says when asked again. */
function signInWords(account: Account, now: number): string | null {
  if (account.folder === null) return null;
  if (account.signedIn === null) return "Sign-in not read yet";
  if (!account.signedIn) return "Not signed in";
  if (account.loginEndsAt === null) return "Signed in";
  return account.loginEndsAt > now ? `Signed in, the login ends in ${ageOf(now, account.loginEndsAt)}` : "Signed in, the login may have ended";
}

/**
 * The rows of the Accounts dialog, in the daemon's order, System default
 * first, `now` being the window's clock. "Refresh usage" stands where the
 * daemon refreshes usage, no refresh of the account runs, and none of the
 * `sessions` is a live pane under it nor any of `headless` a session under
 * it that works or waits for the machine, since a session hands over its
 * values itself once it runs.
 */
export function accountRows(held: HeldAccounts | null, now: number, sessions: readonly SessionInfo[] = [], headless: readonly HeadlessInfo[] = []): AccountRow[] {
  if (held === null) return [];
  const runs = (id: number): boolean => sessions.some((session) => session.alive && session.accountId === id) || headless.some((session) => headlessRuns(session) && session.accountId === id);
  return held.accounts.map((account) => ({
    id: account.id,
    name: account.name,
    folder: account.folder ?? "The folder your login shell gives Claude Code",
    isDefault: account.id === held.defaultId,
    fixed: account.id === SYSTEM_DEFAULT_ID,
    signIn: signInWords(account, now),
    offersSignIn: account.folder !== null,
    usage: account.limits.map((limit) => limitWords(limit, now)),
    refreshed: refreshWords(account.refresh, now),
    offersRefresh: held.refreshesUsage === true && account.refresh?.state !== "running" && !runs(account.id),
  }));
}

/**
 * What the Accounts dialog says before a removal of the account `id`: what
 * becomes of its folder, and each setting the removal clears, so the nearest
 * setting above takes over: a default that named it, each repository's, and
 * each work item's, the archived among them. Null for System default, which
 * is never removed, and for an id the window holds no account of.
 */
export function accountRemoval(held: HeldAccounts, id: number, repositories: readonly Repository[], workItems: readonly WorkItem[], archived: readonly WorkItem[]): { says: string; cleared: string[] } | null {
  const account = held.accounts.find((kept) => kept.id === id);
  if (account === undefined || account.folder === null) return null;
  const says = account.made ? `Remove "${account.name}"? Owlery signs its folder out with Claude Code and removes the folder.` : `Remove "${account.name}"? Its folder stays as it is: ${account.folder}`;
  return {
    says,
    cleared: [
      ...(held.defaultId === id ? ["The default goes back to System default."] : []),
      ...repositories.filter((repository) => repository.accountId === id).map((repository) => `The repository ${repository.name} goes back to the default.`),
      ...[...workItems, ...archived].filter((workItem) => workItem.accountId === id).map((workItem) => `The work item "${workItem.title}" goes back to its repository's account.`),
    ],
  };
}

/** The choices of a menu of accounts: a first one, of the value "", that leaves the account to the setting above, named `first` with the account `gives` it gives, then each account by its id, in the daemon's order. */
export function accountChoices(held: HeldAccounts, first: string, gives: number): { value: string; label: string }[] {
  return [{ value: "", label: `${first} (${accountName(held, gives)})` }, ...held.accounts.map((account) => ({ value: String(account.id), label: account.name }))];
}

/**
 * The menu of a button that opens a pane of `kind`, opened at a secondary
 * click: its first item opens the pane under the account `gives`, the one
 * the work item gives, named "The work item's" with that account's name, and an item for
 * each other account follows, in the daemon's order, below a rule. Each
 * opens that one pane under its account (`accountId`, null for the work
 * item's). None for a kind that takes no account, and none where no account
 * stands beside System default, as against a daemon of an earlier build.
 */
export function newPaneMenu(kind: PaneKindInfo | undefined, held: HeldAccounts | null, gives: number): MenuItem[] {
  if (held === null || !offersAccounts(held) || kind?.accounts !== true) return [];
  const others = held.accounts.filter((account) => account.id !== gives);
  return [
    { label: `The work item's (${accountName(held, gives)})`, description: "Open the pane under the account the work item gives", action: { do: "pane", accountId: null }, divides: false },
    ...others.map((account, index) => ({ label: account.name, description: `Open the pane under ${account.name}`, action: { do: "pane", accountId: account.id } as const, divides: index === 0 })),
  ];
}

/** The tooltip of a button that opens a pane: its own `hint`, and where the button has a menu of accounts (`newPaneMenu`), the sentence that says it is there. */
export function paneButtonTitle(hint: string | null, offersMenu: boolean): string {
  const menu = "Right-click to open it under another account";
  if (!offersMenu) return hint ?? "";
  return hint === null ? menu : `${hint}. ${menu}`;
}

/**
 * What the window offers before the account of a running pane changes, the
 * pane's `label` naming it: the heading, the sentence that says what the
 * change does, a turn under way cut among it, and each account the pane can
 * change to, in the daemon's order: each but its own whose conversations
 * (`Account.conversations`) are the pane's account's and not null. Nothing
 * for a pane whose kind resumes no conversation, as a shell's, or is launched
 * under no account, for a sign-in pane, a pane whose process ended, a pane of
 * a daemon of an earlier build, which names no account, and where no account
 * keeps the pane's conversations, System default alone among them.
 */
export function paneAccountChange(session: SessionInfo, label: string, paneKinds: readonly PaneKindInfo[], held: HeldAccounts | null): { heading: string; says: string; choices: { value: string; label: string }[] } | null {
  const kind = paneKinds.find((offered) => offered.kind === session.kind);
  if (held === null || !offersAccounts(held) || kind?.continues !== true || kind.accounts !== true) return null;
  // A sign-in pane is a shell, so its kind offers it nothing.
  if (!session.alive || session.accountId === null || session.accountId === undefined) return null;
  // Only an account that keeps the pane's conversations can resume it, and the daemon refuses every other.
  const kept = held.accounts.find((account) => account.id === session.accountId)?.conversations ?? null;
  const choices = kept === null ? [] : held.accounts.filter((account) => account.id !== session.accountId && account.conversations === kept);
  if (choices.length === 0) return null;
  return {
    heading: `Change the account of ${label}`,
    says: "Owlery ends the pane's process and resumes its conversation under the account you choose. A turn under way is cut.",
    choices: choices.map((account) => ({ value: String(account.id), label: account.name })),
  };
}

/**
 * The sentence of a work item's chain, which stands at its view's foot under
 * the inspection's words: where the chain of the daemon stands. It is empty where
 * no chain ran for the work item, and for a daemon of an earlier build,
 * which sends no chain. Nothing in the window starts a chain, so the foot
 * holds nothing to press. While the session of the stage a running chain
 * begins waits for the machine, `ahead` counts the sessions before it
 * (`stageAhead`), and the foot says so; a waiting session of the work item
 * that no stage of its chain names leaves the stage's sentence.
 */
export function chainSays(workItem: WorkItem, ahead: number | null = null): string {
  const chain = chainOf(workItem);
  return chain?.state === "running" && ahead !== null ? machineWaits(ahead) : (chain?.says ?? "");
}

/** The headless sessions the window holds, with one the daemon just sent: in place of the one of the same id, or after the others. */
export function withHeadless(held: readonly HeadlessInfo[], changed: HeadlessInfo): HeadlessInfo[] {
  return held.some((info) => info.id === changed.id) ? held.map((info) => (info.id === changed.id ? changed : info)) : [...held, changed];
}

/** The headless sessions the window holds, without the one the daemon took off its list. */
export function withoutHeadless(held: readonly HeadlessInfo[], id: number): HeadlessInfo[] {
  return held.filter((info) => info.id !== id);
}

/** The mark a headless session's line is drawn with: its state, and `no-agent` while it waits for the machine, as it runs no process yet. */
export type HeadlessMark = Exclude<HeadlessState, "queued"> | "no-agent";

export interface HeadlessLine {
  id: number;
  prompt: string;
  state: HeadlessState;
  /** The mark the line is drawn with (`HeadlessMark`). */
  mark: HeadlessMark;
  /** The state in words beside the mark: the state's own word, or "Queued" while the session waits for the machine. */
  words: string;
  /** The answer as far as it has arrived, or the error of a session that failed. */
  text: string;
  /** What the agent's process of a failed session printed on its error stream, shown under the error with its line breaks kept, and empty for a session that did not fail. */
  errorOutput: string;
  /** Whether the line offers "Stop": a session that is working or waits for the machine can be stopped, and one that ended cannot. */
  stop: boolean;
}

/** The lines of one work item's headless sessions, the most recent first. */
export function headlessLines(held: readonly HeadlessInfo[], workItem: WorkItem): HeadlessLine[] {
  return held
    .filter((info) => info.workItemId === workItem.id)
    .sort((a, b) => b.id - a.id)
    .map(
      (info): HeadlessLine => ({
        id: info.id,
        prompt: info.prompt,
        state: info.state,
        mark: info.state === "queued" ? "no-agent" : info.state,
        words: info.state === "queued" ? "Queued" : info.state,
        text: info.state === "failed" ? (info.error ?? "") : info.answer,
        errorOutput: info.state === "failed" ? info.errorOutput : "",
        stop: info.state === "working" || info.state === "queued",
      }),
    );
}

/** The words of the button on the broad gate's line that shows what the gate's command printed. */
export const GATE_OUTPUT_SHOWS = "Show output";

/** What a `readGateOutput` answered, as the window holds it: the work item, the start of the run whose line asked, by the daemon's clock, the text, and whether the daemon kept the end of the output alone. */
export interface GateOutput {
  workItemId: number;
  startedAt: number;
  text: string;
  cut: boolean;
}

/** The line of a work item's newest broad gate at its view's foot, drawn in the form of a headless session's line. */
export interface GateLine {
  /** When the run started, by the daemon's clock, which tells one run of a work item's gate from the next. */
  startedAt: number;
  /** The command the gate ran, as the stage holds it. */
  command: string;
  /** The mark the line is drawn with: the gate's stage's state. */
  state: ChainStage["state"];
  /** The state in words beside the mark, as a headless session's line says its state. */
  words: string;
  /** Why the gate failed, as a sentence, and empty for a gate that did not fail and for one the daemon gave no reason. */
  text: string;
  /** Whether the line offers "Stop": the chain runs the gate's command now. */
  stop: boolean;
  /** Whether the line offers "Show output": the run has ended and the daemon kept what its command printed. */
  output: boolean;
  /** What the command printed, as the window last read it for this run, with a note where the daemon kept the end alone, and null where the window read none for this run. Plain text, never markup. */
  printed: { text: string; note: string } | null;
}

/**
 * The line of a work item's newest broad gate, or null where its chain
 * holds none: no chain ran, a daemon of an earlier build sent no chain, or
 * no stage of the chain holds a gate's run. The line's state is the
 * stage's, with the failure as a sentence where it failed. A stage that
 * says it works in a chain that does not run it now is drawn failed, with
 * no "Stop": no command of it runs. `read` is what the window last read of
 * a gate's output, or null, and it stands under the line only where it was
 * read of this run of this work item's gate.
 */
export function gateLine(workItem: WorkItem, read: GateOutput | null): GateLine | null {
  // A stage of another kind holds no run, and neither does a stage a build before the gate stored.
  const stage = chainOf(workItem)?.stages.findLast((held) => (held.gate ?? null) !== null);
  const run = stage?.gate;
  if (!stage || !run) return null;
  const state: ChainStage["state"] = stage.state === "working" && runningStage(workItem) !== stage ? "failed" : stage.state;
  const shown = read !== null && read.workItemId === workItem.id && read.startedAt === stage.startedAt;
  return {
    startedAt: stage.startedAt,
    command: run.command,
    state,
    words: state,
    text: stage.failure === null ? "" : asSentence(stage.failure),
    stop: state === "working",
    output: run.output,
    printed: shown ? { text: read.text, note: read.cut ? "Owlery kept the end of the output alone." : "" } : null,
  };
}

/**
 * The list at a work item's view's foot, above the inspection's place, which a
 * screen reader names "The daemon's chain": the line of the broad gate the
 * work item's chain ran last (`gateLine`), the lines of the headless
 * sessions the daemon lists for the work item (`headlessLines`), and
 * whether the list is drawn. It is not drawn where it holds no line, and
 * the foot then holds the inspection's place alone.
 */
export function chainList(held: readonly HeadlessInfo[], workItem: WorkItem, read: GateOutput | null): { gate: GateLine | null; lines: HeadlessLine[]; drawn: boolean } {
  const gate = gateLine(workItem, read);
  const lines = headlessLines(held, workItem);
  return { gate, lines, drawn: gate !== null || lines.length > 0 };
}

/** What tells one drawing of a work item's list of the daemon's chain from the next: it differs where the broad gate's line or a session's line differs, and between two work items. The list is drawn again only where it differs, so a button the keyboard is on stays through every `inbox` that changes nothing the list shows. */
export function headlessKey(workItemId: number, lines: readonly HeadlessLine[], gate: GateLine | null = null): string {
  return JSON.stringify([workItemId, lines, gate]);
}
