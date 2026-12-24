// The Files tab of a work item's view, in the stage's place behind a tab of
// its own, as the Changes tab stands: its bar with "Refresh" and the
// sentence of what its marks are read against, the worktree's tree at its
// left (./file-tree), and at its right the file pressed in the tree or
// opened by `openFile`, as the worktree holds it, drawn by ./diff-editor and
// edited and saved by ./file-edit, under a head that names its path, says
// where it differs from the side its line was read at, and offers "Open in
// editor", and, for a workflow file or an inspector module file, holds the
// loaders' reading of the text drawn, the menus that choose its values and
// which work items a save changes (./workflow-edit). An answer of the daemon
// that draws the file or its head again waits while the mouse's button is down or a menu of the head stands
// open (./draws). It reads its folders and its file again where the work item's
// head or changes move or a pane of it changes its state, and at "Refresh", and
// a folder or a file whose read was refused where the daemon's reason that the
// work item is held has changed since the ask, as where the worktree's folder
// came back. A read never replaces an unsaved text; where a refused read
// takes the place of a text that has the keyboard, the sentence of the refusal
// takes it, and the text of a file that can be edited, drawn while the sentence
// has it, takes it back; it lets everything go when another part comes in front
// or the view is left, but an unsaved edit, which ./file-edit keeps for the work
// item and the tab draws again, at the line that was in sight, when it comes
// back. Where the page holds no edit of the work item and the daemon's lists
// name one the daemon keeps, as after a load of the page, the tab takes that
// edit back as it starts (./unsaved-edits) and draws its file at its top with
// the kept text unsaved (./file-edit, `drawTakenBack`). What it says is
// ./view/files.
import type { ServerMessage } from "../shared/protocol";
import type { DiffSide } from "../shared/protocol-diff";
import type { WorktreeFileRead } from "../shared/protocol-files";
import type { UnsavedEdit } from "../shared/protocol-unsaved-edits";
import type { WorkItem } from "../shared/protocol-work-item";
import type { TextDrawing } from "./diff-editor";
import { fileDraws } from "./draws";
import { askBeforeOpening, drawEdited, drawTakenBack, dropEdit, editTakes, editUnsaved, holdEdit, keepEdit, placeEdit, takeKept } from "./file-edit";
import { askTree, drawTree, dropTree, readRefusedFoldersAgain, readTreeAgain, takeFolder, takeFolderRefusal, treeFrom, treeVersion } from "./file-tree";
import { editorButton } from "./finding-view";
import { keepKeyboard } from "./keyboard";
import { byId, codeNodes, handHeldNow, held, part, request, send, withCode } from "./shared";
import { placeInFront, putInFront, showView } from "./screens";
import { lettingGo, readKept } from "./unsaved-edits";
import { changesKey, REFRESH } from "./view/diff";
import { differsSays, FILE_READING, fileNotDrawnSays, filesRefusalSays, marksSays } from "./view/files";
import { listsMark } from "./view/unsaved-edits";
import { saveCommits } from "./view/workflow-edit";
import { holdDraft, hostReading, readDraftAgain, releaseReading, takeReadingRefusal } from "./workflow-edit";

/** Lines of a file, first and last, from 1. */
type Lines = { first: number; last: number };

/** The file the tab shows: its work item and path, the lines to scroll to and mark, the side its line was read at, the request that waits for it, what held the work item as it was asked, whether that has changed since and whether that ask was refused, the daemon's answer or the refusal in the file's place, the line to keep at the top of what is in sight once a read again is drawn, and the line the cursor was on where the sentence of the last refusal took the text's place with its keyboard, null where none did. */
interface FileShown {
  workItemId: number;
  path: string;
  line: Lines | null;
  since: DiffSide | null;
  request: number | null;
  handHeld: string | null | undefined;
  moved: boolean;
  refused: boolean;
  read: WorktreeFileRead | null;
  refusal: string | null;
  keep: number | null;
  cursor: number | null;
}

