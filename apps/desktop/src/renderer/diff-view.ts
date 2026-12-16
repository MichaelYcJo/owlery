// The Changes tab of a work item's view, in the stage's place behind a tab of
// its own, as the inspection sheet stands: the source its bar's chooser shows, the list of the source's files it asks the
// daemon for when it comes in front, and each file's lines, asked for when
// the file's place comes on screen and let go when it leaves. It reads its
// source again where the work item's head or changes move or a pane of it
// changes its state, as at a turn's end, and at the bar's "Refresh", and lets
// everything go when the tab leaves the front. In place of a source it shows
// a finding's file where a place of the inspection sheet opened one
// (./finding-view), and it opens the source `branch` at the place of a
// comment on the pull request's diff that the view's pull request section
// pressed (./pull-request-comments), its lines marked where they still stand
// where the comment was written. What it says is ./view/diff, and a file's lines are drawn
// by ./diff-editor, with the line comments' controls (./line-comments). The
// staging controls of a file's head and a hunk's head row, where the keyboard
// stands among them across a read again, and what the bar says of a refused
// act, are ./stage-controls'.
import type { ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffFileEntry, DiffHunk, DiffSource } from "../shared/protocol-diff";
import type { CommentPlace } from "../shared/protocol-github";
import type { WorkItem } from "../shared/protocol-work-item";
import { drawHunks, type HunksDrawing, markedRow } from "./diff-editor";
import { askFinding, dropFinding, editorButton, findingAsked, showFinding, takeFindingAnswer, takeFindingRefusal } from "./finding-view";
import { openFile } from "./files-view";
import { commentControls, drawCommented, dropComments } from "./line-comments";
import { byId, held, openFileButton, part, request, send, withCode } from "./shared";
import { placeInFront, putInFront, showView } from "./screens";
import { commitBar } from "./commit-bar";
import { giveHunkKeyboard, giveListKeyboard, indexControls, indexSays, keyboardPlace, type KeyboardPlace } from "./stage-controls";
import { CHANGES_READING, changesKey, commentPlaceSays, FILE_READING, fileHead, fileNotDrawnSays, filesSays, type FindingOpening, type MarkedLines, REFRESH, sourceChoices, sourceKey, sourceSays } from "./view/diff";
import { lineOpenedAt } from "./view/files";

/** How far beyond the screen a file's place counts as on screen, so a file's lines are asked for a moment before they show. */
const NEAR_SCREEN = "400px 0px";

/** The most rows a file not drawn yet keeps room for: a file past the daemon's bound is drawn as one sentence, and one whose lines pass this many still fills the screen. */
const ROWS_KEPT = 2000;

/** One file's place in the list: its element, its body, the request of its lines that waits, and the drawing of its lines with the hunks it draws while it is on screen. */
interface FilePlace {
  entry: DiffFileEntry;
  element: HTMLElement;
  body: HTMLElement;
  asked: number | null;
  drawing: HunksDrawing | null;
  hunks: readonly DiffHunk[] | null;
}

/** What the tab asked the daemon while it is in front: the work item, the source, the commit the chooser offers, the key it was read at (./view/diff, `changesKey`), the list's request and its answer or refusal, the path to scroll to once the list is drawn, the scroll to keep once a list read again is drawn, the place of a comment on the pull request's diff the list was opened at, with whether the tab has scrolled to its lines, the place of the staging control that held the keyboard when it was asked (./stage-controls, `keyboardPlace`), and each file's place. */
let asked:
  | {
      workItemId: number;
      source: DiffSource;
      commit: string | null;
      key: string;
      listRequest: number;
      answer: Extract<ServerMessage, { type: "diffFiles" }> | null;
      refusal: string | null;
      scrollTo: string | null;
      keep: number | null;
      comment: { place: CommentPlace; scrolled: boolean } | null;
      focus: KeyboardPlace | null;
      files: Map<string, FilePlace>;
      observer: IntersectionObserver | null;
    }
  | undefined;

export const changes = byId("changes");

// The requests the tab let go while they waited: a list read again, a file's place that left the screen, and every request of a tab let go. Their answers and their refusals are let go, and said nowhere.
const letGoAsks = new Set<number>();

