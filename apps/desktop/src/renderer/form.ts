// The "New work item" form: its fields, the plan and the fetch of a base it
// asks the daemon for, its choice to register a repository alone, and what
// it takes of the daemon's answers to its creation, its hand-over and its
// registration. What it says and decides is a function of ./view/form and
// ./view/route, and its "Issue" field is ./issue-field.
import { generateName } from "../shared/names";
import { type DestinationChoice, ROUTE_OPTIONS, type RouteName } from "../shared/protocol-route";
import type { Repository } from "../shared/protocol-repository";
import { byId, held, request, send } from "./shared";
import { tell } from "./sidebar";
import { agentKind, asksFetch, BASE_ANSWER_MS, baseKey, baseMenu, baseSays, branchMenu, lateSays, PLAN_AWAITED, planAnswer, HAND_OVER_OPTION, pickedForm, planLine, REGISTER_ONLY_SAYS, registerFields, shownSetup, workItemFields, unanswered, type BaseAnswer, type BaseChoice, type BranchChoice, type BranchOption, type FormPlan } from "./view/form";
import { type PlanAnswered } from "./view/plan";
import { lacksRecords, registered } from "./view/records";
import { recordsOf } from "./view/repository";
import { routeFields, routeModelsSays, routeOf } from "./view/route";
import { approvesField, ASK_SAYS, type CommandMark, setupAsk, type SetupAsk } from "./view/setup-approval";
import { shownText } from "./view/shown-command";
import { ASK_OPTION, ASK_REFUSAL, KEEP_FAILED, openAt, openStays, openWords, refusedForQuestion, toKeep, type OpenMode } from "./view/create-choice";
import { issueField } from "./issue-field";
import { startSize } from "./stage";
import { type Asking, forget, PLAN_WAIT_MS, ask, answered, repositoryOf } from "./dialog";
import { frontDraws } from "./draws";
import { openRecords } from "./records";