/** What the tab holds while it is in front: the work item, the key it was read at (./view/diff, `changesKey`), its places in the page, the file, the edit the daemon kept that the tab takes back, undefined while its read waits and null where none is taken back or once its file is drawn with it, a count that moves with each change the file's place shows and one that moves with each change its head alone shows, and what the bar, the tree, the file and its head last drew. */
let tab:
  | {
      workItemId: number;
      key: string;
      says: HTMLElement;
      tree: HTMLElement;
      shown: HTMLElement;
      file: FileShown | null;
      back: UnsavedEdit | null | undefined;
      fileVersion: number;
      headVersion: number;
      drawn: { says: string | null; tree: string; file: string; head: string } | null;
    }
  | undefined;
// The drawing of the file's text, which goes with the file's place.
let drawing: TextDrawing | null = null;
// The requests of a file the tab let go while they waited, whose answers and refusals are let go and said nowhere.
const letGoAsks = new Set<number>();

export const files = byId("files");

/** Starts the tab on a work item where it holds none or another: it lays out its bar, its tree's place and its file's place, and asks for the worktree's top, and, where an unsaved edit of the work item was kept, takes it back as its file, at the line that was in sight, and reads that file again (E13, E15); where the page kept none and the daemon's lists name one the daemon keeps, it asks the daemon for that edit, and its file's place says it reads the file until the edit and the file are drawn (U1). */
function begin(workItem: WorkItem): NonNullable<typeof tab> {
  if (tab?.workItemId === workItem.id) return tab;
  dropFiles();
  const bar = document.createElement("div");
  bar.className = "files-bar";
  const refresh = document.createElement("button");
  refresh.type = "button";
  refresh.className = "quiet";
  refresh.textContent = REFRESH;
  refresh.title = "Read the open folders and the file again";
  refresh.addEventListener("click", () => {
    readAgain(workItem.id);
    showView();
  });
  const says = document.createElement("p");
  says.className = "files-says";
  bar.append(refresh, says);
  const tree = document.createElement("div");
  tree.className = "file-tree";
  tree.setAttribute("role", "tree");
  tree.setAttribute("aria-label", "The worktree's files");
  const shown = document.createElement("section");
  shown.className = "file-shown";
  const split = document.createElement("div");
  split.className = "files-split";
  split.append(tree, shown);
  files.replaceChildren(bar, split);
  const current: NonNullable<typeof tab> = { workItemId: workItem.id, key: changesKey(workItem, held.sessions), says, tree, shown, file: null, back: null, fileVersion: 0, headVersion: 0, drawn: null };
  tab = current;
  askTree(workItem.id);
  const back = takeKept(workItem.id);
  if (back !== undefined) {
    current.file = { workItemId: workItem.id, path: back.path, line: back.line, since: back.since, request: null, handHeld: workItem.handHeld, moved: false, refused: false, read: back.read, refusal: null, keep: back.top, cursor: null };
    askFile(current, back.path, back.line, back.since, back.top);
  } else if (listsMark(workItem, lettingGo(workItem.id))) {
    current.back = undefined;
    current.file = { workItemId: workItem.id, path: workItem.unsavedEdit ?? "", line: null, since: null, request: null, handHeld: workItem.handHeld, moved: false, refused: false, read: null, refusal: null, keep: null, cursor: null };
    readKept(workItem.id, (answer) => takeBack(current, answer));
  }
  return current;
}

/**
 * Takes the daemon's answer to the tab's read of the edit it keeps for the
 * work item: an edit is held until its file is drawn with it, the file asked
 * where no read of it was asked since, at its top; no edit, a refusal, or a
 * letting go of the edit since the read was asked, as at the dialog's
 * "Discard" before another file, takes nothing back, and the file the lists
 * named is not asked, its place saying the refusal where one came.
 */
