// The finding's file, drawn in the Changes tab's place where a press of a
// finding's place on the inspection sheet opened it: the file as the
// finding's round read it, at the commit its `target:` names, scrolled to the
// finding's line with the line or the span marked, and under it the diff of
// the commit that fixed it for that file, each in a half of its own that
// scrolls on its own. A round that names no commit is read at the records'
// head and says so. Where the fix did not change the file, a sentence says so
// and lists the files it changed, and a finding not fixed says so in the
// fix's place. What it says is ./view/diff, and the lines are drawn by
// ./diff-editor.
import type { ServerMessage } from "../shared/protocol";
import type { DiffFileBody, DiffFileEntry } from "../shared/protocol-diff";
import type { WorkItem } from "../shared/protocol-work-item";
import { seenText } from "../shared/unseen-text";
import { type Drawing, drawHunks, drawText } from "./diff-editor";
import { tabDraws } from "./draws";
import { asksAgain, held, type HoldAtAsk, holdAtAsk, openFileButton, part, request, send, withCode } from "./shared";
import { showView } from "./screens";
import { withSigns } from "./unseen-signs";
import { fileNotDrawnSays, findingFileNotDrawnSays, findingFileSays, type FindingOpening, fixElsewhereSays, fixHeadSays, fixSays, OPEN_IN_EDITOR } from "./view/diff";

/** A file as a commit holds it, as the daemon's `fileAt` gives it. */
type FileAt = { text: string | null; binary: boolean; tooLarge: boolean };

/** What the finding's file asked the daemon, each with its request while it waits, and the answers: the file at the round's commit, and the fix's files and its diff of the finding's file, each with its refusal; and what held the work item as they were last asked. */
interface FindingAsk {
  workItemId: number;
  opening: FindingOpening;
  hold: HoldAtAsk;
  fileRequest: number | null;
  file: FileAt | { refusal: string } | null;
  fixFilesRequest: number | null;
  fixFileRequest: number | null;
  fixFiles: DiffFileEntry[] | { refusal: string } | null;
  fixBody: DiffFileBody | { refusal: string } | null;
}

let asked: FindingAsk | undefined;
// The requests of a finding's file let go while they waited, whose answers and refusals are let go and said nowhere.
const letGoAsks = new Set<number>();
// The drawings of the file and of the fix, which go with the place's drawing.
let drawings: Drawing[] = [];
// What the place last drew, so a list that changes nothing of it draws nothing again.
let drawn: string | undefined;

/** The finding's file the tab holds, or none. */
export function findingAsked(): Pick<FindingAsk, "workItemId" | "opening"> | undefined {
  return asked;
}

/** Asks the daemon for the finding's file at its round's commit, and for the fix's files and its diff of that file where a commit fixed the finding. */
export function askFinding(workItemId: number, opening: FindingOpening): void {
  dropFinding();
  asked = { workItemId, opening, hold: holdAtAsk(workItemId), fileRequest: null, file: null, fixFilesRequest: null, fixFileRequest: null, fixFiles: null, fixBody: null };
  askUnread(asked);
}

/** Whether an answer gives what was asked: it came, and is no refusal. */
const isRead = (answer: object | null): boolean => answer !== null && !("refusal" in answer);

/** Asks for each part of the finding's file no answer gives yet, in place of its request that waits. What a part's half says stays until the answer. */
function askUnread(now: FindingAsk): void {
  letGoWaiting(now);
  const { workItemId, opening } = now;
  now.hold = holdAtAsk(workItemId);
  if (!isRead(now.file)) send({ type: "readFileAt", requestId: (now.fileRequest = request()), workItemId, commit: opening.commit, path: opening.path });
  if (opening.close !== "fixed" || opening.fixedIn === null) return;
  const source = { kind: "commit", commit: opening.fixedIn } as const;
  if (!isRead(now.fixFiles)) send({ type: "readDiffFiles", requestId: (now.fixFilesRequest = request()), workItemId, source });
  if (!isRead(now.fixBody)) send({ type: "readDiffFile", requestId: (now.fixFileRequest = request()), workItemId, source, path: opening.path });
}

