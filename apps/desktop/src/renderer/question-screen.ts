// The question screen: the batch of each ready request, the questions for
// the person of the work items one creation hands over, each request sent at
// once with "Send answers" or ⌘Return. What it lists and the words it says are
// worked out in ./view/questions (`questionScreen`); this module draws them, keeps what
// the person chose and typed through every redraw, and reads the keys.
import { byId, held, part, request, send } from "./shared";
import { batchAnswers, type BatchQuestionLine, questionKey, questionScreen, type ScreenRequest } from "./view/questions";

export interface QuestionScreenActions {
  openInbox(): void;
}

const screen = byId("questions-screen");
const sentence = byId("questions-sentence");
const requestsPlace = byId("questions-requests");
const empty = byId("questions-empty");
const inboxButton = byId<HTMLButtonElement>("questions-inbox");
// What the screen says beside each request's "Send answers".
const SEND_HINT = "⌘Return sends the answers. Each question stands on its default until you choose another.";
let actions: QuestionScreenActions;
let mac = true;
// The request of the batch each `answerBatch` the daemon has not answered sends, by the window's request.
const sending = new Map<number, number>();
// The key each request's section was drawn with (./view/questions, `ScreenRequest.key`), by the request.
const drawn = new Map<number, string>();

export function initQuestionScreen(given: QuestionScreenActions, isMac: boolean): void {
  actions = given;
  mac = isMac;
  inboxButton.addEventListener("click", () => actions.openInbox());
  screen.addEventListener("keydown", onKey);
}

/** The section of a request, or null where the screen lists it no longer. */
function sectionOf(batch: number): HTMLElement | null {
  return requestsPlace.querySelector<HTMLElement>(`section.request[data-request="${String(batch)}"]`);
}

/** The control a question's keyboard stands on: its chosen option, its first option where none is chosen, and its field where it names no option. */
function controlOf(field: Element): HTMLElement | null {
  return field.querySelector<HTMLElement>('input[type="radio"]:checked') ?? field.querySelector<HTMLElement>('input[type="radio"]') ?? field.querySelector<HTMLElement>("input.other-answer");
}

/** Puts the keyboard on the first question of the request given, or of the first request listed, and on "Go to the inbox" where none is. */
function focusFirst(batch?: number): void {
  const section = (batch === undefined ? null : sectionOf(batch)) ?? requestsPlace.querySelector<HTMLElement>("section.request");
  const field = section?.querySelector("fieldset.question");
  const control = field ? controlOf(field) : null;
  if (control) control.focus();
  else inboxButton.focus();
  section?.scrollIntoView({ block: "nearest" });
}

/** Draws the screen as it opens, at the request given where the screen lists it, with the keyboard on that request's first question. */
export function showQuestionScreen(batch?: number): void {
  draw();
  focusFirst(batch);
}

/**
 * Draws the screen in front again, as the lists change under it, and leaves
 * the keyboard where it was where its control still stands. Where the
 * section it was in is gone, as once a request's answers are sent, the
 * keyboard goes to the first question listed, or to "Go to the inbox".
 */
export function redrawQuestionScreen(): void {
  const on = document.activeElement;
  const was = on instanceof HTMLElement && screen.contains(on);
  draw();
  if (was && !screen.contains(document.activeElement)) focusFirst();
}

/**
 * Takes the daemon's answer to an `answerBatch` of the screen, `refusal`
 * being its refusal or null for `done`, and answers whether the request was
 * the screen's. A refusal stands above the request's "Send answers", which
 * is on again. After `done` the `inbox` that follows takes the request off
 * the screen.
 */
export function takeBatchAnswers(requestId: number, refusal: string | null): boolean {
  const batch = sending.get(requestId);
  if (batch === undefined) return false;
  sending.delete(requestId);
  const section = sectionOf(batch);
  const button = section?.querySelector<HTMLButtonElement>("button.send");
  if (button) button.disabled = false;
  const said = section?.querySelector(".refusal");
  if (said) said.textContent = refusal ?? "";
  return true;
}

/**
 * Draws the screen from the lists the window holds (./view/questions, `questionScreen`):
 * its sentence, and each ready request in its order. A request whose key is
 * the one it was drawn with keeps its section, so a choice, a typed answer
 * and a composition under way stay, and only its head is said anew; any
 * other is drawn again. A request no longer listed goes.
 */
function draw(): void {
  const shown = questionScreen(held.workItems, Date.now());
  sentence.textContent = shown.head;
  empty.hidden = shown.requests.length > 0;
  const sections = shown.requests.map((listed) => {
    const kept = sectionOf(listed.request);
    if (kept && drawn.get(listed.request) === listed.key) {
      const head = kept.querySelector("h2");
      if (head) head.textContent = listed.head;
      return kept;
    }
    drawn.set(listed.request, listed.key);
    return requestElement(listed);
  });
  for (const batch of [...drawn.keys()]) if (!shown.requests.some((listed) => listed.request === batch)) drawn.delete(batch);
  const present = [...requestsPlace.children];
  // The sections are put in place only where one differs, so the keyboard inside one that stays is not taken from it.
  if (present.length !== sections.length || present.some((element, place) => element !== sections[place])) requestsPlace.replaceChildren(...sections);
}

