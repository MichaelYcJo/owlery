// The Changes tab of a work item's view, in the stage's place behind a tab of
// its own, as the inspection sheet stands: the source its bar's chooser shows, the list of the source's files it asks the
// daemon for when it comes in front, and each file's lines, asked for when
// the file's place comes on screen and let go when it leaves. It reads its
// source again where the work item's head or changes move or a pane of it
// changes its state, as at a turn's end, after an act of the tab's was
// answered, and at the bar's "Refresh". While it does, the bar and the files
// stay in the page. The new list then takes files out and puts files in, and
// the lines of each file that shows any are asked for again and drawn again
// where they differ, so the keyboard, a selection and a comment being written
// in a file that did not change stay with it, and the person stays where they
// stood in the list (./changes-place). A refusal takes the files' place, or
// the place of one file's lines, and what was refused is read again where the
// daemon's reason that holds the work item changed since. Another source, a
// press of a file, of a commit or of a comment's place, and the way back from
// a finding's file draw the tab from nothing. Each answer the tab waits for is taken whole once the mouse's
// button is up, or a drag has scrolled the tab, and no menu of the tab stands
// open (./draws), and judged against what the tab shows then: one it let go
// meanwhile draws nothing. It lets everything go when the tab leaves the front. In place of a
// source it shows a finding's file where a place of the inspection sheet
// opened one (./finding-view), and it opens the source `branch` at the place of a
// comment on the pull request's diff that the view's pull request section
// pressed (./pull-request-comments), its lines marked where they still stand
// where the comment was written. What it says is ./view/diff, and a file's lines are drawn
// by ./diff-editor, with the line comments' controls (./line-comments). The
// staging controls of a file's head and a hunk's head row, where the keyboard
// goes from one a draw took away, and what the bar says of a refused act, are
// ./stage-controls'.
import type { ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffFileEntry, DiffSource, SubmoduleInside } from "../shared/protocol-diff";
import type { CommentPlace } from "../shared/protocol-github";
import type { WorkItem } from "../shared/protocol-work-item";
import { seenText } from "../shared/unseen-text";
import { drawHunks, type HunksDrawing, type KeyboardOfDrawing, markedRow } from "./diff-editor";
import { stillOwed } from "./drawn-keyboard";
import { tabDraws } from "./draws";
import { askFinding, dropFinding, editorButton, findingAsked, showFinding, takeFindingAnswer, takeFindingRefusal } from "./finding-view";
import { openFile } from "./files-view";
import { commentControls, drawCommented, dropComments } from "./line-comments";
import { keepPlace, standAt } from "./changes-place";
import { asksAgain, byId, held, type HoldAtAsk, holdAtAsk, openFileButton, part, request, send, withCode } from "./shared";
import { placeInFront, putInFront, showView } from "./screens";
import { commitBar } from "./commit-bar";
import { giveFileKeyboard, giveListKeyboard, type IndexControls, indexControls, indexSays, keyboardPlace, letMarksGo } from "./stage-controls";
import { CHANGES_READING, changesKey, commentPlaceSays, FILE_READING, fileHead, fileNotDrawnSays, filesSays, type FindingOpening, insideSays, type MarkedLines, REFRESH, sourceChoices, sourceKey, sourceSays } from "./view/diff";
import { withSigns } from "./unseen-signs";
import { lineOpenedAt } from "./view/files";

/** How far beyond the screen a file's place counts as on screen, so a file's lines are asked for a moment before they show. */
const NEAR_SCREEN = "400px 0px";

/** The most rows a file not drawn yet keeps room for: a file past the daemon's bound is drawn as one sentence, and one whose lines pass this many still fills the screen. */
const ROWS_KEPT = 2000;

/** What a file's place shows: what the daemon answered of its lines, with whether the file was deleted, which decides the controls under the answer, or the daemon's refusal. */
type Shows = { body: DiffFileBody; deleted: boolean } | { refused: string };

/** One file's place in the list: its element, the parts of its head that a new list says again, its body, the request of its lines that waits, what held the work item as they were last asked for, what it shows, the drawing of its lines, null for a body that draws none, and the control of the last drawing that is owed the keyboard, where that drawing was let go off the screen. */
interface FilePlace {
  entry: DiffFileEntry;
  element: HTMLElement;
  head: { element: HTMLElement; status: HTMLElement; counts: HTMLElement; control: HTMLElement | null; open: HTMLElement | null };
  body: HTMLElement;
  asked: number | null;
  hold: HoldAtAsk;
  shows: Shows | null;
  drawing: HunksDrawing | null;
  keyboard: KeyboardOfDrawing | null;
}

