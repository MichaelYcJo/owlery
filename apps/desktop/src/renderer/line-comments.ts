// The line comments of a work item's Changes tab: the control in each drawn
// line's gutter, a press of which opens the composer under the line and a
// press with the Shift key stretches its span; the key that comments on the
// selected lines; the composer; the card under the last line of each pending
// comment the source draws; and, at the bar's end, the count that opens the
// list of the work item's pending comments and the send. The daemon keeps the
// comments (`src/daemon/daemon-line-comments.ts`), and the tab reads them when
// it comes in front for a work item and again each time the daemon says they
// changed, so an edit made in another window shows here. What it says is
// ./view/line-comments, and the lines it draws under are ./diff-editor's.
import type { ServerMessage } from "../shared/protocol";
import type { DiffHunk, DiffSide, DiffSource } from "../shared/protocol-diff";
import type { LineComment } from "../shared/protocol-line-comments";
import type { WorkItem } from "../shared/protocol-work-item";
import { type DrawnLine, drawHunks, type HunksDrawing } from "./diff-editor";
import { tabDraws } from "./draws";
import { held, part, request, send, withCode } from "./shared";
import { withSigns } from "./unseen-signs";
import type { MarkedLines } from "./view/diff";
import { CANCEL, cardLine, COMMENTS_READING, commentKey, commentLineSays, commentsOn, COMPOSER_PLACEHOLDER, countSays, EDIT, linesSay, NO_COMMENTS, pendingCount, REMOVE, SAVE, SEND, sentSays, spanEnd, spanSays } from "./view/line-comments";

/** A file the tab draws with the controls of its lines: its drawing, and the source and the side `to` it was read at. */
interface DrawnFile {
  drawing: HunksDrawing;
  source: DiffSource;
  to: DiffSide;
}

/** The composer open under a span: its file, the line first pressed, the span's first and last lines, whether a drawing of the file no longer holds those lines as they read when it was opened, its element, its field and what sets its save ready, the add that waits, and the daemon's refusal of the last one. */
interface Composing {
  path: string;
  anchor: DrawnLine;
  from: DrawnLine;
  to: DrawnLine;
  moved: boolean;
  element: HTMLElement;
  field: HTMLTextAreaElement;
  ready: () => void;
  asked: number | null;
  refusal: string | null;
}

/** The edit open on a comment, in its card or in its row of the list: its element and its field, the request that waits, and the daemon's refusal of the last one. */
interface Editing {
  id: number;
  element: HTMLElement;
  field: HTMLTextAreaElement;
  asked: number | null;
  refusal: string | null;
}

/**
 * What the tab holds of one work item's comments: the work item, its pending
 * comments as the daemon last answered them, the read that waits and its
 * refusal, whether the list is open, the send that waits, what the bar says
 * of the last send or removal, the removals asked, each request's id with
 * its comment's, the composer and the edit. A removal the daemon took leaves
 * its comment out of every list after, and the store gives no id twice, so
 * only a refusal lets an entry go.
 */
let shown:
  | {
      workItemId: number;
      comments: LineComment[] | null;
      read: number | null;
      readRefusal: string | null;
      listOpen: boolean;
      sending: number | null;
      said: { text: string; failed: boolean } | null;
      removing: Map<number, number>;
      composing: Composing | null;
      editing: Editing | null;
    }
  | undefined;

/** What a request of the comments asks. */
type AskKind = "read" | "add" | "edit" | "remove" | "send";

/** The requests of the comments that wait for their answer: their ids, each with what it asked and the work item it asked it for. */
const asks = new Map<number, { kind: AskKind; workItemId: number }>();

/** The files the tab draws now, by their paths. */
const files = new Map<string, DrawnFile>();

/** The field of a comment's words that last took the keyboard. A file the tab draws again takes the field out of the page and puts it back, which leaves the keyboard with the page itself, so the field takes it back once it stands in the page again. A field the person left for another element keeps nothing: that element holds the keyboard. */
let typing: HTMLTextAreaElement | null = null;

/** Gives the keyboard back to the field of a comment's words that last took it, where the keyboard is with the page itself. A field out of the page takes no keyboard. */
function keepTyping(): void {
  if (typing === null || document.activeElement === typing) return;
  if (document.activeElement !== null && document.activeElement !== document.body) return;
  typing.focus({ preventScroll: true });
}

