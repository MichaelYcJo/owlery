// The stage of a work item's view and its screens: a screen made for a pane
// that comes onto the stage where none of the pool is free, the pane's
// take of a screen and its giving back, each screen's place among the
// tiles, what a pane printed written into its screen, what a pane whose
// process ended offers over its screen, the size a pane's process starts at
// and the size the strip says. What the stage holds and
// how a screen's turns go are ./view/stage.
import { FitAddon } from "@xterm/addon-fit";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { WebglAddon } from "@xterm/addon-webgl";
import { Terminal } from "@xterm/xterm";
import { byId, held, request, send } from "./shared";
import { PANE_KEY_BYTES, paneKey, paneOffer, webTarget } from "./view/pane";
import { paneScrollback, recentKept, replayStep, screenMoves, stageGrid, screenTurns, tellsSize } from "./view/stage";
import { type Screen, look, terminalColours, mac, front, broughtToFront, setFront, showView, pool, screenOf, recent } from "./screens";
import { clickAddress, overLink, cardLeaves, findsPaths } from "./links";
import { takesDrops, takesPastes } from "./pastes";
import { findBar, findScreen, closeFind } from "./find-bar";
import { asking, closeDialog, accountChange, paneAccountDialog, paneNaming, paneNameDialog } from "./tabs";
import { openMenu, paneMenuTerm, closeMenu } from "./pane-menu";

// The size a pane's process starts at where no terminal is on screen to measure: xterm's own default.
const DEFAULT_SIZE = { cols: 80, rows: 24 };
// The replays this window asked for and has not received, by pane. A pane that left the stage may still have one on its way.
const awaited = new Map<number, number>();
// The panes whose output this window has drawn from a replay once since it loaded.
const replayed = new Set<number>();
const stripSize = byId("strip-size");
export const stage = byId("stage");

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
    if (event.target instanceof Node && findBar.contains(event.target)) setFront(turns.pane);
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
export function stageShows(shown: readonly number[]): void {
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
    if (front === pane) setFront(undefined);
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
export function showSize(): void {
  const screen = screenOf(front);
  stripSize.textContent = screen ? `${screen.term.cols} \u00d7 ${screen.term.rows}` : "";
}

/** Asks the daemon for no more output of a pane this window started, where the pane did not come onto the stage: the daemon sends a pane's output to the window that started it. */
export function detachUnshown(id: number): void {
  if (!screenOf(id)) send({ type: "detach", id });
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

/**
 * Draws over the screen of each pane on the stage what the pane offers once
 * its process ended (./view/pane, `paneOffer`): its sentence, and a "Resume"
 * button where the pane can go on, whose press asks the daemon to resume the
 * pane; the daemon's refusal is said in the status line, and its `inbox`
 * lists the pane alive, which takes the offer away. A screen whose pane
 * offers nothing shows nothing over it. An offer drawn already for the same
 * pane is left as it stands, so its button keeps the keyboard.
 */
export function showOffers(): void {
  for (const screen of pool) {
    const pane = screen.turns.pane;
    const session = pane === undefined ? undefined : held.sessions.find((listed) => listed.id === pane);
    const offer = session === undefined ? null : paneOffer(session, held.paneKinds);
    const drawn = screen.element.querySelector<HTMLElement>(":scope > .pane-offer");
    const key = offer === null || pane === undefined ? null : `${String(pane)} ${JSON.stringify(offer)}`;
    if ((drawn?.dataset.offer ?? null) === key) continue;
    drawn?.remove();
    if (offer === null || pane === undefined || key === null) continue;
    const bar = document.createElement("div");
    bar.className = "pane-offer";
    bar.dataset.offer = key;
    const says = document.createElement("p");
    says.textContent = offer.says;
    bar.append(says);
    if (offer.resumes) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "primary";
      button.textContent = "Resume";
      button.addEventListener("click", () => send({ type: "resume", requestId: request(), id: pane }));
      bar.append(button);
    }
    screen.element.append(bar);
  }
}

/** Has every screen on the stage fitted where the stage's size changes. */
export function initStage(): void {
  new ResizeObserver(() => {
    // Every screen on the stage is fitted, and each fit that changes a size tells its pane's process.
    for (const screen of pool) if (screen.turns.pane !== undefined) screen.fit.fit();
  }).observe(stage);
}
