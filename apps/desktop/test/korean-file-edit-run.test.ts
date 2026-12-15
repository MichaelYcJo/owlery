// layer: logic
// The window's editor's Korean replay and typed run's own functions
// (`korean-file-edit.ts`): the items it is given, the bytes each should leave
// in the file, what it prints and what its bar asks of the person.
// `korean-file-edit.test.ts` holds the replay and the typed run.
import { describe, expect, it } from "vitest";
import { barFor, expectedFile, fileItems, fileOf, fileVerdicts, type FileTyped, POINT_AFTER_OTHER, SAVING, savesItself } from "./korean-file-edit";
import { documentOf, koreanItems, OTHER } from "./editor-korean";
import { type Line, readFixture } from "./korean-pane";

/** A line as the fixture writes one: 한 composed and committed by the next consonant, then 글 composed and committed. */
const HANGUL: Line = {
  text: "한글",
  keys: "g k s r m f",
  source: "assumed",
  steps: [
    { type: "imeKey", code: "KeyG" },
    { type: "compose", text: "ㅎ" },
    { type: "keyUp", code: "KeyG", keyCode: 71 },
    { type: "imeKey", code: "KeyK" },
    { type: "compose", text: "하" },
    { type: "keyUp", code: "KeyK", keyCode: 75 },
    { type: "imeKey", code: "KeyS" },
    { type: "compose", text: "한" },
    { type: "keyUp", code: "KeyS", keyCode: 83 },
    { type: "imeKey", code: "KeyR" },
    { type: "commit", text: "한" },
    { type: "compose", text: "ㄱ" },
    { type: "keyUp", code: "KeyR", keyCode: 82 },
    { type: "commit", text: "글" },
  ],
};

const typed = (item: string, expected: string, read: string): FileTyped => ({ item, expected, read, again: false, noted: [] });

describe("the items the window's editor is given", () => {
  const items = fileItems([HANGUL]);

  it("are the lines and endings the other editors' replay is given, then a save asked while the first line's syllable is still composing", () => {
    expect(items.slice(0, -1).map((item) => item.name)).toEqual(koreanItems([HANGUL]).map((item) => item.name));
    const saving = items.at(-1);
    expect(saving).toMatchObject({ name: SAVING, kind: "ending", rest: [], whileComposing: "한", expected: "한" });
    // The syllable is left composing and no act follows, so the save that follows every item meets it; the last key of the syllable ends the item.
    expect(saving?.composing).toEqual(HANGUL.steps.slice(0, 9));
    expect(saving?.endsAt).toEqual({ type: "keydown", code: "KeyS", meta: false });
    expect(saving?.does).toBe('type 한 (keys: g k s), then press nothing: the run presses "Save" while the syllable is composing');
  });

  it("leave the file with the item's text before the line that reads OTHER, and the last line's ending a save keeps", () => {
    expect(fileOf("")).toBe(`\n${OTHER}\n`);
    expect(fileOf("한글\n")).toBe(`한글\n\n${OTHER}\n`);
    expect(fileOf("x")).toBe(`${documentOf("x")}\n`);
    expect(expectedFile(items[0] as (typeof items)[number])).toBe(`한글\n\n${OTHER}\n`);
    expect(expectedFile(items.at(-1) as (typeof items)[number])).toBe(`한\n${OTHER}\n`);
  });

  it("tell the item that saves itself, the save shortcut, from the others, which the run saves by pressing Save", () => {
    expect(items.filter(savesItself).map((item) => item.name)).toEqual(["ended by the save shortcut"]);
  });

  it("find the point after the line that reads OTHER in the window's own drawing", () => {
    expect(POINT_AFTER_OTHER).toContain("#files .file-text .cm-content .cm-line");
    expect(POINT_AFTER_OTHER).toContain(JSON.stringify(OTHER));
  });
});

describe("what the typed run prints and asks", () => {
  it("prints that every line and ending arrived where none read otherwise, and names each that read otherwise with both files", () => {
    expect(fileVerdicts([typed("한글", "a\n", "a\n")])).toEqual(["The window's editor: every line and ending arrived in the file as typed."]);
    expect(fileVerdicts([typed("한글", "a\n", "a\n"), typed("ended by a space", "한 \n", "ㅎ\n"), typed(SAVING, "한\n", "\n")])).toEqual([
      `The window's editor: FAILED ended by a space, which left the file "ㅎ\\n" where "한 \\n" was expected; ${SAVING}, which left the file "\\n" where "한\\n" was expected.`,
    ]);
  });

  it("asks for the line with a full stop and for the line with a space in words, from the fixture's lines", () => {
    const all = fileItems(readFixture().lines);
    const stopped = all.findIndex((item) => item.name === "글.");
    const spaced = all.findIndex((item) => item.name === "한 글");
    expect(barFor(all[stopped] as (typeof all)[number], stopped, all.length, false)).toBe(`The window's editor, ${stopped + 1} of ${all.length}. Type 글, then a full stop (keys: r m f, then the . key), then press Return.`);
    expect(barFor(all[spaced] as (typeof all)[number], spaced, all.length, true)).toBe(
      `The window's editor, ${spaced + 1} of ${all.length}, once more: the file read otherwise. Type 한, then a space, then 글 (keys: g k s, then Space, then r m f), then press Return.`,
    );
  });

  it("asks for an item by its place, and says once more where the file read otherwise", () => {
    expect(barFor({ does: "type 한 (keys: g k s), then press Space" }, 0, 19, false)).toBe("The window's editor, 1 of 19. Type 한 (keys: g k s), then press Space.");
    expect(barFor({ does: "type 한" }, 3, 19, true)).toBe("The window's editor, 4 of 19, once more: the file read otherwise. Type 한.");
  });
});