/** Lets the finding's requests that wait go. */
function letGoWaiting(now: FindingAsk): void {
  for (const requestId of [now.fileRequest, now.fixFilesRequest, now.fixFileRequest]) if (requestId !== null) letGoAsks.add(requestId);
  Object.assign(now, { fileRequest: null, fixFilesRequest: null, fixFileRequest: null });
}

/** Lets the finding's file and its answers go. */
export function dropFinding(): void {
  if (asked !== undefined) letGoWaiting(asked);
  for (const drawing of drawings) drawing.destroy();
  drawings = [];
  asked = undefined;
  drawn = undefined;
}

/** "Open in editor" for a file of the worktree, whose press opens it in the editor the person chose in Settings at `line` where one is given, read at the press where it is a function, and says under it why where it could not. */
export function editorButton(path: string, under: HTMLElement, line?: number | (() => number | undefined)): HTMLElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = OPEN_IN_EDITOR;
  button.title = "Open the worktree's file in the editor chosen in Settings";
  button.addEventListener("click", () => {
    void window.owlery.openInEditor(path, typeof line === "function" ? line() : line, undefined).then((failure) => {
      under.querySelector(".editor-failed")?.remove();
      if (failure !== null) under.append(withSigns(part("editor-failed", failure)));
    });
  });
  return button;
}

/** Draws the finding's file in `place` under `bar`: the file's half, with "Open file" at the end of its sentence, whose press calls `open` with the finding's opening, then the fix's. It draws nothing again where nothing it draws changed. Where a part was refused and what holds the work item has changed since (./shared, `asksAgain`), it asks for it again. */
export function showFinding(place: HTMLElement, workItem: WorkItem, bar: HTMLElement, open: (opening: FindingOpening) => void): void {
  if (asked === undefined) return;
  const refused = [asked.file, asked.fixFiles, asked.fixBody].map((answer) => (answer !== null && "refusal" in answer ? answer.refusal : null));
  if (asksAgain(workItem.id, asked.hold, refused.some((said) => said !== null))) askUnread(asked);
  const key = JSON.stringify([asked.workItemId, asked.opening, asked.file !== null, asked.fixFiles !== null, asked.fixBody !== null, refused]);
  if (key === drawn) return;
  drawn = key;
  for (const drawing of drawings) drawing.destroy();
  drawings = [];
  const { opening } = asked;
  const file = document.createElement("section");
  file.className = "finding-file";
  const head = document.createElement("div");
  head.className = "finding-head";
  head.append(withSigns(withCode("finding-says", findingFileSays(opening), "p")), openFileButton(`Open ${seenText(opening.path)} in the Files tab, at the finding's lines`, () => open(opening)));
  file.append(head);
  const text = document.createElement("div");
  text.className = "finding-text";
  file.append(text);
  const fix = document.createElement("section");
  fix.className = "finding-fix";
  const split = document.createElement("div");
  split.className = "finding-split";
  split.append(file, fix);
  place.replaceChildren(bar, split);
  drawFile(workItem, text, asked.file);
  drawFix(fix, asked);
}

/** Draws the file's text in its half, scrolled to the finding's line, or why it draws none. */
function drawFile(workItem: WorkItem, under: HTMLElement, file: FindingAsk["file"]): void {
  if (asked === undefined) return;
  const { opening } = asked;
  if (file === null) under.append(part("finding-reading", "Reading the file."));
  else if ("refusal" in file) under.append(withSigns(withCode("finding-refused", file.refusal, "p")));
  else {
    const says = findingFileNotDrawnSays(opening, file);
    if (says !== null || file.text === null) {
      under.append(withSigns(withCode("finding-not-drawn", says ?? "", "p")));
      if (file.tooLarge) under.append(editorButton(`${workItem.worktree}/${opening.path}`, under, opening.lines?.first));
      return;
    }
    const drawing = drawText(under, file.text, opening.lines);
    drawings.push(drawing);
    drawing.scrollToLine(opening.lines?.first ?? 1);
  }
}

