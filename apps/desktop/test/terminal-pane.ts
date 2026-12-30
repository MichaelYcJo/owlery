// What the built-app files of a terminal pane share: the app their cases
// start, once for each file, and the acts and the reads those cases take
// in it. A file calls `startApp` in the body of its group and imports what
// its cases read. No case opens the system's browser, Finder or an editor:
// the app is started with `OWLERY_OPENER` naming a program that notes the
// address or the path it was handed. No case reads or writes the system's
// clipboard: the app starts in the background, where it keeps a clipboard
// of its own.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { STATE_MS, until, within } from "./waits";
import { KEYS, type Point, type PointOf } from "./built-app-presses";
import { beginNotes, notesClause, withNotes } from "./pointer-notes";
import { openReceiverPane, Received } from "./korean-pane";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** The panes' process: `SHELL` for the app the cases start. */
const SHELL = join(__dirname, "fixtures", "basics-shell.sh");

/** The Command key's place in a key event of the debugging port, and the Control key's where the keyboard has no Command key. */
export const COMMAND = process.platform === "darwin" ? 4 : 2;
/** The Option key's place there, and the Shift key's. */
export const OPTION = 1;
export const SHIFT = 8;

/** A paste as a pane's process receives it where it asked for pastes in brackets, which a shell pane of these cases does (./fixtures/basics-shell.sh). */
export const pasted = (text: string): string => `\u001b[200~${text}\u001b[201~`;

/** The two links a shell pane prints (./fixtures/basics-shell.sh): the address on its first row, and the address the name on its second row carries. */
export const PRINTED = "https://example.com/owlery-basics";
export const NAMED = "https://example.com/owlery-named";

export const TABS = `[...document.querySelectorAll("#tabs .tab .label")].map((label) => label.textContent)`;
export const TAB_IN_FRONT = `document.querySelector("#tabs .tab.active .label")?.textContent`;
export const PANE_HAS_KEYBOARD = `document.activeElement === document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea")`;
/** The stage, which holds each pane's terminal and the find bar: the element that holds the keyboard for a key a pane's terminal or the find bar reads. A terminal's own field for the keyboard has no box, so the press waits on the stage that holds it. */
export const STAGE = "#stage";
/** The pane in front, which holds its terminal, where the stage shows one pane. */
export const PANE_IN_FRONT = "#stage .pane:not([hidden])";
/** The menu of a pane's screen, which holds the keyboard while it is open. */
export const PANE_MENU = "#pane-menu";
export const DIALOG_OPEN = `document.getElementById("close-pane-dialog")?.open === true`;
export const CARD_SHOWN = `document.getElementById("link-card")?.hidden === false`;
/** The first tile of the stage that is not hidden: the pane in front, where the stage shows one pane. */
const FIRST_TILE = `document.querySelector("#stage .pane:not([hidden])")`;
/** Whether the terminal of a tile, which an expression of the page gives, has the pointer over a link. */
const overLink = (tile: string): string => `(${tile}).querySelector(".xterm-cursor-pointer") !== null`;
export const OVER_LINK = overLink(FIRST_TILE);

export const SETTINGS_OPEN = `document.getElementById("app-settings-dialog")?.open === true`;
/** A row of the screen no case prints on, where the pointer is over no link. */
export const EMPTY_ROW = 15;
export const SCREEN_IN_FRONT = `["summary-screen", "inbox-screen", "history-screen", "work-item-view"].find((id) => document.getElementById(id)?.hidden === false)`;

export let app: BuiltApp;
export let repository: ReturnType<typeof temporaryRepository>;
export let receivedFile: string;
/** The bytes the first pane's process was handed. */
export let received: Received;
/** The file the opener writes each address and each path it was handed to, a line each. */
export let openedFile: string;
/** The file whose lines a shell pane prints under its two links as it starts (./fixtures/basics-shell.sh). */
export let linesFile: string;
/** The panes the cases opened so far. A daemon numbers the panes it starts from 1. */
let panes = 0;
/** The panes `openPane` opened so far. */
export const openedPanes: number[] = [];

/** The file the shell pane with a number writes its process id to. */
const pidFile = (pane: number): string => `${receivedFile}-${pane}.pid`;

/**
 * Starts the app for the cases of the group whose body calls this, once,
 * with the first work item's view in front and its one pane, and stops it
 * after them. After a case that failed, it closes the panes that case
 * opened and puts the window back where the cases start from.
 */
