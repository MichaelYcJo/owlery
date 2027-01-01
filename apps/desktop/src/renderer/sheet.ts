// The inspection sheet of a work item's view, in the stage's place behind
// the back's tab: its drawing from the records
// and the ledger it asks the daemon for, the records shown under its
// lines, the role of the approval line whose stages it marks, and the
// drawing of its parts (`backParts`). What it says is ./view/inspection, and
// the pieces it draws with are ./shared's.
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { BackRecords } from "../shared/protocol-back-records";
import type { WorkItem } from "../shared/protocol-work-item";
import { GUESS_WORDS } from "../shared/guessed-cost";
import { SHEET_COLUMNS, type Back, type EarlierPart, type FindingLine, type RoundPart, type StageLine, modelText } from "../shared/inspection-sheet";
import { keepKeyboard } from "./keyboard";
import { asksAgain, byId, held, type HoldAtAsk, holdAtAsk, item, listOf, markPlace, opener, part, request, row, send, withCode } from "./shared";
import { BACK_READING, backKey, backShown, markedBy, noStageSays, placeShown, RECORD_HIDES, RECORD_READING, RECORD_SHOWS, recordCutSays, stageFacts } from "./view/inspection";
import type { InspectionShown } from "./view/inspection-words";
import { type Role } from "./view/stages";
import { viewed, placeInFront, putInFront, showView } from "./screens";
import { openFinding } from "./diff-view";
import { findingOpening } from "./view/diff";
import type { PathStep } from "../shared/protocol-path";
import { dropStepRecord, openStepRecord, readStepRecordAgain, stepRecordParts, takeStepRecord } from "./step-record";
import { sheetLines, stepLine } from "./view/path";

// What the back's place last drew, so a list that changes nothing of it draws nothing again and a selection in it stays.
let backDrawn: string | undefined;
// What the back asked the daemon while it is in front, and the answers: the work item, the key it was asked at (./view/inspection, `backKey`), what held the work item then, each request, each answer, and the daemon's refusal of either. The answers are let go when a pane comes in front or the view is left.
export let backAsked: { workItemId: number; key: string; hold: HoldAtAsk; recordsRequest: number; ledgerRequest: number; records: BackRecords | null; ledger: { entries: LedgerEntry[]; unread: number } | null; refusal: string | null } | undefined;
// The sheet as it stands on the screen: its work item, the back and the large inspection it is drawn from, and the records they were composed from. It stays while the back asks for its answers anew, and a press on it acts on what it shows, so no press waits for the answers and none meets what came since. None stands before both readings first answered, where either was refused, and once a pane comes in front or the view is left.
let standing: { workItemId: number; sheet: Back; place: InspectionShown; records: BackRecords } | null = null;
// The role whose place of the approval line the person pressed last in the view on screen: the sheet marks its stages and the right column lights its commits' marks. It is kept until another place is pressed, a pane comes in front or the view is left.
export let picked: Role | null = null;
// Whether the sheet owes the scroll to the first part it marks (`showBack`): a press of a place sets it and that scroll clears it, so a later list keeps the person's scroll.
let scrollOwed = false;
// The records the person asked to see under the sheet's lines, by each line's key (`stageKey`), each path with the daemon's answer, and the requests that wait, each with its line's key and its path. They go with the sheet. Once a standing sheet is drawn from answers asked for anew, they stay and are read again (`readShownAgain`), since the head they were read at may hold another text now. A request whose line let it go waits as null until the daemon answers it, so its answer or its refusal is let go and said nowhere else.
const recordsShown = new Map<string, RecordShown[]>();
const recordAsks = new Map<number, { key: string; path: string } | null>();
export const back = byId("back");
// The step of the path the person pressed, until the sheet has gone to it (`reachStep`): the step with its node's words and address, and then the line it stands at, with where the sheet was scrolled to it, or null before it was. A press of a place, another step, a pane in front or a left view lets it go.
let stepOwed: { step: PathStep; keyword: string; from: string } | null = null;
let stepReached: { step: PathStep; at: number | null } | null = null;

