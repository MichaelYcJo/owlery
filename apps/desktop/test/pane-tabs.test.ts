// layer: app
// What a pane's tab does for a person, read in the built app: a press of the
// right button on a pane's tab opens the tab's menu, whose items close that
// pane, the other panes or the panes to its right and ask once before a
// close of several where one is working, rename the pane, also where the
// close event of the rename dialog's last opening came after its next name
// was sent, and colour its tab. Also the mark of a pane at work beside an
// agent its session left, and what a close of that pane asks, where the
// agent ends or starts under the press as well (#2076). Then the view head's list of the
// repository's conversations, from which a bring-in is sent. Last, the strip
// of tabs: the panes' part, whose tabs overflow it once enough panes are
// open, which keeps the pane's tab in front in its view, and, in the view of
// a second work item whose records hold a cleared inspection, the places'
// tabs, which stand still, "More tabs" with its menu, the wheel, and the
// window at its least width, which it reads again from the display it
// stands on when it moves or a display changes (#1207).
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LEAST_WIDTH } from "../src/main/window-size";
import { deleteSays } from "../src/renderer/view/removal";
import { APPEARANCES, THEMES } from "../src/shared/appearance";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { alive, FRAMES_PAST, untilGone } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitInspection } from "./chain-roles";
import { LATE } from "./late-answers";
import { git } from "./repositories";
import { pause, STATE_MS } from "./waits";
import { app, asSecondClient, closeFromElsewhere, COMMAND, DIALOG_OPEN, holdCloseUntilSent, openPane, PANE_HAS_KEYBOARD, pidOf, press, repository, startApp, TAB_IN_FRONT, TABS, viewOf } from "./terminal-pane";

