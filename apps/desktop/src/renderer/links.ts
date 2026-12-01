// The links a pane printed and their card: a path a pane printed is a link
// where something stands at it, a click on a link does what the keys held
// with it choose, and the pointer's rest on a link shows its card, whose
// rows do the same. What a link leads to and what its card says are
// ./view/pane.
import { type ILink, Terminal } from "@xterm/xterm";
import { editorOpener, openSettings } from "./app-settings";
import { byId, held, part } from "./shared";
import { tell } from "./sidebar";
import { CARD_LEAVE_MS, CARD_SHOW_MS, cardStaysAt, type LinkAct, linkCard, linkClick, type LinkTarget, pathCandidates, pathTarget } from "./view/pane";
import { type ScreenTurns } from "./view/stage";
import { mac } from "./screens";
import { paneMenuElement, closeMenu } from "./pane-menu";

// What puts a work item's view in front, for a click on a link that is another work item's worktree.
let openWorkItem: (workItemId: number) => void = () => {};
// The target of the link the pointer is on, for the card that shows once the pointer has rested there.
let cardFor: LinkTarget | undefined;
// Where the pointer is in the window, as its last move said. The card shows at it.
let pointer = { x: 0, y: 0 };
let cardShowTimer: ReturnType<typeof setTimeout> | undefined;
let cardLeaveTimer: ReturnType<typeof setTimeout> | undefined;
const linkCardElement = byId("link-card");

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
export function clickAddress(event: MouseEvent, address: string): void {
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
export function cardLeaves(): void {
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
export function overLink(target: LinkTarget | null, term: Terminal): void {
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
export function findsPaths(term: Terminal, turns: ScreenTurns): void {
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

/** Takes the root's opening of a work item's view, which a click on a link that is another work item's worktree asks for, and wires the card's stay under the pointer and its leave at a key or a press elsewhere, a press that also closes a pane's menu. */
export function initLinks(openView: (workItemId: number) => void): void {
  openWorkItem = openView;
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
}
