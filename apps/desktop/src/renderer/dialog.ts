// What a dialog of the window needs to wait on the daemon's answer to its
// request: where the dialog shows a refusal and the button that sent it, the
// requests it waits on, its opening, its request, and the answer that closes
// it or shows a refusal in it. Beside them stand whether a dialog or a menu
// is open, the repository a dialog is open on, how long a dialog waits
// after a key before it asks the daemon for a plan, and when a dialog's
// refusal comes into sight.
import type { ClientMessage } from "../shared/protocol";
import type { Repository } from "../shared/protocol-repository";
import type { DialogWait } from "./dialog-wait";
import { codeNodes, held, request, send } from "./shared";

// How long the form waits after a key before it asks for a plan. A plan took 28 ms in a clone of one branch and 130 ms beside 2,000 more, so keys closer together than this ask once, after the last of them. The rename dialog waits as long.
export const PLAN_WAIT_MS = 150;

/** A dialog that waits on the daemon's answer to one request: where its refusal is shown, the button that sent it, and whether a run of the refusal between backticks is drawn as code, as the inspection sheet draws one, or the refusal stands as written. */
export interface Asking {
  dialog: HTMLDialogElement;
  error: HTMLElement;
  button: HTMLButtonElement;
  code?: true;
  /** What the dialog says once its answer is late (./dialog-wait), where it says anything. */
  waits?: DialogWait;
  /** What the dialog says once the request was carried out, given the text the daemon's answer carries for the person, where it carries one: the dialog then stays open with that in the refusal's place, or closes where it is undefined. A dialog without it closes at every such answer. */
  said?: (text: string | undefined) => string | undefined;
}

// The requests a dialog waits on, each with its dialog. An opening forgets the requests of the opening before it, so an answer that arrives late closes no dialog that opened since.
const asking = new Map<number, Asking>();
// What the status line says of a refusal whose dialog closed meanwhile, by its request, for each request of a dialog that says that it waits: a person who closed it has forgotten, minutes later, which one it was.
const closedSays = new Map<number, (refusal: string) => string>();

/** Whether a dialog of the page is open, any of them, or a menu stands in the page: a repository's or a work item's (./menu), or a pane's while it is open (./pane-menu). The window reads none of its keys then. */
export function dialogOpen(): boolean {
  return document.querySelector('dialog[open], [role="menu"]') !== null;
}

export function forget(dialog: HTMLDialogElement): void {
  for (const [requestId, known] of asking) if (known.dialog === dialog) asking.delete(requestId);
}

/** Opens a dialog that waits on a request, with no refusal and no words of a wait shown, its button on and every list at its top. Nothing opens over another dialog. */
export function opened(of: Asking): boolean {
  if (dialogOpen()) return false;
  forget(of.dialog);
  of.waits?.ends();
  of.error.textContent = "";
  of.button.disabled = false;
  of.dialog.showModal();
  // A list a draw keeps is the element the last opening left, and Chromium gives it back the scroll it had then. So each opening starts every list at its top, once the dialog shows and the list has a box to scroll.
  for (const list of of.dialog.querySelectorAll<HTMLElement>("ul")) list.scrollTop = 0;
  return true;
}

/** Sends a dialog's request. One request per answer: the dialog's button stays off until the daemon answers or the dialog opens anew. An answer can take minutes for an act that waits for what Owlery has under way, and a dialog of such an act says so once the answer is late (`Asking.waits`) and gives the name `on` of what it is asked of, for a refusal that finds the dialog closed (`refusedOnceClosed`). */
export function ask(of: Asking, message: (requestId: number) => ClientMessage, on = ""): void {
  const requestId = request();
  forget(of.dialog);
  asking.set(requestId, of);
  of.error.textContent = "";
  of.button.disabled = true;
  const { waits } = of;
  waits?.begins();
  if (waits !== undefined) closedSays.set(requestId, (refusal) => waits.refused(on, refusal));
  send(message(requestId));
}

/** Shows a text in the place of a dialog's refusal: a refusal, or, where `carriedOut`, what is said of a request the daemon carried out, which stands in the colour of what waits on the person and not in a failure's. */
export function showAnswer(of: Asking, text: string, carriedOut = false): void {
  of.error.classList.toggle("carried-out", carriedOut);
  of.error.replaceChildren(...(of.code === true ? codeNodes(text) : [text]));
}

/** Takes the daemon's answer to a dialog's request: a refusal is shown in the dialog, and `done`, with the text `said` it may carry, closes it, unless the dialog has something to say of it (`Asking.said`), which it then shows in the refusal's place. It answers whether the dialog took the answer: one that closed meanwhile takes none. */
export function answered(requestId: number, refusal: string | null, said?: string): boolean {
  if (refusal === null) closedSays.delete(requestId);
  const of = asking.get(requestId);
  if (!of) return false;
  asking.delete(requestId);
  of.waits?.ends();
  if (!of.dialog.open) return false;
  // The dialog takes this answer, so the status line says nothing of the request.
  closedSays.delete(requestId);
  const text = refusal ?? of.said?.(said);
  if (text === undefined) {
    of.dialog.close();
  } else {
    showAnswer(of, text, refusal === null);
    of.button.disabled = false;
  }
  return true;
}

