// A work item's view: its header, its tabs with the terminals of the panes
// on the stage, or the inspection sheet, the Changes tab or the Files tab in
// the stage's place, each behind a tab of its own, and the strip under them, and its
// right column, which says what the daemon sends of the work item, the
// questions it is parked with, which it answers there, and the decisions
// made for it without asking among it,
// above the list of the daemon's chain and the inspection's place with the
// sentence of the work item's chain, with the work item's pull request
// under it. This module shows the view, enters it and leaves it, draws its
// header, its facts and its detail, starts its panes, and wires its parts.
// The strip of tabs, with its scroll and "More tabs", is ./tab-strip. The pool of terminal screens and the pane in front are ./screens, and the
// stage with the take of a screen is ./stage. The links a pane printed and
// their card are ./links, the menu of a pane is ./pane-menu, the find bar
// over a pane's screen is ./find-bar, and what a screen takes of a paste and
// a drop is ./pastes. The tabs with the dialogs of a pane are ./tabs, the
// right column's sections below the detail are ./column, the inspection
// sheet is ./sheet, the Changes tab is ./diff-view with the finding's file
// of ./finding-view, and the Files tab is ./files-view with the edit of its
// file of ./file-edit.
import type { PaneKind, SessionInfo } from "../shared/protocol-sessions";
import { SYSTEM_DEFAULT_ID } from "../shared/protocol-accounts";
import type { WorkItem } from "../shared/protocol-work-item";
import { frontDraws } from "./draws";
import { keepKeyboard } from "./keyboard";
import { openMenu as openItemMenu } from "./menu";
import { approvalSection, byId, detail, entries, held, icon, openFileButton, part, request, send, showState, stateClass } from "./shared";
import { newPaneMenu, paneButtonTitle, offersAccounts, viewAccount } from "./view/accounts";
import { viewFacts } from "./view/facts";
import { hasBack, opensToBack } from "./view/inspection";
import { branchPlace, stateWithAge } from "./view/line";
import { conversationsChoice, paneCap, paneChoices, sideBySideTitle, stageOf } from "./view/stage";
import { openConversations } from "./conversations-dialog";
import { paneTabs, repoNameOf } from "./view/work-item";
import { viewed, front, recent, setFront, broughtToFront, screenOf, initScreens, placeInFront, putInFront } from "./screens";
import { drawApproval, drawAround, pathStrip } from "./path-strip";
import { setPicked, pickPlace, picked, pickStep, back, showBack, dropBack, backAsked } from "./sheet";
import { showQuestions, showBatch, showInspection, showPullRequest, showChainList, initColumn } from "./column";
import { initLinks } from "./links";
import { initFindBar } from "./find-bar";
import { placeTab, tabElement, initTabs } from "./tabs";
import { frontStands, initStrip, showStrip } from "./tab-strip";
import { changes, dropChanges, openChanges, showChanges } from "./diff-view";
import { dropFiles, files, openFile, showFiles } from "./files-view";
import { unsavedIn } from "./file-edit";
import { startSize, stage, stageShows, showOffers, showSize, initStage } from "./stage";
import { initOpenPullRequest } from "./open-pull-request";
import { openCarry } from "./carry";
import { keepInSight, viewDrawn } from "./decisions-in-sight";
import { tell } from "./sidebar";
import type { CarryTarget } from "./view/carry";
import { issueText, type ProposedIssue } from "./failing-case-issue";
import { FINDING_COPIED_SAYS } from "./view/kept-findings";

// Whether "Side by side" is pressed: the window's own state, one for every view, off at each load.
let sideBySide = false;
// What the view does where its work item is no longer listed: another screen takes its place.
let leave: () => void = () => {};
/** Opens the view of another work item, as `initView` was handed it. */
let openAnother: (workItemId: number) => void = () => undefined;
// What a press of "Reverse" on a decision of the view's work item does: it opens the dialog that takes the message.
let reverseDecision: (workItemId: number, decisionId: number) => void = () => {};

