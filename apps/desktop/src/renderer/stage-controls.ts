// The staging controls of a work item's Changes tab: a button in a file's
// head and one on a hunk's head row, which stage it from the changes not
// staged or unstage it from the staged changes, their presses, the daemon's
// answers, and the read again of the tab's source after each answer. Each
// control is a button in the tab order, so Tab reaches it and Enter or Space
// presses it. The daemon decides each act in the worktree's turn, so a
// control is never greyed from the window's lists: the daemon's refusal is
// said in the tab's bar until the next act of the work item is pressed or
// answered. A pressed control waits with `aria-disabled` while its act is on
// its way, so it keeps the keyboard, and it can outlive the answer, since the
// tab keeps what stands while it reads its list again. So its mark goes once
// the tab has read the control's file again after the answer (`letMarksGo`),
// and the second press of a double click does not send the act again. A draw
// that takes a file away reads which control held the keyboard right before
// (`keyboardPlace`), and `giveListKeyboard` gives it on right after. A new
// drawing of a file's lines gives it to the hunk's control now at the place
// (./drawn-keyboard), and `giveFileKeyboard` to the file's own where no hunk
// is left.
// The places are #62's: a file's head in ./diff-view and a hunk's head row
// in ./diff-editor. The words are ./view/hand-git.
import type { DiffFileEntry, DiffHunk, DiffSource } from "../shared/protocol-diff";
import type { IndexAct } from "../shared/protocol-hand-git";
import { seenText } from "../shared/unseen-text";
import { takeKeyboard } from "./commit-bar";
import { tabDraws } from "./draws";
import { request, send, withCode } from "./shared";
import { withSigns } from "./unseen-signs";
import { indexActOf, indexControlSays } from "./view/hand-git";

/** The acts sent and not answered yet, by their request's id: the work item, the pressed control, and what reads the tab's source again once the answer comes. */
const pending = new Map<number, { workItemId: number; control: HTMLElement; readAgain: () => void }>();

/** The daemon's last refusal of an act of a work item, which the tab's bar says until an act of the work item is pressed again or answered. */
let refused: { workItemId: number; said: string } | null = null;

/** The controls of one source of a work item's tab. */
export interface IndexControls {
  /** Whether the source offers its act on a file (./view/hand-git, `indexActOf`). */
  offers(entry: DiffFileEntry): boolean;
  /** The control of a file's whole change, for its head. */
  file(entry: DiffFileEntry): HTMLButtonElement;
  /** The maker of the control of each hunk of a file, for the hunk's head row. */
  hunk(path: string): (hunk: DiffHunk) => HTMLButtonElement;
}

/** The controls a source offers on a work item's files and hunks, or null for a source that offers none (./view/hand-git, `indexActOf`). `readAgain` reads the tab's source again, as its "Refresh" does. */
export function indexControls(workItemId: number, source: DiffSource, readAgain: () => void): IndexControls | null {
  const act = indexActOf(source);
  if (act === null) return null;
  const control = (path: string, hunk: DiffHunk | null): HTMLButtonElement => {
    const says = indexControlSays(act, seenText(path), hunk);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiet index-act";
    button.dataset.indexAct = act;
    button.textContent = says.label;
    button.title = says.name;
    button.setAttribute("aria-label", says.name);
    button.addEventListener("click", (event) => {
      // A press on a hunk's head row is the control's alone, and selects nothing of the drawing around it.
      event.stopPropagation();
      if (button.getAttribute("aria-disabled") === "true") return;
      button.setAttribute("aria-disabled", "true");
      pressed(workItemId, button, act, path, hunk, readAgain);
    });
    return button;
  };
  return { offers: (entry) => indexActOf(source, entry) !== null, file: (entry) => control(entry.path, null), hunk: (path) => (hunk) => control(path, hunk) };
}

/** Sends the act of a pressed control, and lets the work item's last refusal go. */
function pressed(workItemId: number, control: HTMLElement, act: IndexAct, path: string, hunk: DiffHunk | null, readAgain: () => void): void {
  if (refused?.workItemId === workItemId) refused = null;
  const requestId = request();
  pending.set(requestId, { workItemId, control, readAgain });
  send({ type: "changeIndex", requestId, workItemId, act, path, hunk });
}

