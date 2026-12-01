// A work item's view: its header, its tabs with the terminals of the panes
// on the stage, or the inspection sheet in the stage's place behind a tab of
// its own, and the strip under them, and its right column, which says what the
// daemon sends of the work item, the questions it is parked with, which it
// answers there, and the decisions made for it without asking among it,
// above the list of the daemon's chain and the inspection's place with the
// sentence of the work item's chain, with the work item's pull request
// under it. The pool of terminal screens the window holds lives here, and
// so do the card of the link under the pointer, the menu of a pane and the
// find bar over a pane's screen.
import { FitAddon } from "@xterm/addon-fit";
import { type ISearchOptions, SearchAddon } from "@xterm/addon-search";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { WebglAddon } from "@xterm/addon-webgl";
import { type ILink, Terminal } from "@xterm/xterm";
import { type HeadlessInfo, type LedgerEntry, PANE_NAME_CHARS, type PaneKind, type BackRecords, type SessionInfo, SYSTEM_DEFAULT_ID, type WorkItem } from "../shared/protocol";
import { editorOpener, openSettings } from "./app-settings";
import { openMenu as openItemMenu } from "./menu";
import type { StageLine } from "../shared/inspection-sheet";
import { backParts, byId, detail, drawMark, entries, headlessIcon, held, part, type RecordShown, request, row, markPlace, send, showState, stageKey, stateClass } from "./shared";
import { tell } from "./sidebar";
import { paneAccountChange, newPaneMenu, paneButtonTitle, offersAccounts, tabAccount, viewAccount } from "./view/accounts";
import { chainList, chainSays, GATE_OUTPUT_SHOWS, type GateLine, type GateOutput, headlessKey, pullRequestFacts, viewFacts, withHeadless, withoutHeadless } from "./view/facts";
import { BACK_READING, BACK_TAB, backKey, backShown, hasBack, noStageSays, opensToBack, untakenSays } from "./view/inspection";
import { inspectionShown } from "./view/inspection-words";
import { branchPlace, lineSince, stateWithAge } from "./view/line";
import { stageAhead } from "./view/machine";
import { CARD_LEAVE_MS, CARD_SHOW_MS, cardStaysAt, closeAsks, closeSays, droppedText, FIND_LIMIT, findCount, findQuery, type LinkAct, linkCard, linkClick, type LinkTarget, PANE_KEY_BYTES, paneKey, paneMenu, type PaneMenuAct, pasteAct, pathCandidates, pathTarget, webTarget } from "./view/pane";
import { answersFor, askedSection, batchSection } from "./view/questions";
import { paneCap, paneScrollback, paneChoices, recentKept, replayStep, screenMoves, sideBySideTitle, stageGrid, type ScreenTurns, screenTurns, stageOf, tabMenu, tabSays, tellsSize } from "./view/stage";
import { GATE_HEAD, type Role } from "./view/stages";
import { tabLabel } from "./view/words";
import { paneTabs, repoNameOf } from "./view/work-item";

/** A terminal screen: one terminal with its element under the stage. It holds a pane while that pane is on the stage, and is free otherwise. */
interface Screen {
  term: Terminal;
  fit: FitAddon;
  element: HTMLElement;
  /** The pane on the screen, and the pane that what the terminal hands the window goes to. */
  turns: ScreenTurns;
  /** The search add-on of the terminal, loaded at the screen's first find (`searchOf`). A screen nobody searched holds none. */
  search?: SearchAddon;
  /** What the add-on last said of its results on this screen (`searchOf`). */
  results?: { resultIndex: number; resultCount: number };
}

// The size a pane's process starts at where no terminal is on screen to measure: xterm's own default.
const DEFAULT_SIZE = { cols: 80, rows: 24 };

// The terminal screens this window holds. One is made only where a pane comes onto the stage and none is free, and a free one stays, hidden, for the window's life. A pane that is not on the stage holds none: the daemon keeps its output (docs/architecture.md, Memory design).
const pool: Screen[] = [];
// The replays this window asked for and has not received, by pane. A pane that left the stage may still have one on its way.
const awaited = new Map<number, number>();
// The panes whose output this window has drawn from a replay once since it loaded.
const replayed = new Set<number>();
// The pane in front of the view on screen, which has the keyboard. No pane is in front on another screen.
let front: number | undefined;
// The panes that were in front in each work item's view since the window loaded, the most recent first. A closed pane stays only where it is the first.
const recent = new Map<number, number[]>();
// Whether "Side by side" is pressed: the window's own state, one for every view, off at each load.
let sideBySide = false;
// The key of the section of questions as it is drawn (./view/questions, `askedSection`). The section is drawn again only where the key differs, so what a person chose and typed in it stays through the lists the daemon sends meanwhile.
let questionsDrawn: string | undefined;
// The key of the lines of the list of the daemon's chain as they are drawn (./view/facts, `headlessKey`). They are drawn again only where the key differs, so a button the keyboard is on stays through the lists the daemon sends meanwhile.
let chainDrawn: string | undefined;
// The request the section's answers are waiting on: "Send answers" stays off until the daemon answers.
let answersRequest: number | undefined;
// The address of the pull request the view shows, which a press of its row opens.
let pullRequestUrl: string | undefined;
// What the window last read of a broad gate's output (./view/facts, `GateOutput`), which stands under the line of the run it was read of.
let gateRead: GateOutput | null = null;
// The request a press of "Show output" is waiting on, with the work item and the run whose line was pressed.
let gateRequest: { requestId: number; workItemId: number; startedAt: number } | undefined;
// Whether the inspection sheet is in front in the view on screen, in place of the panes. It is decided where the view is entered and by a press of a tab, and by no later list.
let backFront = false;
// What the back's place last drew, so a list that changes nothing of it draws nothing again and a selection in it stays.
let backDrawn: string | undefined;
// What the back asked the daemon while it is in front, and the answers: the work item, the key it was asked at (./view/inspection, `backKey`), each request, each answer, and the daemon's refusal of either. The answers are let go when a pane comes in front or the view is left.
let backAsked: { workItemId: number; key: string; recordsRequest: number; ledgerRequest: number; records: BackRecords | null; ledger: { entries: LedgerEntry[]; unread: number } | null; refusal: string | null } | undefined;
// What the view does where its work item is no longer listed: another screen takes its place.
let leave: () => void = () => {};
// The panes the dialog that asks before a close of panes asked about last, in the tabs' order, which its main button closes. Once that dialog has closed they decide nothing, since a close of a dialog that is not open does nothing.
let asking: number[] = [];
// Whether the keyboard is a Mac's, which has the Command key.
let mac = false;
// The role whose place of the approval line the person pressed last in the view on screen: the sheet marks its stages and the right column lights its commits' marks. It is kept until another place is pressed, a pane comes in front or the view is left.
let picked: Role | null = null;
// Whether the sheet scrolls to the first part it marks once both readings have answered: a press of a place sets it and that scroll clears it, so a later list keeps the person's scroll.
let scrollOwed = false;
// The records the person asked to see under the sheet's lines, by each line's key (./shared, `stageKey`), each path with the daemon's answer, and the requests that wait, each with its line's key and its path. They go with the sheet, and when the sheet is asked for again, since the head they were read at may say otherwise now. A request whose line let it go waits as null until the daemon answers it, so its answer or its refusal is let go and said nowhere else.
const recordsShown = new Map<string, RecordShown[]>();
const recordAsks = new Map<number, { key: string; path: string } | null>();
// What puts a work item's view in front, for a click on a link that is another work item's worktree.
let openWorkItem: (workItemId: number) => void = () => {};
// What a press of "Reverse" on a decision of the view's work item does: it opens the dialog that takes the message.
let reverseDecision: (workItemId: number, decisionId: number) => void = () => {};
// What a press of "Mark taken" on a step left for the person on the view's work item does: it sends the mark, and the `inbox` that follows the daemon's `done` reads the step as taken.
let markStepTaken: (workItemId: number, stepId: number) => void = () => {};
// What a press of "Answer the questions" does: it opens the question screen at the request it names.
let openQuestions: (batch: number) => void = () => {};
// The request "Answer the questions" opens the question screen at, while the section holds the button.
let batchOpens: number | null = null;
// The target of the link the pointer is on, for the card that shows once the pointer has rested there.
let cardFor: LinkTarget | undefined;
// Where the pointer is in the window, as its last move said. The card shows at it.
let pointer = { x: 0, y: 0 };
let cardShowTimer: ReturnType<typeof setTimeout> | undefined;
let cardLeaveTimer: ReturnType<typeof setTimeout> | undefined;
// The menu of a pane, while it is open, and the terminal of the pane it is for, which takes the keyboard back when the menu closes.
let paneMenuElement: HTMLElement | undefined;
let paneMenuTerm: Terminal | undefined;
// The screen the find bar searches, while the bar is open, and the selection its last search made in that screen's terminal.
let findScreen: Screen | undefined;
let findSelected: ReturnType<Terminal["getSelectionPosition"]>;

const viewTitle = byId("view-title");
const viewBranch = byId("view-branch");
const viewRepo = byId("view-repo");
const viewFactsTitle = byId("view-facts-title");
const viewState = byId("view-state");
const viewFactList = byId("view-fact-list");
const viewDetail = byId("view-detail");
const stripSize = byId("strip-size");
const stripWorktree = byId("strip-worktree");
const stripState = byId("strip-state");
const tabs = byId("tabs");
const paneButtons = byId("pane-buttons");
const noPanes = byId("no-panes");
const stage = byId("stage");
const back = byId("back");
const sideBySideButton = byId<HTMLButtonElement>("side-by-side");
const chainListElement = byId<HTMLUListElement>("view-chain");
const questionsSection = byId("questions");
const questionsHead = byId("questions-head");
const questionsAge = byId("questions-age");
const questionsList = byId("questions-list");
const questionsError = byId("questions-error");
const questionsSubmit = byId<HTMLButtonElement>("questions-submit");
const batchElement = byId("batch");
const batchHead = byId("batch-head");
const batchList = byId("batch-list");
const batchOpen = byId<HTMLButtonElement>("batch-open");
const inspectionHead = byId("view-inspection-head");
const inspectionWhy = byId("view-inspection-why");
// The inspection's place at the view's foot is made once, and drawn again for each work item the view shows.
const viewMark = markPlace("view", null, null);
const inspectionSays = byId("inspection-says");
const pullRequestSection = byId("view-pull-request");
const pullRequestList = byId("pull-request-list");
const closeDialog = byId<HTMLDialogElement>("close-pane-dialog");
const paneAccountDialog = byId<HTMLDialogElement>("pane-account-dialog");
const paneAccountMenu = byId<HTMLSelectElement>("pane-account-menu");
const paneAccountError = byId("pane-account-error");
const paneAccountSubmit = byId<HTMLButtonElement>("pane-account-submit");
/** The pane whose account the dialog changes, while it is open, and the request it sent, until the daemon answers it. */
let accountChange: { pane: number; requestId: number | undefined } | undefined;
const paneNameDialog = byId<HTMLDialogElement>("pane-name-dialog");
const paneNameField = byId<HTMLInputElement>("pane-name-field");
const paneNameError = byId("pane-name-error");
const paneNameSubmit = byId<HTMLButtonElement>("pane-name-submit");
/** The pane the rename dialog names, while it is open, and the request it sent, until the daemon answers it. */
let paneNaming: { pane: number; requestId: number | undefined } | undefined;
const closeSentence = byId("close-pane-sentence");
const closeConfirm = byId("close-pane-confirm");
const linkCardElement = byId("link-card");
const findBar = byId("find-bar");
const findField = byId<HTMLInputElement>("find-field");
const findCase = byId<HTMLButtonElement>("find-case");
const findRegex = byId<HTMLButtonElement>("find-regex");
const findCountElement = byId("find-count");
const findNextButton = byId<HTMLButtonElement>("find-next");
const findPreviousButton = byId<HTMLButtonElement>("find-previous");