/** The tab's bar over a source: its element, its last part, which is the commit bar, and the two sentences above that part, each null where the bar does not say it: what the source is read between, and the last refused staging act. */
interface TabBar {
  element: HTMLElement;
  commit: HTMLElement;
  says: HTMLElement | null;
  refused: HTMLElement | null;
}

/** The list that stands in the page: the count and the sums, what the tab says of a comment's place, the files' element, and what watches which of them are near the screen. */
interface List {
  sum: HTMLElement;
  comment: HTMLElement | null;
  element: HTMLElement;
  observer: IntersectionObserver;
}

/**
 * What the tab shows of one source from its opening on: the work item, the
 * source, the commit the chooser offers, what the last read of the list was
 * asked at, which is the key (./view/diff, `changesKey`) and what held the
 * work item, its request, whether it was answered and whether that answer
 * stands in the page. Then the last answer or the refusal in its place, the
 * path to scroll to once a list is drawn, the place of a comment on the pull
 * request's diff the source was opened at, with whether that file was drawn
 * since, and what stands in the page: the bar, the list and each file's place.
 */
interface Asked {
  workItemId: number;
  source: DiffSource;
  commit: string | null;
  key: string;
  hold: HoldAtAsk;
  listRequest: number;
  answered: boolean;
  drawn: boolean;
  answer: Extract<ServerMessage, { type: "diffFiles" }> | null;
  refusal: string | null;
  scrollTo: string | null;
  comment: { place: CommentPlace; scrolled: boolean } | null;
  bar: TabBar | null;
  list: List | null;
  files: Map<string, FilePlace>;
}

let asked: Asked | undefined;

export const changes = byId("changes");

// The requests the tab let go while they waited: a list read again, a file's place that left the screen, and every request of a tab let go. Their answers and their refusals are let go, and said nowhere.
const letGoAsks = new Set<number>();

/** Opens a source: lets what stands go and asks the daemon for its list, which the tab draws from nothing, scrolled to `scrollTo` where it is given. */
function openSource(workItem: WorkItem, source: DiffSource, commit: string | null, scrollTo: string | null, comment: CommentPlace | null = null): void {
  dropList();
  asked = { workItemId: workItem.id, source, commit, ...askList(workItem, source), answer: null, refusal: null, scrollTo, comment: comment === null ? null : { place: comment, scrolled: false }, bar: null, list: null, files: new Map() };
}

/** Asks the daemon for the list of the source in front again. What stands stays until the answer is drawn, and so does where a press asked the tab to stand, where no list was drawn since. */
function askAgain(workItem: WorkItem, now: Asked): void {
  if (!now.answered) letGoAsks.add(now.listRequest);
  Object.assign(now, askList(workItem, now.source));
}

/** Sends a read of a source's list, and gives what the tab notes of it. */
function askList(workItem: WorkItem, source: DiffSource): Pick<Asked, "key" | "hold" | "listRequest" | "answered" | "drawn"> {
  const listRequest = request();
  send({ type: "readDiffFiles", requestId: listRequest, workItemId: workItem.id, source });
  return { key: changesKey(workItem, held.sessions), hold: holdAtAsk(workItem.id), listRequest, answered: false, drawn: false };
}

/** Lets what stands of the source go, with each request that waits. */
function dropList(): void {
  if (asked === undefined) return;
  if (!asked.answered) letGoAsks.add(asked.listRequest);
  for (const place of asked.files.values()) dropPlace(asked, place);
  asked.list?.observer.disconnect();
}

/** Takes a file out of the list, and lets its drawing and its waiting request go. */
function dropPlace(now: Asked, place: FilePlace): void {
  now.list?.observer.unobserve(place.element);
  place.element.remove();
  place.drawing?.destroy();
  if (place.asked !== null) letGoAsks.add(place.asked);
  now.files.delete(place.entry.path);
}