/** A request's section: its head, each of its work items with its open questions, and its foot. */
function requestElement(listed: ScreenRequest): HTMLElement {
  const section = document.createElement("section");
  section.className = "request";
  section.dataset.request = String(listed.request);
  const head = document.createElement("h2");
  head.className = "caption";
  head.textContent = listed.head;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "primary send";
  button.textContent = "Send answers";
  button.addEventListener("click", () => sendAnswers(listed.request));
  const refusal = part("refusal", "");
  refusal.setAttribute("role", "alert");
  const foot = document.createElement("div");
  foot.className = "foot";
  foot.append(refusal, part("hint", SEND_HINT), button);
  section.append(
    head,
    ...listed.workItems.map(({ id, title, issue, questions }) => {
      const item = document.createElement("div");
      item.className = "work-item";
      item.dataset.workItem = String(id);
      const name = document.createElement("h3");
      name.className = "work-item-title";
      // A title and a question's words are plain text, never markup.
      name.append(document.createTextNode(title), ...(issue === "" ? [] : [part("issue", issue)]));
      item.append(name, ...questions.map((question) => questionElement(id, question)));
      return item;
    }),
    foot,
  );
  return section;
}

/** A question of the batch as a park's form draws it: what it asks, who asks, its grounds, each option as a round mark with its words, what it implies and "Default" beside the default, and "Another answer" with its field where the question takes the person's own words. */
function questionElement(workItemId: number, question: BatchQuestionLine): HTMLElement {
  const field = document.createElement("fieldset");
  field.className = "question";
  field.dataset.question = String(question.id);
  const asks = document.createElement("legend");
  asks.className = "asks";
  asks.textContent = question.asks;
  const choice = (value: string, checked: boolean, ...words: HTMLElement[]): HTMLElement => {
    const label = document.createElement("label");
    label.className = "option";
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = `batch-${String(workItemId)}-${String(question.id)}`;
    radio.value = value;
    radio.checked = checked;
    label.append(radio, ...words);
    return label;
  };
  field.append(asks, part("by", question.by), part("grounds", question.grounds), ...question.options.map((option, index) => choice(String(index), index === question.chosen, part("label", option.label), part("default", option.mark), part("implies", option.implies))));
  if (!question.other) return field;
  const other = document.createElement("input");
  other.className = "other-answer";
  other.autocomplete = "off";
  other.setAttribute("aria-label", `Another answer to: ${question.asks}`);
  if (question.options.length > 0) {
    field.append(choice("other", false, part("label", "Another answer")));
    // Words typed as another answer choose it.
    other.addEventListener("input", () => {
      const radio = field.querySelector<HTMLInputElement>('input[type="radio"][value="other"]');
      if (radio) radio.checked = true;
    });
  }
  field.append(other);
  return field;
}

/**
 * Sends the answers of a request as "Send answers" and ⌘Return ask: for each
 * question the option chosen or the words typed as another answer
 * (./view/questions, `batchAnswers`). One request at a time for each: a second press
 * before the daemon has answered sends nothing.
 */
function sendAnswers(batch: number): void {
  const section = sectionOf(batch);
  const listed = questionScreen(held.workItems, Date.now()).requests.find((shown) => shown.request === batch);
  if (!section || !listed || [...sending.values()].includes(batch)) return;
  const fieldOf = (workItemId: number, questionId: number): HTMLElement | null => section.querySelector<HTMLElement>(`.work-item[data-work-item="${String(workItemId)}"] fieldset[data-question="${String(questionId)}"]`);
  const choices = listed.workItems.map(({ id, questions }) =>
    questions.map((question) => {
      const field = fieldOf(id, question.id);
      // A question that names no option has the field alone, whose words are its answer.
      if (!field?.querySelector('input[type="radio"]')) return "other" as const;
      const chosen = field.querySelector<HTMLInputElement>('input[type="radio"]:checked');
      return chosen ? (chosen.value === "other" ? ("other" as const) : Number(chosen.value)) : null;
    }),
  );
  const typed = listed.workItems.map(({ id, questions }) => questions.map((question) => fieldOf(id, question.id)?.querySelector<HTMLInputElement>("input.other-answer")?.value ?? ""));
  const requestId = request();
  sending.set(requestId, batch);
  const button = section.querySelector<HTMLButtonElement>("button.send");
  if (button) button.disabled = true;
  const said = section.querySelector(".refusal");
  if (said) said.textContent = "";
  send({ type: "answerBatch", requestId, request: batch, answers: batchAnswers(listed, choices, typed) });
}

/** The next question after the one given in its request, as the screen orders them, or null where it is the last. */
function nextQuestion(field: Element): Element | null {
  const all = [...(field.closest("section.request")?.querySelectorAll("fieldset.question") ?? [])];
  return all[all.indexOf(field) + 1] ?? null;
}

/** Acts on a key the screen reads (./view/questions, `questionKey`): ⌘Return sends the request the keyboard stands in, and Return in a field or Tab on an option moves to the next question, or to "Send answers" after the last. A key during a composition is left alone. */
function onKey(event: KeyboardEvent): void {
  const target = event.target instanceof HTMLElement ? event.target : null;
  const input = target instanceof HTMLInputElement ? target : null;
  const on = input === null ? null : input.type === "radio" ? (input.value === "other" ? "other" : "option") : input.classList.contains("other-answer") ? "field" : null;
  const act = questionKey({ key: event.key, shift: event.shiftKey, ctrl: event.ctrlKey, alt: event.altKey, meta: event.metaKey, isComposing: event.isComposing, keyCode: event.keyCode }, on, mac);
  if (act === null) return;
  const section = target?.closest<HTMLElement>("section.request") ?? requestsPlace.querySelector<HTMLElement>("section.request");
  if (!section) return;
  event.preventDefault();
  if (act === "send") {
    sendAnswers(Number(section.dataset.request));
    return;
  }
  const field = target?.closest("fieldset.question");
  const next = field ? nextQuestion(field) : null;
  (next ? controlOf(next) : section.querySelector<HTMLElement>("button.send"))?.focus();
}