/** The element at the bar's end: the count and the send, the sentence of the last send, and the list where it is open. It stays one element while the work item is shown, so each bar the tab draws as it opens a source takes it again. */
const controls = document.createElement("div");
controls.className = "line-comments";

/** Takes the work item whose tab is in front, reading its comments where it is not the one held. */
function take(workItem: WorkItem): NonNullable<typeof shown> {
  if (shown?.workItemId === workItem.id) return shown;
  shown = { workItemId: workItem.id, comments: null, read: null, readRefusal: null, listOpen: false, sending: null, said: null, removing: new Map(), composing: null, editing: null };
  readComments();
  return shown;
}

/** Asks the daemon for the shown work item's comments. */
function readComments(): void {
  if (shown === undefined) return;
  shown.read = ask("read", shown.workItemId);
  send({ type: "readLineComments", requestId: shown.read, workItemId: shown.workItemId });
}

/** A request's id, noted with what it asks and the work item it asks it for. */
function ask(kind: AskKind, workItemId: number): number {
  const id = request();
  asks.set(id, { kind, workItemId });
  return id;
}

/** The count, the send and the list at the bar's end of the work item's Changes tab. */
export function commentControls(workItem: WorkItem): HTMLElement {
  take(workItem);
  drawControls();
  // The bar takes the element after this call, which takes the keyboard from a field in its list, so the field takes it back once the bar stands in the page.
  queueMicrotask(keepTyping);
  return controls;
}

/** Draws the count, the send, the sentence and the list in their element. */
function drawControls(): void {
  if (shown === undefined) return;
  const now = shown;
  const workItem = held.workItems.find((item) => item.id === now.workItemId);
  const count = pendingCount(now.comments, workItem?.lineComments);
  const opener = document.createElement("button");
  opener.type = "button";
  opener.className = "quiet line-comments-count";
  opener.textContent = countSays(count);
  opener.setAttribute("aria-expanded", String(now.listOpen));
  opener.addEventListener("click", () => {
    now.listOpen = !now.listOpen;
    drawControls();
  });
  const sender = document.createElement("button");
  sender.type = "button";
  sender.className = "primary line-comments-send";
  sender.textContent = SEND;
  sender.disabled = count === 0 || now.sending !== null;
  sender.addEventListener("click", () => {
    now.sending = ask("send", now.workItemId);
    now.said = null;
    send({ type: "sendLineComments", requestId: now.sending, workItemId: now.workItemId });
    drawControls();
  });
  controls.replaceChildren(opener, sender);
  if (now.said !== null) controls.append(withSigns(withCode(now.said.failed ? "line-comments-said failed" : "line-comments-said", now.said.text, "p")));
  if (now.listOpen) controls.append(list(now));
}

/** The list of the work item's pending comments, each with its file, its lines, its words, and its edit and removal. */
function list(now: NonNullable<typeof shown>): HTMLElement {
  const element = document.createElement("div");
  element.className = "line-comments-list";
  element.setAttribute("role", "region");
  element.setAttribute("aria-label", "Pending comments");
  if (now.readRefusal !== null) element.append(withSigns(withCode("line-comments-refused", now.readRefusal, "p")));
  else if (now.comments === null) element.append(part("line-comments-reading", COMMENTS_READING));
  else if (now.comments.length === 0) element.append(part("line-comments-none", NO_COMMENTS));
  for (const comment of now.comments ?? []) {
    const row = document.createElement("div");
    row.className = "line-comment-row";
    row.dataset.comment = String(comment.id);
    const where = document.createElement("p");
    where.className = "line-comment-where";
    const path = document.createElement("code");
    path.textContent = comment.path;
    where.append(withSigns(path), ` ${linesSay(comment)}`);
    row.append(where, ...body(comment, "list"));
    element.append(row);
  }
  return element;
}

