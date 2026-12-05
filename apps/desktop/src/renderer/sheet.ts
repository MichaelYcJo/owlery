// The inspection sheet of a work item's view, in the stage's place behind
// the back's tab: whether it is in front, its drawing from the records
// and the ledger it asks the daemon for, the records shown under its
// lines, and the role of the approval line whose stages it marks. What it
// says is ./view/inspection, and its parts are drawn by ./shared,
// `backParts`.
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { BackRecords } from "../shared/protocol-back-records";
import type { WorkItem } from "../shared/protocol-work-item";
import type { StageLine } from "../shared/inspection-sheet";
import { backParts, byId, held, type RecordShown, request, send, stageKey } from "./shared";
import { BACK_READING, backKey, backShown, noStageSays, untakenSays } from "./view/inspection";
import { type Role } from "./view/stages";
import { viewed, showView } from "./screens";
import { openFinding, setChangesFront } from "./diff-view";
import { findingOpening } from "./view/diff";

// Whether the inspection sheet is in front in the view on screen, in place of the panes. It is decided where the view is entered and by a press of a tab, and by no later list.
export let backFront = false;
// What the back's place last drew, so a list that changes nothing of it draws nothing again and a selection in it stays.
let backDrawn: string | undefined;
// What the back asked the daemon while it is in front, and the answers: the work item, the key it was asked at (./view/inspection, `backKey`), each request, each answer, and the daemon's refusal of either. The answers are let go when a pane comes in front or the view is left.
export let backAsked: { workItemId: number; key: string; recordsRequest: number; ledgerRequest: number; records: BackRecords | null; ledger: { entries: LedgerEntry[]; unread: number } | null; refusal: string | null } | undefined;
// The role whose place of the approval line the person pressed last in the view on screen: the sheet marks its stages and the right column lights its commits' marks. It is kept until another place is pressed, a pane comes in front or the view is left.
export let picked: Role | null = null;
// Whether the sheet scrolls to the first part it marks once both readings have answered: a press of a place sets it and that scroll clears it, so a later list keeps the person's scroll.
let scrollOwed = false;
// The records the person asked to see under the sheet's lines, by each line's key (./shared, `stageKey`), each path with the daemon's answer, and the requests that wait, each with its line's key and its path. They go with the sheet, and when the sheet is asked for again, since the head they were read at may say otherwise now. A request whose line let it go waits as null until the daemon answers it, so its answer or its refusal is let go and said nowhere else.
const recordsShown = new Map<string, RecordShown[]>();
const recordAsks = new Map<number, { key: string; path: string } | null>();
export const back = byId("back");

/**
 * Draws the inspection sheet of the view's work item in the back's place
 * (./view/inspection, `backShown`; ./shared, `backParts`), and asks the daemon for its
 * records and its ledger, both at once, where nothing was asked for this
 * work item yet or a later list gives another key. While a second ask waits,
 * the back drawn from the first answers stays, and a list that changes
 * nothing the back draws draws nothing again. The sheet marks the picked
 * role's stages, or says at its head that it holds none, and once both
 * readings have answered after a press of a place it scrolls to the first
 * part it marks, once.
 */
export function showBack(workItem: WorkItem): void {
  const key = backKey(workItem);
  if (backAsked?.workItemId !== workItem.id || backAsked.key !== key) {
    backAsked = { workItemId: workItem.id, key, recordsRequest: request(), ledgerRequest: request(), records: null, ledger: null, refusal: null };
    dropRecords();
    send({ type: "readBackRecords", requestId: backAsked.recordsRequest, workItemId: workItem.id });
    send({ type: "readLedger", requestId: backAsked.ledgerRequest, workItemId: workItem.id });
  }
  const shown = backShown(backAsked);
  if (shown === BACK_READING && back.dataset.workItem === String(workItem.id) && back.childElementCount > 0) return;
  const untaken = untakenSays(workItem);
  const noStage = picked === null || typeof shown === "string" || backAsked.records === null ? null : noStageSays(shown, backAsked.records.head, picked);
  const drawn = JSON.stringify([workItem.id, shown, workItem.inspection ?? null, untaken, picked, noStage, [...recordsShown]]);
  if (drawn !== backDrawn) {
    backDrawn = drawn;
    back.dataset.workItem = String(workItem.id);
    // A drawing keeps the keyboard on a line's "Show the record" where it stood there, as when the record's text arrives.
    const focused = document.activeElement instanceof HTMLElement && document.activeElement.matches("#back .stage .show") ? document.activeElement.closest<HTMLElement>(".stage")?.dataset.line : undefined;
    back.replaceChildren(...backParts(shown, workItem.inspection, untaken, { picked, noStage, shown: (line) => recordsShown.get(stageKey(line)), show: (line) => showRecord(workItem.id, line), openPlace: (round, finding, place) => openPlace(workItem.id, round, finding, place) }));
    if (focused !== undefined) back.querySelector<HTMLElement>(`.stage[data-line="${focused}"] .show`)?.focus({ preventScroll: true });
  }
  if (scrollOwed && typeof shown !== "string") {
    scrollOwed = false;
    back.querySelector(".marked, .no-stage")?.scrollIntoView({ block: "start" });
  }
}

