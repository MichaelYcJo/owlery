// The dialog that carries a reversed decision to an issue (#139,
// `frame/design.md` A1 to A4 and A8), or another row that keeps a directory at
// a settle (#2023, S13 to S16), opened by "Carry to an issue…" of a row
// of the dialog of a repository's settle (./settle), which it takes the place
// of, and which stands again once this one closes, or of a decision's row in a
// work item's view (./work-item-view, #1842), over which it stands. Opened from
// the view, it names the work item to the daemon, which makes the carry in the
// work item's worktree. At its opening it asks the
// daemon for the draft (`draftCarry`), which writes nothing, and a press of
// its main button sends the carry (`carryDecision`) with the commit the draft
// was read at, for a row the branch too, and the repository it named. A `carried` whose commit was made
// closes it, and the dialog of the settle, or the status line over the view,
// says which issue holds what was carried.
// A refusal, and an issue that stands with no commit, leave it open with the
// person's texts as they were.
//
// An opened issue cannot be taken back, so the window sends one carry of a
// decision or a row at a time, and only the button sends it: Return in "Title" goes to
// "Body", and Return in the field of an issue that exists presses the button
// where that field holds a number. A dialog closed while its carry waits lets
// the carry go on. Opened again it shows the texts that were sent, and an
// answer that finds it closed is said by the dialog of the settle or by the
// status line. What the person typed is kept past a close,
// since the daemon asks for the dialog to be opened again where the checkout
// moved. A refusal that says GitHub holds an issue of it, or may, is
// kept beside it and said at each opening, so the next press is made by a
// person who read it.
//
// Every draw a daemon's answer asks for goes through the window's hold
// (./press), so a press under way when the answer comes keeps its click. What
// the dialog says is ./view/carry's.
import type { Carried } from "../shared/protocol-carry";
import { type Asking, opened, repositoryOf } from "./dialog";
import type { DrawHold } from "./press";
import { byId, held, request, send } from "./shared";
import { type CarryDrafted, type CarryState, type CarryTarget, type CarryWords, carriedSays, carryDialog, carryName, carryTo, fieldsOf, ISSUE_ASKS, ISSUE_SAYS, type KeptCarry, NEXT_PRESS_SAYS, notCarriedSays, unwrittenSays } from "./view/carry";

/** What the dialog hands to the place it was opened from, the dialog of the settle or a work item's view, which the target's `workItemId` tells apart. */
export interface CarryEnds {
  /** Takes the person back to that place once this dialog closed: with the sentence of the carry that was made, or null where none was. */
  back(target: CarryTarget, carried: string | null): void;
  /** Says how a carry ended whose dialog closed before its answer: its sentence, and whether the carry was made. */
  tell(target: CarryTarget, says: string, made: boolean): void;
}

export const carryDialogElement = byId<HTMLDialogElement>("carry-dialog");
const CARRY: Asking = { dialog: carryDialogElement, error: byId("carry-error"), button: byId<HTMLButtonElement>("carry-submit") };
const titleField = byId<HTMLInputElement>("carry-title");
const bodyField = byId<HTMLTextAreaElement>("carry-body");
const issueField = byId<HTMLInputElement>("carry-issue");

/** What the dialog holds while it is open, whether its fields are still to take the texts it holds, and the sentence of its carry once made, which closes it. */
let state: (CarryState & { fills: boolean; made: string | null }) | null = null;
let draftRequest: number | undefined;
/** What the person typed for each decision and row, with the draft it started from, by `keyOf`. */
const kept = new Map<string, KeptCarry>();
/** The carries that wait for their answers, by their requests. */
const sent = new Map<number, { target: CarryTarget; opens: boolean }>();
/** Whether the keyboard was on the main button at its press, which takes the keyboard from it while the answer is awaited. */
let onButton = false;

let hold: DrawHold;
let ends: CarryEnds;

const keyOf = (target: CarryTarget): string => JSON.stringify([target.repositoryId, target.workItemId ?? null, target.directory, carryName(target)]);
/** What both of the dialog's messages name what is carried by. A carry in the main checkout names no work item. */
const named = ({ repositoryId, workItemId, directory, decision, row }: CarryTarget) => ({ id: repositoryId, ...(workItemId === undefined ? {} : { workItemId }), directory, ...(row === undefined ? { decision } : { row }) });
/** Whether the window's lists still hold the repository and, where the carry is made in its worktree, the work item. */
const listed = ({ repositoryId, workItemId }: CarryTarget): boolean => repositoryOf(repositoryId) !== undefined && (workItemId === undefined || held.workItems.some((item) => item.id === workItemId));
const isSent = (target: CarryTarget): boolean => [...sent.values()].some((carry) => keyOf(carry.target) === keyOf(target));