// The request the "New work item" form is waiting on.
export let formRequest: number | undefined;
// The name the window generated when the form last opened. It names the work item where the name field leaves no letter or digit to name it by.
let formName = "";
// The form's latest plan: its request, the repository's text it was asked for, and what the daemon answered, or null until it answers. A daemon of an earlier build never answers.
let planRequest: number | undefined;
let planRepo = "";
let formPlan: FormPlan | null = null;
// The plans the daemon has not answered, so the error of one a later plan overtook stays out of the status line.
const plansAsked = new Set<number>();
// The base the person chose in the menu since the form opened.
let baseChoice: BaseChoice | null = null;
// The branch the person picked in the "Branch" menu since the form opened.
let branchChoice: BranchChoice | null = null;
let planTimer: ReturnType<typeof setTimeout> | undefined;
// The bases the form asked the daemon to fetch since it opened, each under its `baseKey`: the base, the request, and what the form holds of the fetch, null once the wait for an answer has passed with none.
const baseAnswers = new Map<string, { base: string; requestId: number; answer: BaseAnswer | null }>();
// The fetches the daemon has not answered, of this opening and of the ones before, so the refusal of one stays out of the status line.
const basesAsked = new Set<number>();
// The waits for the answers of this opening's fetches.
const baseTimers = new Set<ReturnType<typeof setTimeout>>();
// The key of the base the person pressed Create with, and what the status line says, once the creation is answered, of a fetch of that base that was answered after the press.
let createdBase: string | undefined;
export let createdSays = "";
export const workItemDialog = byId<HTMLDialogElement>("work-item-dialog");
const workItemForm = byId<HTMLFormElement>("work-item-form");
const repoField = byId<HTMLInputElement>("work-item-repo");
const titleField = byId<HTMLInputElement>("work-item-title");
const titleFieldPlace = byId("work-item-title-field");
const kindFieldPlace = byId("work-item-kind-field");
const planPlace = byId("work-item-plan");
const branchPlace = byId("work-item-branch");
const worktreePlace = byId("work-item-worktree");
const warningPlace = byId("work-item-warning");
const setupPlace = byId("work-item-setup");
const approveField = byId("work-item-approve-field");
const approveBox = byId<HTMLInputElement>("work-item-approve");
const approveCommand = byId("work-item-approve-command");
const baseField = byId<HTMLSelectElement>("work-item-base");
const baseStatePlace = byId("work-item-base-state");
const branchFieldPlace = byId("work-item-branch-field");
const branchField = byId<HTMLSelectElement>("work-item-branch-menu");
export const kindField = byId<HTMLSelectElement>("work-item-kind");
const kindHint = byId("work-item-kind-hint");
const kindRemembered = byId("work-item-kind-remembered");
const rememberField = byId("work-item-remember-field");
const rememberBox = byId<HTMLInputElement>("work-item-remember");
const routeFieldsPlace = byId("work-item-route-fields");
const routeField = byId<HTMLSelectElement>("work-item-route");
const routeHint = byId("work-item-route-hint");
const routeModels = byId("work-item-route-models");
const destinationFieldPlace = byId("work-item-destination-field");
const destinationField = byId<HTMLSelectElement>("work-item-destination");
const destinationHint = byId("work-item-destination-hint");
const formError = byId("work-item-error");
const createButton = byId<HTMLButtonElement>("work-item-create");
const registerOnly = byId<HTMLInputElement>("work-item-register-only");
// What "Open" is doing in this opening (./view/create-choice, `OpenMode`), and the choice the main process kept, read when the form opened, which a pick of one issue applies or asks about.
let openMode: OpenMode = "free";
let remembered: string | null = null;
// Where the read of the remembered choice stands for this opening: `read` once the main process answered, `picked` where a pick of one issue came before its answer and is applied again when it comes.
let readState: "waiting" | "picked" | "read" = "read";
// The form's "Issue" field (./issue-field): a pick of one issue fills the name, and "Open" stands on the question or on the remembered choice, which the hand-over's sentence and the choice's hide the name and the branch for (./view/create-choice, `openAt`). The place under the name says that the creation makes the branch with the issue's record. Two issues or more hide the name, the branch and the kind of pane (./view/form, `pickedForm`).
export const issues = issueField({
  repo: () => repoField.value,
  recordsLacking: () => {
    const repository = held.repositories.find((listed) => listed.folder === repoField.value.trim());
    return repository !== undefined && recordsOf(repository)?.root === null;
  },
  carriers: () => [...held.workItems, ...held.archived],
  picked: (rows) => {
    const [row] = rows;
    if (rows.length === 1 && row !== undefined) {
      titleField.value = row.title;
      askPlanSoon();
    }
    // One issue picked asks what Create does, or uses the choice the person asked the app to remember.
    showFormMode(rows.length === 1);
  },
});
const FORM: Asking = { dialog: workItemDialog, error: formError, button: createButton };
// The registration the form waits on, with the folder it named and the repositories the lists held when it was sent, since the `inbox` that carries the one it adds can come before its answer is taken, as during a press held in the window (./answers), and the registration whose repository the lists did not hold when it was answered, with the repositories they held then and the time until which the `inbox` that follows the answer is awaited: that `inbox` lists the repository, and an answer that changed nothing is followed by none.
let registering: { requestId: number; folder: string; before: readonly Repository[] } | undefined;
let registeredLate: { folder: string; before: readonly Repository[]; until: number } | undefined;
// How long after a registration's answer an `inbox` is read as the one that follows it. The daemon sends the two one after the other.
const REGISTERED_WAIT_MS = 1000;
/** The route and the destination the person chose in this opening of the "New work item" form. */
let routeChoice: RouteName = "whole";
let destinationChoice: DestinationChoice | null = "pull-request";
/** The command the person ticked or cleared the form's box of in this opening, or null before a press of it. */
let commandMark: CommandMark | null = null;

/** Opens the dialog of the records place for the repository a registration was answered for, where it lacks a part of the place: the one the lists gained since `before`, or the one at the folder typed. Where they hold neither, the `inbox` that follows the answer lists the one the daemon added, and `takeLateRegistration` opens the dialog then. */
function afterRegistration(folder: string, before: readonly Repository[]): void {
  const found = registered(folder, before, held.repositories);
  if (!found) registeredLate = { folder, before: held.repositories, until: Date.now() + REGISTERED_WAIT_MS };
  else openLacking(found.id);
}

/** Opens the dialog of the records place on a repository once no press is held (./draws), where the lists hold it then and it lacks a part of the place. */
function openLacking(repositoryId: number): void {
  frontDraws.draw(() => {
    const repository = repositoryOf(repositoryId);
    if (repository !== undefined && lacksRecords(repository)) openRecords(repositoryId);
  });
}

