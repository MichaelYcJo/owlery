// A work item's line, apart from the page that draws it: the state the
// daemon sent with the work item, or the rule's where it sent none
// (`src/shared/line-state.ts`), with the row that gave it and how long it has
// lasted, its words, which follow that row, its marks, its badge and its
// counts, in the inbox, the sidebar and the summary.
import { openInBatch } from "../../shared/batch";
import { NO_LOGIN } from "../../shared/changes-requested";
import { mergeLeftSays } from "../../shared/merge-left";
import { commentsHolding, lineSession, lineStateOf, pullRequestRow, tookUnmerged } from "../../shared/line-state";
import type { Look } from "../../shared/protocol";
import type { CommentEvent, PullRequest, PullRequestCheck } from "../../shared/protocol-github";
import type { AskedQuestion, PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { LineIs, WorkItem } from "../../shared/protocol-work-item";
import { BATCH_WAITS, BETWEEN_STAGES, CHECKS_ON_NEW_HEAD, CLEARED_AGAIN, wayBackLine, writerOf } from "./came-back";
import { APART_LINE, inspectionApart } from "./inspection-apart";
import { CLEARED_LINE, INSPECTION_LAPSED, reviewedLine } from "./inspection-words";
import { STAGES } from "./stages";
import { ageOf } from "./words";
import { chainOf, parkedWith, pullRequestOf, questionsOf, runningStage } from "../../shared/work-item-reads";

/** The words a work item's line carries of its setup, in its second row: "Setting up" while it runs, "Setup failed" where it failed, and nothing where it succeeded or the repository named none. */
export function setupMark(workItem: WorkItem): string {
  const state = workItem.setup?.state;
  return state === "running" ? "Setting up" : state === "failed" ? "Setup failed" : "";
}

/** What a line says where the newest stage of its chain was allowed to write a file that another program runs (`runFilesMark`). */
export const RUN_FILES_WORDS = "Wrote a file that runs";
/** What a line says of such a file that changed since before a stage the daemon's end cut, by whichever hand. */
export const RUN_FILES_CHANGED_WORDS = "A file that runs changed";

/**
 * What a work item's line says of the files that another program runs and
 * that the newest stage of its chain names. `text` stands in the second row:
 * `RUN_FILES_WORDS` where the stage was allowed to write one with a file tool
 * (`ChainStage.runFiles`), and otherwise `RUN_FILES_CHANGED_WORDS` where one
 * changed since before a stage the daemon's end cut
 * (`ChainStage.runFilesChanged`). `says` goes to a pointer and a screen
 * reader, and names each path under the words that are true of it. Both are
 * empty where the stage names none, as one of an earlier build does and every
 * stage that ended but by the daemon's end.
 */
export function runFilesMark(workItem: WorkItem): { text: string; says: string } {
  const { runFiles = [], runFilesChanged = [] } = chainOf(workItem)?.stages.at(-1) ?? {};
  const told = [[RUN_FILES_WORDS, runFiles], [RUN_FILES_CHANGED_WORDS, runFilesChanged.filter((path) => !runFiles.includes(path))]] as const;
  const parts = told.filter(([, files]) => files.length > 0);
  return { text: parts[0]?.[0] ?? "", says: parts.map(([words, files]) => `${words}: ${files.join(", ")}`).join("; ") };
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
  /** The state the line shows, as the daemon sent it (`WorkItem.state`), and as the rule gives it for a work item that carries none (`line-state.ts#lineStateOf`): one of five, or null for a line asleep. */
  state: LineIs | null;
  /** The row of the rule that gave the state (`line-state.ts#lineState`), which the line's second row follows, or null for a line asleep. A daemon of a later build may name a row this build has no words for. */
  why: string | null;
  /** Since when the state has lasted, by the daemon's clock, which the line's age is counted from, or null where nothing the daemon read gives a time. */
  since: number | null;
  /** How many commits the branch gained, or empty where it gained none or none were read. */
  commits: string;
}

/** The words that name a check that failed at a pull request's head, as a line's second row and a notification of its failure say them: "Check failed:" and the check's name. Where the check is `inspection` and the two answers stand apart (`inspection-apart.ts#inspectionApart`), both say `APART_LINE` in their place. */
export function checkFailedSays(name: string): string {
  return `Check failed: ${name}`;
}

/**
 * The words a line's second row says where a person's writing on the pull
 * request holds the line (`line-state.ts#commentsHolding`), `holding` being
 * those events, oldest first: the author of the oldest and "wrote on the
 * pull request", followed by how many other people wrote such events, as in
 * "dana wrote on the pull request (and 2 more people)". An author GitHub
 * gives none for counts as one person.
 */
export function wroteSays(holding: readonly Pick<CommentEvent, "author">[]): string {
  const first = holding[0]?.author ?? null;
  const others = new Set(holding.map(({ author }) => author).filter((author) => author !== first)).size;
  return `${writerOf(first)} wrote on the pull request${others > 0 ? ` (and ${String(others)} more ${others === 1 ? "person" : "people"})` : ""}`;
}

/**
 * What the line's second row says where the merge the person delegated waits
 * for changes a reviewer requested (`changes`), `authors` being the logins
 * its pull request names (`PullRequest.changesHold`), oldest first: the
 * oldest request's author and how many more people requested, as in "The
 * merge waits for the changes dana requested (and 2 more people)". An
 * author GitHub gives none for counts as one person, and is named "a deleted
 * account" (`changes-requested.ts#NO_LOGIN`).
 */
function changesSays(authors: readonly (string | null)[]): string {
  const first = authors[0] ?? null;
  const others = new Set(authors.filter((author) => author !== first)).size;
  return `The merge waits for the changes ${first ?? NO_LOGIN} requested${others > 0 ? ` (and ${String(others)} more ${others === 1 ? "person" : "people"})` : ""}`;
}

/**
 * What a line whose inspection is cleared says (`cleared`, "Cleared" or
 * "Cleared again") where the merge the person delegated waits for a release
 * that closes (`release`, the version its pull request names,
 * `PullRequest.releaseHold`), as in "Cleared, the merge waits for release
 * 0.2.0", and `cleared` alone where the pull request names none.
 */
function clearedSays(cleared: string, release: string | undefined): string {
  return release === undefined ? cleared : `${cleared}, the merge waits for release ${release}`;
}

/**
 * What a result `passed` says of the kept checks, `listCount` being how many
 * GitHub listed, N the kept checks that concluded neutral and M the skipped
 * ones. Where N is 0: "Checks passed" where none is skipped, "Checks passed, 2
 * skipped" where some are and one passed, "Checks skipped" where every check
 * GitHub listed was kept and skipped, and "50 or more checks skipped" where
 * every kept check is skipped but the daemon kept fewer than GitHub listed,
 * since a check it left out may have passed. Where N is above 0 and a kept
 * check passed: "Checks passed, 1 neutral", followed by ", 3 skipped" where M
 * is above 0. Where N is above 0 and none passed: "1 check neutral" or "2
 * checks neutral", followed by ", 3 skipped" where M is above 0, and where the
 * daemon kept fewer than GitHub listed the count of the kind listed last among
 * the kept takes "or more", as "2 or more checks neutral" and "1 check
 * neutral, 3 or more skipped". A job GitHub left out ran nothing and a check
 * that concluded neutral judged nothing, so neither is said to have passed.
 */
export function checksPassedSays(list: readonly PullRequestCheck[], listCount: number): string {
  const count = (state: PullRequestCheck["state"]): number => list.filter((check) => check.state === state).length;
  const neutral = count("neutral");
  const skipped = count("skipped");
  const whole = list.length === listCount;
  if (neutral === 0) {
    if (skipped === 0) return "Checks passed";
    if (skipped < list.length) return `Checks passed, ${String(skipped)} skipped`;
    return whole ? "Checks skipped" : `${String(skipped)} or more checks skipped`;
  }
  if (count("passed") > 0) return `Checks passed, ${String(neutral)} neutral${skipped > 0 ? `, ${String(skipped)} skipped` : ""}`;
  if (skipped > 0) return `${String(neutral)} ${neutral === 1 ? "check" : "checks"} neutral, ${String(skipped)}${whole ? "" : " or more"} skipped`;
  return whole ? `${String(neutral)} ${neutral === 1 ? "check" : "checks"} neutral` : `${String(neutral)} or more checks neutral`;
}

/**
 * The words a pull request gives a line's second row: "Merged" and
 * "Closed"; for an open one "Checks running" while its checks run, "Check
 * failed:" with the first failed check's name where one failed
 * (`checkFailedSays`), "Checks passed" where they passed (`checksPassedSays`), and "Pull request
 * open" where it has none. The state it gives the line is the rule's
 * (`line-state.ts#pullRequestRow`).
 */
export function pullRequestSays(pullRequest: PullRequest): string {
  if (pullRequest.state !== "open") return pullRequest.state === "merged" ? "Merged" : "Closed";
  if (pullRequest.checks === "pending") return "Checks running";
  if (pullRequest.checks === "failed") return checkFailedSays(pullRequest.list.find((check) => check.state === "failed")?.name ?? "");
  return pullRequest.checks === "passed" ? checksPassedSays(pullRequest.list, pullRequest.listCount) : "Pull request open";
}

/**
 * One line of the inbox: the work item, its state, the row that gave it and
 * since when it has lasted, and its new commits. The state is the one the
 * daemon sent with the work item, and where it sent none, the rule's, read
 * beside `workItems`, which a work item's request is read from
 * (`line-state.ts#lineStateOf`).
 */
export function inboxLine(workItem: WorkItem, sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], workItems: readonly WorkItem[] = [workItem]): InboxLine {
  const count = workItem.newCommits ?? 0;
  const { is, why, since } = lineStateOf(workItem, workItems, sessions, paneKinds);
  return {
    title: workItem.title,
    branch: workItem.branch,
    state: is,
    why,
    since,
    commits: count > 0 ? `${count} new ${count === 1 ? "commit" : "commits"}` : "",
  };
}