/** A comment's words with its edit and its removal, or its edit where it is open in the place `where`. A removal that waits holds its button until the daemon answers, so a second press asks nothing. */
function body(comment: LineComment, where: "card" | "list"): HTMLElement[] {
  const editing = shown?.editing;
  if (editing?.id === comment.id && editing.element.dataset.where === where) return [editing.element];
  const text = part("line-comment-text", comment.text);
  const edit = button(EDIT, "quiet line-comment-edit", () => openEdit(comment, where));
  const removing = (): boolean => [...(shown?.removing.values() ?? [])].includes(comment.id);
  const remove = button(REMOVE, "quiet line-comment-remove", () => {
    if (shown === undefined || removing()) return;
    const requestId = ask("remove", shown.workItemId);
    shown.removing.set(requestId, comment.id);
    send({ type: "removeLineComment", requestId, workItemId: shown.workItemId, commentId: comment.id });
    redraw();
  });
  remove.disabled = removing();
  const acts = document.createElement("div");
  acts.className = "line-comment-acts";
  acts.append(edit, remove);
  return [text, acts];
}

/** A button with its words, its classes and its press. */
function button(words: string, className: string, press: () => void): HTMLButtonElement {
  const made = document.createElement("button");
  made.type = "button";
  made.className = className;
  made.textContent = words;
  made.addEventListener("click", press);
  return made;
}

/** A field of a comment's words with its save and its cancel: the save is pressed by the button, and by Return with the Command key, and the cancel by Escape. An empty field cannot be saved, nor one `blocked` holds; `ready` sets the save again once what `blocked` reads changed. */
function wordsField(className: string, value: string, label: string, save: (text: string) => void, cancel: () => void, blocked: () => boolean = () => false): { element: HTMLElement; field: HTMLTextAreaElement; ready: () => void } {
  const element = document.createElement("div");
  element.className = className;
  const field = document.createElement("textarea");
  field.value = value;
  field.placeholder = COMPOSER_PLACEHOLDER;
  field.setAttribute("aria-label", label);
  field.rows = 3;
  const saver = button(SAVE, "primary line-comment-save", () => save(field.value));
  const canceller = button(CANCEL, "quiet line-comment-cancel", cancel);
  const ready = (): void => {
    saver.disabled = field.value.trim() === "" || blocked();
  };
  ready();
  field.addEventListener("input", ready);
  field.addEventListener("focus", () => {
    typing = field;
  });
  field.addEventListener("focusout", (event) => {
    if (event.relatedTarget !== null && typing === field) typing = null;
  });
  field.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !saver.disabled) {
      event.preventDefault();
      save(field.value);
    }
  });
  const acts = document.createElement("div");
  acts.className = "line-comment-acts";
  acts.append(saver, canceller);
  element.append(field, acts);
  return { element, field, ready };
}

/** Opens the edit of a comment in its card or its row of the list, in place of an edit open on another. */
function openEdit(comment: LineComment, where: "card" | "list"): void {
  if (shown === undefined) return;
  const now = shown;
  const made = wordsField("line-comment-editing", comment.text, "The comment's words", (text) => {
    // One edit at a time: a second press while the first waits asks nothing.
    if (now.editing === null || now.editing.asked !== null) return;
    now.editing.asked = ask("edit", now.workItemId);
    send({ type: "editLineComment", requestId: now.editing.asked, workItemId: now.workItemId, commentId: comment.id, text });
  }, () => {
    now.editing = null;
    redraw();
  });
  made.element.dataset.where = where;
  now.editing = { id: comment.id, element: made.element, field: made.field, asked: null, refusal: null };
  redraw();
  takeKeyboard(made);
}

/** Draws a file's hunks with a control on each line, the control `control` makes for each hunk at its head where it is given, and the lines `marked` names marked where it is given, and puts the composer and the cards of the comments on it under their lines. */
export function drawCommented(parent: HTMLElement, workItem: WorkItem, path: string, hunks: readonly DiffHunk[], source: DiffSource, to: DiffSide, control?: (hunk: DiffHunk) => HTMLElement, marked: MarkedLines | null = null): HunksDrawing {
  take(workItem);
  const drawing = drawHunks(parent, hunks, { hook: { says: commentLineSays, press: (line, extend, byArrow) => press(path, line, extend, byArrow) }, control, marked });
  const file = { drawing, source, to };
  files.set(path, file);
  placeOn(path, file);
  keepTyping();
  return {
    ...drawing,
    destroy() {
      if (files.get(path) === file) files.delete(path);
      drawing.destroy();
    },
  };
}