/** What the form shows for the issues it holds picked, the choice "Open" holds and the route "Route" holds where it stands (./view/form, `pickedForm`). With "Register the repository only" taken, no issue counts. */
function formPick(): ReturnType<typeof pickedForm> {
  const fields = formRoute();
  return pickedForm(registerOnly.checked ? 0 : issues.picked().length, kindField.value, fields.shown ? fields.route : null);
}

/**
 * Draws the form's "Open": the kinds of pane, `HAND_OVER_OPTION` after them
 * where the form offers it (`formPick`), and the question `ASK_OPTION` first
 * while the form asks, with the sentences and the box under the field that
 * `openWords` gives. `choose` is a change of the pick that leaves one issue
 * picked: "Open" then stands on the question or the remembered choice
 * (`openAt`) where the form offers the hand-over. Otherwise the field keeps
 * its choice where it still offers it, and gives way to the kind of pane the
 * form prefers where it does not.
 */
function showOpen(choose: boolean): ReturnType<typeof pickedForm> {
  const { offers } = formPick();
  const preferred = agentKind(held.paneKinds) ?? held.paneKinds[0]?.kind ?? "";
  let wanted = kindField.value;
  if (choose) {
    const at = openAt(offers, remembered, held.paneKinds);
    if (readState === "waiting") readState = "picked";
    openMode = at.mode;
    wanted = at.value ?? wanted;
    rememberBox.checked = false;
  }
  openMode = openStays(openMode, offers, wanted, remembered, held.paneKinds);
  const asks = openMode === "asks";
  kindField.replaceChildren(...(asks ? [new Option(ASK_OPTION.label, ASK_OPTION.value)] : []), ...held.paneKinds.map(({ kind, label }) => new Option(label, kind)), ...(offers ? [new Option(HAND_OVER_OPTION.label, HAND_OVER_OPTION.value)] : []));
  kindField.value = [...kindField.options].some((option) => option.value === wanted) ? wanted : preferred;
  // The question cannot be chosen back once another option is chosen.
  const question = [...kindField.options].find((option) => option.value === ASK_OPTION.value);
  if (question) question.disabled = kindField.value !== ASK_OPTION.value;
  const form = formPick();
  const words = openWords(openMode, kindField.value, form.handsOver && !form.several);
  kindHint.textContent = words.hint;
  kindHint.hidden = words.hint === "";
  kindRemembered.textContent = words.remembered;
  kindRemembered.hidden = words.remembered === "";
  rememberField.hidden = !words.box;
  return form;
}

/** Draws the form as its choice "Register the repository only", its issues picked and its choice in "Open" have it: with the registration taken, the name, the base and the kind of pane are off, the form shows no plan, and its button reads "Register"; with the issues handed over, the name is hidden, and with two or more, "Open" too. `choose` is a pick of one issue, which has "Open" ask or use the remembered choice (`showOpen`). */
function showFormMode(choose = false): void {
  const only = registerOnly.checked;
  titleField.disabled = only;
  kindField.disabled = only;
  issues.disable(only);
  const form = showOpen(choose);
  titleFieldPlace.hidden = form.handsOver;
  kindFieldPlace.hidden = form.several;
  createButton.textContent = only ? "Register" : form.create;
  showPlan();
}

/** Opens the "New work item" form, with `folder` as its repository where one is given. Before the daemon's `ready` the form has no kind of pane to offer, so it does not open. */
export function openWorkItemForm(folder?: string): void {
  if (!held.ready || workItemDialog.open) return;
  // The folder stays from the last time, because the next work item is often of the same repository.
  if (folder !== undefined) repoField.value = folder;
  titleField.value = "";
  formName = generateName();
  titleField.placeholder = formName;
  // Each opening starts from the repository's default base, with no branch picked and from no answer, and creates a work item.
  baseChoice = null;
  branchChoice = null;
  formPlan = null;
  // Each opening asks about a command that is not approved with its box clear.
  commandMark = null;
  forgetBases();
  formError.textContent = "";
  createButton.disabled = false;
  forget(workItemDialog);
  registerOnly.checked = false;
  // Each opening lists the issues again, once the field has the focus.
  issues.reset();
  // Each opening starts from the whole Owl Chain and the pull request.
  routeChoice = "whole";
  destinationChoice = "pull-request";
  openMode = "free";
  rememberBox.checked = false;
  // The choice is read from the main process's file at each opening, so the form a pick of one issue asks or answers in is the one the file says now. The form opens at once, and a pick that comes before the answer is applied again when it comes.
  remembered = null;
  readState = "waiting";
  void window.owlery
    .createChoice()
    .catch(() => null)
    .then((kept) => {
      const again = readState === "picked";
      readState = "read";
      remembered = kept;
      if (again && workItemDialog.open) showFormMode(true);
    });
  showFormMode();
  workItemDialog.showModal();
  (repoField.value ? titleField : repoField).focus();
  askPlan();
}

