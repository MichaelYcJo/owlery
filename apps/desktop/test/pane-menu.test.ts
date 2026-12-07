// layer: app
// What a pane's menu does for a person, read in the built app: a press of
// the right button on a pane opens the pane's menu, whose items copy, paste,
// select all, find, clear the screen, reset the terminal and close the
// pane, and a pane's terminal holds the lines of history the scrollback
// names, and holds them again once it came back onto the stage, which the
// menu's "Select All" and "Copy" read.
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { untilGone } from "./built-app";
import { pause, STATE_MS, until, within } from "./waits";
import { Received } from "./korean-pane";
import {
  app,
  clipboard,
  closeFromElsewhere,
  command,
  FIELD_HAS_KEYBOARD,
  FIND_COUNT,
  FIND_OPEN,
  handedBeforeKey,
  linesFile,
  linkAt,
  MENU_OPEN,
  menuItem,
  numbered,
  openMenu,
  openPane,
  PANE_HAS_KEYBOARD,
  PANE_MENU,
  pasted,
  pidOf,
  press,
  pressMenuItem,
  PRINTED,
  received,
  receivedFile,
  rightPress,
  selected,
  startApp,
  TAB_IN_FRONT,
  TABS,
  untilReplayDrawn,
} from "./terminal-pane";

