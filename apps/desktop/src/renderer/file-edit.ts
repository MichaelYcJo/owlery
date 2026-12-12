// The edit of the file open in a work item's Files tab (./files-view, which
// hosts it): the drawing of the file's text, which takes typing while the
// file can be edited and nothing holds the work item and turns read-only in
// place, with the text kept, while something does; the parts of the file's
// head, the unsaved mark after the path, the message field and "Save" once
// the file is unsaved, the sentence of why the file takes no typing, what the
// daemon answered of the last save, and the place of the way back to a
// cleared inspection, as the commit bar holds one; the mark on the tab
// "Files"; the save sent to the daemon in the worktree's turn, and its
// answer. A save's answer is followed by a read of the file, since a hook may
// have rewritten it in the commit, and a read never replaces an unsaved
// text. The parts of one file's head are kept while the tab draws that file
// again, so what was typed in the field and what the daemon said stay. The
// daemon decides each save in the worktree's turn, so "Save" waits only while
// its save is on its way and while the work item is held, with
// `aria-disabled`. The words are ./view/file-edit.
import type { WorktreeFileRead } from "../shared/protocol-files";
import type { FileSaved } from "../shared/protocol-hand-git";
import type { WorkItem } from "../shared/protocol-work-item";
import { drawEditable, drawText, type EditableDrawing, type TextDrawing } from "./diff-editor";
import { newInspectionIn } from "./new-inspection";
import { showView } from "./screens";
import { codeNodes, request, send, withCode } from "./shared";
import { editIs, MESSAGE_FIELD, SAVE, saveKeyDoes, savedSays, saveRefusalSays, UNSAVED } from "./view/file-edit";
import { wayBackSays } from "./view/hand-git";
import { wayBackStands } from "./view/new-inspection";

/** The parts of the file's head an edit keeps while its file is drawn again. */
interface Head {
  mark: HTMLElement;
  field: HTMLTextAreaElement;
  save: HTMLButtonElement;
  held: HTMLElement;
  said: HTMLElement;
  wayBack: HTMLElement;
  wayBackSays: HTMLElement;
}

/** The edit of the tab's one file: its work item and path, the read the edit started from or last took, its text then, its drawing where the file could be edited at its drawing, its head's parts, the save on its way with the text it sent and whether it was asked to commit, whether a save's answer still waits for the read after it, whether the text is unsaved, and what reads the file again. */
interface Edit {
  workItem: WorkItem;
  path: string;
  read: WorktreeFileRead;
  base: string;
  drawing: EditableDrawing | null;
  head: Head;
  saving: { requestId: number; text: string; settle: () => void; commits: boolean } | null;
  readAfterSave: boolean;
  unsaved: boolean;
  readAgain: () => void;
}

let edit: Edit | null = null;
// The control of the way back in the file's head, one for the window, drawn for the work item of the file shown.
const wayBackControl = newInspectionIn();

/** The unsaved mark: a dot a screen reader hears as "unsaved". */
export function unsavedMark(): HTMLElement {
  const mark = document.createElement("span");
  mark.className = "unsaved-mark";
  mark.setAttribute("role", "img");
  mark.setAttribute("aria-label", UNSAVED);
  mark.title = "Unsaved";
  return mark;
}

/** Whether the work item's file in the Files tab holds an unsaved edit, which its tab "Files" then marks. */
export function unsavedIn(workItemId: number): boolean {
  return edit !== null && edit.workItem.id === workItemId && edit.unsaved;
}

/** Makes the parts of a file's head. */
function madeHead(): Head {
  const field = document.createElement("textarea");
  field.className = "save-message";
  field.rows = 1;
  field.placeholder = MESSAGE_FIELD.asks;
  field.setAttribute("aria-label", MESSAGE_FIELD.name);
  field.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || (event.key !== "Enter" && event.key.toLowerCase() !== "s")) return;
    event.preventDefault();
    save();
  });
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet save";
  button.textContent = SAVE.label;
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") !== "true") save();
  });
  const wayBack = document.createElement("div");
  wayBack.className = "way-back";
  wayBack.dataset.wayBack = "";
  const wayBackSaid = document.createElement("p");
  wayBackSaid.className = "way-back-says";
  wayBack.append(wayBackSaid, wayBackControl.element);
  const held = document.createElement("p");
  held.className = "file-held";
  const said = document.createElement("p");
  said.className = "file-said";
  return { mark: unsavedMark(), field, save: button, held, said, wayBack, wayBackSays: wayBackSaid };
}