/** A work item as the lists and the sidebar show it: with its line, and the pane whose state and words the line reads where the work item is not parked. */
export interface Entry {
  workItem: WorkItem;
  line: InboxLine;
  session: SessionInfo | undefined;
}

/** Every work item with its line and that line's pane, in the order the daemon lists them, each line read beside the work items given (`inboxLine`). */
export function workItemEntries(workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): Entry[] {
  return workItems.map((workItem) => ({ workItem, line: inboxLine(workItem, sessions, paneKinds, workItems), session: lineSession(workItem, sessions, paneKinds) }));
}

/** The states in the order of the inbox's sentence and of its groups: first what the person owes, then what runs without them, then what came back. */
export const STATES_BY_URGENCY: readonly LineIs[] = ["waiting", "lapsed", "working", "cleared", "finished"];

/** The waiting state's own words, "Needs you", as they follow a count: one work item needs the person, and two need the person. */
export function needsYou(count: number): string {
  return count === 1 ? "needs you" : "need you";
}

/** Each state as a counting sentence says it, after its count: the state's own words, which agree with the count where they are a verb or a noun. */
const STATE_IN_SENTENCE: Record<LineIs, (count: number) => string> = {
  waiting: needsYou,
  lapsed: (count) => (count === 1 ? "inspection lapsed" : "inspections lapsed"),
  working: () => "working",
  cleared: () => "cleared",
  finished: () => "finished",
};

