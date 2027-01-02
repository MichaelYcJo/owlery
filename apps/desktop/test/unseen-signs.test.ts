// layer: app
// The signs in the place of what a person cannot see, in the Changes tab and
// the Files tab of the built app (`src/renderer/unseen-signs.ts`, #2075). The
// run folder stores one work item, on a branch whose one commit adds a file
// whose lines hold such characters and text that is written with some, a file
// whose lines end in a carriage return and a line feed after a byte order
// mark, one that mixes its line breaks, and two files whose names read the
// same but for one such character. Its worktree holds the first file's text a
// second time, after a byte order mark, in a file git ignores, so a save of it
// commits nothing. Which characters get a sign is `unseen-text.test.ts`'s;
// these cases hold where the signs stand, what a copy and a key do at one, and
// that a line reads in the order of its characters. The login shell is a
// stand-in that names no `claude`, so no shell of the person's and no agent
// runs. Every character a person could not see stands here as an escape.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitAll } from "./chain-work-item";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

const TITLE = "Read each character";
/** `go` in the invisible tag characters. */
const TAGS = "\u{E0067}\u{E006F}";
/** The lines with a run a person cannot see, each with the line as it is to be read: a zero-width space, a run of tag characters, a right-to-left override, one after the mark that ends an isolated part, which would end a part the page isolates round the sign too, a control character, a line separator, and a Hangul filler, which is as wide as a letter. */
const SIGNED: readonly [string, string][] = [
  ["start\u200Bend", "start⟨U+200B⟩end"],
  [`run${TAGS}it`, "run⟨U+E0067 and 1 more⟩it"],
  ["let a\u202E = bcd;", "let a⟨U+202E⟩ = bcd;"],
  ["x\u2069\u202Eyz", "x⟨U+2069 and 1 more⟩yz"],
  ["bell\u0007s", "bell⟨U+0007⟩s"],
  ["over\u2028under", "over⟨U+2028⟩under"],
  ["name\u3164s", "name⟨U+3164⟩s"],
];
/** Lines written with such characters, which stay as they are: an emoji of two pictographs, a keycap and a flag, and a word each of Persian, Hindi, Thai and Arabic. */
const KEPT = ["👩\u200D💻 1\uFE0F\u20E3 \u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}", "می\u200Cخواهم", "क्\u200Dष", "ภาษา\u200Bไทย", "مرحبا"];
const TEXT = `${[...SIGNED.map(([line]) => line), ...KEPT].join("\n")}\n`;
/** The byte order mark a file can start with. */
const MARK = "\uFEFF";
const CODE = "code.txt";
const RETURNED = "returned.txt";
const MIXED = "mixed.txt";
const IGNORED = "ignored.txt";
/** Two names that read the same, the first with a zero-width space, and each file's text. */
const HIDDEN = "in\u200Bvoice.txt";
const PLAIN = "invoice.txt";
const NAMED = { [HIDDEN]: "the file with the hidden character", [PLAIN]: "the file as it reads" };
const HIDDEN_READS = "in⟨U+200B⟩voice.txt";
/** A binary file the branch does not hold, which one case adds to the worktree and takes away. */
const BINARY = "da\u200Bta.bin";
/** One line so long that the editor draws its parts near the screen alone, with two runs at its start. */
const LONG = "long.txt";
const LONG_LINE = `a\u200Bb\u200Bc${"word ".repeat(8_000)}`;

const LINE = '#repositories button[data-work-item="1"]';
const CONTENT = "#files .file-text .cm-content";
const UNSAVED = "#place-tabs .tab.files .unsaved-mark";
const END = { key: "End", code: "End", windowsVirtualKeyCode: 35 };
const DELETE = { key: "Delete", code: "Delete", windowsVirtualKeyCode: 46 };
const COMMAND_S = { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: 4 };

