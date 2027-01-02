// The dialog that takes a person's answer to a row that keeps a work item's
// directory (issue #2023, `frame/design.md` S9 to S12), opened by "Answer…" of
// a row of the dialog of a repository's settle (./settle), which it takes the
// place of, and which stands again once this one closes. It shows what the
// row asks, a question's options with its default chosen, and a field for the
// person's own words. Its main button sends the answer (`endSettleRow`) with
// the branch and the commit of the plan the row was read from. The daemon's
// `done` closes it, and the dialog of the settle says what was written and
// reads the plan again. The answer removes no directory.
//
// A refusal leaves the dialog open with the fields as they were, and has it
// ask the plan again, which the next press then sends. A dialog closed while its
// answer waits lets the answer go on, and its end is said by the dialog of the
// settle or by the status line. What the fields hold for a row is kept past a
// close, until the row is ended or the page loads again. Only the button sends
// an answer: Return in the field writes a line, and on an option does nothing.
//
// Every draw a daemon's answer asks for goes through the window's hold
// (./press), so a press under way when the answer comes keeps its click. A
// draw makes the options anew only where the row names others, and never
// writes the field, so what is typed, and a syllable an input method still
// composes, stand through it. What the dialog says is ./view/answer-row's.
import type { SettlePlan } from "../shared/protocol-settle";
import { type Asking, opened, repositoryOf } from "./dialog";
import type { DrawHold } from "./press";
import { byId, request, send } from "./shared";
import { answerDialog, answeredSays, answerOf, type AnswerState, type AnswerTarget, type AnswerWords, askedIn, asksOtherwise, fieldsOf, type KeptAnswer, notAnsweredSays, ONE_LINE_SAYS, sendsOn } from "./view/answer-row";
import type { SettlePlanned } from "./view/settle";

/** What the dialog hands to the dialog of the settle, which it was opened from. */
export interface AnswerEnds {
  /** Takes the person back there once this dialog closed: with the sentence of the answer that was written, or null where none was. */
  back(target: AnswerTarget, answered: string | null): void;
  /** Says how an answer ended whose dialog closed before: its sentence, and whether it was written. */
  tell(target: AnswerTarget, says: string, written: boolean): void;
}

export const answerDialogElement = byId<HTMLDialogElement>("answer-dialog");
const ANSWER: Asking = { dialog: answerDialogElement, error: byId("answer-error"), button: byId<HTMLButtonElement>("answer-submit") };
const field = byId<HTMLTextAreaElement>("answer-words");
const optionsElement = byId("answer-options");

/** What the dialog holds while it is open, and the sentence of its answer once written, which closes it. */
let state: (AnswerState & { written: string | null }) | null = null;
let planRequest: number | undefined;
/** What the fields hold for each row, by `keyOf`. */
const kept = new Map<string, KeptAnswer>();
/** The answers that wait for their ends, by their requests, each with the branch its press named. */
const sent = new Map<number, { target: AnswerTarget; branch: string }>();
/** Whether the keyboard was on the main button at its press, which takes the keyboard from it while the answer is awaited. */
let onButton = false;
/** The options as they were last drawn. */
let drawn = "";

let hold: DrawHold;
let ends: AnswerEnds;

const keyOf = ({ repositoryId, directory, row }: AnswerTarget): string => JSON.stringify([repositoryId, directory, row.is, row.id]);

/** Whether an answer to a row of the repository waits for its end. */
export const answersWait = (repositoryId: number | undefined): boolean => [...sent.values()].some(({ target }) => target.repositoryId === repositoryId);

/** Keeps what the fields hold, with what the row asks. */
function keep(): void {
  if (state !== null) kept.set(keyOf(state.target), { asked: state.asked, fields: state.fields });
}

/** Draws what the fields decide: the button and what stands above the dialog's foot. */
function showSubmit(words: AnswerWords): void {
  ANSWER.button.textContent = words.submit.label;
  ANSWER.button.disabled = !words.submit.enabled;
  // Written only where it changes, so a key typed under a refusal does not have a screen reader read the refusal again.
  if (ANSWER.error.textContent !== words.refusal) ANSWER.error.textContent = words.refusal;
}