/** A count of the work items in a state, as a counting sentence says it, as in "1 needs you" and "2 inspections lapsed". */
export function stateCounted(state: LineIs, count: number): string {
  return `${count} ${STATE_IN_SENTENCE[state](count)}`;
}

/**
 * The inbox's sentence: how many work items are in each state, as in "1
 * needs you, 1 inspection lapsed, 2 working". A state no line is in is left
 * out, and the sentence is empty where no line has a state.
 */
export function inboxSummary(lines: readonly Pick<InboxLine, "state">[]): string {
  return STATES_BY_URGENCY.map((state) => ({ state, count: lines.filter((line) => line.state === state).length }))
    .filter(({ count }) => count > 0)
    .map(({ state, count }) => stateCounted(state, count))
    .join(", ");
}

/** A line's state in words: the heading of its group in the inbox, which the preview and a view say as well, with the state's age. */
export function stateHeading(state: LineIs | null): string {
  if (state === null) return "Asleep";
  return { waiting: "Needs you", lapsed: INSPECTION_LAPSED, working: "Working", cleared: CLEARED_LINE, finished: "Finished" }[state];
}

export interface InboxGroup<Entry> {
  /** The state of every line of the group, or null for the lines with no state. */
  state: LineIs | null;
  heading: string;
  entries: Entry[];
}