describe("a terminal pane's basics in the built app", () => {
  startApp();

  /** What the menu holds, from its top: an item's words and its keys, or "-" for a rule. */
  function menu(): Promise<(string[] | string)[]> {
    return app.evaluate(`[...document.getElementById("pane-menu").children].map((child) => (child.getAttribute("role") === "menuitem" ? [...child.children].map((part) => part.textContent) : child.getAttribute("role") === "separator" ? "-" : child.outerHTML))`);
  }

  const FOCUSED_ITEM = `document.activeElement?.getAttribute("role") === "menuitem" ? document.activeElement.firstChild.textContent : null`;

  it("opens a pane's menu at a press of the right button, with the pane in front and the window's keys unread while it is open", async () => {
    // A pane that prints its two links and nothing under them.
    writeFileSync(linesFile, "");
    const pane = await openPane("Shell");
    const pid = await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 2");
    const handed = new Received(`${receivedFile}-${pane}`);

    // The press reaches the pane that is not in front, and that pane is in front once its menu is open.
    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
    await app.until(`document.activeElement?.classList.contains("xterm-helper-textarea")`, "the keyboard in the pane in front");
    // "Side by side" brought the first pane back onto the stage, in the tile without the keyboard. Its screen sends it nothing until the replay is drawn, so a key pressed in its menu, and the key after them, could reach it only after that.
    const notInFront = `[...document.querySelectorAll("#stage .pane:not([hidden])")].find((tile) => !tile.contains(document.activeElement))`;
    await untilReplayDrawn(notInFront);
    await app.evaluate(`void document.addEventListener("contextmenu", (event) => { window.__menuDefault = !event.defaultPrevented; })`);
    await app.evaluate(`void (${notInFront}).setAttribute("data-not-in-front", "")`);
    const other = await rightPress(`#stage .pane[data-not-in-front]`);
    await app.evaluate(`void document.querySelector("#stage .pane[data-not-in-front]").removeAttribute("data-not-in-front")`);
    await app.until(MENU_OPEN, "the menu of the pane that was not in front");
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 1");
    // The system's own menu is kept from opening.
    expect(await app.evaluate<boolean>("window.__menuDefault")).toBe(false);
    // Its corner stands at the pointer.
    const corner = await app.evaluate<{ left: number; top: number }>(`(() => { const box = document.getElementById("pane-menu").getBoundingClientRect(); return { left: box.left, top: box.top }; })()`);
    expect(Math.abs(corner.left - other.x)).toBeLessThan(1);
    expect(Math.abs(corner.top - other.y)).toBeLessThan(1);
    expect(await menu()).toEqual([["Copy", "\u2318C"], ["Paste", "\u2318V"], ["Select All", ""], ["Find\u2026", "\u2318F"], "-", ["Clear Screen", ""], ["Reset Terminal", ""], "-", ["Close Pane", "\u2318W"]].map((item) => (process.platform === "darwin" || typeof item === "string" ? item : [item[0], ""])));
    expect(await app.evaluate<string | null>(`document.getElementById("pane-menu").getAttribute("role")`)).toBe("menu");
    // Nothing is selected in a pane whose empty row was pressed, so there is nothing to copy.
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#pane-menu [role=menuitem]")].filter((item) => item.disabled).map((item) => item.firstChild.textContent)`)).toEqual(["Copy"]);

    // While the menu is open the window reads none of its keys: W with the Command key would close the pane, and N would open the "New work item" form.
    await command("W");
    await command("N");
    // A wait that measures time on purpose: its fact is that neither key does anything, and a close or the form would have come by then.
    await pause(500, "the moment in which a close or the form would have come");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)).toBe(false);
    expect(await app.evaluate<boolean>(MENU_OPEN)).toBe(true);

    // The arrows move through the items that can be pressed, and Escape closes the menu and gives the pane the keyboard.
    await press(PANE_MENU, "ArrowDown", 40);
    expect(await app.evaluate<string | null>(FOCUSED_ITEM)).toBe("Paste");
    await press(PANE_MENU, "ArrowDown", 40);
    expect(await app.evaluate<string | null>(FOCUSED_ITEM)).toBe("Select All");
    await press(PANE_MENU, "ArrowUp", 38);
    await press(PANE_MENU, "ArrowUp", 38);
    expect(await app.evaluate<string | null>(FOCUSED_ITEM)).toBe("Close Pane");
    await received.next(0);
    await press(PANE_MENU, "Escape", 27);
    expect(await app.evaluate<boolean>(MENU_OPEN)).toBe(false);
    expect(await app.evaluate<boolean>(`document.activeElement?.classList.contains("xterm-helper-textarea") === true`)).toBe(true);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 1");
    // No key pressed in the menu reached the pane's process. The keyboard is back in the first pane's terminal, so the key after them goes there. The menu's `keydown` listener of `openMenu` reads each of them and sends nothing, and the terminal's key handling would send a key's byte within the press's own handler, so it would come before that key.
    expect(await handedBeforeKey()).toBe("");
    await app.click("#side-by-side");
    await app.click("#tabs .tab:nth-child(2) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 2" && ${PANE_HAS_KEYBOARD}`, "the new pane in front again");
    // The pane came back onto the stage, and "Select All" below reads its screen, which its replay draws again.
    await untilReplayDrawn();

    // A press outside the menu closes it, and so does a second press of the right button, which opens the menu where it was pressed.
    await openMenu();
    await app.click("#view-title");
    expect(await app.evaluate<boolean>(MENU_OPEN)).toBe(false);
    await openMenu();
    const [, rows] = (await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×").map(Number) as [number, number];
    // At the screen's last row the menu would pass the window's foot, and is moved to stand inside the window.
    const low = await openMenu(9, rows - 1);
    expect(await app.evaluate<number>(`document.querySelectorAll("[role=menu]").length`)).toBe(1);
    const moved = await app.evaluate<{ left: number; top: number; bottom: number; inner: number }>(`(() => { const box = document.getElementById("pane-menu").getBoundingClientRect(); return { left: box.left, top: box.top, bottom: box.bottom, inner: window.innerHeight }; })()`);
    expect(Math.abs(moved.left - low.x)).toBeLessThan(1);
    expect(moved.top).toBeLessThan(low.y - 10);
    expect(moved.bottom).toBeLessThanOrEqual(moved.inner);
    // A press of the right button on the menu itself closes it, and presses no item.
    await app.click(await menuItem("Close Pane"), { button: "right", pointerFirst: true });
    expect(await app.evaluate<boolean>(MENU_OPEN)).toBe(false);
    // A wait that measures time on purpose: its fact is that the press closes no pane, and a close the item started would have taken the tab away by then.
    await pause(300, "the moment in which a close the item started would take the tab away");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);

    // "Select All" and then "Copy": the clipboard holds what the pane printed, its first row first.
    await pressMenuItem("Select All");
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);
    await openMenu();
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#pane-menu [role=menuitem]")].filter((item) => item.disabled).map((item) => item.firstChild.textContent)`)).toEqual([]);
    // From the menu itself the up arrow goes to the last item, and the down arrow goes on from there to the first, which "Copy" now is.
    await press(PANE_MENU, "ArrowUp", 38);
    expect(await app.evaluate<string | null>(FOCUSED_ITEM)).toBe("Close Pane");
    await press(PANE_MENU, "ArrowDown", 40);
    expect(await app.evaluate<string | null>(FOCUSED_ITEM)).toBe("Copy");
    await press(PANE_MENU, "Escape", 27);
    await pressMenuItem("Copy");
    expect((await clipboard()).trimEnd()).toBe(`${PRINTED}\na named link`);

    // "Paste" hands the pane the clipboard's text as a paste, and nothing where the clipboard is empty.
    await app.evaluate(`window.owlery.copyText("")`);
    await handed.next(0);
    await pressMenuItem("Paste");
    expect((await handed.next(0)).toString("utf8")).toBe("");
    await app.evaluate(`window.owlery.copyText("from the clipboard")`);
    await pressMenuItem("Paste");
    const inBrackets = pasted("from the clipboard");
    expect((await handed.next(inBrackets.length)).toString("utf8")).toBe(inBrackets);

    /** Has the pane leave the stage and come back: the first pane's tab is pressed, and then this pane's. The terminal is then drawn from the daemon's replay alone. */
    const leavesAndReturns = async (): Promise<void> => {
      await app.click("#tabs .tab:nth-child(1) .label");
      await app.until(`${TAB_IN_FRONT} === "Shell 1" && ${PANE_HAS_KEYBOARD}`, "the first pane in front");
      await app.click("#tabs .tab:nth-child(2) .label");
      await app.until(`${TAB_IN_FRONT} === "Shell 2" && ${PANE_HAS_KEYBOARD}`, "the pane of the menu in front again");
    };
    /** Presses the menu's "Paste" after the pane came back, and answers what the pane's process was handed. The screen of a pane that came back sends it nothing until its terminal has drawn the pane's replay (src/renderer/view/stage.ts, `screenTurns`), so a press made before that hands the process nothing. The press is made again after a second without a byte, until the harness's bound for a state has passed. */
    const pasteOnceBack = async (): Promise<string> =>
      (await within(
        async () => {
          await pressMenuItem("Paste");
          for (let reads = 0; reads < 5; reads++) {
            const got = (await handed.next(0)).toString("utf8");
            // A moment more for what follows the first bytes.
            if (got !== "") return got + (await handed.next(0)).toString("utf8");
          }
          return undefined;
        },
        { poll: 0 },
      )) ?? "";

    // "Clear Screen" empties the terminal, and keeps the modes the pane's program set: a paste still arrives in brackets.
    expect(await linkAt(9, 0)).toBe(true);
    await pressMenuItem("Clear Screen");
    expect(await linkAt(9, 0)).toBe(false);
    await pressMenuItem("Paste");
    expect((await handed.next(inBrackets.length)).toString("utf8")).toBe(inBrackets);

    // The daemon forgot what the pane printed and kept the modes, so once the pane left the stage and came back it is still empty, and a paste still arrives in brackets.
    await leavesAndReturns();
    expect(await pasteOnceBack()).toBe(inBrackets);
    // The paste arrived, so the terminal has drawn the replay (`pasteOnceBack`), and the two rows are read from it and not from a screen the replay has yet to reach. The pane's process echoes nothing, so the paste draws nothing there.
    expect(await linkAt(9, 0)).toBe(false);
    expect(await linkAt(3, 1)).toBe(false);

    // "Reset Terminal" ends those modes: the same paste arrives as typed text.
    await pressMenuItem("Reset Terminal");
    await pressMenuItem("Paste");
    expect((await handed.next("from the clipboard".length)).toString("utf8")).toBe("from the clipboard");

    // The daemon kept no mode at the reset, so the paste arrives as typed text once the pane left the stage and came back as well.
    await leavesAndReturns();
    expect(await pasteOnceBack()).toBe("from the clipboard");

    // "Close Pane" closes the pane as a press of its tab's "×" does.
    await pressMenuItem("Close Pane");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await untilGone([pid], STATE_MS)).toEqual([]);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("closes a pane's menu when its pane is closed from elsewhere, so no item acts on the pane that takes its screen", async () => {
    const second = await openPane("Shell");
    await pidOf(second);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    await openMenu();
    await closeFromElsewhere(second);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(`!(${MENU_OPEN})`, "the menu closed with its pane");
    // The menu had the keyboard, and the pane that is left has it now.
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  /** The numbered lines the terminal of the pane in front holds, its history among them, read by "Select All" and "Copy" of its menu, once the last of `count` is there, the harness's bound for a state at most. A press of the right button inside the selection keeps it. */
  async function heldLines(count: number): Promise<string[]> {
    const last = numbered(count).at(-1);
    let held: string[] = [];
    await within(
      async () => {
        await pressMenuItem("Select All");
        await pressMenuItem("Copy");
        held = (await clipboard()).split("\n").filter((line) => /^line-\d+$/.test(line.trimEnd()));
        return held.at(-1) === last ? true : undefined;
      },
      { poll: 200 },
    );
    return held;
  }

  /** Has a client of the daemon other than the window set the scrollback, as a second window's Machine dialog would, and waits for the daemon's answer. */
  async function setScrollbackFromElsewhere(lines: number | null): Promise<void> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    await new Promise<void>((resolve, reject) => {
      socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")), { once: true });
      socket.addEventListener("message", (event) => {
        const message = JSON.parse(String(event.data)) as { type: string; requestId?: number };
        if (message.type === "ready") socket.send(JSON.stringify({ type: "setCaps", requestId: 1, scrollback: lines }));
        if (message.type === "done" && message.requestId === 1) resolve();
      });
      socket.addEventListener("open", () => socket.send(JSON.stringify({ type: "hello", token })), { once: true });
    });
    socket.close();
  }

  it("holds 5,000 lines of history in a pane's terminal where no person set the scrollback, and as many as a person sets once the daemon says another (scenarios B1 and B2)", async () => {
    writeFileSync(linesFile, `${numbered(6000).join("\n")}\n`);
    await openPane("Shell");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    const [, rows] = (await app.evaluate<string>(`document.getElementById("strip-size").textContent`)).split("×").map(Number) as [number, number];
    const held = await heldLines(6000);
    // The terminal holds the scrollback's lines and the screen's rows, the last of them the cursor's.
    expect(held.length).toBeGreaterThanOrEqual(5000);
    expect(held.length).toBeLessThan(5000 + rows);
    expect(held.at(-1)).toBe("line-6000");
    // A smaller scrollback set elsewhere reaches the terminal that stands, which drops its oldest lines.
    await setScrollbackFromElsewhere(1000);
    try {
      // The daemon answers `done` before it tells the window the machine, so the window may still hold the 5,000 lines at the first reading.
      let fewer: string[] = [];
      await until(
        async () => {
          fewer = await heldLines(6000);
          return fewer.length < 1000 + rows ? true : undefined;
        },
        "the terminal's history cut to the smaller scrollback",
        { poll: 0, read: () => fewer.length },
      );
      expect(fewer.length).toBeGreaterThanOrEqual(1000);
      expect(fewer.length).toBeLessThan(1000 + rows);
      expect(fewer.at(-1)).toBe("line-6000");
    } finally {
      await setScrollbackFromElsewhere(null);
    }
    await pressMenuItem("Close Pane");
    await app.until(`${TABS}.length === 1`, "one tab");
  });

  it("holds again the 3,000 lines a pane printed once it left the stage and came back, drawn from the daemon's replay (scenario B4, and the time of the return for Q2)", async () => {
    writeFileSync(linesFile, `${numbered(3000).join("\n")}\n`);
    const pane = await openPane("Shell");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    expect(await heldLines(3000)).toHaveLength(3000);
    await app.click("#tabs .tab:nth-child(1) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 1" && ${PANE_HAS_KEYBOARD}`, "the first pane in front");
    // The screen of a pane that came back sends nothing a person types until its terminal has drawn the replay (src/renderer/view/stage.ts, `screenTurns`), so the first key the pane's process receives marks the return.
    const handed = `${receivedFile}-${String(pane)}`;
    const before = readFileSync(handed).length;
    const clicked = Date.now();
    await app.click("#tabs .tab:nth-child(2) .label");
    await app.until(PANE_HAS_KEYBOARD, "the pane back in front");
    await until(
      async () => {
        if (readFileSync(handed).length !== before) return true;
        // Sent as the page stands, with no wait: its fact is the time from the click to the first key the pane takes.
        await app.rawInput("Input.insertText", { text: "." });
        return undefined;
      },
      "the pane that came back taking a key",
      { poll: 25 },
    );
    // Written to the run's own output: the suite's runner shows nothing a case hands to `console.log`.
    process.stdout.write(`\nA pane of 3,000 lines took a key ${String(Date.now() - clicked)} ms after the click that brought it back.\n`);
    const held = await heldLines(3000);
    expect(held).toEqual(numbered(3000));
    // The find bar, opened from the pane's menu, finds the first line in the history the replay drew.
    await pressMenuItem("Find…");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD}`, "the find bar with the keyboard in its field");
    await app.type("#find-field", "line-0001");
    await app.until(`${FIND_COUNT} === "1 of 1"`, "the one match of the first line");
    expect(await selected()).toBe("line-0001");
    await pressMenuItem("Close Pane");
    await app.until(`${TABS}.length === 1`, "one tab");
  });
});
