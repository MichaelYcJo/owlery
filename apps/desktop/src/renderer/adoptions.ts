// The dialog of a repository's shared workflows and inspector modules: what
// it asks the daemon for when it opens, the repository's copies and own
// files and whether the repository carries the mark it publishes by; the
// search of GitHub it asks for with the words the person types, at the press
// of "Search GitHub" alone; the listing of a source it asks for with the
// address the person types or a result's "List" puts in the field, and the
// count of who uses a source at a GitHub address it asks for once that
// listing answers; the plan it asks for at a press of an adoption or an
// update, and the commit it sends with the stamp of the plan it shows; and
// the mark it asks the daemon to set once the person confirmed what the
// setting does. What it says is ./view/adoptions's `adoptionsDialog`.
import type { AdoptionPlan, Adoptions, PublishMark, SharedSearch, SourceListing, SourceUsers } from "../shared/protocol-adoption";
import { byId, codeNodes, request, send, withCode } from "./shared";
import { keepKeyboard } from "./keyboard";
import { adoptionsDialog, asksCount, type AdoptionsState, type Answered, type EntryOffer, type MarkedLine, type SharedEntry } from "./view/adoptions";
import { type Asking, repositoryOf, waiting, opened, ask } from "./dialog";
import { drawWhereChanged } from "./dialog-lists";
import { sameValues } from "./view/removal";
import { recordsOf } from "./view/repository";

export const adoptionsDialogElement = byId<HTMLDialogElement>("adoptions-dialog");
const addressField = byId<HTMLInputElement>("adoptions-address");
const wordsField = byId<HTMLInputElement>("adoptions-words");
// The daemon's refusal of a commit names its paths between backticks, as its plans do.
const ADOPTIONS: Asking = { dialog: adoptionsDialogElement, error: byId("adoptions-error"), button: byId<HTMLButtonElement>("adoptions-submit"), code: true };

/** What the dialog holds when it opens, before the daemon answers anything. */
const OPENED: AdoptionsState = { adoptions: null, address: "", listing: null, listingAsked: false, plan: null, words: "", search: null, searchAsked: false, users: null, usersAsked: false, mark: null, marking: null };

// The repository the dialog is open on, what it holds, and the request each answer it waits on carries. An answer to an earlier request, or to one of a dialog that closed since, is let go.
let repositoryId: number | undefined;
let state: AdoptionsState = OPENED;
let adoptionsRequest: number | undefined;
let listingRequest: number | undefined;
let planRequest: number | undefined;
let searchRequest: number | undefined;
let usersRequest: number | undefined;
let markRequest: number | undefined;
let settingRequest: number | undefined;
// The offers the entries drawn last carry, by the index each entry's button names, and what the lists were last drawn from, or nothing since the dialog opened.
let offers: EntryOffer[] = [];
let listsDrawnFrom: readonly unknown[] | undefined;

/** An entry's part: its title, each line of what it holds, its sentence, and the button of its offer, which names the offer's index. */
function entryPart(entry: SharedEntry): HTMLLIElement {
  const item = document.createElement("li");
  item.append(withCode("name", entry.title));
  for (const line of entry.lines) item.append(withCode("detail", line));
  if (entry.failed != null) item.append(withCode("failed", entry.failed));
  if (entry.says !== "") item.append(withCode("why", entry.says));
  if (entry.offer !== null) {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet offer", textContent: entry.offer.label });
    button.dataset.offer = String(offers.length);
    // The offer's index says where it stands, and moves with the lists, so the keyboard keeps to what the offer names (./keyboard).
    button.dataset.keyboard = entry.offer.offer === "list" ? `list ${entry.offer.address}` : JSON.stringify([entry.offer.offer, entry.offer.address, entry.offer.kind, entry.offer.name]);
    offers.push(entry.offer);
    item.append(button);
  }
  return item;
}

