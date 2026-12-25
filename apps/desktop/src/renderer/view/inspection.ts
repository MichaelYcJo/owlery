// The inspection, apart from the page that draws it: its place for a work
// item, a route that takes none among them, and the inspection sheet behind the back's
// tab, with its stage lines and the marks of the commits it lights. Like every
// module of this folder, it draws nothing.
import { type Back, composeBack, joined, type StageLine } from "../../shared/inspection-sheet";
import type { BackRecords } from "../../shared/protocol-back-records";
import type { ChainStageKind } from "../../shared/protocol-chain";
import type { LedgerEntry } from "../../shared/protocol-ledger";
import type { CommitMark, WorkItem } from "../../shared/protocol-work-item";
import { approvalPlaces, placeStarted, ROUTE_PLACES } from "./approval-line";
import { inspectionApart } from "../../shared/inspection-apart";
import { type InspectionShown, inspectionShown, reviewedLine } from "./inspection-words";
import { type Role, STAGES } from "./stages";
import { shortCommit } from "./words";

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
 * What the inspection's place of a work item shows on a line, on the summary's
 * line, in the preview, on the approval line and at the head of the inspection
 * sheet (`inspection-words.ts#inspectionShown`): its inspection, or the words
 * of a route that takes none (`untakenSays`), and that GitHub's check
 * `inspection` failed at a cleared head where the two answers stand apart
 * (`inspection-apart.ts#inspectionApart`). A view's foot says the daemon's
 * answer alone in its head, since the check's sentence stands under it.
 */
export function placeShown(workItem: WorkItem): InspectionShown {
  return inspectionShown(workItem.inspection, untakenSays(workItem), inspectionApart(workItem) !== null);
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
 * title names it; its session under its account; what its models used, as
 * `Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written.`, where
 * the stage reported usage; the
 * agent's definition it was given and the documents after it; the records
 * it left; and, for a stage the records alone name, that it ran outside the
 * daemon. A commit, a session's id, a model and a path stand in backticks.
 */
export function stageFacts(line: StageLine): string[] {
  const facts: string[] = [];
  if (line.read !== null && line.kind !== "round") facts.push(`Read \`${shortCommit(line.read)}\`.`);
  if (line.session !== null) facts.push(`Session \`${line.session.id}\`${line.session.account === null ? "" : ` under ${line.session.account}`}.`);
  if (line.tokens !== null) facts.push(`Tokens ${line.tokens.input} in and ${line.tokens.output} out, cache ${line.tokens.cacheRead} read and ${line.tokens.cacheWritten} written.`);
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
 * The parts of a text of the back, in order, read as Markdown reads a code
 * span (issue #1699's C1): a run of backticks opens code that runs up to the
 * next run of exactly as many, which the window draws in the fixed-width face
 * without the two runs, with one space taken off each end where both ends
 * hold one and the code is not all spaces. So a backtick inside code fenced
 * by a longer run shows as written, as the daemon writes a quoted line
 * (`daemon/release-close.ts#codeSpan`). A run that no run of its length closes
 * stands as written, and the text after it is read on.
 */
export function codeParts(text: string): { text: string; code: boolean }[] {
  const parts: { text: string; code: boolean }[] = [];
  const runs = /`+/gu;
  // Where the words not yet parted begin: a run that no run of its length closes stays among them.
  let at = 0;
  for (let open = runs.exec(text); open !== null; open = runs.exec(text)) {
    const fence = open[0].length;
    let close = runs.exec(text);
    while (close !== null && close[0].length !== fence) close = runs.exec(text);
    if (close === null) {
      // No run of its length closes it: the run stands as written, and the reader goes on after it.
      runs.lastIndex = open.index + fence;
      continue;
    }
    if (open.index > at) parts.push({ text: text.slice(at, open.index), code: false });
    const code = text.slice(open.index + fence, close.index);
    parts.push({ text: code.length > 1 && code.startsWith(" ") && code.endsWith(" ") && code.trim() !== "" ? code.slice(1, -1) : code, code: true });
    at = close.index + fence;
  }
  if (at < text.length) parts.push({ text: text.slice(at), code: false });
  return parts;
}

/**
 * What the back's place shows: the back composed from the records and the
 * ledger once both have answered (../../shared/inspection-sheet, `composeBack`), the
 * daemon's refusal where either was refused, and `BACK_READING` until then.
 */
export function backShown(answers: { records: BackRecords | null; ledger: { entries: readonly LedgerEntry[]; unread: number } | null; refusal: string | null }): Back | string {
  if (answers.refusal !== null) return answers.refusal;
  if (answers.records === null || answers.ledger === null) return BACK_READING;
  return composeBack(answers.records, answers.ledger.entries, answers.ledger.unread);
}