export function startApp(): void {
  beforeAll(async () => {
    repository = temporaryRepository("terminal-basics");
    receivedFile = join(repository.base, "received");
    // The program that stands for the system's opener: it adds each argument it was started with to a file, on a line of its own.
    openedFile = join(repository.base, "opened");
    const opener = join(repository.base, "opener.sh");
    standIn(opener, `printf '%s\\n' "$@" >> '${openedFile}'`);
    linesFile = join(repository.base, "lines");
    app = await BuiltApp.start({ SHELL, OWLERY_WORKTREES: repository.root, OWLERY_RECEIVER_FILE: receivedFile, OWLERY_STAND_IN_NODE: process.execPath, OWLERY_OPENER: opener, OWLERY_BASICS_LINES: linesFile }, { inspectMain: true });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await openReceiverPane(app, repository.repo, `${receivedFile}-1`);
    panes = 1;
    received = new Received(`${receivedFile}-1`);
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    repository?.remove();
  }, STOP_MS);

  // A case that fails stops at its failing line, and leaves the panes it opened, the screen in front and "Side by side" as they were there. The cases after it start from the first work item's view in front, with one tab, the first pane's, and "Side by side" off. A case that passes leaves what the case after it reads: it closes its panes itself, or hands its pane on, as the case "makes a path a pane printed a link…" hands its pane to the case after it. So this acts after a case that failed alone. A failed case that left another work item's view or another screen in front would otherwise fail every case after it, each at its own bound, so this puts the first work item's view back in front before it waits for one tab. Its press of the view's line, its wait for the view and its wait for one tab take up to `STATE_MS`, the bound of `BuiltApp`'s presses and waits, each, past Vitest's 10-second bound for a hook, so it is bounded at the sum and a little more.
  afterEach(async ({ task }) => {
    if (task.result?.state !== "fail") return;
    const left = await closeFromElsewhere(...openedPanes);
    if (!(await app.evaluate<boolean>(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Korean input"`))) await viewOf("Korean input");
    if (left.length > 0) await app.until(`${TABS}.length === 1`, "one tab, once the panes the failed case left are closed");
    await app.evaluate(`void (document.getElementById("side-by-side").getAttribute("aria-pressed") === "true" && document.getElementById("side-by-side").click())`);
  }, 3 * STATE_MS + 15_000);
  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(...atRestAfterFailure(() => app));
}

/** The process id of a shell pane's process, once the pane has started it. */
export async function pidOf(pane: number): Promise<number> {
  await until(() => (existsSync(pidFile(pane)) ? true : undefined), `pane ${pane}'s process`, { poll: 100, fails: () => `pane ${pane} did not start its process` });
  return Number(readFileSync(pidFile(pane), "utf8"));
}

/** Presses the view's button that opens a pane of a kind, and waits for its tab. It answers with the pane's number. */
export async function openPane(label: "Shell" | "Claude Code"): Promise<number> {
  const before = await app.evaluate<string[]>(TABS);
  const button = (await app.evaluate<string[]>(`[...document.querySelectorAll("#pane-buttons button")].map((button) => button.textContent)`)).indexOf(`+ ${label}`);
  await app.click(`#pane-buttons button:nth-child(${button + 1})`);
  await app.until(`${TABS}.length === ${before.length + 1}`, `a tab more than ${before.join(", ") || "none"}`);
  panes += 1;
  openedPanes.push(panes);
  return panes;
}

/** A press and a release of a letter's key with the Command key, and the Shift key as well where `shift`, sent to the page as a person's key arrives there. The key is the window's, wherever the page holds the keyboard. */
export async function command(letter: "W" | "N" | "F" | "G", shift = false): Promise<void> {
  await app.key("body", { modifiers: COMMAND | (shift ? SHIFT : 0), windowsVirtualKeyCode: letter.charCodeAt(0), code: `Key${letter}`, key: shift ? letter : letter.toLowerCase() });
}

/** Has a client of the daemon other than the window close the panes among `asked` that the daemon holds, as a second window of the app would, and answers with the panes it closed. */
export async function closeFromElsewhere(...asked: number[]): Promise<number[]> {
  const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  const ready = await new Promise<{ sessions: { id: number }[] }>((resolve, reject) => {
    socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")), { once: true });
    // The daemon answers a hello it takes with `ready`, which lists the panes it holds, and a close sent before that is no client's.
    socket.addEventListener("message", (event) => resolve(JSON.parse(String(event.data)) as { sessions: { id: number }[] }), { once: true });
    socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })), { once: true });
  });
  const held = asked.filter((pane) => ready.sessions.some((session) => session.id === pane));
  for (const pane of held) socket.send(JSON.stringify({ type: "close", id: pane }));
  socket.close();
  return held;
}

