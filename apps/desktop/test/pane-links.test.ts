// layer: app
// What the links a pane printed do for a person, read in the built app: a
// link opens at a click with the Command key, a path a pane printed is a
// link where something stands at it, a worktree's link puts its work
// item's view in front, a file's link opens in the editor the person chose
// at the line the pane printed, and a link under the pointer shows a card
// of what a click does. It also holds how the harness takes the pointer off a
// link's card (./terminal-pane.ts, `pointAway`) and what a missed link, card or
// opened address says reached the page (./pointer-notes.ts).
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in. The file counts its panes
// itself, and loads the page again before its first case, for the reasons
// its own `beforeAll` gives.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { installedApps } from "../src/main/openers";
import { CARD_LEAVE_MS, CARD_SHOW_MS } from "../src/renderer/view/pane";
import { formPlanOf } from "./built-app";
import { KEYS } from "./built-app-presses";
import { moveOffLink, withNotes } from "./pointer-notes";
import { pause, until, within } from "./waits";
import {
  app,
  CARD_SHOWN,
  cell,
  cellOfScreen,
  clipboard,
  closeFromElsewhere,
  comeOnto,
  COMMAND,
  EMPTY_ROW,
  linesFile,
  linkAt,
  NAMED,
  openedFile,
  openedPanes,
  OPTION,
  OVER_LINK,
  PANE_HAS_KEYBOARD,
  pidOf,
  pointAt,
  pointAway,
  PRINTED,
  received,
  repository,
  SCREEN_IN_FRONT,
  SETTINGS_OPEN,
  SHIFT,
  startApp,
  TABS,
  TERMINAL_SCREEN,
  viewOf,
} from "./terminal-pane";

/** The keys a card's row names for a click with the key that opens a link, and for one with the Shift key as well. */
const KEY_CLICK = process.platform === "darwin" ? "\u2318 Click" : "Ctrl Click";
const SHIFT_KEY_CLICK = process.platform === "darwin" ? "\u21e7 \u2318 Click" : "Shift Ctrl Click";
/** The editors of the main process's list this Mac holds, which the Settings dialog offers. */
const EDITORS = installedApps(existsSync, homedir()).flatMap(({ name, kind }) => (kind === "editor" ? [name] : []));
/** The rows of a file's card before an editor is chosen: the first asks for one on a Mac that holds an editor of the list, and a file's card is a path's on one that holds none. */
const FILE_ROWS =
  EDITORS.length > 0
    ? [
        ["Open in an editor…", KEY_CLICK],
        ["Show in Finder", SHIFT_KEY_CLICK],
        ["Copy path", ""],
      ]
    : [
        ["Show in Finder", KEY_CLICK],
        ["Copy path", ""],
      ];

/**
 * The page's expression that settles 600 ms of the page's own clock after it
 * starts, a frame on. Its timer is armed after the card's timers that the
 * pointer's last move armed, `CARD_LEAVE_MS` and `CARD_SHOW_MS` among them,
 * so it settles after each of them ran, however slowly the page runs; a wait
 * of the suite's own clock could end before them on a page that runs slow
 * (issue #970).
 */
const PAST_THE_CARD_TIMERS = `new Promise((done) => setTimeout(() => requestAnimationFrame(() => done(true)), 600))`;

