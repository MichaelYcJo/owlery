// layer: app
// What a terminal pane and the window around it do for a person, read in the
// built app: the window stays on its own page, the menu leaves the page its
// keys, the Command key with W closes the pane in front, a pane whose
// session is working asks before it closes and gives the pane the keyboard
// back at "Cancel" and at Escape, a failed read of the keyboard names where
// it was (./keyboard-trail.ts), a file dropped on a pane types
// its path, Shift+Enter sends a line feed, the Settings dialog keeps each
// stage's default model in the daemon and closes at the answers of a Save
// that the close event of its last opening came after, the left arrow, the
// right arrow and Backspace with the Command key are the editing keys of
// macOS, and a paste
// of an image hands the pane a file's path while Control+V stays the
// program's. The cases of a tab's menu, of the links a pane printed, of a
// pane's menu with the history it reads, and of the find bar stand in
// pane-tabs.test.ts, pane-links.test.ts, pane-menu.test.ts and
// find-bar.test.ts.
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { alive, untilGone } from "./built-app";
import { pause, STATE_MS, until } from "./waits";
import { KEYS } from "./built-app-presses";
import { installKeyboardTrail, keyboardReport, readKeyboard, untilCloseDelivered } from "./keyboard-trail";
import { Received } from "./korean-pane";
import {
  app,
  CARD_SHOWN,
  closeFromElsewhere,
  command,
  COMMAND,
  DIALOG_OPEN,
  enter,
  handedBeforeKey,
  holdCloseUntilSent,
  OPTION,
  openPane,
  PANE_HAS_KEYBOARD,
  PANE_IN_FRONT,
  pasted,
  pidOf,
  press,
  pressMenuItem,
  received,
  receivedFile,
  repository,
  SCREEN_IN_FRONT,
  SETTINGS_OPEN,
  SHIFT,
  startApp,
  TAB_IN_FRONT,
  TABS,
  untilReplayDrawn,
} from "./terminal-pane";

/** One entry of the application menu, as Electron built it. */
interface Built {
  /** The labels from the menu bar down to the entry. */
  path: string;
  role: string;
  accelerator: string;
}

/** An accelerator's key and its modifier keys, the names Electron takes for the Command key as one. */
function keyOf(accelerator: string): { key: string; modifiers: string[] } {
  const parts = accelerator.split("+");
  const modifiers = parts.slice(0, -1).map((part) => (["command", "cmd", "commandorcontrol", "cmdorctrl"].includes(part.toLowerCase()) ? "command" : part.toLowerCase()));
  return { key: (parts.at(-1) ?? "").toUpperCase(), modifiers: modifiers.sort() };
}

