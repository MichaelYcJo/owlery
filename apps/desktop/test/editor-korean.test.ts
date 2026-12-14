// layer: logic
// The Korean replay's and the typed run's own functions (`editor-korean.ts`):
// the components the replay runs for, none without the measurement's
// variable, and no typed run without its own (acceptance row A2 of #1082);
// the lines and endings each component is given and what each should leave;
// the replay's table; and the typed run's end of an item, its bar and what
// it prints, its line of the scene's pane among them (#1230).
// `editor-measurement.test.ts` holds the replay, and `editor-typed.test.ts`
// the typed run.
import { describe, expect, it } from "vitest";
import { barOf, committedBy, documentOf, type EditorNoted, endedBy, HANJA, type KoreanRead, koreanItems, koreanTable, OTHER, paneLine, replaysOf, shown, type TypedResult, typedLines, typedRunning, typedVerdicts } from "./editor-korean";
import { launchesOf } from "./editor-measurement";
import { ENTER, type Line, readFixture, type Step } from "./korean-pane";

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

/** A line that types a space before its syllable. */
const SPACED: Line = {
  text: " 아",
  keys: "Space d k",
  source: "assumed",
  steps: [
    { type: "key", code: "Space", key: " ", keyCode: 32, text: " " },
    { type: "keyUp", code: "Space", key: " ", keyCode: 32 },
    { type: "imeKey", code: "KeyD" },
    { type: "compose", text: "ㅇ" },
    { type: "keyUp", code: "KeyD", keyCode: 68 },
    { type: "imeKey", code: "KeyK" },
    { type: "compose", text: "아" },
    { type: "keyUp", code: "KeyK", keyCode: 75 },
    { type: "commit", text: "아" },
  ],
};

describe("the Korean replay's components", () => {
  it("are none without `OWLERY_MEASURE_EDITORS`, and there is no typed run without `OWLERY_EDITOR_TYPED`, so the suite's run of either file starts no app and fetches no package (A2)", () => {
    expect(replaysOf({})).toEqual([]);
    expect(replaysOf({ OWLERY_EDITOR_SCENARIOS: "korean", OWLERY_MEASURE_EDITORS: "0" })).toEqual([]);
    expect(typedRunning({})).toBe(false);
    expect(typedRunning({ OWLERY_EDITOR_TYPED: "0" })).toBe(false);
    expect(typedRunning({ OWLERY_EDITOR_TYPED: "1" })).toBe(true);
  });

  it("are both components where the scenarios are not named or name `korean`, which adds no launch of the memory, and none where the scenarios named leave it out", () => {
    expect(replaysOf({ OWLERY_MEASURE_EDITORS: "1" }).map(({ name }) => name)).toEqual(["codemirror", "monaco"]);
    expect(replaysOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "korean" }).map(({ name }) => name)).toEqual(["codemirror", "monaco"]);
    expect(launchesOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "korean" })).toEqual([]);
    expect(launchesOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "before, korean", OWLERY_EDITOR_RUNS: "1" })).toEqual([{ scenario: "before", candidate: null, run: 1 }]);
    expect(replaysOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "open" })).toEqual([]);
    expect(() => replaysOf({ OWLERY_MEASURE_EDITORS: "1", OWLERY_EDITOR_SCENARIOS: "koran" })).toThrow('OWLERY_EDITOR_SCENARIOS names "koran"');
  });
});