/** Takes the answer to a control's act once no press is held and no menu of the tab stands open (./draws), `said` being the daemon's refusal or null, and answers at once whether the request was a control's. */
function takeAnswer(requestId: number, said: string | null): boolean {
  if (!pending.has(requestId)) return false;
  tabDraws.draw(() => {
    const sent = pending.get(requestId);
    if (sent === undefined) return;
    pending.delete(requestId);
    sent.control.dataset.answered = String(request());
    if (said !== null) refused = { workItemId: sent.workItemId, said };
    else if (refused?.workItemId === sent.workItemId) refused = null;
    sent.readAgain();
  });
  return true;
}

/** Takes the daemon's `indexChanged`, and answers whether it answered a control of the tab: the tab's source is read again. */
export function takeIndexChanged(message: { requestId: number }): boolean {
  return takeAnswer(message.requestId, null);
}

/** Takes the daemon's refusal of a control's act, which the tab's bar then says, and answers whether the request was a control's: the tab's source is read again, so a file that changed since the read shows as it stands. */
export function takeIndexRefusal(requestId: number, said: string): boolean {
  return takeAnswer(requestId, said);
}

/** Lets the marks of a file's controls go whose act was answered, a refusal among the answers, once the answer came to a read of the file asked after that. `read` is that read's request. A control's `data-answered` is an id of the same count, taken at the act's answer, so a read asked before it has a lower one. */
export function letMarksGo(file: HTMLElement, read: number): void {
  for (const control of file.querySelectorAll<HTMLElement>("button[data-index-act][data-answered]")) {
    if (read < Number(control.dataset.answered)) continue;
    control.removeAttribute("aria-disabled");
    delete control.dataset.answered;
  }
}

/** What the tab's bar says of the work item's last refused act, or nothing: the daemon's sentence, which opens with what was not done, with its backticks drawn as code, and git's output as git printed it, its backticks among it. */
export function indexSays(workItemId: number): HTMLElement | null {
  if (refused?.workItemId !== workItemId) return null;
  if (/^Nothing was (?:staged|unstaged): /u.test(refused.said)) return withSigns(withCode("index-refused", refused.said, "p"));
  const said = document.createElement("p");
  said.className = "index-refused";
  said.textContent = refused.said;
  return withSigns(said);
}

/** Where the staging control that holds the keyboard stands: the control, its file's path, and the paths of the files after and before it. */
export interface KeyboardPlace {
  control: HTMLElement;
  path: string;
  next: string | null;
  previous: string | null;
}

/** The place of the staging control that holds the keyboard, as a pressed one keeps it while its act is on its way, or null where none holds it. */
export function keyboardPlace(): KeyboardPlace | null {
  const holding = document.activeElement;
  if (!(holding instanceof HTMLElement) || holding.dataset.indexAct === undefined) return null;
  const file = holding.closest<HTMLElement>("#changes .diff-file");
  if (file === null) return null;
  const pathOf = (element: Element | null): string | null => (element instanceof HTMLElement ? (element.dataset.path ?? null) : null);
  return { control: holding, path: file.dataset.path ?? "", next: pathOf(file.nextElementSibling), previous: pathOf(file.previousElementSibling) };
}

/** Gives the keyboard to the own control of the first of these files that has one, or else to the work item's message field (./commit-bar, `takeKeyboard`). */
function giveFirst(files: readonly (Element | null | undefined)[], workItemId: number): void {
  const control = files.map((file) => file?.querySelector<HTMLElement>(".file-head button[data-index-act]")).find((each) => each != null);
  if (control === undefined || control === null) takeKeyboard(workItemId);
  else control.focus({ preventScroll: true });
}

/** Gives the keyboard, right after a list was drawn that took the kept control away, to the control of the file that stood after its file, or before it, or else to the work item's message field. `fileOf` finds a file's element in the list drawn. */
export function giveListKeyboard(kept: KeyboardPlace, workItemId: number, fileOf: (path: string | null) => HTMLElement | undefined): void {
  giveFirst([fileOf(kept.next), fileOf(kept.previous)], workItemId);
}

/** Gives the keyboard to a file's own control, where its lines were drawn again and hold no hunk to give it to, and where the file has none, as a submodule whose commit no longer moved, to that of the file after or before it. */
export function giveFileKeyboard(file: HTMLElement, workItemId: number): void {
  giveFirst([file, file.nextElementSibling, file.previousElementSibling], workItemId);
}