/**
 * Draws the inspection sheet of the view's work item in the back's place
 * (./view/inspection, `backShown`; `backParts`), and asks the daemon for its
 * records and its ledger, both at once, where nothing was asked for this
 * work item yet, a later list gives another key, or either was refused and
 * what holds the work item has changed since (./shared, `asksAgain`), as it
 * asks again for each record shown under a line that was refused. While a
 * second ask waits, the back stands as the first answers gave it
 * (`standing`), so only a press changes it, and a list that changes nothing
 * the back draws draws nothing again. The sheet marks the picked role's
 * stages, or says at its head that it holds none, and after a press of a
 * place it scrolls to the first part it marks, once: at once where a sheet
 * stands, and with the answers where none stands yet or the one that stands
 * holds no stage of the role.
 */
export function showBack(workItem: WorkItem): void {
  const key = backKey(workItem);
  if (backAsked?.workItemId !== workItem.id || backAsked.key !== key || asksAgain(workItem.id, backAsked.hold, backAsked.refusal !== null)) {
    backAsked = { workItemId: workItem.id, key, hold: holdAtAsk(workItem.id), recordsRequest: request(), ledgerRequest: request(), records: null, ledger: null, refusal: null };
    if (standing?.workItemId !== workItem.id) {
      standing = null;
      dropRecords();
    }
    send({ type: "readBackRecords", requestId: backAsked.recordsRequest, workItemId: workItem.id });
    send({ type: "readLedger", requestId: backAsked.ledgerRequest, workItemId: workItem.id });
  }
  for (const [key, records] of recordsShown) for (const record of records) if (asksAgain(workItem.id, record.hold, record.refusal !== null)) askRecord(workItem.id, key, record);
  const answered = backShown(backAsked);
  if (answered !== BACK_READING) {
    const stood = standing?.records;
    standing = typeof answered === "string" || backAsked.records === null ? null : { workItemId: workItem.id, sheet: answered, place: placeShown(workItem), records: backAsked.records };
    if (standing !== null && standing.records !== stood) readShownAgain(workItem.id, standing.sheet, backAsked.recordsRequest);
  } else if (standing === null && back.dataset.workItem === String(workItem.id) && back.childElementCount > 0) return;
  const shown = standing?.sheet ?? answered;
  const place = standing?.place ?? placeShown(workItem);
  const noStage = picked === null || standing === null ? null : noStageSays(standing.sheet, standing.records.head, picked);
  // What a record shows, and not when it was asked for, so one read again to the same text is drawn no second time and a selection in it stays.
  const texts = [...recordsShown].map(([line, records]) => [line, records.map(({ path, text, cut, refusal }) => [path, text, cut, refusal])]);
  const drawn = JSON.stringify([workItem.id, shown, place, picked, noStage, texts]);
  if (drawn !== backDrawn) {
    backDrawn = drawn;
    back.dataset.workItem = String(workItem.id);
    const parts = [...stepRecordParts(hideStepRecord), ...backParts(shown, place, { picked, noStage, shown: (line) => recordsShown.get(stageKey(line)), show: (line) => showRecord(workItem.id, line), openPlace: (round, finding, place) => openPlace(workItem.id, round, finding, place) })];
    // A drawing keeps the keyboard on a line's "Show the record" and on a finding's place, as when a record's text arrives.
    keepKeyboard(back, () => back.replaceChildren(...parts));
  }
  // A sheet that stands and holds no stage of the role may hold one once the answers it waits for come, so its scroll waits for them.
  if (scrollOwed && standing !== null && (answered !== BACK_READING || noStage === null)) {
    scrollOwed = false;
    back.querySelector(".marked, .no-stage")?.scrollIntoView({ block: "start" });
  }
  reachStep(workItem, shown);
}

/** Draws the sheet again where it is in front, for a change its own parts do not hold. */
function drawAnew(): void {
  const workItem = viewed();
  if (placeInFront !== "back" || workItem === undefined) return;
  backDrawn = undefined;
  showBack(workItem);
}

/** After a press of "Hide the record" at the sheet's top, whose button goes with the record: the keyboard goes back to the node that opened it. */
function hideStepRecord(from: string): void {
  drawAnew();
  document.querySelector<HTMLElement>(`[data-keyboard="${CSS.escape(from)}"]`)?.focus({ preventScroll: true });
}