function takeBack(current: NonNullable<typeof tab>, answer: UnsavedEdit | null | { refusal: string }): void {
  if (tab !== current || current.back !== undefined) return;
  const named = current.file !== null && current.file.request === null && current.file.read === null && current.file.refusal === null ? current.file : null;
  if (answer === null || "refusal" in answer || lettingGo(current.workItemId)) {
    current.back = null;
    if (named !== null) current.file = answer !== null && "refusal" in answer ? { ...named, refused: true, refusal: answer.refusal } : null;
  } else {
    current.back = answer;
    if (named !== null || current.file?.path !== answer.path) askFile(current, answer.path, null, null, null);
  }
  current.fileVersion += 1;
  redraw();
}

/** Asks the daemon for the worktree's file at `path`, read against `since` where one is given, to be drawn at `line` or at `keep`. */
function askFile(current: NonNullable<typeof tab>, path: string, line: Lines | null, since: DiffSide | null, keep: number | null): void {
  if (current.file?.request != null) letGoAsks.add(current.file.request);
  const same = current.file?.path === path && keep !== null;
  current.file = { workItemId: current.workItemId, path, line, since, request: request(), handHeld: handHeldNow(current.workItemId), moved: false, refused: false, read: same ? current.file!.read : null, refusal: same ? current.file!.refusal : null, keep, cursor: same ? current.file!.cursor : null };
  // A file asked anew is drawn as read; a read again keeps the drawing until its answer comes.
  if (!same) current.fileVersion += 1;
  send({ type: "readWorktreeFile", requestId: current.file.request!, workItemId: current.workItemId, path, since });
}

/** Reads the open folders and the file again, keeping the folders open and the file's line in sight, where the tab holds the work item (S7). */
function readAgain(workItemId: number): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (tab === undefined || tab.workItemId !== workItemId || workItem === undefined) return;
  tab.key = changesKey(workItem, held.sessions);
  readTreeAgain();
  readFileAgain(tab);
}

/** Reads the tab's file again, where it holds one, keeping its line in sight. */
function readFileAgain(current: NonNullable<typeof tab>): void {
  const { file } = current;
  if (file !== null) askFile(current, file.path, file.line, file.since, drawing?.lineInSight() ?? file.keep ?? file.line?.first ?? 1);
}

/** Reads again what was refused, each folder of the tree and the file on its own, where what holds the work item has changed since the ask, a change seen while the ask is on its way among them. What was read stands as it is, so a hold that starts or ends takes nothing the person has open. */
function readRefusedAgain(workItem: WorkItem, current: NonNullable<typeof tab>): void {
  readRefusedFoldersAgain();
  const { file } = current;
  if (file === null) return;
  if (file.handHeld !== workItem.handHeld) file.moved = true;
  if (file.refused && file.moved) readFileAgain(current);
}

/**
 * Draws the Files tab of the view's work item in its place: the bar's
 * sentence, the tree and the file, each only where what it shows changed.
 * It starts the tab where it holds another work item or none, reads it again
 * where the work item's key moved, and otherwise what was refused of it where
 * what holds the work item changed since (`readRefusedAgain`).
 */
export function showFiles(workItem: WorkItem): void {
  const current = begin(workItem);
  if (current.key !== changesKey(workItem, held.sessions)) readAgain(workItem.id);
  else readRefusedAgain(workItem, current);
  const says = marksSays(treeFrom(), workItem);
  const selected = current.file?.path ?? null;
  const treeKey = JSON.stringify([treeVersion(), selected]);
  const fileKey = String(current.fileVersion);
  const headKey = String(current.headVersion);
  if (current.drawn?.says !== says) current.says.replaceChildren(...(says === null ? [] : codeNodes(says)));
  if (current.drawn?.tree !== treeKey) drawTree(current.tree, selected, (path) => openFile(workItem.id, path, null, null), () => showView());
  if (current.drawn?.file !== fileKey) keepingKeyboard(() => drawFile(workItem, current));
  else if (current.drawn.head !== headKey) keepingKeyboard(() => drawHeadAgain(workItem, current));
  holdEdit(workItem);
  holdDraft(saveCommits(current.file?.read?.edit));
  current.drawn = { says, tree: treeKey, file: fileKey, head: headKey };
}

