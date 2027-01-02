// The edit of the file open in a work item's Files tab (./files-view, which
// hosts it): the drawing of the file's text, which takes typing while the
// file can be edited and nothing holds the work item and turns read-only in
// place, with the text kept, while something does; the parts of the file's
// head, the unsaved mark after the path, the message field and "Save" once
// the file is unsaved, the sentence of why the file takes no typing, what the
// daemon answered of the last save, and the place of the control that starts
// the work item's chain, as the commit bar holds one; the mark on the tab
// "Files"; the save sent to the daemon in the worktree's turn, and its
// answer. A save reads the drawing's text only once a composition open in it
// has ended. A save's answer and its refusal are each followed by a read of the
// file, since a hook may have rewritten it in the commit, and a read never
// replaces an unsaved text: where the disk no longer holds the text the edit
// started from or last saved, the head says so and offers to discard the edit
// and read the file again. The parts of one file's head are kept while the tab
// draws that file again, so what was typed in the field and what the daemon
// said stay. An unsaved edit is kept for its work item while its tab is away,
// until the work item leaves the lists, and another file of the work item
// opens over it, or over the edit the daemon keeps for the work item, only
// once the person discards it in a dialog. While the text is unsaved its
// whole text is handed to the daemon as the person types (./unsaved-edits),
// which keeps it past the page, and the head says the daemon's sentence where
// it refused a hand-over, and the reading of a workflow file or an inspector
// module file is told of each change of its text (./workflow-edit); an edit the daemon kept is drawn again after a load
// with its text unsaved (`drawTakenBack`), and the daemon lets it go once the
// person saves it, undoes it or discards it. An end the person asks for in
// the window hands every unsaved text over first (`handedOverBeforeEnd`). The daemon
// decides each save in the worktree's turn, so "Save" waits only while its
// save is on its way, while the work item is held and while the file changed
// on disk, with `aria-disabled`. The words are ./view/file-edit.
import type { DiffSide } from "../shared/protocol-diff";
import type { WorktreeFileRead } from "../shared/protocol-files";
import type { FileSaved } from "../shared/protocol-hand-git";
import type { UnsavedEdit } from "../shared/protocol-unsaved-edits";
import type { WorkItem } from "../shared/protocol-work-item";
import { drawEditable, drawText, type EditableDrawing, type TextDrawing } from "./diff-editor";
import { newInspectionIn } from "./new-inspection";
import { showView } from "./screens";
import { byId, codeNodes, held, request, send, withCode } from "./shared";
import { handedOver, handOver, letGo, lettingGo } from "./unsaved-edits";
import { withSigns } from "./unseen-signs";
import { changedOnDiskSays, DISCARD_AND_READ, discardAsks, editIs, keptGo, MESSAGE_FIELD, SAVE, saveKeyDoes, savedSays, saveRefusalSays, UNSAVED } from "./view/file-edit";
import { wayBackSays } from "./view/hand-git";
import { wayBackStands } from "./view/new-inspection";
import { beforeEnd, changedSinceKept, listsMark } from "./view/unsaved-edits";
import { draftChanged } from "./workflow-edit";

/** The parts of the file's head an edit keeps while its file is drawn again. */
interface Head {
  mark: HTMLElement;
  field: HTMLTextAreaElement;
  save: HTMLButtonElement;
  held: HTMLElement;
  changed: HTMLElement;
  changedSays: HTMLElement;
  said: HTMLElement;
  wayBack: HTMLElement;
  wayBackSays: HTMLElement;
}

/** The edit of the tab's one file: its work item and path, the read the edit started from or last took, its text then, null where the edit was taken back from the daemon over a disk that no longer held it, its drawing where the file could be edited at its drawing, its head's parts, the save on its way with the text it sent and whether it was asked to commit, whether a save's answer still waits for the read after it, whether the text is unsaved, whether the last read found the disk holding another text than that one, whether the head says the daemon's refusal of a hand-over, and what reads the file again. */
interface Edit {
  workItem: WorkItem;
  path: string;
  read: WorktreeFileRead;
  base: string | null;
  drawing: EditableDrawing | null;
  head: Head;
  saving: { requestId: number; text: string; settle: () => void; commits: boolean } | null;
  readAfterSave: boolean;
  unsaved: boolean;
  changedOnDisk: boolean;
  handOverRefused: boolean;
  readAgain: () => void;
}

/** Lines of a file, first and last, from 1. */
type Lines = { first: number; last: number };

