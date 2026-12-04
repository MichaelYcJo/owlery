// The dialog of a repository's shared workflows and inspector modules: what
// it asks the daemon for when it opens, the listing of a source it asks for
// with the address the person types, the plan it asks for at a press of an
// adoption or an update, and the commit it sends with the stamp of the plan
// it shows. What it says is ./view/adoptions's `adoptionsDialog`.
import type { AdoptionPlan, Adoptions, SourceListing } from "../shared/protocol-adoption";
import { byId, codeNodes, request, send, withCode } from "./shared";
import { adoptionsDialog, type AdoptionsState, type Answered, type MarkedLine, type Offer, type SharedEntry } from "./view/adoptions";
import { type Asking, repositoryOf, waiting, opened, ask } from "./dialog";
import { drawWhereChanged } from "./dialog-lists";
import { sameValues } from "./view/removal";
import { recordsOf } from "./view/repository";

export const adoptionsDialogElement = byId<HTMLDialogElement>("adoptions-dialog");
const addressField = byId<HTMLInputElement>("adoptions-address");
// The daemon's refusal of a commit names its paths between backticks, as its plans do.
const ADOPTIONS: Asking = { dialog: adoptionsDialogElement, error: byId("adoptions-error"), button: byId<HTMLButtonElement>("adoptions-submit"), code: true };

// The repository the dialog is open on, what it holds, and the request each answer it waits on carries. An answer to an earlier request, or to one of a dialog that closed since, is let go.
let repositoryId: number | undefined;
let state: AdoptionsState = { adoptions: null, address: "", listing: null, listingAsked: false, plan: null };
let adoptionsRequest: number | undefined;
let listingRequest: number | undefined;
let planRequest: number | undefined;
// The offers the entries drawn last carry, by the index each entry's button names, and what the lists were last drawn from, or nothing since the dialog opened.
let offers: Offer[] = [];
let listsDrawnFrom: readonly unknown[] | undefined;

/** An entry's part: its title, each line of what it holds, its sentence, and the button of its offer, which names the offer's index. */
function entryPart(entry: SharedEntry): HTMLLIElement {
  const item = document.createElement("li");
  item.append(withCode("name", entry.title));
  for (const line of entry.lines) item.append(withCode("detail", line));
  if (entry.says !== "") item.append(withCode("why", entry.says));
  if (entry.offer !== null) {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "quiet offer", textContent: entry.offer.label });
    button.dataset.offer = String(offers.length);
    offers.push(entry.offer);
    item.append(button);
  }
  return item;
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
 * keeps its scroll.
 */
export function showAdoptions(): void {
  const repository = repositoryOf(repositoryId);
  if (!repository) {
    if (adoptionsDialogElement.open) adoptionsDialogElement.close();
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
  const listsFrom = [state.adoptions, state.listing, state.listingAsked];
  if (listsDrawnFrom === undefined || !sameValues(listsDrawnFrom, listsFrom)) {
    listsDrawnFrom = listsFrom;
    offers = [];
    byId("adoptions-copies-head").textContent = words.copies.head;
    say("adoptions-copies-says", words.copies.says);
    byId("adoptions-copies-list").replaceChildren(...words.copies.entries.map(entryPart));
    say("adoptions-read", words.source.read);
    say("adoptions-refused", words.source.refused);
    byId("adoptions-listed").replaceChildren(...words.source.entries.map(entryPart));
    byId("adoptions-own-head").textContent = words.own.head;
    say("adoptions-own-address", words.own.address);
    say("adoptions-own-says", words.own.says);
    byId("adoptions-own-list").replaceChildren(...words.own.entries.map(entryPart));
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

/** Asks the daemon what the source at the address the field holds lists. */
function askListing(): void {
  const address = state.address.trim();
  if (repositoryId === undefined || address === "") return;
  listingRequest = request();
  state = { ...state, listing: null, listingAsked: true };
  send({ type: "listSource", requestId: listingRequest, id: repositoryId, address });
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

/** Takes the daemon's listing of a source, or its refusal. It answers whether the answer was the dialog's. */
export function takeSourceListing(requestId: number, answer: Answered<SourceListing>): boolean {
  if (requestId !== listingRequest) return false;
  listingRequest = undefined;
  state = { ...state, listing: answer };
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

/** Takes the daemon's refusal of a request of the dialog's that reads: the repository, a listing or a plan. It answers whether the request was the dialog's. */
export function takeAdoptionsRefusal(requestId: number, said: string): boolean {
  return takeAdoptions(requestId, { error: said }) || takeSourceListing(requestId, { error: said }) || takeAdoptionPlan(requestId, { error: said });
}

/** Opens the dialog on a repository, with the keyboard in the field of a source's address, and asks the daemon what the repository holds. A repository with no records root has no such dialog. */
export function openAdoptions(id: number): void {
  const repository = repositoryOf(id);
  if (!repository || recordsOf(repository)?.root == null || !opened(ADOPTIONS)) return;
  repositoryId = id;
  state = { adoptions: null, address: "", listing: null, listingAsked: false, plan: null };
  listingRequest = undefined;
  planRequest = undefined;
  listsDrawnFrom = undefined;
  askAdoptions();
  showAdoptions();
  addressField.focus();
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
  byId<HTMLFormElement>("adoptions-form").addEventListener("submit", (event) => {
    event.preventDefault();
    // The keyboard's Return in the field lists the source; the plan's button commits.
    if (state.plan === null) askListing();
  });
  byId("adoptions-lists").addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button.offer");
    const offer = button === null ? undefined : offers[Number(button.dataset.offer)];
    if (offer === undefined) return;
    state = { ...state, plan: { offer, answer: null } };
    askAdoptionPlan();
    byId("adoptions-back").focus();
  });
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
    adoptionsRequest = undefined;
    listingRequest = undefined;
    planRequest = undefined;
  });
}