/**
 * Draws the Changes tab of the view's work item in its place: a finding's
 * file where one was opened, and otherwise the bar with the source's chooser,
 * its "Refresh" and its sentence, and the source's files. It opens the
 * branch where the tab shows nothing of this work item yet, and reads the
 * list again where the work item's key moved, or where the list was refused
 * and what holds the work item has changed since the ask (./shared,
 * `asksAgain`), and a file's lines again where theirs were. Where no
 * answer came since the last draw, it draws the bar alone, in place: what the
 * bar says of the last refused act, and the commit bar, whose place of the
 * way back follows the work item's inspection and chain, which move with no
 * read of the list, as when a press starts the chain.
 */
export function showChanges(workItem: WorkItem): void {
  const finding = findingAsked();
  if (finding !== undefined && finding.workItemId === workItem.id) {
    showFinding(changes, workItem, chooserBar(workItem.id, "finding", [{ value: "finding", label: `Finding ${String(finding.opening.finding)} of round ${String(finding.opening.round)}` }]), (opening) => openFile(workItem.id, opening.path, opening.lines, { commit: opening.commit }));
    return;
  }
  if (asked?.workItemId !== workItem.id) openSource(workItem, { kind: "branch" }, null, null);
  else if (asked.key !== changesKey(workItem, held.sessions) || asksAgain(workItem.id, asked.hold, asked.answered && asked.refusal !== null)) askAgain(workItem, asked);
  else for (const place of asked.files.values()) if (asksAgain(workItem.id, place.hold, place.shows !== null && "refused" in place.shows)) askLines(workItem.id, asked, place);
  const now = asked!;
  if (now.bar === null) {
    now.bar = tabBar(workItem, now);
    changes.replaceChildren(now.bar.element, part("changes-reading", CHANGES_READING));
  }
  const bar = now.bar;
  const listed = now.answered && !now.drawn;
  const keyboard = listed ? keyboardPlace() : null;
  keepPlace(changes, () => {
    sayIn(bar, "refused", indexSays(workItem.id));
    commitBar(workItem, () => readAgain(workItem.id));
    if (!listed) return;
    now.drawn = true;
    sayIn(bar, "says", now.answer === null ? null : withSigns(withCode("changes-says", sourceSays(now.answer, workItem, Date.now()), "p")));
    if (now.answer === null) drawRefusal(now, bar);
    else drawList(workItem.id, now, bar, now.answer);
  });
  // The page says that a list is on its way as an attribute alone, since what stands is what the person reads meanwhile.
  changes.toggleAttribute("data-reading", !now.answered);
  if (!listed || now.answer === null) return;
  if (keyboard !== null && !keyboard.control.isConnected) giveListKeyboard(keyboard, workItem.id, (path) => (path === null ? undefined : now.files.get(path)?.element));
  const pressed = now.scrollTo === null ? undefined : now.files.get(now.scrollTo);
  if (pressed !== undefined) standAt(changes, pressed.element);
  now.scrollTo = null;
}

/** The start of the tab's bar: the chooser of the source, on `value`, with `more` choices after the sources, and "Refresh". */
function chooserBar(workItemId: number, value: string, more: { value: string; label: string }[]): HTMLElement {
  const element = document.createElement("div");
  element.className = "changes-bar";
  const chooser = document.createElement("select");
  chooser.setAttribute("aria-label", "What the Changes tab shows");
  const choices = sourceChoices(asked?.workItemId === workItemId ? asked.commit : null);
  chooser.append(...[...choices, ...more].map(({ value: each, label }) => new Option(label, each, each === value, each === value)));
  chooser.addEventListener("change", () => {
    const chosen = choices.find((choice) => choice.value === chooser.value);
    const workItem = held.workItems.find((item) => item.id === workItemId);
    if (chosen === undefined || workItem === undefined) return;
    dropFinding();
    openSource(workItem, chosen.source, asked?.commit ?? null, null);
    showView();
  });
  const refresh = document.createElement("button");
  refresh.type = "button";
  refresh.className = "quiet";
  refresh.textContent = REFRESH;
  refresh.title = "Read the changes again from git";
  refresh.addEventListener("click", () => {
    const finding = findingAsked();
    if (finding === undefined) return readAgain(workItemId);
    askFinding(finding.workItemId, finding.opening);
    showView();
  });
  element.append(chooser, refresh);
  return element;
}

/** The bar over a source's files, which stays one element while the source is in front, so what holds the keyboard in it keeps it: the chooser and "Refresh", the line comments' controls, and the commit bar (./commit-bar). A finding's file takes no comments and no act (`frame/design.md` of #65, *Scope* item 18), so its bar is `chooserBar` alone. */
function tabBar(workItem: WorkItem, now: Asked): TabBar {
  const element = chooserBar(workItem.id, sourceKey(now.source), []);
  const commit = commitBar(workItem, () => readAgain(workItem.id));
  element.append(commentControls(workItem), commit);
  return { element, commit, says: null, refused: null };
}