/** A group of a menu of the form: its label over its options, or nothing where it holds none. */
function optionGroup(label: string, options: readonly HTMLOptionElement[]): HTMLOptGroupElement[] {
  if (options.length === 0) return [];
  const element = document.createElement("optgroup");
  element.label = label;
  element.append(...options);
  return [element];
}

/** The form's question about the repository's setup command as it stands now (./view/setup-approval, `setupAsk`). A form that only registers the repository asks none. */
function formAsk(): SetupAsk {
  return setupAsk(registerOnly.checked ? null : formPlan, repoField.value, commandMark);
}

/** Draws the form's question about the repository's setup command: the box, the command whole under it, and what it does. */
function showAsk(): void {
  const asked = formAsk();
  approveField.hidden = !asked.shown;
  approveBox.checked = asked.ticked;
  byId("work-item-approve-length").textContent = asked.length;
  const command = shownText(asked.command);
  if (approveCommand.textContent !== command) approveCommand.textContent = command;
}

/** Draws what the form holds of its plan: what the creation does of the branch, the folder, the setup and the warning of the room the worktree would take under the name, or the plan's error in their place, the menu of bases and the "Branch" menu. Where the form registers a repository alone, it shows none of the plan and both menus are off. */
function showPlan(): void {
  showAsk();
  if (registerOnly.checked) {
    branchPlace.replaceChildren();
    worktreePlace.textContent = "";
    setupPlace.textContent = "";
    warningPlace.textContent = "";
    planPlace.classList.remove("failed");
    baseField.disabled = true;
    branchField.disabled = true;
    baseStatePlace.textContent = "";
    showRoute();
    return;
  }
  const branches = branchMenu(formPlan, branchChoice, repoField.value);
  const picked = issues.picked().length;
  const line = planLine(formPlan, repoField.value, branches.value, picked);
  // A branch's name is set apart from the words around it.
  branchPlace.replaceChildren(
    ...line.branch.map(({ text, fact }) => {
      if (!fact) return text;
      const name = document.createElement("span");
      name.className = "fact";
      name.textContent = text;
      return name;
    }),
  );
  worktreePlace.textContent = line.worktree;
  setupPlace.textContent = line.setup;
  warningPlace.textContent = line.warning;
  planPlace.classList.toggle("failed", line.failed);
  const menu = baseMenu(formPlan, baseChoice, repoField.value);
  const options = (bases: readonly string[]): HTMLOptionElement[] => bases.map((base) => new Option(base, base));
  baseField.replaceChildren(...options(menu.first === null ? [] : [menu.first]), ...optionGroup("Local", options(menu.local)), ...optionGroup("Remote", options(menu.remote)));
  baseField.disabled = menu.value === null;
  if (menu.value !== null) baseField.value = menu.value;
  const offered = (listed: readonly BranchOption[]): HTMLOptionElement[] =>
    listed.map(({ value, label, disabled }) => {
      const option = new Option(label, value);
      option.disabled = disabled;
      return option;
    });
  branchFieldPlace.hidden = !branches.shown || formPick().handsOver;
  branchField.replaceChildren(new Option("No branch yet", ""), ...optionGroup("Local", offered(branches.local)), ...optionGroup("Remote", offered(branches.remote)));
  branchField.disabled = branches.local.length === 0 && branches.remote.length === 0;
  branchField.value = branches.value;
  showBase();
  showRoute();
}

/** The form's "Route" and "When it is done" as they stand now (./view/route, `routeFields`): from the person's choices, the plan of the repository field's text and the base the menu holds. */
function formRoute(): ReturnType<typeof routeFields> {
  return routeFields(formPlan, repoField.value, registerOnly.checked, routeChoice, destinationChoice, baseMenu(formPlan, baseChoice, repoField.value).value);
}