/**
 * Asks the daemon for a source's list, as the tab's first ask or a read
 * again, and lets each file's place go. A read again of the same source
 * keeps `keep`, the tab's scroll when it was asked, for the list it draws,
 * and the ask keeps the place of the staging control that holds the
 * keyboard (./stage-controls, `keyboardPlace`).
 */
function askList(workItem: WorkItem, source: DiffSource, commit: string | null, scrollTo: string | null, keep: number | null = null, comment: CommentPlace | null = null): void {
  const focus = keyboardPlace();
  dropFiles();
  if (asked !== undefined && asked.answer === null && asked.refusal === null) letGoAsks.add(asked.listRequest);
  asked = { workItemId: workItem.id, source, commit, key: changesKey(workItem, held.sessions), listRequest: request(), answer: null, refusal: null, scrollTo, keep, comment: comment === null ? null : { place: comment, scrolled: false }, focus, files: new Map(), observer: null };
  send({ type: "readDiffFiles", requestId: asked.listRequest, workItemId: workItem.id, source });
  drawn = undefined;
}

/** Lets each file's drawing and its waiting request go, and stops watching their places. */
function dropFiles(): void {
  if (asked === undefined) return;
  asked.observer?.disconnect();
  for (const place of asked.files.values()) {
    place.drawing?.destroy();
    if (place.asked !== null) letGoAsks.add(place.asked);
  }
  asked.files.clear();
  asked.observer = null;
}

// What the tab last drew, so a list that changes nothing of it draws nothing again and the person's scroll stays.
let drawn: string | undefined;

/**
 * Draws the Changes tab of the view's work item in its place: a finding's
 * file where one was opened, and otherwise the bar with the source's chooser,
 * its "Refresh" and its sentence, and the source's files. It asks the daemon
 * for the branch's list where nothing was asked for this work item yet, and
 * for the list again where the work item's key moved.
 */
export function showChanges(workItem: WorkItem): void {
  const finding = findingAsked();
  if (finding !== undefined && finding.workItemId === workItem.id) {
    showFinding(changes, workItem, bar(workItem, "finding", [{ value: "finding", label: `Finding ${String(finding.opening.finding)} of round ${String(finding.opening.round)}` }]), (opening) => openFile(workItem.id, opening.path, opening.lines, { commit: opening.commit }));
    return;
  }
  if (asked?.workItemId !== workItem.id) askList(workItem, { kind: "branch" }, null, null);
  else if (asked.key !== changesKey(workItem, held.sessions)) askList(workItem, asked.source, asked.commit, null, changes.scrollTop);
  const now = asked!;
  const key = JSON.stringify([workItem.id, sourceKey(now.source), now.commit, now.listRequest, now.answer === null, now.refusal]);
  // A drawing that changes nothing of the list still draws the commit bar, the one the window keeps, in place: its place of the way back follows the work item's inspection and chain, which move with no read of the list, as when a press starts the chain.
  if (key === drawn) {
    commitBar(workItem, () => readAgain(workItem.id));
    return;
  }
  drawn = key;
  changes.replaceChildren(bar(workItem, sourceKey(now.source), []));
  if (now.refusal !== null) changes.append(withCode("changes-refused", now.refusal, "p"));
  else if (now.answer === null) changes.append(part("changes-reading", CHANGES_READING));
  else drawList(workItem, now.answer);
  // A list read again of the same source stands where the tab was scrolled when it was asked, and a press of a file's row scrolls to that file once its list is drawn.
  if (now.answer !== null) {
    if (now.scrollTo !== null) now.files.get(now.scrollTo)?.element.scrollIntoView({ block: "start" });
    else if (now.keep !== null) changes.scrollTop = now.keep;
    now.scrollTo = null;
    now.keep = null;
  }
}