/** Has the bar say `said` in the place of one of its two sentences, or nothing there where it is null, and leaves a sentence that says the same as it stands. */
function sayIn(bar: TabBar, which: "says" | "refused", said: HTMLElement | null): void {
  if (bar[which]?.outerHTML === said?.outerHTML) return;
  bar[which]?.remove();
  bar[which] = said;
  if (said !== null) bar.element.insertBefore(said, which === "says" ? (bar.refused ?? bar.commit) : bar.commit);
}

/** Reads the tab's source again where it is in front on the work item: at "Refresh", and after a staging control's act or a commit was answered. */
function readAgain(workItemId: number): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (placeInFront !== "changes" || workItem === undefined || asked?.workItemId !== workItemId) return;
  askAgain(workItem, asked);
  showView();
}

/** The lines of a file the tab marks and scrolls to: those of the comment's place the list was opened at, on the file the comment names, where they still stand where the comment was written (./view/diff, `commentPlaceSays`), and none otherwise. */
function commentLines(path: string): MarkedLines | null {
  const comment = asked?.comment ?? null;
  const answer = asked?.answer ?? null;
  return comment === null || answer === null || comment.place.path !== path ? null : commentPlaceSays(comment.place, answer).lines;
}

/** Says the daemon's refusal of the list in the place of the files, which go. */
function drawRefusal(now: Asked, bar: TabBar): void {
  dropList();
  now.list = null;
  while (bar.element.nextSibling !== null) bar.element.nextSibling.remove();
  changes.append(withSigns(withCode("changes-refused", now.refusal ?? "", "p")));
}

/**
 * Draws the source's files as the daemon answered them: the count and the
 * sums, what the tab says of the place of a comment on the pull request's
 * diff it was opened at, then each file's place under its head, whose lines
 * are asked for once the place comes near the screen. Where a list stands,
 * the files the answer no longer holds go, the new ones are put in at their
 * places, and every other file's element stays in the page, with its head
 * saying what the answer says and its lines asked for again where it shows
 * any or waits for them.
 */
function drawList(workItemId: number, now: Asked, bar: TabBar, answer: Extract<ServerMessage, { type: "diffFiles" }>): void {
  if (now.list === null) {
    while (bar.element.nextSibling !== null) bar.element.nextSibling.remove();
    now.list = { sum: part("changes-sum", ""), comment: null, element: document.createElement("div"), observer: watching(workItemId, now) };
    now.list.element.className = "changes-files";
    changes.append(now.list.sum, now.list.element);
  }
  const { list, files } = now;
  sayText(list.sum, filesSays(answer.files));
  const commentSays = now.comment === null ? "" : commentPlaceSays(now.comment.place, answer).says;
  const comment = commentSays === "" ? null : withSigns(withCode("changes-comment", commentSays, "p"));
  if (list.comment?.outerHTML !== comment?.outerHTML) {
    list.comment?.remove();
    list.comment = comment;
    if (comment !== null) list.sum.after(comment);
  }
  const paths = new Set(answer.files.map((entry) => entry.path));
  for (const place of [...files.values()]) if (!paths.has(place.entry.path)) dropPlace(now, place);
  const controls = indexControls(workItemId, now.source, () => readAgain(workItemId));
  // The element the next file of the answer is held against: a file that stands is passed over in place, since an element that is moved leaves the page and loses the keyboard.
  let at = list.element.firstElementChild;
  for (const entry of answer.files) {
    const stood = files.get(entry.path);
    const place = stood ?? newPlace(workItemId, entry);
    sayHead(workItemId, place, entry, controls);
    if (place.element === at) at = at.nextElementSibling;
    else list.element.insertBefore(place.element, at);
    if (stood === undefined) {
      files.set(entry.path, place);
      list.observer.observe(place.element);
    } else if (place.shows !== null || place.asked !== null) askLines(workItemId, now, place);
  }
}