/** The work item whose view is on screen, where the window holds it. */
function viewed(): WorkItem | undefined {
  return held.workItems.find((item) => item.id === held.viewing);
}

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

/** A value of the page's look: a custom property of the theme in use or of the layout, which the terminal takes its colours, its typeface and its size from. */
export function look(property: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim();
}

/** The colours a terminal draws its own text and ground in, as the theme in use has them. */
export function terminalColours(): { background: string; foreground: string; cursor: string } {
  return { background: look("--terminal-ground"), foreground: look("--terminal-ink"), cursor: look("--terminal-ink") };
}

/** Gives every screen of the pool the colours of the theme now in use, after the theme or the appearance changed. */
export function showTerminalColours(): void {
  for (const screen of pool) screen.term.options.theme = terminalColours();
}

/** Notes that a pane is in front in its work item's view, so it is the most recent of that view. */
function broughtToFront(workItemId: number, pane: number): void {
  recent.set(workItemId, [pane, ...(recent.get(workItemId) ?? []).filter((id) => id !== pane)]);
}

/** The screen a pane is on, or nothing for a pane that is not on the stage. */
function screenOf(pane: number | undefined): Screen | undefined {
  return pane === undefined ? undefined : pool.find((screen) => screen.turns.pane === pane);
}

/**
 * Does with a link's target what a click or a row of the card chose (./view/pane,
 * `LinkAct`). The main process decides whether an address is one it opens,
 * and reads the disk again before it shows a path or opens a file. A file
 * opens in the editor the person chose, and where none was chosen the
 * Settings dialog opens first, and a Save that names an editor opens the
 * file (./app-settings). Why the editor opened nothing is said in the
 * status line.
 */
function act(chosen: LinkAct, target: LinkTarget): void {
  if (chosen === "copy") void window.owlery.copyText(target.kind === "web" ? target.address : target.path);
  else if (target.kind === "web") void window.owlery.openLink(target.address);
  else if (chosen === "workItem" && target.kind === "workItem") openWorkItem(target.workItemId);
  else if (chosen === "editor" && target.kind === "file") {
    const open = (): void =>
      void window.owlery.openInEditor(target.path, target.line, target.column).then((failure) => {
        if (failure !== null) tell(failure);
      });
    if (editorOpener() === "ask") void openSettings(open);
    else open();
  } else void window.owlery.showInFinder(target.path);
}

/** Answers a click on a link the terminal found as an address, printed as text or behind a name: it opens outside Owlery where the click held the key that opens one (./view/pane, `linkClick`). An address that is no web address is handed on as it is, and the main process opens nothing for it. */
function clickAddress(event: MouseEvent, address: string): void {
  if (linkClick("web", { meta: event.metaKey, ctrl: event.ctrlKey, shift: event.shiftKey }, mac) === "browser") void window.owlery.openLink(address);
}

/** Takes the card away at once, and forgets the link it was for. */
function hideCard(): void {
  clearTimeout(cardShowTimer);
  clearTimeout(cardLeaveTimer);
  cardFor = undefined;
  linkCardElement.hidden = true;
}

/** Has the card leave once the pointer has been on neither the link nor the card for `CARD_LEAVE_MS`. A card that only waits to show does not show. */
function cardLeaves(): void {
  clearTimeout(cardShowTimer);
  clearTimeout(cardLeaveTimer);
  cardLeaveTimer = setTimeout(hideCard, CARD_LEAVE_MS);
}

/**
 * Draws the card of a link's target (./view/pane, `linkCard`) under the row of
 * the terminal the pointer is on, with its left edge at the pointer, and
 * moved to stand inside the window where it would pass an edge. Each row is
 * a button that does what it names and takes the card away.
 */
function showCard(target: LinkTarget, term: Terminal): void {
  const { title, rows } = linkCard(target, mac, editorOpener());
  linkCardElement.replaceChildren(
    part("target", title),
    ...rows.map(({ text, keys, act: chosen }) => {
      const button = document.createElement("button");
      button.append(part("does", text), part("keys", keys));
      button.addEventListener("click", () => {
        hideCard();
        act(chosen, target);
      });
      return button;
    }),
  );
  linkCardElement.hidden = false;
  const screen = (term.element?.querySelector(".xterm-screen") ?? term.element)?.getBoundingClientRect();
  const rowHeight = screen ? screen.height / term.rows : 0;
  // The row the pointer is on, by its top and its bottom in the window.
  const rowTop = screen ? screen.top + Math.floor((pointer.y - screen.top) / rowHeight) * rowHeight : pointer.y;
  const card = linkCardElement.getBoundingClientRect();
  const under = rowTop + rowHeight;
  linkCardElement.style.left = `${Math.max(0, Math.min(pointer.x, window.innerWidth - card.width))}px`;
  // Above the row where the window has no room under it.
  linkCardElement.style.top = `${under + card.height > window.innerHeight ? Math.max(0, rowTop - card.height) : under}px`;
}

/** Notes that the pointer came over a link with `target`, or over one with none: the card of a target shows once the pointer has rested there for `CARD_SHOW_MS`, and a link with no target has no card. */
function overLink(target: LinkTarget | null, term: Terminal): void {
  clearTimeout(cardShowTimer);
  if (target === null) return;
  clearTimeout(cardLeaveTimer);
  // The card of this very link is still there: the pointer came back from the card.
  if (!linkCardElement.hidden && cardFor !== undefined && JSON.stringify(cardFor) === JSON.stringify(target)) return;
  cardShowTimer = setTimeout(() => {
    cardFor = target;
    showCard(target, term);
  }, CARD_SHOW_MS);
}

/**
 * The text of the line a row of a terminal belongs to, read whole where the
 * terminal wrapped it over several rows, and for each character of the text
 * the cell it stands in: the cell's column and row, both from 1 as the
 * terminal counts them for a link, and its width, which is 2 for a wide
 * character such as a Korean syllable.
 */
function wholeLine(term: Terminal, row: number): { text: string; cells: { x: number; y: number; width: number }[] } {
  const buffer = term.buffer.active;
  let first = row - 1;
  while (first > 0 && buffer.getLine(first)?.isWrapped) first -= 1;
  let last = row - 1;
  while (buffer.getLine(last + 1)?.isWrapped) last += 1;
  let text = "";
  const cells: { x: number; y: number; width: number }[] = [];
  for (let y = first; y <= last; y += 1) {
    const line = buffer.getLine(y);
    for (let x = 0; line && x < Math.min(line.length, term.cols); x += 1) {
      const cell = line.getCell(x);
      const width = cell?.getWidth() ?? 0;
      // The second cell of a wide character holds nothing of its own.
      if (width === 0) continue;
      const characters = cell?.getChars() || " ";
      text += characters;
      for (let unit = 0; unit < characters.length; unit += 1) cells.push({ x: x + 1, y: y + 1, width });
    }
  }
  return { text, cells };
}

/**
 * Has a terminal find the paths a pane printed, beside the addresses the
 * link add-on finds. For the line under the pointer, the main process is
 * asked once what stands at each candidate of the line (./view/pane,
 * `pathCandidates`), read from the worktree of the pane's work item, and a
 * candidate is a link only where a file or a folder stands there. A file's
 * link carries the line and the column the pane printed after its path.
 * Nothing is kept between two requests. A click does what `linkClick`
 * answers for the path's target and for the editor the person chose, and
 * the pointer's rest on the link shows its card.
 */
function findsPaths(term: Terminal, turns: ScreenTurns): void {
  term.registerLinkProvider({
    provideLinks(row, callback) {
      const { text, cells } = wholeLine(term, row);
      const candidates = pathCandidates(text);
      const pane = turns.pane;
      const session = held.sessions.find((listed) => listed.id === pane);
      if (candidates.length === 0 || !session) {
        callback(undefined);
        return;
      }
      const worktree = held.workItems.find((item) => item.id === session.workItemId)?.worktree ?? null;
      void window.owlery
        .pathsOf(
          worktree,
          candidates.map((candidate) => candidate.text),
        )
        .then((found) => {
          // The screen went to another pane while the main process read the disk.
          if (turns.pane !== pane) return callback(undefined);
          const links: ILink[] = [];
          candidates.forEach((candidate, index) => {
            const stands = found[index];
            const start = cells[candidate.start];
            const end = cells[candidate.end - 1];
            if (!stands || !start || !end) return;
            // What the path leads to is read from the window's lists at the moment it is asked for.
            const target = (): LinkTarget => pathTarget(stands.path, held.workItems, held.viewing, stands.folder ? undefined : { line: candidate.line, column: candidate.column });
            links.push({
              range: { start: { x: start.x, y: start.y }, end: { x: end.x + end.width - 1, y: end.y } },
              text: candidate.text,
              activate(event) {
                const chosen = linkClick(target().kind, { meta: event.metaKey, ctrl: event.ctrlKey, shift: event.shiftKey }, mac, editorOpener());
                if (chosen !== null) act(chosen, target());
              },
              hover: () => overLink(target(), term),
              leave: cardLeaves,
            });
          });
          callback(links.length > 0 ? links : undefined);
        });
    },
  });
}

/** Closes the pane's menu where it is open. The terminal of the pane it was for takes the keyboard back, unless `giveKeyboard` is false, as where that pane leaves the stage. */
function closeMenu(giveKeyboard = true): void {
  if (!paneMenuElement) return;
  paneMenuElement.remove();
  paneMenuElement = undefined;
  if (giveKeyboard) paneMenuTerm?.focus();
  paneMenuTerm = undefined;
}