/**
 * Takes the sheet, drawn from `sheet`, to the step of the path that was
 * pressed: the step's line comes to the sheet's top with its record open
 * under it. A sheet with no line for the step, once its answers are in,
 * holds the step's record at its top instead. While the text of the
 * line's record is on its way the sheet may be too short for the line to
 * reach the top, so it is taken there once more with the text, unless the
 * person scrolled since.
 */
function reachStep(workItem: WorkItem, sheet: Back | string): void {
  // The record at the sheet's top is read again where the sheet's own records were asked for anew.
  readStepRecordAgain(workItem.id, backAsked?.recordsRequest ?? 0);
  const answered = backAsked !== undefined && backShown(backAsked) !== BACK_READING;
  if (stepOwed !== null) {
    const line = typeof sheet === "string" ? null : stepLine(stepOwed.step, sheet);
    // A sheet that stands while its answers are asked anew may hold the line once they come.
    if (line === null && !answered) return;
    const { step, keyword, from } = stepOwed;
    stepOwed = null;
    // A refusal of the sheet says why nothing is read here.
    if (typeof sheet === "string") return;
    if (line === null) {
      openStepRecord(workItem.id, step.record, keyword, from, backAsked?.recordsRequest ?? 0);
      drawAnew();
      back.scrollTop = 0;
      return;
    }
    if (!recordsShown.has(stageKey(line))) showRecord(workItem.id, line);
    stepReached = { step, at: null };
  }
  if (stepReached === null || typeof sheet === "string") return;
  const { step, at } = stepReached;
  stepReached = null;
  const line = stepLine(step, sheet);
  if (line === null || (at !== null && back.scrollTop !== at)) return;
  // Two runs of the tests in one round share a key, and the page holds the lines in the sheet's order.
  back.querySelectorAll(".stage")[sheetLines(sheet).indexOf(line)]?.scrollIntoView({ block: "start" });
  const waits = recordsShown.get(stageKey(line))?.some(({ text, refusal }) => text === null && refusal === null) ?? false;
  if (waits) stepReached = { step, at: back.scrollTop };
}

/** Lets go of the records shown under the sheet's lines and of the answers that wait for them. */
function dropRecords(): void {
  recordsShown.clear();
  for (const requestId of recordAsks.keys()) recordAsks.set(requestId, null);
}

/** Lets go of the records shown under the line of the key `key` and of the answers that wait for them. */
function hideRecord(key: string): void {
  recordsShown.delete(key);
  for (const [requestId, asked] of recordAsks) if (asked?.key === key) recordAsks.set(requestId, null);
}

/** Asks the daemon for the text of a record shown under the line of the key `key`, in place of its request that waits. */
function askRecord(workItemId: number, key: string, record: RecordShown): void {
  for (const [requestId, asked] of recordAsks) if (asked?.key === key && asked.path === record.path) recordAsks.set(requestId, null);
  const requestId = request();
  recordAsks.set(requestId, { key, path: record.path });
  record.hold = holdAtAsk(workItemId);
  record.asked = requestId;
  send({ type: "readRecordFile", requestId, workItemId, path: record.path });
}

/** A record of a line whose text was not asked for yet. */
function unread(workItemId: number, path: string): RecordShown {
  return { path, hold: holdAtAsk(workItemId), asked: 0, text: null, cut: false, refusal: null };
}

/**
 * Reads again each record shown under a line of a sheet drawn from new
 * answers, whose first request was `since`: each path the line names now is
 * asked for, but one asked for after `since`, whose answer is no older than
 * the sheet. The text on the screen stays until its new one comes. The
 * records of a line that names none now, or that the sheet no longer holds,
 * go.
 */
function readShownAgain(workItemId: number, sheet: Back, since: number): void {
  const paths = new Map([...sheet.before, ...sheet.rounds.flatMap((round) => round.stages), ...sheet.after].map((line) => [stageKey(line), line.record]));
  for (const [key, records] of [...recordsShown]) {
    const named = paths.get(key) ?? [];
    if (named.length === 0) {
      hideRecord(key);
      continue;
    }
    const now = named.map((path) => records.find((record) => record.path === path) ?? unread(workItemId, path));
    recordsShown.set(key, now);
    for (const record of now) if (record.asked < since) askRecord(workItemId, key, record);
  }
}

