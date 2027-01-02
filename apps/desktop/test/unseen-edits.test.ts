// layer: app
// What a person's keys do at the sign of what nobody sees in a file being
// edited in the built app (`src/renderer/unseen-signs.ts`, `editsAtSigns`,
// #2075). The run folder stores one work item, whose worktree holds one file
// of a few lines with such characters, which git ignores, so a save of it
// commits nothing. Each case edits lines of its own and reads the text the
// editor then draws, which a save writes: a digit typed shows where the caret
// stands, since the page's caret has one place on both sides of a sign. A key
// whose work macOS gives to an application's text is sent with the command
// macOS gives for it, which a press of the debugging port has to carry. Every
// character a person could not see stands here as an escape. The login shell
// is a stand-in that names no `claude`, so no shell of the person's and no
// agent runs.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { commitAll } from "./chain-work-item";
import { branchedWorktree, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

/** `go` in the invisible tag characters. */
const TAGS = "\u{E0067}\u{E006F}";
const FILE = "signs.txt";
const CONTENT = "#files .file-text .cm-content";

/** The modifier keys as the debugging port numbers them. */
const [OPTION, CONTROL, COMMAND, SHIFT] = [1, 2, 4, 8];
/** A press of a key with what macOS has a text do at it, where that is more than the key itself. */
interface Press {
  key: string;
  code: string;
  windowsVirtualKeyCode: number;
  modifiers?: number;
  commands?: string[];
  text?: string;
}
const LEFT: Press = { ...KEYS.ArrowLeft, commands: ["moveLeft"] };
const RIGHT: Press = { ...KEYS.ArrowRight, commands: ["moveRight"] };
const BACKSPACE: Press = { ...KEYS.Backspace, commands: ["deleteBackward"] };
const DELETE: Press = { key: "Delete", code: "Delete", windowsVirtualKeyCode: 46, commands: ["deleteForward"] };
/** A letter with Control, and with `modifiers` besides, which macOS gives a work in any text. */
const control = (letter: string, command: string, modifiers = CONTROL): Press => ({ key: letter, code: `Key${letter.toUpperCase()}`, windowsVirtualKeyCode: letter.toUpperCase().charCodeAt(0), modifiers, commands: [command] });
/** The keys that pass a character or a word besides the arrows, to the right and to the left. */
const CONTROL_WORD_LEFT = control("b", "moveWordBackward", CONTROL | OPTION);
const LETTER_WAYS: [Press, Press][] = [
  [control("f", "moveForward"), control("b", "moveBackward")],
  [control("f", "moveWordForward", CONTROL | OPTION), CONTROL_WORD_LEFT],
];
const SELECT_RIGHT: Press = { ...RIGHT, modifiers: SHIFT, commands: ["moveRightAndModifySelection"] };
const WORD_LEFT: Press = { ...LEFT, modifiers: OPTION, commands: ["moveWordLeft"] };
const WORD_RIGHT: Press = { ...RIGHT, modifiers: OPTION, commands: ["moveWordRight"] };
const SELECT_WORD_LEFT: Press = { ...LEFT, modifiers: OPTION | SHIFT, commands: ["moveWordLeftAndModifySelection"] };
const WORD_BACKSPACE: Press = { ...BACKSPACE, modifiers: OPTION, commands: ["deleteWordBackward"] };
const WORD_DELETE: Press = { ...DELETE, modifiers: OPTION, commands: ["deleteWordForward"] };
const LINE_START: Press = { ...LEFT, modifiers: COMMAND, commands: ["moveToLeftEndOfLine"] };
const LINE_END: Press = { ...RIGHT, modifiers: COMMAND, commands: ["moveToRightEndOfLine"] };
const LINE_BACKSPACE: Press = { ...BACKSPACE, modifiers: COMMAND, commands: ["deleteToBeginningOfLine"] };
const KILL = control("k", "deleteToEndOfParagraph");
const ENTER: Press = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r", commands: ["insertNewline"] };
const SHIFT_ENTER: Press = { ...ENTER, modifiers: SHIFT, commands: ["insertLineBreak"] };
const UNDO: Press = { key: "z", code: "KeyZ", windowsVirtualKeyCode: 90, modifiers: COMMAND };
const SAVE: Press = { key: "s", code: "KeyS", windowsVirtualKeyCode: 83, modifiers: COMMAND };
const typed = (text: string): Press => ({ key: text, code: "", windowsVirtualKeyCode: text.toUpperCase().charCodeAt(0), text });

describe("the keys at the sign of what a person cannot see in a file being edited, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let worktree = "";

  /** Waits until the editor draws the lines given and no other. */
  const holds = (lines: string[], what: string): Promise<void> => app.until(`JSON.stringify([...document.querySelectorAll("${CONTENT} > .cm-line")].map((line) => line.textContent)) === ${JSON.stringify(JSON.stringify(lines))}`, what);
  /** Presses each key given, one after another, each at once after the one before it, as a person types. */
  const press = async (...presses: Press[]): Promise<void> => {
    for (const { text, ...key } of presses) {
      await app.rawInput("Input.dispatchKeyEvent", { type: text === undefined ? "rawKeyDown" : "keyDown", ...key, ...(text === undefined ? {} : { text }) });
      await app.rawInput("Input.dispatchKeyEvent", { type: "keyUp", key: key.key, code: key.code, windowsVirtualKeyCode: key.windowsVirtualKeyCode, modifiers: key.modifiers ?? 0 });
    }
  };
  /** Opens the file as the disk holds it, writes `lines` in it first, and puts the caret at the start of its line `at`, counted from one. */
  const edits = async (lines: string[], at: number): Promise<void> => {
    writeFileSync(join(worktree, FILE), `${lines.join("\n")}\n`);
    await app.click("#place-tabs .tab.files .label");
    await app.click(`#files .tree-row[data-path="${FILE}"]`);
    await holds(lines, "the file's lines drawn as the disk holds them");
    await app.until(`document.querySelector("${CONTENT}").getAttribute("contenteditable") === "true"`, "the file taking typing");
    await app.click(`${CONTENT} > .cm-line:nth-child(${String(at)})`);
    await press(LINE_START);
  };
  /** Saves the file and gives what the disk then holds. */
  const saved = async (): Promise<string> => {
    await press(SAVE);
    await app.until(`document.querySelector("#files .file-said")?.textContent.startsWith("Saved.") && !document.querySelector("#place-tabs .tab.files .unsaved-mark")`, "the save said");
    return readFileSync(join(worktree, FILE), "utf8");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    writeFileSync(join(made.repo, ".gitignore"), `${FILE}\n`);
    commitAll(made.repo, "chore: name the file git ignores");
    const place = await branchedWorktree({ folder: made.repo, root: made.root, title: "Edit at a sign" });
    worktree = place.worktree;
    writeFileSync(join(worktree, FILE), "one\n");
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_path=%s\\n' '/usr/bin:/bin'`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun: (runDir) => writeStore(runDir, made.repo, [{ id: 1, title: "Edit at a sign", createdAt: 1, worktree, baseCommit: place.baseCommit, baseBranch: place.baseBranch, branch: place.branch, ownsBranch: true }]) });
    await app.click('#repositories button[data-work-item="1"]');
    await app.until(`document.querySelector("#place-tabs .tab.files")`, "the work item's view with its Files tab");
  }, 180_000);
  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("passes and deletes the sign alone where its character is one with the letter beside it, as a joiner and a variation selector are (S37)", async () => {
    for (const sign of ["\u200D", "\uFE0F"]) {
      await edits([`xa${sign}bc`], 1);
      await press(RIGHT, RIGHT, typed("1"), RIGHT, typed("2"));
      await holds([`xa1${sign}2bc`], "a digit on each side of the sign, one press of the right arrow apart");
      await press(BACKSPACE, LEFT, BACKSPACE);
      await holds([`xa${sign}bc`], "the two digits deleted");
      await press(RIGHT, BACKSPACE);
      await holds(["xabc"], "the sign alone deleted by Backspace after it");
      await press(UNDO, LEFT, DELETE);
      await holds(["xabc"], "the sign alone deleted by Delete before it");
      await press(UNDO);
      await holds([`xa${sign}bc`], "the sign back");
      await press(LINE_START, RIGHT, RIGHT, SELECT_RIGHT, typed("3"));
      await holds(["xa3bc"], "the sign alone selected and typed over");
      await press(UNDO);
      for (const [right, left] of LETTER_WAYS) {
        await press(LINE_START, RIGHT, RIGHT, right, typed("4"));
        await holds([`xa${sign}4bc`], "a digit after the sign, which Control and F passed");
        await press(BACKSPACE, left, typed("5"));
        await holds([`xa5${sign}bc`], "a digit before the sign, which Control and B passed");
        await press(BACKSPACE);
      }
      // An arrow over a selection leaves the caret at the selection's end, and the sign after it where it stands.
      await press(LINE_START, RIGHT, SELECT_RIGHT, RIGHT, typed("6"));
      await holds([`xa6${sign}bc`], "a digit at the end of the selection the right arrow let go");
      await saved();
    }
  });

  it("passes a sign between letters that run from right to left by one press of the arrow that goes on through them", async () => {
    await edits(["\u05E9\u05DC\u05D5\u05DD\u200F\u05D0\u05D1 x"], 1);
    await press(RIGHT, RIGHT, RIGHT, RIGHT, RIGHT, typed("1"));
    await holds(["\u05E9\u05DC\u05D5\u05DD\u200F1\u05D0\u05D1 x"], "a digit after the sign");
    await press(BACKSPACE, LEFT, typed("2"));
    await holds(["\u05E9\u05DC\u05D5\u05DD2\u200F\u05D0\u05D1 x"], "a digit before the sign");
    await saved();
  });

  it("goes on past a sign by the keys that take a word or the rest of a line, and deletes the whole sign by them (S37)", async () => {
    const line = "const name\u200B = 1;";
    await edits([line], 1);
    await press(WORD_RIGHT, WORD_RIGHT, WORD_RIGHT, typed("1"));
    await holds(["const name\u200B1 = 1;"], "a digit after the sign, which Option and the right arrow passed");
    await press(BACKSPACE, WORD_LEFT, WORD_LEFT, typed("2"));
    await holds(["const 2name\u200B = 1;"], "a digit before the word, where Option and the left arrow came past the sign");
    await press(BACKSPACE, WORD_RIGHT, RIGHT, CONTROL_WORD_LEFT, typed("4"));
    await holds(["const name4\u200B = 1;"], "a digit before the sign, which Control, Option and B passed");
    await press(BACKSPACE, RIGHT, SELECT_WORD_LEFT, typed("3"));
    await holds(["const name3 = 1;"], "the sign selected by Option, Shift and the left arrow, and typed over");
    await press(UNDO);
    await holds([line], "the sign back");
    await press(LINE_START, WORD_RIGHT, WORD_RIGHT, RIGHT, WORD_BACKSPACE);
    await holds(["const name = 1;"], "the sign deleted by Option and Backspace");
    await press(UNDO, LINE_START, WORD_RIGHT, WORD_RIGHT, WORD_DELETE);
    await holds(["const name = 1;"], "the sign deleted by Option and Delete");
    await press(UNDO, LINE_START, WORD_RIGHT, WORD_RIGHT, KILL);
    await holds(["const name"], "the sign deleted with the rest of the line by Control and K before it");
    await press(UNDO, LINE_START, RIGHT, KILL);
    await holds(["c"], "the rest of the line deleted by Control and K");
    await press(UNDO, LINE_START, WORD_RIGHT, WORD_RIGHT, RIGHT, LINE_BACKSPACE);
    await holds([" = 1;"], "the sign deleted with the line before it by Command and Backspace after it");
    await press(UNDO, LINE_END, LEFT, LINE_BACKSPACE);
    await holds([";"], "the line before the caret deleted by Command and Backspace");
    await saved();
  });

  it("keeps two signs that a deletion brings together while the caret stands between them, and draws one once it leaves", async () => {
    // Joined, the two runs are so long that the editor draws the line's start and the place of the caret as two parts, which both touch them.
    await edits([`ef${"\u200B".repeat(3_900)}`, `${TAGS.repeat(900)}gh`], 1);
    const signs = (drawn: string[], what: string): Promise<void> => app.until(`JSON.stringify([...document.querySelectorAll("${CONTENT} .unseen")].map((sign) => sign.dataset.sign)) === ${JSON.stringify(JSON.stringify(drawn))}`, what);
    await press(LINE_END, DELETE);
    await app.until(`document.querySelectorAll("${CONTENT} > .cm-line").length === 1`, "the two lines joined");
    await signs(["⟨U+200B and 3899 more⟩", "⟨U+E0067 and 1799 more⟩"], "two signs with the caret between them");
    await press(LEFT);
    await signs(["⟨U+200B and 5699 more⟩"], "one sign once the caret left");
    await saved();
  });

  it("starts a line at Enter over a selection that ends before a sign, with Shift and without, and types on before the sign (S37)", async () => {
    for (const enter of [ENTER, SHIFT_ENTER]) {
      await edits(["ab", `${TAGS}cd`], 1);
      await press(LINE_END, SELECT_RIGHT, enter, typed("s"));
      await holds(["ab", `s${TAGS}cd`], "a letter typed at the start of the new line");
      await saved();
    }
  });

  it("puts what is typed or composed over a selection in its place, with a sign on either side of it, and saves it so (S37)", async () => {
    const lines = ["ab", `${TAGS}cd`, "ef\u200B", `${TAGS}gh`, `i\u200Bj`, "kl", `${TAGS}mn`];
    await edits(lines, 1);
    await press(LINE_END, SELECT_RIGHT, typed("q"), typed("r"));
    await holds([`abqr${TAGS}cd`, ...lines.slice(2)], "two letters typed over the line break before a sign");
    await app.click(`${CONTENT} > .cm-line:nth-child(2)`);
    // The editor reads the page's selection when the page says that it changed, and this listener hears that after the editor's does. The port's composition comes at once after the key, as no person's does.
    await app.evaluate(`document.addEventListener("selectionchange", () => { window.selectedOfText = getSelection().toString(); })`);
    await press(LINE_END, SELECT_RIGHT);
    await app.until(`window.selectedOfText === "\\n"`, "the line break between two signs selected");
    for (const text of ["\u3147", "\uD55C"]) await app.rawInput("Input.imeSetComposition", { text, selectionStart: 1, selectionEnd: 1 });
    await app.rawInput("Input.insertText", { text: "\uD55C" });
    await app.rawInput("Input.imeSetComposition", { text: "\uAE00", selectionStart: 1, selectionEnd: 1 });
    await app.rawInput("Input.insertText", { text: "\uAE00" });
    await holds([`abqr${TAGS}cd`, `ef\u200B\uD55C\uAE00${TAGS}gh`, ...lines.slice(4)], "two syllables composed over the line break between two signs");
    // A letter being composed right after a sign and taken back takes nothing of the sign with it.
    await app.click(`${CONTENT} > .cm-line:nth-child(3)`);
    await press(LINE_START, RIGHT, RIGHT);
    for (const text of ["\u3147", ""]) await app.rawInput("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length });
    await press(typed("s"));
    await holds([`abqr${TAGS}cd`, `ef\u200B\uD55C\uAE00${TAGS}gh`, "i\u200Bsj", ...lines.slice(5)], "a letter typed after the sign, in the place of one composed and taken back");
    await press(BACKSPACE);
    await app.click(`${CONTENT} > .cm-line:nth-child(4)`);
    await press(LINE_END, DELETE, typed("t"));
    const edited = [`abqr${TAGS}cd`, `ef\u200B\uD55C\uAE00${TAGS}gh`, "i\u200Bj", `klt${TAGS}mn`];
    await holds(edited, "two lines joined by Delete before a sign, and a letter typed there");
    expect(await saved()).toBe(`${edited.join("\n")}\n`);
  });

  it("selects over a line break into a line with a sign while the window is behind, and keeps the text (S37)", async () => {
    const lines = ["ab", "c\u200Bde", "fg"];
    await edits(lines, 1);
    await press(LINE_END);
    // The page is busy while the keys arrive, so it takes them one right after another.
    await app.evaluate(`void setTimeout(() => { const until = performance.now() + 600; while (performance.now() < until); })`);
    await Promise.all([press(typed("r")), press(SELECT_RIGHT), press(SELECT_RIGHT)]);
    await app.until(`getSelection().toString() === "\\nc"`, "the line break and a letter selected");
    await holds(["abr", ...lines.slice(1)], "the text with the letter typed and nothing taken");
    await saved();
  });
});
