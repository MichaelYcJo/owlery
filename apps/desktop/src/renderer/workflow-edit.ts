// The reading of a workflow file or an inspector module file open in a work
// item's Files tab (./files-view, which hosts it in the head of the file it
// draws): the ask of the daemon's reading of the text the drawing holds,
// saved or not, by the loaders a stage's start reads the committed file with
// (../shared/protocol-workflow-draft), its answer as one sentence at the
// head's end, and the mark on the line of the key the loaders refuse. It asks
// where the file is drawn, after each pause in the typing (./file-edit tells
// it of each change) and after each read of the file, which follows a save, a
// move of the branch's head and "Refresh", with one ask on its way at a time.
// An answer for a text the drawing no longer holds changes nothing. The text
// is the one thing the tab keeps: the reading goes with the page and is asked
// again from the text. A file drawn again as it stood, as when its tab comes
// back, shows the reading of that text at once while the next is asked.
// The words are ./view/workflow-edit.
import type { ServerMessage } from "../shared/protocol";
import type { DraftNamed } from "../shared/protocol-workflow-draft";
import type { TextDrawing } from "./diff-editor";
import { codeNodes, request, send } from "./shared";
import { answersText, DRAFT_PAUSE_MS, type DraftAnswer, type DraftRead, draftSays, refusedAsk, refusedLine } from "./view/workflow-edit";

/** The reading of one file: its work item, path and kind, its sentence's element with the words it holds, the drawing whose text it is of, null while the file is drawn nowhere, the last answer with its text, the ask on its way, whether another is to follow it, and the timer of the pause in the typing. */
interface Reading {
  workItemId: number;
  path: string;
  named: DraftNamed;
  element: HTMLElement;
  words: string | null;
  drawing: TextDrawing | null;
  read: DraftRead | null;
  asked: { requestId: number; text: string } | null;
  again: boolean;
  pause: ReturnType<typeof setTimeout> | null;
}

// The reading of the file the tab draws, or of the last one it drew.
let reading: Reading | null = null;
// The reading each ask on its way is for, that of a file let go since among them.
const asks = new Map<number, Reading>();

/** Puts the reading's sentence in the page, and only where its words changed, so a selection in it stands through a reading that says the same. Where the keyboard is in the drawing, the lines in sight stay where they stand on the screen as the sentence takes more room or less. */
function putWords(current: Reading, says: string | null): void {
  if (current.words === says) return;
  const { element } = current;
  const scroller = element.closest(".file-shown")?.querySelector(".cm-scroller");
  const typing = scroller?.contains(document.activeElement) === true ? scroller : null;
  const top = typing?.getBoundingClientRect().top ?? 0;
  current.words = says;
  element.hidden = says === null;
  element.replaceChildren(...(says === null ? [] : codeNodes(says)));
  if (typing !== null) typing.scrollTop += typing.getBoundingClientRect().top - top;
}

/** Draws the reading's sentence as it stands to the text the drawing holds now. */
function drawSays(current: Reading): void {
  if (current.drawing === null) return;
  const { says, refused, waits } = draftSays(current.named, current.read, current.drawing.text());
  putWords(current, says);
  current.element.classList.toggle("refused", refused);
  current.element.setAttribute("aria-busy", String(waits));
}

/** Marks the line of the refused key where the last answer is of the text the drawing holds, and leaves the mark, which moves with its line, where it is not. */
function drawMark(current: Reading): void {
  const { drawing, read } = current;
  if (drawing === null || (read !== null && read.text !== drawing.text())) return;
  drawing.markLine(read === null ? null : refusedLine(current.path, read.text, read.answer.refusal));
}

/** Asks for the reading of the text the drawing holds now, once the ask on its way is answered where there is one. */
function ask(current: Reading): void {
  if (current.pause !== null) clearTimeout(current.pause);
  current.pause = null;
  if (current.drawing === null) return;
  current.again = current.asked !== null;
  if (current.again) return;
  const text = current.drawing.text();
  current.asked = { requestId: request(), text };
  asks.set(current.asked.requestId, current);
  send({ type: "readWorkflowDraft", requestId: current.asked.requestId, workItemId: current.workItemId, path: current.path, text });
}

/** Hosts the reading of the file `drawing` draws at the end of its head, and asks for it: the reading of the same file goes on, and another file's is let go. */
export function hostReading(head: HTMLElement, workItemId: number, path: string, named: DraftNamed, drawing: TextDrawing): void {
  if (reading?.workItemId !== workItemId || reading.path !== path) {
    releaseReading();
    const element = document.createElement("p");
    element.className = "draft-reading";
    reading = { workItemId, path, named, element, words: null, drawing, read: null, asked: null, again: false, pause: null };
  }
  reading.drawing = drawing;
  head.append(reading.element);
  drawSays(reading);
  drawMark(reading);
  ask(reading);
}

/** Lets go of the drawing the reading is of, as the tab lets its file go: no pause runs out and no answer is drawn until the file is drawn again. */
export function releaseReading(): void {
  if (reading === null) return;
  if (reading.pause !== null) clearTimeout(reading.pause);
  reading.pause = null;
  reading.drawing = null;
}

/** Asks for the reading again, as after a read of the file that left its drawing and its head as they stood. */
export function readDraftAgain(): void {
  if (reading !== null) ask(reading);
}

/** Notes a change of the text the drawing holds, whose reading is asked once the typing pauses. It runs within the drawing's update, so the mark is left as it stands. */
export function draftChanged(): void {
  const current = reading;
  if (current === null || current.drawing === null) return;
  drawSays(current);
  if (current.pause !== null) clearTimeout(current.pause);
  current.pause = setTimeout(() => {
    drawMark(current);
    ask(current);
  }, DRAFT_PAUSE_MS);
}

/** Takes what the daemon said of an ask, and answers whether the request was one. An answer for a text the drawing no longer holds is let go (S11), and the ask that waited goes out. */
function takeAnswer(requestId: number, answer: DraftAnswer): boolean {
  const current = asks.get(requestId);
  if (current === undefined) return false;
  asks.delete(requestId);
  const { asked, drawing } = current;
  if (asked !== null && answersText(asked, requestId, drawing?.text() ?? asked.text)) {
    current.read = { text: asked.text, answer };
    drawSays(current);
    drawMark(current);
  }
  current.asked = null;
  if (current.again) ask(current);
  return true;
}

/** Takes the daemon's `workflowDraft`, and answers whether it answered an ask of this window. */
export function takeWorkflowDraft(message: Extract<ServerMessage, { type: "workflowDraft" }>): boolean {
  return takeAnswer(message.requestId, message);
}

/** Takes the daemon's refusal of a request, which the head says as the reason no reading was made, and answers whether it was an ask. A daemon that does not know the ask leaves the head with nothing to say. */
export function takeReadingRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  return takeAnswer(requestId, refusedAsk(refusal));
}
