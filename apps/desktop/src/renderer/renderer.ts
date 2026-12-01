// The window: its connection to the daemon, which of its five screens is in
// front, the keys it reads, the "New work item" form with the plan and the
// fetch of a base it asks the daemon for and its choice to register a
// repository alone, and the
// menus of a work item and of a repository with what the press of each item
// does: a work item's restore, its move into a group and out of it, and the
// screen of a repository's archived work items. The dialogs stand in modules
// of their own: a work item's rename, its account, its route and the reverse
// of a decision are ./work-item-dialogs; a repository's settings, its icon,
// the dialog of its new group and the list of the hidden ones are
// ./repository-dialogs; the dialog of its records place is ./records; its
// removal, with its two choices to delete from disk, a work item's archive
// with the dialog that names the sessions it ends, its delete with the
// dialog that names what would be lost, and the dialog that asks before the
// daemon ends, for a restart or for a complete quit, at a choice of the
// application menu, are ./removal; and the Accounts dialog is ./accounts.
// What a dialog's wait on the daemon's answer needs is ./dialog, and the
// lists several dialogs draw are ./dialog-lists. How a menu is drawn is ./menu. The theme, the appearance
// and their two controls are ./theme, and the choice of when the Mac is kept awake
// with its control is ./keep-awake. Who raises a notification, the system or,
// in an app started in the background, the page itself, is ./notifier. Why a
// daemon message's draw waits while the mouse's main button is held is ./press. The sidebar, the list with its preview, a
// work item's view and the summary are a module each, and what each says and
// decides is a function of a module of ./view/.
import type { OwleryApi } from "../shared/ipc";
import { generateName } from "../shared/names";
import { type AgentState, type ClientMessage, type DestinationChoice, type HeadlessInfo, PERSON_MERGES_DEFAULT, type Repository, ROUTE_OPTIONS, type RouteName, type ServerMessage, type SessionInfo, type WorkItem } from "../shared/protocol";
import { listScreen, type ListScreen } from "./list";
import { initSettings, readEditorState, showStageModels, takeStageModelAnswer } from "./app-settings";
import { initKeepAwake, showKeepAwake } from "./keep-awake";
import { initMachine, openMachine, showMachine, showMachineEntry } from "./machine";
import { menuOpen, openMenu } from "./menu";
import { chooseNotifier, type Kept } from "./notifier";
import { holdDraws } from "./press";
import { refresher } from "./refresh";
import { byId, connected, connectedBy, held, request, send, waits, whenUnanswered } from "./shared";
import { focusSearch, initSidebar, showRefresh, showSidebar, showStatus, tell, untell, type Front } from "./sidebar";
import { initSummary, pressMain, redrawSummary, showSummary } from "./summary";
import { initQuestionScreen, redrawQuestionScreen, showQuestionScreen, takeBatchAnswers } from "./question-screen";
import { showSignIn, takeSignInStarted, writeSignIn } from "./sign-in-pane";
import { initTheme } from "./theme";
import { heldAccounts, offersAccounts } from "./view/accounts";
import { daemonLists, daemonNotice, refusalSays } from "./view/connection";
import { agentKind, asksFetch, BASE_ANSWER_MS, baseKey, baseMenu, baseSays, branchMenu, lateSays, PLAN_AWAITED, planAnswer, HAND_OVER_OPTION, pickedForm, planLine, REGISTER_ONLY_SAYS, registerFields, shownSetup, workItemFields, unanswered, type BaseAnswer, type BaseChoice, type BranchChoice, type BranchOption, type FormPlan } from "./view/form";
import { commandKey, inboxKey, type StateFilter } from "./view/lists";
import { menuKey, menuTarget, repositoryMenu, workItemMenu, type MenuAction } from "./view/menus";
import { batchNotifications, chainNotifications, notificationFor, parkNotifications, lapseNotifications, pullRequestNotifications, notificationOpens } from "./view/notifications";
import { type PlanAnswered } from "./view/plan";
import { lacksRecords, registered } from "./view/records";
import { recordsOf } from "./view/repository";
import { routeFields, routeOf } from "./view/route";
import { changedSet, changedSetAfter } from "./view/summary";
import { issueField } from "./issue-field";
import { closeFront, detachUnshown, dropClosed, dropHeadless, enterView, findable, finding, initView, leaveView, onStage, openFind, requestRefused, showPaneButtons, showScrollback, showTerminalColours, showView, startSize, stepFind, takeAccountChange, takeAnswers, takeBackRefusal, takeGateOutput, takeHeadless, takeLedger, takePaneName, takeBackRecords, takeRecordFile, takeStarted, write } from "./work-item-view";
import { type Asking, repositoryOf, dialogOpen, forget, PLAN_WAIT_MS, ask, answered, opened } from "./dialog";
import { openRename, openRoute, openAccount, takeRoutePlan, takeRenamePlan, takeRenamed, takeRenameRefusal, openReverse, initWorkItemDialogs } from "./work-item-dialogs";
import { openSettings, openIcon, openGroup, hiddenDialog, showHidden, takeSettingsPlan, openHidden, initRepositoryDialogs } from "./repository-dialogs";
import { openRecords, recordsPlaceDialog, askRecordsPlan, showRecords, takeRecordsPlan, initRecords } from "./records";
import { openRemove, archive, openDelete, deleteDialog, readDeleteLoss, removeDialog, forgetRemoveLosses, showRemove, sessionsDialog, showArchive, showDelete, daemonDialog, showDaemonEnding, takeDeleteLoss, takeRemoveLoss, takeTrashed, takeTrashRefused, initRemoval } from "./removal";
import { accountsDialog, showAccounts, showAccountsEntry, takeAddEnded, accountsAsked, takeAccountsAnswer, initAccounts } from "./accounts";

declare global {
  interface Window {
    owlery: OwleryApi;
    /** The notifications the page kept in place of the system's, where the app started in the background, which the cases read. Absent in any other start. */
    __notifications?: Kept[];
  }
}

// Who raises the page's notifications: the system, or in an app started in the background the page itself, which keeps them (./notifier). Every notification the page raises goes through `notifier.raise`, and this is the page's one construction of the system's.
const notifier = chooseNotifier(window.owlery.background, (title, body) => new Notification(title, { body }));
if (window.owlery.background) window.__notifications = notifier.kept;

