// The dialogs of a work item: the rename dialog, with the plan of its
// branch's rename it asks the daemon for, the dialog that sets the work
// item's account, the dialog that changes its route, with the plan of its
// repository it asks for, and the dialog that takes the message a person
// reverses a decision with. What each says is a function of a module of
// ./view/.
import { type DestinationChoice, ROUTE_OPTIONS, type RouteName } from "../shared/protocol-route";
import { byId, held, request, send } from "./shared";
import { accountChoices } from "./view/accounts";
import { decisionLines } from "./view/decisions";
import { planAnswer, type FormPlan } from "./view/form";
import { type PlanAnswered } from "./view/plan";
import { routeDialog, routeOf, routeOpening } from "./view/route";
import { renameChoice, type RenamePlanned } from "./view/settings";
import { type Asking, dialogOpen, opened, repositoryOf, ask, waiting, PLAN_WAIT_MS } from "./dialog";

// The request of the rename the rename dialog is waiting on, and the work item the dialog is open on.
let renameRequest: number | undefined;
let renaming: number | undefined;
// The dialog's latest plan of the branch's rename: its request, and what the daemon answered, or null until it answers. The plans the daemon has not answered are kept as the form's are.
let renamePlanRequest: number | undefined;
let renamePlan: RenamePlanned | null = null;
const renamePlansAsked = new Set<number>();
let renamePlanTimer: ReturnType<typeof setTimeout> | undefined;
const renameDialog = byId<HTMLDialogElement>("rename-dialog");
const renameField = byId<HTMLInputElement>("rename-title");
const renameBranch = byId<HTMLInputElement>("rename-branch");
const renamePlanPlace = byId("rename-plan");
const renameError = byId("rename-error");
const renameButton = byId<HTMLButtonElement>("rename-submit");
const accountDialog = byId<HTMLDialogElement>("account-dialog");
const accountMenu = byId<HTMLSelectElement>("account-menu");
const routeDialogElement = byId<HTMLDialogElement>("route-dialog");
const routeDialogSays = byId("route-says");
const routeDialogFields = byId("route-fields");
const routeDialogRoute = byId<HTMLSelectElement>("route-route");
const routeDialogRouteHint = byId("route-route-hint");
const routeDialogDestinationPlace = byId("route-destination-field");
const routeDialogDestination = byId<HTMLSelectElement>("route-destination");
const routeDialogDestinationHint = byId("route-destination-hint");
const routeDialogWhy = byId<HTMLInputElement>("route-why");
const reverseDialog = byId<HTMLDialogElement>("reverse-dialog");
const reverseMessage = byId<HTMLInputElement>("reverse-message");
const REVERSE: Asking = { dialog: reverseDialog, error: byId("reverse-error"), button: byId<HTMLButtonElement>("reverse-submit") };
const ACCOUNT: Asking = { dialog: accountDialog, error: byId("account-error"), button: byId<HTMLButtonElement>("account-submit") };
const ROUTE: Asking = { dialog: routeDialogElement, error: byId("route-error"), button: byId<HTMLButtonElement>("route-submit") };
// The decision the dialog that reverses one was opened on, with its work item.
let reversing: { workItemId: number; decisionId: number } | undefined;

/** Draws what the rename dialog holds of its plan: whether the branch can be renamed too, or stands to be made, and the branch it would get or why it keeps its name. The choice is checked only where the plan lets the rename run with it, so what `rename` sends is the box as it stands. */
function showRenamePlan(): void {
  // A work item the lists no longer hold is read as one with a branch: its rename is refused either way.
  const branched = held.workItems.find((known) => known.id === renaming)?.branch !== null;
  const choice = renameChoice(renamePlan, branched);
  renameBranch.disabled = !choice.enabled;
  renameBranch.checked = choice.makes || (choice.enabled && renameBranch.checked);
  renamePlanPlace.textContent = choice.says;
}

/** Asks the daemon what a rename of the branch after the name typed would give, now. With no name it asks nothing. */
function askRenamePlan(): void {
  clearTimeout(renamePlanTimer);
  renamePlanTimer = undefined;
  renamePlan = null;
  if (renaming === undefined || renameField.value.trim() === "") {
    renamePlanRequest = undefined;
  } else {
    renamePlanRequest = request();
    renamePlansAsked.add(renamePlanRequest);
    send({ type: "planRename", requestId: renamePlanRequest, id: renaming, title: renameField.value });
  }
  showRenamePlan();
}

/** Takes the daemon's answer to a rename's plan, or its refusal, where it answers the latest plan of the dialog while it is open. It answers whether the message was of such a plan at all. */
export function takeRenamePlan(requestId: number, answered: RenamePlanned): boolean {
  const of = planAnswer(renamePlanRequest, renamePlansAsked, requestId);
  renamePlansAsked.delete(requestId);
  if (of === "latest" && renameDialog.open) {
    renamePlan = answered;
    showRenamePlan();
  }
  return of !== "other";
}