/** The page's function that gives an element's words as they are drawn from left to right, each sign as its text. */
const READS = `(element) => {
  const drawn = [...element.querySelectorAll(".unseen")].map((sign) => [sign.getBoundingClientRect().left, getComputedStyle(sign, "::before").content.slice(1, -1)]);
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode() !== null) {
    const text = walker.currentNode;
    if (text.parentElement.closest(".unseen") !== null) continue;
    for (let at = 0; at < text.data.length; at += 1) {
      const range = document.createRange();
      range.setStart(text, at);
      range.setEnd(text, at + 1);
      drawn.push([range.getBoundingClientRect().left, text.data[at]]);
    }
  }
  return drawn.sort(([a], [b]) => a - b).map(([, words]) => words).join("");
}`;

describe("the signs in the place of what a person cannot see, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let worktree = "";

  /** The elements `selector` finds, each as it is read from left to right. */
  const reads = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map(${READS})`);
  /** The text content of the elements `selector` finds. */
  const texts = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].map((each) => each.textContent)`);
  /** The signs in the elements `selector` finds, whose words may take more than one line. */
  const signs = (selector: string): Promise<string[]> => app.evaluate(`[...document.querySelectorAll(${JSON.stringify(`${selector} .unseen`)})].map((sign) => sign.dataset.sign)`);
  /** The selector of a file's place in the Changes tab, and of its row in the Files tab's tree. */
  const changed = (path: string): string => `#changes .diff-file[data-path="${path}"]`;
  const row = (path: string): string => `#files .tree-row[data-path="${path}"]`;

  /** Puts the Changes tab in front and waits for the lines of the file at `path`, brought near the screen as a person scrolls to it. */
  const changes = async (path: string): Promise<void> => {
    await app.click("#place-tabs .tab.changes .label");
    await app.until(`document.querySelector('${changed(path)}')`, "the file in the Changes tab's list");
    await app.evaluate(`document.querySelector('${changed(path)}').scrollIntoView({ block: "start" })`);
    await app.until(`document.querySelector('${changed(path)} .cm-line.diff-added')`, "the file's lines drawn");
  };
  /** Puts the Files tab in front, opens the file at `path` from the tree and waits until its first line, whose text is `first`, is drawn. */
  const opens = async (path: string, first: string): Promise<void> => {
    await app.click("#place-tabs .tab.files .label");
    await app.click(row(path));
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(path)} && document.querySelector("${CONTENT} .cm-line")?.textContent === ${JSON.stringify(first)}`, "the file drawn in the Files tab");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    writeFileSync(join(made.repo, ".gitignore"), `${IGNORED}\n`);
    commitAll(made.repo, "chore: name the file git ignores");
    const place = await branchedWorktree({ folder: made.repo, root: made.root, title: TITLE });
    worktree = place.worktree;
    writeFileSync(join(worktree, CODE), TEXT);
    writeFileSync(join(worktree, IGNORED), `${MARK}${TEXT}`);
    writeFileSync(join(worktree, RETURNED), `${MARK}one\r\ntw\u200Bo\r\nthree\u200B\r\n`);
    writeFileSync(join(worktree, MIXED), "one\rtwo\r\nthree\n");
    writeFileSync(join(worktree, LONG), `${LONG_LINE}\n`);
    for (const [name, text] of Object.entries(NAMED)) writeFileSync(join(worktree, name), `${text}\n`);
    commitAll(worktree, "feat: add the files with characters nobody sees");
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_path=%s\\n' '/usr/bin:/bin'`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun: (runDir) => writeStore(runDir, made.repo, [{ id: 1, title: TITLE, createdAt: 1, worktree, baseCommit: place.baseCommit, baseBranch: place.baseBranch, branch: place.branch, ownsBranch: true }]) });
    await app.click(LINE);
    await app.until(`!document.getElementById("work-item-view").hidden && document.querySelector("#place-tabs .tab.changes") && document.querySelector("#place-tabs .tab.files")`, "the work item's view with its tabs");
  }, 180_000);
  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("draws one sign at each run in a line of the Changes tab, which reads in the order of its characters, and leaves emoji and the words written with such characters as they are (S34, S35)", async () => {
    await changes(CODE);
    const lines = `${changed(CODE)} .cm-line.diff-added`;
    expect((await reads(lines)).slice(0, SIGNED.length)).toEqual(SIGNED.map(([, says]) => says));
    expect(await texts(`${lines}:not(:has(.unseen))`)).toEqual(KEPT);
    // A sign makes its line no higher, so each line's numbers stay beside it.
    const heights = await app.evaluate<[number, number][]>(`[...document.querySelectorAll('${lines}:has(.unseen)')].map((line) => [line.getBoundingClientRect().height, parseFloat(getComputedStyle(line).lineHeight)])`);
    for (const [height, line] of heights) expect(height).toBeCloseTo(line, 1);
    // The run a sign holds takes no room beside the sign.
    const widths = await app.evaluate<number[]>(`[...document.querySelectorAll('${lines} .unseen-run')].map((run) => run.getBoundingClientRect().width)`);
    expect(widths).toEqual(widths.map(() => 0));
  });

  it("draws no sign for the carriage return that ends a line, in a diff, in a file that takes typing and in one that takes none, and one for a carriage return inside a line and for the byte order mark a diff holds (S38)", async () => {
    await changes(RETURNED);
    // A line's own text is read, since its carriage return stands in it.
    expect((await reads(`${changed(RETURNED)} .cm-line.diff-added`)).map((line) => line.replace("\r", ""))).toEqual(["⟨U+FEFF⟩one", "tw⟨U+200B⟩o", "three⟨U+200B⟩"]);
    await opens(RETURNED, "one");
    expect(await reads(`${CONTENT} .cm-line`)).toEqual(["one", "tw⟨U+200B⟩o", "three⟨U+200B⟩"]);
    await opens(MIXED, "one\rtwo\r");
    expect(await app.evaluate(`document.querySelector("${CONTENT}").getAttribute("contenteditable")`)).toBe("false");
    expect((await reads(`${CONTENT} .cm-line`)).map((line) => line.replace("\r", ""))).toEqual(["one⟨U+000D⟩two", "three"]);
  });

  it("copies the file's text and no sign, where the editor gives the copy and where the page does (S36)", async () => {
    await changes(CODE);
    const line = `document.querySelector('${changed(CODE)} .cm-line.diff-added')`;
    await app.evaluate(`getSelection().selectAllChildren(${line})`);
    // The editor reads the page's selection in its own time, so the copy is asked until it holds the line. The clipboard is the case's own.
    await app.until(`(() => { const data = new DataTransfer(); ${line}.dispatchEvent(new ClipboardEvent("copy", { clipboardData: data, bubbles: true, cancelable: true })); return data.getData("text/plain") === ${JSON.stringify(SIGNED[0]![0])}; })()`, "the copy of the first line as the file holds it");
    expect(await app.evaluate(`(() => { getSelection().selectAllChildren(document.querySelector('${changed(HIDDEN)} .file-head .path')); return getSelection().toString(); })()`)).toBe(HIDDEN);
    await app.evaluate("getSelection().removeAllRanges()");
  });

  it("shows the sign in a file's name in the Changes tab's list, in the tree and in the file's head, and opens that very file at a press (S39)", async () => {
    await changes(HIDDEN);
    expect(await reads(`${changed(HIDDEN)} .file-head .path, ${changed(PLAIN)} .file-head .path`)).toEqual([PLAIN, HIDDEN_READS]);
    expect(await app.evaluate(`document.querySelector('${changed(HIDDEN)} .file-head button').title`)).toBe(`Open ${HIDDEN_READS} in the Files tab`);
    await app.click(`${changed(HIDDEN)} .file-head button`);
    await app.until(`document.querySelector("${CONTENT} .cm-line")?.textContent === ${JSON.stringify(NAMED[HIDDEN])}`, "the file with the hidden character drawn");
    expect(await reads("#files .file-head .path")).toEqual([HIDDEN_READS]);
    await opens(PLAIN, NAMED[PLAIN]!);
    expect(await reads("#files .file-head .path")).toEqual([PLAIN]);
    await opens(HIDDEN, NAMED[HIDDEN]!);
    expect(await reads(`${row(HIDDEN)} .name`)).toEqual([HIDDEN_READS]);
    expect(await app.evaluate(`document.querySelector('${row(HIDDEN)}').getAttribute("aria-label")`)).toBe(`${HIDDEN_READS}, added`);
  });

  it("shows the sign in a file's name where a control, a sentence and a dialog of the two tabs name the file (S39)", async () => {
    writeFileSync(join(worktree, BINARY), Buffer.from([0, 1, 2, 0]));
    const shows = (source: string): Promise<void> => app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.value = "${source}"; chooser.dispatchEvent(new Event("change")); })()`);
    await app.click("#place-tabs .tab.changes .label");
    await shows("unstaged");
    await app.until(`document.querySelector('${changed(BINARY)} .index-act')`, "the file's control that stages it");
    expect(await app.evaluate(`document.querySelector('${changed(BINARY)} .index-act').getAttribute("aria-label")`)).toBe("Stage every change of da⟨U+200B⟩ta.bin");
    await app.click(`${changed(BINARY)} .file-head button:not(.index-act)`);
    await app.until(`document.querySelector("#files .file-not-drawn")`, "the sentence on the file that is not drawn");
    expect(await texts("#files .file-not-drawn")).toEqual([`${BINARY} is binary, so the tab draws no lines of it.`]);
    expect(await signs("#files .file-not-drawn")).toEqual(["⟨U+200B⟩"]);
    rmSync(join(worktree, BINARY));
    await app.click("#place-tabs .tab.changes .label");
    await shows("branch");
    await opens(HIDDEN, NAMED[HIDDEN]!);
    await app.click(`${CONTENT} .cm-line`);
    await app.type(CONTENT, "x");
    await app.until(`document.querySelector("${UNSAVED}")`, "the edit unsaved");
    await app.click(row(PLAIN));
    await app.until(`document.getElementById("discard-edit-dialog").open`, "the dialog that asks before another file opens");
    expect(await signs("#discard-edit-sentence")).toEqual(["⟨U+200B⟩"]);
    await app.click("#discard-edit-confirm");
    await app.until(`document.querySelector("${CONTENT} .cm-line")?.textContent === ${JSON.stringify(NAMED[PLAIN])}`, "the other file drawn");
  });

  it("draws the signs of a line the editor draws in parts, and reads the parts it draws alone (S34)", async () => {
    await app.click("#place-tabs .tab.files .label");
    await app.click(row(LONG));
    await app.until(`document.querySelector("#files .file-head .path")?.textContent === "${LONG}" && document.querySelector("${CONTENT} .cm-line")?.textContent.startsWith("a\u200Bb")`, "the long line drawn");
    expect(await app.evaluate(`document.querySelector("${CONTENT} .cm-line").textContent.length < ${LONG_LINE.length}`)).toBe(true);
    expect(await signs(CONTENT)).toEqual(["⟨U+200B⟩", "⟨U+200B⟩"]);
    // With the caret one character before the line's end and its start on the screen, the editor draws two parts of the line, and each sign still stands once.
    await app.evaluate(`document.querySelector("${CONTENT}").focus()`);
    await app.evaluate(`(() => { window.readOfText = []; window.matchAllOfText = String.prototype.matchAll; String.prototype.matchAll = function (pattern) { window.readOfText.push(this.length); return window.matchAllOfText.call(this, pattern); }; })()`);
    await app.key(CONTENT, END);
    await app.until(`document.querySelector("#files .file-text .cm-scroller").scrollLeft > 0 && !document.querySelector("${CONTENT} .unseen")`, "the line's end on the screen");
    await app.key(CONTENT, KEYS.ArrowLeft);
    // The editor scrolls to the caret in its own time after the key, so the start is brought back until it is drawn.
    await app.until(`(document.querySelector("#files .file-text .cm-scroller").scrollLeft = 0, document.querySelector("${CONTENT} .unseen"))`, "the signs at the line's start drawn again");
    expect(await signs(CONTENT)).toEqual(["⟨U+200B⟩", "⟨U+200B⟩"]);
    const read = await app.evaluate<number[]>(`(() => { String.prototype.matchAll = window.matchAllOfText; return window.readOfText; })()`);
    expect(read.length).toBeGreaterThan(0);
    expect(Math.max(...read)).toBeLessThan(LONG_LINE.length / 4);
  });

  it("draws the signs in a file being edited, whose caret passes a run as one character and whose keys delete a run whole, and saves what was typed and nothing else, with the byte order mark it drew no sign for (S34, S37)", async () => {
    await opens(IGNORED, SIGNED[0]![0]);
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing");
    expect((await reads(`${CONTENT} .cm-line`)).slice(0, SIGNED.length)).toEqual(SIGNED.map(([, says]) => says));
    const second = `${CONTENT} > .cm-line:nth-child(2)`;
    /** Waits until the second line's text is `text`. */
    const holds = (text: string, what: string): Promise<void> => app.until(`document.querySelector("${second}").textContent === ${JSON.stringify(text)}`, what);
    await app.click(second);
    await app.key(CONTENT, END);
    // Two letters, then the run: the next letter typed stands before the run, so the caret passed it at one press.
    for (let presses = 0; presses < 3; presses += 1) await app.key(CONTENT, KEYS.ArrowLeft);
    await app.type(CONTENT, "A");
    await holds(`runA${TAGS}it`, "a letter typed before the run");
    await app.key(CONTENT, KEYS.ArrowRight);
    await app.type(CONTENT, "B");
    await holds(`runA${TAGS}Bit`, "a letter typed after the run");
    await app.key(CONTENT, KEYS.Backspace);
    await holds(`runA${TAGS}it`, "the letter after the run deleted");
    await app.key(CONTENT, KEYS.Backspace);
    await holds("runAit", "the run deleted by Backspace");
    await app.key(CONTENT, { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: 4 });
    await app.until(`document.querySelector("${second}").textContent.includes(${JSON.stringify(TAGS)})`, "the run back at an undo");
    await app.key(CONTENT, END);
    for (let presses = 0; presses < 4; presses += 1) await app.key(CONTENT, { ...KEYS.ArrowLeft, modifiers: 8 });
    await app.until(`getSelection().toString() === ${JSON.stringify(`A${TAGS}it`)}`, "the run and a letter on each side selected by the arrow with Shift");
    // As many characters in their place as were selected, so the text keeps its length.
    await app.type(CONTENT, "x\u200By1234");
    await holds("runx\u200By1234", "a hidden character typed over the selection");
    expect(await reads(second)).toEqual(["runx⟨U+200B⟩y1234"]);
    // The fifth line's run stands after four letters, and the delete key takes it from before it.
    const fifth = `${CONTENT} > .cm-line:nth-child(5)`;
    // A press on a sign is a press on the line.
    await app.click(`${fifth} .unseen`);
    await app.key(CONTENT, END);
    for (let presses = 0; presses < 2; presses += 1) await app.key(CONTENT, KEYS.ArrowLeft);
    await app.key(CONTENT, DELETE);
    await app.until(`document.querySelector("${fifth}").textContent === "bells"`, "the run deleted by the delete key");
    const typed = await texts(second);
    await app.key(CONTENT, COMMAND_S);
    await app.until(`document.querySelector("#files .file-said")?.textContent.startsWith("Saved.") && !document.querySelector("${UNSAVED}")`, "the save said");
    expect(readFileSync(join(worktree, IGNORED), "utf8")).toBe(`${MARK}${TEXT.replace(SIGNED[1]![0], typed[0]!).replace("bell\u0007s", "bells")}`);
    expect(git(worktree, "status", "--porcelain")).toBe("");
  });
});