/** The work item of the view on screen as the lists hold it, or undefined where they hold it no more. */
const entryShown = (): ReturnType<typeof entries>[number] | undefined => entries().find((listed) => listed.workItem.id === held.viewing);

const viewTitle = byId("view-title");
const viewBranch = byId("view-branch");
const viewRepo = byId("view-repo");
const viewFactsTitle = byId("view-facts-title");
const viewState = byId("view-state");
const viewFactList = byId("view-fact-list");
const viewDetail = byId("view-detail");
/** The strip of the path of the view on screen. */
const path = pathStrip(() => {
  const entry = entryShown();
  if (entry !== undefined) drawApproval(approvalSection(entry, path.phases(), pickPlace, picked), path.element);
});
/** The work items whose list of kept findings the person opened in this window. */
const keptOpened = new Set<number>();
const stripWorktree = byId("strip-worktree");
const stripState = byId("strip-state");
const tabs = byId("tabs");
// The tabs of the places that are no pane's, the inspection sheet's, Changes and Files, which stand still in the strip before the panes' tabs.
const placeTabs = byId("place-tabs");
const paneButtons = byId("pane-buttons");
const noPanes = byId("no-panes");
const sideBySideButton = byId<HTMLButtonElement>("side-by-side");

/** The account a work item gives its new sessions where they name none: its own, else its repository's, else the default. */
function givenAccount(workItem: WorkItem): number {
  const repository = held.repositories.find((listed) => listed.id === workItem.repoId);
  return workItem.accountId ?? repository?.accountId ?? held.accounts?.defaultId ?? SYSTEM_DEFAULT_ID;
}

/** Gives each button that opens a pane of the work item the tooltip that says where it has a menu of accounts (./view/accounts, `newPaneMenu`). */
function showPaneButtonTitles(workItem: WorkItem): void {
  for (const button of paneButtons.querySelectorAll<HTMLButtonElement>("button[data-kind]")) {
    const kind = held.paneKinds.find((offeredKind) => offeredKind.kind === button.dataset.kind);
    button.title = paneButtonTitle(button.dataset.hint ?? null, newPaneMenu(kind, held.accounts, givenAccount(workItem)).length > 0);
  }
}

/** Starts a pane of `kind` in the work item whose view is on screen, on the latest conversation of its worktree where `continueLatest`, under `accountId` where one is given and otherwise under the work item's. */
function start(kind: PaneKind, continueLatest: boolean, accountId: number | null = null): void {
  const workItemId = held.viewing;
  if (workItemId === undefined) return;
  send({ type: "start", kind, ...startSize(), requestId: request(), workItemId, ...(continueLatest ? { continueLatest: true } : {}), ...(accountId === null ? {} : { accountId }) });
}

/**
 * Builds, once per connection, the view's button for each choice the kinds
 * of pane the daemon offers give. A press opens the pane under the account
 * the work item gives. A secondary click, a press of the right button or
 * with the Control key, opens the button's menu of accounts where it has one
 * (./view/accounts, `newPaneMenu`), and the item chosen opens that one pane under its
 * account.
 */
export function showPaneButtons(): void {
  paneButtons.replaceChildren(
    ...paneChoices(held.paneKinds).map(({ kind, text, hint, continueLatest }) => {
      const button = document.createElement("button");
      button.textContent = text;
      button.dataset.kind = kind;
      if (hint !== null) {
        button.title = hint;
        button.dataset.hint = hint;
      }
      button.addEventListener("click", () => start(kind, continueLatest));
      button.addEventListener("contextmenu", (event) => {
        const workItem = viewed();
        const items = workItem ? newPaneMenu(held.paneKinds.find((offered) => offered.kind === kind), held.accounts, givenAccount(workItem)) : [];
        if (items.length === 0) return;
        event.preventDefault();
        openItemMenu(`Accounts to open ${text.replace(/^\+ /, "")} under`, items, { x: event.clientX, y: event.clientY }, (action) => {
          if (action.do === "pane") start(kind, continueLatest, action.accountId);
        }, () => button);
      });
      return button;
    }),
    ...conversationsButton(),
  );
}