/** Draws the form's "Route" and "When it is done", with the hint under each for the option it holds, and under the route's the sentence of the models where Create hands the work over (./view/route, `routeModelsSays`). */
function showRoute(): void {
  const fields = formRoute();
  routeFieldsPlace.hidden = !fields.shown;
  if (routeField.options.length === 0) routeField.replaceChildren(...ROUTE_OPTIONS.map(({ value, label }) => new Option(label, value)));
  routeField.value = fields.route;
  routeHint.textContent = fields.routeHint;
  routeModels.textContent = routeModelsSays(fields.route, formPick().handsOver);
  routeModels.hidden = routeModels.textContent === "";
  destinationFieldPlace.hidden = !fields.destinationShown;
  destinationField.replaceChildren(...fields.destinations.map(({ value, label }) => new Option(label, value)));
  if (fields.destination !== null) destinationField.value = fields.destination;
  destinationHint.textContent = fields.destinationShown ? fields.destinationHint : "";
}

/** Forgets the fetches the form asked for, so the next opening asks again. An answer that arrives for one of them is shown nowhere. */
function forgetBases(): void {
  for (const timer of baseTimers) clearTimeout(timer);
  baseTimers.clear();
  baseAnswers.clear();
  createdBase = undefined;
  createdSays = "";
}

/** Asks the daemon to fetch the base the menu holds, where `asksFetch` says so, and draws under the menu what the form holds of that base's fetch. */
function showBase(): void {
  const base = baseMenu(formPlan, baseChoice, repoField.value).value;
  if (base !== null && asksFetch(formPlan, base, repoField.value, registerOnly.checked, baseAnswers)) {
    const asked = { base, requestId: request(), answer: "awaited" as BaseAnswer | null };
    baseAnswers.set(baseKey(repoField.value, base), asked);
    basesAsked.add(asked.requestId);
    send({ type: "fetchBase", requestId: asked.requestId, repo: repoField.value.trim(), base });
    // Where no answer came by the daemon's own limit for a fetch and two seconds more, the form stops saying that it fetches. An answer that comes later is shown. A daemon of a build before the fetch ignores the message, and the window's wait (./view/connection, `answerWaits`) ends that request first, with a refusal shown under the menu.
    const timer = setTimeout(() => {
      baseTimers.delete(timer);
      asked.answer = unanswered(asked.answer);
      showBase();
    }, BASE_ANSWER_MS);
    baseTimers.add(timer);
  }
  baseStatePlace.textContent = registerOnly.checked ? "" : baseSays(base, base === null ? null : baseAnswers.get(baseKey(repoField.value, base))?.answer, Date.now());
}

/** Takes the daemon's answer to a fetch the form asked for, or its refusal. An answer of this opening is shown under the menu, and one that came after the person pressed Create is kept for the status line. It answers whether the message was of such a fetch at all. */
export function takeBase(requestId: number, answer: BaseAnswer): boolean {
  if (!basesAsked.delete(requestId)) return false;
  for (const [key, asked] of baseAnswers) {
    if (asked.requestId !== requestId) continue;
    asked.answer = answer;
    // The status line tells both what the fetch answered and that the choice could not be kept, whichever answer came first.
    if (key === createdBase) createdSays = [lateSays(asked.base, answer, Date.now()), createdSays.includes(KEEP_FAILED) ? KEEP_FAILED : ""].filter((said) => said !== "").join(" ");
    if (workItemDialog.open) showBase();
  }
  return true;
}

/** Asks the daemon what a creation with the form's fields would give, now. With no repository folder it asks nothing, and the form shows no plan. */
function askPlan(): void {
  clearTimeout(planTimer);
  planTimer = undefined;
  const fields = workItemFields(repoField.value, titleField.value, formName, null, null);
  if ("error" in fields) {
    planRequest = undefined;
    formPlan = null;
  } else {
    planRequest = request();
    planRepo = fields.repo;
    plansAsked.add(planRequest);
    send({ type: "planWorkItem", requestId: planRequest, ...fields });
  }
  showPlan();
}

/** Asks for a plan once the person has typed nothing for `PLAN_WAIT_MS`. Until its answer the form shows the plan it holds. */
function askPlanSoon(): void {
  clearTimeout(planTimer);
  planTimer = setTimeout(askPlan, PLAN_WAIT_MS);
}