const part = (className: string, text: string): HTMLElement => Object.assign(document.createElement("span"), { className, textContent: text });

/** One choice of the row, whose radio button holds `value`. */
function choice(value: string, ...words: HTMLElement[]): HTMLElement {
  const radio = Object.assign(document.createElement("input"), { type: "radio", name: "answer-choice", value });
  radio.addEventListener("change", took);
  // Return on a radio button would send the form, and only the button sends an answer.
  radio.addEventListener("keydown", (event) => {
    if (event.key === "Enter") event.preventDefault();
  });
  const label = Object.assign(document.createElement("label"), { className: "option" });
  label.append(radio, ...words);
  return label;
}

const radios = (): HTMLInputElement[] => [...optionsElement.querySelectorAll<HTMLInputElement>("input")];

/** Draws what the row asks and its options, where they are not the ones the page holds, and marks the choice. A question's text and an option are plain text, never markup. */
function showAsked({ asked, fields }: AnswerState, takes: boolean): void {
  byId("answer-asks").textContent = asked.asks;
  const now = JSON.stringify(asked.options.length === 0 ? null : asked);
  if (now !== drawn) {
    drawn = now;
    optionsElement.replaceChildren(
      ...(asked.options.length === 0
        ? []
        : [...asked.options.map(({ label, implies }, at) => choice(String(at), part("label", label), part("default", label === asked.default ? "Default" : ""), part("implies", implies))), choice("own", part("label", "Another answer"))]),
    );
  }
  const { chosen } = fields;
  const value = chosen === null ? null : chosen === "own" ? "own" : String(asked.options.findIndex(({ label }) => label === chosen.option));
  for (const radio of radios()) {
    radio.checked = radio.value === value;
    radio.disabled = !takes;
  }
}

/** Draws the dialog from what it holds, in the words of ./view/answer-row. It closes the dialog once its answer was written, and where the window's lists no longer hold the repository. */
export function showAnswerRow(): void {
  if (state === null || !answerDialogElement.open) return;
  if (state.written !== null || repositoryOf(state.target.repositoryId) === undefined) {
    answerDialogElement.close();
    return;
  }
  const words = answerDialog(state);
  byId("answer-head").textContent = words.head;
  byId("answer-scope").textContent = words.scope;
  const above = byId("answer-above");
  if (above.textContent !== words.above) above.textContent = words.above;
  above.hidden = words.above === "";
  showAsked(state, words.takes);
  byId("answer-own").textContent = words.own;
  field.readOnly = !words.takes;
  byId("answer-waits").textContent = words.waits;
  byId("answer-cancel").textContent = words.close;
  showSubmit(words);
  // The button lost the keyboard as it went off at the press, so it takes it back where nothing else took it meanwhile.
  if (onButton && !ANSWER.button.disabled) {
    onButton = false;
    if (document.activeElement === null || document.activeElement === document.body || document.activeElement === answerDialogElement) ANSWER.button.focus();
  }
}

/** Opens the dialog on a row of the plan the dialog of the settle showed, where no other dialog or menu is open, with what the window kept of the row, and the keyboard on the choice, or on the field where there is none to make. */
export function openAnswerRow(target: AnswerTarget, plan: SettlePlan): void {
  const asked = askedIn(plan, target);
  if (asked === null || !opened(ANSWER)) return;
  const before = kept.get(keyOf(target));
  state = { target, planned: plan, asked, fields: fieldsOf(before, asked), answering: false, refused: "", changed: before !== undefined && asksOtherwise(before.asked, asked), written: null };
  planRequest = undefined;
  onButton = false;
  field.value = state.fields.words;
  field.scrollTop = 0;
  showAnswerRow();
  (state.fields.chosen === "own" ? field : (radios().find(({ checked }) => checked) ?? radios()[0] ?? field)).focus();
}