/** An unsaved edit kept while its work item's Files tab is away: the edit, the side its file's line was read at, its marked lines, and the line at the top of what was in sight. */
interface Kept {
  edit: Edit;
  since: DiffSide | null;
  line: Lines | null;
  top: number;
}

// The edit of the file the tab draws.
let edit: Edit | null = null;
// The unsaved edits kept for each work item whose Files tab is away, each with its drawing, its history and its head, whose text the daemon keeps too once it answered the last hand-over (E15).
const kept = new Map<number, Kept>();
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

/** The edit the page holds for the work item: the tab's, or one kept while its tab is away. */
function heldFor(workItemId: number): Edit | undefined {
  return edit !== null && edit.workItem.id === workItemId ? edit : kept.get(workItemId)?.edit;
}

/** Whether the work item's file in the Files tab holds an unsaved edit, or one is kept for it while its tab is away, or, where the page holds no edit of it, the daemon's lists name one the daemon keeps that the window has not let go, which its tab "Files" then marks (U1, U7, U13). */
export function unsavedIn(workItem: WorkItem): boolean {
  const own = heldFor(workItem.id);
  return own !== undefined ? own.unsaved : listsMark(workItem, lettingGo(workItem.id));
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
  wayBack.append(wayBackSaid);
  const held = document.createElement("p");
  held.className = "file-held";
  const changed = document.createElement("div");
  changed.className = "file-changed";
  const changedSays = document.createElement("p");
  const discardButton = document.createElement("button");
  discardButton.type = "button";
  discardButton.className = "quiet";
  discardButton.textContent = DISCARD_AND_READ;
  discardButton.addEventListener("click", () => discard());
  changed.append(changedSays, discardButton);
  const said = document.createElement("p");
  said.className = "file-said";
  return { mark: unsavedMark(), field, save: button, held, changed, changedSays, said, wayBack, wayBackSays: wayBackSaid };
}

/**
 * Draws the file `read` holds, whose text is not null, in `body`, and puts
 * the parts of the edit in its `head`: after the path the unsaved mark, and
 * at the head's end the field, "Save" and the head's sentences. A file the
 * read says can be edited is drawn in a drawing that takes typing while
 * nothing holds the work item; any other is drawn read-only. The edit of the
 * same file keeps its head's parts, and one whose text is unsaved keeps its
 * drawing too, drawn again as it stood. It gives the drawing.
 */
export function drawEdited(place: { head: HTMLElement; path: HTMLElement; body: HTMLElement }, workItem: WorkItem, path: string, read: WorktreeFileRead & { text: string }, line: { first: number; last: number } | null, readAgain: () => void): TextDrawing {
  const same = edit !== null && edit.workItem.id === workItem.id && edit.path === path;
  const keptDrawing = same && edit!.unsaved ? edit!.drawing : null;
  if (keptDrawing !== null) return drawnAgain(edit!, keptDrawing, place, workItem, readAgain);
  if (!same) dropEdit();
  const head = same ? edit!.head : madeHead();
  const saving = same ? edit!.saving : null;
  const editable = read.edit != null && read.edit.readOnly === null;
  const current: Edit = { workItem, path, read, base: read.text, drawing: null, head, saving, readAfterSave: false, unsaved: false, changedOnDisk: false, handOverRefused: false, readAgain };
  edit = current;
  placeParts(head, place);
  if (!editable) {
    drawHead(current);
    return drawText(place.body, read.text, line);
  }
  current.drawing = drawEditable(place.body, read.text, line, typing(current));
  drawHead(current);
  return current.drawing;
}

/** What an edit's drawing calls where its text changed and at ⌘S. */
function typing(current: Edit): { changed: () => void; saveKey: () => void } {
  return { changed: () => changed(current), saveKey: () => saveKey(current) };
}

/**
 * Draws the file of the unsaved edit the daemon kept for the work item, taken
 * back after a load (./files-view), with the kept text unsaved, in a new
 * head: where the disk still holds the bytes the edit started from, the
 * file's text is drawn and the kept text typed over it as one change, so an
 * undo gives the text read back; where it no longer does, the kept text is
 * drawn as one that differs from the disk's whatever is typed, with the
 * read the edit started from, and the head says that the file changed on
 * disk and offers to discard the edit, and "Save" waits (U1, U4). It takes
 * typing as any edit does while nothing holds the work item (U5), and marks
 * no line. It gives the drawing.
 */
