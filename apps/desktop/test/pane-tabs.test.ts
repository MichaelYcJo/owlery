// layer: app
// What a pane's tab does for a person, read in the built app: a press of the
// right button on a pane's tab opens the tab's menu, whose items close that
// pane, the other panes or the panes to its right and ask once before a
// close of several where one is working, rename the pane, also where the
// close event of the rename dialog's last opening came after its next name
// was sent, and colour its tab. Then the pane bar's list of the
// repository's conversations, from which a bring-in is sent. Last, the strip
// whose tabs overflow it at the app's window size, which keeps the tab in
// front in its view.
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { deleteSays } from "../src/renderer/view/removal";
import { alive, FRAMES_PAST, untilGone } from "./built-app";
import { app, asSecondClient, closeFromElsewhere, DIALOG_OPEN, holdCloseUntilSent, openPane, PANE_HAS_KEYBOARD, pidOf, press, repository, rightPress, startApp, TAB_IN_FRONT, TABS } from "./terminal-pane";

describe("a terminal pane's basics in the built app", { timeout: 30_000 }, () => {
  startApp();

  /** The menu a press of the right button on a pane's tab opens (src/renderer/menu.ts), while it is open. */
  const TAB_MENU = `document.querySelector('.menu[role="menu"]')`;
  /** The words of each item of the open tab's menu, from its top. */
  const TAB_MENU_ITEMS = `[...${TAB_MENU}.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)`;

  /** Opens the menu of the tab at a place of the strip, from 1, by a press of the right button in the middle of its label, and waits for it. The strip scrolls where its tabs overflow it, as three panes' tabs beside the Changes tab do in the app's window, so the tab is first scrolled into the strip's view, as a person scrolls to it. */
  async function openTabMenu(place: number): Promise<void> {
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const label = document.querySelector("#tabs .tab:nth-child(${place}) .label"); label.scrollIntoView({ block: "nearest", inline: "nearest" }); const box = label.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await rightPress(at);
    await app.until(`${TAB_MENU} !== null`, `the menu of the tab at place ${place}`);
  }

  /** Presses the item of the open tab's menu with these words, as a person's press arrives, and waits until the menu is gone. */
  async function pressTabMenuItem(text: string): Promise<void> {
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = [...${TAB_MENU}.querySelectorAll('[role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(text)}).getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await app.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
    await app.cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await app.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
    await app.until(`${TAB_MENU} === null`, `the tab's menu closed at "${text}"`);
  }

  it("opens a tab's menu at a press of the right button, with \"Rename…\" and the close items the tab's place leaves, and closes the panes an item names at once where none is working", async () => {
    const first = await pidOf(1);
    const second = await pidOf(await openPane("Shell"));
    const third = await pidOf(await openPane("Shell"));
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2", "Shell 3"]);
    await app.evaluate(`void document.addEventListener("contextmenu", (event) => { window.__tabMenuDefault = !event.defaultPrevented; }, { once: true })`);
    await openTabMenu(2);
    // The system's own menu is kept from opening.
    expect(await app.evaluate<boolean>("window.__tabMenuDefault")).toBe(false);
    expect(await app.evaluate<string | null>(`${TAB_MENU}.getAttribute("aria-label")`)).toBe("Menu of Shell 2");
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toEqual(["Rename…", "Close Pane", "Close Other Panes", "Close Panes to the Right"]);
    await pressTabMenuItem("Close Panes to the Right");
    await app.until(`${TABS}.length === 2`, "two tabs");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    expect(await untilGone([third], 5_000)).toEqual([]);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);

    // No tab stands after the last one.
    await openTabMenu(2);
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toEqual(["Rename…", "Close Pane", "Close Other Panes"]);
    await press("Escape", 27);
    await app.until(`${TAB_MENU} === null`, "the tab's menu closed at Escape");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);

    // A close that leaves the pane in front leaves it the keyboard, though the press was on the menu.
    await app.click("#tabs .tab:nth-child(1) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 1"`, "the first pane in front");
    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    expect(await untilGone([second], 5_000)).toEqual([]);
    expect(alive(first)).toBe(true);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");

    // The one tab of a work item has no other pane to close.
    await openTabMenu(1);
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toEqual(["Rename…", "Close Pane"]);
    await press("Escape", 27);
    await app.until(`${TAB_MENU} === null`, "the tab's menu closed at Escape");
  });

  it("asks once before closing the other panes where one of them is working, names that one, and closes them only at the dialog's main button", async () => {
    await openPane("Claude Code");
    await app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the new pane's session as working");
    const shell = await pidOf(await openPane("Shell"));
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Claude Code", "Shell 2"]);
    const hasKeyboard = (id: string): Promise<boolean> => app.evaluate<boolean>(`document.activeElement === document.getElementById(${JSON.stringify(id)})`);

    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    expect(await app.evaluate<string>(`document.getElementById("close-pane-sentence")?.textContent`)).toBe("Claude Code is working. Closing 2 panes ends its session.");
    expect(await app.evaluate<string>(`document.getElementById("close-pane-confirm")?.textContent`)).toBe("Close 2 panes");
    expect(await hasKeyboard("close-pane-cancel")).toBe(true);
    await app.click("#close-pane-cancel");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    // A wait that measures time on purpose: its fact is that Cancel closes nothing, and the daemon would have taken the panes off its lists by then.
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Claude Code", "Shell 2"]);
    expect(alive(shell)).toBe(true);

    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(DIALOG_OPEN, "the dialog again");
    await app.click("#close-pane-confirm");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell"]);
    expect(await untilGone([shell], 5_000)).toEqual([]);
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("closes the dialog of a close of several panes where the daemon stops listing one of them, and closes none of the others", async () => {
    const claude = await openPane("Claude Code");
    await app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the new pane's session as working");
    const pane = await openPane("Shell");
    const shell = await pidOf(pane);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Claude Code", "Shell 2"]);
    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    await closeFromElsewhere(claude);
    await app.until(`${TABS}.length === 2`, "two tabs");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    // A wait that measures time on purpose: its fact is that the dialog's close closes no other pane, and a close it sent would have reached the daemon by then.
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);
    expect(alive(shell)).toBe(true);
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await untilGone([shell], 5_000)).toEqual([]);
  });

  /** Whether the dialog that renames a pane's tab is open. */
  const NAME_DIALOG_OPEN = `document.getElementById("pane-name-dialog")?.open === true`;
  /** What the delete dialog of the one work item names under "Running sessions that end", once it is open with as many lines as `count`. */
  async function deleteDialogSessions(count: number): Promise<string[]> {
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = document.querySelector("#repositories [data-work-item]").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await rightPress(at);
    await app.until(`document.querySelector('[role="menu"]')`, "the work item's menu");
    await app.evaluate(`(() => { for (const item of document.querySelectorAll('[role="menu"] [role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === "Delete"); })()`);
    await app.click(`[role="menu"] [role="menuitem"][data-pressed-here]`);
    await app.until(`document.getElementById("delete-dialog").open && document.querySelectorAll("#delete-sessions li").length === ${count}`, `the delete dialog with ${count} running sessions`);
    const named = await app.evaluate<string[]>(`[...document.querySelectorAll("#delete-sessions li")].map((item) => item.textContent)`);
    // The dialog asks what a delete would lose as it opens, and the loss it draws above the buttons moves Cancel down: Cancel is pressed once the loss stands.
    await app.until(`document.getElementById("delete-says").textContent !== ${JSON.stringify(deleteSays(null))}`, "the loss in the delete dialog");
    await app.click("#delete-cancel");
    await app.until(`!document.getElementById("delete-dialog").open`, "the delete dialog closed");
    return named;
  }

  it("renames a pane at \"Rename…\" of its tab's menu, in a dialog that holds the tab's label selected: the new name stands on its tab and in the delete dialog, the other tabs keep their numbers, an empty name names the pane by its kind again, a Save of the untouched field names nothing, so the tab is numbered again once a pane before it closes, and the dialog closes, naming nothing, where its pane is gone", async () => {
    const second = await openPane("Shell");
    const third = await openPane("Shell");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2", "Shell 3"]);
    const field = `document.getElementById("pane-name-field")`;
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog");
    expect(await app.evaluate<unknown[]>(`[document.getElementById("pane-name-head").textContent, ${field}.value, document.activeElement === ${field}, ${field}.selectionStart, ${field}.selectionEnd, ${field}.maxLength]`)).toEqual(["Rename Shell 2", "Shell 2", true, 0, 7, 60]);
    // What is typed takes the place of the label, which is selected whole.
    await app.cdp("Input.insertText", { text: "  build " });
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed once the daemon kept the name");
    await app.until(`JSON.stringify(${TABS}) === ${JSON.stringify(JSON.stringify(["Shell 1", "build", "Shell 3"]))}`, "the renamed tab between the two that keep their numbers");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane in front once the dialog closed");
    expect(await deleteDialogSessions(3)).toEqual(["Shell 1", "build", "Shell 3"]);

    // An empty name gives the tab its kind's label back, and the dialog's close gives the keyboard back to the pane in front, which the delete dialog's close left on the work item's line.
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog again");
    expect(await app.evaluate<unknown[]>(`[document.getElementById("pane-name-head").textContent, ${field}.value]`)).toEqual(["Rename build", "build"]);
    await press("Backspace", 8);
    expect(await app.evaluate<string>(`${field}.value`)).toBe("");
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed at the empty name");
    await app.until(`JSON.stringify(${TABS}) === ${JSON.stringify(JSON.stringify(["Shell 1", "Shell 2", "Shell 3"]))}`, "the tab named by its kind again");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane in front once the dialog closed again");

    // A Save of the field as it opened, the kind's label, gives the third pane no name.
    await openTabMenu(3);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog of the third tab");
    expect(await app.evaluate<string>(`${field}.value`)).toBe("Shell 3");
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed at the untouched name");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2", "Shell 3"]);

    // The pane the dialog names is closed by another client while the dialog is open. The third pane, which holds no name, is then the second of its kind.
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog of the second tab");
    await closeFromElsewhere(second);
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed with its pane");
    await app.until(`JSON.stringify(${TABS}) === ${JSON.stringify(JSON.stringify(["Shell 1", "Shell 2"]))}`, "the third pane numbered as the second of its kind");
    await closeFromElsewhere(third);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("closes the rename dialog at the daemon's answer to a name sent before the page delivered the close event of the last opening, and the tab takes the name (issue #672)", async () => {
    const pane = await openPane("Shell");
    const late = await holdCloseUntilSent("pane-name-dialog", "setPane");
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog");
    await app.cdp("Input.insertText", { text: "first" });
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed once the daemon kept the first name");
    // The page delivers the event of that close at a frame after the dialog shows closed, and only then does the hold keep it.
    await app.until(`window.__heldClose === "held"`, "the close event of the first opening held in the page");
    // The dialog opens again, and sends its name, before the close event of the last opening comes.
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog again");
    await app.cdp("Input.insertText", { text: "second" });
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed at the name sent before the late close event");
    expect(await late.delivered()).toBe("open");
    await app.until(`JSON.stringify(${TABS}) === ${JSON.stringify(JSON.stringify(["Shell 1", "second"]))}`, "the tab named by the second name");
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
  });

  it("colours a tab from the row of its menu: the row's swatches follow \"Rename…\" for the arrow keys, a swatch draws a bar 2px high in its colour's token along the tab's bottom edge and ends the tab's tooltip and name with the colour's word, it is checked at the next opening, and No colour takes the bar off", async () => {
    const pane = await openPane("Shell");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);
    const SWATCHES = `[...${TAB_MENU}.querySelectorAll('[role="menuitemradio"]')].map((item) => [item.getAttribute("aria-label"), item.getAttribute("aria-checked")])`;
    const tab = `document.querySelector("#tabs .tab:nth-child(2)")`;
    /** Presses the swatch of the open tab's menu with these words, as a person's press arrives, and waits until the menu is gone. */
    const pressSwatch = async (words: string): Promise<void> => {
      const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = ${TAB_MENU}.querySelector('[role="menuitemradio"][aria-label=${JSON.stringify(words)}]').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
      await app.cdp("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
      await app.cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
      await app.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
      await app.until(`${TAB_MENU} === null`, `the tab's menu closed at the swatch ${words}`);
    };

    await openTabMenu(2);
    expect(await app.evaluate<string[][]>(SWATCHES)).toEqual([["Green", "false"], ["Blue", "false"], ["Pink", "false"], ["No colour", "true"]]);
    expect(await app.evaluate<string | null>(`document.activeElement?.textContent`)).toBe("Rename…");
    await press("ArrowDown", 40);
    expect(await app.evaluate<string | null>(`document.activeElement?.getAttribute("aria-label")`)).toBe("Green");
    await pressSwatch("Blue");
    await app.until(`${tab}.dataset.colour === "blue"`, "the second tab marked blue");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane in front once the swatch was pressed");
    // The bar's colour is the token's, as the page resolves it.
    const blue = await app.evaluate<string>(`(() => { const probe = document.createElement("span"); probe.style.color = "var(--tab-blue)"; document.body.append(probe); const got = getComputedStyle(probe).color; probe.remove(); return got; })()`);
    expect(await app.evaluate<string[]>(`(() => { const bar = getComputedStyle(${tab}, "::after"); return [bar.height, bar.backgroundColor, bar.bottom, bar.left, bar.right, String(bar.width === getComputedStyle(${tab}).width)]; })()`)).toEqual(["2px", blue, "0px", "0px", "0px", "true"]);
    expect(await app.evaluate<(string | null)[]>(`[${tab}.querySelector(".label").title, ${tab}.querySelector(".label").getAttribute("aria-label")]`)).toEqual(["Shell 2, Blue", "Shell 2, Blue"]);

    await openTabMenu(2);
    expect(await app.evaluate<string[][]>(SWATCHES)).toEqual([["Green", "false"], ["Blue", "true"], ["Pink", "false"], ["No colour", "false"]]);
    await pressSwatch("No colour");
    await app.until(`${tab}.dataset.colour === undefined`, "the second tab with no colour");
    expect(await app.evaluate<(string | null)[]>(`[getComputedStyle(${tab}, "::after").content, ${tab}.querySelector(".label").getAttribute("title"), ${tab}.querySelector(".label").getAttribute("aria-label")]`)).toEqual(["none", null, null]);
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("lists the conversations the config folder keeps for the repository from the icon's button of the pane bar, filters them by the words typed, sends the bring-in of the one picked, and says in the dialog why the daemon refused it, here that no `claude` stands to read its live listing (#61, S14, S8)", async () => {
    const conversation = "9b2d4e61-0c3a-4f5b-8e7d-1a2b3c4d5e6f";
    // The stand-in shell names the daemon no config folder of System default's, so the case adds an account whose folder it names, as a second client of the daemon, and that folder keeps the conversation.
    const handed = join(repository.base, "handed-config");
    const folder = join(handed, "projects", "-pane-tabs");
    mkdirSync(folder, { recursive: true });
    expect(await asSecondClient({ type: "addAccount", requestId: 1, folder: handed }, "accounts")).toEqual(expect.objectContaining({ type: "accounts" }));
    writeFileSync(join(folder, `${conversation}.jsonl`), `${JSON.stringify({ type: "user", isSidechain: false, cwd: repository.repo, gitBranch: "main", sessionId: conversation, message: { role: "user", content: "Name the files of this folder" } })}\n`);
    const ROWS = `[...document.querySelectorAll("#conversations-list li")].map((row) => [row.querySelector(".title").textContent, [...row.querySelectorAll(".facts span")].map((fact) => fact.textContent).slice(0, 2).join(", ")])`;
    const type = (words: string): Promise<unknown> => app.evaluate(`(() => { const field = document.getElementById("conversations-words"); field.value = ${JSON.stringify(words)}; field.dispatchEvent(new Event("input")); })()`);
    expect(await app.evaluate<(string | null)[]>(`["aria-label", "title"].map((name) => document.querySelector("#pane-buttons button[data-list]")?.getAttribute(name) ?? null)`)).toEqual(["Conversations…", "Bring a conversation Claude Code keeps for this repository into this work item"]);
    await app.click("#pane-buttons button[data-list]");
    await app.until(`document.getElementById("conversations-dialog").open && document.querySelectorAll("#conversations-list li").length === 1`, "the dialog of the conversations with its row");
    expect(await app.evaluate<string[][]>(ROWS)).toEqual([["Name the files of this folder", "Main checkout, main"]]);
    expect(await app.evaluate<boolean>(`document.getElementById("conversations-submit").disabled`)).toBe(true);
    // The main button's words are in sentence case, as every button of the window (docs/design.md, "The voice of the window's words").
    expect(await app.evaluate<string>(`document.getElementById("conversations-submit").textContent`)).toBe("Bring in");
    await type("nothing like this");
    await app.until(`document.querySelectorAll("#conversations-list li").length === 0 && document.getElementById("conversations-empty").textContent === "No conversation holds these words."`, "no row for words no row holds");
    await type("FILES main");
    await app.until(`document.querySelectorAll("#conversations-list li").length === 1`, "the row back for words it holds");
    await app.click("#conversations-list li");
    await app.until(`document.querySelector('#conversations-list li[aria-selected="true"]') !== null && !document.getElementById("conversations-submit").disabled`, "the row picked");
    const before = await app.evaluate<string[]>(TABS);
    await app.click("#conversations-submit");
    // The app's stand-in shell names the daemon no `claude`, so the daemon cannot read which conversations run, and refuses the bring-in as a resume is refused (S8). A real login's bring-in is the owner's run (`frame/questions.md` Q1).
    await app.until(`document.getElementById("conversations-error").textContent !== ""`, "the refusal in the dialog");
    expect(await app.evaluate<string>(`document.getElementById("conversations-error").textContent`)).toMatch(/^Owlery cannot tell whether another process runs the conversation, so it does not start a second on it: /u);
    expect(await app.evaluate<boolean>(`document.getElementById("conversations-dialog").open && !document.getElementById("conversations-submit").disabled`)).toBe(true);
    expect(await app.evaluate<string[]>(TABS)).toEqual(before);
    await app.click("#conversations-cancel");
    await app.until(`!document.getElementById("conversations-dialog").open`, "the dialog closed at Cancel");
  });

  it("keeps the tab in front inside the strip where the tabs overflow it at the app's window size: the strip draws no scroll bar, so every tab is as high as the bar, a pane that comes in front has its tab scrolled into view, a list the daemon sends keeps a person's own scroll, and a narrower strip scrolls the tab in front into view again (docs/design.md, \"A pane's tab\")", async () => {
    const STRIP = `document.getElementById("tab-strip")`;
    // The strip's scroll width is a whole number of pixels, so at the end of its scroll the last tab's edge can stand a fraction of a pixel past the strip's: a pixel of slack.
    const FRONT_IN_VIEW = `(() => { const strip = ${STRIP}.getBoundingClientRect(); const tab = document.querySelector("#tab-strip .tab.active").getBoundingClientRect(); return tab.left >= strip.left - 1 && tab.right <= strip.right + 1; })()`;
    const second = await openPane("Shell");
    const third = await openPane("Shell");
    // The window opens at the app's own size (src/main/window-size.ts), where the Changes tab and three panes' tabs are wider than the room the pane bar leaves them.
    expect(await app.evaluate<number>("outerWidth")).toBe(1440);
    expect(await app.evaluate<boolean>(`${STRIP}.scrollWidth > ${STRIP}.clientWidth`)).toBe(true);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 3");
    await app.until(FRONT_IN_VIEW, "the tab of the pane that came in front inside the strip");
    expect(await app.evaluate<number[]>(`(() => { const bar = document.getElementById("pane-bar").clientHeight; return [bar, ...[...document.querySelectorAll("#tab-strip .tab")].map((tab) => tab.getBoundingClientRect().height)]; })()`)).toEqual([34, 34, 34, 34, 34]);
    expect(await app.evaluate<string>(`getComputedStyle(${STRIP}).scrollbarWidth`)).toBe("none");

    // A person scrolls the strip back to its start, and a list the daemon sends, here the first pane's new name, draws the strip again with the same tab in front: the scroll stays.
    await app.evaluate(FRAMES_PAST);
    await app.until(`(${STRIP}.scrollLeft = 0, !${FRONT_IN_VIEW})`, "the strip scrolled to its start");
    expect(await asSecondClient({ type: "setPane", requestId: 1, id: 1, name: "first" }, "done")).toEqual(expect.objectContaining({ type: "done" }));
    await app.until(`JSON.stringify(${TABS}) === ${JSON.stringify(JSON.stringify(["first", "Shell 2", "Shell 3"]))}`, "the first pane's new name on its tab");
    await app.evaluate(FRAMES_PAST);
    expect(await app.evaluate<number>(`${STRIP}.scrollLeft`)).toBe(0);
    expect(await app.evaluate<boolean>(FRONT_IN_VIEW)).toBe(false);

    // The strip narrows as it does in a narrower window, and the tab in front, past the strip's edge at the person's scroll, comes into its view again.
    const wide = await app.evaluate<number>(`${STRIP}.clientWidth`);
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1340, height: 900, deviceScaleFactor: 0, mobile: false });
    try {
      await app.until(`${STRIP}.clientWidth < ${wide}`, "the strip narrower");
      await app.until(FRONT_IN_VIEW, "the tab in front inside the narrower strip");
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride");
    }
    await app.until(`${STRIP}.clientWidth === ${wide}`, "the strip as wide as the window's own size leaves it");
    expect(await asSecondClient({ type: "setPane", requestId: 2, id: 1, name: null }, "done")).toEqual(expect.objectContaining({ type: "done" }));
    await closeFromElsewhere(second, third);
    await app.until(`${TABS}.length === 1`, "one tab");
  });
});