/** Opens the composer under a pressed line, or, with the Shift key, stretches the open composer's span on the same file from the line first pressed to this one. A press by Shift and an arrow from the gutter leaves the keyboard on the gutter's control, so the next one stretches the span again. */
function press(path: string, line: DrawnLine, extend: boolean, byArrow: boolean): void {
  const composing = shown?.composing;
  if (extend && composing?.path === path) {
    const [from, to] = composing.anchor.at <= line.at ? [composing.anchor, line] : [line, composing.anchor];
    compose(path, composing.anchor, from, to, byArrow);
    return;
  }
  compose(path, line, line, line, byArrow);
}

/** Opens the composer on the span from `from` to `to` of a file, keeping the words of a composer open on the same file, and puts the keyboard in its field unless `keepKeyboard`. */
function compose(path: string, anchor: DrawnLine, from: DrawnLine, to: DrawnLine, keepKeyboard = false): void {
  if (shown === undefined) return;
  const now = shown;
  const kept = now.composing?.path === path ? now.composing.field.value : "";
  const made = wordsField("line-comment-composer", kept, "Your comment", (text) => {
    const composing = now.composing;
    const file = composing === null ? undefined : files.get(composing.path);
    // One add at a time: a second press of Save, or of Return with the Command key, while the first waits asks nothing.
    if (composing === null || composing.asked !== null || file === undefined) return;
    composing.asked = ask("add", now.workItemId);
    send({ type: "addLineComment", requestId: composing.asked, workItemId: now.workItemId, source: file.source, path: composing.path, start: spanEnd(composing.from), end: spanEnd(composing.to), text });
  }, () => {
    now.composing = null;
    redraw();
  }, () => now.composing?.moved === true);
  made.element.prepend(part("line-comment-span", spanSays(to.at - from.at + 1)));
  now.composing = { path, anchor, from, to, moved: false, element: made.element, field: made.field, ready: made.ready, asked: null, refusal: null };
  redraw();
  if (!keepKeyboard) takeKeyboard(made);
}

/** Puts the keyboard in a field just drawn, and scrolls its box whole into the tab, its buttons with it, where it stands past the tab's edge. */
function takeKeyboard(made: { element: HTMLElement; field: HTMLTextAreaElement }): void {
  made.field.focus({ preventScroll: true });
  made.element.scrollIntoView({ block: "nearest" });
}

/** Puts the composer and the cards of a file's comments under their lines. */
function placeOn(path: string, file: DrawnFile): void {
  const now = shown;
  if (now === undefined) return;
  const under: { line: { old: number | null; new: number | null }; element: HTMLElement }[] = [];
  for (const comment of commentsOn(now.comments ?? [], file.source, file.to, path)) {
    const line = cardLine(comment, (numbers) => file.drawing.lineAt(numbers)?.text ?? null);
    if (line === null) continue;
    const card = document.createElement("div");
    card.className = "line-comment";
    card.dataset.comment = String(comment.id);
    card.append(part("line-comment-where", linesSay(comment)), ...body(comment, "card"));
    under.push({ line, element: card });
  }
  const composing = now.composing?.path === path ? now.composing : null;
  if (composing !== null) {
    // The composer's lines are found again in this drawing by their numbers and their text. Lines a commit changed since it was opened are not the lines the person chose, so the composer keeps the words, sets no span apart, says why and saves nothing until a line is pressed again.
    const again = (line: DrawnLine): DrawnLine | null => {
      const drawn = file.drawing.lineAt(line);
      return drawn?.text === line.text ? drawn : null;
    };
    const [anchor, from, to] = [again(composing.anchor), again(composing.from), again(composing.to)];
    if (anchor !== null && from !== null && to !== null) Object.assign(composing, { anchor, from, to, moved: false });
    else composing.moved = true;
    composing.ready();
    const head = composing.element.querySelector(".line-comment-span");
    if (head !== null) head.textContent = spanSays(composing.moved ? null : composing.to.at - composing.from.at + 1);
    composing.element.querySelector(".line-comment-refused")?.remove();
    if (composing.refusal !== null) composing.element.append(withSigns(withCode("line-comment-refused", composing.refusal, "p")));
    under.push({ line: composing.to, element: composing.element });
  }
  file.drawing.place(under, composing === null || composing.moved ? null : { from: composing.from.at, to: composing.to.at });
}