/** Says a sentence in a place of the dialog, and hides the place where it is empty. */
function say(id: string, text: string): void {
  const place = byId(id);
  place.textContent = text;
  place.hidden = text === "";
}

/** Draws what the fields' texts decide: the button and what stands above the dialog's foot. */
function showSubmit(words: CarryWords): void {
  CARRY.button.textContent = words.submit.label;
  CARRY.button.disabled = !words.submit.enabled;
  // Written only where it changes, so a key typed under a refusal does not have a screen reader read the refusal again.
  if (CARRY.error.textContent !== words.refusal) CARRY.error.textContent = words.refusal;
}

/**
 * Draws the dialog from what it holds, in the words of ./view/carry. The
 * fields take their texts once, as the draft comes, so a draw keeps what the
 * person typed and a syllable an input method still composes. It closes the
 * dialog once its carry was made, and where the window's lists no longer hold
 * the repository or the work item whose worktree the carry is made in.
 */
export function showCarry(): void {
  if (state === null || !carryDialogElement.open) return;
  if (state.made !== null || !listed(state.target)) {
    carryDialogElement.close();
    return;
  }
  const words = carryDialog(state);
  byId("carry-head").textContent = words.head;
  byId("carry-cancel").textContent = words.close;
  byId("carry-scope").textContent = words.scope;
  say("carry-reading", words.reading);
  say("carry-above", words.above);
  byId("carry-waits").textContent = words.waits;
  const fields = byId("carry-fields");
  fields.hidden = words.fields === "none";
  fields.classList.toggle("coming", words.fields === "coming");
  if (state.fills) {
    state.fills = false;
    titleField.value = state.fields.title;
    bodyField.value = state.fields.body;
    issueField.value = state.fields.issue;
    bodyField.scrollTop = 0;
  }
  for (const field of [titleField, bodyField, issueField]) field.readOnly = !words.takes;
  showSubmit(words);
  // The button lost the keyboard as it went off at the press, so it takes it back where nothing else took it meanwhile.
  if (onButton && !state.carrying) {
    onButton = false;
    if (document.activeElement === null || document.activeElement === document.body || document.activeElement === carryDialogElement) CARRY.button.focus();
  }
}

/** Opens the dialog on a decision or a row, where no other dialog or menu is open, with the keyboard on "Cancel", which writes nothing, and asks the daemon for the draft. Where a carry of the same waits for its answer, the dialog shows what was sent and asks nothing. */
export function openCarry(target: CarryTarget): void {
  if (!opened(CARRY)) return;
  const held = kept.get(keyOf(target));
  const waits = held !== undefined && isSent(target);
  state = { target, drafted: waits ? held.draft : null, fields: held?.fields ?? { title: "", body: "", issue: "" }, carrying: waits, refused: "", changed: false, fills: waits, made: null };
  onButton = false;
  if (!waits) {
    draftRequest = request();
    send({ type: "draftCarry", requestId: draftRequest, ...named(target) });
  }
  showCarry();
  byId("carry-cancel").focus();
}

/** Takes the daemon's answer to the ask for the draft, the draft or its refusal, and answers whether it was the dialog's. The fields take the draft, or what the person typed for it before. */
export function takeCarryDraft(requestId: number, drafted: CarryDrafted): boolean {
  if (requestId !== draftRequest) return false;
  draftRequest = undefined;
  if (state === null) return true;
  state.drafted = drafted;
  if (!("refusal" in drafted)) {
    const before = kept.get(keyOf(state.target));
    const { fields, from, changed } = fieldsOf(before, drafted);
    const opened = before?.opened ?? "";
    Object.assign(state, { fields, changed, refused: opened, fills: true });
    kept.set(keyOf(state.target), { draft: drafted, from, fields, opened });
  }
  hold.draw(showCarry);
  return true;
}

/** The dialog, where it is open on the target, or closed with the event of its close still to come. */
const openOn = (target: CarryTarget): NonNullable<typeof state> | null => (state !== null && keyOf(state.target) === keyOf(target) ? state : null);

/** Says a refusal of a carry, `named` being its sentence with the carry's name, where the dialog of its target is closed: once the event of a close still to come has opened the place the dialog came from, and at once otherwise. */
function sayRefused(target: CarryTarget, named: string): void {
  const says = (): void => ends.tell(target, named, false);
  if (openOn(target) === null) says();
  else carryDialogElement.addEventListener("close", says, { once: true });
}