/** Takes the daemon's answer to a plan, or its refusal, where it answers the latest plan of the form while it is open: a closed form draws nothing and asks for no fetch of a base. It answers whether the message was of a plan at all. */
export function takePlan(requestId: number, answered: PlanAnswered): boolean {
  const of = planAnswer(planRequest, plansAsked, requestId);
  plansAsked.delete(requestId);
  if (of === "latest" && workItemDialog.open) {
    formPlan = { repo: planRepo, ...answered };
    showPlan();
  }
  return of !== "other";
}

function createWorkItem(): void {
  const picked = issues.picked().map(({ number }) => number);
  const form = formPick();
  // Nothing is created until "Open" holds a choice.
  if (refusedForQuestion(openMode, kindField.value)) {
    formError.textContent = ASK_REFUSAL;
    return;
  }
  // Issues handed over take their names and branches from their issues, so no branch picked under the hidden menu goes with them.
  const branch = form.handsOver ? null : branchMenu(formPlan, branchChoice, repoField.value).value || null;
  const fields = workItemFields(repoField.value, titleField.value, formName, baseMenu(formPlan, baseChoice, repoField.value).value, branch, picked);
  if ("error" in fields) {
    formError.textContent = fields.error;
    return;
  }
  // The daemon runs the setup command only as the form named it, so nothing is created before the plan of this folder has answered.
  const shown = shownSetup(formPlan, repoField.value);
  if (shown === null) {
    formError.textContent = PLAN_AWAITED;
    return;
  }
  // A hand-over opens no pane, and the creation still names a kind of pane, which the daemon does not read for it.
  const kind = held.paneKinds.find((offered) => offered.kind === kindField.value) ?? (form.handsOver ? held.paneKinds[0] : undefined);
  if (!kind) return;
  const requestId = request();
  formRequest = requestId;
  formError.textContent = "";
  // The button did not wait for the base's fetch. Where its answer is still to come, the daemon makes the work item after that fetch, and the status line says what a failed one gave.
  createdBase = fields.base === undefined ? undefined : baseKey(fields.repo, fields.base);
  createdSays = "";
  // One creation per answer: the button stays off until the daemon answers.
  createButton.disabled = true;
  const route = routeOf(formRoute());
  const creation = { type: "createWorkItem" as const, requestId, ...fields, kind: kind.kind, ...startSize(), setupCommand: shown.setupCommand, ...approvesField(formAsk()), ...(route === undefined ? {} : { route }), ...(form.handsOver ? { handOver: true as const } : {}) };
  // The choice is kept before the creation is sent, whatever the daemon then answers it. A choice the app could not keep is said, and the creation goes on.
  const keep = toKeep(openMode, kindField.value, rememberBox.checked);
  if (keep === null) {
    send(creation);
    return;
  }
  void window.owlery
    .saveCreateChoice(keep)
    .catch(() => false)
    .then((kept) => {
      if (!kept) createdSays = [createdSays, KEEP_FAILED].filter((said) => said !== "").join(" ");
      send(creation);
    });
}

/** Registers the repository of the form's folder, with no work item: the daemon's answer closes the form, and its refusal is shown in it, as a creation's is. */
function registerRepository(): void {
  const fields = registerFields(repoField.value);
  if ("error" in fields) {
    formError.textContent = fields.error;
    return;
  }
  ask(FORM, (requestId) => {
    registering = { requestId, folder: fields.folder, before: held.repositories };
    return { type: "addRepository", requestId, folder: fields.folder };
  });
}

/** Takes the lists of an `inbox` for the registration whose repository the lists did not hold when it was answered: where these lists hold it, and it lacks a part of the records place, the dialog of the records place opens for it. The registration is let go either way. */
export function takeLateRegistration(): void {
  const late = registeredLate;
  registeredLate = undefined;
  if (late && Date.now() <= late.until) {
    const found = registered(late.folder, late.before, held.repositories);
    if (found) openLacking(found.id);
  }
}

/** Takes the daemon's answer to a creation: where it answers the form's, the form closes. */
export function takeCreated(message: { requestId: number }): void {
  if (message.requestId === formRequest) {
    formRequest = undefined;
    // Closed before the pane is shown, so the keyboard goes to the pane.
    if (workItemDialog.open) workItemDialog.close();
  }
}

