// The window: which of its screens is in front, the keys it reads, the table
// that takes each kind of the daemon's messages to its handler, and the
// wiring of its parts. The page's connection to the daemon, with the look for
// one after a failed start, is ./connect, and the board, the work items of a
// milestone beside each other, ./board. The "New work item"
// form, with the plan and the fetch of a base it asks the daemon for and its
// choice to register a repository alone, is ./form. The menus of a work item
// and of a repository, with what the press of each item does, a work item's
// restore and its move into a group and out of it among them, are ./menus,
// and the screen of a repository's archived work items that an item opens
// stands here. The Machine dialog is ./machine. The dialogs stand in modules
// of their own: a work item's rename, its account, its route and the reverse
// of a decision are ./work-item-dialogs; a repository's settings, its icon,
// the dialog of its new group and the list of the hidden ones are
// ./repository-dialogs; the dialog of its records place is ./records,
// that of its shared workflows and inspector modules ./adoptions, and that
// of its settle, which removes the settled work records, ./settle, with the
// dialogs that carry a decision or a row of it to an issue, ./carry, and that
// take the answer to a row, ./answer-row; its
// removal, with its two choices to delete from disk, a work item's archive
// with the dialog that names the sessions it ends, its delete with the
// dialog that names what would be lost, and the dialog that asks before the
// daemon ends, for a restart or for a complete quit, at a choice of the
// application menu, are ./removal; and the Accounts dialog is ./accounts,
// and the usage meter with its panel ./usage. The notice of a newer release
// and the update's dialog are ./update. The dialog that publishes a draft
// release is ./publish-draft.
// What a dialog's wait on the daemon's answer needs is ./dialog, and the
// lists several dialogs draw are ./dialog-lists. How a menu is drawn is ./menu. The theme, the appearance
// and their two controls are ./theme, and the choice of when the Mac is kept awake
// with its control is ./keep-awake. Who raises a notification, the system or,
// in an app started in the background, the page itself, is ./notifier. Which of
// the daemon's messages wait while the mouse's main button is held is
// ./answers, and why they do is ./press. The sidebar, the list with its preview, a
// work item's view and the summary are a module each, the view with its parts
// in the modules ./work-item-view names, and what each says and decides is a
// function of a module of ./view/.
import type { OwleryApi } from "../shared/ipc";
import { type Notice, noticesBetween } from "../shared/notices";
import type { ServerMessage } from "../shared/protocol";
import type { HeadlessInfo, SessionInfo } from "../shared/protocol-sessions";
import { PERSON_MERGES_DEFAULT } from "../shared/protocol-route";
import type { ListedRelease } from "../shared/protocol-release";
import type { Repository } from "../shared/protocol-repository";
import type { WorkItem } from "../shared/protocol-work-item";
import { listScreen, type ListScreen } from "./list";
import { initSettings, readEditorState, showBudgets, showStageModels, takeStageModelAnswer } from "./app-settings";
import { initKeepAwake, showKeepAwake } from "./keep-awake";
import { drawMachineDialog, initMachine, MACHINE, openMachine, showMachine, showMachineEntry } from "./machine";
import { menuOpen } from "./menu";
import { chooseNotifier, type Kept } from "./notifier";
import { initDecisionsInSight, listsTaken, viewOpened } from "./decisions-in-sight";
import { type Handlers, intake } from "./answers";
import { answerDraws, draws, frontDraws } from "./draws";
import { refresher } from "./refresh";
import { connect } from "./connect";
import { byId, connectedBy, held, request, send, waits, whenUnanswered } from "./shared";
import { focusSearch, initSidebar, showRefresh, showSidebar, showStatus, tell, untell, type Front, type NavScreen } from "./sidebar";
import { initSummary, pressMain, redrawSummary, showSummary } from "./summary";
import { initQuestionScreen, redrawQuestionScreen, showQuestionScreen, takeBatchAnswers } from "./question-screen";
import { joinSignIn, showSignIn, takeSignInStarted, writeSignIn } from "./sign-in-pane";
import { takeBoardRecord } from "./board-record";
import { initBoard, leaveBoard, redrawBoard, showBoard, takeBoardMilestones, takeBoardPath, takeBoardRefusal, takeMilestoneRead } from "./board";
import { initTheme } from "./theme";
import { heldAccounts } from "./view/accounts";
import { daemonLists, daemonNotice, refusalSays } from "./view/connection";
import { agentKind } from "./view/form";
import { commandKey, inboxKey, type StateFilter } from "./view/lists";
import { menuKey, menuTarget } from "./view/menus";
import { noticeOpens } from "./view/notice-opens";
import { changedSet, changedSetAfter } from "./view/summary";
import { backToView, enterView, initView, joinSession, leaveView, showPaneButtons, showView, takeStarted } from "./work-item-view";
import { takeWorkflowDraft } from "./workflow-edit";
import { showTerminalColours } from "./screens";
import { detachUnshown, dropClosed, onStage, showScrollback, write } from "./stage";
import { findable, finding, openFind, stepFind } from "./find-bar";
import { closeDialog, closeFront, showClosing, takeAccountChange, takePaneName } from "./tabs";
import { dropHeadless, requestRefused, takeAnswers, takeGateOutput, takeHeadless } from "./column";
import { takeCheckOutput, takeCheckOutputRefusal } from "./check-output";
import { takePullRequestComments, takePullRequestCommentsChanged, takePullRequestCommentsDone, takePullRequestCommentsHanded, takePullRequestCommentsRefusal } from "./pull-request-comments";
import { takeMerged, takeMergeRefusal } from "./merge-pull-request";
import { takeOpened, takeOpenRefused } from "./open-pull-request";
import { takePath, takePathRefusal } from "./path-strip";
import { takePullRequestRetryDone, takePullRequestRetryRefusal } from "./pull-request-retry";
import { takeInspectionRefusal, takeInspectionStarted } from "./new-inspection";
import { drawDialog as drawWithout, takeStopAnswer } from "./wait";
import { takeBackRefusal, takeLedger, takeBackRecords, takeRecordFile } from "./sheet";
import { takeLedgerExport, takeLedgerExportRefusal } from "./ledger-export";
import { takeChangesRefusal, takeDiffFile, takeDiffFiles, takeFileAt } from "./diff-view";
import { takeFilesRefusal, takeFolderRead, takeWorktreeFile } from "./files-view";
import { forgetEdits, takeFileSaved, takeSaveRefusal } from "./file-edit";
import { takeUnsavedEdit, takeUnsavedEditDropped, takeUnsavedEditKept, takeUnsavedEditRefusal } from "./unsaved-edits";
import { takeCommentKey, takeLineComments, takeLineCommentsChanged, takeLineCommentsRefusal, takeLineCommentsSent } from "./line-comments";
import { takeIndexChanged, takeIndexRefusal } from "./stage-controls";
import { takeCommitted, takeHandRefusal, takePushed } from "./commit-bar";
import { repositoryOf, dialogOpen, ask, answered, opened, refusalsInSight, refusedOnceClosed, roomOfEnds } from "./dialog";
import { takeRoutePlan, takeRenamePlan, openReverse, initWorkItemDialogs } from "./work-item-dialogs";
import { hiddenDialog, showHidden, takeSettingsPlan, openHidden, initRepositoryDialogs, redrawSettingsReady, settingsRefused } from "./repository-dialogs";
import { openRecords, recordsPlaceDialog, askRecordsPlan, showRecords, takeRecordsPlan, initRecords } from "./records";
import { conversationsDialog, initConversations, showConversations, takeConversations, takeConversationsRefusal } from "./conversations-dialog";
import { adoptionsDialogElement, askAdoptionPlan, showAdoptions, showsAdoptionPlan, takeAdoptions, takeAdoptionPlan, takeAdoptionsRefusal, takePublishMark, takeSharedFound, takeSourceListing, takeSourceUsers, initAdoptions } from "./adoptions";
import { initRelease, openRelease, releaseConnectionClosed, releaseDialogElement, releasesInFront, showRelease, takeHandOverDone, takeRelease, takeReleaseRefusal } from "./release-dialog";
import { backToSettle, initSettle, settleDialogElement, showSettle, takeMarked, takeSettlePlan, takeSettled, tellEnded } from "./settle";
import { initAnswerRow, showAnswerRow, takeAnswered, takeAnswerPlan } from "./answer-row";
import { initCarry, showCarry, takeCarried, takeCarryDraft, takeCarryRefusal } from "./carry";
import { initPublishDraft, publishDraftDialog, showPublishDraft, takeNoteComposed, takePublishDraftRefusal, takePublished } from "./publish-draft";
import { deleteDialog, readDeleteLoss, removeDialog, forgetRemoveLosses, showRemove, sessionsDialog, showArchive, readArchivePlan, takeArchivePlan, takeArchivePlanRefused, showDelete, daemonDialog, showDaemonEnding, takeDeleteLoss, takeRemoveLoss, takeTrashed, takeTrashRefused, initRemoval } from "./removal";
import { accountsDialog, drawAccountsDialog, showAccountsEntry, takeAddEnded, accountsAsked, takeAccountsAnswer, initAccounts } from "./accounts";
import { drawUsage, initUsage, takeUsageAnswer } from "./usage";
import { initUpdate, noticeButton } from "./update";
import { lineOf, rowOf, rowButton, openRepositoryMenu, openWorkItemMenu, initMenus } from "./menus";
import { initRestore, readRestorePlan, restore, restoreDialogElement, showRestore, takeRestorePlan, takeRestorePlanRefused } from "./restore";
import { openWorkItemForm, workItemDialog, issues, takeLateRegistration, kindField, formRequest, createdSays, takeCreated, takePlan, takeBase, takeHandedOver, takeRegistered, takeRegistrationRefused, takeFormRefusal, initForm } from "./form";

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