/** Sends the daemon of `of`, the app `startApp` started where none is named, a request as a client other than the window, as a second window of the app would, and answers with the first message of the type `answer` or `error` that follows it. */
export async function asSecondClient(message: Record<string, unknown>, answer: string, of: BuiltApp = app): Promise<Record<string, unknown>> {
  const { port, token } = JSON.parse(readFileSync(join(of.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  try {
    return await new Promise<Record<string, unknown>>((resolve, reject) => {
      socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")), { once: true });
      socket.addEventListener("message", (event) => {
        const got = JSON.parse(String(event.data)) as Record<string, unknown>;
        // The daemon answers a hello it takes with `ready`, and the request is sent after it.
        if (got.type === "ready") socket.send(JSON.stringify(message));
        else if (got.type === answer || got.type === "error") resolve(got);
      });
      socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })), { once: true });
    });
  } finally {
    socket.close();
  }
}

/** The middle of a cell of the screen of a tile, the first tile not hidden where none is named, by its column and its row, each from 0. The strip says how many of each the screen of the pane in front holds, and two tiles side by side are of one size. */
export function cell(column: number, row: number, tile = FIRST_TILE): Promise<{ x: number; y: number }> {
  return app.evaluate(`(() => {
    const box = (${tile}).querySelector(".xterm-screen").getBoundingClientRect();
    const [columns, rows] = document.getElementById("strip-size").textContent.split("×").map(Number);
    return { x: box.x + (box.width / columns) * ${column + 0.5}, y: box.y + (box.height / rows) * ${row + 0.5} };
  })()`);
}

/** The screen of the first tile not hidden, as `BuiltApp#click` finds it. */
export const TERMINAL_SCREEN = `#stage .pane:not([hidden]) .xterm-screen`;

/** The middle of a cell of the screen of the first tile not hidden, by its column and its row, each from 0, as a point of that screen for `BuiltApp#click`'s `at`: a place of a terminal's screen is no element's middle. */
export function cellOfScreen(column: number, row: number): Promise<PointOf> {
  return app.evaluate(`(() => {
    const box = document.querySelector(${JSON.stringify(TERMINAL_SCREEN)}).getBoundingClientRect();
    const [columns, rows] = document.getElementById("strip-size").textContent.split("×").map(Number);
    return { x: (box.width / columns) * ${column + 0.5}, y: (box.height / rows) * ${row + 0.5} };
  })()`);
}

/** Brings the pointer to a cell of a tile, the first tile not hidden where none is named, as a person's pointer arrives there. */
export async function pointAt(column: number, row: number, modifiers = 0, tile = FIRST_TILE): Promise<{ x: number; y: number }> {
  const at = await cell(column, row, tile);
  // A hover at a place of a terminal's screen, as it stands.
  await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...at, modifiers });
  return at;
}

/**
 * Takes the pointer to a row of a tile, the first tile not hidden where
 * none is named, that holds no link, and waits until the terminal has it
 * over none and the card of the link it was on is gone, `ms` at most.
 * The card can stand over that row too, and the app keeps a card for as long
 * as the pointer is on it. So where the pointer came onto the card, it goes
 * on past it, once (`pastTheCard`). The card is read after the move: once the
 * pointer is off the link, no card shows that did not show before. A
 * card that stays after that is one the app should have dropped, and the wait
 * fails.
 * The page's notes of what reaches it (./pointer-notes.ts) begin anew as the
 * pointer sets out, and again once it is off, so a later miss names what came
 * since. With `notesGoOn` they go on instead: a click's miss is read after the
 * pointer left the link again, and what came before the click tells why.
 */
export async function pointAway(tile = FIRST_TILE, { ms = STATE_MS, notesGoOn = false } = {}): Promise<void> {
  if (!notesGoOn) await beginNotes(app, true);
  const at = await pointAt(9, EMPTY_ROW, 0, tile);
  if (await app.evaluate<boolean>(`document.getElementById("link-card").contains(document.elementFromPoint(${at.x}, ${at.y}))`)) {
    const past = await pastTheCard(tile);
    await pointAt(past.column, past.row, 0, tile);
  }
  await withNotes(app, () => app.until(`!(${overLink(tile)}) && !(${CARD_SHOWN})`, "no link under the pointer, and no card", ms));
  if (!notesGoOn) await beginNotes(app, false);
}