describe("what each component is given", () => {
  const [line, spaced, ...endings] = koreanItems([HANGUL, SPACED]);

  it("takes each line with its Enter, read while its first whole syllable is composed and once the line is typed", () => {
    expect(line).toMatchObject({ name: "한글", kind: "line", whileComposing: "하", expected: "한글\n", endsAt: { type: "keydown", code: "Enter", meta: false } });
    expect(line?.composing).toEqual(HANGUL.steps.slice(0, 5));
    expect([...(line?.composing ?? []), ...(line?.rest ?? [])]).toEqual([...HANGUL.steps, ...ENTER]);
    expect(line?.does).toBe("type 한글 (keys: g k s r m f), then press Return");
    // What the steps before the syllable committed stands before it in the document.
    expect(spaced).toMatchObject({ whileComposing: " 아", expected: " 아\n" });
  });

  it("says a full stop and a space of the fixture's lines in words, and the bar carries them after the component and the place", () => {
    const items = koreanItems(readFixture().lines);
    const does = (name: string): string => items.find((item) => item.name === name)?.does ?? "";
    expect(does("글.")).toBe("type 글, then a full stop (keys: r m f, then the . key), then press Return");
    expect(does("한 글")).toBe("type 한, then a space, then 글 (keys: g k s, then Space, then r m f), then press Return");
    expect(does("안녕하세요 반갑습니다")).toBe("type 안녕하세요, then a space, then 반갑습니다 (keys: d k s s u d g k t p d y, then Space, then q k s r k q t m q s l e k), then press Return");
    expect(does("한글")).toBe("type 한글 (keys: g k s r m f), then press Return");
    const at = items.findIndex((item) => item.name === "글.");
    expect(barOf("Monaco", does("글."), at, items.length, false)).toBe(`Monaco, ${at + 1} of ${items.length}. Type 글, then a full stop (keys: r m f, then the . key), then press Return.`);
    expect(koreanItems([SPACED])[0]?.does).toBe("type a space, then 아 (keys: Space, then d k), then press Return");
  });

  it("composes no item of a line it cannot say, and names the line", () => {
    expect(() => koreanItems([HANGUL, { ...HANGUL, text: "한글?", keys: "g k s r m f ?" }])).toThrow('"한글?"');
  });

  it("ends the first line's syllable left composing in each way, committing it before a key, a press or the shortcut, and not where the keyboard leaves", () => {
    const composing = HANGUL.steps.slice(0, 9);
    expect(endings.map((ending) => [ending.name, ending.expected])).toEqual([
      ["ended by a space", "한 "],
      ["ended by a digit", "한1"],
      ["ended by Enter", "한\n"],
      ["ended by an arrow key", "한"],
      ["ended by a press of the pointer", "한"],
      ["ended by the save shortcut", "한"],
      ["ended by Escape", "한"],
      ["ended by the keyboard leaving the editor", "한"],
    ]);
    for (const ending of endings) expect([ending.kind, ending.composing, ending.whileComposing]).toEqual(["ending", composing, "한"]);
    const commit: Step = { type: "commit", text: "한" };
    expect(endings[0]?.rest).toEqual([commit, { type: "key", code: "Space", key: " ", keyCode: 32, text: " " }, { type: "keyUp", code: "Space", key: " ", keyCode: 32 }]);
    expect(endings[2]?.rest).toEqual([commit, ...ENTER]);
    expect(endings[3]?.rest).toEqual([commit, { type: "key", code: "ArrowLeft", key: "ArrowLeft", keyCode: 37 }, { type: "keyUp", code: "ArrowLeft", key: "ArrowLeft", keyCode: 37 }]);
    expect(endings.slice(4).map((ending) => ending.rest)).toEqual([[commit, { type: "pointer" }], [commit, { type: "save" }], [commit, { type: "key", code: "Escape", key: "Escape", keyCode: 27 }, { type: "keyUp", code: "Escape", key: "Escape", keyCode: 27 }], [{ type: "leave" }]]);
  });

  it("asks the person for each ending by the syllable's keys and the act, and ends it at that act's key or press, the last key of the syllable where the run itself moves the keyboard", () => {
    expect(endings.map((ending) => ending.does)).toEqual([
      "type 한 (keys: g k s), then press Space",
      "type 한 (keys: g k s), then press 1",
      "type 한 (keys: g k s), then press Return",
      "type 한 (keys: g k s), then press the left arrow",
      `type 한 (keys: g k s), then click just after the end of the line that reads "${OTHER}"`,
      "type 한 (keys: g k s), then press Command-S",
      "type 한 (keys: g k s), then press Escape",
      "type 한 (keys: g k s), then press nothing else: the run moves the keyboard out of the editor",
    ]);
    expect(endings.map((ending) => ending.endsAt)).toEqual([
      { type: "keydown", code: "Space", meta: false },
      { type: "keydown", code: "Digit1", meta: false },
      { type: "keydown", code: "Enter", meta: false },
      { type: "keydown", code: "ArrowLeft", meta: false },
      { type: "mousedown" },
      { type: "keydown", code: "KeyS", meta: true },
      { type: "keydown", code: "Escape", meta: false },
      { type: "keydown", code: "KeyS", meta: false },
    ]);
  });

  it("takes every line of the fixture, then every ending, and refuses a fixture of no line or whose first line leaves no whole syllable composing", () => {
    const lines = readFixture().lines;
    const items = koreanItems(lines);
    expect(items.filter((item) => item.kind === "line").map((item) => item.name)).toEqual(lines.map((each) => each.text));
    expect(items.filter((item) => item.kind === "ending")).toHaveLength(endings.length);
    const digit: Line = { text: "1", keys: "1", source: "assumed", steps: [{ type: "key", code: "Digit1", key: "1", keyCode: 49, text: "1" }, { type: "keyUp", code: "Digit1", key: "1", keyCode: 49 }] };
    expect(() => koreanItems([digit])).toThrow("The fixture's first line, 1, leaves no whole syllable composing before its first commit");
    const consonant: Line = { text: "ㅎ", keys: "g", source: "assumed", steps: [{ type: "imeKey", code: "KeyG" }, { type: "compose", text: "ㅎ" }, { type: "keyUp", code: "KeyG", keyCode: 71 }, { type: "commit", text: "ㅎ" }] };
    expect(() => koreanItems([consonant])).toThrow("The fixture's first line, ㅎ, leaves no whole syllable composing before its first commit");
    expect(() => koreanItems([])).toThrow("The fixture holds no line.");
  });

  it("counts as committed each commit's text and each plain key's, Enter as a new line", () => {
    expect(committedBy([{ type: "commit", text: "한" }, { type: "compose", text: "ㄱ" }, { type: "key", code: "Space", key: " ", keyCode: 32, text: " " }, ...ENTER, { type: "key", code: "Escape", key: "Escape", keyCode: 27 }])).toBe("한 \n");
  });
});