/** What watches the files' places, and asks for the lines of one that comes near the screen and lets them go as it leaves. */
function watching(workItemId: number, now: Asked): IntersectionObserver {
  return new IntersectionObserver((seen) => {
    for (const each of seen) {
      const place = now.files.get((each.target as HTMLElement).dataset.path ?? "");
      // A file that left the list and came back has a new element, and what was seen of the old one is not its.
      if (place === undefined || place.element !== each.target) continue;
      if (!each.isIntersecting) letGo(place);
      else if (place.shows === null && place.asked === null) askLines(workItemId, now, place);
    }
  }, { root: changes, rootMargin: NEAR_SCREEN });
}

/** A new file's place on the work item, whose head `sayHead` fills. */
function newPlace(workItemId: number, entry: DiffFileEntry): FilePlace {
  const element = document.createElement("section");
  element.className = "diff-file";
  element.dataset.path = entry.path;
  const header = document.createElement("header");
  header.className = "file-head";
  const [status, counts] = [part("status", ""), part("counts", "")];
  header.append(withSigns(part("path", fileHead(entry).path)), status, counts);
  const body = document.createElement("div");
  body.className = "file-body";
  element.append(header, body);
  return { entry, element, head: { element: header, status, counts, control: null, open: null }, body, asked: null, hold: holdAtAsk(workItemId), shows: null, drawing: null, keyboard: null };
}

/** Has an element say `text`, and leaves the words that already do, with a selection in them. */
function sayText(element: HTMLElement, text: string): void {
  if (element.textContent !== text) element.textContent = text;
}

/** Has a file's head say what the list says of it, and hold the controls it offers, each of which stays as it is while it is offered: the staging control, which a submodule whose commit did not move has not, since git stages its commit alone; and "Open file", which neither such a submodule nor a file the source deleted has, since the worktree holds no file there to open. */
function sayHead(workItemId: number, place: FilePlace, entry: DiffFileEntry, controls: IndexControls | null): void {
  const { head, body } = place;
  const says = fileHead(entry);
  place.entry = entry;
  sayText(head.status, says.status);
  sayText(head.counts, says.counts);
  if (controls?.offers(entry) !== true) {
    head.control?.remove();
    head.control = null;
  } else if (head.control === null) {
    head.control = controls.file(entry);
    head.counts.after(head.control);
  }
  if (entry.status === "deleted" || entry.submodule !== undefined) {
    head.open?.remove();
    head.open = null;
  } else if (head.open === null) {
    head.open = openFileButton(`Open ${seenText(entry.path)} in the Files tab`, () => openFromHead(workItemId, entry.path));
    head.element.append(head.open);
  }
  // Until its lines are drawn, the body keeps the room its counts give them, a hunk's head among them, so a file drawn above the screen moves little of what is on it. The height that a drawing let go left stands in place of that room until the counts change.
  const rows = String(entry.added === null || entry.removed === null ? 1 : Math.min(entry.added + entry.removed + 1, ROWS_KEPT));
  if (place.shows === null && body.style.getPropertyValue("--rows") !== rows) body.style.minHeight = "";
  body.style.setProperty("--rows", rows);
}

/** Asks the daemon for a file's lines, in place of the request of them that waits. What the place shows stays until the answer, and a place that shows nothing says that the lines are read. */
function askLines(workItemId: number, now: Asked, place: FilePlace): void {
  if (place.asked !== null) letGoAsks.add(place.asked);
  place.asked = request();
  place.hold = holdAtAsk(workItemId);
  place.element.toggleAttribute("data-reading", true);
  if (place.shows === null) place.body.replaceChildren(part("file-reading", FILE_READING));
  send({ type: "readDiffFile", requestId: place.asked, workItemId, source: now.source, path: place.entry.path });
}