// The Command key's place is the Control key's where the keyboard has none.
const MAC = navigator.platform.startsWith("Mac");

// The screen in front. None is before the daemon's `ready`, and it is kept nowhere else, so a reload opens on the summary or on the inbox.
let front: Front = null;

const screens: Record<Exclude<Front, null>, HTMLElement> = {
  summary: byId("summary-screen"),
  inbox: byId("inbox-screen"),
  questions: byId("questions-screen"),
  board: byId("board-screen"),
  history: byId("history-screen"),
  archived: byId("archived-screen"),
  view: byId("work-item-view"),
};

const lists: Record<"inbox" | "history" | "archived", ListScreen> = {
  inbox: listScreen("inbox", { openView, filter, restore }, MAC),
  history: listScreen("history", { openView, filter, restore }, MAC),
  archived: listScreen("archived", { openView, filter, restore }, MAC),
};

/** The list on screen, where the inbox screen, the history screen or the archived screen is in front. */
function listInFront(): ListScreen | undefined {
  return front === "inbox" || front === "history" || front === "archived" ? lists[front] : undefined;
}

/** Shows one of the screens beside the sidebar, hides every other, and has the sidebar mark it. The board lets go of what it holds as another comes in front. */
function bringToFront(screen: Exclude<Front, null>): void {
  if (screen !== "board") leaveBoard();
  front = screen;
  for (const [name, element] of Object.entries(screens)) element.hidden = name !== screen;
  showSidebar(front);
}