export function drawTakenBack(place: { head: HTMLElement; path: HTMLElement; body: HTMLElement }, workItem: WorkItem, read: WorktreeFileRead, back: UnsavedEdit, readAgain: () => void): TextDrawing {
  dropEdit();
  const head = madeHead();
  const changedOnDisk = changedSinceKept(read, back);
  const started = changedOnDisk ? { ...read, edit: { read: back.read, readOnly: read.edit?.readOnly ?? null, commits: read.edit?.commits ?? false } } : read;
  const current: Edit = { workItem, path: back.path, read: started, base: changedOnDisk ? null : read.text, drawing: null, head, saving: null, readAfterSave: false, unsaved: changedOnDisk, changedOnDisk, handOverRefused: false, readAgain };
  edit = current;
  placeParts(head, place);
  current.drawing = drawEditable(place.body, changedOnDisk ? back.text : (read.text ?? ""), null, typing(current), !changedOnDisk);
  if (!changedOnDisk) current.drawing.retype(back.text);
  // A kept text that is the text read holds nothing unsaved, and goes at the daemon too.
  if (!current.unsaved) letGo(workItem.id);
  drawHead(current);
  return current.drawing;
}

/** Draws an unsaved edit's text again in a new place of the file, as it stood: its drawing, with its history and its marks, and its head's parts, with what the daemon said, for the work item as the lists now hold it (E15). */
function drawnAgain(current: Edit, drawing: EditableDrawing, place: { head: HTMLElement; path: HTMLElement; body: HTMLElement }, workItem: WorkItem, readAgain: () => void): TextDrawing {
  current.workItem = workItem;
  current.readAgain = readAgain;
  placeParts(current.head, place);
  drawing.drawAgain(place.body);
  drawHead(current);
  return drawing;
}

/** Puts the parts of the file's head in a head drawn again with no new drawing, where `drawEdited` puts them. */
export function placeEdit(place: { head: HTMLElement; path: HTMLElement }): void {
  if (edit === null) return;
  placeParts(edit.head, place);
}

/** Puts the parts of a file's head in a new head: the unsaved mark after the path, and the field, "Save" and the sentences at its end. The head is drawn again only where the text is not unsaved, so the field and "Save", which stand only while it is, hold no keyboard then. */
function placeParts(head: Head, place: { head: HTMLElement; path: HTMLElement }): void {
  place.path.after(head.mark);
  // The window's one control of the way back goes to the head drawn now, from the head of another file's edit, a kept one's among them.
  head.wayBack.append(wayBackControl.element);
  place.head.append(head.field, head.save, head.held, head.changed, head.said, head.wayBack);
}

/** Hands the edit's whole text, as it stands, to the daemon, with the read a save of it would send, which leaves a composition open in the drawing as it is (U8, U16). The head says the daemon's refusal until a later hand-over is kept (U12). */
function handOverOf(current: Edit): void {
  const read = current.read.edit;
  if (current.drawing === null || read == null) return;
  handOver(current.workItem.id, { path: current.path, text: current.drawing.text(), read: read.read }, {
    kept() {
      if (!current.handOverRefused) return;
      current.handOverRefused = false;
      say(current, "", false);
    },
    refused(says) {
      say(current, says, true);
      current.handOverRefused = true;
    },
  });
}

/** Notes a change of the drawing's text: the reading of a workflow file or an inspector module file is asked again once the typing pauses, an unsaved text is handed to the daemon, and where it turns unsaved or saved, the head and the view are drawn again, the view once the drawing's update has ended, and a text that turned saved, as an undo back to the text read, is let go at the daemon (U7). */
function changed(current: Edit): void {
  if (edit !== current || current.drawing === null) return;
  draftChanged();
  const unsaved = current.drawing.edited();
  if (unsaved) handOverOf(current);
  if (unsaved === current.unsaved) return;
  current.unsaved = unsaved;
  if (!unsaved) letGo(current.workItem.id);
  // The drawing's update is under way, so its editing is not changed here; nothing that holds it changes with the text.
  drawParts(current);
  queueMicrotask(() => showView());
}

/** Whether a save of the edit can go now: its file takes typing, its text is unsaved, no save of it is on its way, and the disk holds the text the edit started from or last saved, as the last read found it. */
function canSave(current: Edit): boolean {
  return current.drawing !== null && current.unsaved && current.saving === null && !current.readAfterSave && !current.changedOnDisk && editIs(current.read, current.workItem.handHeld, true).editable;
}

/** What ⌘S in the drawing does (./view/file-edit, `saveKeyDoes`). */
function saveKey(current: Edit): void {
  const does = saveKeyDoes({ can: canSave(current), commits: current.read.edit?.commits === true, message: current.head.field.value });
  if (does === "field") current.head.field.focus();
  else if (does === "save") save();
}