/** Lets go of the records shown under the sheet's lines and of the answers that wait for them. */
function dropRecords(): void {
  recordsShown.clear();
  for (const requestId of recordAsks.keys()) recordAsks.set(requestId, null);
}

/**
 * A press of a line's "Show the record": where the line's record is shown it
 * is hidden, and otherwise the daemon is asked for the text of each record
 * the line names, which stands under the line as each answer comes. The
 * keyboard stays on the button pressed.
 */
function showRecord(workItemId: number, line: StageLine): void {
  const key = stageKey(line);
  if (recordsShown.has(key)) {
    recordsShown.delete(key);
    for (const [requestId, asked] of recordAsks) if (asked?.key === key) recordAsks.set(requestId, null);
  } else {
    recordsShown.set(key, line.record.map((path) => ({ path, text: null, cut: false, refusal: null })));
    for (const path of line.record) {
      const requestId = request();
      recordAsks.set(requestId, { key, path });
      send({ type: "readRecordFile", requestId, workItemId, path });
    }
  }
  const workItem = viewed();
  if (!backFront || workItem?.id !== workItemId) return;
  showBack(workItem);
  back.querySelector<HTMLElement>(`.stage[data-line="${key}"] .show`)?.focus({ preventScroll: true });
}

/** Takes the daemon's `recordFile`, or its refusal of a `readRecordFile`, for a record the sheet asked for, and answers whether the request was one of the sheet's. The answer stands under its line where the record is still shown, and the answer to a request its line let go is let go. */
export function takeRecordFile(requestId: number, answer: { text: string; cut: boolean } | { refusal: string }): boolean {
  if (!recordAsks.has(requestId)) return false;
  const asked = recordAsks.get(requestId);
  recordAsks.delete(requestId);
  if (asked === undefined || asked === null) return true;
  const records = recordsShown.get(asked.key);
  if (records !== undefined) recordsShown.set(asked.key, records.map((record) => (record.path !== asked.path ? record : "refusal" in answer ? { ...record, refusal: answer.refusal } : { ...record, text: answer.text, cut: answer.cut })));
  const workItem = viewed();
  if (backFront && workItem !== undefined) showBack(workItem);
  return true;
}

/** A press of a finding's place on the sheet: the Changes tab comes in front on the finding's file, as the round's records the sheet holds name it (./view/diff, `findingOpening`). */
function openPlace(workItemId: number, round: number, finding: number, place: number): void {
  const records = backAsked?.workItemId === workItemId ? backAsked.records : null;
  const opening = records === null ? null : findingOpening(records, round, finding, place);
  if (opening === null) return;
  backFront = false;
  openFinding(workItemId, opening);
}

/** A press of a place of the view's approval line: the sheet comes in front, as the sheet's tab puts it there, with the place's role picked, and scrolls to the role's first stage once it is drawn. The keyboard stays on the place pressed, as `showView` keeps it on a place across each drawing. */
export function pickPlace(role: Role): void {
  if (held.viewing === undefined) return;
  picked = role;
  setChangesFront(false);
  backFront = true;
  scrollOwed = true;
  showView();
}

/** Lets the back's answers go and empties its place, as when a pane comes in front or the view is left. */
export function dropBack(): void {
  backAsked = undefined;
  backDrawn = undefined;
  scrollOwed = false;
  dropRecords();
  delete back.dataset.workItem;
  back.replaceChildren();
}

/** Takes an answer the back asked for and draws the back again where it is in front, and answers whether the request was the back's. */
function takeBackAnswer(requestId: number, took: (asked: NonNullable<typeof backAsked>) => void): boolean {
  if (backAsked === undefined || (requestId !== backAsked.recordsRequest && requestId !== backAsked.ledgerRequest)) return false;
  took(backAsked);
  const workItem = viewed();
  if (backFront && workItem?.id === backAsked.workItemId) showBack(workItem);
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

/** Puts the inspection sheet in front in the view on screen, in place of the panes, or takes it away. */
export function setBackFront(inFront: boolean): void {
  backFront = inFront;
}

/** Makes a role the one whose place of the approval line was pressed last, or none. */
export function setPicked(role: Role | null): void {
  picked = role;
}