/** Draws the fix's half: its diff of the finding's file, the files it changed where it did not change that one, or why no fix stands there. */
function drawFix(under: HTMLElement, ask: FindingAsk): void {
  const { opening } = ask;
  const not = fixSays(opening);
  if (not !== null || opening.fixedIn === null) {
    under.append(withCode("fix-says", not ?? "", "p"));
    return;
  }
  const fixedIn = opening.fixedIn;
  const refused = [ask.fixFiles, ask.fixBody].find((answer): answer is { refusal: string } => answer !== null && "refusal" in answer);
  if (refused !== undefined) {
    under.append(withSigns(withCode("fix-refused", refused.refusal, "p")));
    return;
  }
  if (ask.fixFiles === null || ask.fixBody === null || "refusal" in ask.fixBody || "refusal" in ask.fixFiles) {
    under.append(part("finding-reading", "Reading the fix."));
    return;
  }
  if (!ask.fixFiles.some((entry) => entry.path === opening.path)) {
    under.append(withSigns(withCode("fix-says", fixElsewhereSays(opening, fixedIn, ask.fixFiles), "p")));
    return;
  }
  under.append(withCode("fix-says", fixHeadSays(fixedIn), "p"));
  const body = ask.fixBody;
  const lines = document.createElement("div");
  lines.className = "finding-diff";
  under.append(lines);
  if (body.kind === "text") drawings.push(drawHunks(lines, body.hunks));
  else lines.append(part("file-not-drawn", fileNotDrawnSays(body)));
}

/** Has `take` take the answer or the refusal of one of the finding's requests once no press is held and no menu of the tab stands open (./draws), where the finding's file still waits for it then, and draws the place again where it is in front. It answers at once whether the request was the finding's. */
function takeHeld(requestId: number, take: (ask: FindingAsk) => void): boolean {
  if (letGoAsks.delete(requestId)) return true;
  const waitsFor = (ask: FindingAsk | undefined): ask is FindingAsk => ask !== undefined && [ask.fileRequest, ask.fixFilesRequest, ask.fixFileRequest].includes(requestId);
  if (!waitsFor(asked)) return false;
  tabDraws.draw(() => {
    // The finding's file was let go meanwhile, as where the click opened the file in the Files tab.
    if (letGoAsks.delete(requestId) || !waitsFor(asked)) return;
    take(asked);
    for (const which of ["fileRequest", "fixFilesRequest", "fixFileRequest"] as const) if (asked[which] === requestId) asked[which] = null;
    if (held.viewing === asked.workItemId) showView();
  });
  return true;
}

/** Takes an answer of the daemon the finding's file asked for, and answers whether the request was the finding's (`takeHeld`). */
export function takeFindingAnswer(message: Extract<ServerMessage, { type: "diffFiles" | "diffFile" | "fileAt" }>): boolean {
  return takeHeld(message.requestId, (ask) => {
    if (message.type === "fileAt") ask.file = { text: message.text, binary: message.binary, tooLarge: message.tooLarge };
    else if (message.type === "diffFiles") ask.fixFiles = message.files;
    else ask.fixBody = message.body;
  });
}

/** Takes the daemon's refusal of one of the finding's requests, which its half then says, and answers whether the request was the finding's (`takeHeld`). */
export function takeFindingRefusal(requestId: number, said: string): boolean {
  return takeHeld(requestId, (ask) => {
    if (requestId === ask.fileRequest) ask.file = { refusal: said };
    else if (requestId === ask.fixFilesRequest) ask.fixFiles = { refusal: said };
    else ask.fixBody = { refusal: said };
  });
}