/** Takes the daemon's answer to the plan the dialog asked for after a refusal, a plan or its refusal, and answers whether it was the dialog's. The fields stand, but for an option the row no longer names. */
export function takeAnswerPlan(requestId: number, planned: SettlePlanned): boolean {
  if (requestId !== planRequest) return false;
  planRequest = undefined;
  if (state === null) return true;
  state.planned = planned;
  const asked = "refusal" in planned ? null : askedIn(planned, state.target);
  if (asked !== null) {
    const { asked: before, fields, changed } = state;
    Object.assign(state, { asked, fields: fieldsOf({ asked: before, fields }, asked), changed: changed || asksOtherwise(before, asked) });
    keep();
  }
  hold.draw(showAnswerRow);
  return true;
}

/** Takes the daemon's answer to an answer this window sent: `done`, with `refusal` null, or the refusal. It answers whether the answer was this window's. */
export function takeAnswered(requestId: number, refusal: string | null): boolean {
  const answer = sent.get(requestId);
  if (answer === undefined) return false;
  sent.delete(requestId);
  const { target, branch } = answer;
  const dialog = state !== null && keyOf(state.target) === keyOf(target) ? state : null;
  if (refusal === null) kept.delete(keyOf(target));
  if (dialog === null) {
    ends.tell(target, refusal === null ? answeredSays(target, branch) : notAnsweredSays(target, refusal), refusal === null);
    return true;
  }
  if (refusal !== null && !answerDialogElement.open) {
    // The dialog closed, and the event of its close, still to come, opens the dialog of the settle again: the refusal is said after that, where the settle stands.
    answerDialogElement.addEventListener("close", () => ends.tell(target, notAnsweredSays(target, refusal), false), { once: true });
    return true;
  }
  if (refusal === null) dialog.written = answeredSays(target, branch);
  else {
    Object.assign(dialog, { answering: false, refused: refusal, planned: null });
    planRequest = request();
    send({ type: "planSettle", requestId: planRequest, id: target.repositoryId });
  }
  hold.draw(showAnswerRow);
  return true;
}

/** Takes the choice the person made and the words typed, and draws the button they decide. */
function took(): void {
  if (state === null || state.answering) return;
  const value = radios().find(({ checked }) => checked)?.value;
  const option = state.asked.options[Number(value)]?.label;
  state.fields = { chosen: value === "own" || state.asked.options.length === 0 ? "own" : option === undefined ? null : { option }, words: field.value };
  keep();
  showSubmit(answerDialog(state));
}

/** Sends the answer the fields hold, once, on the branch and at the commit of the plan the row was read from, where the dialog offers it. */
function answer(): void {
  if (state === null || !answerDialog(state).submit.enabled) return;
  const { target, planned, fields } = state;
  const answer = answerOf(fields);
  if (!sendsOn(planned, target) || answer === null) return;
  keep();
  const requestId = request();
  sent.set(requestId, { target, branch: planned.branch });
  onButton = document.activeElement === ANSWER.button;
  Object.assign(state, { answering: true, refused: "" });
  send({ type: "endSettleRow", requestId, id: target.repositoryId, directory: target.directory, branch: planned.branch, commit: planned.commit, row: target.row, answer });
  showAnswerRow();
}

/** Wires the dialog's fields and buttons, with the window's hold and what the dialog hands to the one it was opened from. A close, by "Cancel", by Escape or once the answer was written, takes the person back there. */
export function initAnswerRow(draws: DrawHold, given: AnswerEnds): void {
  hold = draws;
  ends = given;
  byId("answer-line-says").textContent = ONE_LINE_SAYS;
  field.addEventListener("input", () => {
    // Words typed choose them.
    for (const radio of radios()) radio.checked = radio.value === "own";
    took();
  });
  byId("answer-cancel").addEventListener("click", () => answerDialogElement.close());
  answerDialogElement.addEventListener("close", () => {
    if (state === null || answerDialogElement.open) return;
    const { target, written } = state;
    state = null;
    planRequest = undefined;
    ends.back(target, written);
  });
  byId<HTMLFormElement>("answer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    answer();
  });
}
