// The Changes tab of a work item's view, in the stage's place behind a tab of
// its own, as the inspection sheet stands: whether it is in front, the
// source its bar's chooser shows, the list of the source's files it asks the
// daemon for when it comes in front, and each file's lines, asked for when
// the file's place comes on screen and let go when it leaves. It reads its
// source again where the work item's head or changes move or a pane of it
// changes its state, as at a turn's end, and at the bar's "Refresh", and lets
// everything go when the tab leaves the front. In place of a source it shows
// a finding's file where a place of the inspection sheet opened one
// (./finding-view). What it says is ./view/diff, and a file's lines are drawn
// by ./diff-editor. The staging controls of a file's head and a hunk's head
// row, and what the bar says of a refused act, are ./stage-controls'.
import type { ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffFileEntry, DiffSource } from "../shared/protocol-diff";
import type { WorkItem } from "../shared/protocol-work-item";
import { type Drawing, drawHunks } from "./diff-editor";
import { askFinding, dropFinding, editorButton, findingAsked, showFinding, takeFindingAnswer, takeFindingRefusal } from "./finding-view";
import { byId, held, part, request, send, withCode } from "./shared";
import { showView } from "./screens";
import { commitBar } from "./commit-bar";
import { indexControls, indexSays } from "./stage-controls";
import { CHANGES_READING, changesKey, FILE_READING, fileHead, fileNotDrawnSays, filesSays, type FindingOpening, REFRESH, sourceChoices, sourceKey, sourceSays } from "./view/diff";

/** How far beyond the screen a file's place counts as on screen, so a file's lines are asked for a moment before they show. */
const NEAR_SCREEN = "400px 0px";

/** The most rows a file not drawn yet keeps room for: a file past the daemon's bound is drawn as one sentence, and one whose lines pass this many still fills the screen. */
const ROWS_KEPT = 2000;

// Whether the Changes tab is in front in the view on screen, in place of the panes. It is decided where the view is entered and by a press of a tab, and by no later list.
export let changesFront = false;

/** One file's place in the list: its element, its body, the request of its lines that waits, and the drawing of its lines while it is on screen. */
interface FilePlace {
  entry: DiffFileEntry;
  element: HTMLElement;
  body: HTMLElement;
  asked: number | null;
  drawing: Drawing | null;
}

/** What the tab asked the daemon while it is in front: the work item, the source, the commit the chooser offers, the key it was read at (./view/diff, `changesKey`), the list's request and its answer or refusal, the path to scroll to once the list is drawn, the scroll to keep once a list read again is drawn, the staging control to give the keyboard to once the list and the file's lines are drawn, and each file's place. */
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
      /** The staging control that held the keyboard when the list was asked again: its file's path, its place among the file's controls (0 the file's, then each hunk's), and the paths of the files after and before it. */
      focus: { path: string; place: number; next: string | null; previous: string | null } | null;
      files: Map<string, FilePlace>;
      observer: IntersectionObserver | null;
    }
  | undefined;

export const changes = byId("changes");

/** Puts the Changes tab in front in the view on screen, in place of the panes, or takes it away. */
export function setChangesFront(inFront: boolean): void {
  changesFront = inFront;
}

// The requests the tab let go while they waited: a list read again, a file's place that left the screen, and every request of a tab let go. Their answers and their refusals are let go, and said nowhere.
const letGoAsks = new Set<number>();

/**
 * Asks the daemon for a source's list, as the tab's first ask or a read
 * again, and lets each file's place go. A read again of the same source
 * keeps `keep`, the tab's scroll when it was asked, for the list it draws,
 * and the place of the staging control that holds the keyboard, which a
 * control pressed by the keyboard keeps while its act is on its way. Where
 * the keyboard was lost to a drawing of the tab while the list was read, a
 * read again keeps the place the last one kept.
 */
