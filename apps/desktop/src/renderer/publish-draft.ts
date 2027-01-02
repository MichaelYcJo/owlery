// The dialog that publishes a draft release (#1259, `frame/design.md` *Scope*
// item 8), opened by "Publish…" of a draft's row in the inbox (./drafts) and
// of a closed release's row in the dialog "Open a release" (#1261,
// ./release-dialog). At its opening it asks the daemon for the note
// (`composeReleaseNote`): the daemon answers the note it composes from the
// release's changelog fragments and the note the draft holds on GitHub, and
// the field opens with the second in place of the first where it is not
// empty. A press of "Publish" sends the field's text, the box and the note
// the draft held on GitHub when the dialog opened (`publishDraftRelease`),
// which the daemon refuses where GitHub holds another note now. The daemon's `draftReleasePublished`
// closes the dialog, and a refusal stands in it with the note kept. Only
// that press publishes. What it says is ./view/publish-draft's.
import { byId, request, send } from "./shared";
import { type Asking, opened, repositoryOf } from "./dialog";
import { type NoteRead, type PublishDraftState, type PublishTarget, type Refusal, publishDraftWords } from "./view/publish-draft";

export const publishDraftDialog = byId<HTMLDialogElement>("publish-draft-dialog");
const PUBLISH: Asking = { dialog: publishDraftDialog, error: byId("publish-draft-error"), button: byId<HTMLButtonElement>("publish-draft-submit") };
const noteField = byId<HTMLTextAreaElement>("publish-draft-note");
const latestBox = byId<HTMLInputElement>("publish-draft-latest");

// What the dialog holds while it is open, and the requests whose answers it waits on: the ask for the note and the publish. An answer to a request of an opening before this one is let go.
let state: PublishDraftState | null = null;
let composeRequest: number | undefined;
let publishRequest: number | undefined;

/** Says a sentence in a place of the dialog, and hides the place where it is empty. */
function say(id: string, text: string): void {
  const place = byId(id);
  place.textContent = text;
  place.hidden = text === "";
}

/**
 * Draws the dialog from what it holds, in the words of ./view/publish-draft.
 * The field and the box are drawn, not filled: each takes its value once, as
 * the note's answer comes (`takeNoteComposed`), so a draw keeps what the
 * person typed and ticked. It closes the dialog where the window's lists no
 * longer hold the repository.
 */
export function showPublishDraft(): void {
  if (state === null) return;
  if (repositoryOf(state.target.repositoryId) === undefined) {
    publishDraftDialog.close();
    return;
  }
  const words = publishDraftWords(state);
  byId("publish-draft-head").textContent = words.head;
  byId("publish-draft-repository").textContent = words.repository;
  byId("publish-draft-tag").textContent = words.tag;
  say("publish-draft-reading", words.reading);
  say("publish-draft-says", words.says);
  byId("publish-draft-note-field").hidden = words.note === null;
  byId("publish-draft-latest-field").hidden = words.latest === null;
  latestBox.disabled = words.latest?.enabled !== true;
  say("publish-draft-prerelease", words.prerelease);
  PUBLISH.error.textContent = words.refusal;
  PUBLISH.button.disabled = !words.submit;
}

/** Opens the dialog on a draft, where no other dialog or menu is open, with the keyboard on "Cancel", and asks the daemon for the note. */
export function openPublishDraft(target: PublishTarget): void {
  if (!opened(PUBLISH)) return;
  state = { target, read: null, publishing: false, refused: null };
  noteField.value = "";
  latestBox.checked = false;
  publishRequest = undefined;
  composeRequest = request();
  send({ type: "composeReleaseNote", requestId: composeRequest, repositoryId: target.repositoryId, tag: target.tag });
  showPublishDraft();
  byId("publish-draft-cancel").focus();
}

/** Takes the daemon's note, which fills the field and ticks the box once, and answers whether it was the dialog's. */
export function takeNoteComposed(message: { requestId: number } & NoteRead): boolean {
  if (message.requestId !== composeRequest) return false;
  composeRequest = undefined;
  if (state === null || !publishDraftDialog.open) return true;
  const { note, body, since, fragments, leftOut, unread, latest, prerelease } = message;
  state = { ...state, read: { note, body, since, fragments, leftOut, unread, latest, prerelease } };
  const words = publishDraftWords(state);
  noteField.value = words.note ?? "";
  latestBox.checked = words.latest?.ticked === true;
  showPublishDraft();
  return true;
}

/** Takes the daemon's answer that GitHub published the draft, which closes the dialog, and answers whether it was the dialog's. */
export function takePublished(requestId: number): boolean {
  if (requestId !== publishRequest) return false;
  publishRequest = undefined;
  if (publishDraftDialog.open) publishDraftDialog.close();
  return true;
}

/** Takes a refusal of the ask for the note or of the publish, which the dialog shows with the note kept, and answers whether the dialog took it. A closed dialog takes none, also before the event of its close came, so the status line says the refusal. */
export function takePublishDraftRefusal(requestId: number, refusal: Refusal): boolean {
  if (!publishDraftDialog.open) return false;
  if (requestId === composeRequest) {
    composeRequest = undefined;
    if (state !== null) state = { ...state, read: { refusal } };
  } else if (requestId === publishRequest) {
    publishRequest = undefined;
    if (state !== null) state = { ...state, publishing: false, refused: refusal };
  } else {
    return false;
  }
  showPublishDraft();
  return true;
}

/** Sends the publish with the field's text and the box, once the note is read and no publish's answer is awaited. */
function publish(): void {
  if (state === null || !publishDraftWords(state).submit) return;
  const { target, read } = state;
  if (read === null || "refusal" in read) return;
  publishRequest = request();
  state = { ...state, publishing: true, refused: null };
  // The note the draft held on GitHub when the dialog opened goes back with the publish, which the daemon refuses where GitHub holds another now.
  send({ type: "publishDraftRelease", requestId: publishRequest, repositoryId: target.repositoryId, tag: target.tag, note: noteField.value, body: read.body, latest: latestBox.checked && !latestBox.disabled });
  showPublishDraft();
}

/** Wires the dialog's buttons. A close, by "Cancel", by Escape or at the publish's answer, forgets what it held. */
export function initPublishDraft(): void {
  byId("publish-draft-cancel").addEventListener("click", () => publishDraftDialog.close());
  publishDraftDialog.addEventListener("close", () => {
    state = null;
    composeRequest = undefined;
    publishRequest = undefined;
  });
  byId<HTMLFormElement>("publish-draft-form").addEventListener("submit", (event) => {
    event.preventDefault();
    publish();
  });
}