/** Opens the rename dialog on a work item, with its name selected in the field. */
export function openRename(workItemId: number): void {
  const workItem = held.workItems.find((known) => known.id === workItemId);
  if (!workItem || dialogOpen()) return;
  renaming = workItemId;
  renameRequest = undefined;
  renameField.value = workItem.title;
  renameBranch.checked = false;
  renameError.textContent = "";
  renameButton.disabled = false;
  renameDialog.showModal();
  renameField.select();
  askRenamePlan();
}

/** Sends the rename the dialog holds: the name typed, and whether the branch is renamed too, or made where the work item has none. The daemon refuses an empty name. */
function rename(): void {
  if (renaming === undefined) return;
  renameRequest = request();
  renameError.textContent = "";
  // One rename per answer: the button stays off until the daemon answers.
  renameButton.disabled = true;
  send({ type: "renameWorkItem", requestId: renameRequest, id: renaming, title: renameField.value, branch: renameBranch.checked });
}

/** Takes the daemon's `done` of a request: where it answers the rename the dialog waits on, the dialog closes. */
export function takeRenamed(message: { requestId: number }): void {
  if (message.requestId === renameRequest) {
    renameRequest = undefined;
    if (renameDialog.open) renameDialog.close();
  }
}

/** Takes the daemon's refusal of a request: where it refuses the rename the open dialog waits on, the dialog shows it. It answers whether the refusal was that rename's. */
export function takeRenameRefusal(message: { requestId: number }, said: string): boolean {
  if (message.requestId === renameRequest && renameDialog.open) {
    renameRequest = undefined;
    renameError.textContent = said;
    renameButton.disabled = false;
    return true;
  }
  return false;
}

/** The work item whose account the account dialog sets, while it is open. */
let accountOf: number | undefined;

/** Opens the dialog that sets a work item's account, with `chosen` chosen where it is given, as a press on an account of the usage panel gives it (./usage), and the one set on it otherwise, and its first choice, which leaves it to its repository's, named with the account that gives. Nothing is set until the person saves. */
export function openAccount(workItemId: number, chosen?: number): void {
  const workItem = held.workItems.find((listed) => listed.id === workItemId);
  const accounts = held.accounts;
  if (!workItem || !accounts || !opened(ACCOUNT)) return;
  accountOf = workItemId;
  const gives = repositoryOf(workItem.repoId)?.accountId ?? accounts.defaultId;
  accountMenu.replaceChildren(...accountChoices(accounts, "The repository's", gives).map(({ value, label }) => new Option(label, value)));
  accountMenu.value = String(chosen ?? workItem.accountId ?? "");
  accountMenu.focus();
}

/** Sends the account the dialog chose for its work item, and closes it where the choice is the one set. */
function saveAccount(): void {
  const workItem = held.workItems.find((listed) => listed.id === accountOf);
  if (!workItem) return;
  const accountId = accountMenu.value === "" ? null : Number(accountMenu.value);
  if (accountId === (workItem.accountId ?? null)) accountDialog.close();
  else ask(ACCOUNT, (requestId) => ({ type: "setWorkItem", requestId, id: workItem.id, accountId }));
}

/** The work item the route dialog changes the route of, while it is open, with the folder of its repository and its stored base, which the dialog's plan and its merge are read for. */
let routing: { id: number; repo: string; base: string | null } | undefined;
/** The plan of the route dialog's repository, once the daemon answered it, and the request that asked for it, while it is unanswered. */
let routePlan: FormPlan | null = null;
let routePlanRequest: number | undefined;
/** The route and the destination the route dialog's fields hold. */
let routeDialogChoice: RouteName = "whole";
let routeDialogDestinationChoice: DestinationChoice | null = "pull-request";

/** The route dialog as it stands now (./view/route, `routeDialog`): from the plan it holds, the work item's repository and stored base, and the person's choices. */
function routeDialogNow(): ReturnType<typeof routeDialog> {
  return routeDialog(routePlan, routing?.repo ?? "", routeDialogChoice, routeDialogDestinationChoice, routing?.base ?? null);
}

/** Draws the route dialog's fields, with the hint under each for the option it holds, or the sentence that stands in their place. "Change" is off while no field stands and while the daemon has not answered it. */
function showRouteDialog(): void {
  const fields = routeDialogNow();
  routeDialogFields.hidden = !fields.shown;
  routeDialogSays.hidden = fields.says === "";
  routeDialogSays.textContent = fields.says;
  if (routeDialogRoute.options.length === 0) routeDialogRoute.replaceChildren(...ROUTE_OPTIONS.map(({ value, label }) => new Option(label, value)));
  routeDialogRoute.value = fields.route;
  routeDialogRouteHint.textContent = fields.routeHint;
  routeDialogDestinationPlace.hidden = !fields.destinationShown;
  routeDialogDestination.replaceChildren(...fields.destinations.map(({ value, label }) => new Option(label, value)));
  if (fields.destination !== null) routeDialogDestination.value = fields.destination;
  routeDialogDestinationHint.textContent = fields.destinationShown ? fields.destinationHint : "";
  ROUTE.button.disabled = !fields.shown || waiting(ROUTE);
}