/**
 * A press of a line's "Show the record": where the line's record is shown it
 * is hidden, and otherwise the daemon is asked for the text of each record
 * the line names, which stands under the line as each answer comes. The
 * keyboard stays on the button pressed, as each drawing keeps it.
 */
function showRecord(workItemId: number, line: StageLine): void {
  const key = stageKey(line);
  if (recordsShown.has(key)) hideRecord(key);
  else {
    const records: RecordShown[] = line.record.map((path) => unread(workItemId, path));
    recordsShown.set(key, records);
    for (const record of records) askRecord(workItemId, key, record);
  }
  const workItem = viewed();
  if (placeInFront !== "back" || workItem?.id !== workItemId) return;
  showBack(workItem);
}

/** Takes the daemon's `recordFile`, or its refusal of a `readRecordFile`, for a record the sheet asked for, and answers whether the request was one of the sheet's. The answer stands under its line where the record is still shown, and the answer to a request its line let go is let go. */
export function takeRecordFile(requestId: number, answer: { text: string; cut: boolean } | { refusal: string }): boolean {
  const ofStep = takeStepRecord(requestId, answer);
  if (ofStep !== null) {
    if (ofStep) drawAnew();
    return true;
  }
  if (!recordAsks.has(requestId)) return false;
  const asked = recordAsks.get(requestId);
  recordAsks.delete(requestId);
  if (asked === undefined || asked === null) return true;
  const records = recordsShown.get(asked.key);
  if (records !== undefined) recordsShown.set(asked.key, records.map((record) => (record.path !== asked.path ? record : "refusal" in answer ? { ...record, text: null, refusal: answer.refusal } : { ...record, text: answer.text, cut: answer.cut, refusal: null })));
  const workItem = viewed();
  if (placeInFront === "back" && workItem !== undefined) showBack(workItem);
  return true;
}

/** A press of a finding's place on the sheet: the Changes tab comes in front on the finding's file, as the records the sheet on the screen was composed from name it (./view/diff, `findingOpening`), also while the sheet waits for its answers anew, so the press opens the finding the person saw. */
function openPlace(workItemId: number, round: number, finding: number, place: number): void {
  const opening = standing?.workItemId === workItemId ? findingOpening(standing.records, round, finding, place) : null;
  if (opening === null) return;
  openFinding(workItemId, opening);
}

/** A press of a place of the view's approval line: the sheet comes in front, as the sheet's tab puts it there, with the place's role picked, and scrolls to the role's first stage once it is drawn. The keyboard stays on the place pressed, as `showView` keeps it on a place across each drawing. */
export function pickPlace(role: Role): void {
  if (held.viewing === undefined) return;
  forgetStep();
  picked = role;
  putInFront("back");
  scrollOwed = true;
  showView();
}

/** Lets go of the step of the path the sheet was to go to. */
function forgetStep(): void {
  stepOwed = null;
  stepReached = null;
}

/** A press of a step in the strip of the view's path: the sheet comes in front and goes to the step (`reachStep`), and the place of the approval line that was pressed before is picked no more. The keyboard stays on the step pressed, as it does on a place. */
export function pickStep(workItemId: number, step: PathStep, keyword: string, from: string): void {
  if (held.viewing !== workItemId) return;
  dropStepRecord();
  picked = null;
  scrollOwed = false;
  stepReached = null;
  stepOwed = { step, keyword, from };
  // The record the last step left at the sheet's top goes with this drawing.
  backDrawn = undefined;
  putInFront("back");
  showView();
}

/** Lets the back's answers go and empties its place, as when a pane comes in front or the view is left. */
export function dropBack(): void {
  backAsked = undefined;
  backDrawn = undefined;
  standing = null;
  scrollOwed = false;
  dropRecords();
  forgetStep();
  dropStepRecord();
  delete back.dataset.workItem;
  back.replaceChildren();
}

/** Takes an answer the back asked for and draws the back again where it is in front, and answers whether the request was the back's. */
function takeBackAnswer(requestId: number, took: (asked: NonNullable<typeof backAsked>) => void): boolean {
  if (backAsked === undefined || (requestId !== backAsked.recordsRequest && requestId !== backAsked.ledgerRequest)) return false;
  took(backAsked);
  const workItem = viewed();
  if (placeInFront === "back" && workItem?.id === backAsked.workItemId) showBack(workItem);
  return true;
}