/**
 * The inbox's lines in their groups: the states in the order of
 * `STATES_BY_URGENCY`, then the lines with no state. A group no line is in
 * is left out, and inside a group the lines keep the order they were given in.
 */
export function inboxGroups<Entry extends { line: Pick<InboxLine, "state"> }>(entries: readonly Entry[]): InboxGroup<Entry>[] {
  return [...STATES_BY_URGENCY, null]
    .map((state) => ({ state, heading: stateHeading(state), entries: entries.filter((entry) => entry.line.state === state) }))
    .filter((group) => group.entries.length > 0);
}

/** The marks a work item's line carries after its title, each with the words a pointer and a screen reader are told: one where it is pinned, and one where its notifications are muted. */
export function lineMarks(workItem: WorkItem): { mark: "pinned" | "muted"; words: string }[] {
  return [...(workItem.pinned ? [{ mark: "pinned" as const, words: "Pinned" }] : []), ...(workItem.muted ? [{ mark: "muted" as const, words: "Notifications muted" }] : [])];
}

/** What a session that waits is behind: how many go before it in the daemon's queue, or the disk, which holds every session of the queue whatever its place. */
export type Ahead = number | "disk";

/** What a line, and a chain's foot, say while a session or a heavy command of the work item waits for the machine, with how many go before it, or where the disk holds the session, that it waits for disk space. */
export function machineWaits(ahead: Ahead): string {
  if (ahead === "disk") return "Waiting for disk space";
  return ahead > 0 ? `Waiting for the machine (${ahead} ahead)` : "Waiting for the machine";
}