/** Opens the dialog that changes a work item's route, on the route the work item carries (./view/route, `routeOpening`), and asks the daemon for the plan of its repository, which says whether the repository is on the Owl Chain and which bases a merge is offered into. */
export function openRoute(workItemId: number): void {
  const workItem = held.workItems.find((listed) => listed.id === workItemId);
  const repository = workItem && repositoryOf(workItem.repoId);
  if (!workItem || !repository || !opened(ROUTE)) return;
  routing = { id: workItemId, repo: repository.folder, base: workItem.baseBranch };
  byId("route-head").textContent = `Route ${workItem.title}`;
  const opening = routeOpening(workItem.route);
  routeDialogChoice = opening.route;
  routeDialogDestinationChoice = opening.destination;
  routeDialogWhy.value = "";
  routePlan = null;
  showRouteDialog();
  // A plan creates nothing, and its title is not read for what the dialog shows.
  routePlanRequest = request();
  send({ type: "planWorkItem", requestId: routePlanRequest, repo: repository.folder, title: "" });
}

/** Takes the daemon's answer to the route dialog's plan, or its refusal, which the dialog shows. It answers whether the message was of that plan. */
export function takeRoutePlan(requestId: number, plan: PlanAnswered): boolean {
  if (requestId !== routePlanRequest) return false;
  routePlanRequest = undefined;
  if (!routeDialogElement.open || routing === undefined) return true;
  routePlan = { repo: routing.repo, ...plan };
  if ("error" in plan) ROUTE.error.textContent = plan.error;
  showRouteDialog();
  if (!routeDialogFields.hidden) routeDialogWhy.focus();
  return true;
}

/** Sends the change the route dialog holds, with the grounds typed. The daemon refuses empty grounds and a change that changes nothing, and its `done` closes the dialog. */
function changeRouteOf(): void {
  const route = routeOf(routeDialogNow());
  const id = routing?.id;
  if (route === undefined || id === undefined) return;
  ask(ROUTE, (requestId) => ({ type: "changeRoute", requestId, workItemId: id, route, grounds: routeDialogWhy.value }));
}

/**
 * Opens the dialog that takes the message a person reverses a decision
 * with, as a press of "Reverse" on the decision's line in its work item's
 * view asks. The dialog names the decision, and its field is empty. Nothing
 * opens for a decision the window no longer lists as standing.
 */
export function openReverse(workItemId: number, decisionId: number): void {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  const line = workItem && decisionLines(workItem, Date.now()).find((listed) => listed.id === decisionId);
  if (!line || line.reversed !== null || !opened(REVERSE)) return;
  reversing = { workItemId, decisionId };
  byId("reverse-decision").textContent = `${line.kind}: ${line.says}`;
  reverseMessage.value = "";
  reverseMessage.focus();
}

/** Wires the buttons and the fields of the rename dialog, the dialog that reverses a decision, the account's dialog and the route dialog. */
export function initWorkItemDialogs(): void {
  byId("rename-cancel").addEventListener("click", () => renameDialog.close());
  renameField.addEventListener("input", () => {
    clearTimeout(renamePlanTimer);
    renamePlanTimer = setTimeout(askRenamePlan, PLAN_WAIT_MS);
    // The plan the dialog holds is of the name the field held before, so the choice is off until the daemon answers for this one.
    renamePlan = null;
    renamePlanRequest = undefined;
    showRenamePlan();
  });
  // A closed dialog asks for no plan, and no answer is its own any more. The event of a close can arrive after the dialog opened again, on another work item, and that opening's plan is not this close's to end.
  renameDialog.addEventListener("close", () => {
    if (renameDialog.open) return;
    clearTimeout(renamePlanTimer);
    renaming = undefined;
    renamePlanRequest = undefined;
  });
  byId<HTMLFormElement>("rename-form").addEventListener("submit", (event) => {
    event.preventDefault();
    rename();
  });
  byId("reverse-cancel").addEventListener("click", () => reverseDialog.close());
  byId<HTMLFormElement>("reverse-form").addEventListener("submit", (event) => {
    event.preventDefault();
    // The daemon stores the message without the white space at its ends, and refuses an empty one. Its `done` closes the dialog, and the `inbox` after it carries the decision as reversed.
    const of = reversing;
    if (of !== undefined) ask(REVERSE, (requestId) => ({ type: "reverseDecision", requestId, ...of, message: reverseMessage.value }));
  });
  byId("account-cancel").addEventListener("click", () => accountDialog.close());
  byId("route-cancel").addEventListener("click", () => routeDialogElement.close());
  routeDialogRoute.addEventListener("change", () => {
    routeDialogChoice = routeDialogRoute.value as RouteName;
    showRouteDialog();
  });
  routeDialogDestination.addEventListener("change", () => {
    routeDialogDestinationChoice = routeDialogDestination.value as DestinationChoice;
    showRouteDialog();
  });
  byId<HTMLFormElement>("route-form").addEventListener("submit", (event) => {
    event.preventDefault();
    changeRouteOf();
  });
  byId<HTMLFormElement>("account-form").addEventListener("submit", (event) => {
    event.preventDefault();
    saveAccount();
  });
}