/** Takes the daemon's `backRecords`, and answers whether it answered the back. */
export function takeBackRecords(requestId: number, records: BackRecords): boolean {
  return takeBackAnswer(requestId, (asked) => {
    if (requestId === asked.recordsRequest) asked.records = records;
  });
}

/** Takes the daemon's `ledger`, and answers whether it answered the back. */
export function takeLedger(requestId: number, ledger: { entries: LedgerEntry[]; unread: number }): boolean {
  return takeBackAnswer(requestId, (asked) => {
    if (requestId === asked.ledgerRequest) asked.ledger = ledger;
  });
}

/** Takes the daemon's refusal of either of the back's requests, which the back's place then says, and answers whether the request was the back's. */
export function takeBackRefusal(requestId: number, refusal: string): boolean {
  return takeBackAnswer(requestId, (asked) => {
    asked.refusal = refusal;
  });
}

/** Makes a role the one whose place of the approval line was pressed last, or none. */
export function setPicked(role: Role | null): void {
  picked = role;
}

/** A record's text as the sheet shows it under a stage's line: its path, what held the work item as it was last asked for, that request's number, or 0 before the first, and the text with whether the daemon cut it, or the daemon's refusal, or neither while the answer is awaited. */
interface RecordShown {
  path: string;
  hold: HoldAtAsk;
  asked: number;
  text: string | null;
  cut: boolean;
  refusal: string | null;
}

/**
 * What a work item's view draws its sheet with beyond the back: the role
 * whose stages are marked, the sentence of a picked role with no stage on
 * the sheet, the records shown under a line, or nothing where its record is
 * hidden, and the act a press of a line's "Show the record" calls.
 */
interface SheetActs {
  picked: Role | null;
  noStage: string | null;
  shown: (line: StageLine) => readonly RecordShown[] | undefined;
  show: (line: StageLine) => void;
  /** Opens the place at `place`, from 0, of the finding of that number of round `round` in the Changes tab. */
  openPlace: (round: number, finding: number, place: number) => void;
}

/** A stage line's key in the sheet: its kind and its round, which name the records it left. */
function stageKey(line: StageLine): string {
  return `${line.kind} ${String(line.round)}`;
}

/** A stage's time as its cell holds it: each of its parts, as `1 h` and `12 min`, on one line, so a time wraps only between its hours and its minutes. */
function timeCell(time: string | null): HTMLElement {
  const cell = part("time", "");
  const parts = (time ?? "").match(/^(\d+ h)(?: (\d+ min))?$/u);
  if (parts === null) cell.append(part("whole", time ?? ""));
  else cell.append(...(parts[2] === undefined ? [part("whole", parts[1] ?? "")] : [part("whole", parts[1] ?? ""), " ", part("whole", parts[2])]));
  return cell;
}

/**
 * One stage's line of the back: its name, its model, how it ended, its time, its
 * cost and the limit it used, each in a cell under `SHEET_COLUMNS`, and
 * under them, spanning them, its second row: the line's facts as sentences
 * (./view/inspection, `stageFacts`), "Show the record" where the line names a record,
 * and each record's text the person asked for, under its path where the line
 * names more than one, whole and plain, never markup. A line of the picked
 * role's kinds is marked.
 */