/** The tab's bar: the chooser of the source, on `value`, with `more` choices after the sources, "Refresh", the source's sentence where its list answered, and outside a finding's file the last refused staging act and the commit bar (./commit-bar). */
function bar(workItem: WorkItem, value: string, more: { value: string; label: string }[]): HTMLElement {
  const element = document.createElement("div");
  element.className = "changes-bar";
  const chooser = document.createElement("select");
  chooser.setAttribute("aria-label", "What the Changes tab shows");
  const choices = sourceChoices(asked?.workItemId === workItem.id ? asked.commit : null);
  chooser.append(...choices.map(({ value: each, label }) => new Option(label, each, each === value, each === value)), ...more.map(({ value: each, label }) => new Option(label, each, each === value, each === value)));
  chooser.addEventListener("change", () => {
    const chosen = choices.find((choice) => choice.value === chooser.value);
    if (chosen === undefined) return;
    dropFinding();
    askList(workItem, chosen.source, asked?.commit ?? null, null);
    showView();
  });
  const refresh = document.createElement("button");
  refresh.type = "button";
  refresh.className = "quiet";
  refresh.textContent = REFRESH;
  refresh.title = "Read the changes again from git";
  refresh.addEventListener("click", () => {
    const finding = findingAsked();
    if (finding !== undefined) askFinding(finding.workItemId, finding.opening);
    else if (asked !== undefined) askList(workItem, asked.source, asked.commit, null, changes.scrollTop);
    showView();
  });
  element.append(chooser, refresh);
  // A finding's file takes no comments (`frame/design.md` of #65, *Scope* item 18).
  if (findingAsked() === undefined) element.append(commentControls(workItem));
  const answer = findingAsked() === undefined && asked?.workItemId === workItem.id ? asked.answer : null;
  if (answer !== null) element.append(withCode("changes-says", sourceSays(answer, workItem, Date.now()), "p"));
  if (findingAsked() !== undefined) return element;
  const refused = indexSays(workItem.id);
  if (refused !== null) element.append(refused);
  element.append(commitBar(workItem, () => readAgain(workItem.id)));
  return element;
}

/** Reads the tab's source again where it is in front on the work item, and keeps its scroll, as its "Refresh" does: after a staging control's act or a commit was answered. */
function readAgain(workItemId: number): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (placeInFront !== "changes" || workItem === undefined || asked?.workItemId !== workItemId) return;
  askList(workItem, asked.source, asked.commit, null, changes.scrollTop);
  showView();
}

/** The lines of a file the tab marks and scrolls to: those of the comment's place the list was opened at, on the file the comment names, where they still stand where the comment was written (./view/diff, `commentPlaceSays`), and none otherwise. */
function commentLines(path: string): MarkedLines | null {
  const comment = asked?.comment ?? null;
  const answer = asked?.answer ?? null;
  return comment === null || answer === null || comment.place.path !== path ? null : commentPlaceSays(comment.place, answer).lines;
}

/** Draws the source's files: the count and the sums, what the tab says of the place of a comment on the pull request's diff it was opened at, then each file's place under its head, whose lines are asked for once the place comes near the screen. */
function drawList(workItem: WorkItem, answer: Extract<ServerMessage, { type: "diffFiles" }>): void {
  if (asked === undefined) return;
  const current = asked;
  changes.append(part("changes-sum", filesSays(answer.files)));
  const commentSays = current.comment === null ? "" : commentPlaceSays(current.comment.place, answer).says;
  if (commentSays !== "") changes.append(withCode("changes-comment", commentSays, "p"));
  const list = document.createElement("div");
  list.className = "changes-files";
  current.observer = new IntersectionObserver((seen) => {
    for (const each of seen) {
      const place = current.files.get((each.target as HTMLElement).dataset.path ?? "");
      if (place === undefined) continue;
      if (each.isIntersecting) askFile(workItem, place);
      else letGo(place);
    }
  }, { root: changes, rootMargin: NEAR_SCREEN });
  const controls = indexControls(workItem.id, current.source, () => readAgain(workItem.id));
  for (const entry of answer.files) {
    const head = fileHead(entry);
    const element = document.createElement("section");
    element.className = "diff-file";
    element.dataset.path = entry.path;
    const header = document.createElement("header");
    header.className = "file-head";
    header.append(part("path", head.path), part("status", head.status), part("counts", head.counts));
    if (controls !== null) header.append(controls.file(entry));
    // A file the source deleted holds no file in the worktree to open.
    if (entry.status !== "deleted") header.append(openFileButton(`Open ${entry.path} in the Files tab`, () => openFromHead(workItem, entry.path)));
    const body = document.createElement("div");
    body.className = "file-body";
    // Until its lines are drawn, the body keeps the room its counts give them, a hunk's head among them, so a file drawn above the screen moves little of what is on it.
    body.style.setProperty("--rows", String(entry.added === null || entry.removed === null ? 1 : Math.min(entry.added + entry.removed + 1, ROWS_KEPT)));
    element.append(header, body);
    list.append(element);
    current.files.set(entry.path, { entry, element, body, asked: null, drawing: null, hunks: null });
    current.observer.observe(element);
  }
  changes.append(list);
  if (current.focus !== null) giveListKeyboard(current.focus, workItem.id, (path) => (path === null ? undefined : current.files.get(path)?.element));
}