/** Draws one of the dialog's lists of entries, with the keyboard on the offer it was on (./keyboard). Each list is a place of its own, since two of them can offer the same. */
function drawEntries(id: string, entries: readonly SharedEntry[]): void {
  const list = byId(id);
  keepKeyboard(list, () => list.replaceChildren(...entries.map(entryPart)));
}

/** A file's marked lines, each in a part of its own whose class names its mark. */
function linesPart(lines: readonly MarkedLine[]): HTMLPreElement {
  const text = document.createElement("pre");
  text.append(
    ...lines.map(({ mark, text: line }) => {
      const part = document.createElement("span");
      part.className = mark === "+" ? "added" : mark === "-" ? "removed" : "kept";
      part.textContent = `${mark} ${line}\n`;
      return part;
    }),
  );
  return text;
}

/**
 * Draws the dialog from what it holds, in the words of ./view/adoptions's
 * `adoptionsDialog`: its lists, or the plan the person asked to read. It
 * closes the dialog where the window's lists no longer hold the repository.
 * A list is drawn anew only where what it is drawn from changed, so it
 * keeps its scroll. A closed dialog draws nothing, as at an answer that
 * comes between its closing and the event of its close.
 */
export function showAdoptions(): void {
  if (!adoptionsDialogElement.open) return;
  const repository = repositoryOf(repositoryId);
  if (!repository) {
    adoptionsDialogElement.close();
    return;
  }
  const words = adoptionsDialog(repository, state);
  // A sentence's runs between backticks are drawn as code, as the inspection sheet draws them.
  const say = (id: string, text: string): void => {
    byId(id).replaceChildren(...codeNodes(text));
    byId(id).hidden = text === "";
  };
  byId("adoptions-head").textContent = words.head;
  byId("adoptions-scope").textContent = words.scope;
  byId("adoptions-browse").hidden = words.plan !== null;
  byId("adoptions-plan").hidden = words.plan === null;
  // The lists are drawn anew only where what they are drawn from changed, and the offers are named anew with them, in the order the lists hold them.
  const listsFrom = [state.adoptions, state.listing, state.listingAsked, state.search, state.searchAsked, state.users, state.usersAsked, state.mark];
  if (listsDrawnFrom === undefined || !sameValues(listsDrawnFrom, listsFrom)) {
    listsDrawnFrom = listsFrom;
    offers = [];
    byId("adoptions-copies-head").textContent = words.copies.head;
    say("adoptions-copies-says", words.copies.says);
    drawEntries("adoptions-copies-list", words.copies.entries);
    say("adoptions-search-says", words.search.says);
    say("adoptions-search-refused", words.search.refused);
    drawEntries("adoptions-found", words.search.entries);
    say("adoptions-read", words.source.read);
    say("adoptions-refused", words.source.refused);
    drawEntries("adoptions-listed", words.source.entries);
    byId("adoptions-own-head").textContent = words.own.head;
    say("adoptions-own-address", words.own.address);
    say("adoptions-own-says", words.own.says);
    drawEntries("adoptions-own-list", words.own.entries);
  }
  byId("adoptions-words-name").textContent = words.search.label;
  wordsField.placeholder = words.search.placeholder;
  if (wordsField.value !== state.words) wordsField.value = state.words;
  const search = byId<HTMLButtonElement>("adoptions-search");
  search.textContent = words.search.button.label;
  search.disabled = !words.search.button.enabled;
  // The mark's part is drawn at each draw: it holds no list to keep the scroll of.
  const mark = words.own.mark;
  say("adoptions-mark-says", mark.says);
  say("adoptions-mark-refused", mark.refused);
  byId("adoptions-mark-offer").hidden = mark.offer === null;
  byId("adoptions-mark-offer").textContent = mark.offer ?? "";
  byId("adoptions-mark-confirm").hidden = mark.confirm === null;
  if (mark.confirm !== null) {
    byId("adoptions-mark-confirm-says").replaceChildren(...codeNodes(mark.confirm.says));
    byId("adoptions-mark-cancel").textContent = mark.confirm.cancel;
    const submit = byId<HTMLButtonElement>("adoptions-mark-submit");
    submit.textContent = mark.confirm.submit.label;
    submit.disabled = !mark.confirm.submit.enabled;
  }
  byId("adoptions-address-name").textContent = words.source.label;
  addressField.placeholder = words.source.placeholder;
  if (addressField.value !== state.address) addressField.value = state.address;
  const list = byId<HTMLButtonElement>("adoptions-list");
  list.textContent = words.source.list.label;
  list.disabled = !words.source.list.enabled;
  const plan = words.plan;
  if (plan !== null) {
    byId("adoptions-plan-head").replaceChildren(...codeNodes(plan.head));
    say("adoptions-plan-source", plan.source);
    say("adoptions-plan-commit", plan.commit);
    say("adoptions-plan-blocked", plan.blocked);
    drawWhereChanged(byId("adoptions-plan-files"), [state.plan?.answer], () =>
      plan.files.map((file) => {
        const part = document.createElement("section");
        part.append(Object.assign(document.createElement("span"), { className: "path", textContent: file.path }), Object.assign(document.createElement("p"), { className: "says", textContent: file.says }));
        if (file.lines !== null) part.append(linesPart(file.lines));
        return part;
      }),
    );
  }
  byId("adoptions-back").hidden = plan === null;
  byId("adoptions-back").textContent = words.back;
  byId("adoptions-close").textContent = words.close;
  ADOPTIONS.button.hidden = plan === null;
  ADOPTIONS.button.textContent = plan?.submit.label ?? "";
  ADOPTIONS.button.disabled = plan === null || !plan.submit.enabled || waiting(ADOPTIONS);
}