/** Lets what a file shows and its waiting request go as its place leaves the screen, keeping the place's height so the list does not move. */
function letGo(place: FilePlace): void {
  if (place.shows === null && place.asked === null) return;
  place.body.style.minHeight = `${String(place.body.getBoundingClientRect().height)}px`;
  if (place.drawing !== null) place.keyboard = place.drawing.keyboard();
  place.drawing?.destroy();
  place.drawing = null;
  place.shows = null;
  if (place.asked !== null) letGoAsks.add(place.asked);
  place.asked = null;
  place.element.toggleAttribute("data-reading", false);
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
function openFromHead(workItemId: number, path: string): void {
  const place = asked?.files.get(path);
  const hunks = place?.shows != null && "body" in place.shows && place.shows.body.kind === "text" ? place.shows.body.hunks : null;
  const line = hunks === null ? null : lineOpenedAt(hunks, place?.drawing == null ? null : selectionStart(place.drawing));
  openFile(workItemId, path, line === null ? null : { first: line, last: line }, asked?.answer?.sides.to ?? null);
}

/** The place that asked for a file's lines with `requestId`, where its request still waits. */
function placeAsked(requestId: number): FilePlace | undefined {
  for (const place of asked?.files.values() ?? []) if (place.asked === requestId) return place;
  return undefined;
}

/** The line of a file's drawing at the height `top` of the page, for `keepPlace` (./changes-place): the height of its top now, and what gives that height in the drawing the place then holds. */
function lineOf(place: FilePlace, top: number): { top: number; now(): number | null } | null {
  const row = place.drawing?.rowAt(top) ?? null;
  return row === null ? null : { top: row.top, now: () => place.drawing?.topOf(row) ?? null };
}

/**
 * Has a file's place show what the daemon answered of its lines, which
 * `draw` draws in the emptied place, giving the drawing of lines it made, or
 * null where it drew none. Where the place shows the same already, its
 * drawing stays, with the keyboard, the selection and the comments in it.
 * Where the file is drawn again, the line at the top of the view stays there
 * (./changes-place), and the control that takes the place of the one that
 * held the keyboard, or was owed it, takes it: the same line's, or the
 * staging control now at the place of a hunk's, the file's own where the
 * drawing holds no hunk, or a file's beside it where it has none
 * (./stage-controls, `giveFileKeyboard`).
 */
function showIn(place: FilePlace, shows: Shows, draw: () => HunksDrawing | null): void {
  letMarksGo(place.element, place.asked ?? 0);
  place.asked = null;
  place.element.toggleAttribute("data-reading", false);
  if (place.shows !== null && JSON.stringify(place.shows) === JSON.stringify(shows)) return;
  const keyboard = place.drawing === null ? place.keyboard : place.drawing.keyboard();
  place.keyboard = null;
  keepPlace(changes, () => {
    place.drawing?.destroy();
    place.shows = shows;
    place.body.style.minHeight = "0";
    place.body.replaceChildren();
    place.drawing = draw();
    // The place is given back by the heights the page holds then, so the new drawing is measured first.
    place.drawing?.measure();
  }, { file: place.element, lineAt: (top) => lineOf(place, top) });
  if (keyboard === null || place.drawing?.takeKeyboard(keyboard) === true) return;
  if (keyboard.hunk !== null && stillOwed(keyboard.owed) && asked !== undefined) giveFileKeyboard(place.element, asked.workItemId);
}

/** What changed inside a submodule, as its place shows it (./view/diff, `insideSays`). */
function drawInside(inside: SubmoduleInside): HTMLElement {
  const says = insideSays(inside);
  const element = document.createElement("div");
  element.className = "inside";
  if (says.lead !== null) element.append(part("inside-lead", says.lead));
  if (says.files.length > 0) {
    const list = document.createElement("ul");
    list.append(
      ...says.files.map(({ status, path }) => {
        const row = document.createElement("li");
        row.append(part("status", status), withSigns(part("path", path)));
        return row;
      }),
    );
    element.append(list);
  }
  if (says.more !== null) element.append(part("inside-more", says.more));
  element.append(...says.unread.map((sentence) => withSigns(part("inside-unread", sentence))));
  return element;
}

/** Draws what a file holds in its place: its hunks, with what changed inside it under them where it is a submodule, or why it draws none, with "Open in editor" for a file too large where the worktree may hold it. */
function drawBody(workItem: WorkItem, now: Asked, place: FilePlace, body: DiffFileBody): HunksDrawing | null {
  const { path, status } = place.entry;
  if (body.kind === "text") {
    const control = indexControls(workItem.id, now.source, () => readAgain(workItem.id))?.hunk(path);
    const marked = commentLines(path);
    // A file's place stands only in a list the daemon answered, whose source and sides its comments are matched against.
    const lines = (): HunksDrawing => (now.answer === null ? drawHunks(place.body, body.hunks, { control, marked }) : drawCommented(place.body, workItem, path, body.hunks, now.source, now.answer.sides.to, control, marked));
    if (body.submodule === undefined) return lines();
    const drawn = body.hunks.length === 0 ? null : lines();
    place.body.append(drawInside(body.submodule));
    return drawn;
  }
  place.body.append(part("file-not-drawn", fileNotDrawnSays(body)));
  if (body.kind === "too-large" && status !== "deleted") place.body.append(editorButton(`${workItem.worktree}/${path}`, place.body));
  return null;
}

/** Scrolls to the lines of the comment's place the source was opened at, once, when its file is first drawn, so the person's scroll stays through a later drawing of the file. */
function scrollToComment(now: Asked, place: FilePlace, body: DiffFileBody): void {
  if (now.comment === null || now.comment.scrolled || now.comment.place.path !== place.entry.path) return;
  now.comment.scrolled = true;
  const marked = commentLines(place.entry.path);
  const row = marked === null || body.kind !== "text" ? null : markedRow(body.hunks, marked);
  if (row !== null) place.drawing?.scrollToLine(row + 1);
}

/** Has `list` take the answer or the refusal of the tab's list, or `file` that of a file's lines, once no press is held and no menu of the tab stands open (./draws), where the tab still waits for it then. It answers at once whether the request was the tab's. */
function takeHeld(requestId: number, list: (now: Asked) => void, file: (now: Asked, place: FilePlace) => void): boolean {
  if (letGoAsks.delete(requestId)) return true;
  if (asked?.listRequest !== requestId && placeAsked(requestId) === undefined) return false;
  tabDraws.draw(() => {
    // The tab let the request go meanwhile: another source, a file that left the list or the screen, a read asked again, or the tab itself.
    if (letGoAsks.delete(requestId) || asked === undefined) return;
    const place = placeAsked(requestId);
    if (asked.listRequest === requestId) list(asked);
    else if (place !== undefined) file(asked, place);
  });
  return true;
}

/** Takes the daemon's `diffFiles`, and answers whether it answered the tab's list. The list is drawn where the tab is in front. */
export function takeDiffFiles(message: Extract<ServerMessage, { type: "diffFiles" }>): boolean {
  if (takeFindingAnswer(message)) return true;
  return takeHeld(message.requestId, (now) => {
    Object.assign(now, { answered: true, answer: message, refusal: null });
    redraw();
  }, () => undefined);
}

/** Takes the daemon's `diffFile`, and answers whether it answered a file's place. Its lines are drawn where the place still waits for them. */
export function takeDiffFile(message: Extract<ServerMessage, { type: "diffFile" }>): boolean {
  if (takeFindingAnswer(message)) return true;
  return takeHeld(message.requestId, () => undefined, (now, place) => {
    const workItem = held.workItems.find((item) => item.id === now.workItemId);
    if (workItem === undefined) return;
    showIn(place, { body: message.body, deleted: place.entry.status === "deleted" }, () => drawBody(workItem, now, place, message.body));
    scrollToComment(now, place, message.body);
  });
}

/** Takes the daemon's `fileAt`, and answers whether it answered the finding's file. */
export function takeFileAt(message: Extract<ServerMessage, { type: "fileAt" }>): boolean {
  return takeFindingAnswer(message);
}

/** Takes the daemon's refusal of one of the tab's requests, which the tab then says in its place, and answers whether the request was the tab's. */
export function takeChangesRefusal(requestId: number, said: string): boolean {
  if (takeFindingRefusal(requestId, said)) return true;
  return takeHeld(requestId, (now) => {
    Object.assign(now, { answered: true, answer: null, refusal: said });
    redraw();
  }, (_now, place) => {
    showIn(place, { refused: said }, () => {
      place.body.append(withSigns(withCode("file-refused", said, "p")));
      return null;
    });
    // What holds the work item can have changed while the ask was on its way or its refusal waited for a press, and no later list need come.
    redraw();
  });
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
  openSource(workItem, source, source.kind === "commit" ? source.commit : asked?.workItemId === workItemId ? asked.commit : null, path);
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
  openSource(workItem, { kind: "branch" }, asked?.workItemId === workItemId ? asked.commit : null, place.path, place);
  putInFront("changes");
  showView();
}

/** Opens the Changes tab on a finding's file, as a press of a finding's place on the inspection sheet does. */
export function openFinding(workItemId: number, opening: FindingOpening): void {
  if (held.viewing !== workItemId) return;
  askFinding(workItemId, opening);
  putInFront("changes");
  showView();
}

/** Lets the tab's answers go and empties its place, as when a pane comes in front or the view is left. */
export function dropChanges(): void {
  dropList();
  dropComments();
  dropFinding();
  asked = undefined;
  changes.replaceChildren();
  changes.toggleAttribute("data-reading", false);
}
