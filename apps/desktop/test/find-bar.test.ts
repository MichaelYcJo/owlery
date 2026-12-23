// layer: app
// What the find bar does for a person, read in the built app: it searches
// the lines a pane's terminal holds, its history among them, steps through
// the matches and counts them, closes at Escape in its field, and leaves
// with its pane.
// One start of the app serves every case (./terminal-pane.ts, `startApp`),
// so the cases run in the order they stand in.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PAGE_POLL_MS, pause, until, within } from "./waits";
import { Received } from "./korean-pane";
import {
  app,
  command,
  enter,
  FIELD_HAS_KEYBOARD,
  FIND_COUNT,
  FIND_OPEN,
  linesFile,
  MENU_OPEN,
  numbered,
  openPane,
  PANE_HAS_KEYBOARD,
  PANE_IN_FRONT,
  pidOf,
  press,
  pressMenuItem,
  receivedFile,
  selected,
  SHIFT,
  startApp,
  TAB_IN_FRONT,
  TABS,
  untilReplayDrawn,
} from "./terminal-pane";

describe("a terminal pane's basics in the built app", () => {
  startApp();

  /**
   * The marks the find bar's search draws on the screen of the pane in
   * front, from its top: each mark's top in the window, and the ink of its
   * outline, `strong` for `--terminal-strong`, `ink` for `--terminal-ink`
   * and the colour itself for any other. The match in front carries a mark
   * of its own over the mark every match carries.
   */
  function marks(): Promise<{ top: number; outline: string }[]> {
    return app.evaluate(`(() => {
      const colour = (property) => {
        const probe = document.createElement("span");
        probe.style.color = getComputedStyle(document.documentElement).getPropertyValue(property).trim();
        document.body.append(probe);
        const read = getComputedStyle(probe).color;
        probe.remove();
        return read;
      };
      const strong = colour("--terminal-strong");
      const ink = colour("--terminal-ink");
      return [...document.querySelectorAll("#stage .pane:not([hidden]) .xterm-find-result-decoration")]
        .filter((mark) => mark.style.display !== "none")
        .map((mark) => {
          const outline = getComputedStyle(mark).outlineColor;
          return { top: Math.round(mark.getBoundingClientRect().top), outline: outline === strong ? "strong" : outline === ink ? "ink" : outline };
        })
        .sort((one, other) => one.top - other.top);
    })()`);
  }

  /**
   * Which of the matches the marks of the screen in front draw is the match
   * in front, counted from the top of the screen, or -1 where none is. The
   * terminal draws its marks at its next frame, after the count changed, so
   * the read waits for `expected` up to the harness's bound for a state and
   * then answers what it read last.
   */
  async function frontMatch(expected: number): Promise<number> {
    let index = -1;
    await within(async () => {
      const drawn = await marks();
      const front = drawn.find((mark) => mark.outline === "strong");
      index = front === undefined ? -1 : drawn.filter((mark) => mark.outline === "ink").findIndex((mark) => mark.top === front.top);
      return index === expected ? true : undefined;
    }, { poll: PAGE_POLL_MS });
    return index;
  }

  /** The inks of the marks the screen in front draws, in their order on the screen, once the terminal has drawn `count` of them, or what it drew once the harness's bound for a state has passed. */
  async function marksDrawn(count: number): Promise<string[]> {
    let drawn: Awaited<ReturnType<typeof marks>> = [];
    await within(async () => {
      drawn = await marks();
      return drawn.length === count ? true : undefined;
    }, { poll: PAGE_POLL_MS });
    return drawn.map((mark) => mark.outline);
  }

  /** Opens a shell pane that prints `lines` under its two links, waits until the keyboard is in it, and answers with the bytes its process is handed from then on. */
  async function paneWith(lines: string[]): Promise<Received> {
    writeFileSync(linesFile, `${lines.join("\n")}\n`);
    const pane = await openPane("Shell");
    await pidOf(pane);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    const handed = new Received(`${receivedFile}-${pane}`);
    await handed.next(0);
    return handed;
  }

  /** Replaces what the find bar's field holds with `text`: ⌘F selects what the field holds, and the text is typed over it. */
  async function findText(text: string): Promise<void> {
    await command("F");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD} && document.getElementById("find-field").selectionEnd - document.getElementById("find-field").selectionStart === document.getElementById("find-field").value.length`, "the find bar's field with what it holds selected");
    await app.type("#find-field", text);
  }

  /** Closes the pane in front from its menu and waits for the one tab that is left. */
  async function closeThePane(): Promise<void> {
    await pressMenuItem("Close Pane");
    await app.until(`${TABS}.length === 1`, "one tab");
  }

  it.runIf(process.platform === "darwin")("finds a line past the first screen at Command+F, selects the match in front, scrolls up to it, and outlines it in the terminal's strong ink (scenario A1)", async () => {
    await paneWith(["a haystack-owlneedle-haystack", ...numbered(200)]);
    await command("F");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD}`, "the find bar with the keyboard in its field");
    // It stands over the top right corner of the pane's screen.
    const placed = await app.evaluate<{ top: number; right: number }>(`(() => { const bar = document.getElementById("find-bar").getBoundingClientRect(); const pane = document.querySelector("#stage .pane:not([hidden])").getBoundingClientRect(); return { top: Math.round(bar.top - pane.top), right: Math.round(pane.right - bar.right) }; })()`);
    expect(placed).toEqual({ top: 0, right: 0 });
    await app.type("#find-field", "owlneedle");
    await app.until(`${FIND_COUNT} === "1 of 1"`, "the one match");
    // The terminal scrolled up from the end of its output to the match.
    expect(await app.evaluate<boolean>(`(() => { const bar = document.querySelector("#stage .pane:not([hidden]) .xterm-scrollable-element > .scrollbar.vertical"); const slider = bar?.querySelector(".slider"); return slider !== undefined && slider !== null && slider.offsetTop + slider.offsetHeight < bar.clientHeight - 1; })()`)).toBe(true);
    // The match carries the mark of every match, and the mark of the match in front over it.
    expect((await marksDrawn(2)).sort()).toEqual(["ink", "strong"]);
    expect(await selected()).toBe("owlneedle");
    await closeThePane();
  });

  it.runIf(process.platform === "darwin")("goes to the next older match at Enter and back at Shift+Enter in its field, and at Command+G and Shift+Command+G from the terminal (scenario A2)", async () => {
    await paneWith(["owltriple one", "between", "owltriple two", "between", "owltriple three"]);
    await findText("owltriple");
    // The match in front is the newest, the lowest of the three.
    await app.until(`${FIND_COUNT} === "1 of 3"`, "the first of three matches");
    expect(await frontMatch(2)).toBe(2);
    await enter(0);
    await app.until(`${FIND_COUNT} === "2 of 3"`, "the second match");
    expect(await frontMatch(1)).toBe(1);
    await enter(0);
    await app.until(`${FIND_COUNT} === "3 of 3"`, "the third match");
    expect(await frontMatch(0)).toBe(0);
    await enter(SHIFT);
    await app.until(`${FIND_COUNT} === "2 of 3"`, "the second match again");
    expect(await frontMatch(1)).toBe(1);
    // Each wraps: past the newest is the oldest.
    await enter(SHIFT);
    await enter(SHIFT);
    await app.until(`${FIND_COUNT} === "3 of 3"`, "the oldest match, after the newest");
    expect(await frontMatch(0)).toBe(0);
    // The keyboard goes to the terminal without a press on it, which would end the selection the bar steps from.
    await app.evaluate(`document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea").focus()`);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the terminal");
    await command("G", true);
    await app.until(`${FIND_COUNT} === "2 of 3"`, "the second match at Shift+Command+G");
    expect(await frontMatch(1)).toBe(1);
    await command("G");
    await app.until(`${FIND_COUNT} === "3 of 3"`, "the third match at Command+G");
    expect(await frontMatch(0)).toBe(0);
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);
    // The bar's buttons take the same steps: "Next match" wraps from the oldest to the newest, and "Previous match" back.
    await app.click("#find-next");
    await app.until(`${FIND_COUNT} === "1 of 3"`, 'the newest match at "Next match", after the oldest');
    expect(await frontMatch(2)).toBe(2);
    await app.click("#find-previous");
    await app.until(`${FIND_COUNT} === "3 of 3"`, 'the oldest match at "Previous match", after the newest');
    expect(await frontMatch(0)).toBe(0);
    await closeThePane();
  });

  it.runIf(process.platform === "darwin")("counts the matches the pane printed after the search at each step, while the pane keeps printing (scenario A2)", async () => {
    writeFileSync(linesFile, "owlprinted one\nbetween\nowlprinted two\n");
    const pane = await openPane("Shell");
    // The pane's process prints only the lines above, so the case prints into its terminal itself.
    const terminal = `/dev/${execFileSync("ps", ["-o", "tty=", "-p", String(await pidOf(pane))], { encoding: "utf8" }).trim()}`;
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the new pane");
    await findText("owlprinted");
    await app.until(`${FIND_COUNT} === "1 of 2"`, "the newer of two matches");
    // The lines reach the window's terminal through the daemon, and the page shows no sign of a line drawn that the case could read without a selection, which would move the match a step goes from. So the case prints a status query (`ESC[5n`) after a match: the terminal answers it (`ESC[0n`) only once it holds what was printed before, and the pane's process is handed the answer.
    const answers = () => readFileSync(`${receivedFile}-${String(pane)}`, "latin1").split("\x1b[0n").length - 1;
    const held = async (what: string): Promise<void> => {
      const before = answers();
      writeFileSync(terminal, "\x1b[5n");
      await until(() => (answers() > before ? true : undefined), `the terminal to answer the status query printed after ${what}`);
    };
    // A match printed after the search, then lines with none more often than the add-on's wait of 200 ms, so the add-on does not count again on its own. Where a stall of the printing lets it count all the same, each step below reads the same count, so no assertion rests on the gaps between the lines.
    writeFileSync(terminal, "owlprinted three\r\n");
    const printing = setInterval(() => writeFileSync(terminal, "-\r\n"), 50);
    try {
      await held("the third match");
      // A step onto the match printed since counts it.
      await enter(SHIFT);
      await app.until(`${FIND_COUNT} === "1 of 3"`, "the match printed after the search, counted with the others");
      // A step onto a match counted before a fourth was printed counts the fourth too.
      writeFileSync(terminal, "owlprinted four\r\n");
      await held("the fourth match");
      await enter(0);
      await app.until(`${FIND_COUNT} === "3 of 4"`, "the next older match, counted with the match printed since");
    } finally {
      clearInterval(printing);
    }
    await closeThePane();
  });

  it.runIf(process.platform === "darwin")('counts one spelling with "Match case", searches no pattern that is no regular expression and throws nothing, and says where it stops counting (scenario A3)', async () => {
    await paneWith(["an Error here", "an error there", ...Array.from({ length: 1001 }, (_, index) => `owlmany ${String(index)}`)]);
    await app.evaluate(`void (window.__findErrors = [], window.addEventListener("error", (event) => window.__findErrors.push(String(event.message))))`);
    await findText("Error");
    await app.until(`${FIND_COUNT} === "1 of 2"`, "both spellings");
    await app.click("#find-case");
    await app.until(`${FIND_COUNT} === "1 of 1" && document.getElementById("find-case").getAttribute("aria-pressed") === "true"`, "one spelling with the case matched");
    // The press left the keyboard in the field.
    expect(await app.evaluate<boolean>(FIELD_HAS_KEYBOARD)).toBe(true);
    await app.click("#find-case");
    await app.click("#find-regex");
    await findText("err(or");
    await app.until(`${FIND_COUNT} === "Not a regular expression"`, "the refusal of the pattern");
    expect(await marksDrawn(0)).toEqual([]);
    expect(await app.evaluate<boolean>(`document.getElementById("find-next").disabled && document.getElementById("find-previous").disabled`)).toBe(true);
    await findText("err(or)?");
    await app.until(`${FIND_COUNT} === "1 of 2"`, "both spellings, read as a regular expression");
    await app.click("#find-regex");
    // The add-on counts one past 1,000, so the bar tells 1,000 matches from more, at the newest and at the one before it.
    await findText("owlmany");
    await app.until(`${FIND_COUNT} === "More than 1,000 matches"`, "the count past the limit");
    await enter(0);
    // A wait that measures time on purpose: its fact is that the step leaves the count as it is, and the bar writes a count it changes within this moment.
    await pause(300, "the moment in which the bar would write a count the step changed");
    expect(await app.evaluate<string>(FIND_COUNT)).toBe("More than 1,000 matches");
    expect(await app.evaluate<string[]>("window.__findErrors")).toEqual([]);
    await press("#find-field", "Escape", 27);
    await closeThePane();
  });

  it.runIf(process.platform === "darwin")("closes at Escape in its field with its marks and its selection, and gives the program the keyboard, where Escape in the terminal stays the program's (scenario A4)", async () => {
    const handed = await paneWith(["owlescape here", "owlescape there"]);
    await findText("owlescape");
    await app.until(`${FIND_COUNT} === "1 of 2"`, "the two matches");
    // The selection is read before any key reaches the terminal, since a key typed there ends the terminal's selection itself.
    await press("#find-field", "Escape", 27);
    await app.until(`!(${FIND_OPEN})`, "the bar closed");
    expect(await app.evaluate<boolean>(PANE_HAS_KEYBOARD)).toBe(true);
    expect(await marksDrawn(0)).toEqual([]);
    expect(await app.evaluate<number>(`document.querySelectorAll("#stage .xterm-find-result-decoration").length`)).toBe(0);
    expect(await selected()).toBeNull();
    // The Escape in the field reached no program, and the next key typed does.
    expect((await handed.next(0)).toString("hex")).toBe("");
    await app.type(PANE_IN_FRONT, "k");
    expect((await handed.next(1)).toString("utf8")).toBe("k");
    // With the keyboard in the terminal, Escape is the program's, and the bar stays.
    await command("F");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD}`, "the find bar open again");
    await app.evaluate(`document.querySelector("#stage .pane:not([hidden]) .xterm-helper-textarea").focus()`);
    await app.until(PANE_HAS_KEYBOARD, "the keyboard in the terminal");
    await press(PANE_IN_FRONT, "Escape", 27);
    expect((await handed.next(1)).toString("hex")).toBe("1b");
    expect(await app.evaluate<boolean>(FIND_OPEN)).toBe(true);
    await closeThePane();
  });

  it("leaves with its pane and keeps nothing typed in it, opens from the pane's menu, and closes at its button (scenario A5)", async () => {
    await paneWith(["owlleaves here"]);
    await pressMenuItem("Find…");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD}`, "the find bar from the menu");
    await app.type("#find-field", "owlleaves");
    await app.until(`${FIND_COUNT} === "1 of 1"`, "the one match");
    // A press of the right button on the bar opens no menu.
    await app.click("#find-count", { button: "right", pointerFirst: true });
    // A wait that measures time on purpose: its fact is that no menu opens, and a menu the press opened would stand by then.
    await pause(300, "the moment in which a menu the press opened would stand");
    expect(await app.evaluate<boolean>(MENU_OPEN)).toBe(false);
    // Side by side, a press in the bar's field over the pane not in front puts that pane in front, and the field keeps the keyboard.
    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
    // The first pane comes back onto the stage with the screen it had alone, as wide as the stage, until its terminal takes the tile's size a frame or more later. The middle of so wide a screen is the tile's right edge, where the terminal's scroll bar stands, so the click waits for the screen to fit the tile.
    await app.until(`(() => { const tile = document.querySelector('#stage .pane[data-tile="1"]:not([hidden])'); return tile.querySelector(".xterm-screen").getBoundingClientRect().right <= tile.getBoundingClientRect().right; })()`, "the first pane's screen within its tile");
    // A screen that left the stage keeps the number of the tile it stood in, so the tile is the one not hidden.
    await app.click(`#stage .pane[data-tile="1"]:not([hidden]) .xterm-screen`);
    await app.until(`${TAB_IN_FRONT} === "Shell 1"`, "the first pane in front");
    expect(await app.evaluate<boolean>(FIND_OPEN)).toBe(true);
    await app.click("#find-field");
    await app.until(`${TAB_IN_FRONT} === "Shell 2"`, "the bar's pane in front");
    expect(await app.evaluate<boolean>(FIELD_HAS_KEYBOARD)).toBe(true);
    await app.click("#side-by-side");
    await app.until(`document.getElementById("stage").dataset.tiles === "1" && ${FIND_OPEN}`, "the bar's pane alone on the stage, with its bar");
    await app.click("#tabs .tab:nth-child(1) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 1" && ${PANE_HAS_KEYBOARD}`, "the first pane in front");
    expect(await app.evaluate<boolean>(FIND_OPEN)).toBe(false);
    await app.click("#tabs .tab:nth-child(2) .label");
    await app.until(`${TAB_IN_FRONT} === "Shell 2" && ${PANE_HAS_KEYBOARD}`, "the pane back in front");
    expect(await app.evaluate<boolean>(FIND_OPEN)).toBe(false);
    await untilReplayDrawn();
    await pressMenuItem("Find…");
    await app.until(`${FIND_OPEN} && ${FIELD_HAS_KEYBOARD}`, "the find bar from the menu again");
    expect(await app.evaluate<string>(`document.getElementById("find-field").value`)).toBe("");
    expect(await app.evaluate<string>(FIND_COUNT)).toBe("");
    await app.click("#find-close");
    await app.until(`!(${FIND_OPEN}) && ${PANE_HAS_KEYBOARD}`, "the bar closed and the keyboard in the terminal");
    await closeThePane();
  });
});