describe("a terminal pane's basics in the built app", () => {
  startApp();

  /** The panes the cases opened so far. A daemon numbers the panes it starts from 1. */
  let panes = 0;

  // This file counts its panes itself, since its case "puts another work item's view in front…" adds to the count the pane its form opened, and a count that another module holds cannot be added to in this one. The app's start opened the first pane (./terminal-pane.ts, `startApp`).
  // The page then loads again: the "New work item" form keeps the folder of its last opening until the page loads again (src/renderer/form.ts, `openWorkItemForm`), the app's start filled it, and that case reads the form with no folder. The cases start from the first work item's view in front, which the set-up puts there once the page has loaded. The wait for the page and the wait for the view take up to the 15 seconds of `BuiltApp.reload` and of `BuiltApp.until` each, past Vitest's 10-second bound for a hook, so it is bounded at the sum and a little more.
  beforeAll(async () => {
    panes = 1;
    await app.reload(`${SCREEN_IN_FRONT} !== undefined`, "the page loaded again, with a screen in front");
    await viewOf("Korean input");
  }, 45_000);

  /** Presses the view's button that opens a pane of a kind, and waits for its tab. It answers with the pane's number. */
  async function openPane(label: "Shell" | "Claude Code"): Promise<number> {
    const before = await app.evaluate<string[]>(TABS);
    const button = (await app.evaluate<string[]>(`[...document.querySelectorAll("#pane-buttons button")].map((button) => button.textContent)`)).indexOf(`+ ${label}`);
    await app.click(`#pane-buttons button:nth-child(${button + 1})`);
    await app.until(`${TABS}.length === ${before.length + 1}`, `a tab more than ${before.join(", ") || "none"}`);
    panes += 1;
    openedPanes.push(panes);
    return panes;
  }

  // The cases below read the first pane, which is the one tab, in front, with the keyboard.

  /** A click on the link of a row of the pane in front, with the modifier keys held, as a person's click arrives: the pointer comes over the link first. Afterwards the pointer is over no link. */
  async function clickLink(row: number, modifiers: number, column = 9): Promise<void> {
    await comeOnto(column, row, OVER_LINK, `a link under the pointer on row ${row + 1}`, modifiers);
    // A link is a place of the terminal's screen, a point of it and not its middle, so the click takes that point once the pointer is over the link.
    await app.click(TERMINAL_SCREEN, { at: await cellOfScreen(column, row), modifiers });
    await pointAway(undefined, { notesGoOn: true });
  }

  /** Rests the pointer on a cell of the pane in front until the link's card shows, and answers where the pointer is. The pointer comes from a row with no link, so the link is one the pointer newly came over. */
  function restOn(column: number, row: number): Promise<{ x: number; y: number }> {
    return comeOnto(column, row, CARD_SHOWN, `the card of the link on row ${row + 1}`);
  }

  /** Notes, by the page's clock, in `window.__card`: when the pointer next moves, read before the terminal reads the move, and when the card next shows or leaves. */
  function timeTheCard(): Promise<unknown> {
    return app.evaluate(`void (() => {
      const times = (window.__card = {});
      const moved = () => {
        times.moved = performance.now();
        document.removeEventListener("mousemove", moved, true);
      };
      document.addEventListener("mousemove", moved, true);
      const card = document.getElementById("link-card");
      const was = card.hidden;
      const changed = new MutationObserver(() => {
        if (card.hidden === was) return;
        times.changed = performance.now();
        changed.disconnect();
      });
      changed.observe(card, { attributes: true, attributeFilter: ["hidden"] });
    })()`);
  }

  /** How long, by the page's clock, the card took to show or to leave after the move `timeTheCard` noted. */
  const cardChangedAfter = (): Promise<number> => app.evaluate<number>("window.__card.changed - window.__card.moved");

  /**
   * Has the pointer move to each cell in turn, in one task of the page, as
   * the moves of a person's pointer arrive there, and answers where it is at
   * the last. No timer of the page runs between the moves, however long the
   * page takes to answer the debugging port: each move through that port
   * waits on an answer, and moves sent at once reach the page as one. The
   * debugging port's own pointer stays where it was, so the case brings it
   * to the last cell afterwards.
   */
  function movesInOneTask(cells: readonly (readonly [number, number])[]): Promise<{ x: number; y: number }> {
    return app.evaluate(`(() => {
      const box = document.querySelector("#stage .pane:not([hidden]) .xterm-screen").getBoundingClientRect();
      const [columns, rows] = document.getElementById("strip-size").textContent.split("×").map(Number);
      let at;
      for (const [column, row] of ${JSON.stringify(cells)}) {
        at = { x: box.x + (box.width / columns) * (column + 0.5), y: box.y + (box.height / rows) * (row + 0.5) };
        document.elementFromPoint(at.x, at.y).dispatchEvent(new MouseEvent("mousemove", { bubbles: true, cancelable: true, composed: true, view: window, clientX: at.x, clientY: at.y }));
      }
      return at;
    })()`);
  }

  /** What the card says: its first line, and each row's words with the keys at its end. */
  function card(): Promise<{ title: string; rows: string[][] }> {
    return app.evaluate(`(() => {
      const card = document.getElementById("link-card");
      return { title: card.querySelector(".target").textContent, rows: [...card.querySelectorAll("button")].map((row) => [...row.children].map((part) => part.textContent)) };
    })()`);
  }

  /** The middle of a row of the card, the first being 0. */
  function cardRow(row: number): Promise<{ x: number; y: number }> {
    return app.evaluate(`(() => { const box = document.querySelectorAll("#link-card button")[${row}].getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
  }

  /** A press of a row of the card, as a person's arrives: the pointer comes onto the row first. */
  async function pressCardRow(row: number): Promise<void> {
    await app.evaluate(`[...document.querySelectorAll("#link-card button")].forEach((button, at) => button.toggleAttribute("data-pressed-here", at === ${row}))`);
    await app.click("#link-card button[data-pressed-here]", { pointerFirst: true });
  }

  /** Each address and each path the opener was handed so far, a line each. */
  const openedLines = (): string[] => (existsSync(openedFile) ? readFileSync(openedFile, "utf8").split("\n").filter(Boolean) : []);

  /** The addresses the opener was handed so far, once `count` of them are there, the harness's bound for a state at most. A case reads the list so where a later read of the same case asserts the whole list after the moment `openedNoMore` waits, so an address too many from this step fails there. */
  async function opened(count: number): Promise<string[]> {
    await within(() => (openedLines().length >= count ? true : undefined));
    return openedLines();
  }

  /** The addresses the opener was handed so far, once `count` of them are there and a moment longer, in which one more would have arrived. A case reads the list so at its last read of the list, and at a read whose fact is that a press opened nothing, which gives the count there was. */
  async function openedNoMore(count: number): Promise<string[]> {
    await opened(count);
    // A wait that measures time on purpose: its fact is that no address more arrives within it.
    await pause(500, "the span in which one more address would arrive");
    return openedLines();
  }

  // These assertions, and those the cases make in `withNotes`, end their failure with what reached the page since the harness took the pointer off every link (./pointer-notes.ts).

  /** Asserts whether the card shows. */
  const expectCard = (shown: boolean, says?: string): Promise<void> => withNotes(app, async () => expect(await app.evaluate<boolean>(CARD_SHOWN), says).toBe(shown));

  /** Asserts whether the terminal finds a link at a cell (./terminal-pane.ts, `linkAt`). */
  async function expectLink(found: boolean, ...at: Parameters<typeof linkAt>): Promise<void> {
    const is = await linkAt(...at);
    await withNotes(app, async () => expect(is).toBe(found));
  }

  it("says of a miss that the page holds no notes where it loaded after the harness took the pointer off a link (scenario N4)", async () => {
    // The set-up loaded the page again, and no case has moved the pointer since.
    await expect(withNotes(app, () => Promise.reject(new Error("a miss")))).rejects.toThrow(/^a miss; the page holds no notes of what reached it, since the harness took the pointer off no link after that page loaded$/);
  });

  it("opens a link a pane printed in the system's opener, at a click with the Command key held", async () => {
    const own = await app.evaluate<string>("location.href");
    await withNotes(app, async () => expect(await opened(0)).toEqual([]));
    await clickLink(0, COMMAND);
    await withNotes(app, async () => expect(await openedNoMore(1)).toEqual([PRINTED]));
    expect(await app.pages()).toEqual([own]);
  });

  it("opens nothing at a click on a link without the Command key", async () => {
    await clickLink(0, 0);
    await clickLink(0, SHIFT);
    await withNotes(app, async () => expect(await openedNoMore(1)).toEqual([PRINTED]));
  });

  it("opens a link that a name carries under the same rule, and asks nothing", async () => {
    // The terminal's own way with such a link is the browser's question. Should it ask, the answer is no and the case says so.
    await app.evaluate(`void (window.confirm = () => { window.__asked = true; return false; })`);
    await clickLink(1, 0);
    await withNotes(app, async () => expect(await openedNoMore(1)).toEqual([PRINTED]));
    await clickLink(1, COMMAND);
    await withNotes(app, async () => expect(await openedNoMore(2)).toEqual([PRINTED, NAMED]));
    expect(await app.evaluate<boolean>("window.__asked === undefined")).toBe(true);
    expect(await app.pages()).toHaveLength(1);
  });

  it("shows a card under a link the pointer rests on, with what a click does, and copies the address from its row", async () => {
    const before = [PRINTED, NAMED];
    await withNotes(app, async () => expect(await opened(2)).toEqual(before));
    // The clipboard of an app started in the background is its own, and starts empty.
    expect(await clipboard()).toBe("");
    await pointAway();
    await timeTheCard();
    const at = await pointAt(9, 0);
    await withNotes(app, () => app.until(OVER_LINK, "a link under the pointer"));
    await withNotes(app, () => app.until(CARD_SHOWN, "the card of the address"));
    // The card waits until the pointer has rested on the link, as the page's own clock times it, which rounds to a part of a millisecond.
    expect(await cardChangedAfter()).toBeGreaterThanOrEqual(CARD_SHOW_MS - 1);
    // The pause's own length, so a pause shortened where it is named fails here as well as one shortened where its timer starts.
    expect(CARD_SHOW_MS).toBe(300);
    expect(await card()).toEqual({
      title: PRINTED,
      rows: [
        ["Open in browser", KEY_CLICK],
        ["Copy link", ""],
      ],
    });
    // It stands under the row the pointer is on, with its left edge at the pointer.
    const rowHeight = (await cell(9, 1)).y - (await cell(9, 0)).y;
    const box = await app.evaluate<{ left: number; top: number }>(`(() => { const box = document.getElementById("link-card").getBoundingClientRect(); return { left: box.left, top: box.top }; })()`);
    expect(Math.abs(box.left - at.x)).toBeLessThan(1);
    expect(Math.abs(box.top - (at.y + rowHeight / 2))).toBeLessThan(1.5);
    // The pointer may move along the link while it rests there, and the card shows where the pointer then is. The two moves reach the page in one of its tasks, so the pause does not run out between them.
    await pointAway();
    const moved = await movesInOneTask([
      [9, 0],
      [14, 0],
    ]);
    await withNotes(app, () => app.until(CARD_SHOWN, "the card of the address, again"));
    expect(Math.abs((await app.evaluate<number>(`document.getElementById("link-card").getBoundingClientRect().left`)) - moved.x)).toBeLessThan(1);
    await pointAt(14, 0);

    // The card of a link behind a name says the address, not the name.
    await restOn(3, 1);
    expect((await card()).title).toBe(NAMED);
    await pressCardRow(1);
    await expectCard(false);
    expect(await clipboard()).toBe(NAMED);
    // The press took nothing from the terminal, and opened nothing.
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);
    await withNotes(app, async () => expect(await openedNoMore(2)).toEqual(before));

    // The pointer goes from the link onto the card, and the card stays under it.
    await restOn(9, 0);
    const shownAt = await app.evaluate<number>(`document.getElementById("link-card").getBoundingClientRect().left`);
    // A hover, sent as the page stands.
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...(await cardRow(0)) });
    // A wait that measures time on purpose: its fact is that the card stays past `CARD_LEAVE_MS`, which a card the pointer left would not. It runs on the page's own clock, after the page's timers the move armed, so a page that runs slow cannot read it before them.
    await app.evaluate(PAST_THE_CARD_TIMERS);
    await expectCard(true);
    // Back on its link, at another cell, the card is the one that was there and stays where it was.
    await pointAt(14, 0);
    // A wait that measures time on purpose: its fact is that the card stays past `CARD_LEAVE_MS` and `CARD_SHOW_MS`, so neither a leave nor a card shown again would pass unseen. It runs on the page's own clock, as the one above.
    await app.evaluate(PAST_THE_CARD_TIMERS);
    await expectCard(true);
    expect(await app.evaluate<number>(`document.getElementById("link-card").getBoundingClientRect().left`)).toBe(shownAt);
    // It leaves once the pointer is on neither, and not at once: the pointer has a moment to reach the card across what lies between, as the page's own clock times it.
    await timeTheCard();
    await pointAway();
    expect(await cardChangedAfter()).toBeGreaterThanOrEqual(CARD_LEAVE_MS - 1);
    expect(CARD_LEAVE_MS).toBe(200);

    // A modifier key pressed by itself leaves the card as it is: a person who reads "⌘ Click" on a row holds the key and then clicks.
    await restOn(9, 0);
    await received.next(0);
    for (const [key, code, virtualKey, modifiers] of [
      ["Meta", "MetaLeft", 91, 4],
      ["Shift", "ShiftLeft", 16, SHIFT],
      ["Control", "ControlLeft", 17, 2],
      ["Alt", "AltLeft", 18, OPTION],
    ] as const) {
      // The key's press and its release are sent as the page stands, apart: the case reads the card between them.
      await app.rawInput("Input.dispatchKeyEvent", { type: "rawKeyDown", windowsVirtualKeyCode: virtualKey, code, key, modifiers });
      await expectCard(true, `the card after a press of ${key} by itself`);
      await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", windowsVirtualKeyCode: virtualKey, code, key });
    }
    await expectCard(true);
    // Any other key pressed in the pane takes the card away at once, and the pane's process still receives it.
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyDown", windowsVirtualKeyCode: 65, code: "KeyA", key: "a", text: "a" });
    await expectCard(false);
    await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", windowsVirtualKeyCode: 65, code: "KeyA", key: "a" });
    // Its byte is the first the process receives, so no modifier key pressed by itself sent one in its key handler: the terminal's key handling and `attachCustomKeyEventHandler` send a key's byte within the press's own handler, so the bytes go the way `handedBeforeKey` says, in the order the keys were pressed.
    expect((await received.through("a")).toString("hex"), "the bytes up to the key A, after the modifier keys by themselves").toBe(Buffer.from("a").toString("hex"));

    // So does a press of the mouse outside the card, on the link itself too.
    const on = await restOn(9, 0);
    // The press and its release are sent as the page stands, apart: the case reads the card between them.
    await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...on, button: "left", clickCount: 1 });
    await expectCard(false);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...on, button: "left", clickCount: 1 });
    await pointAway();
    await withNotes(app, async () => expect(await openedNoMore(2)).toEqual(before));
  });

  /** Has the card stand at least so tall and so wide while `act` runs, its own width where none is given, with its own size back however that ends. */
  async function withCardOf(height: string, width: string | null, act: () => Promise<void>): Promise<void> {
    const size = { "min-height": height, ...(width === null ? {} : { "min-width": width, "max-width": "none" }) };
    await app.evaluate(`void Object.entries(${JSON.stringify(size)}).forEach(([name, value]) => document.getElementById("link-card").style.setProperty(name, value))`);
    try {
      await act();
    } finally {
      await app.evaluate(`void ["min-height", "min-width", "max-width"].forEach((name) => document.getElementById("link-card").style.removeProperty(name))`);
    }
  }

  /** Rests the pointer on the first row's link until its card shows, and reads that the card covers the cell the harness takes the pointer to first (./terminal-pane.ts, `pointAway`). */
  async function cardOverTheEmptyRow(): Promise<void> {
    await restOn(9, 0);
    const { x, y } = await cell(9, EMPTY_ROW);
    expect(await app.evaluate<boolean>(`document.getElementById("link-card").contains(document.elementFromPoint(${x}, ${y}))`), "the card over the row with no link").toBe(true);
  }

  // Sixteen rows under the first row end one row under the row with no link. A card as tall as the window covers its own link as well.
  it.each([
    { card: "sixteen rows tall", rows: 16, from: null },
    { card: "to the bottom and right edges", rows: null, from: 3 },
    { card: "sixteen rows, the window wide", rows: 16, from: "edge" },
  ] as const)("takes the pointer off a link whose card covers the row with no link, $card, and the card leaves (scenario L1)", async ({ rows, from }) => {
    const height = rows === null ? "100vh" : `${rows * ((await cell(9, 1)).y - (await cell(9, 0)).y)}px`;
    const width = from === null ? null : from === "edge" ? "100vw" : `calc(100vw - ${(await cell(from, 0)).x}px)`;
    await withCardOf(height, width, async () => {
      await cardOverTheEmptyRow();
      await pointAway();
      expect(await app.evaluate<boolean>(`${OVER_LINK} || ${CARD_SHOWN}`)).toBe(false);
    });
  });

  it("fails at a card that stays once the pointer has left it, and does not hide it", async () => {
    await withCardOf("100vh", null, async () => {
      await cardOverTheEmptyRow();
      // The app is kept from reading that the pointer left the card, so it keeps a card it should drop.
      await app.evaluate(`void window.addEventListener("mouseleave", (window.__cardKept = (event) => { if (event.target.id === "link-card") event.stopImmediatePropagation(); }), true)`);
      try {
        // The card came over the resting pointer, and the terminal takes the link away once the browser says that the pointer left it. A page still at the card's drawing hears of that with the harness's first move, before the move itself, and any other page before the notes begin (issue #2093).
        // A bound shorter than `STATE_MS` whose running out is the fact.
        await expect(pointAway(undefined, { ms: 1_000 })).rejects.toThrow(/^the window never showed no link under the pointer, and no card; in the \d+ ms since the harness began to take the pointer off every link, the page saw at \d+ ms (?:the link under the pointer went; at \d+ ms )?a move of the pointer to \d+, \d+, which the harness sent; /);
        await expectCard(true);
      } finally {
        await app.evaluate(`void window.removeEventListener("mouseleave", window.__cardKept, true)`);
      }
      // The pointer comes onto the card and off it again, which the app now reads.
      await pointAway();
    });
  });

  it("says so where the card leaves the pointer no cell to go to", async () => {
    await withCardOf("100vh", "100vw", async () => {
      await cardOverTheEmptyRow();
      await expect(pointAway()).rejects.toThrow("the link's card covers every cell of the rows with no link");
    });
    await pointAway();
  });

  /** Rests the pointer on the first row's link while `act` runs, with its card kept from showing: the page's timer that shows it never runs, so what `act` does comes before the card on a page of any speed. */
  async function restBeforeTheCard(act: () => Promise<void>): Promise<void> {
    await pointAway();
    await app.evaluate(`void (window.__timer = window.setTimeout, window.setTimeout = (run, ms, ...rest) => (ms === ${CARD_SHOW_MS} ? 0 : window.__timer.call(window, run, ms, ...rest)))`);
    try {
      await pointAt(9, 0);
      await app.until(OVER_LINK, "a link under the pointer");
      await act();
    } finally {
      await app.evaluate(`void (window.setTimeout = window.__timer)`);
    }
  }

  /** The message of a wait for the card that runs out. */
  async function missedCard(): Promise<string> {
    // A bound shorter than `STATE_MS` whose running out is the fact.
    const error = await withNotes(app, () => app.until(CARD_SHOWN, "the card of the address", 300)).then(
      () => undefined,
      (failed: unknown) => failed,
    );
    expect(error, "a missed card").toBeInstanceOf(Error);
    return (error as Error).message;
  }

  const SIZE = `document.getElementById("strip-size").textContent`;
  /** An event of the system's pointer sent to the window by the main process, as one of a person's arrives, past the harness. */
  const pointerEvent = (event: Record<string, unknown>): Promise<unknown> => app.evaluateMain(`void electron.BrowserWindow.getAllWindows()[0].webContents.sendInputEvent(${JSON.stringify(event)})`);

  it("names a change of the window's and the pane's size under the resting pointer in the message of a missed card (scenario N1)", async () => {
    await restBeforeTheCard(async () => {
      const before = await app.evaluate<string>(SIZE);
      const [width, height] = await app.evaluate<[number, number]>("[innerWidth, innerHeight]");
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setContentSize(${width - 100}, ${height - 100})`);
      try {
        await app.until(`${SIZE} !== ${JSON.stringify(before)}`, "another size of the pane");
        const says = await missedCard();
        expect(says).toMatch(/^the window never showed the card of the address; in the \d+ ms since the harness took the pointer off every link, the page saw at \d+ ms a move of the pointer to \d+, \d+, which the harness sent; at \d+ ms a link came under the pointer; /);
        expect(says).toContain(` ms the window's size changed from ${width} by ${height} to `);
        expect(says).toContain(` ms the pane's size changed from ${before} to `);
        expect(says).not.toContain("nothing else reached the page");
      } finally {
        await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setContentSize(${width}, ${height})`);
        await app.until(`${SIZE} === ${JSON.stringify(before)}`, "the pane's size as it was");
      }
    });
  });

  it("names a move the harness did not send, with its place, and the pointer leaving the page (scenario N2)", async () => {
    await restBeforeTheCard(async () => {
      const elsewhere = await cell(30, EMPTY_ROW);
      const [x, y] = [Math.floor(elsewhere.x), Math.floor(elsewhere.y)];
      await pointerEvent({ type: "mouseMove", x, y });
      await app.until(`!(${OVER_LINK})`, "no link under the pointer, at the move");
      expect(await missedCard()).toMatch(new RegExp(`which the harness sent; at \\d+ ms a link came under the pointer; at \\d+ ms ${moveOffLink(`a move of the pointer to ${x}, ${y}, which the harness did not send`)}$`));
    });
    await restBeforeTheCard(async () => {
      await pointerEvent({ type: "mouseLeave", x: 0, y: 0 });
      await app.until(`!(${OVER_LINK})`, "no link under the pointer, at its leaving");
      expect(await missedCard()).toMatch(/; at \d+ ms the pointer left the page; at \d+ ms the link under the pointer went$/);
    });
  });

  it("names a link that went and came again within one task of the page", async () => {
    await restBeforeTheCard(async () => {
      await movesInOneTask([
        [30, EMPTY_ROW],
        [9, 0],
      ]);
      expect(await missedCard()).toMatch(/(; at \d+ ms a move of the pointer to \d+, \d+, which the case made in the page){2}; at \d+ ms the link under the pointer went; at \d+ ms a link came under the pointer$/);
    });
  });

  it("says that nothing else reached the page where a missed card saw the harness's own moves alone (scenario N3)", async () => {
    await pointAway();
    expect(await missedCard()).toMatch(/, the page saw no move of the pointer; nothing else reached the page$/);
    const alone = /^the window never showed the card of the address; in the \d+ ms since the harness took the pointer off every link, the page saw at \d+ ms a move of the pointer to \d+, \d+, which the harness sent; nothing else reached the page$/;
    await pointAt(30, EMPTY_ROW);
    expect(await missedCard()).toMatch(alone);
    // The harness's own wait for a card says the same. A bound shorter than `STATE_MS` whose running out is the fact: the pointer comes once.
    await expect(comeOnto(30, EMPTY_ROW, CARD_SHOWN, "the card of the address", 0, undefined, 1)).rejects.toThrow(alone);
  });

  it("names what came before a click, after the pointer left the link again, in the message of a missed address", async () => {
    await clickLink(0, 0);
    await expect(withNotes(app, async () => expect(await opened(0)).toEqual(["no address"]))).rejects.toThrow(/^expected .*; at \d+ ms a link came under the pointer; .*; at \d+ ms the link under the pointer went/s);
  });

  it("names a card that showed and went, the page's visibility, a move made in the page, and output and a replay for the pane in front", async () => {
    await pointAway();
    await pointAt(9, 0);
    await app.until(CARD_SHOWN, "the card of the address");
    await app.key("body", KEYS.Escape);
    // An event the case dispatches stands for the system's here, and the window stays shown.
    await app.evaluate(`void [1, 2].forEach(() => document.dispatchEvent(new Event("visibilitychange")))`);
    await movesInOneTask([[30, EMPTY_ROW]]);
    const pane = await openPane("Shell");
    await pidOf(pane);
    const says = await until(
      async () => {
        const says = await missedCard();
        return says.includes(" ms output for the pane in front") && says.includes(" ms a replay for the pane in front") ? says : undefined;
      },
      "the new pane's output and its replay in the notes",
      { poll: 100 },
    );
    expect(says).toMatch(/ ms the card showed; at \d+ ms a press of the key Escape; at \d+ ms the card went; at \d+ ms the page became visible, 2 times until \d+ ms; at \d+ ms a move of the pointer to \d+, \d+, which the case made in the page; /);
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  /** The worktree of the work item whose view is in front, as the strip says it. */
  const worktreeInFront = (): Promise<string> => app.evaluate<string>(`document.getElementById("strip-worktree").textContent`);
  /** The path a case prints in a pane: a file of the first work item's worktree, written from the worktree. */
  const PRINTED_PATH = "notes/owlery-path.txt";
  /** A whole path that takes twenty cells more than the screen is wide, so the terminal wraps it onto a second row. */
  let wrapped: string;

  it("makes a path a pane printed a link only where a file or a folder stands at it, after wide characters and over two rows as well", async () => {
    const worktree = await worktreeInFront();
    mkdirSync(join(worktree, "notes"));
    writeFileSync(join(worktree, PRINTED_PATH), "");
    const columns = Number((await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×")[0]);
    const folder = "w".repeat(columns + 20 - `${repository.base}//wrapped.txt`.length);
    expect(folder.length).toBeGreaterThan(0);
    wrapped = join(repository.base, folder, "wrapped.txt");
    expect(wrapped).toHaveLength(columns + 20);
    mkdirSync(join(repository.base, folder));
    writeFileSync(wrapped, "");
    writeFileSync(join(worktree, "notes", "메모"), "");
    // Under the two links the pane prints on its first two rows: the path, the path after two syllables that are each two cells wide, the path that wraps, a path nothing stands at, and a path that ends in two such syllables.
    writeFileSync(linesFile, `${PRINTED_PATH}\n한글 ${PRINTED_PATH}\n${wrapped}\nnotes/no-such-file.txt\nnotes/메모\n`);
    const pane = await openPane("Shell");
    await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    // The window draws what the pane printed in the order it was printed, so once the last line's link is found every row a cell is read on below is drawn.
    await comeOnto(9, 7, OVER_LINK, "the link of the pane's last line");

    const last = PRINTED_PATH.length - 1;
    await expectLink(true, 0, 2);
    await expectLink(true, last, 2);
    // A cell with no link on a row that holds a path's link is read from the row's replies, after the pointer was on the link (`linkAt`).
    await expectLink(false, last + 1, 2, 9);
    // The two syllables take four cells and the space after them the fifth, so the path starts at the sixth.
    await expectLink(false, 4, 3, 9);
    await expectLink(true, 5, 3);
    await expectLink(true, 5 + last, 3);
    await expectLink(false, 5 + last + 1, 3, 9);
    await expectLink(true, 0, 4);
    await expectLink(true, columns - 1, 4);
    await expectLink(true, 0, 5);
    await expectLink(true, 19, 5);
    await expectLink(false, 20, 5, 3);
    // The row of the path nothing stands at holds no link.
    await expectLink(false, 3, 6);
    // The link ends with the second cell of its last syllable: six cells of `notes/`, and four of the two syllables.
    await expectLink(true, 9, 7);
    await expectLink(false, 10, 7, 3);
    // The links of the first two rows are still found, beside the paths'.
    await expectLink(true, 9, 0);
    await expectLink(true, 3, 1);
  });

  it("shows a path's file in Finder at a click with the Command and the Shift keys held, and copies the whole path from its card (scenario C2)", async () => {
    const file = join(await worktreeInFront(), PRINTED_PATH);
    const before = await opened(2);
    await clickLink(2, COMMAND | SHIFT);
    await withNotes(app, async () => expect(await opened(3)).toEqual([...before, file]));
    await clickLink(2, 0);
    await clickLink(2, SHIFT);
    await withNotes(app, async () => expect(await openedNoMore(3)).toEqual([...before, file]));
    // The second row of the path that wraps is the same link.
    await clickLink(5, COMMAND | SHIFT, 3);
    await withNotes(app, async () => expect(await opened(4)).toEqual([...before, file, wrapped]));

    await restOn(9, 3);
    expect(await card()).toEqual({ title: file, rows: FILE_ROWS });
    await pressCardRow(FILE_ROWS.length - 1);
    await expectCard(false);
    expect(await clipboard()).toBe(file);
    await withNotes(app, async () => expect(await openedNoMore(4)).toHaveLength(4));
    await restOn(9, 2);
    await pressCardRow(FILE_ROWS.length - 2);
    await expectCard(false);
    await withNotes(app, async () => expect(await openedNoMore(5)).toEqual([...before, file, wrapped, file]));
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);

    // A card that would pass the window's right edge is moved to stand inside it.
    // The view's right column (`--facts-width`) is wider than a card at its widest (`--link-card-width`), so a card at the pane's last column ends inside the window as the tokens stand. The case lets this card grow 200px past the room right of the pane, so that it would pass the edge.
    const columns = Number((await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×")[0]);
    // The card's own width is given back however the part ends, so a failure here fails no later case through it.
    await app.evaluate(`void (document.getElementById("link-card").style.maxWidth = (window.innerWidth - document.querySelector("#stage .pane:not([hidden]) .xterm-screen").getBoundingClientRect().right + 200) + "px")`);
    try {
      const cardBox = `(() => { const box = document.getElementById("link-card").getBoundingClientRect(); return { left: box.left, right: box.right, inner: window.innerWidth }; })()`;
      // The same link's card where the window has room for it, at the link's tenth column, is read for its width before it stands at the pane's last column: a card placed at the pointer is laid out in the room right of it, so its width there would say nothing of the condition.
      await restOn(9, 4);
      const roomy = await app.evaluate<{ left: number; right: number; inner: number }>(cardBox);
      const at = await restOn(columns - 1, 4);
      // The card is wider than the room right of the pointer, by more than the margin below: placed at the pointer, it would pass the edge.
      expect(roomy.right - roomy.left).toBeGreaterThan(roomy.inner - at.x + 10);
      expect((await card()).title).toBe(wrapped);
      const box = await app.evaluate<{ left: number; right: number; inner: number }>(cardBox);
      // Its left edge stands well left of the pointer, by more than the part of a cell a pointer's place is rounded by.
      expect(at.x - box.left).toBeGreaterThan(10);
      expect(box.right).toBeLessThanOrEqual(box.inner);
      await pointAway();
    } finally {
      await app.evaluate(`void document.getElementById("link-card").style.removeProperty("max-width")`);
    }

    const pane = panes;
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("shows the card above a link that stands at the foot of the window, where no room is under it", async () => {
    const [, rows] = (await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×").map(Number) as [number, number];
    // A screen of rows, and the path under them: it stands on the row above the last, where the cursor is.
    writeFileSync(linesFile, `${"-\n".repeat(rows)}${PRINTED_PATH}\n`);
    const pane = await openPane("Shell");
    await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    const at = await restOn(9, rows - 2);
    expect((await card()).title).toBe(join(await worktreeInFront(), PRINTED_PATH));
    const rowHeight = (await cell(9, 1)).y - (await cell(9, 0)).y;
    const box = await app.evaluate<{ bottom: number; inner: number }>(`(() => { const box = document.getElementById("link-card").getBoundingClientRect(); return { bottom: box.bottom, inner: window.innerHeight }; })()`);
    expect(Math.abs(box.bottom - (at.y - rowHeight / 2))).toBeLessThan(1.5);
    await pointAway();
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("puts another work item's view in front at a click on its worktree with the Command key held, and shows the folder in Finder with the Shift key as well", async () => {
    const first = await worktreeInFront();
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
    // The page loaded again since the first work item, so the form holds no folder.
    expect(await app.evaluate<string>(`document.getElementById("work-item-repo").value`)).toBe("");
    await app.click("#work-item-repo");
    await app.type("#work-item-repo", repository.repo);
    await app.click("#work-item-title");
    await app.type("#work-item-title", "Second item");
    await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
    // Create creates nothing before the form shows the plan of its folder. The press waits for the plan of the name typed (`built-app.ts#formPlanOf`).
    await app.until(formPlanOf("Second item"), "the plan of the folder for Second item");
    await app.click("#work-item-create");
    await app.until(`document.getElementById("view-title").textContent === "Second item" && ${PANE_HAS_KEYBOARD}`, "the second work item's view");
    panes += 1;
    await pidOf(panes);
    const second = await worktreeInFront();
    expect(second).not.toBe(first);

    await viewOf("Korean input");
    writeFileSync(linesFile, `${second}\n${first}\n`);
    const pane = await openPane("Shell");
    await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");

    await restOn(9, 2);
    expect(await card()).toEqual({
      title: second,
      rows: [
        ["Open work item", KEY_CLICK],
        ["Open in Finder", SHIFT_KEY_CLICK],
      ],
    });
    // The worktree of the view on screen is a folder as any other. It stands under the rows the first path takes, which wraps where it is longer than the screen is wide.
    const columns = Number((await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×")[0]);
    const ownRow = 2 + Math.ceil(second.length / columns);
    await restOn(9, ownRow);
    expect(await card()).toEqual({
      title: first,
      rows: [
        ["Show in Finder", KEY_CLICK],
        ["Copy path", ""],
      ],
    });
    await pointAway();

    const before = await opened(5);
    await clickLink(2, COMMAND);
    await app.until(`document.getElementById("view-title").textContent === "Second item"`, "the second work item's view, at the click");
    await withNotes(app, async () => expect(await openedNoMore(before.length)).toEqual(before));

    await viewOf("Korean input");
    await clickLink(2, COMMAND | SHIFT);
    await withNotes(app, async () => expect(await opened(before.length + 1)).toEqual([...before, second]));
    expect(await app.evaluate<string>(`document.getElementById("view-title").textContent`)).toBe("Korean input");
    // The row of the card does what the click it names does.
    await restOn(9, 2);
    await pressCardRow(0);
    await app.until(`document.getElementById("view-title").textContent === "Second item"`, "the second work item's view, at the card's row");
    await withNotes(app, async () => expect(await openedNoMore(before.length + 1)).toHaveLength(before.length + 1));
    await viewOf("Korean input");
    await restOn(9, 2);
    await pressCardRow(1);
    await withNotes(app, async () => expect(await opened(before.length + 2)).toEqual([...before, second, second]));
    await clickLink(ownRow, COMMAND);
    await withNotes(app, async () => expect(await openedNoMore(before.length + 3)).toEqual([...before, second, second, first]));

    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  /** The editor "Open files in" holds in the Settings dialog. */
  const editorField = (): Promise<string> => app.evaluate<string>(`document.getElementById("app-settings-editor").value`);
  /** Chooses an editor, or "finder", in the open Settings dialog and presses Save, and waits until the dialog has closed. */
  async function saveEditor(chosen: string): Promise<void> {
    await app.evaluate(`void (document.getElementById("app-settings-editor").value = ${JSON.stringify(chosen)})`);
    await app.click("#app-settings-submit");
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
  }
  /** What `editor.json` of the app's user data folder holds, or null where it stands nowhere. */
  const keptEditor = (): unknown => (existsSync(join(app.userData, "editor.json")) ? JSON.parse(readFileSync(join(app.userData, "editor.json"), "utf8")) : null);

  it.runIf(EDITORS.length > 0)("asks for an editor at the first click on a file with the Command key, keeps the one chosen, opens the file in it at the line and the column the pane printed, and shows it in Finder with the Shift key as well (scenarios C1, C2 and C3)", async () => {
    const file = join(await worktreeInFront(), PRINTED_PATH);
    writeFileSync(linesFile, `${PRINTED_PATH}:12:5\n`);
    const pane = await openPane("Shell");
    await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    await comeOnto(9, 2, OVER_LINK, "the link of the file the pane printed");
    // The link is the path, and the line and the column after it are not.
    await expectLink(true, PRINTED_PATH.length - 1, 2);
    await expectLink(false, PRINTED_PATH.length, 2, 9);
    expect(keptEditor()).toBeNull();
    await restOn(9, 2);
    expect(await card()).toEqual({ title: file, rows: FILE_ROWS });
    await pointAway();
    const before = await opened(0);

    // No editor is chosen, so the click asks, and opens nothing.
    await clickLink(2, COMMAND);
    await app.until(SETTINGS_OPEN, "the Settings dialog, at the first click on a file");
    expect(await app.evaluate<string[]>(`[...document.getElementById("app-settings-editor").options].map((option) => option.textContent)`)).toEqual([...EDITORS, "Show in Finder"]);
    expect(await editorField()).toBe(EDITORS[0]);
    await app.click("#app-settings-cancel");
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Cancel");
    expect(keptEditor()).toBeNull();
    await withNotes(app, async () => expect(await openedNoMore(before.length)).toEqual(before));

    // A Save that names an editor keeps it and opens the file, at its line and its column, in the stand-in the start runs in the editor's place.
    const chosen = EDITORS.at(-1) ?? "";
    await clickLink(2, COMMAND);
    await app.until(SETTINGS_OPEN, "the Settings dialog, at the click again");
    await saveEditor(chosen);
    expect(keptEditor()).toEqual({ editor: chosen });
    await withNotes(app, async () => expect(await opened(before.length + 1)).toEqual([...before, `${file}:12:5`]));
    // The next click opens the file and asks nothing.
    await clickLink(2, COMMAND);
    expect(await app.evaluate<boolean>(SETTINGS_OPEN)).toBe(false);
    await withNotes(app, async () => expect(await opened(before.length + 2)).toEqual([...before, `${file}:12:5`, `${file}:12:5`]));
    await restOn(9, 2);
    expect(await card()).toEqual({
      title: file,
      rows: [
        [`Open in ${chosen}`, KEY_CLICK],
        ["Show in Finder", SHIFT_KEY_CLICK],
        ["Copy path", ""],
      ],
    });
    await pressCardRow(0);
    await withNotes(app, async () => expect(await opened(before.length + 3)).toEqual([...before, `${file}:12:5`, `${file}:12:5`, `${file}:12:5`]));
    await clickLink(2, COMMAND | SHIFT);
    await withNotes(app, async () => expect(await opened(before.length + 4)).toEqual([...before, `${file}:12:5`, `${file}:12:5`, `${file}:12:5`, file]));

    // "Settings…" of the application menu opens the dialog on the choice kept. A Save of Finder gives the file a path's card and clicks.
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(SETTINGS_OPEN, 'the Settings dialog, at "Settings…" of the menu');
    expect(await editorField()).toBe(chosen);
    await saveEditor("finder");
    expect(keptEditor()).toEqual({ editor: "finder" });
    await withNotes(app, async () => expect(await openedNoMore(before.length + 4)).toHaveLength(before.length + 4));
    await restOn(9, 2);
    expect(await card()).toEqual({
      title: file,
      rows: [
        ["Show in Finder", KEY_CLICK],
        ["Copy path", ""],
      ],
    });
    await pointAway();
    await clickLink(2, COMMAND);
    await withNotes(app, async () => expect(await openedNoMore(before.length + 5)).toEqual([...before, `${file}:12:5`, `${file}:12:5`, `${file}:12:5`, file, file]));

    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });
});