/** A cell of a tile that is on no link and that the card, by its box as it stands, does not cover: the last such cell of the row no case prints on, or of the tile's last row, where the cursor stands under what a case printed. It fails where the card covers both rows whole. */
async function pastTheCard(tile: string): Promise<{ column: number; row: number }> {
  const past = await app.evaluate<{ column: number; row: number } | null>(`(() => {
    const box = (${tile}).querySelector(".xterm-screen").getBoundingClientRect();
    const card = document.getElementById("link-card").getBoundingClientRect();
    const [columns, rows] = document.getElementById("strip-size").textContent.split("×").map(Number);
    for (const row of [${EMPTY_ROW}, rows - 1])
      for (let column = columns - 1; column >= 0; column -= 1) {
        const x = box.x + (box.width / columns) * (column + 0.5);
        const y = box.y + (box.height / rows) * (row + 0.5);
        if (x < card.left || x > card.right || y < card.top || y > card.bottom) return { column, row };
      }
    return null;
  })()`);
  if (past === null) throw new Error("the link's card covers every cell of the rows with no link, so the pointer has nowhere to go off it");
  return past;
}

/**
 * Brings the pointer onto a cell of a tile, the first tile not hidden where
 * none is named, from a row with no link, until `expression` holds there,
 * and answers where the pointer is.
 * The terminal looks for the links of a row as the pointer comes onto it,
 * and not again while the pointer stays on it, so a row drawn after the
 * pointer came holds no link under it. The output of a pane that has just
 * started, and the replay of a pane whose view has just come in front,
 * can arrive after the case's pointer (#117). So the pointer comes again
 * each two seconds, from the row with no link, until `what` shows, the
 * harness's bound for a state at most. Its failure ends with what reached the
 * page since the last of these comings set out (./pointer-notes.ts). `ms` is
 * another bound, for a case whose fact is that failure.
 */
export async function comeOnto(column: number, row: number, expression: string, what: string, modifiers = 0, tile = FIRST_TILE, ms = STATE_MS): Promise<{ x: number; y: number }> {
  const approach = async (): Promise<{ x: number; y: number } | undefined> => {
    await pointAway(tile);
    const at = await pointAt(column, row, modifiers, tile);
    // A bound shorter than `STATE_MS` whose running out is a result: the pointer comes again after two seconds.
    return (await within(async () => ((await app.evaluate<boolean>(expression)) ? true : undefined), { ms: 2_000, poll: 50 })) ? at : undefined;
  };
  return until(approach, what, { ms, poll: 0, fails: async () => `the window never showed ${what}${await notesClause(app)}` });
}

/**
 * Waits until the link on the first row of a tile, the first tile not
 * hidden where none is named, is drawn again, and takes the pointer off
 * it. A pane that came back onto the stage is sent nothing until its
 * terminal has drawn its replay (src/renderer/view/stage.ts, `screenTurns`), and
 * a shell pane asks for pastes in brackets in the `printf` that prints that
 * link, the mode first (./fixtures/basics-shell.sh). So a key or a drop
 * after this reaches the pane, a paste in brackets. It presses nothing,
 * and gives no pane the keyboard.
 */
export async function untilReplayDrawn(tile = FIRST_TILE): Promise<void> {
  await comeOnto(9, 0, overLink(tile), "the link on the pane's first row, drawn again from its replay", 0, tile);
  await pointAway(tile);
}

/**
 * Whether the terminal finds a link under the pointer at a cell of the
 * pane in front.
 * Where `onLink` names a column of the same row that a path's link
 * covers, the pointer comes onto that column until the link shows, as
 * `comeOnto` brings it, and then moves along the row to the cell, and the
 * answer is read at once. The terminal answers a move within a row from
 * the replies its link providers gave for the row, and asks none of them
 * again (xterm's `Linkifier`). The paths' provider is the last of them,
 * registered after the terminal's own and the link add-on's
 * (src/renderer/links.ts, `findsPaths`), and a provider's link
 * shows only once every provider before it has replied. So once the
 * path's link shows, every reply of the row is there.
 * Without `onLink` the pointer comes from a row with no link, and a link
 * that asks the main process is there within the second this waits.
 */