describe("the replay's table", () => {
  const read = (over: Partial<KoreanRead>): KoreanRead => ({ candidate: "codemirror", item: "한글", expected: documentOf("한글\n"), read: documentOf("한글\n"), whileComposing: documentOf("하"), composed: documentOf("하"), ...over });

  it("says for each component and item whether the document read the expected text and held the syllable while composed, with what it read where not", () => {
    const printed = koreanTable([
      read({}),
      read({ candidate: "monaco", read: documentOf("한\n글"), composed: documentOf("") }),
      read({ item: "1", expected: documentOf("1\n"), read: "1", whileComposing: null, composed: null }),
    ]).split("\n");
    expect(printed).toContain('| CodeMirror 6 | 한글 | yes | "한글\\n" | yes |');
    expect(printed).toContain('| Monaco | 한글 | no: "한글\\n" expected | "한\\n글" | no: the document read "", and "하" was expected |');
    expect(printed).toContain('| CodeMirror 6 | 1 | no: "1\\n" expected | "1" | not read: the line composes no whole syllable |');
    expect(printed.at(-1)).toContain("The order of the events at each ending is assumed");
  });

  it("shows a document by its first lines where its last is the other line, and whole otherwise", () => {
    expect(shown(documentOf("한 "))).toBe('"한 "');
    expect(shown(`한${OTHER}`)).toBe(JSON.stringify(`한${OTHER}`));
  });
});