/** What the status line says of the daemon's refusal of a request no dialog took: the refusal as it came, or, for an act whose dialog says that it waits, with the act and what it was asked of (./dialog-wait, `refusedSays`). */
export function refusedOnceClosed(requestId: number, refusal: string): string {
  const says = closedSays.get(requestId);
  closedSays.delete(requestId);
  return says === undefined ? refusal : says(refusal);
}

/**
 * Brings a dialog's refusal into sight above the dialog's foot where the
 * dialog stands scrolled away from it, as at a Save pressed at the top of a
 * dialog taller than the window, so the person reads why the dialog stayed
 * open (issue #1377; docs/design.md, the row "A dialog"). It watches the words
 * put into each refusal of a dialog, whoever writes them, and scrolls where a
 * refusal takes words it did not hold. A press that submits a dialog's form
 * shows the form's own refusal again, the one that stands last in the form
 * above its foot, where the form's listener writes it in the words it held,
 * as a Save pressed twice on one value writes them. Every other write of the
 * words a refusal already holds moves no scroll the person made: a draw of
 * the daemon's lists or at a key, as the records, release and adoptions
 * dialogs write theirs; a draw the press itself runs into another refusal of
 * the dialog, as the release dialog draws its notice after it asks; a draw
 * the window held while the mouse was down, which runs after the press; and
 * a write of the form's own refusal after a press whose listener left it as
 * it stood. A refusal that stands in the foot itself (./index.html,
 * `dialog .ends`) is in sight at any scroll, so it is not watched. A refusal taken away moves nothing, and one of a closed or hidden
 * dialog has no box, so the engine scrolls nothing for it. The page's start
 * calls it once.
 */
export function refusalsInSight(): void {
  // The words each refusal held at the watch's last reading of it.
  const held = new Map<HTMLElement, string | null>();
  // The watch of each refusal, so the end of a press reads the writes its listeners made before the watch's own microtask runs.
  const watches = new Map<HTMLElement, MutationObserver>();
  const read = (refusal: HTMLElement): void => {
    const words = refusal.textContent;
    if (words !== "" && words !== held.get(refusal)) refusal.scrollIntoView({ block: "nearest" });
    held.set(refusal, words);
  };
  for (const refusal of document.querySelectorAll<HTMLElement>('dialog [role="alert"]:not(.ends > *)')) {
    held.set(refusal, refusal.textContent);
    const watch = new MutationObserver(() => read(refusal));
    watch.observe(refusal, { childList: true });
    watches.set(refusal, watch);
  }
  // The submitted form's own refusal while the press's listeners run: the capture phase begins the press before the form's own listener, and the bubble phase at the document ends it after that listener.
  let own: HTMLElement | undefined;
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      own = form instanceof HTMLFormElement ? [...form.querySelectorAll<HTMLElement>('[role="alert"]')].at(-1) : undefined;
      if (own !== undefined) held.set(own, "");
    },
    true,
  );
  document.addEventListener("submit", () => {
    if (own === undefined) return;
    // A press a script sends runs the watch's microtask only after this listener, so the writes of the press are read here.
    if ((watches.get(own)?.takeRecords().length ?? 0) > 0) read(own);
    held.set(own, own.textContent);
    own = undefined;
  });
}

/** Tells each dialog whose foot holds a place for its words how tall that place is now, for the room the dialog's scroll keeps at its foot while the place holds words (./index.html, `--ends`). The page's start calls it once. */
export function roomOfEnds(): void {
  for (const ends of document.querySelectorAll<HTMLElement>("dialog .ends")) {
    new ResizeObserver(() => {
      if (ends.offsetHeight > 0) ends.closest("dialog")?.style.setProperty("--ends", `${String(ends.offsetHeight)}px`);
    }).observe(ends);
  }
}

/** Whether a dialog's request is with the daemon, unanswered, also one sent under a copy of `of` with words of its own, as the settings send theirs. Its button stays off meanwhile, whatever the dialog's own choices say. */
export function waiting(of: Asking): boolean {
  return [...asking.values()].some((known) => known.dialog === of.dialog);
}

export function repositoryOf(id: number | undefined): Repository | undefined {
  return held.repositories.find((known) => known.id === id);
}

/** The name of a work item the lists hold, archived or not, as a dialog's request gives it (`ask`). */
export function workItemName(id: number): string {
  return [...held.workItems, ...held.archived].find((known) => known.id === id)?.title ?? "";
}