// While the mouse's main button is held down in the window, what a daemon message changed in the lists waits to be drawn until the release (./press), so a click whose press and release fall on one line still reaches that line.
const draws = holdDraws(window);

// The sidebar's refresh button has the daemon read the work items again and send the lists back (./refresh). The answer's `inbox` is drawn through the hold, as every `inbox` is (`takeLists`), so the screen in front, the view's pane in front and the filter stay.
const refreshing = refresher({
  ready: () => held.ready,
  request,
  send,
  after(ms, run) {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
  show: showRefresh,
  tell,
  daemonNotice: () => held.daemonNotice,
});

// A request a daemon of an earlier build has not answered within its wait ends as the daemon's own refusal would end it, in the place where that request's refusal is shown (./view/connection, `answerWaits`).
whenUnanswered(onMessage);

// The Command key's place is the Control key's where the keyboard has none.
const MAC = navigator.platform.startsWith("Mac");

// The screen in front. None is before the daemon's `ready`, and it is kept nowhere else, so a reload opens on the summary or on the inbox.
let front: Front = null;
// The request the "New work item" form is waiting on.
let formRequest: number | undefined;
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
let createdSays = "";

const screens: Record<Exclude<Front, null>, HTMLElement> = {
  summary: byId("summary-screen"),
  inbox: byId("inbox-screen"),
  questions: byId("questions-screen"),
  history: byId("history-screen"),
  archived: byId("archived-screen"),
  view: byId("work-item-view"),
};
const workItemDialog = byId<HTMLDialogElement>("work-item-dialog");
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
const baseField = byId<HTMLSelectElement>("work-item-base");
const baseStatePlace = byId("work-item-base-state");
const branchFieldPlace = byId("work-item-branch-field");
const branchField = byId<HTMLSelectElement>("work-item-branch-menu");
const kindField = byId<HTMLSelectElement>("work-item-kind");
const kindHint = byId("work-item-kind-hint");
const routeFieldsPlace = byId("work-item-route-fields");
const routeField = byId<HTMLSelectElement>("work-item-route");
const routeHint = byId("work-item-route-hint");
const destinationFieldPlace = byId("work-item-destination-field");
const destinationField = byId<HTMLSelectElement>("work-item-destination");
const destinationHint = byId("work-item-destination-hint");
const formError = byId("work-item-error");
const createButton = byId<HTMLButtonElement>("work-item-create");
const registerOnly = byId<HTMLInputElement>("work-item-register-only");
// The form's "Issue" field (./issue-field): a pick of one issue fills the name, chooses "Nothing: Owlery builds it" in "Open", under which the name and the branch are hidden, and the place under the name says that the creation makes the branch with the issue's record. Two issues or more hide the name, the branch and the kind of pane (./view/form, `pickedForm`).
const issues = issueField({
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
    // One issue picked is handed over unless the person picks a pane (frame/questions.md Q1 of #55, its default).
    showFormMode(rows.length === 1);
  },
});
const FORM: Asking = { dialog: workItemDialog, error: formError, button: createButton };
const MACHINE: Asking = { dialog: byId<HTMLDialogElement>("machine-dialog"), error: byId("machine-error"), button: byId<HTMLButtonElement>("machine-submit") };
// The registration the form waits on, with the folder it named, and the registration whose repository the lists did not hold when it was answered, with the repositories they held then and the time until which the `inbox` that follows the answer is awaited: that `inbox` lists the repository, and an answer that changed nothing is followed by none.
let registering: { requestId: number; folder: string } | undefined;
let registeredLate: { folder: string; before: readonly Repository[]; until: number } | undefined;
// How long after a registration's answer an `inbox` is read as the one that follows it. The daemon sends the two one after the other.
const REGISTERED_WAIT_MS = 1000;
/** The route and the destination the person chose in this opening of the "New work item" form. */
let routeChoice: RouteName = "whole";
let destinationChoice: DestinationChoice | null = "pull-request";

const lists: Record<"inbox" | "history" | "archived", ListScreen> = {
  inbox: listScreen("inbox", { openView, filter, restore }, MAC),
  history: listScreen("history", { openView, filter, restore }, MAC),
  archived: listScreen("archived", { openView, filter, restore }, MAC),
};

/** The list on screen, where the inbox screen, the history screen or the archived screen is in front. */
function listInFront(): ListScreen | undefined {
  return front === "inbox" || front === "history" || front === "archived" ? lists[front] : undefined;
}

/** Shows one of the five screens beside the sidebar, hides the other four, and has the sidebar mark it. */
function bringToFront(screen: Exclude<Front, null>): void {
  front = screen;
  for (const [name, element] of Object.entries(screens)) element.hidden = name !== screen;
  showSidebar(front);
}

/** Puts a work item's view in front: of any screen, the view of another work item among them. Where `pane` is given, that pane is the one in front of the view. */
function openView(workItemId: number, pane?: number): void {
  enterView(workItemId, pane);
  bringToFront("view");
  showView();
}

/** Puts the inbox screen or the history screen in front. A work item whose view the person leaves is the selected one, and the keyboard is on its line. */
function openList(screen: "inbox" | "history"): void {
  const left = leaveView();
  bringToFront(screen);
  lists[screen].show();
  if (left === undefined) return;
  lists[screen].select(left);
  lists[screen].focusLine(lists[screen].selected());
}

/** Puts the screen of a repository's archived work items in front, the one archived last first. */
function openArchived(repositoryId: number): void {
  if (!repositoryOf(repositoryId)) return;
  leaveView();
  held.archivedOf = repositoryId;
  bringToFront("archived");
  lists.archived.show();
}

/** Puts the summary screen in front, with the work items this load chose, each as the lists now give it. */
function openSummary(): void {
  leaveView();
  bringToFront("summary");
  showSummary();
}

/** Puts the question screen in front, at the request given where it lists that request, with the keyboard on its first question. */
function openQuestions(batch?: number): void {
  leaveView();
  bringToFront("questions");
  showQuestionScreen(batch);
}

function openScreen(screen: "summary" | "inbox" | "questions" | "history"): void {
  // The sidebar is displayed before the daemon's `ready`, and no screen is.
  if (!held.ready) return;
  if (screen === "summary") openSummary();
  else if (screen === "questions") openQuestions();
  else openList(screen);
}

/** Draws again what the search and the filter narrow: the sidebar's work items and the list in front. */
function showNarrowed(): void {
  showSidebar();
  listInFront()?.show();
}