/** The file's head: its path, where it differs from the side its line was read at, and "Open in editor", with the path's element apart, after which the edit puts its unsaved mark (./file-edit, `drawEdited`). */
function fileHead(workItem: WorkItem, file: FileShown): { head: HTMLElement; path: HTMLElement } {
  const head = document.createElement("header");
  head.className = "file-head";
  const path = withCode("path", `\`${file.path}\``);
  head.append(path);
  const differs = differsSays(file.since, file.read?.differs ?? null, file.line !== null, file.read?.tooLarge === true);
  if (differs !== null) head.append(withCode("file-differs", differs, "p"));
  const editor = editorButton(`${workItem.worktree}/${file.path}`, head, () => drawing?.lineInSight() ?? file.line?.first);
  editor.dataset.keyboard = `editor ${file.path}`;
  head.append(editor);
  return { head, path };
}

/** Holds the loaders' reading of the text drawn, with what stands under it, in the head of a file the daemon's read names as a workflow file or an inspector module file, and none in another file's, nor where a daemon of an earlier build names none. `reveal` is `hostReading`'s. */
function hostDraft(workItem: WorkItem, file: FileShown, head: HTMLElement, reveal?: boolean): void {
  const named = file.read?.draft ?? null;
  if (named !== null && drawing !== null) hostReading(head, workItem.id, file.path, named, drawing, saveCommits(file.read?.edit), reveal);
}

/** Runs `draw`, which draws the file or its head anew. A head drawn again keeps its scroll, and that of the sentence of what a save changes, which goes to the new head. Another file starts at the top, since its head is drawn first while it is read, and a head holds nothing to scroll then. The keyboard goes back to an element of the head that held it and stands in the new head, as a menu of the draft's choices does, and that element keeps its place in the head's sight where the head holds more or less above it than before. "Open in editor", which each head makes anew, has the keyboard again where the new head is of the same file (./keyboard). */
function keepingKeyboard(draw: () => void): void {
  const holding = document.activeElement;
  const before = document.querySelector("#files .file-head");
  const top = before?.scrollTop ?? 0;
  const says = before?.querySelector(".draft-saves-says");
  const saysTop = says?.scrollTop ?? 0;
  const stoodAt = holding === null || before?.contains(holding) !== true ? null : holding.getBoundingClientRect().top - before.getBoundingClientRect().top;
  keepKeyboard(files, draw);
  const after = document.querySelector("#files .file-head");
  if (after === null) return;
  after.scrollTop = top;
  if (says != null) says.scrollTop = saysTop;
  if (stoodAt === null || !(holding instanceof HTMLElement) || holding === document.activeElement || !after.contains(holding)) return;
  holding.focus({ preventScroll: true });
  after.scrollTop += holding.getBoundingClientRect().top - after.getBoundingClientRect().top - stoodAt;
}

/** Whether the keyboard is on the sentence of a refused read that stands in the file's place. */
function refusalHasKeyboard(current: NonNullable<typeof tab>): boolean {
  return document.activeElement !== null && document.activeElement === current.shown.querySelector(":scope > .file-text > .file-refused");
}