/**
 * Does what an item of a pane's menu names, for the pane a screen holds.
 * The clipboard is the main process's (src/main/clipboard.ts). A paste is
 * handed to the terminal as a dropped path is, so a program that asked for
 * pastes in brackets receives one. It is the clipboard's text, and where the
 * clipboard holds none, the path of the image it holds, which the main
 * process writes as a file (`pasteImage`). A clipboard that holds neither
 * pastes nothing.
 * Before the terminal is cleared or reset the daemon is told to forget what
 * the pane printed: its replay draws the pane each time it comes onto the
 * stage, and would draw again what the person cleared. A clear asks the
 * daemon to keep the modes the pane's program set, such as pastes in
 * brackets, so the pane has them again when it comes back onto the stage,
 * as the cleared terminal has them now. A reset asks it to keep nothing,
 * since the reset ends those modes in the terminal.
 */
function menuAct(chosen: PaneMenuAct, screen: Screen): void {
  const { term, turns } = screen;
  const pane = turns.pane;
  if (pane === undefined) return;
  if (chosen === "copy") void window.owlery.copyText(term.getSelection());
  else if (chosen === "paste")
    void window.owlery.clipboardText().then((text) => {
      // The screen may have gone to another pane while the main process answered.
      if (turns.pane !== pane) return;
      if (text === "") pasteImage(screen);
      else term.paste(text);
    });
  else if (chosen === "selectAll") term.selectAll();
  else if (chosen === "find") openFind(screen);
  else if (chosen === "account") {
    const session = held.sessions.find((listed) => listed.id === pane);
    if (session) openAccountChange(session);
  } else if (chosen === "close") {
    const session = held.sessions.find((listed) => listed.id === pane);
    if (session) closePanes([session]);
  } else if (chosen === "clear") {
    send({ type: "forget", id: pane, keepModes: true });
    term.clear();
  } else {
    send({ type: "forget", id: pane });
    term.reset();
  }
}

/**
 * Opens the menu of the pane a screen holds, with its corner at a place in
 * the window, moved to stand inside the window where it would pass an edge.
 * Its items are `paneMenu`'s (./view/pane). The menu takes the keyboard: the up
 * and down arrows move through the items that can be pressed, and Escape
 * closes it. A press of an item closes the menu, gives the keyboard back to
 * the terminal and does what the item names. No menu is open when this is
 * called: the press that asks for a menu is a press outside the open one,
 * which closed it.
 */