function filter(state: StateFilter): void {
  held.filter = state;
  showNarrowed();
}

/** Acts on a key pressed with the Command key, on every screen: K puts the focus in the search field, N opens the "New work item" form, W closes the pane in front, F opens the find bar over the pane in front, and G with or without the Shift key goes to the previous or the next match while the bar is open (./view/lists, `commandKey`). The key is kept from the terminal whatever it did. */
function onCommandKey(event: KeyboardEvent): void {
  const key = commandKey({ code: event.code, meta: event.metaKey, ctrl: event.ctrlKey, alt: event.altKey, shift: event.shiftKey }, { mac: MAC, dialogOpen: dialogOpen(), menuOpen: menuOpen(), paneInFront: findable(), finding: finding() });
  if (key === null) return;
  event.preventDefault();
  event.stopPropagation();
  if (key === "search") focusSearch();
  else if (key === "new") openWorkItemForm();
  else if (key === "find") openFind();
  else if (key === "findNext") stepFind(true);
  else if (key === "findPrevious") stepFind(false);
  else closeFront();
}

/**
 * Acts on a key of a list. On the inbox screen and the history screen J and K
 * move the selection and Enter opens the selected work item's view. On the
 * archived screen J and K move the selection and Enter does nothing: an
 * archived work item has no view. On the summary screen Enter presses the
 * main control, read under the same conditions, and J and K do nothing.
 */
function onKey(event: KeyboardEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const key = inboxKey(
    { code: event.code, modified: event.ctrlKey || event.metaKey || event.altKey || event.shiftKey },
    {
      inboxInFront: front === "summary" || front === "inbox" || front === "history" || front === "archived",
      dialogOpen: dialogOpen(),
      menuOpen: menuOpen(),
      inField: target?.closest("input, textarea, select, [contenteditable]") != null,
      onControl: target?.closest("button, a") != null,
    },
  );
  if (key === null) return;
  if (front === "summary") {
    if (key !== "open") return;
    event.preventDefault();
    pressMain();
    return;
  }
  const list = listInFront();
  if (!list) return;
  event.preventDefault();
  if (key !== "open") list.move(key);
  else if (front !== "archived" && list.selected() !== undefined) openView(list.selected() as number);
}

/** A button of a repository's row in the sidebar, as it is drawn now: the one that folds it, its "+" or its "…". */
function rowButton(repositoryId: number, selector: ".fold" | ".repository-add" | ".repository-menu"): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#repositories section[data-repository="${repositoryId}"] ${selector}`);
}

/** The repository's row an element is inside, where it is inside one: the repository's id, and which of the row's buttons the element is. */
function rowOf(element: Element | null): { repositoryId: number; button: ".fold" | ".repository-add" | ".repository-menu" } | null {
  const row = element?.closest<HTMLElement>(".repository-row");
  const id = row?.parentElement?.dataset.repository;
  if (!row || id === undefined) return null;
  const button = element?.closest(".repository-add") ? ".repository-add" : element?.closest(".repository-menu") ? ".repository-menu" : ".fold";
  return { repositoryId: Number(id), button };
}

/** The line of a work item under an element, where one is drawn there: in the sidebar's repositories, or in a list. */
function lineIn(within: Element, workItemId: number): HTMLElement | null {
  return within.querySelector<HTMLElement>(`button[data-work-item="${workItemId}"]`);
}

/** The line of the sidebar or of a list that an element is, or is inside. A line of the summary screen is none: it has no menu. */
function lineOf(element: Element | null): { line: HTMLElement; within: Element; workItemId: number } | null {
  const line = element?.closest<HTMLElement>("button[data-work-item]") ?? null;
  const within = line?.closest("#repositories, .lines") ?? null;
  return line && within ? { line, within, workItemId: Number(line.dataset.workItem) } : null;
}

/** Does what the press of a menu's item says. An opening that fails is said in the status line. */
function pressMenu(action: MenuAction): void {
  switch (action.do) {
    case "rename":
      openRename(action.id);
      return;
    case "route":
      openRoute(action.id);
      return;
    case "account":
      openAccount(action.id);
      return;
    case "open":
      void window.owlery.openFolder(action.folder, action.app).then((failure) => {
        if (failure !== null) tell(failure);
      });
      return;
    case "copy":
      void window.owlery.copyText(action.text);
      return;
    case "link":
      // The main process opens an `http` or `https` address alone, and none in an app started in the background.
      void window.owlery.openLink(action.url);
      return;
    case "set":
      send({ type: "setWorkItem", requestId: request(), id: action.id, pinned: action.pinned, muted: action.muted, groupId: action.groupId });
      return;
    case "settings":
      openSettings(action.id);
      return;
    case "icon":
      openIcon(action.id);
      return;
    case "records":
      openRecords(action.id);
      return;
    case "hide":
      send({ type: "setRepository", requestId: request(), id: action.id, hidden: true });
      return;
    case "remove":
      openRemove(action.id);
      return;
    case "archive":
      archive(action.id);
      return;
    case "delete":
      openDelete(action.id);
      return;
    case "restore":
      restore(action.id);
      return;
    case "archived":
      openArchived(action.id);
      return;
    case "group":
      openGroup(action.id);
      return;
  }
}

/** Opens a repository's menu with its corner at `at`. The keyboard returns to the button of the repository's row it was on, as `back` finds it once the sidebar drew the row anew. */
function openRepositoryMenu(repositoryId: number, at: { x: number; y: number }, back: () => HTMLElement | null): void {
  const repository = repositoryOf(repositoryId);
  if (!repository) return;
  openMenu(`Menu of ${repository.name}`, repositoryMenu(repository, held.apps), at, pressMenu, back);
}

/** Opens a work item's menu with its corner at `at`: the menu of an archived work item for a line of the archived screen. The keyboard returns to the work item's line under `within`, though the line was drawn anew meanwhile. */
function openWorkItemMenu(workItemId: number, at: { x: number; y: number }, within: Element): void {
  const workItem = [...held.workItems, ...held.archived].find((known) => known.id === workItemId);
  if (!workItem) return;
  openMenu(`Menu of ${workItem.title}`, workItemMenu(workItem, held.apps, repositoryOf(workItem.repoId)?.groups ?? [], offersAccounts(held.accounts)), at, pressMenu, () => lineIn(within, workItemId));
}