/** Asks the daemon for the repository's own files and its copies, each with its state against its source. */
function askAdoptions(): void {
  if (repositoryId === undefined) return;
  adoptionsRequest = request();
  state = { ...state, adoptions: null };
  send({ type: "readAdoptions", requestId: adoptionsRequest, id: repositoryId });
}

/** Asks the daemon what the source at the address the field holds lists. The count of an earlier listing is let go with it. */
function askListing(): void {
  const address = state.address.trim();
  if (repositoryId === undefined || address === "") return;
  listingRequest = request();
  usersRequest = undefined;
  state = { ...state, listing: null, listingAsked: true, users: null, usersAsked: false };
  send({ type: "listSource", requestId: listingRequest, id: repositoryId, address });
  showAdoptions();
}

/** Asks the daemon to search GitHub for the repositories that carry the mark and match the words the field holds, none among them. A search asked while an earlier one runs replaces it. */
function askSearch(): void {
  if (repositoryId === undefined) return;
  searchRequest = request();
  state = { ...state, search: null, searchAsked: true };
  send({ type: "searchShared", requestId: searchRequest, id: repositoryId, words: state.words });
  showAdoptions();
}

/** Asks the daemon who uses the source a listing read, where the listing holds a workflow or module and its address is on GitHub, the only host the count reads. A closed dialog asks nothing. */
function askUsers(listing: SourceListing): void {
  if (repositoryId === undefined || !adoptionsDialogElement.open || !asksCount(listing)) return;
  usersRequest = request();
  state = { ...state, users: null, usersAsked: true };
  send({ type: "countUsers", requestId: usersRequest, id: repositoryId, address: listing.address });
}

/** Asks the daemon whether the repository carries the mark, which it reads only where the repository offers one. */
function askMark(): void {
  if (repositoryId === undefined) return;
  markRequest = request();
  state = { ...state, mark: null };
  send({ type: "readMark", requestId: markRequest, id: repositoryId });
}

/** Asks the daemon to set the mark the person confirmed. A second press waits for the first one's answer. */
function setMark(): void {
  if (repositoryId === undefined || state.marking !== "confirm") return;
  settingRequest = request();
  state = { ...state, marking: "setting" };
  send({ type: "setMark", requestId: settingRequest, id: repositoryId });
  showAdoptions();
}