function openMenu(screen: Screen, at: { x: number; y: number }): void {
  const menu = document.createElement("div");
  menu.id = "pane-menu";
  menu.setAttribute("role", "menu");
  menu.tabIndex = -1;
  const buttons: HTMLButtonElement[] = [];
  const shown = held.sessions.find((listed) => listed.id === screen.turns.pane);
  for (const item of paneMenu(mac, screen.term.hasSelection(), shown !== undefined && accountOffer(shown) !== null)) {
    if (item === null) {
      const rule = document.createElement("div");
      rule.setAttribute("role", "separator");
      menu.append(rule);
      continue;
    }
    const button = document.createElement("button");
    button.setAttribute("role", "menuitem");
    button.disabled = !item.enabled;
    button.append(part("does", item.text), part("keys", item.keys));
    button.addEventListener("click", () => {
      closeMenu();
      menuAct(item.act, screen);
    });
    if (item.enabled) buttons.push(button);
    menu.append(button);
  }
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      // From the menu itself, where the keyboard starts, down goes to the first item and up to the last.
      const from = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const down = event.key === "ArrowDown";
      const next = from === -1 ? (down ? 0 : buttons.length - 1) : (from + (down ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    } else return;
    event.preventDefault();
  });
  // A press of the right button on the menu closes it, and the system's own menu stays away.
  menu.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    closeMenu();
  });
  document.body.append(menu);
  paneMenuElement = menu;
  paneMenuTerm = screen.term;
  const box = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(0, Math.min(at.x, window.innerWidth - box.width))}px`;
  menu.style.top = `${Math.max(0, Math.min(at.y, window.innerHeight - box.height))}px`;
  menu.focus();
}

/**
 * The search add-on of a screen's terminal, loaded at the screen's first
 * find. It counts one match past `FIND_LIMIT` (./view/pane), so the bar can say
 * that more matched, and each count it gives reaches the bar while the bar
 * searches that screen.
 */
function searchOf(screen: Screen): SearchAddon {
  if (screen.search) return screen.search;
  const search = new SearchAddon({ highlightLimit: FIND_LIMIT + 1 });
  search.onDidChangeResults((results) => {
    screen.results = results;
    if (findScreen !== screen) return;
    findCountElement.textContent = findCount(results);
    findNextButton.disabled = findPreviousButton.disabled = results.resultCount === 0;
  });
  screen.term.loadAddon(search);
  screen.search = search;
  return search;
}

/** The search options of what the bar's field holds: every match is outlined in the terminal's ink and the match in front in its strong ink, as the theme in use has them. The add-on asks for the colours of an overview ruler as well, which no terminal here draws, and they are the same inks. */
function findOptions(query: { caseSensitive: boolean; regex: boolean }): ISearchOptions {
  const ink = look("--terminal-ink");
  const strong = look("--terminal-strong");
  return { caseSensitive: query.caseSensitive, regex: query.regex, decorations: { matchBorder: ink, matchOverviewRuler: ink, activeMatchBorder: strong, activeMatchColorOverviewRuler: strong } };
}

/** Whether the terminal's selection is the one the bar's last search made. */
function selectedByFind(term: Terminal): boolean {
  const now = term.getSelectionPosition();
  return now !== undefined && JSON.stringify(now) === JSON.stringify(findSelected);
}

/**
 * Searches the terminal of the bar's screen for what the bar holds (./view/pane,
 * `findQuery`), from the newest output to the oldest: `fresh` from the end
 * of the output, as where the field or a choice changed, so the match in
 * front is the newest one, `older` to the next older match, which is what
 * "Next match" goes to, and `newer` back toward the newest. Each wraps. The
 * match in front is the terminal's selection, scrolled into view. Where the
 * field is empty, or holds a pattern that is no regular expression, the
 * marks and the selection go, and the count's place says the refusal or
 * nothing.
 */
function find(step: "fresh" | "older" | "newer"): void {
  const screen = findScreen;
  if (!screen) return;
  const query = findQuery({ text: findField.value, matchCase: findCase.getAttribute("aria-pressed") === "true", regex: findRegex.getAttribute("aria-pressed") === "true" });
  const search = searchOf(screen);
  // A fresh search drops the add-on's last term as well: the add-on keeps the options it is handed before it compares them with the last ones, so a choice changed over the same text would not mark the matches again.
  if (step === "fresh" || query === null || "refusal" in query) {
    screen.term.clearSelection();
    search.clearDecorations();
  }
  if (query === null || "refusal" in query) {
    findSelected = undefined;
    findCountElement.textContent = query === null ? "" : query.refusal;
    findNextButton.disabled = findPreviousButton.disabled = true;
    return;
  }
  // The add-on's own next is toward the end of the output, which is this bar's previous.
  if (step === "newer") search.findNext(query.term, findOptions(query));
  else search.findPrevious(query.term, findOptions(query));
  // The add-on counts its matches again only where the term or a choice changed, or 200 ms after the pane last printed. So a step is counted from the list it made before the pane's last lines: the match in front may be outside that list, and the matches printed since are left out of the count and carry no mark. After each step under the limit the match in front, the one the terminal holds selected, is searched for again with the term dropped, which finds that same match and counts and marks every match afresh in the same task, so the page never draws a stale count.
  if (step !== "fresh" && (screen.results?.resultCount ?? 0) <= FIND_LIMIT) {
    search.clearDecorations();
    search.findPrevious(query.term, findOptions(query));
  }
  findSelected = screen.term.getSelectionPosition();
}

/**
 * Opens the find bar over the screen of a pane, the pane in front where
 * none is given, and puts the keyboard in the bar's field with what it
 * holds selected. A bar open over another pane closes there first, and its
 * marks go with it.
 */
export function openFind(screen = screenOf(front)): void {
  if (!screen) return;
  if (findScreen !== screen) {
    closeFind(false);
    findScreen = screen;
    screen.element.append(findBar);
    findBar.hidden = false;
  }
  findField.focus();
  findField.select();
}

/**
 * Closes the find bar: the marks of its search go, and so does the
 * selection its last search made, where the terminal still holds that one,
 * and the field's text is not kept. The pane's terminal takes the keyboard
 * back, unless `giveKeyboard` is false, as where the pane leaves the stage.
 */
function closeFind(giveKeyboard = true): void {
  const screen = findScreen;
  if (!screen) return;
  findScreen = undefined;
  screen.search?.clearDecorations();
  if (selectedByFind(screen.term)) screen.term.clearSelection();
  findSelected = undefined;
  findBar.hidden = true;
  findField.value = "";
  findCountElement.textContent = "";
  findNextButton.disabled = findPreviousButton.disabled = true;
  if (giveKeyboard) screen.term.focus();
}

/** Goes to the next older match, `older`, or back toward the newest, where the find bar is open, as ⌘G and ⇧⌘G do wherever the keyboard is in the view. */
export function stepFind(older: boolean): void {
  find(older ? "older" : "newer");
}

/** Whether the find bar is open. */
export function finding(): boolean {
  return findScreen !== undefined;
}

/** Whether a pane of the view on screen is in front, over whose screen ⌘F opens the find bar. */
export function findable(): boolean {
  return screenOf(front) !== undefined;
}

/** Has the main process write the image the clipboard holds as a file, and pastes its path into the pane the screen holds, as a dropped file's path, where the clipboard held an image and the screen still holds that pane. */
function pasteImage({ term, turns }: Screen): void {
  const pane = turns.pane;
  void window.owlery.pastedImage().then((path) => {
    const text = path === null ? "" : droppedText([path]);
    if (text !== "" && turns.pane === pane) term.paste(text);
  });
}

/**
 * Has the screen read a paste into its terminal before the terminal does
 * (./view/pane, `pasteAct`): files that are on a disk are pasted as their paths,
 * as dropped files are, a paste that holds text is left to the terminal,
 * and an image with no text is pasted as the path of the file the main
 * process writes from the clipboard (`pasteImage`). A paste that holds none
 * of them pastes nothing, where the terminal would send an empty paste. A
 * paste into the find bar's field is the field's.
 */
function takesPastes(screen: Screen): void {
  const { element, term } = screen;
  element.addEventListener(
    "paste",
    (event) => {
      const data = event.clipboardData;
      if (!data || !(event.target instanceof Node && term.element?.contains(event.target))) return;
      const files = [...data.files];
      const chosen = pasteAct({
        paths: files.map((file) => window.owlery.pathOf(file)),
        text: data.getData("text/plain") !== "",
        image: [...data.items].some((item) => item.kind === "file" && item.type.startsWith("image/")),
      });
      if (chosen?.kind === "text") return;
      // The terminal's own listener stands under this element, and reads the event after it.
      event.preventDefault();
      event.stopPropagation();
      if (chosen?.kind === "paths") term.paste(chosen.text);
      else if (chosen?.kind === "image") pasteImage(screen);
    },
    { capture: true },
  );
}

/**
 * Has an element take the files a person drops on it, for the terminal of
 * the screen it holds: the terminal is handed the files' paths as a paste
 * (./view/pane, `droppedText`), so a program that asked for pastes in brackets
 * receives one, and it takes the keyboard, so its pane is in front. A drag
 * that carries no file is not taken, and neither is a drop anywhere else in
 * the window. The drop's own default is left alone: Electron starts no
 * navigation for a dropped file while `navigateOnDragDrop` is false, its
 * default, which src/main/main.ts does not change.
 */
function takesDrops(element: HTMLElement, term: Terminal): void {
  element.addEventListener("dragover", (event) => {
    // An element takes a drop only where it answered the drag.
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
  });
  element.addEventListener("drop", (event) => {
    const text = droppedText([...(event.dataTransfer?.files ?? [])].map((file) => window.owlery.pathOf(file)));
    term.focus();
    // An empty paste would still send its brackets.
    if (text !== "") term.paste(text);
  });
}

/**
 * Adds a screen to the pool, for a pane that comes onto the stage where no
 * screen is free. The view is on screen then, so the terminal opens in an
 * element that is displayed. Its terminal holds as many lines of history as
 * the scrollback the daemon said (`showScrollback`). Each size the screen takes goes to the pane
 * that holds it at that moment where that pane's process runs, and a free
 * screen sends nothing. What a person types and what the terminal answers
 * go where the screen's turns say (./view/stage, `screenTurns`), and so do the
 * line feed of Shift+Enter, the bytes of the three editing keys, the
 * paths of dropped files and what a paste hands the pane (`takesPastes`). A press inside
 * the screen gives its pane the keyboard, so that pane is in front. A link
 * the pane printed opens outside Owlery at a click with the Command key,
 * a path it printed is a link where something stands at it (`findsPaths`),
 * and the pointer's rest on either shows the link's card. A press of the
 * right button opens the pane's menu (`openMenu`).
 */
function newScreen(): Screen {
  const element = document.createElement("div");
  element.className = "pane";
  stage.appendChild(element);
  const term = new Terminal({
    scrollback: paneScrollback(held.machine),
    fontFamily: look("--font-terminal"),
    fontSize: Number.parseFloat(look("--size-terminal")),
    theme: terminalColours(),
    cursorBlink: true,
    macOptionIsMeta: true,
    allowProposedApi: true,
    // A link a program printed behind a name (the OSC 8 sequence). Without a handler the terminal asks through the browser's own question and opens a window.
    linkHandler: { activate: clickAddress, hover: (_event, address) => overLink(webTarget(address), term), leave: cardLeaves },
  });
  const fit = new FitAddon();
  term.loadAddon(fit);
  // An address a program printed as plain text.
  term.loadAddon(new WebLinksAddon(clickAddress, { hover: (_event, address) => overLink(webTarget(address), term), leave: cardLeaves }));
  term.open(element);
  try {
    const webgl = new WebglAddon();
    // On a lost GPU context the screen falls back to the DOM renderer.
    webgl.onContextLoss(() => webgl.dispose());
    term.loadAddon(webgl);
  } catch {
    // No WebGL: the DOM renderer stays.
  }
  const turns = screenTurns(term);
  const screen: Screen = { term, fit, element, turns };
  // What a person types and what the terminal answers a program's question with arrive here alike.
  term.onData((data) => {
    const id = turns.receiver();
    if (id !== undefined) send({ type: "input", id, data });
  });
  // Read before the terminal reads the key. Where it is the window's, the terminal sends nothing for the press, and the key's byte goes the way a typed key goes: a line feed, or the byte of an editing key (./view/pane, `paneKey`).
  term.attachCustomKeyEventHandler((event) => {
    const key = paneKey({ key: event.key, shift: event.shiftKey, ctrl: event.ctrlKey, alt: event.altKey, meta: event.metaKey, isComposing: event.isComposing, keyCode: event.keyCode }, mac);
    if (key === null) return true;
    // The terminal hands this each event of the press. Without the default, the hidden field the terminal types in takes no line break.
    event.preventDefault();
    if (event.type === "keydown") term.input(PANE_KEY_BYTES[key]);
    return false;
  });
  takesDrops(element, term);
  takesPastes(screen);
  findsPaths(term, turns);
  // A press of the right button, and a press with the Control key, ask for a menu. The pane's own opens in place of the system's. The terminal has read the press by then: it took the keyboard, so the pane is the one in front, and on a Mac it selected the word under the pointer.
  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    openMenu(screen, { x: event.clientX, y: event.clientY });
  });
  term.onResize(({ cols, rows }) => {
    if (turns.pane === undefined) return;
    if (tellsSize(held.sessions, turns.pane)) send({ type: "resize", id: turns.pane, cols, rows });
    showSize();
  });
  element.addEventListener("focusin", (event) => {
    if (turns.pane === undefined || turns.pane === front || held.viewing === undefined) return;
    broughtToFront(held.viewing, turns.pane);
    // The find bar's field keeps the keyboard it took: the view puts in front the pane it holds, and would give that pane's terminal the keyboard.
    if (event.target instanceof Node && findBar.contains(event.target)) front = turns.pane;
    showView();
  });
  pool.push(screen);
  return screen;
}

/**
 * Puts a pane on a free screen that stands at its place on the stage: the
 * screen is fitted to that place, the process is told the size where it
 * runs, and the window asks for the pane's output so far, which is written
 * into the emptied terminal when it arrives. A pane this window drew before
 * is sent nothing a person types or pastes until that replay is drawn
 * (./view/stage, `screenTurns`).
 */
function take(screen: Screen, pane: number): void {
  // Fitted while the screen is still free, so the size is sent once, below, whether or not the fit changed it.
  screen.fit.fit();
  screen.turns.take(pane, replayed.has(pane));
  // An exited pane's pseudo-terminal is closed, and a daemon an earlier build left running fails on a size sent for it.
  if (tellsSize(held.sessions, pane)) send({ type: "resize", id: pane, cols: screen.term.cols, rows: screen.term.rows });
  // The replay holds everything the pane printed, a pane this window started a moment ago included.
  awaited.set(pane, (awaited.get(pane) ?? 0) + 1);
  send({ type: "attach", id: pane });
}

/** Takes a screen back from the pane on it, as the pane leaves the stage: the daemon is told to send this window no more of the pane's output, and the screen is emptied and hidden. */
function giveBack(screen: Screen): void {
  if (screen.turns.pane === undefined) return;
  // A menu open for this pane closes as the pane leaves the stage: the screen goes to the next pane that comes, and the menu's items would act on that one. The terminal is not given the keyboard, since its pane is leaving.
  if (paneMenuTerm === screen.term) closeMenu(false);
  // So does the find bar over it, with its marks and what was typed in it.
  if (findScreen === screen) closeFind(false);
  send({ type: "detach", id: screen.turns.pane });
  screen.turns.giveBack();
  screen.element.hidden = true;
}

/**
 * Has the stage show `shown`, in that order, and no other pane: a pane that
 * left gives its screen back, and a pane that came takes a free screen, or a
 * new one where none is free. Each screen stands at its pane's place among
 * the tiles before it is fitted, and a screen whose pane stays is fitted
 * again, since its tile may have changed its size.
 */
function stageShows(shown: readonly number[]): void {
  const moves = screenMoves(
    pool.map((screen) => screen.turns.pane),
    shown,
  );
  for (const { screen } of moves.back) giveBack(pool[screen] as Screen);
  const taken = moves.taken.map(({ screen, pane }) => ({ screen: pool[screen] ?? newScreen(), pane }));
  // The page's style reads how many tiles the stage holds and in how many columns, and the row and the column of each tile, which also draw the rules between them. Each tile is placed in the grid, since the pool's order is not the tabs'.
  const grid = stageGrid(shown.length);
  stage.dataset.tiles = String(shown.length);
  stage.dataset.columns = String(grid.columns);
  const placed = (screen: Screen, pane: number): void => {
    const place = shown.indexOf(pane);
    const { row, column, span } = grid.tiles[place] as { row: number; column: number; span: number };
    screen.element.dataset.tile = String(place + 1);
    screen.element.dataset.row = String(row);
    screen.element.dataset.column = String(column);
    screen.element.style.gridArea = `${String(row)} / ${String(column)} / span 1 / span ${String(span)}`;
    screen.element.hidden = false;
  };
  for (const screen of pool) if (screen.turns.pane !== undefined) placed(screen, screen.turns.pane);
  for (const { screen, pane } of taken) placed(screen, pane);
  for (const screen of pool) if (screen.turns.pane !== undefined) screen.fit.fit();
  for (const { screen, pane } of taken) take(screen, pane);
}

/** Gives every terminal of the pool the scrollback the daemon last said (./view/stage, `paneScrollback`). A smaller one drops the oldest lines a terminal holds. */
export function showScrollback(): void {
  const lines = paneScrollback(held.machine);
  for (const { term } of pool) if (term.options.scrollback !== lines) term.options.scrollback = lines;
}

/** Whether a pane is on the stage of the view on screen. No pane is on another screen. */
export function onStage(pane: number): boolean {
  return screenOf(pane) !== undefined;
}

/** Takes back the screen of each pane the daemon no longer lists, awaits no replay of it, and counts it no longer among the panes that were in front, unless it was the most recent of them. */
export function dropClosed(listed: ReadonlySet<number>): void {
  for (const screen of pool) {
    const pane = screen.turns.pane;
    if (pane === undefined || listed.has(pane)) continue;
    if (front === pane) front = undefined;
    giveBack(screen);
  }
  // A pane the dialog asks about was closed some other way, so the close it asks about is no longer the one the person chose, and the dialog closes having closed nothing. Closing a dialog that is not open does nothing.
  if (asking.some((pane) => !listed.has(pane))) closeDialog.close();
  if (accountChange !== undefined && !listed.has(accountChange.pane)) paneAccountDialog.close();
  // The pane the rename dialog names is gone, so the dialog closes and sends nothing.
  if (paneNaming !== undefined && !listed.has(paneNaming.pane)) paneNameDialog.close();
  // The closed pane that was in front stays as the last in front, so the live pane with the highest id follows it, and with "Side by side" pressed the live one with the highest id of the first panes of the stage order, as many as the cap on panes side by side, which hold tabs never in front where fewer than the cap of the tabs were in front, or the one of those with the highest id where none of them runs (./view/stage, `recentKept` and `stageOf`).
  for (const [workItemId, panes] of recent) recent.set(workItemId, recentKept(panes, listed));
  for (const pane of [...awaited.keys()]) if (!listed.has(pane)) awaited.delete(pane);
  for (const pane of [...replayed]) if (!listed.has(pane)) replayed.delete(pane);
}

/** The size a new pane's process starts at: that of the screen of the pane in front, or the default where no pane is on the stage. The pane's own screen sends its size once the pane takes it. */
export function startSize(): { cols: number; rows: number } {
  const screen = screenOf(front);
  return screen ? { cols: screen.term.cols, rows: screen.term.rows } : DEFAULT_SIZE;
}

/** Says in the strip the columns and rows of the screen of the pane in front, or nothing where the view shows none. */
function showSize(): void {
  const screen = screenOf(front);
  stripSize.textContent = screen ? `${screen.term.cols} \u00d7 ${screen.term.rows}` : "";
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
  );
}

/** The broad gate's line of the list of the daemon's chain, in the form of a headless session's line: the mark and the word of its state, the words "Broad gate" with the command, "Stop" while the command runs, "Show output" where the daemon kept what it printed, the failure of a gate that failed, and what the window last read of this run's output. */
function gateItem(workItemId: number, line: GateLine): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "gate";
  const prompt = part("prompt", `${GATE_HEAD} `);
  // The command is plain text, never markup.
  prompt.append(part("command", line.command));
  const head = row(headlessIcon(line.state, line.words), prompt, part(`state ${line.state}`, line.words));
  if (line.stop) {
    const stop = document.createElement("button");
    stop.className = "quiet";
    stop.textContent = "Stop";
    stop.title = "Stop the broad gate's command";
    stop.dataset.answer = "gate:stop";
    stop.addEventListener("click", () => send({ type: "stopGate", requestId: request(), workItemId }));
    head.append(stop);
  }
  if (line.output) {
    const show = document.createElement("button");
    show.className = "quiet";
    show.textContent = GATE_OUTPUT_SHOWS;
    show.title = "Show what the broad gate's command printed";
    show.dataset.answer = "gate:output";
    show.addEventListener("click", () => {
      gateRequest = { requestId: request(), workItemId, startedAt: line.startedAt };
      send({ type: "readGateOutput", requestId: gateRequest.requestId, workItemId });
    });
    head.append(show);
  }
  item.append(head, part("answer", line.text));
  if (line.printed) {
    if (line.printed.note) item.append(part("output-note", line.printed.note));
    // What the command printed is plain text, never markup, whole, with its line breaks kept by the style.
    item.append(part("error-output", line.printed.text));
  }
  return item;
}

/**
 * Takes what the daemon answered a press of "Show output" with, and answers
 * whether the request was that press's: the text stands under the line of
 * the run whose line was pressed, where the view still draws that run.
 */
export function takeGateOutput(requestId: number, output: { text: string; cut: boolean }): boolean {
  if (requestId !== gateRequest?.requestId) return false;
  gateRead = { workItemId: gateRequest.workItemId, startedAt: gateRequest.startedAt, ...output };
  gateRequest = undefined;
  showChainList();
  return true;
}

/**
 * Draws the list of the daemon's chain at the view's foot, above the inspection's
 * place (./view/facts, `chainList`): the line of the work item's newest broad
 * gate, first, and the work item's headless sessions, or no list where it
 * holds no line. The line of a working session offers
 * "Stop", which asks the daemon to stop it; the daemon answers
 * `done`, and the `headless` that follows carries the session as failed.
 * The lines are drawn again only where the list's key is another (./view/facts,
 * `headlessKey`), so every `inbox` that changes nothing they show leaves
 * them, and the keyboard, as they are. Where they are drawn again while the
 * keyboard is on a button of the gate's line, the same button takes it
 * back, where it is still drawn.
 */
function showChainList(): void {
  const workItem = viewed();
  if (!workItem) return;
  const { gate, lines, drawn } = chainList(held.headless, workItem, gateRead);
  const key = headlessKey(workItem.id, lines, gate);
  if (key === chainDrawn) return;
  chainDrawn = key;
  chainListElement.hidden = !drawn;
  const focused = document.activeElement;
  const kept = focused instanceof HTMLElement && chainListElement.contains(focused) ? focused.dataset.answer : undefined;
  chainListElement.replaceChildren(
    ...(gate ? [gateItem(workItem.id, gate)] : []),
    ...lines.map((line) => {
      const item = document.createElement("li");
      const head = row(headlessIcon(line.mark, line.words), part("prompt", line.prompt), part(`state ${line.mark}`, line.words));
      if (line.stop) {
        const stop = document.createElement("button");
        stop.className = "quiet";
        stop.textContent = "Stop";
        stop.title = "Stop this session";
        stop.addEventListener("click", () => send({ type: "stopHeadless", requestId: request(), id: line.id }));
        head.append(stop);
      }
      item.append(head);
      // The answer and the error output are plain text, never markup, and their line breaks are kept by the style.
      item.append(part("answer", line.text));
      if (line.errorOutput) item.append(part("error-output", line.errorOutput));
      return item;
    }),
  );
  if (kept !== undefined) chainListElement.querySelector<HTMLElement>(`button[data-answer="${kept}"]`)?.focus();
}

/**
 * Draws the section that holds the questions the view's work item is parked
 * with: every question at once, each with who asks where the record says
 * it, its grounds, its options as radio buttons, what each implies, and a
 * field for another answer, the question's default chosen. A question that
 * names no option has the field alone. While the work item is parked the
 * section carries the class of what needs the person, and the theme gives
 * it that edge. After the answer the section lists each question with its
 * answer, until the look the window holds has each as answered. It is
 * hidden from then on, and for a work item that never was parked. The age
 * is said anew at each call. The questions are drawn again only where the
 * section's key is another, so a choice and a typed answer stay, with the
 * keyboard and a composition under way, through every `inbox` that arrives
 * meanwhile.
 */
function showQuestions(workItem: WorkItem): void {
  const section = askedSection(workItem, Date.now(), held.lastLook);
  questionsSection.hidden = !section;
  if (!section) {
    questionsDrawn = undefined;
    questionsList.replaceChildren();
    return;
  }
  questionsSection.classList.toggle("waiting", section.parked);
  questionsHead.textContent = section.head;
  questionsAge.textContent = section.age;
  if (section.key === questionsDrawn) return;
  questionsDrawn = section.key;
  answersRequest = undefined;
  questionsError.textContent = "";
  questionsSubmit.hidden = !section.parked;
  questionsSubmit.disabled = false;
  questionsList.replaceChildren(
    ...section.questions.map((question) => {
      // A question's text, an option and an answer are plain text, never markup.
      if (!section.parked) {
        const answered = document.createElement("div");
        answered.className = "question";
        answered.append(part("asks", question.asks), part("answer", question.answer ?? ""));
        return answered;
      }
      const field = document.createElement("fieldset");
      field.className = "question";
      field.dataset.question = String(question.id);
      const asks = document.createElement("legend");
      asks.className = "asks";
      asks.textContent = question.asks;
      const other = document.createElement("input");
      other.className = "other-answer";
      other.autocomplete = "off";
      other.setAttribute("aria-label", `Another answer to: ${question.asks}`);
      const choice = (value: string, checked: boolean, ...words: HTMLElement[]): HTMLElement => {
        const label = document.createElement("label");
        label.className = "option";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `question-${question.id}`;
        radio.value = value;
        radio.checked = checked;
        label.append(radio, ...words);
        return label;
      };
      // Who asks and why the question is the person's are plain text, never markup.
      field.append(asks, part("by", question.by), part("grounds", question.grounds), ...question.options.map((option, index) => choice(String(index), index === question.chosen, part("label", option.label), part("default", option.mark), part("implies", option.implies))));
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
    }),
  );
}

/**
 * Draws the section that lists the questions of the batch of the view's
 * work item (./view/questions, `batchSection`): while one stands open, the open ones
 * without fields, with the edge of what needs the person and "Answer the
 * questions" where its request is ready, which opens the question screen at
 * that request; afterwards each question with its answer, until the look
 * the window holds has each as answered. It is hidden from then on, and for
 * a work item that holds no question of the batch.
 */
function showBatch(workItem: WorkItem): void {
  const section = batchSection(workItem, held.workItems, held.lastLook);
  batchElement.hidden = !section;
  batchOpens = section?.opens ?? null;
  batchOpen.hidden = batchOpens === null;
  if (!section) {
    batchList.replaceChildren();
    return;
  }
  batchElement.classList.toggle("waiting", section.waiting);
  batchHead.textContent = section.head;
  // A question's text and an answer are plain text, never markup.
  batchList.replaceChildren(
    ...section.questions.map(({ asks, answer }) => {
      const line = document.createElement("div");
      line.className = "question";
      line.append(part("asks", asks), ...(answer === null ? [] : [part("answer", answer)]));
      return line;
    }),
  );
}

/**
 * Sends the answers of the section as "Send answers" asks: for each
 * question the option chosen or the words typed as another answer. The
 * daemon writes them into the work item's record, which ends the park, and
 * the `inbox` after its `done` carries the questions as answered. It refuses
 * an empty answer, and the section shows its refusal.
 */
function sendAnswers(): void {
  const workItem = viewed();
  const section = workItem && askedSection(workItem, Date.now(), held.lastLook);
  // One request per answer: a second press before the daemon has answered would send the answers twice.
  if (!workItem || !section?.parked || answersRequest !== undefined) return;
  const fields = section.questions.map((question) => questionsList.querySelector<HTMLElement>(`[data-question="${question.id}"]`));
  const choices = fields.map((field) => {
    // A question that names no option has the field alone, whose words are its answer.
    if (!field?.querySelector('input[type="radio"]')) return "other";
    const chosen = field.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    return chosen ? (chosen.value === "other" ? "other" : Number(chosen.value)) : null;
  });
  const typed = fields.map((field) => field?.querySelector<HTMLInputElement>("input.other-answer")?.value ?? "");
  answersRequest = request();
  questionsError.textContent = "";
  questionsSubmit.disabled = true;
  send({ type: "answerQuestions", requestId: answersRequest, workItemId: workItem.id, answers: answersFor(section.questions, choices, typed) });
}

/**
 * Draws the view's foot for the view's work item: the inspection's place and its
 * words for the inspection its branch's head holds, or the words of its route
 * where it holds none and the route takes none (./view/inspection-words,
 * `inspectionShown`; ./view/inspection, `untakenSays`), with the inspection's
 * sentence under its head where the inspection lapsed, and the sentence of the
 * work item's chain (./view/facts, `chainSays`) under them. The foot holds nothing to press.
 */
function showInspection(workItem: WorkItem): void {
  const untaken = untakenSays(workItem);
  drawMark(viewMark, workItem.inspection, untaken);
  const shown = inspectionShown(workItem.inspection, untaken);
  inspectionHead.textContent = shown.words;
  // The daemon's sentence is plain text, never markup.
  inspectionWhy.textContent = shown.why;
  inspectionSays.textContent = chainSays(workItem, stageAhead(workItem, held.machine));
}

/**
 * Draws the view's work item's pull request under the inspection's place (./view/facts,
 * `pullRequestFacts`), or hides the section where it has none: its number
 * and its state on a row that opens it, the result of its checks, a row for
 * each check, which opens the check where GitHub gave it an address, how
 * many more checks GitHub listed, why Owlery holds a merge it was delegated,
 * and why the last read failed. Each address
 * goes to the main process, which opens an `http` or `https` one alone, and
 * none in an app started in the background.
 */
function showPullRequest(workItem: WorkItem): void {
  const facts = pullRequestFacts(workItem);
  pullRequestSection.hidden = facts === null;
  pullRequestUrl = facts?.url;
  if (facts === null) {
    pullRequestList.replaceChildren();
    return;
  }
  byId("pull-request-number").textContent = facts.head;
  byId("pull-request-state").textContent = facts.state;
  byId("pull-request-open").title = `Open ${facts.head} on GitHub`;
  byId("pull-request-checks").textContent = facts.checks;
  pullRequestList.replaceChildren(
    ...facts.rows.map(({ name, mark, words, link }) => {
      const item = document.createElement("li");
      const check = document.createElement(link === null ? "div" : "button");
      check.className = "row check";
      // A check's name is plain text, never markup.
      check.append(headlessIcon(mark, words), part("name", name), part(`words state ${mark}`, words));
      if (link !== null) {
        (check as HTMLButtonElement).type = "button";
        check.title = `Open the check ${name} on GitHub`;
        check.addEventListener("click", () => void window.owlery.openLink(link));
      }
      item.append(check);
      return item;
    }),
  );
  byId("pull-request-more").textContent = facts.foot;
  byId("pull-request-held").textContent = facts.held;
  byId("pull-request-failure").textContent = facts.failure;
}

/**
 * Takes the daemon's answer to the section's request, `refusal` being its
 * refusal or null for `done`, and answers whether the request was the
 * section's. A refusal is shown in the section, with "Send answers" on
 * again. After `done` the keyboard goes back to the pane in front, since
 * the `inbox` that follows takes the section's controls away.
 */
export function takeAnswers(requestId: number, refusal: string | null): boolean {
  if (requestId !== answersRequest) return false;
  answersRequest = undefined;
  questionsSubmit.disabled = false;
  questionsError.textContent = refusal ?? "";
  if (refusal === null) screenOf(front)?.term.focus();
  return true;
}

/**
 * Closes panes of one work item, `sessions` in the tabs' order, as a press of
 * a tab's "×", ⌘W, "Close Pane" of a pane's menu and each close item of a
 * tab's menu ask. The daemon ends each process and takes its session off its
 * lists, and each tab goes at the `inbox` that follows. Where the session of
 * any of them is working (./view/pane, `closeAsks`), none is closed here: one
 * dialog names each working pane by its tab's label and says how many panes
 * the close ends (./view/pane, `closeSays`), with the keyboard on "Cancel", and
 * only its main button sends the closes, one for each pane.
 */
function closePanes(sessions: readonly SessionInfo[]): void {
  if (!sessions.some((session) => closeAsks(session))) {
    for (const session of sessions) send({ type: "close", id: session.id });
    return;
  }
  const workItem = held.workItems.find((item) => item.id === sessions[0]?.workItemId);
  const tabs = workItem ? paneTabs(workItem, held.sessions) : sessions;
  const { says, confirm } = closeSays(
    sessions.filter((session) => closeAsks(session)).map((session) => tabLabel(session, tabs, held.paneKinds, workItem?.setup?.paneId ?? null)),
    sessions.length,
  );
  asking = sessions.map((session) => session.id);
  closeSentence.textContent = says;
  closeConfirm.textContent = confirm;
  // The keyboard starts on "Cancel", the dialog's first button.
  closeDialog.showModal();
}

/** What the window offers before a pane's account changes (./view/accounts, `paneAccountChange`), the pane named as its tab names it. */
function accountOffer(session: SessionInfo): ReturnType<typeof paneAccountChange> {
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  const label = tabLabel(session, workItem ? paneTabs(workItem, held.sessions) : [session], held.paneKinds, workItem?.setup?.paneId ?? null);
  return paneAccountChange(session, label, held.paneKinds, held.accounts);
}

/** Opens the dialog that changes a running pane's account, which says before the change that a turn under way is cut, with the first account the pane can change to chosen. */
function openAccountChange(session: SessionInfo): void {
  const offer = accountOffer(session);
  if (!offer || paneAccountDialog.open) return;
  accountChange = { pane: session.id, requestId: undefined };
  byId("pane-account-head").textContent = offer.heading;
  byId("pane-account-says").textContent = offer.says;
  paneAccountMenu.replaceChildren(...offer.choices.map(({ value, label }) => new Option(label, value)));
  paneAccountError.textContent = "";
  paneAccountSubmit.disabled = false;
  paneAccountDialog.showModal();
  paneAccountMenu.focus();
}

/** Sends the change the dialog chose. One request per answer: the dialog's button stays off until the daemon answers. */
function sendAccountChange(): void {
  if (!accountChange || paneAccountMenu.value === "") return;
  const requestId = request();
  accountChange.requestId = requestId;
  paneAccountError.textContent = "";
  paneAccountSubmit.disabled = true;
  send({ type: "changeAccount", requestId, id: accountChange.pane, accountId: Number(paneAccountMenu.value) });
}

/** Takes the daemon's answer to the dialog's change, `refusal` being its refusal or null for `done`, and answers whether the request was the dialog's: `done` closes it, and a refusal is shown in it with its button on again. */
export function takeAccountChange(requestId: number, refusal: string | null): boolean {
  if (accountChange === undefined || accountChange.requestId !== requestId) return false;
  accountChange.requestId = undefined;
  if (refusal === null) paneAccountDialog.close();
  else {
    paneAccountError.textContent = refusal;
    paneAccountSubmit.disabled = false;
  }
  return true;
}

/** Opens the dialog that renames a pane's tab, headed by its label, with the label in its field and all of it selected. */
function openPaneName(session: SessionInfo): void {
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  if (!workItem || paneNameDialog.open) return;
  const label = tabLabel(session, paneTabs(workItem, held.sessions), held.paneKinds, workItem.setup?.paneId ?? null);
  paneNaming = { pane: session.id, requestId: undefined };
  byId("pane-name-head").textContent = `Rename ${label}`;
  paneNameField.value = label;
  paneNameError.textContent = "";
  paneNameSubmit.disabled = false;
  paneNameDialog.showModal();
  paneNameField.select();
}

/**
 * Sends the name the dialog holds, which the daemon trims. An empty name
 * takes the pane's name off, and so does the label the pane's kind gives it
 * among its tabs (./view/words, `tabLabel` of the pane with no name), which the
 * field holds at the opening of a pane with no name: a Save of the
 * untouched field would otherwise keep that label as a name, and the number
 * in it would stay when a pane before it closes. One request per answer:
 * "Save" stays off until the daemon answers.
 */
function sendPaneName(): void {
  if (!paneNaming || paneNaming.requestId !== undefined) return;
  const pane = paneNaming.pane;
  const session = held.sessions.find((listed) => listed.id === pane);
  const workItem = held.workItems.find((item) => item.id === session?.workItemId);
  const byKind = session && workItem ? tabLabel({ ...session, name: null }, paneTabs(workItem, held.sessions), held.paneKinds, workItem.setup?.paneId ?? null) : "";
  const trimmed = paneNameField.value.trim();
  const requestId = request();
  paneNaming.requestId = requestId;
  paneNameError.textContent = "";
  paneNameSubmit.disabled = true;
  send({ type: "setPane", requestId, id: pane, name: trimmed === "" || trimmed === byKind ? null : paneNameField.value });
}

/** Takes the daemon's answer to the rename dialog's name, `refusal` being its refusal or null for `done`, and answers whether the request was the dialog's: `done` closes it, and a refusal is shown in it under the field with "Save" on again. */
export function takePaneName(requestId: number, refusal: string | null): boolean {
  if (paneNaming === undefined || paneNaming.requestId !== requestId) return false;
  paneNaming.requestId = undefined;
  if (refusal === null) paneNameDialog.close();
  else {
    paneNameError.textContent = refusal;
    paneNameSubmit.disabled = false;
  }
  return true;
}

/** Closes the pane in front, as a press of its tab's "×" does. Where no pane is in front, which is so on every screen but a work item's view and in a view whose back is in front, it does nothing. */
export function closeFront(): void {
  const session = held.sessions.find((listed) => listed.id === front);
  if (session) closePanes([session]);
}

/**
 * Opens the menu of a pane's tab with its corner at `at`, named to a screen
 * reader for the tab's label (./view/stage, `tabMenu`). Its items act on the panes
 * the daemon lists at the press, by their ids, since the strip of tabs is
 * drawn anew at each `inbox`. "Rename…" opens the rename dialog, and a
 * swatch of the row sends the tab's colour, which the next `inbox` draws,
 * leaving the keyboard on the pane in front; a refusal of it is told as the
 * window tells a refusal no dialog shows. A close that asks nothing leaves
 * the keyboard on the pane in front, and a close that takes that pane hands
 * it to the pane that comes in front after it. Where the menu closes with no press,
 * the keyboard returns to where it was when the menu opened, and to the pane
 * in front where that element has been drawn anew.
 */
function openTabMenu(pane: number, at: { x: number; y: number }): void {
  const workItem = viewed();
  const session = held.sessions.find((listed) => listed.id === pane);
  if (!workItem || !session) return;
  const listed = paneTabs(workItem, held.sessions);
  const label = tabLabel(session, listed, held.paneKinds, workItem.setup?.paneId ?? null);
  openItemMenu(
    `Menu of ${label}`,
    tabMenu(session, listed),
    at,
    (action) => {
      if (action.do === "renamePane") {
        const named = held.sessions.find((known) => known.id === action.id);
        if (named) openPaneName(named);
        return;
      }
      if (action.do === "colourPane") {
        if (held.sessions.some((known) => known.id === action.id)) send({ type: "setPane", requestId: request(), id: action.id, colour: action.colour });
        screenOf(front)?.term.focus();
        return;
      }
      if (action.do !== "closePanes") return;
      closePanes(action.ids.flatMap((id) => held.sessions.filter((known) => known.id === id)));
      if (!closeDialog.open) screenOf(front)?.term.focus();
    },
    () => screenOf(front)?.term.textarea ?? null,
  );
}

/** A pane's tab among `listed`, its work item's tabs, marked where its pane is on the stage, `shown`, and where it is the one in front, `active`, and carrying the bar of the colour a person gave it, whose word its label's tooltip and its name to a screen reader end with. `setupPane` is the pane the work item's setup names, whose tab reads "Setup". */
function tabElement(session: SessionInfo, listed: readonly SessionInfo[], active: boolean, shown: boolean, setupPane: number | null): HTMLElement {
  const tab = document.createElement("span");
  tab.className = `tab${shown ? " shown" : ""}${active ? " active" : ""}`;
  const label = document.createElement("button");
  label.className = "label";
  label.textContent = tabLabel(session, listed, held.paneKinds, setupPane);
  const colour = session.colour ?? null;
  if (colour !== null) {
    tab.dataset.colour = colour;
    label.title = tabSays(label.textContent, colour);
    label.setAttribute("aria-label", label.title);
  }
  // The pane's account, where it is another than the one its work item gives, stands after its label.
  const workItem = held.workItems.find((item) => item.id === session.workItemId);
  const accountName = workItem ? tabAccount(session, workItem, held.repositories.find((listed) => listed.id === workItem.repoId), held.accounts) : "";
  const close = document.createElement("button");
  close.className = "close";
  close.textContent = "×";
  // The button shows a mark alone: a screen reader is told its name, and a pointer that rests on it what a press does.
  close.setAttribute("aria-label", `Close ${label.textContent}`);
  close.title = `End ${label.textContent} and close its tab.`;
  label.addEventListener("click", () => {
    if (held.viewing === undefined) return;
    backFront = false;
    broughtToFront(held.viewing, session.id);
    showView();
  });
  close.addEventListener("click", () => closePanes([session]));
  // A press of the right button anywhere on the tab opens the tab's menu, and not the system's.
  tab.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    openTabMenu(session.id, { x: event.clientX, y: event.clientY });
  });
  tab.append(label, ...(accountName === "" ? [] : [part("account", accountName)]), close);
  return tab;
}

/** The back's tab, first in the strip and with no close mark, marked where the back is in front, `active`. A press puts the back in front. */
function backTab(active: boolean): HTMLElement {
  const tab = document.createElement("span");
  tab.className = `tab back${active ? " active" : ""}`;
  const label = document.createElement("button");
  label.className = "label";
  label.textContent = BACK_TAB;
  label.addEventListener("click", () => {
    if (held.viewing === undefined) return;
    backFront = true;
    showView();
  });
  // The back has no pane, so a press of the right button on its tab opens no menu, and not the system's either.
  tab.addEventListener("contextmenu", (event) => event.preventDefault());
  tab.append(label);
  return tab;
}

/**
 * Draws the inspection sheet of the view's work item in the back's place
 * (./view/inspection, `backShown`; ./shared, `backParts`), and asks the daemon for its
 * records and its ledger, both at once, where nothing was asked for this
 * work item yet or a later list gives another key. While a second ask waits,
 * the back drawn from the first answers stays, and a list that changes
 * nothing the back draws draws nothing again. The sheet marks the picked
 * role's stages, or says at its head that it holds none, and once both
 * readings have answered after a press of a place it scrolls to the first
 * part it marks, once.
 */
function showBack(workItem: WorkItem): void {
  const key = backKey(workItem);
  if (backAsked?.workItemId !== workItem.id || backAsked.key !== key) {
    backAsked = { workItemId: workItem.id, key, recordsRequest: request(), ledgerRequest: request(), records: null, ledger: null, refusal: null };
    dropRecords();
    send({ type: "readBackRecords", requestId: backAsked.recordsRequest, workItemId: workItem.id });
    send({ type: "readLedger", requestId: backAsked.ledgerRequest, workItemId: workItem.id });
  }
  const shown = backShown(backAsked);
  if (shown === BACK_READING && back.dataset.workItem === String(workItem.id) && back.childElementCount > 0) return;
  const untaken = untakenSays(workItem);
  const noStage = picked === null || typeof shown === "string" || backAsked.records === null ? null : noStageSays(shown, backAsked.records.head, picked);
  const drawn = JSON.stringify([workItem.id, shown, workItem.inspection ?? null, untaken, picked, noStage, [...recordsShown]]);
  if (drawn !== backDrawn) {
    backDrawn = drawn;
    back.dataset.workItem = String(workItem.id);
    // A drawing keeps the keyboard on a line's "Show the record" where it stood there, as when the record's text arrives.
    const focused = document.activeElement instanceof HTMLElement && document.activeElement.matches("#back .stage .show") ? document.activeElement.closest<HTMLElement>(".stage")?.dataset.line : undefined;
    back.replaceChildren(...backParts(shown, workItem.inspection, untaken, { picked, noStage, shown: (line) => recordsShown.get(stageKey(line)), show: (line) => showRecord(workItem.id, line) }));
    if (focused !== undefined) back.querySelector<HTMLElement>(`.stage[data-line="${focused}"] .show`)?.focus({ preventScroll: true });
  }
  if (scrollOwed && typeof shown !== "string") {
    scrollOwed = false;
    back.querySelector(".marked, .no-stage")?.scrollIntoView({ block: "start" });
  }
}

/** Lets go of the records shown under the sheet's lines and of the answers that wait for them. */
function dropRecords(): void {
  recordsShown.clear();
  for (const requestId of recordAsks.keys()) recordAsks.set(requestId, null);
}

/**
 * A press of a line's "Show the record": where the line's record is shown it
 * is hidden, and otherwise the daemon is asked for the text of each record
 * the line names, which stands under the line as each answer comes. The
 * keyboard stays on the button pressed.
 */
function showRecord(workItemId: number, line: StageLine): void {
  const key = stageKey(line);
  if (recordsShown.has(key)) {
    recordsShown.delete(key);
    for (const [requestId, asked] of recordAsks) if (asked?.key === key) recordAsks.set(requestId, null);
  } else {
    recordsShown.set(key, line.record.map((path) => ({ path, text: null, cut: false, refusal: null })));
    for (const path of line.record) {
      const requestId = request();
      recordAsks.set(requestId, { key, path });
      send({ type: "readRecordFile", requestId, workItemId, path });
    }
  }
  const workItem = viewed();
  if (!backFront || workItem?.id !== workItemId) return;
  showBack(workItem);
  back.querySelector<HTMLElement>(`.stage[data-line="${key}"] .show`)?.focus({ preventScroll: true });
}

/** Takes the daemon's `recordFile`, or its refusal of a `readRecordFile`, for a record the sheet asked for, and answers whether the request was one of the sheet's. The answer stands under its line where the record is still shown, and the answer to a request its line let go is let go. */
export function takeRecordFile(requestId: number, answer: { text: string; cut: boolean } | { refusal: string }): boolean {
  if (!recordAsks.has(requestId)) return false;
  const asked = recordAsks.get(requestId);
  recordAsks.delete(requestId);
  if (asked === undefined || asked === null) return true;
  const records = recordsShown.get(asked.key);
  if (records !== undefined) recordsShown.set(asked.key, records.map((record) => (record.path !== asked.path ? record : "refusal" in answer ? { ...record, refusal: answer.refusal } : { ...record, text: answer.text, cut: answer.cut })));
  const workItem = viewed();
  if (backFront && workItem !== undefined) showBack(workItem);
  return true;
}

/** A press of a place of the view's approval line: the sheet comes in front, as the sheet's tab puts it there, with the place's role picked, and scrolls to the role's first stage once it is drawn. The keyboard stays on the place pressed, as `showView` keeps it on a place across each drawing. */
function pickPlace(role: Role): void {
  if (held.viewing === undefined) return;
  picked = role;
  backFront = true;
  scrollOwed = true;
  showView();
}

/** Lets the back's answers go and empties its place, as when a pane comes in front or the view is left. */
function dropBack(): void {
  backAsked = undefined;
  backDrawn = undefined;
  scrollOwed = false;
  dropRecords();
  delete back.dataset.workItem;
  back.replaceChildren();
}

/** Takes an answer the back asked for and draws the back again where it is in front, and answers whether the request was the back's. */
function takeBackAnswer(requestId: number, took: (asked: NonNullable<typeof backAsked>) => void): boolean {
  if (backAsked === undefined || (requestId !== backAsked.recordsRequest && requestId !== backAsked.ledgerRequest)) return false;
  took(backAsked);
  const workItem = viewed();
  if (backFront && workItem?.id === backAsked.workItemId) showBack(workItem);
  return true;
}

/** Takes the daemon's `backRecords`, and answers whether it answered the back. */
export function takeBackRecords(requestId: number, records: BackRecords): boolean {
  return takeBackAnswer(requestId, (asked) => {
    if (requestId === asked.recordsRequest) asked.records = records;
  });
}

/** Takes the daemon's `ledger`, and answers whether it answered the back. */
export function takeLedger(requestId: number, ledger: { entries: LedgerEntry[]; unread: number }): boolean {
  return takeBackAnswer(requestId, (asked) => {
    if (requestId === asked.ledgerRequest) asked.ledger = ledger;
  });
}

/** Takes the daemon's refusal of either of the back's requests, which the back's place then says, and answers whether the request was the back's. */
export function takeBackRefusal(requestId: number, refusal: string): boolean {
  return takeBackAnswer(requestId, (asked) => {
    asked.refusal = refusal;
  });
}

/**
 * Draws the view of the work item on screen: its header, its tabs, the
 * panes on the stage, each on a screen of the pool, with the strip under
 * them, its right column, the questions it is parked with among it, and the
 * list of the daemon's chain at its foot. The stage holds the pane in
 * front, or as many panes as the cap on panes side by side as tiles where "Side by side" is pressed, and
 * gives way to the inspection sheet while the back's tab is in front. It
 * starts no process.
 */
export function showView(): void {
  const entry = entries().find((listed) => listed.workItem.id === held.viewing);
  if (!entry) {
    leave();
    return;
  }
  const { workItem, line } = entry;
  const now = Date.now();
  const since = lineSince(workItem, entry.session, entry.waits ?? null);
  const state = stateWithAge(line.state, since, now);
  viewTitle.textContent = line.title;
  const branch = branchPlace(line.branch);
  viewBranch.textContent = branch.text;
  viewBranch.classList.toggle("none", branch.none);
  viewRepo.textContent = repoNameOf(workItem);
  viewFactsTitle.textContent = line.title;
  showState(viewState, line.state, since);
  viewFactList.replaceChildren(
    ...viewFacts(entry, held.paneKinds, now, offersAccounts(held.accounts) ? viewAccount(workItem, held.repositories.find((listed) => listed.id === workItem.repoId), held.accounts) : "").flatMap(({ label, value, link }) => {
      const term = document.createElement("dt");
      term.textContent = label;
      const said = document.createElement("dd");
      if (link === undefined) said.textContent = value;
      else {
        // A fact with an address, the issue's, is a button that opens it. The main process opens an `http` or `https` address alone, and none in an app started in the background.
        const button = document.createElement("button");
        button.type = "button";
        button.className = "fact-link";
        button.textContent = value;
        button.title = link.says;
        button.addEventListener("click", () => void window.owlery.openLink(link.url));
        said.append(button);
      }
      return [term, said];
    }),
  );
  showQuestions(workItem);
  showBatch(workItem);
  showInspection(workItem);
  showPullRequest(workItem);
  const backed = hasBack(workItem);
  if (!backed) backFront = false;
  // A pane in front lets the picked role go, so the right column lights no mark of it.
  if (!backFront) picked = null;
  // A drawing keeps the keyboard on the place of the approval line it stood on, as a press of the place and a list that arrives after it draw the column again, and as the sheet keeps it on a line's "Show the record".
  const focused = document.activeElement instanceof HTMLElement && viewDetail.contains(document.activeElement) ? document.activeElement.closest<HTMLElement>("section.approval .place")?.dataset.role : undefined;
  viewDetail.replaceChildren(...detail(entry, 0, { reverse: (decisionId) => reverseDecision(workItem.id, decisionId), take: (stepId) => markStepTaken(workItem.id, stepId), runSetup: (command) => runSetup(workItem.id, command), pick: pickPlace, picked }));
  if (focused !== undefined) viewDetail.querySelector<HTMLElement>(`section.approval .place[data-role="${focused}"] button.press`)?.focus({ preventScroll: true });
  stripWorktree.textContent = workItem.worktree;
  stripState.textContent = state;
  stripState.className = `state ${stateClass(line.state)}`;
  const listed = paneTabs(workItem, held.sessions);
  // With the back in front no pane is on the stage, and the stage gives way to the back's place.
  const cap = paneCap(held.machine);
  sideBySideButton.title = sideBySideTitle(cap);
  const { front: target, shown } = backFront ? { front: undefined, shown: [] } : stageOf(listed, recent.get(workItem.id) ?? [], sideBySide, cap);
  tabs.replaceChildren(...(backed ? [backTab(backFront)] : []), ...listed.map((session) => tabElement(session, listed, session.id === target, shown.includes(session.id), workItem.setup?.paneId ?? null)));
  noPanes.hidden = listed.length > 0 || backFront;
  stage.hidden = backFront;
  back.hidden = !backFront;
  if (backFront) showBack(workItem);
  else dropBack();
  stageShows(shown);
  if (target !== front) {
    front = target;
    if (target !== undefined) {
      broughtToFront(workItem.id, target);
      screenOf(target)?.term.focus();
    }
  }
  showSize();
  showPaneButtonTitles(workItem);
  showChainList();
}

/** Makes a work item the one whose view is drawn, before the view is put in front. Where `pane` is given, that pane is the one in front when the view is drawn, as after a press of its tab. */
export function enterView(workItemId: number, pane?: number): void {
  held.viewing = workItemId;
  front = undefined;
  picked = null;
  // A view entered with no pane opens to the back where the work item holds an inspection (./view/inspection, `opensToBack`).
  backFront = opensToBack(held.workItems.find((item) => item.id === workItemId), pane);
  if (backAsked?.workItemId !== workItemId) dropBack();
  if (pane !== undefined) broughtToFront(workItemId, pane);
}

/** Leaves the view for another screen, and gives the work item that was on screen. Every pane leaves the stage, and its screen goes back to the pool. */
export function leaveView(): number | undefined {
  const left = held.viewing;
  held.viewing = undefined;
  front = undefined;
  backFront = false;
  picked = null;
  dropBack();
  stageShows([]);
  return left;
}

/** Takes a pane this window started: it is in front the next time its work item's view is drawn, which is now where that view is on screen. */
export function takeStarted(session: SessionInfo): void {
  // The `inbox` that lists the pane comes after the answer that carries it.
  if (!held.sessions.some((known) => known.id === session.id)) held.sessions = [...held.sessions, session];
  if (session.workItemId === null) return;
  broughtToFront(session.workItemId, session.id);
  if (held.viewing !== session.workItemId) return;
  // A pane started in the view on screen comes in front, in place of the back.
  backFront = false;
  showView();
}

/** Asks the daemon for no more output of a pane this window started, where the pane did not come onto the stage: the daemon sends a pane's output to the window that started it. */
export function detachUnshown(id: number): void {
  if (!screenOf(id)) send({ type: "detach", id });
}

/** Asks the daemon to run a work item's setup again, as the view's "Run setup again" does, with the command the view named, which the daemon runs only where `.worktreesetup` still holds it: its answer, `started`, puts the new setup pane in front, and its refusal is said in the status line. */
function runSetup(workItemId: number, command: string | null): void {
  send({ type: "runSetup", requestId: request(), workItemId, ...startSize(), setupCommand: command });
}

/** Takes a headless session the daemon sent into the window's sessions and the list of the daemon's chain. */
export function takeHeadless(headless: HeadlessInfo): void {
  held.headless = withHeadless(held.headless, headless);
  showChainList();
}

/** Takes a headless session the daemon took off its list, as its bound keeps the sessions that ended last, out of the window's sessions and the list of the daemon's chain. */
export function dropHeadless(id: number): void {
  held.headless = withoutHeadless(held.headless, id);
  showChainList();
}

/** Takes the daemon's refusal of a request: where it was a press of "Show output", no answer is waited for. */
export function requestRefused(requestId: number): void {
  if (requestId === gateRequest?.requestId) gateRequest = undefined;
}

/**
 * Writes what a pane printed into the screen the pane is on: the last replay
 * this window asked for, and the output after it. A pane that is not on the
 * stage has no screen, and what arrives of it is dropped.
 *
 * A replay holds the questions the pane's program asked its terminal, such
 * as where the cursor is, and the terminal that draws it answers each again.
 * The answers to the first replay the window draws of a pane are sent, since
 * that replay may hold a question no terminal answered yet. The answers to a
 * later one are not: the program has them, and each would arrive as if typed.
 * A pane that came back onto the stage is sent nothing from its take until
 * the terminal has drawn that later replay: the screen it took was emptied,
 * and until the replay is drawn the terminal holds none of the modes the
 * pane's program set (./view/stage, `screenTurns`).
 */
export function write(id: number, kind: "replay" | "output", data: string): void {
  const step = replayStep(awaited.get(id) ?? 0, kind);
  if (step.awaited > 0) awaited.set(id, step.awaited);
  else awaited.delete(id);
  const screen = screenOf(id);
  if (!step.write || !screen) return;
  // The screen of a pane that came back sends nothing from the pane's take until the terminal has drawn this later replay. What a person types in that span is not sent either.
  const answered = kind === "output" || !replayed.has(id);
  if (kind === "replay") replayed.add(id);
  screen.turns.write(data, answered);
}

export function initView(onLeave: () => void, isMac: boolean, openView: (workItemId: number) => void, reverse: (workItemId: number, decisionId: number) => void, take: (workItemId: number, stepId: number) => void, answerBatch: (batch: number) => void): void {
  leave = onLeave;
  mac = isMac;
  openWorkItem = openView;
  reverseDecision = reverse;
  markStepTaken = take;
  openQuestions = answerBatch;
  // The card stays while the pointer is on it, and leaves a moment after the pointer left it for somewhere that is not its link.
  linkCardElement.addEventListener("mouseenter", () => clearTimeout(cardLeaveTimer));
  linkCardElement.addEventListener("mouseleave", cardLeaves);
  // A press on the card does not take the keyboard from the terminal.
  linkCardElement.addEventListener("mousedown", (event) => event.preventDefault());
  document.addEventListener(
    "mousemove",
    (event) => {
      pointer = { x: event.clientX, y: event.clientY };
    },
    { capture: true, passive: true },
  );
  // A key, and a press of the mouse anywhere but on the card, take the card away at once. Every dialog of the page opens at one of the two. A modifier key pressed by itself is no such key (./view/pane, `cardStaysAt`): the card's rows name clicks made with one held.
  document.addEventListener(
    "keydown",
    (event) => {
      if (!cardStaysAt(event.key)) hideCard();
    },
    { capture: true },
  );
  document.addEventListener(
    "mousedown",
    (event) => {
      if (!(event.target instanceof Node && linkCardElement.contains(event.target))) hideCard();
      // A press outside a pane's menu closes the menu.
      if (!(event.target instanceof Node && paneMenuElement?.contains(event.target))) closeMenu();
    },
    { capture: true },
  );
  // The find bar searches as it is typed in. In its field Enter is "Next match", Shift+Enter "Previous match" and Escape closes it, except while a composition is under way. A press on its buttons leaves the keyboard in the field.
  findField.addEventListener("input", () => find("fresh"));
  findField.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") closeFind();
    else if (event.key === "Enter") find(event.shiftKey ? "newer" : "older");
    else return;
    event.preventDefault();
  });
  for (const choice of [findCase, findRegex])
    choice.addEventListener("click", () => {
      choice.setAttribute("aria-pressed", String(choice.getAttribute("aria-pressed") !== "true"));
      find("fresh");
    });
  findNextButton.addEventListener("click", () => find("older"));
  findPreviousButton.addEventListener("click", () => find("newer"));
  byId("find-close").addEventListener("click", () => closeFind());
  findBar.addEventListener("mousedown", (event) => {
    if (event.target !== findField) event.preventDefault();
  });
  // A press of the right button on the bar opens neither the pane's menu nor the system's.
  findBar.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  byId("view-inspection-place").replaceWith(viewMark);
  byId("pull-request-open").addEventListener("click", () => {
    if (pullRequestUrl !== undefined) void window.owlery.openLink(pullRequestUrl);
  });
  byId<HTMLFormElement>("questions-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendAnswers();
  });
  batchOpen.addEventListener("click", () => {
    if (batchOpens !== null) openQuestions(batchOpens);
  });
  byId("close-pane-cancel").addEventListener("click", () => closeDialog.close());
  byId("close-pane-confirm").addEventListener("click", () => {
    for (const pane of asking) send({ type: "close", id: pane });
    closeDialog.close();
  });
  // However the dialog closed, by a button, by Escape or because its pane is gone, the keyboard goes back to the pane in front.
  closeDialog.addEventListener("close", () => screenOf(front)?.term.focus());
  byId("pane-account-cancel").addEventListener("click", () => paneAccountDialog.close());
  byId<HTMLFormElement>("pane-account-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendAccountChange();
  });
  paneAccountDialog.addEventListener("close", () => {
    accountChange = undefined;
    screenOf(front)?.term.focus();
  });
  paneNameField.maxLength = PANE_NAME_CHARS;
  byId("pane-name-cancel").addEventListener("click", () => paneNameDialog.close());
  byId<HTMLFormElement>("pane-name-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendPaneName();
  });
  // However the dialog closed, by a button, by Escape or because its pane is gone, the keyboard goes back to the pane in front, and a later answer of the daemon is no longer the dialog's.
  paneNameDialog.addEventListener("close", () => {
    paneNaming = undefined;
    screenOf(front)?.term.focus();
  });
  sideBySideButton.addEventListener("click", () => {
    sideBySide = !sideBySide;
    // The panes come in front, side by side or not, in place of the back.
    backFront = false;
    sideBySideButton.setAttribute("aria-pressed", String(sideBySide));
    if (held.viewing === undefined) return;
    showView();
    // The press took the keyboard to the button, and it goes back to the pane in front.
    screenOf(front)?.term.focus();
  });
  new ResizeObserver(() => {
    // Every screen on the stage is fitted, and each fit that changes a size tells its pane's process.
    for (const screen of pool) if (screen.turns.pane !== undefined) screen.fit.fit();
  }).observe(stage);
}