/** Takes the daemon's `done`: where it answers the form's hand-over, the status line says what a fetch answered after the press said, and the form closes. It answers whether the `done` was the hand-over's. */
export function takeHandedOver(message: { requestId: number }): boolean {
  if (message.requestId === formRequest) {
    formRequest = undefined;
    tell(createdSays);
    if (workItemDialog.open) workItemDialog.close();
    return true;
  }
  return false;
}

/** Takes the daemon's `done`: where it answers the form's registration, the wait ends, and the dialog of the records place opens for a repository that lacks a part of it (`afterRegistration`). It answers whether the `done` was the registration's. */
export function takeRegistered(message: { requestId: number }): boolean {
  if (registering?.requestId === message.requestId) {
    // The form closes first, and the dialog of the records place then opens for a repository that lacks a part of it.
    const { folder, before } = registering;
    registering = undefined;
    if (answered(message.requestId, null)) afterRegistration(folder, before);
    return true;
  }
  return false;
}

/** Takes the daemon's refusal of a request: where it refuses the form's registration, the form waits on it no more. */
export function takeRegistrationRefused(message: { requestId: number }): void {
  if (registering?.requestId === message.requestId) registering = undefined;
}

/** Takes the daemon's refusal of a request: where it refuses the form's creation or hand-over while the form is open, the form shows it, and its button is on again. It answers whether the refusal was the form's. */
export function takeFormRefusal(message: { requestId: number }, said: string): boolean {
  if (message.requestId === formRequest && workItemDialog.open) {
    formRequest = undefined;
    formError.textContent = said;
    createButton.disabled = false;
    // An approval is refused where the command changed after the form showed it, so the form reads and shows the command the file holds now, if any, its box clear.
    if (approveBox.checked) askPlan();
    return true;
  }
  return false;
}

/** Wires the form's buttons, its fields and its close, and its choice to register a repository alone. */
export function initForm(): void {
  byId("work-item-cancel").addEventListener("click", () => workItemDialog.close());
  byId("work-item-browse").addEventListener("click", () => {
    void window.owlery.pickFolder().then((folder) => {
      if (!folder) return;
      repoField.value = folder;
      askPlan();
    });
  });
  repoField.addEventListener("input", () => {
    // The issues listed and picked are of the repository the field named before.
    issues.reset();
    askPlanSoon();
    // The plan the form holds is of the text the field held before, so its branch and its bases leave the form now.
    showPlan();
  });
  titleField.addEventListener("input", askPlanSoon);
  // The mark is of the command the box stands over, so a plan with another command clears it.
  approveBox.addEventListener("change", () => {
    const { command } = formAsk();
    commandMark = { repo: repoField.value.trim(), command, ticked: approveBox.checked };
  });
  baseField.addEventListener("change", () => {
    baseChoice = { repo: repoField.value.trim(), base: baseField.value };
    showBase();
    // A merge is offered by the base, so the destination's options follow it.
    showRoute();
  });
  routeField.addEventListener("change", () => {
    routeChoice = routeField.value as RouteName;
    // The direct route takes no issue, so "Open" offers no hand-over under it (./view/form, `pickedForm`), and the name and the branch stand again.
    showFormMode();
  });
  // A choice made in "Open" while it shows the remembered one holds for this creation alone, and `openStays` ends the sentence.
  kindField.addEventListener("change", () => {
    // The refusal that named "Open" is answered once "Open" holds a choice.
    if (formError.textContent === ASK_REFUSAL) formError.textContent = "";
    showFormMode();
  });
  destinationField.addEventListener("change", () => {
    destinationChoice = destinationField.value as DestinationChoice;
    showRoute();
  });
  // The place under the name says what the creation does of the branch picked.
  branchField.addEventListener("change", () => {
    branchChoice = { repo: repoField.value.trim(), branch: branchField.value };
    showPlan();
  });
  // A closed form asks for no plan, and waits for no answer to say that it fetches. The event of a close can arrive after the form opened again and a name was typed in it, and that opening's plan and fetches are not this close's to end.
  workItemDialog.addEventListener("close", () => {
    if (workItemDialog.open) return;
    clearTimeout(planTimer);
    for (const timer of baseTimers) clearTimeout(timer);
    baseTimers.clear();
  });
  workItemForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (registerOnly.checked) registerRepository();
    else createWorkItem();
  });
  registerOnly.closest("label")?.setAttribute("title", REGISTER_ONLY_SAYS);
  byId("work-item-approve-says").textContent = ASK_SAYS;
  registerOnly.addEventListener("change", () => showFormMode());
}