/** The view head's icon's button that opens the list of the repository's conversations, for a daemon whose kinds of pane resume one, and none for any other (./view/stage, `conversationsChoice`). An icon, so the title keeps its room beside the buttons that open a pane; its words are its name to a screen reader and its tooltip says what it brings. */
function conversationsButton(): HTMLButtonElement[] {
  const choice = conversationsChoice(held.paneKinds);
  if (choice === null) return [];
  const button = document.createElement("button");
  button.className = "icon-button";
  button.setAttribute("aria-label", choice.text);
  button.title = choice.hint;
  button.dataset.list = choice.kind;
  // A clock with an arrow round it: what was said before, brought back.
  button.append(icon(["M2.8 8a5.2 5.2 0 1 0 1.5-3.7M2.6 2.4v2.4H5M8 5.2V8l2 1.4"]));
  button.addEventListener("click", () => {
    if (held.viewing !== undefined) openConversations(held.viewing);
  });
  return [button];
}

/**
 * Draws the view of the work item on screen: its header, its tabs, the
 * panes on the stage, each on a screen of the pool, with the strip under
 * them, its right column, the questions it is parked with among it, and the
 * list of the daemon's chain at its foot. The stage holds the pane in
 * front, or as many panes as the cap on panes side by side as tiles where "Side by side" is pressed, and
 * gives way to the place in front, the inspection sheet, the Changes tab or
 * the Files tab, while that place's tab is in front. It starts no process.
 * The facts, the detail and the tabs are drawn anew at each call, and a
 * button of theirs that has the keyboard has it again in the new drawing,
 * where that still holds it (./keyboard). Where the lists no longer hold the
 * work item, the view gives way to another screen, once no press is held
 * (./draws) and where that view is still the one on screen then.
 */