export async function linkAt(column: number, row: number, onLink?: number): Promise<boolean> {
  if (onLink !== undefined) {
    await comeOnto(onLink, row, OVER_LINK, `the path's link at column ${onLink + 1} of row ${row + 1}`);
    await pointAt(column, row);
    return app.evaluate<boolean>(OVER_LINK);
  }
  await pointAway();
  await pointAt(column, row);
  // A bound shorter than `STATE_MS` whose running out is a result: on a row that holds no link, the terminal holds no reply that says so before the main process has answered for the row's paths, and it answers within this second.
  return (await within(async () => ((await app.evaluate<boolean>(OVER_LINK)) ? true : undefined), { ms: 1_000, poll: 50 })) === true;
}

/** The text the app's clipboard holds, as the window reads it. The app started in the background, so the clipboard is its own. */
export const clipboard = (): Promise<string> => app.evaluate<string>("window.owlery.clipboardText()");

/** Puts the view of the work item with a title in front, by its line in the sidebar. */
export async function viewOf(title: string): Promise<void> {
  const id = await app.evaluate<string>(`[...document.querySelectorAll("#repositories [data-work-item]")].find((line) => line.textContent.includes(${JSON.stringify(title)})).dataset.workItem`);
  await app.click(`#repositories [data-work-item="${id}"]`);
  await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(title)} && ${PANE_HAS_KEYBOARD}`, `the view of "${title}" with the keyboard in its pane`);
}

/** The key a case types after an act that should hand a pane's process nothing: no path, paste or key of these cases sends it. */
const AFTER = "=";

/**
 * The bytes the first pane's process was handed before a key the case
 * types now, in hex. The key goes to whatever has the keyboard, which is
 * to be that pane's terminal. A drop, a drag, a paste the terminal makes
 * and a key in the page each reach the pane's process as the terminal's
 * data, which the page sends the daemon on its one socket in the order it
 * sent it (src/renderer/stage.ts, `term.onData`). The socket keeps
 * the order of the sends, not of the acts: an act's bytes come before the
 * key only where the page's handler of the act sends them within that
 * handler, with no timer and no awaited call before the send, as
 * `takesDrops`, `takesPastes` and the terminal's key handling with
 * `attachCustomKeyEventHandler` do. A byte a handler sent later than the
 * key would arrive after it, and this read does not see it. So each case
 * that calls this names in its comment the handler it rests on. An act
 * whose handler awaits before it sends is not read with this: an image's
 * paste through the main process keeps `handedMeanwhile`'s wait, and the
 * menu's "Paste" of an empty clipboard is read with `Received#next`'s moment.
 * Nothing is waited for once the key's byte is there.
 */
export async function handedBeforeKey(): Promise<string> {
  expect(await app.evaluate<boolean>(`document.activeElement?.classList.contains("xterm-helper-textarea") === true`), `the keyboard in a pane's terminal, for the key ${AFTER} after the act`).toBe(true);
  await app.type(STAGE, AFTER);
  const bytes = await received.through(AFTER);
  expect(bytes.subarray(-1).toString("utf8"), `the key ${AFTER} reached the pane's process`).toBe(AFTER);
  return bytes.subarray(0, -1).toString("hex");
}

/** A press and a release of Enter in the pane in front or in its find bar, with the modifier keys held. */
export async function enter(modifiers: number): Promise<void> {
  await app.key(STAGE, { ...KEYS.Enter, modifiers });
}

export const MENU_OPEN = `document.getElementById("pane-menu") !== null`;

/** A press and a release of the right button at the point `at` names of the element `selector` finds, its middle where it names none, as a person's arrives: the pointer comes there first. It answers where the press was. */
export function rightPress(selector: string, at?: PointOf): Promise<Point> {
  return app.click(selector, { button: "right", pointerFirst: true, ...(at === undefined ? {} : { at }) });
}

/** Opens the menu of the pane in front by a press of the right button on a cell of its screen, and answers where the press was. */
export async function openMenu(column = 9, row = EMPTY_ROW): Promise<Point> {
  const at = await rightPress(TERMINAL_SCREEN, await cellOfScreen(column, row));
  await app.until(MENU_OPEN, "the pane's menu");
  return at;
}