describe("a terminal pane's basics in the built app", () => {
  startApp();

  /** Puts the one work item's view in front from another screen, by its line in the sidebar. */
  async function openView(): Promise<void> {
    await app.click("#repositories [data-work-item]");
    try {
      await app.until(`!document.getElementById("work-item-view").hidden && ${PANE_HAS_KEYBOARD}`, "the work item's view with the keyboard in its pane");
    } catch (error) {
      const found = await app.evaluate<string>(`JSON.stringify({ front: ${SCREEN_IN_FRONT}, tabs: ${TABS}, active: document.activeElement?.outerHTML.slice(0, 200), items: document.querySelectorAll("#repositories [data-work-item]").length, status: document.getElementById("status").textContent })`);
      throw new Error(`${(error as Error).message}; the page holds ${found}`);
    }
  }

  it("has a menu that leaves the page its keys, and closes the window on Shift+Command+W", async () => {
    const built = await app.evaluateMain<Built[] | null>(`(() => {
      const walk = (menu, above) => menu.items.flatMap((item) => [
        { path: [...above, item.label].join(" / "), role: item.role ?? "", accelerator: item.accelerator ?? "" },
        ...(item.submenu ? walk(item.submenu, [...above, item.label]) : []),
      ]);
      const menu = electron.Menu.getApplicationMenu();
      return menu ? walk(menu, []) : null;
    })()`);
    expect(built, "the app has no application menu").not.toBeNull();
    const entries = built as Built[];
    // The keys the page reads with the Command key (src/renderer/view/lists.ts, `commandKey`), G with the Shift key as well among them, and the three a pane reads with it (`paneKey`). A menu entry on one of them takes the key before the page sees it.
    const taken = entries.filter(({ accelerator }) => {
      const { key, modifiers } = keyOf(accelerator);
      return (["K", "N", "W", "F", "G", "LEFT", "RIGHT", "BACKSPACE"].includes(key) && modifiers.join("+") === "command") || (key === "G" && modifiers.join("+") === "command+shift");
    });
    expect(taken.map(({ path, accelerator }) => `${path}: ${accelerator}`)).toEqual([]);
    const closeWindow = entries.find(({ path }) => path === "File / Close Window");
    expect(closeWindow?.role).toBe("close");
    expect(keyOf(closeWindow?.accelerator ?? "")).toEqual({ key: "W", modifiers: ["command", "shift"] });
    const roles = entries.map(({ role }) => role);
    expect(roles).toEqual(expect.arrayContaining(["copy", "paste", "quit"]));
    if (process.platform === "darwin") expect(entries.map(({ path }) => path)).toEqual(expect.arrayContaining(["Owlery / About Owlery", "Owlery / Hide Owlery", "Owlery / Quit Owlery"]));
  });

  it("opens no window the page asks for", async () => {
    const other = join(repository.base, "other.html");
    writeFileSync(other, "<title>not Owlery</title>");
    const opened = await app.evaluate<boolean>(`window.open(${JSON.stringify(pathToFileURL(other).href)}) !== null`);
    expect(opened).toBe(false);
    // A wait that measures time on purpose: its fact is that no window opens, and a window that opened is listed a moment after the call.
    await pause(500, "the moment after which a window the call opened is listed");
    expect(await app.pages()).toHaveLength(1);
  });

  it("stays on its own page where the page asks to leave, and loads again where the page reloads", async () => {
    const own = await app.evaluate<string>("location.href");
    const other = join(repository.base, "other.html");
    writeFileSync(other, "<title>not Owlery</title>");
    await app.evaluate(`void (location.href = ${JSON.stringify(pathToFileURL(other).href)})`);
    // A wait that measures time on purpose: its fact is that the page stays, and a navigation that is let through has replaced the page by then.
    await pause(1_000, "the span in which a navigation let through replaces the page");
    expect(await app.evaluate<string>("location.href")).toBe(own);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell"]);

    // The reload is one the page asks for, which the window's guard lets through, and it returns once the new page has loaded.
    await app.reload(`${SCREEN_IN_FRONT} !== undefined`, "the page loaded again, with a screen in front");
    // A page that loaded shows no card of a link before the pointer rested on one.
    expect(await app.evaluate<boolean>(CARD_SHOWN)).toBe(false);
    expect(await app.evaluate<string>("location.href")).toBe(own);
    expect(await app.pages()).toEqual([own]);
  });

  it("does nothing on Command+W where no pane is in front, and keeps the window", async () => {
    // The pane was in front in the view, and is in front of nothing once the view is left.
    await openView();
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false`, "the inbox screen");
    const pid = await pidOf(1);
    await command("W");
    // A wait that measures time on purpose: its fact is that the key closes nothing, and a close it started would have reached the daemon and the window by then.
    await pause(500, "the span in which a close the key started reaches the daemon and the window");
    expect(await app.pages()).toHaveLength(1);
    expect(await app.evaluate<string | undefined>(SCREEN_IN_FRONT)).toBe("inbox-screen");
    expect(alive(pid)).toBe(true);
    await openView();
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell"]);
  });

  it('closes a shell pane at the first press of its "×", and asks nothing', async () => {
    const pane = await openPane("Shell");
    const pid = await pidOf(pane);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell 1", "Shell 2"]);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 2");
    await app.click("#tabs .tab.active .close");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    expect(await untilGone([pid], STATE_MS)).toEqual([]);
  });

  it("closes the pane in front on Command+W, puts the other pane in front and keeps the window", async () => {
    const first = await pidOf(1);
    const pane = await openPane("Shell");
    const pid = await pidOf(pane);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 2");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    await command("W");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await untilGone([pid], STATE_MS)).toEqual([]);
    expect(alive(first)).toBe(true);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
    expect(await app.pages()).toHaveLength(1);
  });

  it("asks before a pane whose session is working closes, and closes it only on \"Close pane\"", async () => {
    await openPane("Claude Code");
    await app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the new pane's session as working");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell", "Claude Code"]);
    const sentence = `document.getElementById("close-pane-sentence")?.textContent`;
    const hasKeyboard = (id: string): Promise<boolean> => app.evaluate<boolean>(`document.activeElement === document.getElementById(${JSON.stringify(id)})`);

    await app.click("#tabs .tab.active .close");
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    expect(await app.evaluate<string>(sentence)).toBe("Claude Code is working. Closing the pane ends its session.");
    expect(await hasKeyboard("close-pane-cancel")).toBe(true);
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell", "Claude Code"]);

    // The trail stands before the press, and a failed read of the keyboard names where it was (./keyboard-trail.ts).
    await installKeyboardTrail(app, "close-pane-dialog");
    await app.click("#close-pane-cancel");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    // The dialog gives the keyboard back to the control that opened it, and the listener of its close event, which the page delivers at a later frame, hands it to the pane (#653).
    await untilCloseDelivered(app, "Cancel");
    // A wait that measures time on purpose: its fact is that Cancel closes nothing, and the daemon would have taken the pane off its lists by then.
    await pause(500, "the span in which the daemon would take a closed pane off its lists");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell", "Claude Code"]);
    await readKeyboard(app, PANE_HAS_KEYBOARD, "in the pane after Cancel");

    await command("W");
    await app.until(DIALOG_OPEN, "the dialog again, at Command+W");
    expect(await hasKeyboard("close-pane-cancel")).toBe(true);
    // While the dialog is open the window reads none of its keys: N with the Command key would open the "New work item" form over it.
    await command("N");
    // A wait that measures time on purpose: its fact is that the form does not open, and the window opens it within this moment where it reads the key.
    await pause(300, "the moment in which the window opens the form where it reads the key");
    expect(await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)).toBe(false);
    await installKeyboardTrail(app, "close-pane-dialog");
    await app.key("#close-pane-dialog", KEYS.Escape);
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed at Escape");
    await untilCloseDelivered(app, "Escape");
    // A wait that measures time on purpose: its fact is that Escape closes no pane, and the daemon would have taken the pane off its lists by then.
    await pause(500, "the span in which the daemon would take a closed pane off its lists");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell", "Claude Code"]);
    await readKeyboard(app, PANE_HAS_KEYBOARD, "in the pane after Escape");

    await command("W");
    await app.until(DIALOG_OPEN, "the dialog a third time");
    await app.click("#close-pane-confirm");
    await app.until(`${TABS}.length === 1`, "one tab");
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell"]);
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("names where the keyboard was in the failure of a read of it, after a Cancel whose close event the page has not delivered (issue #653)", async () => {
    await openPane("Claude Code");
    await app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the new pane's session as working");
    await command("W");
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    // The hold stands before the trail, so that the trail sees the close event where it was delivered, and not where the hold keeps it.
    await holdCloseUntilSent("close-pane-dialog", "never sent");
    await installKeyboardTrail(app, "close-pane-dialog");
    // The close event of another dialog is not the dialog's.
    await app.evaluate(`void (() => { const other = document.createElement("dialog"); other.id = "other-dialog"; document.body.append(other); other.dispatchEvent(new Event("close")); other.remove(); })()`);
    await app.click("#close-pane-cancel");
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed at Cancel");
    await app.until(`window.__heldClose === "held"`, "the close event of the dialog held in the page");
    // The page's own close of a dialog gives the pane the keyboard before the close event arrives, as the trail of this run showed, so the case takes the keyboard off the pane by hand: a read that fails is what the report is for.
    await app.evaluate(`void document.activeElement.blur()`);
    const failure = await readKeyboard(app, PANE_HAS_KEYBOARD, "in the pane after Cancel").then(
      () => "",
      (error: Error) => error.message,
    );
    // Each field of the report, in the words of ./keyboard-trail.ts: the holder named as the harness names an element, the window's focus and visibility, the focus at the app's start, the close event, the press, and each move of the keyboard.
    expect(failure).toMatch(/^the keyboard was not in the pane after Cancel; the keyboard is on body saying "[^"]*"; /);
    expect(failure).toMatch(/; document\.hasFocus\(\) (?:true|false); visibilityState (?:visible|hidden); window had focus at start: (?:true|false); /);
    expect(failure).toContain("; the dialog's close event had not reached the page; a press reached the page; focus moves since the press: ");
    // The Cancel button gives the keyboard up and the pane takes it at the close, and the blur of the case takes it off the pane.
    expect(failure).toMatch(/focus moves since the press: focusout button#close-pane-cancel\S* saying "Cancel" at -?\d+ ms; focusin textarea\.xterm-helper-textarea at -?\d+ ms; focusout textarea\.xterm-helper-textarea at -?\d+ ms$/);
    expect(await keyboardReport(app)).toBe(failure.slice("the keyboard was not in the pane after Cancel; ".length));
    // The event reaches the page: the trail answers when, and the pane has the keyboard that the close hands it.
    await app.evaluate(`void document.getElementById("close-pane-dialog").dispatchEvent(new Event("close"))`);
    expect(await keyboardReport(app)).toMatch(/; the dialog's close event reached the page at -?\d+ ms from the press; /);
    await readKeyboard(app, PANE_HAS_KEYBOARD, "in the pane at the close event");
    // A press of Escape counts as the press too, and a page with no trail says so.
    await command("W");
    await app.until(DIALOG_OPEN, "the dialog again, at Command+W");
    await installKeyboardTrail(app, "close-pane-dialog");
    expect(await keyboardReport(app)).toContain("; no press reached the page; ");
    await app.key("#close-pane-dialog", KEYS.Escape);
    await app.until(`!(${DIALOG_OPEN})`, "the dialog closed at Escape");
    expect(await keyboardReport(app)).toContain("; a press reached the page; ");
    await app.evaluate(`void (window.__keyboardTrail.stop(), delete window.__keyboardTrail)`);
    expect(await keyboardReport(app)).toMatch(/^the keyboard is on .+; document\.hasFocus\(\) (?:true|false); visibilityState (?:visible|hidden); window had focus at start: (?:true|false); no keyboard trail stands in the page$/);
    await command("W");
    await app.until(DIALOG_OPEN, "the dialog a third time");
    await app.click("#close-pane-confirm");
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("names the pane by its tab's label, and closes the dialog where its pane is gone while it asks", async () => {
    // The strip reads the newest live pane of a kind that reports state, which is the pane just opened (src/renderer/view/line.ts, `lineSession`).
    const working = (): Promise<void> => app.until(`document.getElementById("strip-state").textContent.startsWith("Working")`, "the newest pane's session as working");
    const first = await openPane("Claude Code");
    await working();
    const second = await openPane("Claude Code");
    await working();
    // Two panes of one kind, so each tab's label carries its place and differs from the kind's label (src/renderer/view/words.ts, `tabLabel`).
    expect(await app.evaluate<string[]>(TABS)).toEqual(["Shell", "Claude Code 1", "Claude Code 2"]);
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Claude Code 2");
    await command("W");
    await app.until(DIALOG_OPEN, "the dialog that asks before the close");
    expect(await app.evaluate<string>(`document.getElementById("close-pane-sentence")?.textContent`)).toBe("Claude Code 2 is working. Closing the pane ends its session.");
    await closeFromElsewhere(second);
    await app.until(`${TABS}.length === 2`, "two tabs");
    expect(await app.evaluate<boolean>(DIALOG_OPEN)).toBe(false);
    await closeFromElsewhere(first);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  // The cases below read the first pane, which is the one tab, in front, with the keyboard.

  /** The bytes the first pane's process was handed, in hex, in the moment after something that should hand it none, where what it would hand comes through the main process, as the path of a pasted image does. A path the main process answers with arrives in less. */
  async function handedMeanwhile(): Promise<string> {
    // A wait that measures time on purpose: its fact is that no byte arrives within it, and a byte that came through the main process has no order with a key the case sends.
    await pause(500, "the span in which a byte through the main process would arrive");
    return (await received.next(0)).toString("hex");
  }

  /** Drops files on the element an expression of the page gives, as a drag from another app arrives: it enters, it is over the element, and it is dropped. */
  async function drop(element: string, files: string[]): Promise<void> {
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = (${element}).getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    // The mask's 1 is a copy, the one thing a drag of files from another app allows.
    const data = { items: [], files, dragOperationsMask: 1 };
    // A drag is sent as the page stands: the press's wait has no drag of its own.
    for (const type of ["dragEnter", "dragOver", "drop"]) await app.rawInput("Input.dispatchDragEvent", { type, ...at, data });
  }

  it("sends a line feed for Shift+Enter, and what the terminal sends for Enter and for Option+Enter", async () => {
    // The case before closed the pane in front, and the first pane came back onto the stage.
    await untilReplayDrawn();
    await received.next(0);
    await enter(SHIFT);
    expect((await received.next(1)).toString("hex")).toBe("0a");
    // The press is the window's whole: the field the terminal types in took no line break of its own.
    expect(await app.evaluate<string>(`document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea").value`)).toBe("");
    await enter(0);
    expect((await received.next(1)).toString("hex")).toBe("0d");
    await enter(OPTION);
    expect((await received.next(2)).toString("hex")).toBe("1b0d");
  });

  it("types the path of a file dropped on a pane, gives that pane the keyboard, and stays on its own page", async () => {
    const own = await app.evaluate<string>("location.href");
    // The temporary folder's own path holds nothing a shell reads, so the name alone is escaped.
    expect(repository.base).toMatch(/^[A-Za-z0-9/._-]+$/);
    const file = join(repository.base, "shot 한 it's.png");
    writeFileSync(file, "");
    // The drop is a paste, and arrives in brackets once the replay has set the mode the pane's program asked for.
    await untilReplayDrawn();
    await received.next(0);
    await app.evaluate("document.activeElement.blur()");
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(false);
    await drop(`document.querySelector("#stage .pane:not([hidden])")`, [file]);
    const text = pasted(`${repository.base}/shot\\ 한\\ it\\'s.png `);
    expect((await received.next(Buffer.byteLength(text))).toString("utf8")).toBe(text);
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);
    expect(await app.pages()).toEqual([own]);
  });

  it("types two dropped files' paths into the pane that took the drop, and puts that pane in front of the one that was", async () => {
    const files = [join(repository.base, "one.png"), join(repository.base, "two.png")];
    for (const file of files) writeFileSync(file, "");
    const second = await openPane("Shell");
    await pidOf(second);
    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
    await app.until(`document.activeElement?.classList.contains("xterm-helper-textarea")`, "the keyboard in the pane in front");
    expect(await app.evaluate<string>(TAB_IN_FRONT)).toBe("Shell 2");
    // The tile of the pane that is not in front: the one without the keyboard. "Side by side" brought the first pane back onto the stage there.
    const notInFront = `[...document.querySelectorAll("#stage .pane:not([hidden])")].find((tile) => !tile.contains(document.activeElement))`;
    await untilReplayDrawn(notInFront);
    await received.next(0);
    await drop(notInFront, files);
    const text = pasted(`${files[0]} ${files[1]} `);
    expect((await received.next(Buffer.byteLength(text))).toString("utf8")).toBe(text);
    expect(readFileSync(`${receivedFile}-${second}`, "utf8")).toBe("");
    await app.until(`${TAB_IN_FRONT} === "Shell 1"`, "the pane that took the drop in front");
    await app.click("#side-by-side");
    await closeFromElsewhere(second);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });

  it("types nothing, not an empty paste either, where the one file dropped has a control character in its name", async () => {
    const file = join(repository.base, "a\tb.png");
    writeFileSync(file, "");
    // The case before closed the pane in front, and the first pane came back onto the stage, whose screen sends it nothing, a paste or the key after the drop, until the replay is drawn.
    await untilReplayDrawn();
    await received.next(0);
    await drop(`document.querySelector("#stage .pane:not([hidden])")`, [file]);
    // The drop gave the pane the keyboard, so the key after it goes there. The pane's `drop` listener of `takesDrops` would paste the path within its own handler, so a paste would come before that key.
    expect(await handedBeforeKey()).toBe("");
  });

  it("takes no drag that carries a text and no file", async () => {
    await received.next(0);
    await app.evaluate("document.activeElement.blur()");
    const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = document.querySelector("#stage .pane:not([hidden])").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    const data = { items: [{ mimeType: "text/plain", data: "dragged text" }], dragOperationsMask: 1 };
    // A drag is sent as the page stands: the press's wait has no drag of its own.
    for (const type of ["dragEnter", "dragOver", "drop"]) await app.rawInput("Input.dispatchDragEvent", { type, ...at, data });
    // A pane that took the drop would have taken the keyboard.
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(false);
    await app.click("#stage .pane:not([hidden])");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane, at a click");
    // The click hands the pane's process nothing, so a byte before the key after it is the drag's. The cut rests on the pane's `drop` listener of `takesDrops`, which pastes within that listener, so a paste the drag made would come before that key.
    expect(await handedBeforeKey()).toBe("");
  });

  it("types nothing where a file is dropped outside a pane", async () => {
    const file = join(repository.base, "elsewhere.png");
    writeFileSync(file, "");
    await received.next(0);
    await drop(`document.getElementById("view-title")`, [file]);
    // The cut rests on `takesDrops`, whose `drop` listener on a pane pastes a dropped file's path within that listener, so a paste the drop made would come before the key after it.
    expect(await handedBeforeKey()).toBe("");
    expect(await app.pages()).toHaveLength(1);
  });

  /** The Settings dialog's rows of the stages as the page draws them: each row's name, the option its menu stands on, the menu's options and whether "Use the default" is enabled. */
  const stageRows = (): Promise<[string, string, string[], boolean][]> =>
    app.evaluate(`[...document.querySelectorAll("#app-settings-stages .stage")].map((row) => { const menu = row.querySelector("select"); return [row.querySelector("label").textContent, menu.options[menu.selectedIndex]?.textContent ?? "", [...menu.options].map((option) => option.textContent), !row.querySelector("button").disabled]; })`);
  /** Chooses an option of a stage's menu, by its value, as a person's choice does. */
  const chooseModel = (stage: string, value: string): Promise<void> =>
    app.evaluate(`void (() => { const menu = document.querySelector('#app-settings-stages [data-stage="${stage}"] select'); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change")); })()`);
  /** Opens the Settings dialog from the application menu, and waits until its rows are drawn. */
  async function openStageModels(): Promise<void> {
    await app.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
    await app.until(`${SETTINGS_OPEN} && document.querySelectorAll("#app-settings-stages .stage").length === ${ROLE_STAGES.length}`, "the Settings dialog with a row for each stage");
  }
  /** What `stage-models.json` of the daemon's run folder holds, or null where it stands nowhere. */
  const keptModels = (): unknown => {
    const file = join(app.userData, "run", "stage-models.json");
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  };

  /**
   * Waits as `BuiltApp.until` does on what the Save's answer does to the dialog, and where the wait runs out says the Save's state too: what `stage-models.json`
   * holds, which the daemon writes before it answers, so a request it took shows there and one it never took does not; the dialog's refusal line; and whether
   * Save is disabled. A failed wait then tells a request the daemon never took from an answer the window never drew (issue #636).
   */
  async function untilSaveAnswers(expression: string, what: string): Promise<void> {
    try {
      await app.until(expression, what);
    } catch (error) {
      const kept = ((): string => {
        try {
          return JSON.stringify(keptModels());
        } catch (reading) {
          return `unreadable (${(reading as Error).message})`;
        }
      })();
      const dialog = await app
        .evaluate<{ refusal: string | null; disabled: boolean | null }>(`({ refusal: document.getElementById("app-settings-error")?.textContent ?? null, disabled: document.getElementById("app-settings-submit")?.disabled ?? null })`)
        .catch(() => undefined);
      const state = dialog === undefined ? "the dialog could not be read" : `the refusal line reads ${JSON.stringify(dialog.refusal)} and Save is ${dialog.disabled === null ? "not drawn" : dialog.disabled ? "disabled" : "enabled"}`;
      throw new Error(`${(error as Error).message}; stage-models.json holds ${kept}, ${state}`, { cause: error });
    }
  }

  it("shows a row for each stage under the editor in the Settings dialog, on the model in force, and keeps at Save what the person chose and what they returned to the default in the daemon, which a refused request leaves the dialog open over (scenario 10)", async () => {
    const choices = ["Fable", "Opus", "Sonnet", "Haiku"];
    await openStageModels();
    expect(await stageRows()).toEqual([
      ["Frames", "Opus", choices, false],
      ["Builds", "Opus", choices, false],
      ["Review rounds", "Opus", choices, false],
      ["Fix passes", "Opus", choices, false],
      ["Inspection", "Opus", choices, false],
      ["Judgments between rounds", "Opus", choices, false],
      ["Release settles", "Opus", choices, false],
    ]);
    expect(await app.evaluate<string>(`document.getElementById("app-settings-stages-says").textContent`)).toBe("Each stage runs on the model set here, and on the Owl Chain's own, Opus, where none is set. A lowest and a highest keep a stage between them, and the orchestrator chooses inside them with no question. A work item's routing can still choose any model for any of its stages.");
    // A choice enables "Use the default" beside it at once, and a Save keeps it in the daemon and closes the dialog.
    await chooseModel("round", "sonnet");
    expect((await stageRows())[2]).toEqual(["Review rounds", "Sonnet", choices, true]);
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    // The daemon writes the file before it answers, and the dialog closes at the answer.
    expect(keptModels()).toEqual({ round: "sonnet" });

    // The dialog opens on the daemon's default; "Use the default" moves the menu to the workflow's model and disables itself, and a Save keeps both rows' changes.
    await openStageModels();
    expect((await stageRows()).map(([label, on, , use]) => [label, on, use])).toEqual([
      ["Frames", "Opus", false],
      ["Builds", "Opus", false],
      ["Review rounds", "Sonnet", true],
      ["Fix passes", "Opus", false],
      ["Inspection", "Opus", false],
      ["Judgments between rounds", "Opus", false],
      ["Release settles", "Opus", false],
    ]);
    await app.click('#app-settings-stages [data-stage="round"] button');
    expect((await stageRows())[2]).toEqual(["Review rounds", "Opus", choices, false]);
    await chooseModel("inspection", "fable");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    expect(keptModels()).toEqual({ inspection: "fable" });

    // A model the daemon does not take is refused in its words, and the dialog stays open on it.
    await openStageModels();
    await app.evaluate(`void document.querySelector('#app-settings-stages [data-stage="fix-pass"] select').add(new Option("gpt", "gpt"))`);
    await chooseModel("fix-pass", "gpt");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`document.getElementById("app-settings-error").textContent !== ""`, "the daemon's refusal in the Settings dialog");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-error").textContent`)).toBe('A stage runs on fable, opus, sonnet or haiku, and "gpt" is none of them.');
    expect(await app.evaluate<boolean>(SETTINGS_OPEN)).toBe(true);
    expect(await app.evaluate<boolean>(`document.getElementById("app-settings-submit").disabled`)).toBe(false);
    expect(keptModels()).toEqual({ inspection: "fable" });
    await app.click("#app-settings-cancel");
    await app.until(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Cancel");
  });

  it("closes the Settings dialog at the daemon's answers to a Save sent before the page delivered the close event of the last opening (issue #672)", async () => {
    // The case before left the inspection on Fable, and no other stage with a default.
    const late = await holdCloseUntilSent("app-settings-dialog", "setStageModel");
    await openStageModels();
    await chooseModel("round", "sonnet");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    // The page delivers the event of that close at a frame after the dialog shows closed, and only then does the hold keep it.
    await app.until(`window.__heldClose === "held"`, "the close event of the first opening held in the page");
    // The dialog opens again, and its Save sends two requests, before the close event of the last opening comes.
    await openStageModels();
    await app.click('#app-settings-stages [data-stage="round"] button');
    await chooseModel("inspection", "haiku");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at the Save sent before the late close event");
    expect(await late.delivered()).toBe("open");
    expect(keptModels()).toEqual({ inspection: "haiku" });
  });

  /** The menus of each stage's range as the page draws them: the option each stands on, by the stage's row. */
  const rangeRows = (): Promise<[string, string, string][]> =>
    app.evaluate(`[...document.querySelectorAll("#app-settings-stages .stage")].map((row) => { const end = (name) => { const menu = row.querySelector("#app-settings-" + row.dataset.stage + "-" + name); return menu === null ? "none" : menu.options[menu.selectedIndex]?.textContent ?? ""; }; return [row.dataset.stage, end("lowest"), end("highest")]; })`);
  /** Chooses an option of a menu of a stage's range, by its value, as a person's choice does. */
  const chooseEnd = (stage: string, end: "lowest" | "highest", value: string): Promise<void> =>
    app.evaluate(`void (() => { const menu = document.getElementById("app-settings-${stage}-${end}"); menu.value = ${JSON.stringify(value)}; menu.dispatchEvent(new Event("change")); })()`);
  /** What `stage-ranges.json` of the daemon's run folder holds, or null where it stands nowhere. */
  const keptRanges = (): unknown => {
    const file = join(app.userData, "run", "stage-ranges.json");
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
  };

  it("shows the menus of each stage's lowest and highest beside its default, refuses at Save a lowest above its highest and a range that leaves the row's default outside it, sending nothing, and keeps a range that holds the default in `stage-ranges.json`, which the menus stand on at the next opening, as it keeps a change of one end alone (scenario 4 of #699)", async () => {
    // The case before left the inspection on Haiku, and no stage with a range: its Saves sent each stage's open range, so the file may hold an empty object.
    const before = keptRanges();
    await openStageModels();
    expect(await rangeRows()).toEqual(ROLE_STAGES.map(({ stage }) => [stage, "No limit", "No limit"]));
    expect(await app.evaluate<string[]>(`[...document.getElementById("app-settings-round-lowest").options].map((option) => option.textContent)`)).toEqual(["No limit", "Fable", "Opus", "Sonnet", "Haiku"]);
    expect(await app.evaluate<string>(`document.getElementById("app-settings-stages-says").textContent`)).toBe("Each stage runs on the model set here, and on the Owl Chain's own, Opus, where none is set. A lowest and a highest keep a stage between them, and the orchestrator chooses inside them with no question. A work item's routing can still choose any model for any of its stages.");

    // A lowest above the highest is refused in the dialog, which stays open and sends nothing.
    await chooseEnd("round", "lowest", "opus");
    await chooseEnd("round", "highest", "sonnet");
    await app.click("#app-settings-submit");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-error").textContent`)).toBe('The lowest model of "Review rounds", Opus, stands above its highest, Sonnet.');
    expect(await app.evaluate<boolean>(SETTINGS_OPEN)).toBe(true);
    expect(await app.evaluate<boolean>(`document.getElementById("app-settings-submit").disabled`)).toBe(false);

    // A range that leaves the row's default, the Owl Chain's Opus, outside it is refused the same way.
    await chooseEnd("round", "lowest", "sonnet");
    await app.click("#app-settings-submit");
    expect(await app.evaluate<string>(`document.getElementById("app-settings-error").textContent`)).toBe('"Review rounds" runs on Opus, outside its range, Sonnet alone: choose its model inside the range, or widen the range.');
    expect(await app.evaluate<boolean>(SETTINGS_OPEN)).toBe(true);
    expect([keptRanges(), keptModels()]).toEqual([before, { inspection: "haiku" }]);

    // A range that holds the default it is saved with is kept, and the dialog closes.
    await chooseModel("round", "sonnet");
    await chooseEnd("round", "highest", "opus");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    expect([keptRanges(), keptModels()]).toEqual([{ round: { lowest: "sonnet", highest: "opus" } }, { round: "sonnet", inspection: "haiku" }]);
    await openStageModels();
    expect((await rangeRows())[2]).toEqual(["round", "Sonnet", "Opus"]);
    expect((await stageRows())[2]?.[1]).toBe("Sonnet");
    // A change of one end alone is a change of the stage, and the Save keeps it with the stage's default as it stands.
    await chooseEnd("round", "highest", "");
    await app.click("#app-settings-submit");
    await untilSaveAnswers(`!(${SETTINGS_OPEN})`, "the Settings dialog closed at Save");
    expect([keptRanges(), keptModels()]).toEqual([{ round: { lowest: "sonnet" } }, { round: "sonnet", inspection: "haiku" }]);
  });

  it.runIf(process.platform === "darwin")("sends Control+A, Control+E and Control+U for the left arrow, the right arrow and Backspace with the Command key, and nothing else", async () => {
    // An earlier case closed the pane in front, and the first pane came back onto the stage.
    await untilReplayDrawn();
    await received.next(0);
    for (const [key, virtualKey, byte] of [
      ["ArrowLeft", 37, "01"],
      ["ArrowRight", 39, "05"],
      ["Backspace", 8, "15"],
    ] as const) {
      await app.key(PANE_IN_FRONT, { windowsVirtualKeyCode: virtualKey, code: key, key, modifiers: COMMAND });
      expect((await received.next(1)).toString("hex"), `${key} with the Command key`).toBe(byte);
    }
  });

  /** Dispatches a paste into the terminal of the pane in front, or into the element an expression of the page gives, holding the text given and an image file with no path where `image`, as a paste of a screenshot arrives. */
  function pasteInto(text: string | null, image: boolean, into = `document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea")`): Promise<unknown> {
    return app.evaluate(`void (() => {
      const data = new DataTransfer();
      if (${JSON.stringify(text)} !== null) data.setData("text/plain", ${JSON.stringify(text)});
      if (${image}) data.items.add(new File([new Uint8Array([137, 80, 78, 71])], "image.png", { type: "image/png" }));
      (${into}).dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    })()`);
  }

  it('pastes the path of the file the main process writes for an image with no text, at a paste and at "Paste" of the pane\'s menu, leaves a text to the terminal, leaves Control+V to the pane\'s program, and hands the path to no pane that took the screen while the file was written (scenarios D1, D2 and D5)', async () => {
    await untilReplayDrawn();
    await received.next(0);
    // An app started in the background reads no image of the system's clipboard, so the main process's answer to the window is replaced, and counts the window's requests. No case after this one pastes.
    const image = join(repository.base, "pasted shot.png");
    writeFileSync(image, "");
    await app.evaluateMain(`void (() => {
      globalThis.__pasted = 0;
      electron.ipcMain.removeHandler("owlery:pasted-image");
      electron.ipcMain.handle("owlery:pasted-image", () => {
        globalThis.__pasted += 1;
        return ${JSON.stringify(image)};
      });
    })()`);
    const path = pasted(`${repository.base}/pasted\\ shot.png `);

    await pasteInto(null, true);
    expect((await received.next(Buffer.byteLength(path))).toString("utf8")).toBe(path);
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(1);
    // Text beside an image is the terminal's own paste, and the main process writes no file for it.
    await pasteInto("owl text", true);
    expect((await received.next(Buffer.byteLength(pasted("owl text")))).toString("utf8")).toBe(pasted("owl text"));
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(1);
    // A paste of nothing hands nothing, not an empty paste either. An empty paste is the terminal's own, sent within its `paste` listener, and `takesPastes` pastes paths within its own, so either would come before the key after it. An image's path comes through the main process, later than that key, so `__pasted` counts the request in its place.
    await pasteInto(null, false);
    expect(await handedBeforeKey()).toBe("");
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(1);
    // A paste into the field of the find bar, which stands in the pane's screen, is the field's.
    await command("F");
    await app.until(`document.activeElement === document.getElementById("find-field")`, "the find bar with the keyboard in its field");
    await pasteInto(null, true, `document.getElementById("find-field")`);
    expect(await handedMeanwhile()).toBe("");
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(1);
    await press("#find-field", "Escape", 27);
    await app.until(`document.getElementById("find-bar").hidden && ${PANE_HAS_KEYBOARD}`, "the find bar closed, with the keyboard in the pane");

    // "Paste" of the menu: the clipboard holds no text, so the pane is handed the image's path.
    await app.evaluate(`window.owlery.copyText("")`);
    await pressMenuItem("Paste");
    expect((await received.next(Buffer.byteLength(path))).toString("utf8")).toBe(path);
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(2);

    // Control+V reaches the program as its byte, and the window does nothing else with it.
    await app.key(PANE_IN_FRONT, { windowsVirtualKeyCode: 86, code: "KeyV", key: "v", modifiers: 2 });
    expect((await received.next(1)).toString("hex")).toBe("16");
    expect(await handedMeanwhile()).toBe("");
    expect(await app.evaluateMain<number>("globalThis.__pasted")).toBe(2);

    // The main process holds its answer while the screen of the pane pasted into passes to another pane: the path is handed to neither.
    await app.evaluateMain(`void (() => {
      electron.ipcMain.removeHandler("owlery:pasted-image");
      electron.ipcMain.handle("owlery:pasted-image", () => {
        globalThis.__pasted += 1;
        return new Promise((resolve) => {
          globalThis.__release = () => resolve(${JSON.stringify(image)});
        });
      });
    })()`);
    const second = await openPane("Shell");
    await pidOf(second);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the second pane");
    // The screen the second pane took is marked, so the step reads that the third pane takes that same screen.
    await app.evaluate(`document.activeElement.closest(".pane").dataset.pastedInto = ""`);
    await pasteInto(null, true, "document.activeElement");
    await until(async () => ((await app.evaluateMain<number>("globalThis.__pasted")) === 3 ? true : undefined), "the window's third ask of the main process for the image's path", { poll: 50, fails: () => "the window never asked the main process for the image's path" });
    await closeFromElsewhere(second);
    await app.until(`${TABS}.length === 1`, "one tab");
    // A pane that comes on takes the first free screen, which is the one the second pane gave back.
    const third = await openPane("Shell");
    await pidOf(third);
    await app.until(`${PANE_HAS_KEYBOARD} && document.activeElement.closest(".pane[data-pasted-into]") !== null`, "the keyboard in the third pane, on the screen the second pane held");
    const thirdHanded = new Received(`${receivedFile}-${third}`);
    await thirdHanded.next(0);
    await app.evaluateMain("globalThis.__release()");
    // A wait that measures time on purpose: its fact is that the path the main process now answers with reaches neither pane within it, and the path comes through the main process, so no key the case sends is ordered after it.
    await pause(500, "the span in which the path the main process answers with would reach a pane");
    expect((await thirdHanded.next(0)).toString("hex")).toBe("");
    expect((await received.next(0)).toString("hex")).toBe("");
    await app.evaluate(`delete document.querySelector(".pane[data-pasted-into]").dataset.pastedInto`);
    await closeFromElsewhere(third);
    await app.until(`${TABS}.length === 1`, "one tab");
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the pane that is left");
  });
});