export function showView(): void {
  const entry = entryShown();
  if (!entry) {
    const gone = held.viewing;
    frontDraws.draw(() => {
      if (held.viewing === gone && !entries().some((listed) => listed.workItem.id === gone)) leave();
    });
    return;
  }
  const { workItem, line } = entry;
  const now = Date.now();
  const since = line.since;
  const state = stateWithAge(line.state, since, now);
  viewTitle.textContent = line.title;
  const branch = branchPlace(line.branch);
  viewBranch.textContent = branch.text;
  viewBranch.classList.toggle("none", branch.none);
  viewRepo.textContent = repoNameOf(workItem);
  viewFactsTitle.textContent = line.title;
  showState(viewState, line.state, since);
  const facts = viewFacts(entry, held.paneKinds, now, offersAccounts(held.accounts) ? viewAccount(workItem, held.repositories.find((listed) => listed.id === workItem.repoId), held.accounts) : "").flatMap(({ label, value, link, file }) => {
    const term = document.createElement("dt");
    term.textContent = label;
    const said = document.createElement("dd");
    if (file !== undefined) {
      // A fact that is a file of the repository's own, as its workflow's, holds "Open file" at the row's end.
      said.className = "fact-file";
      said.append(part("fact-name", value), openFileButton(file.says, () => openFile(workItem.id, file.path, null, null), `open-file ${String(workItem.id)} ${file.path}`));
    } else if (link === undefined) said.textContent = value;
    else {
      // A fact with an address, the issue's, is a button that opens it. The main process opens an `http` or `https` address alone, and none in an app started in the background.
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fact-link";
      button.textContent = value;
      button.title = link.says;
      button.dataset.keyboard = `open-link ${String(workItem.id)} ${link.url}`;
      button.addEventListener("click", () => void window.owlery.openLink(link.url));
      said.append(button);
    }
    return [term, said];
  });
  keepKeyboard(viewFactList, () => viewFactList.replaceChildren(...facts));
  showQuestions(workItem);
  showBatch(workItem);
  showInspection(workItem);
  showPullRequest(workItem);
  const backed = hasBack(workItem);
  if (!backed && placeInFront === "back") putInFront(null);
  // A pane in front lets the picked role go, so the right column lights no mark of it.
  if (placeInFront !== "back") setPicked(null);
  path.show(workItem, { press: backed ? (step, keyword, address) => pickStep(workItem.id, step, keyword, address) : null, open: openAnother, holding: keepInSight });
  const parts = detail(entry, 0, { phases: path.phases(), reverse: (decisionId) => reverseDecision(workItem.id, decisionId), carry: (decision, directory) => openCarry({ repositoryId: workItem.repoId, workItemId: workItem.id, directory, decision }), take: (stepId) => markTaken(workItem.id, stepId), copyIssue, kept: { open: keptOpened.has(workItem.id), toggle: () => toggleKept(workItem.id) }, runSetup: (command) => runSetup(workItem.id, command), pick: pickPlace, picked, openCommit: (hash) => openChanges(workItem.id, { kind: "commit", commit: hash }, null), openFile: (path) => openChanges(workItem.id, { kind: "branch" }, path), openInFiles: (path) => openFile(workItem.id, path, null, null) });
  keepKeyboard(viewDetail, () => drawAround(viewDetail, parts, path.element));
  stripWorktree.textContent = workItem.worktree;
  stripState.textContent = state;
  stripState.className = `state ${stateClass(line.state)}`;
  const listed = paneTabs(workItem, held.sessions);
  // With a place in front no pane is on the stage, and the stage gives way to that place.
  const cap = paneCap(held.machine);
  sideBySideButton.title = sideBySideTitle(cap);
  const { front: target, shown } = placeInFront !== null ? { front: undefined, shown: [] } : stageOf(listed, recent.get(workItem.id) ?? [], sideBySide, cap);
  const stood = frontStands();
  keepKeyboard(tabs, () => tabs.replaceChildren(...listed.map((session) => tabElement(session, listed, session.id === target, shown.includes(session.id), workItem.setup?.paneId ?? null))));
  // The Files tab lets its file go while its drawing still stands in the page, so it reads the line in sight of an unsaved edit it keeps (E15).
  if (placeInFront !== "files") dropFiles();
  noPanes.hidden = listed.length > 0 || placeInFront !== null;
  stage.hidden = placeInFront !== null;
  back.hidden = placeInFront !== "back";
  changes.hidden = placeInFront !== "changes";
  files.hidden = placeInFront !== "files";
  if (placeInFront === "back") showBack(workItem);
  else dropBack();
  if (placeInFront === "changes") showChanges(workItem);
  else dropChanges();
  if (placeInFront === "files") showFiles(workItem);
  // The places' tabs are drawn once the place in front is, since the Files tab's drawing can let its edit go, as where it takes back a kept text the file holds or draws another file after "Discard", and the tab "Files" then carries no unsaved mark at that drawing (U7 of #1205, #1581). The strip is fitted after them, to their widths.
  keepKeyboard(placeTabs, () => placeTabs.replaceChildren(...(backed ? [placeTab(workItem.id, "back", placeInFront === "back")] : []), placeTab(workItem.id, "changes", placeInFront === "changes"), placeTab(workItem.id, "files", placeInFront === "files", unsavedIn(workItem))));
  // The pane's tab that comes in front, or stands in front of a view entered, is scrolled into the panes' part of the strip (./tab-strip). A view entered holds no pane in front until this drawing sets one (`enterView`), so its pane in front is set anew here, also where the view stood on screen with that same pane in front.
  showStrip(placeInFront ?? String(target), target !== front, stood);
  stageShows(shown);
  showOffers();
  if (target !== front) {
    setFront(target);
    if (target !== undefined) {
      broughtToFront(workItem.id, target);
      screenOf(target)?.term.focus();
    }
  }
  showSize();
  showPaneButtonTitles(workItem);
  showChainList();
  viewDrawn(workItem);
}

/** The press "Carry to an issue…" of a decision's row in the view on screen, or null where the row offers none. */
function carryPress(decision: string): HTMLElement | null {
  return viewDetail.querySelector<HTMLElement>(`.decision button[data-decision="${decision}"]`);
}