/** Opens the menu of a work item's line, or of a repository's row, at a press of the right button on it, and at a press with the Control key, which raises the same event. */
function onContextMenu(event: MouseEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const at = { x: event.clientX, y: event.clientY };
  const on = lineOf(target);
  if (on) {
    event.preventDefault();
    openWorkItemMenu(on.workItemId, at, on.within);
    return;
  }
  const row = rowOf(target);
  if (!row) return;
  event.preventDefault();
  openRepositoryMenu(row.repositoryId, at, () => rowButton(row.repositoryId, row.button));
}

/**
 * Opens a menu at its key: for the line or the repository's row the
 * keyboard is on, and otherwise for the selected line of the list in front.
 * The menu opens under the line or the row.
 */
function onMenuKey(event: KeyboardEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const pressed = { code: event.code, shift: event.shiftKey, modified: event.ctrlKey || event.metaKey || event.altKey };
  // A terminal reads its keys in a field of its own.
  if (!menuKey(pressed, { dialogOpen: dialogOpen(), menuOpen: menuOpen(), inField: target?.closest("input, textarea, select, [contenteditable]") != null })) return;
  const on = lineOf(target);
  const row = rowOf(target);
  const of = menuTarget({ workItem: on?.workItemId, repository: row?.repositoryId }, listInFront()?.selected());
  if (of === null) return;
  if ("repository" in of) {
    const button = row?.button ?? ".fold";
    const box = rowButton(of.repository, ".fold")?.getBoundingClientRect();
    if (!box) return;
    event.preventDefault();
    openRepositoryMenu(of.repository, { x: box.left + box.height, y: box.bottom }, () => rowButton(of.repository, button));
    return;
  }
  const list = front === "inbox" || front === "history" || front === "archived" ? screens[front] : null;
  const within = on?.within ?? list;
  const line = on?.line ?? listInFront()?.line(of.workItem);
  if (!within || !line) return;
  event.preventDefault();
  const box = line.getBoundingClientRect();
  openWorkItemMenu(of.workItem, { x: box.left + box.height, y: box.bottom }, within);
}

/**
 * Sends the person's mark that a step left for them on a work item is taken,
 * as a press of "Mark taken" on the step's line in its work item's view
 * asks. The daemon's `done` is followed by the `inbox` that carries the step
 * as taken, and its refusal is said in the status line.
 */
function markTaken(workItemId: number, stepId: number): void {
  send({ type: "markStepTaken", requestId: request(), workItemId, stepId });
}

/** Opens the dialog of the records place for the repository a registration was answered for, where it lacks a part of the place. Where the lists hold no repository at the folder typed, the `inbox` that follows the answer lists the one the daemon added, and `takeLists` opens the dialog then. */
function afterRegistration(folder: string): void {
  const found = registered(folder, held.repositories, held.repositories);
  if (!found) registeredLate = { folder, before: held.repositories, until: Date.now() + REGISTERED_WAIT_MS };
  else if (lacksRecords(found)) openRecords(found.id);
}

/** After a refusal of what a dialog sent: the delete dialog and the removal's dialog each read anew what a delete would lose, since a refusal says the loss the person read may no longer stand. The dialog of the records place asks for its plan anew, for the same reason. */
function readAgain(): void {
  if (recordsPlaceDialog.open) askRecordsPlan();
  if (deleteDialog.open) readDeleteLoss();
  if (removeDialog.open) {
    forgetRemoveLosses();
    showRemove();
  }
}

/** Restores an archived work item. A refusal is said in the status line. */
function restore(workItemId: number): void {
  send({ type: "restoreWorkItem", requestId: request(), id: workItemId });
}

/** Takes a headless session the daemon sent, and names it in the removal's dialog, in the dialog before an archive, in the delete dialog and in the dialog that asks before the daemon ends, where one is open: a session that started or ended is one the dialog has to say. */
function takeHeadlessSession(headless: HeadlessInfo): void {
  takeHeadless(headless);
  if (removeDialog.open) showRemove();
  if (sessionsDialog.open) showArchive();
  if (deleteDialog.open) showDelete();
  if (daemonDialog.open) showDaemonEnding();
}

/** Takes the repositories and the archived work items of a `ready` or an `inbox`. */
function takeRepositories(message: { repositories?: Repository[]; archived?: WorkItem[] }): void {
  const lists = daemonLists(message);
  held.repositories = lists.repositories;
  held.archived = lists.archived;
}

/**
 * Answers a person's click on the notification of a session: the window asks
 * the main process to bring it forward, and puts the session's work item's
 * view in front, with the session's pane in front of it, as the lists stand
 * at the click (./view/notifications, `notificationOpens`). Where the click opens no view
 * the screen in front stays. The "New work item" form stays open over it.
 */
function onNotificationClick(session: Pick<SessionInfo, "id" | "workItemId">): void {
  void window.owlery.comeForward();
  const opens = notificationOpens(session, held.workItems, held.sessions);
  if (opens) openView(opens.workItemId, opens.pane ?? undefined);
}

/**
 * Draws what the daemon's lists change: the sidebar, the screen in front,
 * with the inbox in place of an archived screen whose repository the
 * daemon no longer keeps, and each open dialog that names what the daemon
 * lists. A daemon message that changes the lists takes them at once and
 * draws through the hold, as `draws.draw(drawLists)`, so a press held in
 * the window delays the drawing until its release and the click still
 * reaches the line or the button that was pressed. A draw the person's own
 * act asks for, such as the view a click opens, does not go through it.
 */
function drawLists(): void {
  showSidebar();
  // The archived screen lists the archived work items of a repository the daemon keeps.
  if (front === "archived" && !repositoryOf(held.archivedOf)) openList("inbox");
  else listInFront()?.show();
  if (front === "view") showView();
  // The summary in front says each line as the lists now give it, and the keyboard stays where it was.
  if (front === "summary") redrawSummary();
  // The question screen in front lists the ready requests as the lists now give them, and what the person chose and typed stays.
  if (front === "questions") redrawQuestionScreen();
  // A dialog that names what the daemon lists says the lists as they are now.
  if (hiddenDialog.open) showHidden();
  if (removeDialog.open) showRemove();
  if (sessionsDialog.open) showArchive();
  if (deleteDialog.open) showDelete();
  if (daemonDialog.open) showDaemonEnding();
  if (recordsPlaceDialog.open) showRecords();
  // The form's "Issue" field says whether the repository lacks the records place, and which work item carries an issue, as the lists now give them. Drawn only at
  // the field's own events and at the answers to its own requests, a sentence the lists had made false stood until the press of Create blurred the field, and the
  // form drawn without it moved Create away from the press before its release, so no click came (issue #440).
  if (workItemDialog.open) issues.redraw();
}