/**
 * Draws the file `read` holds, whose text is not null, in `body`, and puts
 * the parts of the edit in its `head`: after the path the unsaved mark, and
 * at the head's end the field, "Save" and the head's sentences. A file the
 * read says can be edited is drawn in a drawing that takes typing while
 * nothing holds the work item; any other is drawn read-only. The edit of the
 * same file keeps its head's parts. It gives the drawing.
 */
export function drawEdited(place: { head: HTMLElement; path: HTMLElement; body: HTMLElement }, workItem: WorkItem, path: string, read: WorktreeFileRead & { text: string }, line: { first: number; last: number } | null, readAgain: () => void): TextDrawing {
  const same = edit !== null && edit.workItem.id === workItem.id && edit.path === path;
  if (!same) dropEdit();
  const head = same ? edit!.head : madeHead();
  const saving = same ? edit!.saving : null;
  const editable = read.edit != null && read.edit.readOnly === null;
  const current: Edit = { workItem, path, read, base: read.text, drawing: null, head, saving, readAfterSave: false, unsaved: false, readAgain };
  edit = current;
  placeParts(head, place);
  if (!editable) {
    drawHead(current);
    return drawText(place.body, read.text, line);
  }
  current.drawing = drawEditable(place.body, read.text, line, { changed: () => changed(current), saveKey: () => saveKey(current) });
  drawHead(current);
  return current.drawing;
}

/** Puts the parts of the file's head in a head drawn again with no new drawing, where `drawEdited` puts them. */
export function placeEdit(place: { head: HTMLElement; path: HTMLElement }): void {
  if (edit === null) return;
  placeParts(edit.head, place);
}

/** Puts the parts of a file's head in a new head: the unsaved mark after the path, and the field, "Save" and the sentences at its end. A part that held the keyboard holds it again once the new head stands in the page, the field with its caret where it stood. */
function placeParts(head: Head, place: { head: HTMLElement; path: HTMLElement }): void {
  const holding = document.activeElement instanceof HTMLElement && [head.field, head.save].includes(document.activeElement as HTMLTextAreaElement) ? document.activeElement : null;
  place.path.after(head.mark);
  place.head.append(head.field, head.save, head.held, head.said, head.wayBack);
  if (holding !== null) queueMicrotask(() => holding.focus({ preventScroll: true }));
}

/** Notes a change of the drawing's text: where it turns unsaved or saved, the head and the view are drawn again, the view once the drawing's update has ended. */
function changed(current: Edit): void {
  if (edit !== current || current.drawing === null) return;
  const unsaved = current.drawing.edited();
  if (unsaved === current.unsaved) return;
  current.unsaved = unsaved;
  // The drawing's update is under way, so its editing is not changed here; nothing that holds it changes with the text.
  drawParts(current);
  queueMicrotask(() => showView());
}

/** Whether a save of the edit can go now: its file takes typing, its text is unsaved, and no save of it is on its way. */
function canSave(current: Edit): boolean {
  return current.drawing !== null && current.unsaved && current.saving === null && !current.readAfterSave && editIs(current.read, current.workItem.handHeld, true).editable;
}

/** What ⌘S in the drawing does (./view/file-edit, `saveKeyDoes`). */
function saveKey(current: Edit): void {
  const does = saveKeyDoes({ can: canSave(current), commits: current.read.edit?.commits === true, message: current.head.field.value });
  if (does === "field") current.head.field.focus();
  else if (does === "save") save();
}

/** Sends the save of the edit's text, where one can go. */
function save(): void {
  const current = edit;
  if (current === null || current.drawing === null || current.read.edit == null || !canSave(current)) return;
  const taken = current.drawing.taken();
  const requestId = request();
  current.saving = { requestId, text: taken.text, settle: taken.settle, commits: current.read.edit.commits };
  send({ type: "saveWorktreeFile", requestId, workItemId: current.workItem.id, path: current.path, text: taken.text, read: current.read.edit.read, message: current.head.field.value });
  drawHead(current);
}

/** Says `text` under the head's controls, an answer in `--ink-muted` or a refusal in the failed state's colour, with git's output after it as git printed it where one is given. */
function say(current: Edit, text: string, refused: boolean, output: string | null = null): void {
  const said = withCode(refused || output !== null ? "file-said refused" : "file-said", text, "p");
  if (output !== null) {
    const printed = document.createElement("span");
    printed.className = "output";
    printed.textContent = output;
    said.append(printed);
  }
  current.head.said.replaceWith(said);
  current.head.said = said;
}

