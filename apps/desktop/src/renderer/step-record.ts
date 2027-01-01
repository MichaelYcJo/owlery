// The record of a step of the path that stands at no line of the inspection
// sheet, such as a question or the record of a failed run: a press of its
// node opens the record at the top of the sheet under the step's name. This
// module holds that record, asks the daemon for its text and draws it, and
// ./sheet puts it above its own parts.
import { asksAgain, type HoldAtAsk, holdAtAsk, part, request, send, withCode } from "./shared";
import { RECORD_HIDES, RECORD_READING, recordCutSays } from "./view/inspection";

/** The record open at the top: its work item, its path, the step's words, the address of the node that opened it, the sheet's request its text is no older than, and the text or the refusal, or neither before the first answer. */
let open: { workItemId: number; path: string; keyword: string; from: string; since: number; hold: HoldAtAsk; requestId: number | null; text: string | null; cut: boolean; refusal: string | null } | null = null;

function ask(record: NonNullable<typeof open>, since: number): void {
  record.since = since;
  record.hold = holdAtAsk(record.workItemId);
  record.requestId = request();
  send({ type: "readRecordFile", requestId: record.requestId, workItemId: record.workItemId, path: record.path });
}

/** Opens a record at the top of the sheet, whose own records were asked for at `since`. */
export function openStepRecord(workItemId: number, path: string, keyword: string, from: string, since: number): void {
  open = { workItemId, path, keyword, from, since, hold: holdAtAsk(workItemId), requestId: null, text: null, cut: false, refusal: null };
  ask(open, since);
}

/** Lets the record go, and an answer that is still on its way. */
export function dropStepRecord(): void {
  open = null;
}

/** Asks for the text again where the sheet asked for its records anew since, or where what refused it has changed. The text on the screen stays until the new one comes. */
export function readStepRecordAgain(workItemId: number, since: number): void {
  if (open?.workItemId !== workItemId) return;
  if (open.since < since || asksAgain(workItemId, open.hold, open.refusal !== null)) ask(open, since);
}

/** Takes the text of the record or the refusal of it. It answers null where the request was not this record's, and otherwise whether what stands there changed. */
export function takeStepRecord(requestId: number, answer: { text: string; cut: boolean } | { refusal: string }): boolean | null {
  if (open === null || open.requestId !== requestId) return null;
  open.requestId = null;
  const now = "refusal" in answer ? { text: null, cut: false, refusal: answer.refusal } : { ...answer, refusal: null };
  const changed = now.text !== open.text || now.cut !== open.cut || now.refusal !== open.refusal;
  Object.assign(open, now);
  return changed;
}

/** The path of a record and its text, or why it could not be read, or that it is read, as the sheet and the board's dialog (./board-record) show one. */
export function recordBody({ path, text, cut, refusal }: { path: string; text: string | null; cut: boolean; refusal: string | null }): HTMLElement[] {
  const said = refusal !== null ? [withCode("record-refused", refusal, "p")] : text === null ? [part("record-reading", RECORD_READING)] : [part("record-text", text), ...(cut ? [part("record-cut", recordCutSays(text))] : [])];
  return [withCode("record-path", `\`${path}\``, "p"), ...said];
}

/** The record as the sheet holds it at its top, or nothing. `hide` is called at a press of "Hide the record", once the record is let go, with the address of the node that opened it. */
export function stepRecordParts(hide: (from: string) => void): HTMLElement[] {
  if (open === null) return [];
  const { keyword, from } = open;
  const section = document.createElement("section");
  section.className = "step-record";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = RECORD_HIDES;
  button.title = "Hide the record this step left";
  button.dataset.keyboard = "step-record";
  button.addEventListener("click", () => {
    dropStepRecord();
    hide(from);
  });
  const head = document.createElement("div");
  head.className = "step-head";
  // A step's words are plain text, as the strip draws them.
  const name = document.createElement("h3");
  name.className = "caption";
  name.textContent = keyword;
  head.append(name, button);
  section.append(head, ...recordBody(open));
  return [section];
}