/** Takes the daemon's `carried`, where it answers a carry of this window. */
export function takeCarried(message: Carried): void {
  const carry = sent.get(message.requestId);
  if (carry === undefined) return;
  sent.delete(message.requestId);
  const { target, opens } = carry;
  const dialog = openOn(target);
  if (message.unwritten === null) {
    kept.delete(keyOf(target));
    if (dialog === null) ends.tell(target, carriedSays(target, message), true);
    else {
      dialog.made = carriedSays(target, message);
      hold.draw(showCarry);
    }
    return;
  }
  const why = unwrittenSays(message, message.unwritten, opens);
  const held = kept.get(keyOf(target));
  if (opens && held !== undefined) {
    // The issue stands, so the next press, of this opening or a later one, carries to it.
    held.fields = { ...held.fields, issue: String(message.issue) };
    held.opened = `${why} ${NEXT_PRESS_SAYS}`;
    if (dialog !== null) Object.assign(dialog, { fields: held.fields, fills: true });
  }
  if (dialog === null || !carryDialogElement.open) {
    sayRefused(target, notCarriedSays(target, why));
    return;
  }
  Object.assign(dialog, { carrying: false, refused: opens ? `${why} ${NEXT_PRESS_SAYS}` : why });
  hold.draw(showCarry);
}

/** Takes the daemon's refusal of a carry, which the dialog shows with the person's texts kept, and shows again at each opening where `mayStand` says that GitHub holds an issue of it, or may, and answers whether it was one of this window's. */
export function takeCarryRefusal(requestId: number, said: string, mayStand: boolean): boolean {
  const carry = sent.get(requestId);
  if (carry === undefined) return false;
  sent.delete(requestId);
  const held = kept.get(keyOf(carry.target));
  if (mayStand && held !== undefined) held.opened = said;
  const dialog = openOn(carry.target);
  if (dialog === null || !carryDialogElement.open) sayRefused(carry.target, notCarriedSays(carry.target, said));
  else {
    Object.assign(dialog, { carrying: false, refused: said });
    hold.draw(showCarry);
  }
  return true;
}

/** Sends the carry the fields name, once, where the dialog offers it. */
function carry(): void {
  if (state === null || !carryDialog(state).submit.enabled || isSent(state.target)) return;
  const { target, drafted, fields } = state;
  const to = carryTo(fields);
  if (drafted === null || "refusal" in drafted || drafted.repository === null || to === null) return;
  const requestId = request();
  sent.set(requestId, { target, opens: "title" in to });
  onButton = document.activeElement === CARRY.button;
  Object.assign(state, { carrying: true, refused: "" });
  send({ type: "carryDecision", requestId, ...named(target), commit: drafted.commit, ...(target.row === undefined ? {} : { branch: drafted.branch }), repository: drafted.repository, to });
  showCarry();
}

/** Takes the fields' texts as the person types them, and draws the button they decide. */
function typed(): void {
  if (state === null || state.drafted === null) return;
  state.fields = { title: titleField.value, body: bodyField.value, issue: issueField.value };
  const held = kept.get(keyOf(state.target));
  if (held !== undefined) held.fields = state.fields;
  showSubmit(carryDialog(state));
}

/** Wires the dialog's fields and buttons, with the window's hold and what the dialog hands to the place it was opened from. A close, by "Cancel", by Escape or at the carry's answer, takes the person back there. */
export function initCarry(draws: DrawHold, given: CarryEnds): void {
  hold = draws;
  ends = given;
  issueField.placeholder = ISSUE_ASKS;
  byId("carry-issue-says").textContent = ISSUE_SAYS;
  for (const field of [titleField, bodyField, issueField]) field.addEventListener("input", typed);
  // The Return that ends an input method's composition sends nothing and leaves the keyboard where it is. The page would else send the form at that Return too.
  titleField.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (!event.isComposing) bodyField.focus();
  });
  issueField.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.isComposing || issueField.value.trim() === "")) event.preventDefault();
  });
  byId("carry-cancel").addEventListener("click", () => carryDialogElement.close());
  carryDialogElement.addEventListener("close", () => {
    if (state === null || carryDialogElement.open) return;
    const { target, made } = state;
    state = null;
    draftRequest = undefined;
    ends.back(target, made);
  });
  byId<HTMLFormElement>("carry-form").addEventListener("submit", (event) => {
    event.preventDefault();
    carry();
  });
}