describe("the typed run, without a person", () => {
  const event = (over: Partial<EditorNoted>): EditorNoted => ({ type: "keydown", code: "KeyS", meta: false, inEditor: true, ...over });
  const result = (over: Partial<TypedResult>): TypedResult => ({ candidate: "codemirror", item: "한글", expected: documentOf("한글\n"), read: documentOf("한글\n"), again: false, notedBefore: [], notedFirst: [], noted: [], pane: { printers: 1, daemon: true, tab: true }, ...over });

  it("ends an item at its key with Command held as it names, or at a press of the pointer in the editor alone", () => {
    expect(endedBy({ type: "keydown", code: "KeyS", meta: true }, [event({})])).toBe(false);
    expect(endedBy({ type: "keydown", code: "KeyS", meta: true }, [event({}), event({ meta: true })])).toBe(true);
    expect(endedBy({ type: "keydown", code: "KeyS", meta: false }, [event({ meta: true })])).toBe(false);
    expect(endedBy({ type: "keydown", code: "Enter", meta: false }, [event({ type: "keyup", code: "Enter" })])).toBe(false);
    expect(endedBy({ type: "mousedown" }, [event({ type: "mousedown", inEditor: false })])).toBe(false);
    expect(endedBy({ type: "mousedown" }, [event({ type: "mousedown" })])).toBe(true);
  });

  it("names the component, the item's place and what to do in the bar, and says where it asks once more", () => {
    expect(barOf("Monaco", HANJA.does, 18, 19, false)).toBe("Monaco, 19 of 19. Type 한 (keys: g k s), press Option-Return, choose a Hanja in the window that opens and press Return, then press the right arrow.");
    expect(barOf("CodeMirror 6", "type 한 (keys: g k s), then press 1", 0, 19, true)).toBe("CodeMirror 6, 1 of 19, once more: the document read otherwise. Type 한 (keys: g k s), then press 1.");
  });

  it("prints for each component what read otherwise or that nothing did, the document after the Hanja conversion or how many items it took before the run ended, and the three questions only eyes answer", () => {
    const printed = typedVerdicts([
      result({}),
      result({ item: "a Hanja conversion", expected: null, read: documentOf("韓") }),
      result({ candidate: "monaco", read: documentOf("한\n글"), again: true }),
      result({ candidate: "monaco", item: "ended by Escape", expected: documentOf("한"), read: documentOf("") }),
    ]);
    expect(printed).toEqual([
      "CodeMirror 6: every line and ending arrived as typed.",
      'CodeMirror 6: after the Hanja conversion the document read "韓".',
      'Monaco: FAILED 한글, which read "한\\n글" where "한글\\n" was expected; ended by Escape, which read "" where "한" was expected.',
      "Monaco: the run ended after 2 of its items, before the Hanja conversion.",
      "",
      "Answer for each component, from what you saw:",
      "1. Was the syllable being composed drawn at the caret?",
      "2. Did the candidate window of the Hanja conversion open at the caret?",
      "3. Did the Hanja you chose there replace the syllable?",
    ]);
  });

  it("prints no line of a component the run ended before", () => {
    expect(typedVerdicts([result({})]).filter((line) => line.startsWith("Monaco"))).toEqual([]);
  });

  const held = { printers: 1, daemon: true, tab: true };
  const closed = { printers: 0, daemon: true, tab: false };

  it("says the pane's process ran through every item and to the typing's end where every reading holds the scene's count", () => {
    expect(paneLine([result({}), result({ candidate: "monaco" })], { noted: [], pane: held }, 1)).toBe("The pane's process ran through every item and to the typing's end: the scene's printers read 1 of 1 at each reading.");
  });

  it("says the typing's end was not read where every item's reading holds the count and the run kept no reading at the typing's end", () => {
    expect(paneLine([result({}), result({ candidate: "monaco" })], null, 1)).toBe("The pane's process ran through every item: the scene's printers read 1 of 1 after each. The typing's end was not read.");
  });

  it("names the first item after which the scene's printers read otherwise, with its tab and daemon readings and where the keys up to it stand", () => {
    expect(paneLine([result({}), result({ item: "하나", pane: closed }), result({ candidate: "monaco", pane: { printers: 0, daemon: false, tab: true } })], { noted: [], pane: closed }, 1)).toBe(
      "The pane's process did not run through the typing: after CodeMirror 6's item 2, 하나, the scene's printers read 0 of 1, the strip of tabs no longer held the pane's tab, and the daemon still ran. The keys pressed up to that reading stand in that item's notedBefore, notedFirst and noted in the record, and in those of CodeMirror 6's item 1, 한글.",
    );
    expect(paneLine([result({}), result({ candidate: "monaco", pane: { printers: 0, daemon: false, tab: true } })], null, 1)).toBe(
      "The pane's process did not run through the typing: after Monaco's item 1, 한글, the scene's printers read 0 of 1, the strip of tabs still held the pane's tab, and the daemon had ended. The keys pressed up to that reading stand in that item's notedBefore, notedFirst and noted in the record, and in those of CodeMirror 6's item 1, 한글.",
    );
  });

  it("names no item before the run's first item where its reading is the first other than the count", () => {
    expect(paneLine([result({ pane: closed })], null, 1)).toBe(
      "The pane's process did not run through the typing: after CodeMirror 6's item 1, 한글, the scene's printers read 0 of 1, the strip of tabs no longer held the pane's tab, and the daemon still ran. The keys pressed up to that reading stand in that item's notedBefore, notedFirst and noted in the record.",
    );
  });

  it("names the reading as the typing ended, after the last item that ended, where it is the first other than the count", () => {
    expect(paneLine([result({}), result({ candidate: "monaco", item: "a Hanja conversion" })], { noted: [], pane: { printers: 0, daemon: false, tab: false } }, 1)).toBe(
      "The pane's process did not run through the typing: as the typing ended, after Monaco's item 1, a Hanja conversion, the scene's printers read 0 of 1, the strip of tabs no longer held the pane's tab, and the daemon had ended. The keys pressed up to that reading stand in the record's typingEnd, and in the notedBefore, notedFirst and noted of Monaco's item 1, a Hanja conversion.",
    );
  });

  it("names the reading as the typing ended before the run's first item where no item ended", () => {
    expect(paneLine([], { noted: [], pane: closed }, 1)).toBe(
      "The pane's process did not run through the typing: as the typing ended, before the run's first item, the scene's printers read 0 of 1, the strip of tabs no longer held the pane's tab, and the daemon still ran. The keys pressed up to that reading stand in the record's typingEnd.",
    );
  });

  it("prints the pane's line and the record's path where the case ended before any reading, and the verdicts first where an item ended", () => {
    expect(typedLines([], null, 1, "/tmp/owlery-editors-typed-x/record.json")).toEqual([
      "The pane was not read: no item ended, and the typing's end was not read.",
      "",
      "Every event the typing produced is in /tmp/owlery-editors-typed-x/record.json.",
    ]);
    expect(typedLines([result({})], null, 1, "/tmp/owlery-editors-typed-x/record.json").slice(0, 2)).toEqual(["CodeMirror 6: every line and ending arrived as typed.", "CodeMirror 6: the run ended after 1 of its items, before the Hanja conversion."]);
  });

  it("says the pane was not read where no item ended and the typing's end was not read", () => {
    expect(paneLine([], null, 1)).toBe("The pane was not read: no item ended, and the typing's end was not read.");
  });
});
