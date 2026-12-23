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
// tab keeps what stands while it reads its list again. A refusal takes the
// mark away at once, and after an act that was done the mark goes once the
// tab has read the control's file again (`letMarksGo`), so a second press of
// a double click does not send the act again. A draw that takes a control
// away reads where it stood right before (`keyboardPlace`), and
// `giveListKeyboard` and `giveFileKeyboard` give the keyboard on right after.
// The places are #62's: a file's head in ./diff-view and a hunk's head row
// in ./diff-editor. The words are ./view/hand-git.
import type { DiffFileEntry, DiffHunk, DiffSource } from "../shared/protocol-diff";
import type { IndexAct } from "../shared/protocol-hand-git";
import { takeKeyboard } from "./commit-bar";
import { request, send, withCode } from "./shared";
import { indexActOf, indexControlSays } from "./view/hand-git";

/** The acts sent and not answered yet, by their request's id: the work item, the pressed control, and what reads the tab's source again once the answer comes. */
const pending = new Map<number, { workItemId: number; control: HTMLElement; readAgain: () => void }>();

/** The daemon's last refusal of an act of a work item, which the tab's bar says until an act of the work item is pressed again or answered. */
let refused: { workItemId: number; said: string } | null = null;

/** The controls of one source of a work item's tab. */
export interface IndexControls {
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
    const says = indexControlSays(act, path, hunk);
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
  return { file: (entry) => control(entry.path, null), hunk: (path) => (hunk) => control(path, hunk) };
}

/** Sends the act of a pressed control, and lets the work item's last refusal go. */
function pressed(workItemId: number, control: HTMLElement, act: IndexAct, path: string, hunk: DiffHunk | null, readAgain: () => void): void {
  if (refused?.workItemId === workItemId) refused = null;
  const requestId = request();
  pending.set(requestId, { workItemId, control, readAgain });
  send({ type: "changeIndex", requestId, workItemId, act, path, hunk });
}

/** Takes the daemon's `indexChanged`, and answers whether it answered a control of the tab: the tab's source is read again. */
export function takeIndexChanged(message: { requestId: number }): boolean {
  const sent = pending.get(message.requestId);
  if (sent === undefined) return false;
  pending.delete(message.requestId);
  if (refused?.workItemId === sent.workItemId) refused = null;
  sent.readAgain();
  return true;
}

/** Takes the daemon's refusal of a control's act, which the tab's bar then says, and answers whether the request was a control's: the control can be pressed again, and the tab's source is read again, so a file that changed since the read shows as it stands. */
export function takeIndexRefusal(requestId: number, said: string): boolean {
  const sent = pending.get(requestId);
  if (sent === undefined) return false;
  pending.delete(requestId);
  sent.control.removeAttribute("aria-disabled");
  refused = { workItemId: sent.workItemId, said };
  sent.readAgain();
  return true;
}

/** Lets the marks of a file's controls go whose act was answered, once the tab has read the file again. */
export function letMarksGo(file: HTMLElement): void {
  const waiting = new Set([...pending.values()].map(({ control }) => control));
  for (const control of file.querySelectorAll<HTMLElement>("button[data-index-act][aria-disabled]")) if (!waiting.has(control)) control.removeAttribute("aria-disabled");
}

/** What the tab's bar says of the work item's last refused act, or nothing: the daemon's sentence, which opens with what was not done, with its backticks drawn as code, and git's output as git printed it, its backticks among it. */
export function indexSays(workItemId: number): HTMLElement | null {
  if (refused?.workItemId !== workItemId) return null;
  if (/^Nothing was (?:staged|unstaged): /u.test(refused.said)) return withCode("index-refused", refused.said, "p");
  const said = document.createElement("p");
  said.className = "index-refused";
  said.textContent = refused.said;
  return said;
}

/** Where the staging control that holds the keyboard stands: its file's path, its place among the file's controls (0 the file's, then each hunk's), and the paths of the files after and before it. */
export interface KeyboardPlace {
  path: string;
  place: number;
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
  return { path: file.dataset.path ?? "", place: [...file.querySelectorAll("button[data-index-act]")].indexOf(holding), next: pathOf(file.nextElementSibling), previous: pathOf(file.previousElementSibling) };
}

/** Gives the keyboard, right after a list was drawn that holds the kept file no more, to the control of the file that stood after it, or before it, or else to the work item's message field (./commit-bar, `takeKeyboard`). `fileOf` finds a file's element in the list drawn. */
export function giveListKeyboard(kept: KeyboardPlace, workItemId: number, fileOf: (path: string | null) => HTMLElement | undefined): void {
  const file = fileOf(kept.next) ?? fileOf(kept.previous);
  if (file === undefined) takeKeyboard(workItemId);
  else file.querySelector<HTMLElement>(".file-head button[data-index-act]")?.focus({ preventScroll: true });
}

/** Gives the keyboard, right after the kept file's lines were drawn again, to its control now at the kept place, or to its last where the file holds fewer now: a hunk's, or the file's own where the drawing holds no hunk. */
export function giveFileKeyboard(kept: KeyboardPlace, file: HTMLElement): void {
  const controls = file.querySelectorAll<HTMLElement>("button[data-index-act]");
  controls[Math.min(kept.place, controls.length - 1)]?.focus({ preventScroll: true });
}