/** Marks the item of the open menu with these words, once the menu holds it, and answers the selector that finds it. */
export async function menuItem(text: string): Promise<string> {
  const mark = `(() => { const items = [...document.querySelectorAll("#pane-menu [role=menuitem]")]; for (const item of items) item.toggleAttribute("data-pressed-here", item.firstChild.textContent === ${JSON.stringify(text)}); return items.some((item) => item.hasAttribute("data-pressed-here")); })()`;
  await app.until(mark, `the menu's item "${text}"`);
  return "#pane-menu [role=menuitem][data-pressed-here]";
}

/** Opens the menu of the pane in front and presses its item with these words, as a person's press arrives: the pointer comes there first. Afterwards the menu is gone. */
export async function pressMenuItem(text: string): Promise<void> {
  await openMenu();
  await app.click(await menuItem(text), { pointerFirst: true });
  await app.until(`!(${MENU_OPEN})`, `the menu closed at "${text}"`);
}

/** A press and a release of a key that types nothing, once the element `holder` finds holds the keyboard. */
export async function press(holder: string, key: "Escape" | "ArrowDown" | "ArrowUp" | "Backspace", virtualKey: number): Promise<void> {
  await app.key(holder, { windowsVirtualKeyCode: virtualKey, code: key, key });
}

/** The numbered lines a pane is to print under its links, `line-0001` and on. */
export const numbered = (count: number): string[] => Array.from({ length: count }, (_, index) => `line-${String(index + 1).padStart(4, "0")}`);

export const FIND_OPEN = `document.getElementById("find-bar")?.hidden === false`;
export const FIELD_HAS_KEYBOARD = `document.activeElement === document.getElementById("find-field")`;
export const FIND_COUNT = `document.getElementById("find-count").textContent`;
/** A column of the screen that no line of these cases reaches. */
const PAST_THE_LINES = 60;

/**
 * What the terminal of the pane in front holds selected, read by its
 * menu's "Copy", or null where "Copy" cannot be pressed, since nothing is
 * selected. The menu opens at a press of the right button on a cell no line
 * reaches: on a Mac such a press selects the word under it, and an empty
 * cell holds none, so the press keeps a selection and makes none. The
 * terminal has the keyboard afterwards.
 */
export async function selected(): Promise<string | null> {
  await openMenu(PAST_THE_LINES, EMPTY_ROW);
  const copies = await app.evaluate<boolean>(`[...document.querySelectorAll("#pane-menu [role=menuitem]")].some((item) => item.firstChild.textContent === "Copy" && !item.disabled)`);
  if (!copies) {
    await press(PANE_MENU, "Escape", 27);
    await app.until(`!(${MENU_OPEN})`, "the menu closed");
    return null;
  }
  await app.click(await menuItem("Copy"), { pointerFirst: true });
  await app.until(`!(${MENU_OPEN})`, `the menu closed at "Copy"`);
  return clipboard();
}

/**
 * Holds the next close event of a dialog back from every listener of the
 * page, and delivers it to the dialog anew once the window has sent the
 * daemon a request of type `type`, right after the task that sent it and
 * before the daemon's answer can arrive. The page delivers a dialog's close
 * event at the next frame after the close, and where frames lag, as on the
 * hosted runner, it came after the dialog opened again and sent its
 * requests (issue #672). It first waits for a frame of the page, which
 * delivers the close event of a close made before the call, so the event it
 * holds is that of the next close. `delivered` answers whether the held
 * event was delivered, and whether the dialog was open again when it was,
 * as `"open"` or `"closed"`, or `"held"` and `"waiting"` before.
 */
export async function holdCloseUntilSent(dialog: string, type: string): Promise<{ delivered: () => Promise<string> }> {
  await app.evaluate(`new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))`);
  await app.evaluate(`void (() => {
    const dialog = document.getElementById(${JSON.stringify(dialog)});
    window.__heldClose = "waiting";
    const hold = (event) => {
      if (event.target !== dialog) return;
      event.stopImmediatePropagation();
      window.removeEventListener("close", hold, true);
      window.__heldClose = "held";
      const send = WebSocket.prototype.send;
      WebSocket.prototype.send = function (data) {
        const sent = send.call(this, data);
        if (JSON.parse(String(data)).type === ${JSON.stringify(type)}) {
          WebSocket.prototype.send = send;
          queueMicrotask(() => {
            window.__heldClose = dialog.open ? "open" : "closed";
            dialog.dispatchEvent(new Event("close"));
          });
        }
        return sent;
      };
    };
    window.addEventListener("close", hold, true);
  })()`);
  return { delivered: () => app.evaluate<string>("window.__heldClose") };
}