/** Sends the save of the edit's text, where one can go, once a composition open in the drawing has ended, so the text sent holds its syllable (E14). */
function save(): void {
  const current = edit;
  if (current === null || current.drawing === null || !canSave(current)) return;
  current.drawing.afterComposition(() => sendSave(current));
}

/** Sends the save of the edit's text where the edit is still the tab's and a save of it can go. */
function sendSave(current: Edit): void {
  const read = current.read.edit;
  if (edit !== current || current.drawing === null || read == null || !canSave(current)) return;
  const taken = current.drawing.taken();
  const requestId = request();
  current.saving = { requestId, text: taken.text, settle: taken.settle, commits: read.commits };
  send({ type: "saveWorktreeFile", requestId, workItemId: current.workItem.id, path: current.path, text: taken.text, read: read.read, message: current.head.field.value });
  drawHead(current);
}

/** Says `text` under the head's controls, an answer in `--ink-muted` or a refusal in the failed state's colour, with git's output after it as git printed it where one is given. */
function say(current: Edit, text: string, refused: boolean, output: string | null = null): void {
  const said = withSigns(withCode(refused || output !== null ? "file-said refused" : "file-said", text, "p"));
  if (output !== null) {
    const printed = document.createElement("span");
    printed.className = "output";
    printed.textContent = output;
    said.append(printed);
  }
  current.head.said.replaceWith(said);
  current.head.said = said;
  current.handOverRefused = false;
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
  withSigns(head.held);
  head.changed.hidden = !current.changedOnDisk;
  head.changedSays.replaceChildren(...codeNodes(changedOnDiskSays(current.path)));
  withSigns(head.changedSays);
  const lapsed = wayBackSays(workItem.inspection);
  head.wayBackSays.hidden = lapsed === null;
  head.wayBackSays.textContent = lapsed ?? "";
  // The control stands in the head drawn now, so a kept edit's head draws it for no other work item.
  if (current === edit) wayBackControl.draw(workItem);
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
 * or last saved, and the head saying otherwise that the file changed on disk
 * (E13).
 */
export function editTakes(path: string, read: WorktreeFileRead): "drawn" | "head" | "kept" {
  const current = edit;
  if (current === null || current.path !== path || current.drawing === null) return "drawn";
  current.readAfterSave = false;
  if (current.unsaved) {
    current.changedOnDisk = current.base === null || read.text !== current.base;
    if (!current.changedOnDisk) current.read = { ...current.read, edit: read.edit };
    // The read a save would send may be a new one, as after a save of part of what was typed, and the daemon keeps it with the text.
    handOverOf(current);
    drawHead(current);
    return "kept";
  }
  current.changedOnDisk = false;
  if (read.text !== current.drawing.text() || read.edit == null) return "drawn";
  current.read = read;
  drawHead(current);
  return "head";
}

/** Whether the edit's file holds an unsaved text, so a refused read of it again leaves the drawing as it stands. */
export function editUnsaved(path: string): boolean {
  return edit !== null && edit.path === path && edit.unsaved;
}

/** The edit, the tab's or one kept while its tab is away, whose save on its way is the request `requestId`. */
function savingAt(requestId: number): Edit | null {
  return [edit, ...[...kept.values()].map((each) => each.edit)].find((each) => each?.saving?.requestId === requestId) ?? null;
}

/** Takes the daemon's `worktreeFileSaved`, and answers whether it answered a save of the edit the tab holds or of one kept: the head says what was saved, the field is emptied where a commit stands, a keyboard in the field goes back to the drawing where the field goes, and the file is read again. */
export function takeFileSaved(message: { requestId: number } & FileSaved): boolean {
  const current = savingAt(message.requestId);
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
  // A save that leaves nothing unsaved lets the edit go at the daemon (U7).
  if (!current.unsaved) letGo(current.workItem.id);
  // An edit kept while its tab is away that holds no unsaved text now holds nothing the disk does not, and goes, as the tab's file goes.
  if (!current.unsaved && kept.get(current.workItem.id)?.edit === current) kept.delete(current.workItem.id);
  const fromField = document.activeElement === current.head.field;
  drawHead(current);
  // The field goes with the unsaved text, and the keyboard that saved from it goes back to the drawing.
  if (fromField && current.head.field.hidden) current.drawing?.focus();
  current.readAgain();
  showView();
  return true;
}

/** Takes the daemon's refusal of a save, which the head then says with the text kept unsaved, and answers whether the request was a save of the edit the tab holds or of one kept. The file is read again, so a file changed on disk is said (E13). The refusal of a save of an edit let go since is the status line's. */
export function takeSaveRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  const current = savingAt(requestId);
  if (current === null) return false;
  current.saving = null;
  say(current, saveRefusalSays(refusal), true);
  drawHead(current);
  current.readAgain();
  return true;
}