/** Puts a work item's view in front: of any screen, the view of another work item among them. Where `pane` is given, that pane is the one in front of the view. */
function openView(workItemId: number, pane?: number): void {
  enterView(workItemId, pane);
  bringToFront("view");
  showView();
  viewOpened();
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

/** Puts the board in front, at the milestone picked last. The keyboard is on the lane of a work item whose view the person leaves, where it has one. */
function openBoard(): void {
  const left = leaveView();
  bringToFront("board");
  showBoard(left);
}

function openScreen(screen: NavScreen): void {
  // The sidebar is displayed before the daemon's `ready`, and no screen is.
  if (!held.ready) return;
  if (screen === "summary") openSummary();
  else if (screen === "questions") openQuestions();
  else if (screen === "board") openBoard();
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
 * move the selection, ⇧J and ⇧K move it to the first line of the next and
 * the previous group, the inbox's states, and Enter opens the selected work
 * item's view. On the
 * archived screen J and K move the selection and Enter does nothing: an
 * archived work item has no view. On the summary screen Enter presses the
 * main control, read under the same conditions, and J and K do nothing.
 */
function onKey(event: KeyboardEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const key = inboxKey(
    { code: event.code, modified: event.ctrlKey || event.metaKey || event.altKey, shift: event.shiftKey },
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

/** After a refusal of what a dialog sent: the delete dialog and the removal's dialog each read anew what a delete would lose, since a refusal says the loss the person read may no longer stand. The dialog of the records place, that of the shared workflows, the archive dialog and the restore dialog ask for their plans anew, for the same reason, and the dialog of "Start without…" draws the lists that came while its request was on its way. */
function readAgain(): void {
  drawWithout();
  if (recordsPlaceDialog.open) askRecordsPlan();
  if (sessionsDialog.open) readArchivePlan();
  if (restoreDialogElement.open) readRestorePlan();
  if (showsAdoptionPlan()) askAdoptionPlan();
  if (deleteDialog.open) readDeleteLoss();
  if (removeDialog.open) {
    forgetRemoveLosses();
    showRemove();
  }
}

/**
 * Takes a headless session the daemon sent, and names it in the removal's dialog, in the dialog before an archive, in the delete dialog and in the dialog that asks before the daemon ends, where one is open: a session that started or ended is one the dialog has to say. Each of those draws goes through the hold, as `drawLists` does, so a press held in the dialog that an agent's begin or end draws anew keeps its click.
 */
function takeHeadlessSession(headless: HeadlessInfo): void {
  takeHeadless(headless);
  // The usage panel counts the sessions that run under each account. Its blocks are buttons a draw replaces, so it is drawn through the hold, as `drawLists` is, and a press held in the open panel keeps its click.
  draws.draw(drawUsage);
  if (removeDialog.open) draws.draw(showRemove);
  if (sessionsDialog.open) draws.draw(showArchive);
  if (deleteDialog.open) draws.draw(showDelete);
  if (daemonDialog.open) draws.draw(showDaemonEnding);
}

/** Takes the repositories and the archived work items of a `ready` or an `inbox`. */
function takeRepositories(message: { repositories?: Repository[]; archived?: WorkItem[]; releases?: ListedRelease[] }): void {
  const lists = daemonLists(message);
  held.repositories = lists.repositories;
  held.archived = lists.archived;
  held.releases = message.releases ?? [];
}

/** Answers a person's click on a notification of the page's own whose notice opens `opens`: the window asks the main process to bring it forward, and opens that. */
function onNoticeClick(opens: string): void {
  void window.owlery.comeForward();
  openNotice(opens);
}

/** Opens what a click on a notification the daemon had shown names, where one waits. The main process has brought the window forward by then. */
async function openClicked(): Promise<void> {
  const opens = await window.owlery.clickedNotice();
  if (opens !== null) openNotice(opens);
}

/**
 * Puts in front what a clicked notice opens as the lists stand at the click
 * (./view/notice-opens, `noticeOpens`): a work item's view, where its
 * questions are answered and its chain is started again, the question
 * screen at a request, or the dialog "Open a release" of a release's
 * repository. Where the click opens none, the screen in front stays. The "New
 * work item" form stays open over it, and so does any other dialog that is
 * open, over which the dialog of a release does not open.
 */
function openNotice(opens: string): void {
  const shown = noticeOpens(opens, held);
  if (shown === null) return;
  if ("request" in shown) openQuestions(shown.request);
  else if ("releasesOf" in shown) openRelease(shown.releasesOf);
  else openView(shown.workItemId, shown.pane ?? undefined);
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
  // The meter and the open usage panel read the accounts, the panes and the work items.
  drawUsage();
  // The archived screen lists the archived work items of a repository the daemon keeps.
  if (front === "archived" && !repositoryOf(held.archivedOf)) openList("inbox");
  else listInFront()?.show();
  if (front === "view") showView();
  // The summary in front says each line as the lists now give it, and the keyboard stays where it was.
  if (front === "summary") redrawSummary();
  // The question screen in front lists the ready requests as the lists now give them, and what the person chose and typed stays.
  if (front === "questions") redrawQuestionScreen();
  if (front === "board") redrawBoard();
  // A dialog that names what the daemon lists says the lists as they are now.
  if (hiddenDialog.open) showHidden();
  redrawSettingsReady();
  if (removeDialog.open) showRemove();
  if (sessionsDialog.open) showArchive();
  if (restoreDialogElement.open) showRestore();
  if (deleteDialog.open) showDelete();
  if (daemonDialog.open) showDaemonEnding();
  if (closeDialog.open) showClosing();
  if (recordsPlaceDialog.open) showRecords();
  if (conversationsDialog.open) showConversations();
  if (adoptionsDialogElement.open) showAdoptions();
  if (releaseDialogElement.open) showRelease();
  if (settleDialogElement.open) showSettle();
  showCarry();
  showAnswerRow();
  if (publishDraftDialog.open) showPublishDraft();
  // The form's "Issue" field says whether the repository lacks the records place, and which work item carries an issue, as the lists now give them. Drawn only at
  // the field's own events and at the answers to its own requests, a sentence the lists had made false stood until the press of Create blurred the field, and the
  // form drawn without it moved Create away from the press before its release, so no click came (issue #440).
  if (workItemDialog.open) issues.redraw();
}

/** Raises a notification for each notice, which answers a click with what the notice opens. */
function raise(notices: readonly Notice[]): void {
  for (const { title, body, opens } of notices) notifier.raise(title, body).onclick = () => onNoticeClick(opens);
}

/** Takes the daemon's lists at an `inbox`: raises a notification that answers a click for each notice of what changed since the lists before (../shared/notices, `noticesBetween`), drops the closed panes, lets go the unsaved edits kept for work items the lists no longer hold, and draws the sidebar and the screen in front through the hold. */
function takeLists(next: { sessions: SessionInfo[]; workItems: WorkItem[]; repositories?: Repository[]; archived?: WorkItem[] }): void {
  const before = { sessions: held.sessions, workItems: held.workItems, archived: held.archived, repositories: held.repositories, releases: held.releases };
  held.sessions = next.sessions;
  held.workItems = next.workItems;
  forgetEdits(held.workItems);
  // An inspection the daemon read after `ready` joins the changed set once, where it cleared or lapsed since the look. No other change after `ready` joins it.
  if (held.lastLook) held.changed = changedSetAfter(held.lastLook, held.changed, held.workItems);
  takeRepositories(next);
  listsTaken();
  // What is in front of a focused window is what the person is looking at: a pane on the stage, whether or not it has the keyboard, the work item whose view is in front, and the releases of the repository whose dialog is open.
  const inFront = document.hasFocus() ? { workItem: front === "view" ? held.viewing : undefined, release: releasesInFront(), panes: new Set(held.sessions.map(({ id }) => id).filter((id) => onStage(id))) } : null;
  raise(noticesBetween({ before, now: held, paneKinds: held.paneKinds, inFront, endsTold: held.wayBacksTold, mergesLeftTold: held.mergesLeftTold, releaseStopsTold: held.releaseStopsTold }));
  dropClosed(new Set(held.sessions.map((session) => session.id)));
  draws.draw(drawLists);
  // The Machine dialog names a session that waits by its chain's stage, which an `inbox` after the `machine` that queued it carries. It is its own draw, not a part of `drawLists`, since a `machine` message draws both.
  draws.draw(drawMachineDialog);
  // The repository a registration added is in these lists, and not in the ones its answer found.
  takeLateRegistration();
}

/** Takes an answer to the "Issue" field's list, read or search of a repository's issues, while the form is open. Each opening asks anew. */
function takeIssues(message: Extract<ServerMessage, { type: "issues" | "issue" | "foundIssues" }>): void {
  if (workItemDialog.open) issues.take(message);
}

/** Takes a session's output, or the replay of what it printed before. */
function takeOutput(message: Extract<ServerMessage, { type: "replay" | "output" }>): void {
  write(message.id, message.type, message.data);
  if (message.type === "output") writeSignIn(message.id, message.data);
}

const HANDLERS: Handlers = {
  ready(message) {
    // The states as the window finds them, so no notification but for what happened while no window was connected and nobody was told, which `ready` names at its end. Nothing is attached and nothing started.
    held.ready = true;
    // A daemon of a build before `answersUnknown` leaves a request it does not know unanswered, so each request sent to it from now on but a creation has a wait (./view/connection, `answerWaits`).
    waits.ready(message);
    held.paneKinds = message.paneKinds;
    held.sessions = message.sessions;
    held.workItems = message.workItems;
    takeRepositories(message);
    held.headless = message.headless;
    listsTaken();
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
    // A daemon of an earlier build sends no budgets, and the window then holds none.
    held.budgets = message.budgets ?? null;
    showBudgets();
    // A window that connected again holds terminals made under what the daemon said before.
    showScrollback();
    // A daemon of an earlier build sends no notice of its agent.
    held.agentNotice = message.agentNotice ?? null;
    // A daemon that has no unread file to say, and a daemon of an earlier build, send no notice of the stores.
    held.storeNotice = message.storeNotice ?? null;
    held.releasesNotice = message.releasesNotice ?? null;
    // A daemon of an earlier build sends no accounts, and the window then shows no control of them.
    held.accounts = heldAccounts(message);
    showAccountsEntry();
    drawUsage();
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
    for (const { workItemId, commit } of message.wayBacksTold ?? []) held.wayBacksTold.set(workItemId, commit);
    for (const { workItemId, refusal } of message.mergesLeftTold ?? []) held.mergesLeftTold.set(workItemId, refusal);
    for (const { releaseId, stop } of message.releaseStopsTold ?? []) held.releaseStopsTold.set(releaseId, stop);
    raise(message.notices ?? []);
    // A click that opened the app, or came while the page loaded, waits for these lists.
    void openClicked();
  },
  inbox(message) {
    takeLists(message);
    // The sign-in pane ended or was closed elsewhere.
    if (accountsDialog.open) showSignIn();
  },
  accounts(message) {
    // An account was added, renamed or made the default, here or in another client: every name drawn of one is drawn again.
    held.accounts = heldAccounts(message);
    showAccountsEntry();
    // What a person typed in the dialog stays: a change another client made closes no field of this one. The dialog's rows are drawn through the hold, as the lists are.
    draws.draw(drawAccountsDialog);
    // The lists stand as they were: each screen draws the names again.
    draws.draw(drawLists);
  },
  stageModels(message) {
    // A person's default of a stage changed, here or in another client.
    held.stageModels = message.stageModels;
    showStageModels();
  },
  budgets(message) {
    // A budget changed, here or in another client.
    held.budgets = message.budgets;
    showBudgets();
  },
  keepAwake(message) {
    // The daemon's choice changed, here or in another client, or its hold began or ended.
    held.keepAwake = message.keepAwake;
    showKeepAwake();
    showStatus();
  },
  heavyRuns(message) {
    // The daemon answered the Machine dialog's opening with what each heavy command took.
    held.heavyRan = message.runs;
    if (MACHINE.dialog.open) showMachine();
  },
  machine(message) {
    // A cap changed, here or in another client, the count of agents or the queue of heavy commands changed, or the daemon read the machine again for this window.
    held.machine = message.machine;
    showMachineEntry();
    showScrollback();
    draws.draw(drawMachineDialog);
    // The queue moved, or the count against the cap: the status line, the lines that wait for the machine and the view's foot say it.
    draws.draw(drawLists);
  },
  agentNotice(message) {
    // The adapter's notice changed: the daemon asked it at its start, or again as a window connected.
    held.agentNotice = message.notice;
    showStatus();
  },
  addEnded(message) {
    // This window's add ended: the `accounts` before it carries the account where one came of it.
    takeAddEnded(message.says);
  },
  started: {
    joins(message) {
      joinSession(message.session);
      // The output of a sign-in's pane comes at once, and waits for the terminal the rest of this answer gives it.
      joinSignIn(message.requestId, message.session.id);
    },
    takes(message) {
      tell("");
      // A restore whose setup started a pane closes its dialog.
      answered(message.requestId, null);
      // A sign-in pane is drawn in the Accounts dialog, which keeps receiving its output.
      if (accountsAsked.delete(message.requestId)) {
        takeStarted(message.session);
        takeSignInStarted(message.requestId, message.session);
        return;
      }
      takeStarted(message.session);
      // After the pane came in front, which waits for the end of a press, a drag among them: until then no screen shows it, and it is asked for no detach.
      frontDraws.draw(() => detachUnshown(message.session.id));
      // A bring-in's answer closes the dialog of the conversations, and the new pane stands in front.
      answered(message.requestId, null);
    },
  },
  workItemCreated: {
    joins(message) {
      // The view is drawn from the list, and the `inbox` that carries the new work item comes after this answer.
      if (!held.workItems.some((known) => known.id === message.workItem.id)) held.workItems = [...held.workItems, message.workItem];
      // A creation that named no kind of pane carries none.
      if (message.session !== null) joinSession(message.session);
    },
    takes(message) {
      // A base that could not be fetched, where the form said so only after the person pressed Create, is said here: the work item was cut where the clone held that base.
      tell(message.requestId === formRequest ? createdSays : "");
      takeCreated(message);
      if (message.session !== null) takeStarted(message.session);
      // The setup pane's output is sent to this window too, and drawn only once its tab is pressed, from the replay.
      const setupPane = message.workItem.setup?.paneId ?? null;
      if (setupPane !== null) detachUnshown(setupPane);
      // The view comes in front once no press is held, where the lists still hold the work item then.
      frontDraws.draw(() => {
        if (held.workItems.some((known) => known.id === message.workItem.id)) openView(message.workItem.id);
      });
    },
  },
  workItemPlan(message) {
    // A daemon of an earlier build names no setup, no disk and no held branches.
    const plan = { branch: message.branch, worktree: message.worktree, localBases: message.localBases, remoteBases: message.remoteBases, held: message.held ?? null, defaultBase: message.defaultBase, setupCommand: message.setupCommand ?? null, setupCommandFrom: message.setupCommandFrom, repositorySetup: message.repositorySetup, includes: message.includes ?? false, disk: message.disk ?? null, owl: message.owl ?? false, defaultBranch: message.defaultBranch ?? null, personMerges: message.personMerges ?? [...PERSON_MERGES_DEFAULT] };
    if (!takeSettingsPlan(message.requestId, plan) && !takeRoutePlan(message.requestId, plan)) takePlan(message.requestId, plan);
  },
  issues: takeIssues,
  issue: takeIssues,
  foundIssues: takeIssues,
  baseFetched(message) {
    takeBase(message.requestId, { base: message.base, commit: message.commit, fetch: message.fetch, failure: message.failure, since: message.since });
  },
  renamePlan(message) {
    takeRenamePlan(message.requestId, { branch: message.branch, blocked: message.blocked });
  },
  recordsPlan(message) {
    takeRecordsPlan(message.requestId, message.plan);
  },
  settlePlan(message) {
    if (!takeSettlePlan(message.requestId, message.plan)) takeAnswerPlan(message.requestId, message.plan);
  },
  // The answers of the dialog of a carry (#139), each its own to take: an answer to a draft of a dialog that closed since is let go, and one to a carry is said wherever the person then is.
  carryDraft(message) {
    takeCarryDraft(message.requestId, message.draft);
  },
  carried: takeCarried,
  workItemLoss(message) {
    if (!takeDeleteLoss(message.requestId, { loss: message.loss })) takeRemoveLoss(message.requestId, { loss: message.loss });
  },
  // The plan of an archive is the archive dialog's, or the menu's press that opens it, and the plan of a restore the restore dialog's; an answer to a read neither waits on any longer is dropped.
  archivePlan(message) {
    takeArchivePlan(message.requestId, message);
  },
  restorePlan(message) {
    takeRestorePlan(message.requestId, message);
  },
  pullRequestMerged(message) {
    // The press of "Merge" went through: the `inbox` that follows carries the merged pull request, which the view's section and the line say.
    takeMerged(message.requestId);
  },
  done(message) {
    // What the request changed arrives in an `inbox` of its own, beside this answer (../shared/protocol). What the daemon says of it, such as what git left, is said here, or in the settings where they are open and wait on it.
    tell(message.said ?? "");
    // A refresh's `done` follows the `inbox` that answers it, which the window has drawn by now.
    if (refreshing.answered(message.requestId)) return;
    // A hand-over, of one issue or several, is answered with `done`, after the lists that hold its work items, and opens no pane, so the form closes on the inbox.
    if (takeHandedOver(message)) return;
    // So is a press of "Hand over" in the dialog "Open a release", which stays open on the lists that came before (#1238).
    if (takeHandOverDone(message.requestId)) return;
    takeTrashed(message);
    if (takeRegistered(message)) return;
    // The commit of a settle, and a step marked taken in its dialog, leave the dialog open, which reads the plan again. An answer to a row closes its own dialog.
    if (takeSettled(message.requestId, null) || takeMarked(message.requestId, null) || takeAnswered(message.requestId, null)) return;
    if (answered(message.requestId, null, message.said)) {
      // A dialog that stays open shows the words itself. In the status line they would stand on in the ink of a failure after the person closed it.
      if (dialogOpen()) untell(message.said ?? "");
      return;
    }
    if (takeStageModelAnswer(message.requestId, null)) return;
    // A press of "Retry pull request" started the chain, or one of "Stop" stopped it, which the `inbox` that follows carries.
    if (takePullRequestRetryDone(message.requestId) || takeStopAnswer(message.requestId, null)) return;
    // A press of "Set aside" on what others wrote on a pull request was taken, and the lists that follow carry it.
    if (takePullRequestCommentsDone(message.requestId)) return;
    if (takeAccountsAnswer(message.requestId, null)) return;
    if (takeUsageAnswer(message.requestId, null)) return;
    // The answers a person sent to a parked work item's questions, or to a request's batch, were taken.
    void (takeAnswers(message.requestId, null) || takeBatchAnswers(message.requestId, null) || takeAccountChange(message.requestId, null) || takePaneName(message.requestId, null));
  },
  headless(message) {
    takeHeadlessSession(message.headless);
  },
  // A press of "Open pull request" is over; the lists that follow carry the pull request.
  pullRequestOpened: takeOpened,
  inspectionStarted(message) {
    // The chain a press of "New inspection", "First inspection" or "Continue chain" asked for started, and the `inbox` that follows carries it.
    takeInspectionStarted(message.requestId);
  },
  gateOutput(message) {
    // What a broad gate's command printed, for the line whose "Show output" asked.
    takeGateOutput(message.requestId, { text: message.text, cut: message.cut });
  },
  checkOutput(message) {
    // The text of a failed check's output, for the row whose "Show output" asked. An answer to a press a later one replaced is let go.
    takeCheckOutput(message);
  },
  pullRequestComments(message) {
    // The texts of what others wrote on the view's work item's pull request, which its section asked for. An answer to an earlier ask is let go.
    takePullRequestComments(message);
  },
  // The daemon's word that a text of what others wrote on a work item's pull request changed, which the section then reads again where it shows that work item.
  pullRequestCommentsChanged: takePullRequestCommentsChanged,
  // The path of a work item, which a lane of the board or the strip under its approval line asked for. An answer to a work item neither shows any more is let go.
  path: (message) => void (takeBoardPath(message) || takePath(message)),
  backRecords(message) {
    // The records of the inspection of the view's work item, which its back asked for. An answer to an earlier ask is let go.
    takeBackRecords(message.requestId, message.records);
  },
  recordFile(message) {
    // The text of a record a stage left, which a press of "Show the record" on the sheet asked for, or one on a step of an archived work item's lane on the board. An answer to a line whose record was hidden since, or whose sheet was let go, is let go, and so is the refusal of one in the `error` handler below.
    const answer = { text: message.text, cut: message.cut };
    if (!takeBoardRecord(message.requestId, answer)) takeRecordFile(message.requestId, answer);
  },
  // The answers to the reads of a work item's Changes tab and of a finding's file there. An answer to a read the tab let go is let go.
  diffFiles: takeDiffFiles,
  diffFile: takeDiffFile,
  fileAt: takeFileAt,
  // The answers to the reads of a work item's Files tab, its folders and its file. An answer to a read the tab let go is let go.
  folder: takeFolderRead,
  worktreeFile: takeWorktreeFile,
  // The answers to the line comments of the Changes tab, and the daemon's word that a work item's comments changed, which reads them again. An answer to a request the tab let go is let go.
  lineComments: takeLineComments,
  lineCommentsSent(message) {
    // A send of the tab's comments, or a hand of what others wrote on a pull request, which the view's pull request section says.
    if (!takeLineCommentsSent(message)) takePullRequestCommentsHanded(message);
  },
  lineCommentsChanged: takeLineCommentsChanged,
  // The answers to a staging control's act and to the commit bar's, after which the tab reads its source again or the bar says what was pushed.
  indexChanged: takeIndexChanged,
  committed: takeCommitted,
  pushed: takePushed,
  // The answer to a save of the Files tab, after which its file is read again. An answer to a save of an edit the tab let go is let go.
  worktreeFileSaved: takeFileSaved,
  // The answers to a hand-over, a letting go and a read of a work item's unsaved edit at the daemon, which the Files tab's edit sends and takes back after a load. An answer to another client's request is let go.
  unsavedEditKept: takeUnsavedEditKept,
  unsavedEditDropped: takeUnsavedEditDropped,
  unsavedEdit: takeUnsavedEdit,
  // The loaders' reading of a workflow file's or an inspector module's text, which its file's head in the Files tab says.
  workflowDraft: takeWorkflowDraft,
  conversations(message) {
    takeConversations(message.requestId, message.conversations, message.unread);
  },
  ledger(message) {
    // So is the ledger's part of that work item.
    takeLedger(message.requestId, { entries: message.entries, unread: message.unread });
  },
  // The answer to a press of "Copy ledger as Markdown", whose document goes on the clipboard.
  ledgerExport: takeLedgerExport,
  headlessDropped(message) {
    // The daemon drops only a session that ended, so no dialog that names the running sessions changes.
    dropHeadless(message.id);
  },
  error(message) {
    // Nothing was created or started. Where the daemon does not know the request, each place below shows the window's sentence, which names "Restart Daemon…", in place of the daemon's (./view/connection, `refusalSays`).
    const said = refusalSays(message);
    requestRefused(message.requestId);
    settingsRefused(message.requestId);
    // A refused press of "Open pull request" is said under its control.
    if (takeOpenRefused(message.requestId, said)) return;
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
    // So is a refused read of an archive's plan or of a restore's, or the status line's where a menu's press asked it. A daemon of an earlier build that does not know the read of an archive's plan archives with the folder kept, which the window then asks for.
    if (takeArchivePlanRefused(message.requestId, said, message.unknown === true) || takeRestorePlanRefused(message.requestId, said)) return;
    // The refusal of the answers to a parked work item's questions is its view's section's to show, the refusal of a pane's new name the rename dialog's, and the refusal of a press of "New inspection", "First inspection" or "Continue chain" stands under its button.
    if (takeAnswers(message.requestId, said) || takeBatchAnswers(message.requestId, said) || takeAccountChange(message.requestId, said) || takePaneName(message.requestId, said) || takeInspectionRefusal(message.requestId, said)) return;
    // The refusal of a press of "Merge" stands under the button, and so do those of "Retry pull request" and of a waiting chain's "Stop" under their own.
    if (takeMergeRefusal(message.requestId, said) || takePullRequestRetryRefusal(message.requestId, said) || takeStopAnswer(message.requestId, said)) return;
    // The refusal of a read of the records or of the ledger is the back's to show, in its place.
    if (takeBackRefusal(message.requestId, said)) return;
    // So is the refusal of a path the strip's, under the approval line, or its lane's on the board, whose other refusals it says too.
    if (takeBoardRefusal(message.requestId, said) || takePathRefusal(message.requestId, message)) return;
    // So is the refusal of a record's text, under the line that asked for it, and the refusal of one whose line let it go is said nowhere.
    if (takeBoardRecord(message.requestId, { refusal: said }) || takeRecordFile(message.requestId, { refusal: said })) return;
    // So is the refusal of a failed check's output, under the row whose "Show output" asked for it.
    if (takeCheckOutputRefusal(message.requestId, said)) return;
    // So is the refusal of a read of what others wrote on a pull request, under its rows, and of a press of its "Hand to the crafter" or "Set aside", under the buttons.
    if (takePullRequestCommentsRefusal(message.requestId, said)) return;
    // The refusal of a read of the Changes tab is said in its place, or in the place of the file that asked.
    if (takeChangesRefusal(message.requestId, said)) return;
    // So is the refusal of a read of the Files tab, in the place of the folder or the file, with the tab's own sentence for a daemon that reads no worktree's files, and the refusal of a save, in the file's head, with its own sentence for a daemon that saves none.
    if (takeFilesRefusal(message.requestId, message) || takeSaveRefusal(message.requestId, message)) return;
    // So is the refusal of a hand-over of an unsaved edit, in the file's head, and nowhere for a daemon that does not know it; a refused letting go or read of one is the edit's own.
    if (takeUnsavedEditRefusal(message.requestId, message)) return;
    // So is the refusal of a comment's request, in the composer, the edit or the bar.
    if (takeLineCommentsRefusal(message.requestId, said)) return;
    // So is a staging control's refused act, in the tab's bar, and a refused commit or push, in its commit bar.
    if (takeIndexRefusal(message.requestId, said) || takeHandRefusal(message.requestId, said)) return;
    // A refused plan of the records place is its dialog's to show, and so is a refused read of the dialog of the shared workflows, where its answer would stand.
    if (takeRecordsPlan(message.requestId, { error: said })) return;
    if (takeConversationsRefusal(message.requestId, said)) return;
    if (takeAdoptionsRefusal(message.requestId, said)) return;
    // A refused copy of a repository's ledger is said in the status line, with its own sentence for a daemon that does not know it.
    if (takeLedgerExportRefusal(message)) return;
    // The refusal of a list, of the plan or of the ask for a proposal of the dialog "Open a release" is said in its place, and that of a press the dialog waits on in the dialog, or in the status line where the dialog closed since.
    if (takeReleaseRefusal(message)) return;
    // So is a refused plan of the settle, in place of its parts, and a refused commit of it or a refused mark of a step, above the dialog's foot, after which the dialog reads the plan again; and so is a refused answer to a row, in the dialog that took it.
    if (takeSettlePlan(message.requestId, { refusal: message }) || takeAnswerPlan(message.requestId, { refusal: message }) || takeSettled(message.requestId, said) || takeMarked(message.requestId, said) || takeAnswered(message.requestId, said)) return;
    // So is a refused draft of a carry, in place of its fields, and a refused carry, above the foot of its dialog.
    if (takeCarryDraft(message.requestId, { refusal: message }) || takeCarryRefusal(message.requestId, said, message.mayStand === true)) return;
    // So is a refused ask for a draft's note or a refused publish of it, in the dialog that publishes the draft, which keeps the note.
    if (takePublishDraftRefusal(message.requestId, message)) return;
    // A refused request of the Accounts dialog is said in it.
    if (takeAccountsAnswer(message.requestId, said)) return;
    // A refused refresh of the usage panel is said in it, which stays open.
    if (takeUsageAnswer(message.requestId, said)) return;
    // A refused default of a stage is the Settings dialog's to show.
    if (takeStageModelAnswer(message.requestId, said)) return;
    takeRegistrationRefused(message);
    // A removal that was refused moves no folder to the Trash.
    takeTrashRefused(message);
    if (answered(message.requestId, said)) {
      readAgain();
      return;
    }
    if (takeFormRefusal(message, said)) return;
    tell(refusedOnceClosed(message.requestId, said));
  },
  replay: takeOutput,
  output: takeOutput,
  exit() {
    // The window draws nothing for it: the session's output ends with the exit line, and the `inbox` that follows lists the pane as ended.
  },
  agent() {
    // The window draws nothing for a hook event. Its state arrives in the lists of the `inbox` that follows.
  },
  sourceListing(message) {
    takeSourceListing(message.requestId, message.listing);
  },
  adoptions(message) {
    takeAdoptions(message.requestId, message.adoptions);
  },
  adoptionPlan(message) {
    takeAdoptionPlan(message.requestId, message.plan);
  },
  // The answers of the dialog's calls of GitHub: its search, the count of who uses the source it lists, and the repository's mark.
  sharedFound(message) {
    takeSharedFound(message.requestId, message.search);
  },
  sourceUsers(message) {
    takeSourceUsers(message.requestId, message.users);
  },
  publishMark(message) {
    takePublishMark(message.requestId, { mark: message.mark });
  },
  // The answers of the dialog "Open a release" (#919), its proposal's among them (#1677), each its own to take: an answer to a request of a dialog that closed since is let go.
  milestones: (message) => void (takeBoardMilestones(message) || takeRelease(message)),
  milestoneRead: takeMilestoneRead,
  milestoneIssues: takeRelease,
  releasePlan: takeRelease,
  releaseOpened: takeRelease,
  releaseProposal: takeRelease,
  // The answers of the dialog that publishes a draft release (#1259), each its own to take: an answer to a request of a dialog that closed since is let go.
  releaseNoteComposed: takeNoteComposed,
  draftReleasePublished: (message) => takePublished(message.requestId),
};

/** Takes each message of the daemon as it arrives: an answer is handled once no press is held in the window and no menu of a field stands open, and the kinds ./answers names, whole or their first part, at once. */
const onMessage = intake(HANDLERS, answerDraws, (message) => waits.answered(message));

// A request a daemon of an earlier build has not answered within its wait ends as the daemon's own refusal would end it, in the place where that request's refusal is shown (./view/connection, `answerWaits`).
whenUnanswered(onMessage);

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
    updateNotice: noticeButton,
  },
  MAC,
);
initSummary({ openInbox: () => openList("inbox"), openView });
initView(() => openList("inbox"), MAC, openView, openReverse, (batch) => openQuestions(batch));
initQuestionScreen({ openInbox: () => openList("inbox") }, MAC);
initBoard({ openView });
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
// The key that comments on the lines selected in the Changes tab (./line-comments).
document.addEventListener("keydown", (event) => void takeCommentKey(event, MAC));
initMenus(openArchived);
initDecisionsInSight();
initForm();
initWorkItemDialogs();
initRepositoryDialogs(draws);
initAccounts();
initUsage(openView, draws);
initUpdate();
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
initRestore();
initRecords(draws);
initConversations();
initAdoptions();
initRelease(draws);
initSettle(draws);
// The dialog of a carry gives the person back to the place that opened it: a work item's view, over which the status line says how a carry ended, or the dialog of the settle.
initCarry(draws, {
  back: (target, made) => (target.workItemId === undefined ? backToSettle({ carry: target }, made) : backToView(target, made)),
  tell: (target, says, made) => (target.workItemId === undefined ? tellEnded(target.repositoryId, says, made) : tell(says)),
});
// The dialog of an answer to a row is opened from the dialog of the settle alone.
initAnswerRow(draws, { back: (target, answered) => backToSettle({ answer: target }, answered), tell: ({ repositoryId }, says, written) => tellEnded(repositoryId, says, written) });
initPublishDraft();
refusalsInSight();
roomOfEnds();
window.owlery.onNoticeClicked(() => {
  if (held.ready) void openClicked();
});

// The page's daemon at its load, or once the look after a failed start found one that answers (./connect). At the close of its connection the page loads again, which finds the daemon or starts it.
void connect({
  daemon: () => window.owlery.daemon(),
  daemonAgain: () => window.owlery.daemonAgain(),
  open: (url) => new WebSocket(url),
  after: (ms, run) => void setTimeout(run, ms),
  now: () => performance.now(),
  tell,
  reached(ws, otherBuild) {
    // Said in the status line in place of the daemon's state, until a restart replaces the daemon and the window loads again.
    held.daemonNotice = daemonNotice(otherBuild);
    connectedBy(ws);
  },
  take: onMessage,
  // The daemon stops the session of an ask whose connection closed and answers it nowhere, so the dialog "Open a release" says the proposal did not arrive.
  closed: releaseConnectionClosed,
  load: () => window.location.reload(),
});