/** Asks the daemon for a file's lines, where its place holds no drawing and no request waits. */
function askFile(workItem: WorkItem, place: FilePlace): void {
  if (asked === undefined || place.drawing !== null || place.asked !== null) return;
  place.asked = request();
  place.body.replaceChildren(part("file-reading", FILE_READING));
  send({ type: "readDiffFile", requestId: place.asked, workItemId: workItem.id, source: asked.source, path: place.entry.path });
}

/** Lets a file's drawing and its waiting request go as its place leaves the screen, keeping the place's height so the list does not move. */
function letGo(place: FilePlace): void {
  if (place.drawing === null && place.asked === null) return;
  place.body.style.minHeight = `${String(place.body.getBoundingClientRect().height)}px`;
  place.drawing?.destroy();
  place.drawing = null;
  place.hunks = null;
  if (place.asked !== null) letGoAsks.add(place.asked);
  place.asked = null;
  place.body.replaceChildren();
}

/** The place, from 0 among a drawing's rows, of the line where the person's selection starts in it: the earlier of the selection's two ends that stand in a line of the drawing, a caret that holds no span among them. Null where neither end does. */
function selectionStart(drawing: HunksDrawing): number | null {
  const selection = window.getSelection();
  if (selection === null) return null;
  const at = [selection.anchorNode, selection.focusNode].flatMap((node) => (node === null ? [] : [drawing.lineAt(node)?.at ?? null])).filter((each) => each !== null);
  return at.length === 0 ? null : Math.min(...at);
}

/** Opens a file of the source in the Files tab at the line where the person's selection starts in the file's drawing, as its hunks number it on the new side, and otherwise at the first line of the new side its hunks draw. The file is read at the side the source's new side is, and the tab says where the worktree's file differs from it. A file whose lines are not drawn is opened at its top. */
function openFromHead(workItem: WorkItem, path: string): void {
  const place = asked?.files.get(path);
  const line = place?.hunks == null ? null : lineOpenedAt(place.hunks, place.drawing === null ? null : selectionStart(place.drawing));
  openFile(workItem.id, path, line === null ? null : { first: line, last: line }, asked?.answer?.sides.to ?? null);
}

/** The place that asked for a file's lines with `requestId`, where its request still waits. */
function placeAsked(requestId: number): FilePlace | undefined {
  for (const place of asked?.files.values() ?? []) if (place.asked === requestId) return place;
  return undefined;
}

/** Draws what a file holds in its place: its hunks, or why it draws none, with "Open in editor" for a file too large where the worktree may hold it. */
function drawBody(workItem: WorkItem, place: FilePlace, body: DiffFileBody): void {
  place.body.style.minHeight = "0";
  place.body.replaceChildren();
  const focus = asked?.focus?.path === place.entry.path ? asked.focus : null;
  if (focus !== null) asked!.focus = null;
  if (body.kind === "text") {
    const controls = asked === undefined ? null : indexControls(workItem.id, asked.source, () => readAgain(workItem.id));
    const control = controls?.hunk(place.entry.path);
    // A file's place stands only in a list the daemon answered, whose source and sides its comments are matched against.
    const answer = asked?.answer;
    place.hunks = body.hunks;
    const marked = commentLines(place.entry.path);
    place.drawing = asked === undefined || answer == null ? drawHunks(place.body, body.hunks, { control, marked }) : drawCommented(place.body, workItem, place.entry.path, body.hunks, asked.source, answer.sides.to, control, marked);
    if (focus !== null) giveHunkKeyboard(focus, place.element, place.body);
    // The comment's lines are scrolled to once, when the file is first drawn, so the person's scroll stays through a drawing again as the file comes back on screen.
    const row = marked === null || asked?.comment?.scrolled !== false ? null : markedRow(body.hunks, marked);
    if (row !== null) {
      asked!.comment!.scrolled = true;
      place.drawing.scrollToLine(row + 1);
    }
    return;
  }
  place.body.append(part("file-not-drawn", fileNotDrawnSays(body)));
  if (body.kind === "too-large" && place.entry.status !== "deleted") place.body.append(editorButton(`${workItem.worktree}/${place.entry.path}`, place.body));
}