/** Lets the tab's edit go, with its unsaved text, and reads its file again, whose answer then draws the text the disk holds with no unsaved mark (E13). */
function discard(): void {
  const current = edit;
  if (current === null) return;
  edit = null;
  if (current.unsaved) letGo(current.workItem.id);
  current.readAgain();
  showView();
}

/** Lets the tab's edit go, as the tab does when it draws no file or another. The answer of a save on its way is then let go, and its refusal is said in the status line. An unsaved edit goes here only where the person discarded it in the dialog before another file opened over it, so it goes at the daemon too (U6). */
export function dropEdit(): void {
  if (edit?.unsaved === true) letGo(edit.workItem.id);
  edit = null;
}

/** Lets the tab's edit go as the tab lets its file go, keeping an unsaved one for its work item with where its file was drawn (E15). */
export function keepEdit(drawnAt: { since: DiffSide | null; line: Lines | null; top: number }): void {
  if (edit !== null && edit.unsaved && edit.drawing !== null) kept.set(edit.workItem.id, { edit, ...drawnAt });
  edit = null;
}

/** Takes back the unsaved edit kept for the work item, which becomes the tab's edit, and gives its file's path, the read it holds and where the file was drawn; undefined where none is kept. */
export function takeKept(workItemId: number): { path: string; read: WorktreeFileRead; since: DiffSide | null; line: Lines | null; top: number } | undefined {
  const back = kept.get(workItemId);
  if (back === undefined) return undefined;
  kept.delete(workItemId);
  edit = back.edit;
  return { path: back.edit.path, read: back.edit.read, since: back.since, line: back.line, top: back.top };
}

/** Hands the whole text of each unsaved edit the page holds, the tab's and each one kept while its tab is away, to the daemon, and settles once the daemon answered each, or once the wait of an end has passed, so an end the person asks for in the window goes after it (U10). */
export function handedOverBeforeEnd(): Promise<void> {
  for (const each of [edit, ...[...kept.values()].map((one) => one.edit)]) if (each?.unsaved === true) handOverOf(each);
  return beforeEnd(handedOver(), (ms, run) => void setTimeout(run, ms));
}

/** Lets go each kept edit whose work item the lists no longer hold, as where it was archived or deleted (E15). */
export function forgetEdits(listed: readonly WorkItem[]): void {
  for (const id of keptGo(kept.keys(), listed)) kept.delete(id);
}

const discardDialog = byId<HTMLDialogElement>("discard-edit-dialog");
const discardSentence = byId("discard-edit-sentence");
const discardConfirm = byId("discard-edit-confirm");
// What the dialog's "Discard" does: the opening asked for last, which draws another file and so lets the edit go.
let opening: (() => void) | null = null;
discardConfirm.addEventListener("click", () => {
  const open = opening;
  discardDialog.close();
  open?.();
});
byId("discard-edit-cancel").addEventListener("click", () => discardDialog.close());

/**
 * Opens a file of the work item through `open`: at once where it holds no
 * unsaved edit, the tab's, a kept one or one the daemon's lists name, of
 * another file, and otherwise only once the person presses "Discard" in the
 * dialog that asks, with the keyboard on "Cancel". The opening goes through
 * the tab, which takes back a kept edit and then draws the file asked in
 * place of it, so the edit goes, at the daemon too (E15, U6).
 */
export function askBeforeOpening(workItemId: number, path: string, open: () => void): void {
  const holding = heldFor(workItemId);
  const workItem = held.workItems.find((each) => each.id === workItemId);
  // Where the page holds no edit of the work item, the edit the daemon keeps for it, which the tab takes back as it opens, is the one asked about, and "Discard" lets it go at the daemon first (U6).
  const daemonKeeps = holding === undefined && workItem !== undefined && listsMark(workItem, lettingGo(workItemId)) ? (workItem.unsavedEdit ?? null) : null;
  const edited = holding !== undefined && holding.unsaved ? holding.path : (daemonKeeps ?? null);
  if (edited === null || edited === path) {
    open();
    return;
  }
  const asks = discardAsks(edited, path);
  discardSentence.replaceChildren(...codeNodes(asks.says));
  withSigns(discardSentence);
  discardConfirm.textContent = asks.discard;
  opening =
    daemonKeeps === null
      ? open
      : () => {
          letGo(workItemId);
          open();
        };
  discardDialog.showModal();
}