/** Draws the Accounts dialog where it is open, at an `accounts` message, through the hold: its draw replaces each account's row with its buttons. One function, so the hold keeps it once per press. The answer to the person's own request draws it at once (`takeAccountsAnswer`). */
function drawAccountsDialog(): void {
  if (accountsDialog.open) showAccounts();
}

/** Draws the Machine dialog where it is open, through the hold: at a `machine` message, whose draw replaces the rows of its lists, and at an `inbox`, which carries the chain's stage that names a session that waits. One function, so the hold keeps it once per press. The `heavyRuns` answer to the person's opening of the dialog draws it at once. */
function drawMachineDialog(): void {
  if (MACHINE.dialog.open) showMachine();
}

/** Takes the daemon's lists at an `inbox`: notifies of each state that changed, of each work item that was parked with questions, of each request whose batch became ready, of each chain that stopped, of each inspection that lapsed and of each pull request whose checks made its work item's line wait or finish, with a notification that answers a click, drops the closed panes, and draws the sidebar and the screen in front through the hold. */
function takeLists(next: { sessions: SessionInfo[]; workItems: WorkItem[]; repositories?: Repository[]; archived?: WorkItem[] }): void {
  const before = new Map<number, AgentState | null>(held.sessions.map((session) => [session.id, session.state]));
  const heldBefore = [...held.workItems, ...held.archived];
  held.sessions = next.sessions;
  held.workItems = next.workItems;
  // An inspection the daemon read after `ready` joins the changed set once, where it cleared or lapsed since the look. No other change after `ready` joins it.
  if (held.lastLook) held.changed = changedSetAfter(held.lastLook, held.changed, held.workItems);
  takeRepositories(next);
  for (const session of held.sessions) {
    // A pane on the stage of a focused window is one the person is looking at, whether or not it has the keyboard.
    const inFront = onStage(session.id) && document.hasFocus();
    const notification = notificationFor(before.get(session.id) ?? null, session, inFront, held.workItems, held.paneKinds, held.archived);
    if (!notification) continue;
    notifier.raise(notification.title, notification.body).onclick = () => onNotificationClick(session);
  }
  // A work item whose view is in front of a focused window is one the person is looking at. A click on a park's notification, on a stopped chain's, on a lapsed inspection's or on a pull request's brings the window forward and opens the work item's view, where its questions are answered and its chain is started again, where the lists still hold it.
  const looking = front === "view" && document.hasFocus() ? held.viewing : undefined;
  for (const told of [...parkNotifications(heldBefore, held.workItems, looking), ...chainNotifications(heldBefore, held.workItems, looking), ...lapseNotifications(heldBefore, held.workItems, looking), ...pullRequestNotifications(heldBefore, held.workItems, held.sessions, held.paneKinds, looking)]) {
    notifier.raise(told.title, told.body).onclick = () => {
      void window.owlery.comeForward();
      if (held.workItems.some((workItem) => workItem.id === told.workItemId)) openView(told.workItemId);
    };
  }
  // A request that became ready raises one notification for all its work items, and a click on it opens the question screen at that request.
  for (const told of batchNotifications(heldBefore, held.workItems)) {
    notifier.raise(told.title, told.body).onclick = () => {
      void window.owlery.comeForward();
      openQuestions(told.request);
    };
  }
  dropClosed(new Set(held.sessions.map((session) => session.id)));
  draws.draw(drawLists);
  // The Machine dialog names a session that waits by its chain's stage, which an `inbox` after the `machine` that queued it carries. It is its own draw, not a part of `drawLists`, since a `machine` message draws both.
  draws.draw(drawMachineDialog);
  // The repository a registration added is in these lists, and not in the ones its answer found.
  const late = registeredLate;
  registeredLate = undefined;
  if (late && Date.now() <= late.until) {
    const found = registered(late.folder, late.before, held.repositories);
    if (found && lacksRecords(found)) openRecords(found.id);
  }
}

/** What the form shows for the issues it holds picked, the choice "Open" holds and the route "Route" holds where it stands (./view/form, `pickedForm`). With "Register the repository only" taken, no issue counts. */
function formPick(): ReturnType<typeof pickedForm> {
  const fields = formRoute();
  return pickedForm(registerOnly.checked ? 0 : issues.picked().length, kindField.value, fields.shown ? fields.route : null);
}

/**
 * Draws the form's "Open": the kinds of pane, and `HAND_OVER_OPTION` after
 * them where the form offers it (`formPick`), with its hint under the field
 * while it is chosen with one issue picked. `choose` chooses it where it is
 * offered, as a pick of one issue does; otherwise the field keeps its choice
 * where it still offers it, and gives way to the kind of pane the form
 * prefers where it does not.
 */
function showOpen(choose: boolean): ReturnType<typeof pickedForm> {
  const was = kindField.value;
  const { offers } = formPick();
  const preferred = agentKind(held.paneKinds) ?? held.paneKinds[0]?.kind ?? "";
  kindField.replaceChildren(...held.paneKinds.map(({ kind, label }) => new Option(label, kind)), ...(offers ? [new Option(HAND_OVER_OPTION.label, HAND_OVER_OPTION.value)] : []));
  kindField.value = choose && offers ? HAND_OVER_OPTION.value : [...kindField.options].some((option) => option.value === was) ? was : preferred;
  const form = formPick();
  kindHint.textContent = form.handsOver && !form.several ? HAND_OVER_OPTION.hint : "";
  kindHint.hidden = kindHint.textContent === "";
  return form;
}