/** Draws the head's parts for the edit (`drawParts`), and turns the drawing read-only, or back, in place, as the work item and the read now stand. */
function drawHead(current: Edit): void {
  current.drawing?.editable(editIs(current.read, current.workItem.handHeld, current.unsaved).editable);
  drawParts(current);
}

/**
 * Draws the head's parts for the edit, as the work item and the read now
 * stand: the mark while the text is unsaved, the field once the file is
 * unsaved where its save commits, "Save" while it is unsaved, waiting while
 * no save can go, the sentence of why the file takes no typing, and the place
 * of the way back.
 */
function drawParts(current: Edit): void {
  const { head, workItem, read } = current;
  const is = editIs(read, workItem.handHeld, current.unsaved);
  const commits = read.edit?.commits === true;
  head.mark.hidden = !current.unsaved;
  head.field.hidden = !(current.unsaved && commits);
  head.save.hidden = !current.unsaved;
  head.save.title = commits ? SAVE.commits : SAVE.writes;
  head.save.setAttribute("aria-label", head.save.title);
  if (canSave(current)) head.save.removeAttribute("aria-disabled");
  else head.save.setAttribute("aria-disabled", "true");
  head.held.hidden = is.says === null;
  head.held.replaceChildren(...(is.says === null ? [] : codeNodes(is.says)));
  const lapsed = wayBackSays(workItem.inspection);
  head.wayBackSays.hidden = lapsed === null;
  head.wayBackSays.textContent = lapsed ?? "";
  wayBackControl.draw(workItem);
  head.wayBack.hidden = !wayBackStands(workItem);
}

/** Draws the edit's head again for the work item as the window's lists now hold it: what holds it, its inspection and its way back. */
export function holdEdit(workItem: WorkItem): void {
  if (edit === null || edit.workItem.id !== workItem.id) return;
  edit.workItem = workItem;
  drawHead(edit);
}

/**
 * Takes a read of the file the edit holds, and answers what the tab does
 * with it: `drawn`, draw the read anew; `head`, keep the drawing, whose text
 * is the read's, and draw the head again with the read; `kept`, keep the
 * drawing with its unsaved text as it stands, the edit taking the read's word
 * on editing only where the disk still holds the text the edit started from
 * or last saved.
 */
export function editTakes(path: string, read: WorktreeFileRead): "drawn" | "head" | "kept" {
  const current = edit;
  if (current === null || current.path !== path || current.drawing === null) return "drawn";
  current.readAfterSave = false;
  if (current.unsaved) {
    if (read.text === current.base) current.read = { ...current.read, edit: read.edit };
    drawHead(current);
    return "kept";
  }
  if (read.text !== current.drawing.text() || read.edit == null) return "drawn";
  current.read = read;
  drawHead(current);
  return "head";
}

/** Whether the edit's file holds an unsaved text, so a refused read of it again leaves the drawing as it stands. */
export function editUnsaved(path: string): boolean {
  return edit !== null && edit.path === path && edit.unsaved;
}

/** Takes the daemon's `worktreeFileSaved`, and answers whether it answered a save of the edit the tab holds: the head says what was saved, the field is emptied where a commit stands, a keyboard in the field goes back to the drawing where the field goes, and the file is read again. */
export function takeFileSaved(message: { requestId: number } & FileSaved): boolean {
  const current = edit;
  const saving = current?.saving;
  if (current == null || saving == null || saving.requestId !== message.requestId) return false;
  saving.settle();
  current.base = saving.text;
  current.saving = null;
  current.readAfterSave = true;
  if (message.commit !== null) current.head.field.value = "";
  const said = savedSays(message, saving.commits);
  say(current, said.says, false, said.output);
  current.unsaved = current.drawing?.edited() === true;
  const fromField = document.activeElement === current.head.field;
  drawHead(current);
  // The field goes with the unsaved text, and the keyboard that saved from it goes back to the drawing.
  if (fromField && current.head.field.hidden) current.drawing?.focus();
  current.readAgain();
  showView();
  return true;
}

/** Takes the daemon's refusal of a save, which the head then says with the text kept unsaved, and answers whether the request was a save of the edit the tab holds. The refusal of a save of an edit the tab let go since is the status line's. */
export function takeSaveRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  const current = edit;
  if (current === null || current.saving?.requestId !== requestId) return false;
  current.saving = null;
  say(current, saveRefusalSays(refusal), true);
  drawHead(current);
  return true;
}

/** Lets the edit go, with its unsaved text, as the tab does when it lets its file go. The answer of a save on its way is then let go, and its refusal is said in the status line. */
export function dropEdit(): void {
  edit = null;
}