/** Takes the daemon's `diffFiles`, and answers whether it answered the tab's list. The list is drawn where the tab is in front. */
export function takeDiffFiles(message: Extract<ServerMessage, { type: "diffFiles" }>): boolean {
  if (takeFindingAnswer(message) || letGoAsks.delete(message.requestId)) return true;
  if (asked === undefined || message.requestId !== asked.listRequest) return false;
  asked.answer = message;
  redraw();
  return true;
}

/** Takes the daemon's `diffFile`, and answers whether it answered a file's place. Its lines are drawn where the place still waits for them. */
export function takeDiffFile(message: Extract<ServerMessage, { type: "diffFile" }>): boolean {
  if (takeFindingAnswer(message)) return true;
  if (letGoAsks.delete(message.requestId)) return true;
  const place = placeAsked(message.requestId);
  if (place === undefined) return false;
  place.asked = null;
  const workItem = held.workItems.find((item) => item.id === asked?.workItemId);
  if (workItem !== undefined) drawBody(workItem, place, message.body);
  return true;
}

/** Takes the daemon's `fileAt`, and answers whether it answered the finding's file. */
export function takeFileAt(message: Extract<ServerMessage, { type: "fileAt" }>): boolean {
  return takeFindingAnswer(message);
}

/** Takes the daemon's refusal of one of the tab's requests, which the tab then says in its place, and answers whether the request was the tab's. */
export function takeChangesRefusal(requestId: number, said: string): boolean {
  if (takeFindingRefusal(requestId, said) || letGoAsks.delete(requestId)) return true;
  if (asked !== undefined && requestId === asked.listRequest) {
    asked.refusal = said;
    redraw();
    return true;
  }
  const place = placeAsked(requestId);
  if (place === undefined) return false;
  place.asked = null;
  place.body.replaceChildren(withCode("file-refused", said, "p"));
  return true;
}

/** Draws the tab again where it is in front. */
function redraw(): void {
  if (placeInFront === "changes" && held.viewing !== undefined) showView();
}

/** Opens the Changes tab on a source, as a press of a commit or of a changed file does, scrolled to `path` once its list is drawn where one is given. */
export function openChanges(workItemId: number, source: DiffSource, path: string | null): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (workItem === undefined || held.viewing !== workItemId) return;
  dropFinding();
  askList(workItem, source, source.kind === "commit" ? source.commit : asked?.workItemId === workItemId ? asked.commit : null, path);
  putInFront("changes");
  showView();
}

/**
 * Opens the Changes tab on the source `branch` at the file of a comment on the
 * pull request's diff, as a press of its place in the view's pull request
 * section does (`frame/design.md` C7 of #71): scrolled to the file once its
 * list is drawn, with what the tab says of the place above the files, and to
 * the comment's first line on its side, its lines marked, once the file's
 * lines are drawn, where they still stand where the comment was written
 * (./view/diff, `commentPlaceSays`).
 */
export function openCommentPlace(workItemId: number, place: CommentPlace): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (workItem === undefined || held.viewing !== workItemId) return;
  dropFinding();
  askList(workItem, { kind: "branch" }, asked?.workItemId === workItemId ? asked.commit : null, place.path, null, place);
  putInFront("changes");
  showView();
}

/** Opens the Changes tab on a finding's file, as a press of a finding's place on the inspection sheet does. */
export function openFinding(workItemId: number, opening: FindingOpening): void {
  if (held.viewing !== workItemId) return;
  askFinding(workItemId, opening);
  putInFront("changes");
  drawn = undefined;
  showView();
}

/** Lets the tab's answers go and empties its place, as when a pane comes in front or the view is left. */
export function dropChanges(): void {
  dropFiles();
  dropComments();
  if (asked !== undefined && asked.answer === null && asked.refusal === null) letGoAsks.add(asked.listRequest);
  dropFinding();
  asked = undefined;
  drawn = undefined;
  changes.replaceChildren();
}
