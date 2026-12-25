// The summary, apart from the page that draws it: what changed of each work
// item since the person last looked, in the summary's order, the changed set
// of a load, the summary's sentence and its controls, and what the sidebar's
// bell and its count say. Like every module of this folder, it draws nothing.
import type { Look } from "../../shared/protocol";
import type { Inspection } from "../../shared/protocol-chain";
import type { PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { LineIs, WorkItem } from "../../shared/protocol-work-item";
import { cameBackSays, handMadeLapse } from "../../shared/came-back";
import { decisionsOf } from "./decisions";
import { APART_CHANGE, inspectionApart } from "../../shared/inspection-apart";
import { CLEARED_LINE, INSPECTION_LAPSED } from "../../shared/words";
import { lineSession } from "../../shared/line-state";
import { inboxGroups, inboxLine, type InboxLine, inboxSummary, stateCounted } from "./line";
import { counted, shortCommit } from "./words";
import { mergedWorkItem, parkedWith } from "../../shared/work-item-reads";

/** What changed of a work item's inspection since the look: an inspection cleared, or an inspection lapsed. */
export type InspectionSince = "cleared" | "lapsed";

export interface Change {
  workItem: WorkItem;
  /** The work item's line as the lists now give it. */
  line: InboxLine;
  /** The pane whose state and words that line reads where the work item is not parked. The age the summary's line says is counted from the line's `since`. */
  session: SessionInfo | undefined;
  /** What changed, opening with the inspection where it cleared or lapsed since the look, and with the present state otherwise. */
  sentence: string;
  /** How many decisions made without asking the work item holds that the look does not hold for it. */
  decided: number;
  /** The inspection the summary counts and orders the change by: whether it cleared or lapsed since the look (`inspectionSinceLook`), or null where neither, and where it cleared and GitHub's check `inspection` failed at that head of an open pull request (`inspection-apart.ts#inspectionApart`), since the work item's line says what stands open then. */
  inspectionSince: InspectionSince | null;
}

/** Each state of a line as a change's sentence opens with it. */
const STATE_IN_CHANGE: Record<LineIs, string> = { waiting: "Needs you.", lapsed: `${INSPECTION_LAPSED}.`, working: "Is working.", cleared: `${CLEARED_LINE}.`, finished: "Finished." };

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
 * request says more than a lapsed inspection on the line (`line-state.ts#lineState`, rows 13 and 18),
 * and where the inspection lapsed on a way back the person's hand of what
 * came back from the pull request started (`came-back.ts#handMadeLapse`, #72
 * W7), which the work item's line tells.
 */
export function inspectionSinceLook(before: WorkItem | undefined, workItem: WorkItem): InspectionSince | null {
  const inspection = workItem.inspection;
  if (!inspection || (before && before.inspection === undefined)) return null;
  const then = before?.inspection ?? null;
  if (then !== null && then.state === inspection.state && then.commit === inspection.commit) return null;
  if (inspection.state === "lapsed" && (mergedWorkItem(workItem) || handMadeLapse(workItem))) return null;
  return inspection.state === "cleared" ? "cleared" : "lapsed";
}

/**
 * The words a change's sentence opens with where its inspection cleared or
 * lapsed: the cleared commit in short and how many review rounds the work
 * item's directory holds, the count left out where the daemon sent none or
 * it is 0, followed, where GitHub's check `inspection` failed at that head of an open pull request, by
 * the sentence that says so (`inspection-apart.ts#APART_CHANGE`), and, where what came back from the pull request names that
 * cleared commit, by what came back (`came-back.ts#cameBackSays`, #72 W8); or
 * "Inspection lapsed." and the inspection's own sentence as the daemon sent
 * it.
 */
function inspectionSaid(workItem: WorkItem, since: InspectionSince): string {
  const inspection = workItem.inspection as Inspection;
  if (since === "lapsed") return inspection.why ? `${INSPECTION_LAPSED}. ${inspection.why}` : `${INSPECTION_LAPSED}.`;
  const rounds = workItem.recorded?.rounds ?? 0;
  const at = rounds > 0 ? `Cleared at ${shortCommit(inspection.commit)} after ${counted(rounds, "review round", "review rounds")}.` : `Cleared at ${shortCommit(inspection.commit)}.`;
  const cleared = inspectionApart(workItem) === null ? at : `${at} ${APART_CHANGE}`;
  const back = workItem.cameBack ?? null;
  return back !== null && back.cleared === inspection.commit ? `${cleared} ${cameBackSays(back)}.` : cleared;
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
 * A count the daemon gave on one side alone says nothing of a change. The
 * look's state is the one it kept, and the rule's over its copy where it kept
 * none (`stateThen`), and the present one the line's (`stateNow`); each side
 * is read with its own sessions and its own work items, and no session of
 * one is matched to a session of the other: a session's id starts again with
 * the daemon, and a work item's id does not. Where the look carries no
 * `inspection`, both are read through the rule, the look's side with the
 * present inspection; where the present work item carries none, the look's
 * side keeps its kept state and the present side is read through the rule
 * with the look's inspection. The change's line is the present one as it stands.
 * A change whose line is asleep says "Asleep.".
 */
function changeOf(look: Look, workItem: WorkItem, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): { change: Change; differs: boolean } {
  const line = inboxLine(workItem, sessions, paneKinds, workItems);
  const before = look.workItems.find((item) => item.id === workItem.id);
  const inspectionSince = inspectionSinceLook(before, workItem);
  const said = [inspectionSince ? inspectionSaid(workItem, inspectionSince) : line.state === null ? "Asleep." : STATE_IN_CHANGE[line.state]];
  const looked = new Set(before ? decisionsOf(before).map((decision) => decision.id) : []);
  // A merge takes the work item's decisions off the summary, as an archive does.
  const decided = mergedWorkItem(workItem) ? 0 : decisionsOf(workItem).filter((decision) => !looked.has(decision.id)).length;
  let differs = true;
  if (!before) {
    said.push("New since you were last here.");
  } else {
    const rise = before.newCommits === null || workItem.newCommits === null ? 0 : workItem.newCommits - before.newCommits;
    differs = inspectionSince !== null || rise !== 0 || decided !== 0 || stateThen(look, before, workItem, paneKinds) !== stateNow(before, workItem, line, workItems, sessions, paneKinds);
    if (rise > 0) said.push(`${rise} new ${rise === 1 ? "commit" : "commits"} since you were last here.`);
  }
  if (decided > 0) said.push(madeWithoutAsking(decided));
  return { change: { workItem, line, session: lineSession(workItem, sessions, paneKinds), sentence: said.join(" "), decided, inspectionSince: inspectionSince === "cleared" && inspectionApart(workItem) !== null ? null : inspectionSince }, differs };
}

/**
 * A work item's state as the look holds it, which a change compares with the
 * present one: the state the look kept (H2), and the rule's over the look's
 * copy where it kept none, as a look an earlier build wrote. Where the look
 * carries no `inspection`, as one written before the look kept the inspection
 * reading, the rule reads both sides, this one with the present inspection,
 * so an inspection that only one side read changes no state (`stateNow`).
 */
function stateThen(look: Look, before: WorkItem, workItem: WorkItem, paneKinds: readonly PaneKindInfo[]): LineIs | null {
  if (before.inspection === undefined) return inboxLine(ruleOnly({ ...before, inspection: workItem.inspection }), look.sessions, paneKinds, look.workItems).state;
  return inboxLine(before, look.sessions, paneKinds, look.workItems).state;
}

/**
 * A work item's present state, as a change compares it with the look's
 * (`stateThen`): the line's. Where the look carries no `inspection`, the
 * rule's with the other side's. Where the present work item carries none, as
 * one the daemon has read no branch for since it started, the rule's over the
 * present work item with the look's inspection, so its request and its pane's
 * stage are read as the look's kept state read them. Rows 5 and 23 read the
 * branch's reading, `took` and `reviewed`, which such a work item does not
 * carry: a state the look kept from row 5 stands while the present pull
 * request has not merged, since row 5 holds only then and rows 1 to 4 before
 * it wait as it does, and one kept from row 23 stands where the rule finds no
 * row, since only row 24, which finishes as it does, and row 25 come after it.
 */
function stateNow(before: WorkItem, workItem: WorkItem, line: InboxLine, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): LineIs | null {
  if (before.inspection === undefined) return inboxLine(ruleOnly({ ...workItem, inspection: workItem.inspection ?? before.inspection }), sessions, paneKinds, workItems).state;
  if (workItem.inspection !== undefined) return line.state;
  const now = inboxLine(ruleOnly({ ...workItem, inspection: before.inspection }), sessions, paneKinds, workItems).state;
  if (before.state?.why === "took" && !mergedWorkItem(workItem)) return "waiting";
  if (before.state?.why === "reviewed" && now === null) return "finished";
  return now;
}

/** A work item without the state the daemon sent, so a line reads it through the rule. */
function ruleOnly({ state: _state, ...workItem }: WorkItem): WorkItem {
  return workItem;
}

/**
 * Changes in the order the summary lists them: the work items whose inspection was
 * given since the look, then the ones whose inspection lapsed, each in the order
 * given, which is the daemon's, then the others, a cleared one whose check
 * failed on GitHub at an open pull request's head among them (`Change.inspectionSince`), in the order of the
 * inbox's groups.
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

/** The states the summary's sentence counts, in its order: first what came back or lapsed since the look, then what the person owes, then what runs and what finished. */
const SUMMARY_COUNTS: readonly LineIs[] = ["cleared", "lapsed", "waiting", "working", "finished"];

/**
 * The summary screen's sentence: each changed work item counted once, as
 * cleared or as an inspection lapsed where its inspection did so since the
 * look (`Change.inspectionSince`), and otherwise by its present state, one count for each state in the
 * order of `SUMMARY_COUNTS`, in the words of the inbox's sentence, as in "2
 * cleared, 1 inspection lapsed, 1 needs you"; or how many changed where none
 * of them is so counted. A line asleep is not counted. The decisions made
 * without asking since the look are counted apart: where the changed work
 * items hold any, their sum follows after a full stop.
 */
export function summarySentence(changes: readonly { line: InboxLine; decided: number; inspectionSince: InspectionSince | null }[]): string {
  const counts = SUMMARY_COUNTS.map((state) => ({ state, count: changes.filter((change) => (change.inspectionSince ?? change.line.state) === state).length }));
  const parts = counts.filter(({ count }) => count > 0).map(({ state, count }) => stateCounted(state, count));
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

/** What the sidebar's bell says to a pointer and to a screen reader: how many work items need the person and how many inspections lapsed, the two states that draw the signal, each in its state's own words as the inbox's sentence says them, and that a press shows them alone. */
export function bellSays(waiting: number, lapsed: number): string {
  const counts = inboxSummary([...Array.from({ length: waiting }, () => ({ state: "waiting" as const })), ...Array.from({ length: lapsed }, () => ({ state: "lapsed" as const }))]);
  return counts !== "" ? `${counts}. Show them alone.` : "Show the work items that need you or whose inspection lapsed alone.";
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
  const waiting = changes.filter((change) => change.line.state === "waiting" || change.line.state === "lapsed");
  const answers = waiting.find((change) => waitsOnAnAnswer(change.workItem, change.session));
  const waits = answers ?? waiting[0];
  if (!waits) return { main: inbox, second: null, hint: "Enter opens it." };
  return answers
    ? { main: { label: "Answer the first question", opens: waits.workItem.id }, second: inbox, hint: "Enter opens the first question." }
    : { main: { label: "Open the first that needs you", opens: waits.workItem.id }, second: inbox, hint: "Enter opens the first that needs you." };
}