function stageLine(line: StageLine, acts: SheetActs | undefined): HTMLElement {
  const cost = part("cost", "");
  if (line.cost === "none") cost.append("No cost reported");
  else if (line.cost !== null) cost.append(line.cost.amount, ...(line.cost.converted ? [" ", part("converted", "converted")] : []), ...(line.cost.guessed ? [" ", part("guessed", GUESS_WORDS)] : []));
  const element = item(
    acts !== undefined && markedBy(line.kind, acts.picked) ? "stage marked" : "stage",
    part("name", line.name),
    part("model", modelText(line.model)),
    part(line.failed ? "ended failed" : "ended", line.ended ?? ""),
    timeCell(line.time),
    cost,
    part("limit-used", line.limitUsed ?? ""),
  );
  element.dataset.line = stageKey(line);
  const facts = stageFacts(line);
  const offers = acts !== undefined && line.record.length > 0;
  if (facts.length === 0 && !offers) return element;
  const second = document.createElement("div");
  second.className = "second";
  if (facts.length > 0) second.append(withCode("facts", facts.join(" ")));
  if (offers) {
    const shown = acts.shown(line);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiet show";
    button.textContent = shown === undefined ? RECORD_SHOWS : RECORD_HIDES;
    button.title = shown === undefined ? "Show the record this stage left, as the branch's head commit holds it" : "Hide the record this stage left";
    button.setAttribute("aria-expanded", String(shown !== undefined));
    button.dataset.keyboard = `record ${stageKey(line)}`;
    button.addEventListener("click", () => acts.show(line));
    second.append(button);
    for (const record of shown ?? []) {
      if (line.record.length > 1) second.append(withCode("record-path", `\`${record.path}\``, "p"));
      if (record.refusal !== null) second.append(withCode("record-refused", record.refusal, "p"));
      else if (record.text === null) second.append(part("record-reading", RECORD_READING));
      else {
        // The record's text is plain text, never markup, whole, with its line breaks kept by the style.
        second.append(part("record-text", record.text));
        if (record.cut) second.append(part("record-cut", recordCutSays(record.text)));
      }
    }
  }
  element.append(second);
  return element;
}

/** A list of stages' lines under the words of their columns, or nothing where there is no stage. Every list of the back sets its cells in the same columns. */
function stageLines(lines: readonly StageLine[], acts: SheetActs | undefined): HTMLElement[] {
  if (lines.length === 0) return [];
  const list = listOf([item("columns", ...SHEET_COLUMNS.map((words) => part("caption", words))), ...lines.map((line) => stageLine(line, acts))]);
  list.className = "stages";
  return [list];
}

/** One finding's line of the round `round`: its number, its symptom and its close on the first row, its severity and its places under them, and the earlier finding or round it names. An open finding's close is drawn as one. Where `open` is given, as a view gives it, each place is a button whose press hands `open` the place's index. */
function findingLine(round: number, line: FindingLine, open?: (place: number) => void): HTMLElement {
  const places = part("places", "");
  line.places.forEach((place, at) => {
    const shown = document.createElement("code");
    shown.textContent = place;
    places.append(open ? opener(`Open ${place} in the Changes tab`, `finding ${String(round)} ${String(line.number)} ${place}`, () => open(at), [shown]) : shown, " ");
  });
  return item("finding", part("number", `${String(line.number)}.`), withCode("says", line.says), withCode(line.open ? "close open" : "close", line.close), row(part("severity", line.severity), places), ...(line.names === null ? [] : [part("names", line.names)]));
}

/** One round's part of the back: its title with the commit it read, its findings or the sentence of a round with none, the lines of its record not read, and the stages that ran for it. The part is marked where the proofer is picked, since its title and its findings are the round's record. */
function roundPart(round: RoundPart, acts: SheetActs | undefined): HTMLElement {
  const element = document.createElement("section");
  element.className = acts?.picked === "proofer" ? "round marked" : "round";
  element.append(withCode("caption", round.title, "h3"));
  if (round.findings.length > 0) {
    const list = document.createElement("ol");
    list.className = "findings";
    list.append(...round.findings.map((finding) => findingLine(round.round, finding, acts ? (place) => acts.openPlace(round.round, finding.number, place) : undefined)));
    element.append(list);
  }
  if (round.says !== null) element.append(withCode("round-says", round.says, "p"));
  if (round.unread !== null) element.append(withCode("unread", round.unread, "p"));
  element.append(...stageLines(round.stages, acts));
  return element;
}

/** The earlier inspections as rows of a list of records, the oldest first, or nothing where none stands: each its run with its commit, the commit that lapsed it with its subject and the words of a commit made outside the chain, what its way back cost, and under it each event that came back on that way back, with the crafter's answer after a rejected one. */
function earlierList(earlier: readonly EarlierPart[]): HTMLElement[] {
  if (earlier.length === 0) return [];
  const list = document.createElement("ol");
  list.className = "earlier";
  list.append(...earlier.map(({ run, lapsedBy, cost, cameBack }) => {
    const lapse = lapsedBy === null ? [] : [withCode("lapse", lapsedBy.says, "p")];
    if (lapsedBy !== null) lapse[0]?.append(" ", withCode("subject", lapsedBy.subject), ...(lapsedBy.outside === null ? [] : [" ", part("made-outside", lapsedBy.outside)]));
    const came = document.createElement("ul");
    came.className = "came-back";
    came.append(...cameBack.map(({ says, answer }) => item("came-back-event", withCode("event-says", says, "p"), ...(answer === null ? [] : [withCode("answer", answer, "p")]))));
    return item("earlier-run", withCode("run", run, "p"), ...lapse, ...(cost === null ? [] : [withCode("cost", cost, "p")]), ...(cameBack.length === 0 ? [] : [came]));
  }));
  return [list];
}

