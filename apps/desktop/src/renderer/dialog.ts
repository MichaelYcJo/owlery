// What a dialog of the window needs to wait on the daemon's answer to its
// request: where the dialog shows a refusal and the button that sent it, the
// requests it waits on, its opening, its request, and the answer that closes
// it or shows a refusal in it. Beside them stand whether a dialog or a menu
// is open, the repository a dialog is open on, and how long a dialog waits
// after a key before it asks the daemon for a plan.
import type { ClientMessage } from "../shared/protocol";
import type { Repository } from "../shared/protocol-repository";
import { codeNodes, held, request, send } from "./shared";

// How long the form waits after a key before it asks for a plan. A plan took 28 ms in a clone of one branch and 130 ms beside 2,000 more, so keys closer together than this ask once, after the last of them. The rename dialog waits as long.
export const PLAN_WAIT_MS = 150;

/** A dialog that waits on the daemon's answer to one request: where its refusal is shown, the button that sent it, and whether a run of the refusal between backticks is drawn as code, as the inspection sheet draws one, or the refusal stands as written. */
export interface Asking {
  dialog: HTMLDialogElement;
  error: HTMLElement;
  button: HTMLButtonElement;
  code?: true;
}

// The requests a dialog waits on, each with its dialog. An opening forgets the requests of the opening before it, so an answer that arrives late closes no dialog that opened since.
const asking = new Map<number, Asking>();

/** Whether a dialog of the page is open, any of them, or a menu stands in the page: a repository's or a work item's (./menu), or a pane's while it is open (./pane-menu). The window reads none of its keys then. */
export function dialogOpen(): boolean {
  return document.querySelector('dialog[open], [role="menu"]') !== null;
}

export function forget(dialog: HTMLDialogElement): void {
  for (const [requestId, known] of asking) if (known.dialog === dialog) asking.delete(requestId);
}

/** Opens a dialog that waits on a request, with no refusal shown, its button on and every list at its top. Nothing opens over another dialog. */
export function opened(of: Asking): boolean {
  if (dialogOpen()) return false;
  forget(of.dialog);
  of.error.textContent = "";
  of.button.disabled = false;
  of.dialog.showModal();
  // A list a draw keeps is the element the last opening left, and Chromium gives it back the scroll it had then. So each opening starts every list at its top, once the dialog shows and the list has a box to scroll.
  for (const list of of.dialog.querySelectorAll<HTMLElement>("ul")) list.scrollTop = 0;
  return true;
}

/** Sends a dialog's request. One request per answer: the dialog's button stays off until the daemon answers. */
export function ask(of: Asking, message: (requestId: number) => ClientMessage): void {
  const requestId = request();
  forget(of.dialog);
  asking.set(requestId, of);
  of.error.textContent = "";
  of.button.disabled = true;
  send(message(requestId));
}

/** Takes the daemon's answer to a dialog's request: `done` closes the dialog, and a refusal is shown in it. It answers whether the dialog took the answer: one that closed meanwhile takes none. */
export function answered(requestId: number, refusal: string | null): boolean {
  const of = asking.get(requestId);
  if (!of) return false;
  asking.delete(requestId);
  if (!of.dialog.open) return false;
  if (refusal === null) {
    of.dialog.close();
  } else {
    of.error.replaceChildren(...(of.code === true ? codeNodes(refusal) : [refusal]));
    of.button.disabled = false;
  }
  return true;
}

/** Whether a dialog's request is with the daemon, unanswered. Its button stays off meanwhile, whatever the dialog's own choices say. */
export function waiting(of: Asking): boolean {
  return [...asking.values()].includes(of);
}

export function repositoryOf(id: number | undefined): Repository | undefined {
  return held.repositories.find((known) => known.id === id);
}