/** Draws the form as its choice "Register the repository only", its issues picked and its choice in "Open" have it: with the registration taken, the name, the base and the kind of pane are off, the form shows no plan, and its button reads "Register"; with the issues handed over, the name is hidden, and with two or more, "Open" too. `choose` chooses the hand-over in "Open", as a pick of one issue does (`showOpen`). */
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
function openWorkItemForm(folder?: string): void {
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

/** Draws what the form holds of its plan: what the creation does of the branch, the folder, the setup and the warning of the room the worktree would take under the name, or the plan's error in their place, the menu of bases and the "Branch" menu. Where the form registers a repository alone, it shows none of the plan and both menus are off. */
function showPlan(): void {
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

/** Draws the form's "Route" and "When it is done", with the hint under each for the option it holds. */
function showRoute(): void {
  const fields = formRoute();
  routeFieldsPlace.hidden = !fields.shown;
  if (routeField.options.length === 0) routeField.replaceChildren(...ROUTE_OPTIONS.map(({ value, label }) => new Option(label, value)));
  routeField.value = fields.route;
  routeHint.textContent = fields.routeHint;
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
function takeBase(requestId: number, answer: BaseAnswer): boolean {
  if (!basesAsked.delete(requestId)) return false;
  for (const [key, asked] of baseAnswers) {
    if (asked.requestId !== requestId) continue;
    asked.answer = answer;
    if (key === createdBase) createdSays = lateSays(asked.base, answer, Date.now());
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

/** Takes the daemon's answer to a plan, or its refusal, where it answers the form's latest plan. It answers whether the message was of a plan at all. */
function takePlan(requestId: number, answered: PlanAnswered): boolean {
  const of = planAnswer(planRequest, plansAsked, requestId);
  plansAsked.delete(requestId);
  if (of === "latest") {
    formPlan = { repo: planRepo, ...answered };
    showPlan();
  }
  return of !== "other";
}

function createWorkItem(): void {
  const picked = issues.picked().map(({ number }) => number);
  const form = formPick();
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
  send({ type: "createWorkItem", requestId, ...fields, kind: kind.kind, ...startSize(), setupCommand: shown.setupCommand, ...(route === undefined ? {} : { route }), ...(form.handsOver ? { handOver: true as const } : {}) });
}

/** Registers the repository of the form's folder, with no work item: the daemon's answer closes the form, and its refusal is shown in it, as a creation's is. */
function registerRepository(): void {
  const fields = registerFields(repoField.value);
  if ("error" in fields) {
    formError.textContent = fields.error;
    return;
  }
  ask(FORM, (requestId) => {
    registering = { requestId, folder: fields.folder };
    return { type: "addRepository", requestId, folder: fields.folder };
  });
}

function onMessage(message: ServerMessage): void {
  // An answer that names a request ends that request's wait (./view/connection, `answerWaits`).
  waits.answered(message);
  switch (message.type) {
    case "ready": {
      // The states as the window finds them, so no notification. Nothing is attached and nothing started.
      held.ready = true;
      // A daemon of a build before `answersUnknown` leaves a request it does not know unanswered, so each request sent to it from now on but a creation has a wait (./view/connection, `answerWaits`).
      waits.ready(message);
      held.paneKinds = message.paneKinds;
      held.sessions = message.sessions;
      held.workItems = message.workItems;
      takeRepositories(message);
      held.headless = message.headless;
      // A daemon of an earlier build sends no look.
      held.lastLook = message.lastLook ?? null;
      // A daemon of an earlier build, and one that can hold nothing, send no such choice, and the control is then hidden.
      held.keepAwake = message.keepAwake ?? null;
      showKeepAwake();
      // A daemon of an earlier build, and one given no reader of the machine, send no machine, and the Machine button is then hidden.
      held.machine = message.machine ?? null;
      showMachineEntry();
      // A daemon of an earlier build sends no models of the stages, and the Settings dialog then draws no row of a stage.
      held.stageModels = message.stageModels ?? null;
      showStageModels();
      // A window that connected again holds terminals made under what the daemon said before.
      showScrollback();
      // A daemon of an earlier build sends no notice of its agent.
      held.agentNotice = message.agentNotice ?? null;
      // A daemon that read its `repositories.json` or found none, and a daemon of an earlier build, send no notice of the store.
      held.storeNotice = message.storeNotice ?? null;
      // A daemon of an earlier build sends no accounts, and the window then shows no control of them.
      held.accounts = heldAccounts(message);
      showAccountsEntry();
      // The counts of this `ready` were read from git at this window's hello, so the work items the summary lists are chosen here, and held until the next load. What each line says is worked out again at each drawing.
      held.changed = held.lastLook ? changedSet(held.lastLook, held.workItems, held.sessions, held.paneKinds) : { ids: [], unread: [] };
      showPaneButtons();
      // The form's choice among the kinds of pane, the first that reports its agent's state chosen.
      const preferred = agentKind(held.paneKinds);
      kindField.replaceChildren(...held.paneKinds.map(({ kind, label }) => new Option(label, kind, kind === preferred, kind === preferred)));
      // The app opens on the summary where a work item changed since the person last looked, and on the inbox otherwise.
      if (held.changed.ids.length > 0) openSummary();
      else openList("inbox");
      // The dialog that asks before the daemon ends can be open before the lists are here, in a window the menu's click made.
      if (daemonDialog.open) showDaemonEnding();
      return;
    }
    case "inbox":
      takeLists(message);
      // The sign-in pane ended or was closed elsewhere.
      if (accountsDialog.open) showSignIn();
      return;
    case "accounts":
      // An account was added, renamed or made the default, here or in another client: every name drawn of one is drawn again.
      held.accounts = heldAccounts(message);
      showAccountsEntry();
      // What a person typed in the dialog stays: a change another client made closes no field of this one. The dialog's rows are drawn through the hold, as the lists are.
      draws.draw(drawAccountsDialog);
      // The lists stand as they were: each screen draws the names again.
      draws.draw(drawLists);
      return;
    case "stageModels":
      // A person's default of a stage changed, here or in another client.
      held.stageModels = message.stageModels;
      showStageModels();
      return;
    case "keepAwake":
      // The daemon's choice changed, here or in another client, or its hold began or ended.
      held.keepAwake = message.keepAwake;
      showKeepAwake();
      showStatus();
      return;
    case "heavyRuns":
      // The daemon answered the Machine dialog's opening with what each heavy command took.
      held.heavyRan = message.runs;
      if (MACHINE.dialog.open) showMachine();
      return;
    case "machine":
      // A cap changed, here or in another client, the count of agents or the queue of heavy commands changed, or the daemon read the machine again for this window.
      held.machine = message.machine;
      showMachineEntry();
      showScrollback();
      draws.draw(drawMachineDialog);
      // The queue moved, or the count against the cap: the status line, the lines that wait for the machine and the view's foot say it.
      draws.draw(drawLists);
      return;
    case "agentNotice":
      // The adapter's notice changed: the daemon asked it at its start, or again as a window connected.
      held.agentNotice = message.notice;
      showStatus();
      return;
    case "addEnded":
      // This window's add ended: the `accounts` before it carries the account where one came of it.
      takeAddEnded(message.says);
      return;
    case "started":
      tell("");
      // A sign-in pane is drawn in the Accounts dialog, which keeps receiving its output.
      if (accountsAsked.delete(message.requestId)) {
        takeStarted(message.session);
        takeSignInStarted(message.requestId, message.session);
        return;
      }
      takeStarted(message.session);
      detachUnshown(message.session.id);
      return;
    case "workItemCreated": {
      // The view is drawn from the list, and the `inbox` that carries the new work item comes after this answer.
      if (!held.workItems.some((known) => known.id === message.workItem.id)) held.workItems = [...held.workItems, message.workItem];
      // A base that could not be fetched, where the form said so only after the person pressed Create, is said here: the work item was cut where the clone held that base.
      tell(message.requestId === formRequest ? createdSays : "");
      if (message.requestId === formRequest) {
        formRequest = undefined;
        // Closed before the pane is shown, so the keyboard goes to the pane.
        if (workItemDialog.open) workItemDialog.close();
      }
      takeStarted(message.session);
      // The setup pane's output is sent to this window too, and drawn only once its tab is pressed, from the replay.
      const setupPane = message.workItem.setup?.paneId ?? null;
      if (setupPane !== null) detachUnshown(setupPane);
      openView(message.workItem.id);
      return;
    }
    case "workItemPlan": {
      // A daemon of an earlier build names no setup, no disk and no held branches.
      const plan = { branch: message.branch, worktree: message.worktree, localBases: message.localBases, remoteBases: message.remoteBases, held: message.held ?? null, defaultBase: message.defaultBase, setupCommand: message.setupCommand ?? null, includes: message.includes ?? false, disk: message.disk ?? null, owl: message.owl ?? false, defaultBranch: message.defaultBranch ?? null, personMerges: message.personMerges ?? [...PERSON_MERGES_DEFAULT] };
      if (!takeSettingsPlan(message.requestId, plan) && !takeRoutePlan(message.requestId, plan)) takePlan(message.requestId, plan);
      return;
    }
    case "issues":
    case "issue":
    case "foundIssues":
      issues.take(message);
      return;
    case "baseFetched":
      takeBase(message.requestId, { base: message.base, commit: message.commit, fetch: message.fetch, failure: message.failure, since: message.since });
      return;
    case "renamePlan":
      takeRenamePlan(message.requestId, { branch: message.branch, blocked: message.blocked });
      return;
    case "recordsPlan":
      takeRecordsPlan(message.requestId, message.plan);
      return;
    case "workItemLoss":
      if (!takeDeleteLoss(message.requestId, { loss: message.loss })) takeRemoveLoss(message.requestId, { loss: message.loss });
      return;
    case "done":
      // What the request changed arrives in the `inbox` that follows.
      tell("");
      // A refresh's `done` follows the `inbox` that answers it, which the window has drawn by now.
      if (refreshing.answered(message.requestId)) return;
      // A hand-over, of one issue or several, is answered with `done`, after the lists that hold its work items, and opens no pane, so the form closes on the inbox.
      if (message.requestId === formRequest) {
        formRequest = undefined;
        tell(createdSays);
        if (workItemDialog.open) workItemDialog.close();
        return;
      }
      takeTrashed(message);
      if (registering?.requestId === message.requestId) {
        // The form closes first, and the dialog of the records place then opens for a repository that lacks a part of it.
        const { folder } = registering;
        registering = undefined;
        if (answered(message.requestId, null)) afterRegistration(folder);
        return;
      }
      if (answered(message.requestId, null)) return;
      if (takeStageModelAnswer(message.requestId, null)) return;
      if (takeAccountsAnswer(message.requestId, null)) return;
      // The answers a person sent to a parked work item's questions, or to a request's batch, were taken.
      if (takeAnswers(message.requestId, null) || takeBatchAnswers(message.requestId, null) || takeAccountChange(message.requestId, null) || takePaneName(message.requestId, null)) return;
      takeRenamed(message);
      return;
    case "headless":
      takeHeadlessSession(message.headless);
      return;
    case "gateOutput":
      // What a broad gate's command printed, for the line whose "Show output" asked.
      takeGateOutput(message.requestId, { text: message.text, cut: message.cut });
      return;
    case "backRecords":
      // The records of the inspection of the view's work item, which its back asked for. An answer to an earlier ask is let go.
      takeBackRecords(message.requestId, message.records);
      return;
    case "recordFile":
      // The text of a record a stage left, which a press of "Show the record" on the sheet asked for. An answer to a line whose record was hidden since, or whose sheet was let go, is let go, and so is the refusal of one in the `error` arm below.
      takeRecordFile(message.requestId, { text: message.text, cut: message.cut });
      return;
    case "ledger":
      // So is the ledger's part of that work item.
      takeLedger(message.requestId, { entries: message.entries, unread: message.unread });
      return;
    case "headlessDropped":
      // The daemon drops only a session that ended, so no dialog that names the running sessions changes.
      dropHeadless(message.id);
      return;
    case "error": {
      // Nothing was created or started. Where the daemon does not know the request, each place below shows the window's sentence, which names "Restart Daemon…", in place of the daemon's (./view/connection, `refusalSays`).
      const said = refusalSays(message);
      requestRefused(message.requestId);
      // The refusal of a list, a search or a read of issues is the "Issue" field's to show, under it, with its own sentence for a daemon that lists or searches none.
      if (issues.refused(message)) return;
      // A refresh's refusal is said in the status line, and the lists stand as they were.
      if (refreshing.refused(message.requestId, said)) return;
      // A plan's refusal is the form's to show, under the name, and an earlier plan's is shown nowhere.
      if (takePlan(message.requestId, { error: said })) return;
      // The refusal of a base's fetch is the form's to show, under the menu.
      if (takeBase(message.requestId, { error: said })) return;
      // So is the refusal of a rename's plan the rename dialog's, and the refusal of the rename itself.
      if (takeRenamePlan(message.requestId, { error: said })) return;
      // The refusal of the plan that lists a repository's bases is the settings dialog's, and so is a refusal of what a dialog sent that dialog's.
      if (takeSettingsPlan(message.requestId, { error: said })) return;
      // So is the refusal of the route dialog's plan the route dialog's.
      if (takeRoutePlan(message.requestId, { error: said })) return;
      // A read of a loss that was refused is its dialog's to show.
      if (takeDeleteLoss(message.requestId, { error: said }) || takeRemoveLoss(message.requestId, { error: said })) return;
      // The refusal of the answers to a parked work item's questions is its view's section's to show, and the refusal of a pane's new name the rename dialog's.
      if (takeAnswers(message.requestId, said) || takeBatchAnswers(message.requestId, said) || takeAccountChange(message.requestId, said) || takePaneName(message.requestId, said)) return;
      // The refusal of a read of the records or of the ledger is the back's to show, in its place.
      if (takeBackRefusal(message.requestId, said)) return;
      // So is the refusal of a record's text, under the line that asked for it, and the refusal of one whose line let it go is said nowhere.
      if (takeRecordFile(message.requestId, { refusal: said })) return;
      // A refused plan of the records place is its dialog's to show.
      if (takeRecordsPlan(message.requestId, { error: said })) return;
      // A refused request of the Accounts dialog is said in it.
      if (takeAccountsAnswer(message.requestId, said)) return;
      // A refused default of a stage is the Settings dialog's to show.
      if (takeStageModelAnswer(message.requestId, said)) return;
      if (registering?.requestId === message.requestId) registering = undefined;
      // A removal that was refused moves no folder to the Trash.
      takeTrashRefused(message);
      if (answered(message.requestId, said)) {
        readAgain();
        return;
      }
      if (takeRenameRefusal(message, said)) return;
      if (message.requestId === formRequest && workItemDialog.open) {
        formRequest = undefined;
        formError.textContent = said;
        createButton.disabled = false;
      } else {
        tell(said);
      }
      return;
    }
    case "replay":
    case "output":
      write(message.id, message.type, message.data);
      if (message.type === "output") writeSignIn(message.id, message.data);
      return;
    case "exit":
      // The window draws nothing for it: the session's output ends with the exit line, and the `inbox` that follows lists the pane as ended.
      return;
    case "agent":
      // The window draws nothing for a hook event. Its state arrives in the lists of the `inbox` that follows.
      return;
  }
}

/** Tells the daemon that the person looked at what the window shows, as the window stops being in front of them. The daemon keeps the look. */
function looked(): void {
  if (connected()) send({ type: "looked" });
}

async function connect(): Promise<void> {
  const answer = await window.owlery.daemon();
  if ("error" in answer) {
    // No daemon to reach: the status line says why, and stays until the person starts the app again.
    tell(answer.error);
    return;
  }
  const { url, token } = answer;
  // Said in the status line from the socket's opening on, in place of the daemon's state, until a restart replaces the daemon and the window loads again.
  held.daemonNotice = daemonNotice(answer.otherBuild);
  const ws = new WebSocket(url);
  connectedBy(ws);
  ws.addEventListener("open", () => {
    tell("");
    ws.send(JSON.stringify({ type: "hello", token } satisfies ClientMessage));
  });
  ws.addEventListener("message", (event) => onMessage(JSON.parse(String(event.data)) as ServerMessage));
  ws.addEventListener("close", () => {
    // The daemon went away: reload, which finds or starts it again and opens as any load does.
    tell("Reconnecting to the daemon…");
    setTimeout(() => window.location.reload(), 1000);
  });
}

initSidebar(
  {
    openScreen,
    openView,
    openForm: openWorkItemForm,
    openRepositoryMenu(repositoryId, from) {
      const box = from.getBoundingClientRect();
      openRepositoryMenu(repositoryId, { x: box.left, y: box.bottom }, () => rowButton(repositoryId, ".repository-menu"));
    },
    openRecords,
    openHidden,
    search(query) {
      held.query = query;
      showNarrowed();
    },
    filter,
    refresh: () => refreshing.press(),
    leaveSearch() {
      const list = listInFront();
      if (list) list.focusLine(list.selected());
      // Where no list is in front the keyboard leaves the field for the page.
      if (document.activeElement === byId("search-field")) byId("search-field").blur();
    },
    // The person's own press, so the sidebar and the list in front draw at once.
    showEvery() {
      held.query = "";
      held.filter = "all";
      showNarrowed();
    },
  },
  MAC,
);
initSummary({ openInbox: () => openList("inbox"), openView });
initView(() => openList("inbox"), MAC, openView, openReverse, markTaken, (batch) => openQuestions(batch));
initQuestionScreen({ openInbox: () => openList("inbox") }, MAC);
initKeepAwake();
const THEME_NOT_SAVED = "The theme could not be saved.";
initTheme(window.owlery.appearance, {
  save: (choice) => window.owlery.saveAppearance(choice),
  changed: showTerminalColours,
  saved: () => untell(THEME_NOT_SAVED),
  notSaved: () => tell(THEME_NOT_SAVED),
});
// The editors and the terminals the Mac holds, which a menu offers to open a folder in. Until the answer a menu offers Finder alone.
void window.owlery.installedApps().then((apps) => {
  held.apps = apps;
});
// The keys pressed with the Command key are read before a terminal that has the focus reads them.
document.addEventListener("keydown", onCommandKey, { capture: true });
// The menu's key is read before a list's keys, which a menu that just opened no longer lets through.
document.addEventListener("keydown", onMenuKey);
document.addEventListener("keydown", onKey);
document.addEventListener("contextmenu", onContextMenu);
window.addEventListener("blur", looked);
window.addEventListener("pagehide", looked);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) looked();
});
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
kindField.addEventListener("change", () => showFormMode());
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
initWorkItemDialogs();
workItemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (registerOnly.checked) registerRepository();
  else createWorkItem();
});
registerOnly.closest("label")?.setAttribute("title", REGISTER_ONLY_SAYS);
registerOnly.addEventListener("change", () => showFormMode());
initRepositoryDialogs();
initAccounts();
initSettings();
// A link's card names the editor the person chose, read once the page loads and again at each Save (./app-settings).
void readEditorState();
byId("machine-button").addEventListener("click", () => {
  // Against a daemon that keeps no cap the button is hidden, and nothing opens over another dialog.
  if (held.machine === null || !opened(MACHINE)) return;
  openMachine();
});
// The daemon's `done` closes the dialog, and the `machine` after it carries the caps as they now stand.
initMachine((caps) => ask(MACHINE, (requestId) => ({ type: "setCaps", requestId, ...caps })));
initRemoval();
initRecords();

void connect();