/** Draws the file's place: its head and its text, or why it draws none, or nothing where no file was opened. Where the keyboard is in the text and a read again of the file draws another, the new text has it where the file can be edited, with the cursor on the line of the same number or on the last line of a shorter one. Where that read is refused, the sentence of the refusal has the keyboard, and gives it the same way to the text a later read draws, where the keyboard is on the sentence then. */
function drawFile(workItem: WorkItem, current: NonNullable<typeof tab>): void {
  const file = current.file;
  // A read again keeps the line in sight, and an opening asks for none, whose text starts with no keyboard.
  const cursor = file === null || file.keep === null ? null : drawing !== null ? drawing.cursorLine() : refusalHasKeyboard(current) ? file.cursor : null;
  releaseReading();
  drawing?.destroy();
  drawing = null;
  if (file === null) {
    dropEdit();
    current.shown.replaceChildren();
    return;
  }
  const { head, path } = fileHead(workItem, file);
  const body = document.createElement("div");
  body.className = "file-text";
  current.shown.replaceChildren(head, body);
  // The file of an edit the daemon kept is drawn with it once both have come, the file gone, binary or past the bound among it (U4).
  const back = current.back?.path === file.path ? current.back : null;
  // Until the edit's answer comes, a file waits, but where the person discarded the edit before another file, which lets it go and leaves nothing to take back.
  const waiting = current.back === undefined && file.refusal === null && !lettingGo(current.workItemId);
  if (back !== null && file.refusal === null && file.read !== null) {
    current.back = null;
    const workItemId = workItem.id;
    // Drawn at its top with no line marked, whatever line an opening asked for.
    drawing = drawTakenBack({ head, path, body }, workItem, file.read, back, () => readAgain(workItemId));
    hostDraft(workItem, file, head);
    return;
  }
  if (waiting || file.refusal !== null || file.read === null || file.read.text === null) dropEdit();
  if (file.refusal !== null) {
    const refused = withCode("file-refused", file.refusal, "p");
    body.append(refused);
    file.cursor = cursor;
    if (cursor !== null) {
      // It takes the keyboard from the page's code and from a press on it, and is no stop of Tab.
      refused.tabIndex = -1;
      refused.focus({ preventScroll: true });
    }
  }
  else if (waiting || file.read === null) body.append(part("file-reading", FILE_READING));
  else if (file.read.text === null) body.append(withCode("file-not-drawn", fileNotDrawnSays(file.path, file.read) ?? "", "p"));
  else {
    const workItemId = workItem.id;
    drawing = drawEdited({ head, path, body }, workItem, file.path, { ...file.read, text: file.read.text }, file.line, () => readAgain(workItemId));
    if (file.keep !== null) drawing.scrollLineToTop(file.keep);
    else if (file.line !== null) drawing.scrollToLine(file.line.first);
    // A read again keeps what stands in sight, and leaves an opening whose first reading has not come yet as it is.
    hostDraft(workItem, file, head, file.keep === null ? file.line === null : undefined);
    if (cursor !== null) drawing.focusLine(cursor);
  }
}

/** Draws the file's head again in place of the one drawn, keeping the drawing, as after a read whose text the drawing holds. */
function drawHeadAgain(workItem: WorkItem, current: NonNullable<typeof tab>): void {
  const file = current.file;
  const drawn = current.shown.querySelector(":scope > .file-head");
  if (file === null || drawn === null) return;
  const { head, path } = fileHead(workItem, file);
  placeEdit({ head, path });
  drawn.replaceWith(head);
  hostDraft(workItem, file, head);
}

/** Draws the tab again where it is in front. */
function redraw(): void {
  if (placeInFront === "files" && held.viewing !== undefined) showView();
}

/** Takes the daemon's `folder`, and answers whether it answered a folder of the tab's tree. */
export function takeFolderRead(message: Extract<ServerMessage, { type: "folder" }>): boolean {
  if (!takeFolder(message)) return false;
  redraw();
  return true;
}

/** Takes the daemon's `worktreeFile`, and answers whether it answered the tab's file. A read of a file whose drawing holds an unsaved text keeps the drawing, and one whose text the drawing holds draws the head alone again (./file-edit, `editTakes`). Each asks for the reading of the text drawn again, since the branch's head may have moved. The whole answer waits for a press and an open menu, so it is judged against the text the person's choice left. */
export function takeWorktreeFile(message: Extract<ServerMessage, { type: "worktreeFile" }>): boolean {
  if (letGoAsks.delete(message.requestId)) return true;
  if (tab?.file?.request !== message.requestId) return false;
  fileDraws.draw(() => takeRead(message));
  return true;
}