/**
 * The inspection sheet as the window draws it in the back's place
 * (../shared/inspection-sheet, `Back`), from its top: the large inspection as `shown`
 * gives the work item's place (./view/inspection, `placeShown`), with its words,
 * a lapsed inspection's sentence and the commit that lapsed it; the earlier
 * inspections; the inspection's record;
 * the head's sentences; each round's part; the stages after the rounds; the
 * sums; the line of the sessions outside the chain; the sentence on a
 * converted cost; the sentence on a cost that is a guess; the sentence on
 * a stopped stage's cost; the sentence on the limit used; the refused
 * calls; and the lines not read. Where `back` is
 * a sentence, as before the answers come and where one was refused, the
 * place holds that sentence alone. Every text is plain, never markup. A
 * view's `acts` mark the picked role's stages, put the sentence of a
 * picked role with no stage first, give each line that names a record its
 * "Show the record", and make each place of a finding a button that opens
 * it in the Changes tab.
 */
function backParts(back: Back | string, shown: InspectionShown, acts?: SheetActs): HTMLElement[] {
  if (typeof back === "string") return [part("back-waits", back)];
  const words = part("words", "");
  words.append(withCode("head", shown.words, "h2"), ...(shown.why === "" ? [] : [withCode("why", shown.why, "p")]));
  if (back.lapsedBy !== null) {
    const lapsed = withCode("lapsed-by", back.lapsedBy.says, "p");
    lapsed.append(" ", withCode("subject", back.lapsedBy.subject));
    words.append(lapsed);
  }
  const head = document.createElement("header");
  head.className = "back-head";
  head.append(markPlace("view", shown), words);
  const parts: HTMLElement[] = [...(acts?.noStage ? [withCode("no-stage", acts.noStage, "p")] : []), head, ...earlierList(back.earlier)];
  if (back.record.length > 0) {
    const record = document.createElement("dl");
    record.className = "back-record";
    for (const { label, value } of back.record) record.append(withCode("", label, "dt"), withCode("", value, "dd"));
    parts.push(record);
  }
  const says = document.createElement("div");
  says.className = "back-says";
  says.append(...back.head.map((sentence) => withCode("", sentence, "p")));
  parts.push(says);
  if (back.before.length > 0 || back.rounds.length > 0 || back.after.length > 0) {
    const chain = document.createElement("div");
    chain.className = "back-chain";
    if (back.before.length > 0) {
      const before = document.createElement("section");
      before.className = "before";
      before.append(...stageLines(back.before, acts));
      chain.append(before);
    }
    chain.append(...back.rounds.map((round) => roundPart(round, acts)));
    if (back.after.length > 0) {
      const after = document.createElement("section");
      after.className = "after";
      after.append(...stageLines(back.after, acts));
      chain.append(after);
    }
    parts.push(chain);
  }
  const foot = [...back.sums.map((sentence) => withCode("sum", sentence, "p")), ...(back.outside === null ? [] : [withCode("outside", back.outside, "p")]), ...(back.converted === null ? [] : [withCode("converted-says", back.converted, "p")]), ...(back.guessed === null ? [] : [withCode("guessed-says", back.guessed, "p")]), ...(back.stopped === null ? [] : [withCode("stopped-says", back.stopped, "p")]), ...(back.limitUsed === null ? [] : [withCode("limit-used-says", back.limitUsed, "p")]), ...back.refused.map((line) => withCode("refused", line, "p")), ...back.unread.map((line) => withCode("unread", line, "p"))];
  if (foot.length > 0) {
    const element = document.createElement("div");
    element.className = "back-foot";
    element.append(...foot);
    parts.push(element);
  }
  return parts;
}