function askList(workItem: WorkItem, source: DiffSource, commit: string | null, scrollTo: string | null, keep: number | null = null): void {
  let focus: NonNullable<typeof asked>["focus"] = null;
  if (keep !== null) {
    const holding = document.activeElement;
    const file = holding instanceof HTMLElement && holding.dataset.indexAct !== undefined ? holding.closest<HTMLElement>("#changes .diff-file") : null;
    if (file !== null && holding !== null) {
      const sibling = (element: Element | null): string | null => (element instanceof HTMLElement ? (element.dataset.path ?? null) : null);
      focus = { path: file.dataset.path ?? "", place: [...file.querySelectorAll("button[data-index-act]")].indexOf(holding), next: sibling(file.nextElementSibling), previous: sibling(file.previousElementSibling) };
    } else if ((holding === null || holding === document.body) && asked?.workItemId === workItem.id) focus = asked.focus;
  }
  dropFiles();
  if (asked !== undefined && asked.answer === null && asked.refusal === null) letGoAsks.add(asked.listRequest);
  asked = { workItemId: workItem.id, source, commit, key: changesKey(workItem, held.sessions), listRequest: request(), answer: null, refusal: null, scrollTo, keep, focus, files: new Map(), observer: null };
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
    showFinding(changes, workItem, bar(workItem, "finding", [{ value: "finding", label: `Finding ${String(finding.opening.finding)} of round ${String(finding.opening.round)}` }]));
    return;
  }
  if (asked?.workItemId !== workItem.id) askList(workItem, { kind: "branch" }, null, null);
  else if (asked.key !== changesKey(workItem, held.sessions)) askList(workItem, asked.source, asked.commit, null, changes.scrollTop);
  const now = asked!;
  const key = JSON.stringify([workItem.id, sourceKey(now.source), now.commit, now.listRequest, now.answer === null, now.refusal]);
  if (key === drawn) return;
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
  if (!changesFront || workItem === undefined || asked?.workItemId !== workItemId) return;
  askList(workItem, asked.source, asked.commit, null, changes.scrollTop);
  showView();
}

/** Draws the source's files: the count and the sums, then each file's place under its head, whose lines are asked for once the place comes near the screen. */
function drawList(workItem: WorkItem, answer: Extract<ServerMessage, { type: "diffFiles" }>): void {
  if (asked === undefined) return;
  const current = asked;
  changes.append(part("changes-sum", filesSays(answer.files)));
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
    const body = document.createElement("div");
    body.className = "file-body";
    // Until its lines are drawn, the body keeps the room its counts give them, a hunk's head among them, so a file drawn above the screen moves little of what is on it.
    body.style.setProperty("--rows", String(entry.added === null || entry.removed === null ? 1 : Math.min(entry.added + entry.removed + 1, ROWS_KEPT)));
    element.append(header, body);
    list.append(element);
    current.files.set(entry.path, { entry, element, body, asked: null, drawing: null });
    current.observer.observe(element);
  }
  changes.append(list);
  // The keyboard goes back to the file whose control held it, or to the file after it or before it where that file left the source, or to the commit bar's field where none is left; a hunk's control takes it once the file's lines are drawn.
  const focus = current.focus;
  if (focus === null) return;
  const file = current.files.get(focus.path) ?? current.files.get(focus.next ?? "") ?? current.files.get(focus.previous ?? "");
  const control = file === undefined ? changes.querySelector<HTMLElement>(".commit-bar textarea") : file.element.querySelector<HTMLElement>(".file-head button[data-index-act]");
  control?.focus({ preventScroll: true });
  if (file === undefined || file.entry.path !== focus.path || focus.place === 0) current.focus = null;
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
  if (place.asked !== null) letGoAsks.add(place.asked);
  place.asked = null;
  place.body.replaceChildren();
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
    place.drawing = drawHunks(place.body, body.hunks, controls?.hunk(place.entry.path));
    // The hunk's control at the place of the one that held the keyboard takes it back, or the file's last where the file holds fewer hunks now, as long as the keyboard still stands on the file's own control.
    const hunks = place.body.querySelectorAll<HTMLElement>("button[data-index-act]");
    if (focus !== null && hunks.length > 0 && document.activeElement === place.element.querySelector(".file-head button[data-index-act]")) hunks[Math.min(focus.place, hunks.length) - 1]?.focus({ preventScroll: true });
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
  if (changesFront && held.viewing !== undefined) showView();
}

/** Opens the Changes tab on a source, as a press of a commit or of a changed file does, scrolled to `path` once its list is drawn where one is given. */
export function openChanges(workItemId: number, source: DiffSource, path: string | null): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  if (workItem === undefined || held.viewing !== workItemId) return;
  dropFinding();
  askList(workItem, source, source.kind === "commit" ? source.commit : asked?.workItemId === workItemId ? asked.commit : null, path);
  changesFront = true;
  showView();
}

/** Opens the Changes tab on a finding's file, as a press of a finding's place on the inspection sheet does. */
export function openFinding(workItemId: number, opening: FindingOpening): void {
  if (held.viewing !== workItemId) return;
  askFinding(workItemId, opening);
  changesFront = true;
  drawn = undefined;
  showView();
}

/** Lets the tab's answers go and empties its place, as when a pane comes in front or the view is left. */
export function dropChanges(): void {
  dropFiles();
  if (asked !== undefined && asked.answer === null && asked.refusal === null) letGoAsks.add(asked.listRequest);
  dropFinding();
  asked = undefined;
  drawn = undefined;
  changes.replaceChildren();
}