/** Draws the controls and every drawn file's places again. */
function redraw(): void {
  if (shown === undefined) return;
  const editing = shown.editing;
  if (editing !== null) {
    editing.element.querySelector(".line-comment-refused")?.remove();
    if (editing.refusal !== null) editing.element.append(withSigns(withCode("line-comment-refused", editing.refusal, "p")));
  }
  drawControls();
  for (const [path, file] of files) placeOn(path, file);
  keepTyping();
}

/** Comments on the lines selected in a drawn file at the comment key (./view/line-comments, `commentKey`), and answers whether the key was taken. */
export function takeCommentKey(event: KeyboardEvent, mac: boolean): boolean {
  if (!commentKey({ code: event.code, meta: event.metaKey, ctrl: event.ctrlKey, alt: event.altKey, shift: event.shiftKey }, mac)) return false;
  const selection = window.getSelection();
  if (selection === null || selection.anchorNode === null || selection.focusNode === null) return false;
  for (const [path, file] of files) {
    const anchor = file.drawing.lineAt(selection.anchorNode);
    const focus = file.drawing.lineAt(selection.focusNode);
    if (anchor === null || focus === null) continue;
    const [from, to] = anchor.at <= focus.at ? [anchor, focus] : [focus, anchor];
    event.preventDefault();
    compose(path, from, from, to);
    return true;
  }
  return false;
}

/** Has `take` take the answer to one of the comments' requests once no press is held and no menu of the tab stands open (./draws), with what the request asked and what the tab holds then, and draws the controls and the cards again. It does nothing where the tab does not hold that work item's comments by then, as where the click left it. It answers at once whether the request was theirs. */
function takeHeld(requestId: number, take: (kind: AskKind, now: NonNullable<typeof shown>) => void): boolean {
  const asked = asks.get(requestId);
  if (asked === undefined) return false;
  asks.delete(requestId);
  tabDraws.draw(() => {
    if (shown?.workItemId !== asked.workItemId) return;
    take(asked.kind, shown);
    redraw();
  });
  return true;
}

/** Takes the daemon's `lineComments`, and answers whether it answered the tab. */
export function takeLineComments(message: Extract<ServerMessage, { type: "lineComments" }>): boolean {
  return takeHeld(message.requestId, (kind, now) => {
    now.comments = message.comments;
    if (kind === "read") now.readRefusal = null;
    if (kind === "add" && now.composing?.asked === message.requestId) now.composing = null;
    if (kind === "edit" && now.editing?.asked === message.requestId) now.editing = null;
    if (kind === "remove" || kind === "add") now.said = null;
  });
}

/** Takes the daemon's `lineCommentsSent`, and answers whether it answered the tab's send. */
export function takeLineCommentsSent(message: Extract<ServerMessage, { type: "lineCommentsSent" }>): boolean {
  return takeHeld(message.requestId, (_kind, now) => {
    if (now.sending !== message.requestId) return;
    now.sending = null;
    now.comments = [];
    now.editing = null;
    now.said = { text: sentSays(message), failed: false };
  });
}

/** Reads the shown work item's comments again where the daemon says they changed. */
export function takeLineCommentsChanged(message: Extract<ServerMessage, { type: "lineCommentsChanged" }>): void {
  if (shown?.workItemId === message.workItemId) readComments();
}

/** Takes the daemon's refusal of one of the comments' requests, which the composer, the edit or the bar then says, and answers whether the request was theirs. */
export function takeLineCommentsRefusal(requestId: number, said: string): boolean {
  return takeHeld(requestId, (kind, now) => {
    if (kind === "read" && now.read === requestId) now.readRefusal = said;
    else if (kind === "add" && now.composing?.asked === requestId) {
      now.composing.asked = null;
      now.composing.refusal = said;
    } else if (kind === "edit" && now.editing?.asked === requestId) {
      now.editing.asked = null;
      now.editing.refusal = said;
    } else if (kind === "send" && now.sending === requestId) {
      now.sending = null;
      now.said = { text: said, failed: true };
    } else if (kind === "remove") now.said = { text: said, failed: true };
    now.removing.delete(requestId);
  });
}

/** Lets the comments go as the tab leaves the front: their answers that still come are let go. */
export function dropComments(): void {
  shown = undefined;
  typing = null;
  files.clear();
  controls.replaceChildren();
}