/** Takes the person back to the view once the dialog of a carry it opened closed: the keyboard goes to the row's press where the view is still on screen and offers it, and the status line says the carry that was made. */
export function backToView({ workItemId, decision }: CarryTarget, made: string | null): void {
  if (made !== null) tell(made);
  if (held.viewing === workItemId) carryPress(String(decision))?.focus();
}

/** Makes a work item the one whose view is drawn, before the view is put in front. Where `pane` is given, that pane is the one in front when the view is drawn, as after a press of its tab. */
export function enterView(workItemId: number, pane?: number): void {
  held.viewing = workItemId;
  setFront(undefined);
  setPicked(null);
  // A view entered with no pane opens to the back where the work item holds an inspection (./view/inspection, `opensToBack`).
  putInFront(opensToBack(held.workItems.find((item) => item.id === workItemId), pane) ? "back" : null);
  if (backAsked?.workItemId !== workItemId) dropBack();
  dropChanges();
  dropFiles();
  if (pane !== undefined) broughtToFront(workItemId, pane);
}

/** Leaves the view for another screen, and gives the work item that was on screen. Every pane leaves the stage, and its screen goes back to the pool. */
export function leaveView(): number | undefined {
  const left = held.viewing;
  held.viewing = undefined;
  path.drop();
  setFront(undefined);
  putInFront(null);
  setPicked(null);
  dropBack();
  dropChanges();
  dropFiles();
  stageShows([]);
  return left;
}

/** Joins a pane this window started to the window's sessions. The `inbox` that lists the pane comes after the answer that carries it. */
export function joinSession(session: SessionInfo): void {
  if (!held.sessions.some((known) => known.id === session.id)) held.sessions = [...held.sessions, session];
}

/** Takes a pane this window started, which `joinSession` joined to the sessions: once no press is held (./draws), where the lists still hold the pane, it is in front the next time its work item's view is drawn, which is then where that view is on screen. */
export function takeStarted(session: SessionInfo): void {
  if (session.workItemId === null) return;
  const { id, workItemId } = session;
  frontDraws.draw(() => {
    // An `inbox` that came during the press can have dropped the pane again.
    if (!held.sessions.some((known) => known.id === id)) return;
    broughtToFront(workItemId, id);
    if (held.viewing !== workItemId) return;
    // A pane started in the view on screen comes in front, in place of the place in front.
    putInFront(null);
    showView();
  });
}

/** Asks the daemon to run a work item's setup again, as the view's "Run setup again" does, with the command the view named, which the daemon runs only where it is still the one a new worktree runs, and the person approved it or set it as their own: its answer, `started`, puts the new setup pane in front, and its refusal is said in the status line. */
function runSetup(workItemId: number, command: string | null): void {
  send({ type: "runSetup", requestId: request(), workItemId, ...startSize(), setupCommand: command });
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

/** Opens the list of the kept findings of the work item on screen, or closes it. */
function toggleKept(workItemId: number): void {
  if (!keptOpened.delete(workItemId)) keptOpened.add(workItemId);
  showView();
}

/** Puts a finding's issue on the clipboard, and once it stands there, says so in the status line. */
function copyIssue(issue: ProposedIssue): void {
  void window.owlery.copyText(issueText(issue)).then(() => tell(FINDING_COPIED_SAYS));
}

export function initView(onLeave: () => void, isMac: boolean, openView: (workItemId: number) => void, reverse: (workItemId: number, decisionId: number) => void, answerBatch: (batch: number) => void): void {
  leave = onLeave;
  initScreens(isMac, showView);
  reverseDecision = reverse;
  openAnother = openView;
  initLinks(openView);
  initFindBar();
  initColumn(answerBatch);
  initOpenPullRequest(showView);
  initTabs();
  sideBySideButton.addEventListener("click", () => {
    sideBySide = !sideBySide;
    // The panes come in front, side by side or not, in place of the place in front.
    putInFront(null);
    sideBySideButton.setAttribute("aria-pressed", String(sideBySide));
    if (held.viewing === undefined) return;
    showView();
    // The press took the keyboard to the button, and it goes back to the pane in front.
    screenOf(front)?.term.focus();
  });
  initStrip();
  initStage();
}