/** A state in its heading's words and how long it has lasted, as in "Needs you, 12 min": the state alone where it has no time. */
export function stateWithAge(state: LineIs | null, since: number | null | undefined, now: number): string {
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

/** What a line's second row says where its row gives no words of its own, and which kind of text it is: the first question the agent asks the person in its pane with the labels of its choices, followed by how many more it asks, as in "Which library formats the dates? date-fns · dayjs (and 1 more question)"; otherwise what the agent's state carried; otherwise the newest commit's subject, otherwise the branch. */
function paneText(workItem: WorkItem, session: SessionInfo | undefined): { says: "state" | "commit" | "branch"; text: string } {
  const first = askedBy(session)[0];
  if (first) return { says: "state", text: `${first.asks}${first.options.length > 0 ? ` ${first.options.map(({ label }) => label).join(" · ")}` : ""}${moreQuestions(askedBy(session).length - 1)}` };
  const said = saidBy(session);
  if (said !== null) return { says: "state", text: said };
  const newest = workItem.commits?.[0];
  return newest ? { says: "commit", text: newest.subject } : { says: "branch", text: workItem.branch ?? NO_BRANCH };
}

/**
 * The text of a line's second row, and which kind of text it is, read from
 * the row of the rule that gave the line its state (`line.why`), so the
 * words and the state cannot disagree. Parked with questions (`question`):
 * the first question, followed by how many more it waits on, as in " (and
 * 2 more questions)". Its request ready (`batch`, `request`): "Waiting for
 * answers" with how many questions of its own batch stand open, as in
 * "Waiting for answers (3 questions)", or "Waiting for its request's
 * answers" where none of its own does. Its chain stopped (`stopped`), or
 * rests on its account's usage limit (`usage`): the chain's sentence, which
 * says the stage and why, or the account, the window, its share and when it
 * resets, as the daemon wrote it.
 * Its branch took another work item's unmerged commit (`took`): the
 * sentence the daemon sends of it (`TakenWork.says`). Otherwise, where
 * `ahead` says a headless session or a heavy command of the work item waits
 * for the machine (`machineAhead`), "Waiting for the machine" and how many
 * go before it, as in "Waiting for the machine (2 ahead)", or "Waiting for
 * disk space" where the disk holds the session. Then, by the
 * row: a stage its chain runs (`stage`), the stage in short, who runs it
 * and what it is, as in "Proofer, round 2", and "Broad gate" for the broad
 * gate; its request still framed (`framing`), "Its request is still being
 * framed"; its inspection lapsed (`lapsed`), "Inspection lapsed"; a
 * person's writing on its pull request that holds the line (`wrote`), who
 * wrote the oldest of it and how many more people wrote (`wroteSays`); a
 * merge the person delegated that waits for changes a reviewer requested
 * (`changes`), who requested the oldest of them and how many more people
 * did (`changesSays`); a merge the person delegated that is left to them
 * (`merge`), whether GitHub did not make it or the merge of the base is
 * theirs (`merge-left.ts#mergeLeftSays`); its
 * pull request (`checks`, `check`, `merged`, `closed`, `pull-request`), the pull
 * request's words (`pullRequestSays`), or where GitHub's check `inspection`
 * failed at an open pull request's head that Owlery reads cleared, that the check failed though Owlery
 * reads it cleared, whichever other check failed too
 * (`inspection-apart.ts#APART_LINE`); its inspection cleared (`cleared`),
 * "Cleared"; its inspection cleared and the merge the person delegated
 * waiting for a release that closes (`release`), "Cleared" and that release
 * (`clearedSays`); a head that owes `reviewed` (`reviewed`), `reviewedLine`'s
 * words. Every other row, a row this build has no words for among them,
 * says what its pane says (`paneText`). On a way back, where the daemon sent
 * what came back from the pull request (`WorkItem.cameBack`, #72 W6 and
 * W11), what came back goes before the words of a stopped chain, of a chain
 * that rests on the usage limit, of the wait for the machine, of a stage that
 * runs, of a lapsed inspection and of a pane's stage or a pane (`pane-stage`,
 * `pane`) (`came-back.ts#wayBackLine`), the lapse then said as the batch
 * waiting for its pass while a handed section stands open and as the
 * inspection lapsed once each is closed; a chain that runs between two stages
 * says "Between stages", checks that run say they run on the new head, and a
 * cleared inspection says "Cleared again", with the release its merge waits
 * for after it where it waits for one, since the daemon reads what came
 * back at a cleared head with that cleared commit. Once the way back ended,
 * which is once what came back names that cleared commit and the work item's
 * pull request is finished, its checks passed or none listed, merged or
 * closed, or no pull request was read, only the rows `cleared` and `release`
 * name what came back, and every other row says what it says otherwise. A failed check and
 * new writing on the pull request say what they say otherwise. While a search is typed it is
 * the branch, where the letters that match are marked.
 */
export function lineText(workItem: WorkItem, line: Pick<InboxLine, "why">, session: SessionInfo | undefined, searching: boolean, ahead: Ahead | null = null): { says: "question" | "batch" | "chain" | "took" | "machine" | "stage" | "state" | "pull-request" | "inspection" | "commit" | "branch"; text: string } {
  if (searching) return { says: "branch", text: workItem.branch ?? NO_BRANCH };
  const why = line.why;
  const open = why === "question" ? parkedWith(workItem) : null;
  if (open) return { says: "question", text: `${open[0]?.asks ?? ""}${moreQuestions(open.length - 1)}` };
  if (why === "batch" || why === "request") {
    const own = openInBatch(questionsOf(workItem)).length;
    return { says: "batch", text: own > 0 ? `Waiting for answers (${String(own)} ${own === 1 ? "question" : "questions"})` : "Waiting for its request's answers" };
  }
  const chain = chainOf(workItem);
  // What came back on a way back goes before the words of the row it passes through (`came-back.ts#wayBackLine`), until the
  // way back ends: its inspection cleared again, and its pull request's row finished or no pull request read. Only the rows
  // `cleared` and `release` name what came back after the end.
  const back = workItem.cameBack ?? null;
  const pulled = pullRequestOf(workItem);
  const over = back !== null && back.cleared !== null && (pulled === null || pullRequestRow(pulled).is === "finished");
  const told = (stands: string): string => (back === null || over ? stands : wayBackLine(back, stands));
  if ((why === "stopped" || why === "usage") && chain) return { says: "chain", text: told(chain.says) };
  const took = why === "took" ? tookUnmerged(workItem) : null;
  if (took) return { says: "took", text: took.says };
  if (ahead !== null) return { says: "machine", text: told(machineWaits(ahead)) };
  const stage = why === "stage" ? runningStage(workItem) : null;
  if (stage) return { says: "stage", text: told(STAGES[stage.kind].short(stage.round)) };
  if (why === "between" && back !== null && !over) return { says: "stage", text: wayBackLine(back, BETWEEN_STAGES) };
  if (why === "framing") return { says: "batch", text: "Its request is still being framed" };
  if (why === "lapsed") return { says: "inspection", text: back === null ? INSPECTION_LAPSED : wayBackLine(back, back.events.some(({ close }) => close === "open") ? BATCH_WAITS : INSPECTION_LAPSED) };
  if (why === "cleared" || why === "release") {
    const release = why === "release" ? pulled?.releaseHold : undefined;
    return { says: "inspection", text: back === null ? clearedSays(CLEARED_LINE, release) : wayBackLine(back, clearedSays(CLEARED_AGAIN, release)) };
  }
  if (why === "checks" && back !== null) return { says: "pull-request", text: wayBackLine(back, CHECKS_ON_NEW_HEAD) };
  if (why === "reviewed") return { says: "inspection", text: reviewedLine(workItem) };
  const wrote = why === "wrote" ? pullRequestOf(workItem) : null;
  const holding = wrote === null ? [] : commentsHolding(wrote);
  if (holding.length > 0) return { says: "pull-request", text: wroteSays(holding) };
  const held = why === "changes" ? pullRequestOf(workItem)?.changesHold : undefined;
  if (held !== undefined && held.length > 0) return { says: "pull-request", text: changesSays(held) };
  const left = why === "merge" ? mergeLeftSays(pulled) : null;
  if (left !== null) return { says: "pull-request", text: left };
  const pullRequest = why === "checks" || why === "check" || why === "merged" || why === "closed" || why === "pull-request" ? pullRequestOf(workItem) : null;
  if (pullRequest) return { says: "pull-request", text: inspectionApart(workItem) === null ? pullRequestSays(pullRequest) : APART_LINE };
  const pane = paneText(workItem, session);
  return why === "pane-stage" || why === "pane" ? { ...pane, text: told(pane.text) } : pane;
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