/** Asks the daemon for the plan of the offer the dialog shows, anew, as a refusal of its commit asks: the repository or the source may have moved since. */
export function askAdoptionPlan(): void {
  const shown = state.plan;
  if (repositoryId === undefined || shown === null) return;
  planRequest = request();
  state = { ...state, plan: { offer: shown.offer, answer: null } };
  const { address, kind, name } = shown.offer;
  send({ type: "planAdoption", requestId: planRequest, id: repositoryId, address, kind, name });
  showAdoptions();
}

/** Whether the dialog shows a plan, which a refusal of its commit reads anew. */
export function showsAdoptionPlan(): boolean {
  return adoptionsDialogElement.open && state.plan !== null;
}

/** Takes the daemon's answer about the repository, or its refusal. It answers whether the answer was the dialog's. */
export function takeAdoptions(requestId: number, answer: Answered<Adoptions>): boolean {
  if (requestId !== adoptionsRequest) return false;
  adoptionsRequest = undefined;
  state = { ...state, adoptions: answer };
  showAdoptions();
  return true;
}

/** Takes the daemon's listing of a source, or its refusal, and asks who uses the source it read. It answers whether the answer was the dialog's. */
export function takeSourceListing(requestId: number, answer: Answered<SourceListing>): boolean {
  if (requestId !== listingRequest) return false;
  listingRequest = undefined;
  state = { ...state, listing: answer };
  if (!("error" in answer)) askUsers(answer);
  showAdoptions();
  return true;
}

/** Takes GitHub's answer to the dialog's search, or its refusal. It answers whether the answer was the dialog's. */
export function takeSharedFound(requestId: number, answer: Answered<SharedSearch>): boolean {
  if (requestId !== searchRequest) return false;
  searchRequest = undefined;
  state = { ...state, search: answer };
  showAdoptions();
  return true;
}

/** Takes GitHub's count of who uses the source the dialog lists, or its refusal. It answers whether the answer was the dialog's. */
export function takeSourceUsers(requestId: number, answer: Answered<SourceUsers>): boolean {
  if (requestId !== usersRequest) return false;
  usersRequest = undefined;
  state = { ...state, users: answer };
  showAdoptions();
  return true;
}

/** Takes the daemon's answer about the repository's mark, read when the dialog opens or after its setting, or the refusal of either. A refused setting leaves the mark as it was read, and says why. It answers whether the answer was the dialog's. */
export function takePublishMark(requestId: number, answer: Answered<{ mark: PublishMark | null }>): boolean {
  if (requestId === markRequest) {
    markRequest = undefined;
    state = { ...state, mark: answer };
  } else if (requestId === settingRequest) {
    settingRequest = undefined;
    state = "error" in answer ? { ...state, marking: answer } : { ...state, mark: answer, marking: null };
  } else return false;
  showAdoptions();
  return true;
}

/** Takes the daemon's plan of an adoption or an update, or its refusal. It answers whether the answer was the dialog's. */
export function takeAdoptionPlan(requestId: number, answer: Answered<AdoptionPlan>): boolean {
  if (requestId !== planRequest) return false;
  planRequest = undefined;
  if (state.plan !== null) state = { ...state, plan: { offer: state.plan.offer, answer } };
  showAdoptions();
  return true;
}

/** Takes the daemon's refusal of a request of the dialog's that reads or asks GitHub: the repository, a listing, a plan, a search, a count, or the mark's read or setting. It answers whether the dialog took it. A closed dialog takes none, also before the event of its close came, so the status line says the refusal. */
export function takeAdoptionsRefusal(requestId: number, said: string): boolean {
  if (!adoptionsDialogElement.open) return false;
  const refusal = { error: said };
  return takeAdoptions(requestId, refusal) || takeSourceListing(requestId, refusal) || takeAdoptionPlan(requestId, refusal) || takeSharedFound(requestId, refusal) || takeSourceUsers(requestId, refusal) || takePublishMark(requestId, refusal);
}