describe("a terminal pane's basics in the built app", () => {
  startApp();

  /** The menu a press of the right button on a pane's tab opens (src/renderer/menu.ts), while it is open. */
  const TAB_MENU = `document.querySelector('.menu[role="menu"]')`;
  /** The selector of the open tab's menu, which holds the keyboard while it is open. */
  const TAB_MENU_SELECTOR = '.menu[role="menu"]';
  /** The words of each item of the open tab's menu, from its top. */
  const TAB_MENU_ITEMS = `[...${TAB_MENU}.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)`;

  /** Opens the menu of the tab at a place of the panes' part of the strip, from 1, by a press of the right button in the middle of its label, and waits for it. The tab stands whole in the part at every place a case opens a menu at. */
  async function openTabMenu(place: number): Promise<void> {
    await app.click(`#tabs .tab:nth-child(${place}) .label`, { button: "right", pointerFirst: true });
    await app.until(`${TAB_MENU} !== null`, `the menu of the tab at place ${place}`);
  }

  /** Presses the item of the open tab's menu with these words, as a person's press arrives, and waits until the menu is gone. */
  async function pressTabMenuItem(text: string): Promise<void> {
    await app.evaluate(`(() => { for (const item of ${TAB_MENU}.querySelectorAll('[role="menuitem"]')) item.toggleAttribute("data-pressed-here", item.textContent === ${JSON.stringify(text)}); })()`);
    await app.click(`${TAB_MENU_SELECTOR} [role="menuitem"][data-pressed-here]`, { pointerFirst: true });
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
    expect(await untilGone([third], STATE_MS)).toEqual([]);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);

    // No tab stands after the last one.
    await openTabMenu(2);
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toEqual(["Rename…", "Close Pane", "Close Other Panes"]);
    await press(TAB_MENU_SELECTOR, "Escape", 27);
    await app.until(`${TAB_MENU} === null`, "the tab's menu closed at Escape");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);

    // A close that leaves the pane in front leaves it the keyboard, though the press was on the menu.
    await app.click("#tabs .tab:nth-child(1) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 1"`, "the first pane in front");
    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    expect(await untilGone([second], STATE_MS)).toEqual([]);
    expect(alive(first)).toBe(true);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");

    // The one tab of a work item has no other pane to close.
    await openTabMenu(1);
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toEqual(["Rename…", "Close Pane"]);
    await press(TAB_MENU_SELECTOR, "Escape", 27);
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
    await pause(500, "the span in which the daemon would take closed panes off its lists");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Claude Code", "Shell 2"]);
    expect(alive(shell)).toBe(true);

    await openTabMenu(1);
    await pressTabMenuItem("Close Other Panes");
    await app.until(DIALOG_OPEN, "the dialog again");
    await app.click("#close-pane-confirm");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell"]);
    expect(await untilGone([shell], STATE_MS)).toEqual([]);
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
    await pause(500, "the span in which a close the dialog sent would reach the daemon");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);
    expect(alive(shell)).toBe(true);
    await closeFromElsewhere(pane);
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await untilGone([shell], STATE_MS)).toEqual([]);
  });

  /** Hands the daemon hooks' events for a pane, in the order given, each as the hook's own command does. */
  function tell(pane: number, ...events: Record<string, unknown>[]): void {
    for (const event of events) execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${String(pane)}\n${JSON.stringify(event)}` });
  }

  it("marks the tab of a pane beside whose finished session an agent it started works, and asks before a close of it that the agent ends, from the lists as they stand: where the agent ends while the dialog is open or while the button is held on the \"×\", and where one starts while it is held there (S5 and S9 of #2076)", async () => {
    const STARTS = { hook_event_name: "SubagentStart", agent_id: "a1", agent_type: "general-purpose" };
    /** The agent's end and that of the session's turn on its report, from which on nothing works. */
    const ENDS = [{ hook_event_name: "SubagentStop", agent_id: "a1", agent_type: "general-purpose" }, { hook_event_name: "Stop", background_tasks: [] }];
    const TAB = `document.querySelector("#tabs .tab:nth-child(2)")`;
    const CLOSE = "#tabs .tab:nth-child(2) .close";
    /** What the second tab shows and says: whether it carries the working mark, its tooltip and its name to a screen reader. */
    const SAYS = `(() => { const label = ${TAB}.querySelector(".label"); return [label.querySelector(".state-icon.working") !== null, label.getAttribute("title"), label.getAttribute("aria-label")]; })()`;
    /** The top of the words of the second tab's label. */
    const WORDS_TOP = `(() => { const words = document.createRange(); words.selectNodeContents(${TAB}.querySelector(".label").lastChild); return words.getBoundingClientRect().top; })()`;
    const SENTENCE = `document.getElementById("close-pane-sentence").textContent`;
    const WORKS = "An agent that Claude Code started is still working. Closing the pane ends that agent.";
    const ENDED = "The pane is no longer at work. Closing it ends its session.";
    const pane = await openPane("Claude Code");
    await app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the new pane's session as working");
    expect(await app.evaluate(SAYS)).toEqual([true, "Claude Code, Working", "Claude Code, Working"]);
    expect(await app.evaluate(`document.querySelector("#tabs .tab:nth-child(1) .state-icon")`)).toBeNull();

    // A line at work by an agent alone shows no age, and one whose session works does.
    tell(pane, STARTS, { hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] });
    const besideAgent = (): Promise<void> => app.until(`document.getElementById("strip-state").textContent === "Working"`, "the line at work by the agent alone");
    await besideAgent();
    expect(await app.evaluate(SAYS)).toEqual([true, "Claude Code, Working", "Claude Code, Working"]);

    const wordsTop = await app.evaluate<number>(WORDS_TOP);

    // The agent ends while the dialog is open, so the dialog says so.
    await app.click(CLOSE);
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    expect(await app.evaluate<string>(SENTENCE)).toBe(WORKS);
    tell(pane, ...ENDS);
    await app.until(`${SENTENCE} === ${JSON.stringify(ENDED)}`, "the dialog saying that the pane is no longer at work");
    expect(await app.evaluate(SAYS)).toEqual([false, null, null]);
    expect(await app.evaluate<number>(WORDS_TOP)).toBe(wordsTop);
    await app.click("#close-pane-cancel");
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed at Cancel");

    // The page notes the last lists it read, which it draws once the press has ended.
    await app.evaluate(LATE);
    const listed = `JSON.parse(window.__late.lists ?? '{"sessions":[]}').sessions.find((session) => session.id === ${String(pane)})`;
    /** Presses the tab's "×", tells the daemon the events while the button is held, lets go once the page has read the lists it moved to, and gives the tab as it stood until then. */
    const closeWhile = async (events: Record<string, unknown>[], works: boolean): Promise<unknown> => {
      await app.evaluate("void (window.__late.lists = null)");
      const press = await app.press(CLOSE);
      tell(pane, ...events);
      await app.until(`(${listed}) !== undefined && ((${listed}).agentWorks === true) === ${String(works)}`, `the page's lists with ${works ? "the" : "no"} agent at work`);
      await app.evaluate(FRAMES_PAST);
      const stood = await app.evaluate(SAYS);
      await press.release();
      await app.until(DIALOG_OPEN, "the dialog that asks before the close");
      return [stood, await app.evaluate<string>(SENTENCE)];
    };
    // An agent starts under the press, on a tab that carried no mark.
    expect(await closeWhile([STARTS], true)).toEqual([[false, null, null], WORKS]);
    await app.click("#close-pane-cancel");
    await app.until(`!(${DIALOG_OPEN}) && ${TAB}.querySelector(".state-icon.working") !== null`, "the dialog closed and the mark drawn");
    // The agent ends under the press, on a tab that still carried the mark.
    expect(await closeWhile(ENDS, false)).toEqual([[true, "Claude Code, Working", "Claude Code, Working"], ENDED]);
    await app.click("#close-pane-cancel");
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed at Cancel again");

    // "More tabs" says it of a tab out of sight.
    tell(pane, STARTS);
    await besideAgent();
    const shells = await overflowing(3);
    await app.click("#tabs-more");
    await app.until(`${TAB_MENU} !== null`, '"More tabs"\' menu');
    expect(await app.evaluate<string[]>(TAB_MENU_ITEMS)).toContain("Claude Code, Working");
    await press(TAB_MENU_SELECTOR, "Escape", 27);
    await app.until(`${TAB_MENU} === null`, "the menu closed at Escape");
    await closeTo(2, shells);

    await app.click(CLOSE);
    await app.until(DIALOG_OPEN, "the dialog a last time");
    await app.click("#close-pane-confirm");
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  /** Whether the dialog that renames a pane's tab is open. */
  const NAME_DIALOG_OPEN = `document.getElementById("pane-name-dialog")?.open === true`;
  /** What the delete dialog of the one work item names under "Running sessions that end", once it is open with as many lines as `count`. */
  async function deleteDialogSessions(count: number): Promise<string[]> {
    await app.click("#repositories [data-work-item]", { button: "right", pointerFirst: true });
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
    await app.type("#pane-name-field", "  build ");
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
    await press("#pane-name-field", "Backspace", 8);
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
    await app.type("#pane-name-field", "first");
    await app.click("#pane-name-submit");
    await app.until(`!(${NAME_DIALOG_OPEN})`, "the rename dialog closed once the daemon kept the first name");
    // The page delivers the event of that close at a frame after the dialog shows closed, and only then does the hold keep it.
    await app.until(`window.__heldClose === "held"`, "the close event of the first opening held in the page");
    // The dialog opens again, and sends its name, before the close event of the last opening comes.
    await openTabMenu(2);
    await pressTabMenuItem("Rename…");
    await app.until(NAME_DIALOG_OPEN, "the rename dialog again");
    await app.type("#pane-name-field", "second");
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
      await app.click(`${TAB_MENU_SELECTOR} [role="menuitemradio"][aria-label=${JSON.stringify(words)}]`, { pointerFirst: true });
      await app.until(`${TAB_MENU} === null`, `the tab's menu closed at the swatch ${words}`);
    };

    await openTabMenu(2);
    expect(await app.evaluate<string[][]>(SWATCHES)).toEqual([["Green", "false"], ["Blue", "false"], ["Pink", "false"], ["No colour", "true"]]);
    expect(await app.evaluate<string | null>(`document.activeElement?.textContent`)).toBe("Rename…");
    await press(TAB_MENU_SELECTOR, "ArrowDown", 40);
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

  it("lists the conversations the config folder keeps for the repository from the icon's button of the view's head, filters them by the words typed, sends the bring-in of the one picked, and says in the dialog why the daemon refused it, here that no `claude` stands to read its live listing (#61, S14, S8)", async () => {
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

  /** The panes' part of the strip, the element that scrolls, and "More tabs" at the strip's end. */
  const PART = `document.getElementById("tabs")`;
  const MORE = `document.getElementById("tabs-more")`;
  /** The box of the strip a person sees the panes' tabs in: the part's, within the strip's. */
  const SIGHT = `(() => { const part = ${PART}.getBoundingClientRect(); const strip = document.getElementById("tab-strip").getBoundingClientRect(); return { left: Math.max(part.left, strip.left), right: Math.min(part.right, strip.right) }; })()`;
  /**
   * Whether the element `inner` finds stands whole inside the box `box`, an
   * expression of the page, a pixel of slack at each edge: the part's scroll
   * width is a whole number of pixels, so at the end of its scroll the last
   * tab's edge can stand a fraction of a pixel past the part's.
   */
  const wholeIn = (inner: string, box: string): string => `(() => { const within = ${box}; const each = document.querySelector(${JSON.stringify(inner)})?.getBoundingClientRect(); return each !== undefined && each.width > 0 && each.left >= within.left - 1 && each.right <= within.right + 1; })()`;
  const FRONT_IN_VIEW = wholeIn("#tabs .tab.active", SIGHT);
  /** The labels of the panes' tabs that stand whole in sight, and of those that do not, in the strip's order. */
  const TABS_IN_SIGHT = `(() => { const sight = ${SIGHT}; return [...document.querySelectorAll("#tabs .tab")].filter((tab) => { const box = tab.getBoundingClientRect(); return box.left >= sight.left - 1 && box.right <= sight.right + 1; }).map((tab) => tab.querySelector(".label").textContent); })()`;
  const TABS_OUT_OF_SIGHT = `(() => { const sight = ${SIGHT}; return [...document.querySelectorAll("#tabs .tab")].filter((tab) => { const box = tab.getBoundingClientRect(); return !(box.left >= sight.left - 1 && box.right <= sight.right + 1); }).map((tab) => tab.querySelector(".label").textContent); })()`;
  /** The selector of the item of an open menu that holds the keyboard. */
  const MENU_ITEM_IN_FOCUS = `${TAB_MENU_SELECTOR} [role="menuitem"]:focus`;

  /** Opens shell panes in the view on screen until the panes' tabs overflow their part and "More tabs" is drawn, and `more` panes after that, and answers the panes it opened, in their tabs' order. */
  async function overflowing(more = 0): Promise<number[]> {
    const opened: number[] = [];
    while (await app.evaluate<boolean>(`${MORE}.hidden`)) {
      if (opened.length === 12) throw new Error(`twelve panes' tabs did not overflow their part: ${JSON.stringify(await app.evaluate(TABS))}`);
      opened.push(await openPane("Shell"));
    }
    for (let added = 0; added < more; added += 1) opened.push(await openPane("Shell"));
    return opened;
  }

  /** Closes panes from another client and waits until the view on screen draws `left` panes' tabs. */
  async function closeTo(left: number, panes: readonly number[]): Promise<void> {
    await closeFromElsewhere(...panes);
    await app.until(`${TABS}.length === ${left}`, `${left} panes' tabs`);
  }

  it("keeps the pane's tab in front inside the panes' part of the strip where their tabs overflow it: the part draws no scroll bar, so every tab is as high as the bar, a pane that comes in front and the pane in front of a view entered, from another screen or by a click on a notification while it stands on screen, have their tabs scrolled into view, a list the daemon sends keeps a person's own scroll, and a narrower strip scrolls the tab in front into view again (docs/design.md, \"A pane's tab\")", async () => {
    const opened = await overflowing(2);
    // The window opens at the app's own size (src/main/window-size.ts).
    expect(await app.evaluate<number>("outerWidth")).toBe(1440);
    expect(await app.evaluate<boolean>(`${PART}.scrollWidth > ${PART}.clientWidth`)).toBe(true);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe(`Shell ${opened.length + 1}`);
    await app.until(FRONT_IN_VIEW, "the tab of the pane that came in front inside the part");
    const heights = await app.evaluate<number[]>(`[document.getElementById("pane-bar").clientHeight, ...[...document.querySelectorAll("#tab-strip .tab")].map((tab) => tab.getBoundingClientRect().height)]`);
    expect(heights).toEqual(heights.map(() => 34));
    expect(await app.evaluate<string>(`getComputedStyle(${PART}).scrollbarWidth`)).toBe("none");

    // A person scrolls the part back to its start and leaves the view; the view entered again scrolls its pane's tab in front into sight.
    await app.evaluate(FRAMES_PAST);
    await app.until(`(${PART}.scrollLeft = 0, !${FRONT_IN_VIEW})`, "the part scrolled to its start");
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("work-item-view").hidden`, "the view left");
    await viewOf("Korean input");
    await app.until(FRONT_IN_VIEW, "the tab in front of the view entered inside the part");

    // A click on a notification enters the view that stands on screen, with the same pane in front: a Claude Code pane in front, whose turn ends while the window has no focus, and the click is the call of the handler the window gave the notification the page kept, as in ./notification-click.test.ts. The part, scrolled back to its start, keeps the pane's tab out of sight until the click, and the view entered scrolls it into sight (src/renderer/renderer.ts, `onNoticeClick`).
    const agent = await openPane("Claude Code");
    opened.push(agent);
    await app.until(`${TAB_IN_FRONT} === "Claude Code" && document.getElementById("strip-state").classList.contains("working")`, "the Claude Code pane in front, at work");
    // Its working mark makes the tab wider once the lists say that the pane is at work, after it was scrolled into sight (#2076).
    await app.until(`document.querySelector("#tabs .tab.active .label .state-icon.working") !== null && ${FRONT_IN_VIEW}`, "the tab of the Claude Code pane, with its working mark, inside the part");
    await app.evaluate(FRAMES_PAST);
    await app.until(`(${PART}.scrollLeft = 0, !${FRONT_IN_VIEW})`, "the part scrolled to its start before the notification");
    const kept = await app.evaluate<number>("window.__notifications.length");
    // The window raises the notification of a pane in front of it where it has no focus. A start in the background can leave the page with the system's focus, so the page is told it has none while the turn ends, and the hook's event is handed to the daemon as the hook's own command does.
    await app.evaluate("void (document.hasFocus = () => false)");
    try {
      execFileSync("/usr/bin/nc", ["-U", "-w", "2", "hooks.sock"], { cwd: join(app.userData, "run"), input: `${String(agent)}\n${JSON.stringify({ hook_event_name: "Stop" })}` });
      await app.until(`window.__notifications.length > ${String(kept)}`, "the notification of the turn's end");
    } finally {
      await app.evaluate("void delete document.hasFocus");
    }
    await app.evaluate(FRAMES_PAST);
    expect(await app.evaluate<[string | null, boolean]>(`[${TAB_IN_FRONT}, ${FRONT_IN_VIEW}]`)).toEqual(["Claude Code", false]);
    await app.evaluate(`window.__notifications[${String(kept)}].onclick()`);
    await app.until(FRONT_IN_VIEW, "the tab in front of the view entered while it stood on screen inside the part");

    // A person scrolls the part back to its start, and a list the daemon sends, here the first pane's new name, draws the strip again with the same tab in front: the scroll stays.
    await app.evaluate(FRAMES_PAST);
    await app.until(`(${PART}.scrollLeft = 0, !${FRONT_IN_VIEW})`, "the part scrolled to its start again");
    expect(await asSecondClient({ type: "setPane", requestId: 1, id: 1, name: "first" }, "done")).toEqual(expect.objectContaining({ type: "done" }));
    await app.until(`${TABS}[0] === "first"`, "the first pane's new name on its tab");
    await app.evaluate(FRAMES_PAST);
    expect(await app.evaluate<number>(`${PART}.scrollLeft`)).toBe(0);
    expect(await app.evaluate<boolean>(FRONT_IN_VIEW)).toBe(false);

    // The strip narrows as it does in a narrower window, and the tab in front, past the part's edge at the person's scroll, comes into its view again.
    const wide = await app.evaluate<number>(`${PART}.clientWidth`);
    await app.cdp("Emulation.setDeviceMetricsOverride", { width: 1340, height: 900, deviceScaleFactor: 0, mobile: false });
    try {
      await app.until(`${PART}.clientWidth < ${wide}`, "the part narrower");
      await app.until(FRONT_IN_VIEW, "the tab in front inside the narrower part");
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride");
    }
    await app.until(`${PART}.clientWidth === ${wide}`, "the part as wide as the window's own size leaves it");
    expect(await asSecondClient({ type: "setPane", requestId: 2, id: 1, name: null }, "done")).toEqual(expect.objectContaining({ type: "done" }));
    await closeTo(1, opened);
  });

  /** The work item whose records hold a cleared inspection, so its view shows the tabs "Inspection sheet", "Changes" and "Files", made with no pane at the first case that asks for it, on a branch of its own. */
  const STRIP = { title: "Strip of tabs", branch: "strip-of-tabs", records: "1797112110-strip-of-tabs" };
  let stripMade = false;
  /** The labels of every tab of the strip, the places' and the panes', in their order. */
  const STRIP_TABS = `[...document.querySelectorAll("#tab-strip .tab .label")].map((label) => label.textContent)`;
  /** The labels of the places' tabs and of "More tabs" that do not stand whole inside the strip. */
  const PLACES_CUT = `(() => { const strip = document.getElementById("tab-strip").getBoundingClientRect(); return [...document.querySelectorAll("#place-tabs .tab"), ${MORE}].filter((each) => { const box = each.getBoundingClientRect(); return !(box.width > 0 && box.left >= strip.left - 1 && box.right <= strip.right + 1); }).map((each) => each.querySelector(".label")?.textContent ?? each.getAttribute("aria-label")); })()`;

  /** Puts the view of the work item with an inspection in front, by its line in the sidebar, and waits for the sheet's tab. */
  async function stripView(): Promise<void> {
    if (!stripMade) {
      // The place for work records stands on the branch the work item takes up, cut from the repository's own.
      mkdirSync(join(repository.repo, "agentory"), { recursive: true });
      writeFileSync(join(repository.repo, "agentory", "README.md"), `${MARKER}\n`);
      git(repository.repo, "add", "agentory");
      git(repository.repo, "commit", "--quiet", "-m", "chore: add the place for work records");
      git(repository.repo, "branch", STRIP.branch);
      const base = git(repository.repo, "rev-parse", "HEAD").trim();
      const created = await asSecondClient({ type: "createWorkItem", requestId: 3, repo: repository.repo, title: STRIP.title, branch: STRIP.branch, cols: 80, rows: 24 }, "workItemCreated");
      const workItem = created.workItem as WorkItem | undefined;
      if (workItem === undefined) throw new Error(`the daemon made no work item: ${JSON.stringify(created)}`);
      commitInspection(workItem.worktree, { workItem: STRIP.records, branch: STRIP.branch, base });
      stripMade = true;
    }
    const id = await app.evaluate<string>(`[...document.querySelectorAll("#repositories [data-work-item]")].find((line) => line.textContent.includes(${JSON.stringify(STRIP.title)})).dataset.workItem`);
    await app.click(`#repositories [data-work-item="${id}"]`);
    await app.until(`document.getElementById("view-title").textContent === ${JSON.stringify(STRIP.title)} && document.querySelector("#place-tabs .tab.back")`, "the view of the work item with an inspection, with the sheet's tab");
  }

  it("holds every tab of a work item's view whole in its strip at the app's window size, the sheet's, Changes, Files and a pane's, with the sheet in front and in every theme and appearance, and the view's head holds \"Side by side\" and the buttons that open a pane, which the pane bar no longer holds (#1207)", async () => {
    await stripView();
    const pane = await openPane("Shell");
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the sheet in front");
    expect(await app.evaluate<string[]>(STRIP_TABS)).toEqual(["Inspection sheet", "Changes", "Files", "Shell"]);
    expect(await app.evaluate<number[]>(`["#pane-bar #side-by-side, #pane-bar #pane-buttons", "#view-header #side-by-side, #view-header #pane-buttons"].map((selector) => document.querySelectorAll(selector).length)`)).toEqual([0, 2]);
    const choose = (control: "theme" | "appearance", choice: string): Promise<void> =>
      app.evaluate(`(() => { const choices = document.getElementById(${JSON.stringify(control)}); choices.value = ${JSON.stringify(choice)}; choices.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    const [theme, appearance] = await app.evaluate<[string, string]>(`[document.getElementById("theme").value, document.getElementById("appearance").value]`);
    const cut: string[] = [];
    try {
      for (const eachTheme of THEMES) {
        for (const eachAppearance of APPEARANCES) {
          await choose("theme", eachTheme);
          await choose("appearance", eachAppearance);
          await app.until(`document.documentElement.dataset.theme === ${JSON.stringify(eachTheme)} && document.documentElement.dataset.appearance === ${JSON.stringify(eachAppearance)}`, `the window in ${eachTheme}, ${eachAppearance}`);
          await app.evaluate(FRAMES_PAST);
          const strip = `document.getElementById("tab-strip").getBoundingClientRect()`;
          for (const label of await app.evaluate<string[]>(`(() => { const strip = ${strip}; return [...document.querySelectorAll("#tab-strip .tab")].filter((tab) => { const box = tab.getBoundingClientRect(); return !(box.left >= strip.left - 1 && box.right <= strip.right + 1); }).map((tab) => tab.querySelector(".label").textContent); })()`)) cut.push(`${label} in ${eachTheme}, ${eachAppearance}`);
          if (!(await app.evaluate<boolean>(`${MORE}.hidden`))) cut.push(`"More tabs" drawn in ${eachTheme}, ${eachAppearance}`);
        }
      }
    } finally {
      await choose("theme", theme);
      await choose("appearance", appearance);
    }
    expect(cut).toEqual([]);
    await closeTo(0, [pane]);
  });

  it("keeps the panes' part of the strip at a person's scroll, with each pane's tab that stood in sight, when a place's tab comes in front by a press of its tab, of a commit's row or of \"Open file\", and the place's tab stands whole in sight (#1207)", async () => {
    await stripView();
    const opened = await overflowing();
    // A person scrolls the part to the middle of its scroll.
    await app.evaluate(FRAMES_PAST);
    await app.evaluate(`void (${PART}.scrollLeft = Math.floor((${PART}.scrollWidth - ${PART}.clientWidth) / 2))`);
    const scroll = await app.evaluate<number>(`${PART}.scrollLeft`);
    expect(scroll).toBeGreaterThan(0);
    const inSight = await app.evaluate<string[]>(TABS_IN_SIGHT);
    expect(inSight.length).toBeGreaterThan(0);
    const ways = [
      ["a press of the sheet's tab", "#place-tabs .tab.back .label", "back"],
      ["a press of a commit's row", "#view-detail section.commits .commit > .open", "changes"],
      ['a press of "Open file" on a changed file', "#view-detail section.files .file > button.quiet", "files"],
    ] as const;
    const after: unknown[] = [];
    for (const [way, selector, place] of ways) {
      // A row of the right column can stand under the column's fold, as a person then scrolls to it.
      await app.evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "nearest" })`);
      await app.click(selector);
      await app.until(`document.querySelector("#place-tabs .tab.${place}.active")`, `the place in front at ${way}`);
      await app.evaluate(FRAMES_PAST);
      after.push([way, await app.evaluate<number>(`${PART}.scrollLeft`), await app.evaluate<string[]>(TABS_IN_SIGHT), await app.evaluate<boolean>(wholeIn(`#place-tabs .tab.${place}`, `document.getElementById("tab-strip").getBoundingClientRect()`))]);
    }
    expect(after).toEqual(ways.map(([way]) => [way, scroll, inSight, true]));
    await closeTo(0, opened);
  });

  it('draws "More tabs" whole at the strip\'s end while the panes\' tabs overflow their part, and not while they fit; its press lists, in the strip\'s order, each pane\'s tab not whole in sight and no other, and an item\'s press puts that pane in front with its tab whole in sight and the keyboard in it, at the app\'s window size and in a narrower window, with no error in the page as "More tabs" comes and goes (#1207)', async () => {
    await stripView();
    // The page notes each error it raises, a resize observer's loop among them.
    await app.evaluate(`void (window.__stripErrors = [], window.addEventListener("error", (event) => window.__stripErrors.push(event.message)))`);
    const first = await openPane("Shell");
    expect(await app.evaluate<boolean>(`${MORE}.hidden`)).toBe(true);
    const opened = [first, ...(await overflowing(2))];
    expect(await app.evaluate<boolean>(`(() => { const strip = document.getElementById("tab-strip").getBoundingClientRect(); const more = ${MORE}.getBoundingClientRect(); return more.width > 0 && more.left >= strip.left && Math.abs(more.right - strip.right) <= 1; })()`)).toBe(true);
    const chosen: unknown[] = [];
    try {
      for (const width of [1440, 1300]) {
        if (width !== 1440) {
          await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(${width}, 900)`);
          await app.until(`innerWidth === ${width}`, `the window ${width} wide`);
        }
        await app.evaluate(FRAMES_PAST);
        await app.evaluate(`void (${PART}.scrollLeft = 0)`);
        const out = await app.evaluate<string[]>(TABS_OUT_OF_SIGHT);
        expect(out.length).toBeGreaterThan(1);
        await app.click("#tabs-more");
        await app.until(`${TAB_MENU} !== null`, '"More tabs"\' menu');
        const last = out[out.length - 1] as string;
        chosen.push([width, await app.evaluate<string | null>(`${TAB_MENU}.getAttribute("aria-label")`), await app.evaluate<string[]>(TAB_MENU_ITEMS)]);
        await pressTabMenuItem(last);
        await app.until(`${TAB_IN_FRONT} === ${JSON.stringify(last)} && ${FRONT_IN_VIEW} && ${PANE_HAS_KEYBOARD}`, `${last} in front, whole in sight, with the keyboard`);
        expect(chosen.at(-1)).toEqual([width, "More tabs", out]);
      }
      // A window wider than the app's size by a few pixels more than the panes' tabs pass the room the strip leaves them, "More tabs" not drawn, holds every pane's tab: "More tabs" is not drawn there, though no list came between, and at the app's size it is drawn again.
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1440, 900)`);
      await app.until("innerWidth === 1440", "the window at the app's own size");
      await app.evaluate(FRAMES_PAST);
      const past = await app.evaluate<number>(`(() => { const tabs = ${PART}.children; return tabs[tabs.length - 1].getBoundingClientRect().right - tabs[0].getBoundingClientRect().left - ${PART}.getBoundingClientRect().width - ${MORE}.getBoundingClientRect().width; })()`);
      const fits = 1440 + Math.ceil(past) + 4;
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(${fits}, 900)`);
      await app.until(`innerWidth === ${fits} && ${MORE}.hidden`, `"More tabs" gone in a window ${fits} wide, which holds every tab`);
      expect(await app.evaluate<string[]>(TABS_OUT_OF_SIGHT)).toEqual([]);
    } finally {
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1440, 900)`);
      await app.until("innerWidth === 1440", "the window at the app's own size");
    }
    await app.until(`!${MORE}.hidden`, '"More tabs" drawn again at the app\'s size');
    await closeTo(0, opened);
    expect(await app.evaluate<boolean>(`${MORE}.hidden`)).toBe(true);
    expect(await app.evaluate<string[]>("window.__stripErrors")).toEqual([]);
  });

  it('opens "More tabs"\' menu from the keyboard: Tab reaches it from the last tab\'s close mark, Return opens its menu with the keyboard on the first item, the arrow keys move and Return chooses, and Space opens it again, where Escape closes it and gives the keyboard back to "More tabs" (#1207)', async () => {
    await stripView();
    const opened = await overflowing(2);
    /** Puts the keyboard on the last tab's close mark, and sends Tab from it as a person's key arrives. */
    const tabToMore = async (): Promise<void> => {
      await app.evaluate(`document.querySelector("#tabs .tab:last-child .close").focus()`);
      await app.key("#tabs .tab:last-child .close", KEYS.Tab);
      await app.until(`document.activeElement === ${MORE}`, 'the keyboard on "More tabs"');
    };
    await tabToMore();
    await app.key("#tabs-more", KEYS.Enter);
    await app.until(`document.activeElement?.closest('${TAB_MENU_SELECTOR}')?.getAttribute("aria-label") === "More tabs"`, "the keyboard in \"More tabs\"' menu");
    const items = await app.evaluate<string[]>(TAB_MENU_ITEMS);
    expect(items.length).toBeGreaterThan(1);
    expect(await app.evaluate<string | null>("document.activeElement?.textContent")).toBe(items[0]);
    await press(TAB_MENU_SELECTOR, "ArrowDown", 40);
    expect(await app.evaluate<string | null>("document.activeElement?.textContent")).toBe(items[1]);
    await app.key(MENU_ITEM_IN_FOCUS, KEYS.Enter);
    await app.until(`${TAB_MENU} === null && ${TAB_IN_FRONT} === ${JSON.stringify(items[1])} && ${FRONT_IN_VIEW} && ${PANE_HAS_KEYBOARD}`, `${items[1] ?? ""} in front with the keyboard`);

    await tabToMore();
    await app.key("#tabs-more", KEYS.Space);
    await app.until(`${TAB_MENU} !== null && document.activeElement?.closest('${TAB_MENU_SELECTOR}') !== null`, "the menu open again with the keyboard in it");
    await press(TAB_MENU_SELECTOR, "Escape", 27);
    await app.until(`${TAB_MENU} === null && document.activeElement === ${MORE}`, 'the menu closed with the keyboard back on "More tabs"');
    await closeTo(0, opened);
  });

  it('acts on the panes the daemon lists at the press of an item of "More tabs"\' menu: an item whose pane another client closed while the menu stood open does nothing, so the place in front stays there, and another item still puts its pane in front (#1207)', async () => {
    await stripView();
    const panes = await overflowing(2);
    /** Opens "More tabs"' menu with the part scrolled to its start, and answers its items, each with its pane: a pane's tab is "Shell" and its place among the panes left. */
    const openMore = async (left: readonly number[]): Promise<{ label: string; pane: number }[]> => {
      await app.evaluate(`void (${PART}.scrollLeft = 0)`);
      await app.click("#tabs-more");
      await app.until(`${TAB_MENU} !== null`, '"More tabs"\' menu');
      return (await app.evaluate<string[]>(TAB_MENU_ITEMS)).map((label) => ({ label, pane: left[Number(label.replace("Shell ", "")) - 1] as number }));
    };
    let left = [...panes];
    await app.click("#place-tabs .tab.back .label");
    await app.until(`document.querySelector("#place-tabs .tab.back.active")`, "the sheet in front");
    const items = await openMore(left);
    expect(items.length).toBeGreaterThan(1);
    const gone = items[0] as { label: string; pane: number };
    left = left.filter((pane) => pane !== gone.pane);
    await closeTo(left.length, [gone.pane]);
    await pressTabMenuItem(gone.label);
    await app.evaluate(FRAMES_PAST);
    expect([await app.evaluate<number>(`${TABS}.length`), await app.evaluate<boolean>(`document.querySelector("#place-tabs .tab.back.active") !== null`), await app.evaluate<string | undefined>(TAB_IN_FRONT)]).toEqual([left.length, true, undefined]);

    const again = await openMore(left);
    const goneToo = again[0] as { label: string; pane: number };
    const kept = again[again.length - 1] as { label: string; pane: number };
    left = left.filter((pane) => pane !== goneToo.pane);
    await closeTo(left.length, [goneToo.pane]);
    await pressTabMenuItem(kept.label);
    // The kept pane's tab is numbered by its place among the panes left.
    const keptLabel = `Shell ${left.indexOf(kept.pane) + 1}`;
    await app.until(`${TAB_IN_FRONT} === ${JSON.stringify(keptLabel)} && ${FRONT_IN_VIEW}`, `${keptLabel} in front`);
    await closeTo(0, left);
  });

  it("scrolls the panes' part sideways at a wheel's vertical turn over it while their tabs overflow it, and at a sideways swipe, and moves nothing at a vertical turn while they fit, which keeps the turn for the page (#1207)", async () => {
    await stripView();
    const first = await openPane("Shell");
    // The page notes whether the strip kept the last wheel's turn from the page.
    await app.evaluate(`void document.addEventListener("wheel", (event) => { window.__wheelKept = event.defaultPrevented; }, { passive: true })`);
    /** Sends a wheel's turn over the middle of the part, as a person's mouse sends one, and lets the page draw it. */
    const turn = async (deltaX: number, deltaY: number): Promise<void> => {
      const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = ${PART}.getBoundingClientRect(); return { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + box.height / 2) }; })()`);
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", x: at.x, y: at.y });
      await app.rawInput("Input.dispatchMouseEvent", { type: "mouseWheel", x: at.x, y: at.y, deltaX, deltaY });
      await app.evaluate(FRAMES_PAST);
    };
    await turn(0, 100);
    expect(await app.evaluate<[number, number, boolean]>(`[${PART}.scrollLeft, document.getElementById("tab-strip").scrollLeft, window.__wheelKept]`)).toEqual([0, 0, false]);
    const opened = [first, ...(await overflowing())];
    await app.evaluate(`void (${PART}.scrollLeft = 0)`);
    await turn(0, 100);
    await app.until(`${PART}.scrollLeft > 0`, "the part scrolled sideways by a vertical turn");
    expect(await app.evaluate<boolean>("window.__wheelKept")).toBe(true);
    const turned = await app.evaluate<number>(`${PART}.scrollLeft`);
    await turn(-60, 0);
    await app.until(`${PART}.scrollLeft < ${turned}`, "the part scrolled back by a sideways swipe");
    await closeTo(0, opened);
  });

  it("keeps the window no narrower than its least width, where each place's tab, \"Files\" with its unsaved mark, and \"More tabs\" stand whole in the strip with each place in front, and each button of the view's head stands whole on a line of its own, as it does at a width between the least and the app's, where the title keeps its least width (docs/design.md, \"The layout's measures\")", async () => {
    await stripView();
    const opened = await overflowing();
    // An edit of a file in the Files tab, which marks its tab unsaved.
    const CONTENT = "#files .file-text .cm-content";
    await app.click("#place-tabs .tab.files .label");
    await app.click('#files .tree-row[data-path="README.md"]');
    await app.until(`document.querySelector("${CONTENT} .cm-line")`, "README.md drawn");
    await app.click(`${CONTENT} .cm-line`);
    await app.type(CONTENT, "x");
    await app.until(`document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the tab Files marked unsaved");
    const found: unknown[] = [];
    try {
      // Between the least width and the app's size, the title keeps its least width and the head's buttons take a line of their own.
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1300, 900)`);
      await app.until("innerWidth === 1300", "the window 1300 wide");
      await app.evaluate(FRAMES_PAST);
      found.push(await app.evaluate<unknown>(`(() => { const heading = document.getElementById("view-heading").getBoundingClientRect(); return { headingWhole: heading.width >= 160, ownLine: document.getElementById("view-actions").getBoundingClientRect().top >= heading.bottom }; })()`));
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1, 900)`);
      await app.until(`innerWidth === ${LEAST_WIDTH}`, "the window at its least width");
      expect(await app.evaluateMain<number[]>(`electron.BrowserWindow.getAllWindows()[0].getSize()`)).toEqual([LEAST_WIDTH, 900]);
      for (const place of ["back", "changes", "files"]) {
        await app.click(`#place-tabs .tab.${place} .label`);
        await app.until(`document.querySelector("#place-tabs .tab.${place}.active")`, `${place} in front`);
        await app.evaluate(FRAMES_PAST);
        found.push([place, await app.evaluate<string[]>(PLACES_CUT), await app.evaluate<boolean>(wholeIn("#place-tabs .tab.files .unsaved-mark", `document.getElementById("tab-strip").getBoundingClientRect()`)), await app.evaluate<boolean>(`${MORE}.hidden`)]);
      }
      found.push(
        await app.evaluate<unknown>(`(() => {
          const head = document.getElementById("view-header");
          const style = getComputedStyle(head);
          const box = head.getBoundingClientRect();
          const left = box.left + parseFloat(style.paddingLeft);
          const right = box.right - parseFloat(style.paddingRight);
          const cut = [...document.querySelectorAll("#view-actions button")].filter((button) => { const each = button.getBoundingClientRect(); return !(each.width > 0 && each.left >= left - 1 && each.right <= right + 1); }).map((button) => button.textContent || button.getAttribute("aria-label"));
          return { cut, ownLine: document.getElementById("view-actions").getBoundingClientRect().top >= document.getElementById("view-heading").getBoundingClientRect().bottom };
        })()`),
      );
    } finally {
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1440, 900)`);
      await app.until("innerWidth === 1440", "the window at the app's own size");
    }
    expect(found).toEqual([{ headingWhole: true, ownLine: true }, ...["back", "changes", "files"].map((place) => [place, [], true, false]), { cut: [], ownLine: true }]);
    // The edit is undone, so the tab "Files" holds no unsaved mark.
    await app.click("#place-tabs .tab.files .label");
    await app.click(`${CONTENT} .cm-line`);
    await app.key(CONTENT, { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: COMMAND });
    await app.until(`!document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the edit undone");
    await closeTo(0, opened);
  });

  // It stands last, since it ends the window the cases share.
  it("reads the window's least width again from the display it stands on when it moves and when a display is added, removed or changes its work area, and reads no display once the window is gone (docs/design.md, \"The layout's measures\")", async () => {
    const WINDOW = "electron.BrowserWindow.getAllWindows()[0]";
    const DISPLAY = "electron.screen.getPrimaryDisplay()";
    const moments = [
      ["a move", `${WINDOW}.emit("moved")`],
      ["a display added", `electron.screen.emit("display-added", {}, ${DISPLAY})`],
      ["a display removed", `electron.screen.emit("display-removed", {}, ${DISPLAY})`],
      ["a display's work area changed", `electron.screen.emit("display-metrics-changed", {}, ${DISPLAY}, ["workArea"])`],
    ];
    const read: unknown[] = [];
    // Each moment finds the minimum read before it, here 1 point, and reads it again from the display the window stands on: the least width, in a start in the background (src/main/window-size.ts, `leastWidth`).
    for (const [moment, emit] of moments) read.push([moment, await app.evaluateMain<number>(`(${WINDOW}.setMinimumSize(1, 0), ${emit}, ${WINDOW}.getMinimumSize()[0])`)]);
    expect(read).toEqual(moments.map(([moment]) => [moment, LEAST_WIDTH]));

    // A window gone leaves the displays: each change of them after it reads no window. The changes are made as the window's close is told, after the app's own listeners of the close, since the app begins to quit once its last window is gone. A change that read the window gone would throw, and the answer names the change.
    const after = await app.evaluateMain<string[]>(`new Promise((resolve) => {
      const win = ${WINDOW};
      const changes = [${moments
        .slice(1)
        .map(([moment, emit]) => `[${JSON.stringify(moment)}, () => ${emit}]`)
        .join(", ")}];
      win.once("closed", () => resolve(changes.map(([moment, change]) => { try { change(); return moment + " read no window"; } catch (error) { return moment + " threw: " + String(error); } })));
      win.destroy();
    })`);
    expect(after).toEqual(moments.slice(1).map(([moment]) => `${moment} read no window`));
  });
});