/** Takes a read of the tab's file where the tab still waits for it. */
function takeRead(message: Extract<ServerMessage, { type: "worktreeFile" }>): void {
  const file = tab?.file;
  if (letGoAsks.delete(message.requestId) || tab === undefined || file == null || file.request !== message.requestId) return;
  const { text, binary, tooLarge, link, differs, edit, draft } = message;
  const read: WorktreeFileRead = { text, binary, tooLarge, link, differs, ...(edit === undefined ? {} : { edit }), ...(draft === undefined ? {} : { draft }) };
  const takes = editTakes(file.path, read);
  tab.file = { ...file, request: null, read, refusal: null };
  if (takes === "drawn") tab.fileVersion += 1;
  else if (takes === "head") tab.headVersion += 1;
  else readDraftAgain();
  redraw();
}

/** Takes the daemon's refusal of one of the tab's requests, which the tab says in the place of what it asked, and answers whether the request was the tab's. A daemon that does not know the request is said in the Files tab's own words (S9). The refusal of an ask for a reading is said where the reading stands. */
export function takeFilesRefusal(requestId: number, refusal: { message: string; unknown?: true }): boolean {
  if (takeReadingRefusal(requestId, refusal)) return true;
  const said = filesRefusalSays(refusal);
  if (takeFolderRefusal(requestId, said)) {
    redraw();
    return true;
  }
  if (letGoAsks.delete(requestId)) return true;
  if (tab?.file?.request !== requestId) return false;
  fileDraws.draw(() => takeReadRefused(requestId, said));
  return true;
}

/** Takes the refusal of a read of the tab's file where the tab still waits for it. */
function takeReadRefused(requestId: number, said: string): void {
  const file = tab?.file;
  if (letGoAsks.delete(requestId) || tab === undefined || file == null || file.request !== requestId) return;
  // A refused read of a file that holds an unsaved text leaves the drawing as it stands.
  if (editUnsaved(file.path)) {
    tab.file = { ...file, request: null, refused: true };
    // What holds the work item may have changed while the read was on its way.
    redraw();
    return;
  }
  tab.file = { ...file, request: null, refused: true, read: null, refusal: said };
  tab.fileVersion += 1;
  redraw();
}

/**
 * Opens a work item's file in the Files tab (`frame/design.md` of #180, H3):
 * where that work item's view is on screen, it puts the tab in front, asks
 * the daemon for the worktree's file with `since`, and draws it scrolled to
 * `line.first` with `first` to `last` marked, or at its top with nothing
 * marked where `line` is null. It does nothing where another view is on
 * screen. Over an unsaved edit of another of the work item's files, it opens
 * the file only once the person discards that edit (./file-edit,
 * `askBeforeOpening`); the file an unsaved edit holds stays drawn with it,
 * where it stands, at no line asked.
 */
export function openFile(workItemId: number, path: string, line: Lines | null, since: DiffSide | null): void {
  if (held.viewing !== workItemId) return;
  askBeforeOpening(workItemId, path, () => {
    const workItem = held.workItems.find((item) => item.id === workItemId);
    if (workItem === undefined || held.viewing !== workItemId) return;
    const current = begin(workItem);
    // The file an unsaved edit holds stays drawn with that edit, where it stands.
    if (current.file?.path !== path || !editUnsaved(path)) askFile(current, path, line, since, null);
    putInFront("files");
    showView();
  });
}

/** Lets the tab's tree, its file, its drawing and its waiting requests go and empties its place, as when another part comes in front or the view is left (S8), keeping an unsaved edit for its work item (E15). */
export function dropFiles(): void {
  dropTree();
  if (tab?.file?.request != null) letGoAsks.add(tab.file.request);
  keepEdit({ since: tab?.file?.since ?? null, line: tab?.file?.line ?? null, top: drawing?.lineInSight() ?? 1 });
  releaseReading();
  drawing?.destroy();
  drawing = null;
  tab = undefined;
  files.replaceChildren();
}