/** Opens the dialog on a repository, with the keyboard in the field of a source's address, and asks the daemon what the repository holds and whether it carries the mark. A repository with no records root has no such dialog. */
export function openAdoptions(id: number): void {
  const repository = repositoryOf(id);
  if (!repository || recordsOf(repository)?.root == null || !opened(ADOPTIONS)) return;
  repositoryId = id;
  state = OPENED;
  forgetRequests();
  listsDrawnFrom = undefined;
  askAdoptions();
  askMark();
  showAdoptions();
  addressField.focus();
}

/** Lets go of every request the dialog waits on, so an answer to one is taken by no part of it. */
function forgetRequests(): void {
  adoptionsRequest = undefined;
  listingRequest = undefined;
  planRequest = undefined;
  searchRequest = undefined;
  usersRequest = undefined;
  markRequest = undefined;
  settingRequest = undefined;
}

/** Sends the commit of the plan the dialog shows, with its stamp, so the daemon writes what the person read and nothing else. The daemon's `done` closes the dialog. */
function adopt(): void {
  const id = repositoryId;
  const shown = state.plan;
  const answer = shown?.answer ?? null;
  if (id === undefined || shown === null || answer === null || "error" in answer || ADOPTIONS.button.disabled) return;
  const { address, kind, name } = shown.offer;
  ask(ADOPTIONS, (requestId) => ({ type: "adopt", requestId, id, address, kind, name, stamp: answer.stamp }));
}

/** Wires the field and the buttons of the dialog. */
export function initAdoptions(): void {
  byId("adoptions-close").addEventListener("click", () => adoptionsDialogElement.close());
  addressField.addEventListener("input", () => {
    state = { ...state, address: addressField.value };
    showAdoptions();
  });
  wordsField.addEventListener("input", () => {
    state = { ...state, words: wordsField.value };
  });
  wordsField.addEventListener("keydown", (event) => {
    // Return in the field of words presses "Search GitHub", whatever the state of "List", the form's one submit button; the Return that ends an input method's composition is the input method's.
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    if (state.plan === null) askSearch();
  });
  byId<HTMLFormElement>("adoptions-form").addEventListener("submit", (event) => {
    event.preventDefault();
    // The keyboard's Return in the field of an address lists the source; the plan's button commits.
    if (state.plan !== null) return;
    askListing();
  });
  byId("adoptions-search").addEventListener("click", askSearch);
  byId("adoptions-lists").addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button.offer");
    const offer = button === null ? undefined : offers[Number(button.dataset.offer)];
    if (offer === undefined) return;
    // A result's "List" puts its address in the field and lists it, as a press of "List" there does.
    if (offer.offer === "list") {
      state = { ...state, address: offer.address };
      askListing();
      addressField.focus();
      return;
    }
    state = { ...state, plan: { offer, answer: null } };
    askAdoptionPlan();
    byId("adoptions-back").focus();
  });
  byId("adoptions-mark-offer").addEventListener("click", () => {
    state = { ...state, marking: "confirm" };
    showAdoptions();
    byId("adoptions-mark-cancel").focus();
  });
  byId("adoptions-mark-cancel").addEventListener("click", () => {
    // A setting already sent is not let go: its answer shows the mark as GitHub then holds it.
    state = { ...state, marking: null };
    showAdoptions();
    byId("adoptions-mark-offer").focus();
  });
  byId("adoptions-mark-submit").addEventListener("click", setMark);
  byId("adoptions-back").addEventListener("click", () => {
    planRequest = undefined;
    state = { ...state, plan: null };
    ADOPTIONS.error.textContent = "";
    showAdoptions();
    addressField.focus();
  });
  ADOPTIONS.button.addEventListener("click", adopt);
  adoptionsDialogElement.addEventListener("close", () => {
    if (adoptionsDialogElement.open) return;
    repositoryId = undefined;
    forgetRequests();
  });
}
