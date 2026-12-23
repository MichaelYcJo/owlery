// layer: logic
// The Korean input case's own functions (`korean-pane.ts`) that start no app
// and no process: the steps a recording turns into, a line's Enter, the
// second typing of a line whose bytes differed, the fixture a typed run
// writes and the form it stands in, the verdicts and the bar's sentence, the
// reading of a typed line from the receiver's file, and the words a failed
// line adds of the page and the keyboard. `korean-input.test.ts`
// holds the replayed case and the typed run, and `korean-receiver.test.ts`
// what starts a program.
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { BuiltApp } from "./built-app";
import { barText, conditionsSaid, ENTER, FIXTURE, fixtureAfter, formatFixture, type Line, type LineResult, type Noted, readFixture, Received, type Step, stepsOf, typedTwice, verdicts, waitForTyped, withEnter } from "./korean-pane";
import { pause, STATE_MS, until } from "./waits";

describe("the typed run, without a person", () => {
  const down = (code: string, keyCode: number, key: string): Noted => ({ type: "keydown", code, keyCode, key });
  const up = (code: string, keyCode: number, key: string): Noted => ({ type: "keyup", code, keyCode, key });
  const enter: Step[] = ENTER;

  it("turns each recorded event into the step of its row", () => {
    const noted: Noted[] = [
      down("KeyG", 229, "Process"),
      { type: "compositionstart", data: "" },
      { type: "compositionupdate", data: "ㅎ" },
      { type: "input", inputType: "insertCompositionText", data: "ㅎ" },
      up("KeyG", 71, "ㅎ"),
      down("Digit1", 229, "Process"),
      { type: "compositionend", data: "ㅎ" },
      { type: "input", inputType: "insertText", data: "1" },
      up("Digit1", 49, "1"),
      down("Enter", 13, "Enter"),
      up("Enter", 13, "Enter"),
    ];
    expect(stepsOf(noted)).toEqual([
      { type: "imeKey", code: "KeyG" },
      { type: "compose", text: "ㅎ" },
      { type: "keyUp", code: "KeyG", key: "ㅎ", keyCode: 71 },
      { type: "imeKey", code: "Digit1" },
      { type: "commit", text: "ㅎ" },
      { type: "commit", text: "1" },
      { type: "keyUp", code: "Digit1", key: "1", keyCode: 49 },
      ...enter,
    ]);
  });

  it("takes no inserted text inside a composition for a committed one", () => {
    const noted: Noted[] = [down("KeyG", 229, "Process"), { type: "compositionstart", data: "" }, { type: "input", inputType: "insertText", data: "ㅎ" }, { type: "compositionend", data: "ㅎ" }, up("KeyG", 71, "ㅎ")];
    expect(stepsOf(noted).filter((step) => step.type === "commit")).toEqual([{ type: "commit", text: "ㅎ" }]);
  });

  it("takes the text a plain key inserts for that key's own", () => {
    const noted: Noted[] = [down("Digit1", 49, "1"), { type: "input", inputType: "insertText", data: "1" }, up("Digit1", 49, "1")];
    expect(stepsOf(noted)).toEqual([
      { type: "key", code: "Digit1", key: "1", keyCode: 49, text: "1" },
      { type: "keyUp", code: "Digit1", key: "1", keyCode: 49 },
    ]);
  });

  it("drops a release whose press the record does not hold, and releases a key still pressed at its end", () => {
    // The Enter of the line before is released after its bytes arrived, and this line's Enter after its own.
    expect(stepsOf([up("Enter", 13, "Enter"), down("Enter", 13, "Enter")])).toEqual(enter);
  });

  it("adds Enter to an assumed line, and replays a typed line as it was recorded", () => {
    const steps: Step[] = [{ type: "commit", text: "가" }];
    expect(withEnter({ text: "가", keys: "r k", steps, source: "assumed" })).toEqual([...steps, ...ENTER]);
    expect(withEnter({ text: "가", keys: "r k", steps: [...steps, ...enter], source: "typed" })).toEqual([...steps, ...enter]);
  });

  it("shows a line a second time where its bytes differed, and never a third", async () => {
    const typings = (...bytes: string[]): { asked: boolean[]; type: (again: boolean) => Promise<{ bytes: string; noted: Noted[] }> } => {
      const asked: boolean[] = [];
      return { asked, type: async (again) => (asked.push(again), { bytes: bytes[asked.length - 1]!, noted: [] }) };
    };
    const once = typings("aa");
    expect(await typedTwice("aa", once.type)).toMatchObject({ bytes: "aa", matched: true });
    expect(once.asked).toEqual([false]);
    const slipped = typings("ab", "aa");
    expect(await typedTwice("aa", slipped.type)).toMatchObject({ bytes: "aa", matched: true });
    expect(slipped.asked).toEqual([false, true]);
    const broken = typings("ab", "ac", "aa");
    expect(await typedTwice("aa", broken.type)).toMatchObject({ bytes: "ac", matched: false });
    expect(broken.asked).toEqual([false, true]);
  });

  const agrees: LineResult = { text: "한글", expected: "ed959ceab8800d", typed: "ed959ceab8800d", replay: { steps: enter, bytes: "ed959ceab8800d" } };
  const differs: LineResult = { text: "하나", expected: "ed9598eb82980d", typed: "ed9598eb82980d", replay: { steps: enter, bytes: "ed95980d" } };
  const failed: LineResult = { text: "갑시다", expected: "eab091ec8b9ceb8ba40d", typed: "" };
  const run = { date: "2026-11-20", macos: "26.5", electron: "45.3.3", xterm: "6.0.0" };

  it("gives a line the recorded steps where their replay agreed, and names one whose replay differed", () => {
    const fixture = readFixture();
    const after = fixtureAfter(fixture, [agrees, differs], run);
    expect(after.lines[0]).toEqual({ ...fixture.lines[0], steps: enter, source: "typed" });
    expect(after.lines.slice(1)).toEqual(fixture.lines.slice(1));
    expect(after.typedRun).toEqual({ ...run, replayDiffers: [{ text: "하나", received: "ed95980d" }] });
  });

  it("writes the fixture in the form it stands in", () => {
    const text = readFileSync(FIXTURE, "utf8");
    expect(formatFixture(readFixture())).toBe(text);
    const after = fixtureAfter(readFixture(), [agrees, differs], run);
    expect(JSON.parse(formatFixture(after))).toEqual(after);
  });

  it("prints a verdict for each line, and FAILED for a line typed otherwise", () => {
    expect(verdicts([agrees, differs, failed])).toEqual([
      "한글: typed as expected, and the replay of its recording agrees",
      "하나: typed as expected. The replay of its recording delivered ed95980d, so the line keeps its steps",
      "갑시다: FAILED. Expected eab091ec8b9ceb8ba40d, received nothing",
    ]);
  });

  it("names the line, its keys, the key that ends it and its place in the bar, and says where it asks once more", () => {
    const line: Line = { text: "하나", keys: "g k s k", steps: [], source: "assumed" };
    expect(barText(line, 1, 10, false)).toBe("Line 2 of 10. Click the terminal, then type 하나 (keys: g k s k) once, and press Return. The terminal shows nothing of what you type, so this bar shows what it received: nothing yet.");
    expect(barText(line, 1, 10, true)).toBe(
      "Line 2 of 10, once more: the bytes differed. Click the terminal, then type 하나 (keys: g k s k) once, and press Return. The terminal shows nothing of what you type, so this bar shows what it received: nothing yet.",
    );
  });

  it("says a full stop and a space of the fixture's lines in words, and what arrived by the same rule", () => {
    const lines = readFixture().lines;
    const stopped = lines.findIndex((each) => each.text === "글.");
    const spaced = lines.findIndex((each) => each.text === "한 글");
    expect(barText(lines[stopped] as Line, stopped, lines.length, false)).toBe(
      `Line ${stopped + 1} of ${lines.length}. Click the terminal, then type 글, then a full stop (keys: r m f, then the . key) once, and press Return. The terminal shows nothing of what you type, so this bar shows what it received: nothing yet.`,
    );
    expect(barText(lines[spaced] as Line, spaced, lines.length, false, Buffer.from("한 글"))).toContain("type 한, then a space, then 글 (keys: g k s, then Space, then r m f) once, and press Return.");
    const arrived = (bytes: Buffer): string => barText(lines[stopped] as Line, stopped, lines.length, false, bytes).split("what it received: ")[1] ?? "";
    expect(arrived(Buffer.from("글."))).toBe("글, then a full stop.");
    expect(arrived(Buffer.from("글.글.글."))).toBe("글, then a full stop, then 글, then a full stop, then 글, then a full stop.");
    // A character with no name reads as its code point, and bytes that are no UTF-8 as the replacement character.
    expect(arrived(Buffer.from("글,"))).toBe("글, then the character U+002C.");
    expect(arrived(Buffer.from([0xff]))).toBe("the character U+FFFD.");
  });

  it("reads a typed line once its Enter arrived, and what there is where none does", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-typed-line-"));
    try {
      const file = join(folder, "received");
      writeFileSync(file, "a");
      const received = new Received(file);
      // Later than the moment `typed` waits after an Enter, so a reading that did not wait for the Enter holds "a" alone. The timer sends the act and waits for nothing.
      setTimeout(() => appendFileSync(file, "b\r"), 800);
      expect((await received.typed(STATE_MS)).toString()).toBe("ab\r");
      appendFileSync(file, "c");
      // A bound shorter than `STATE_MS` whose running out is the case's fact: no Enter comes, and `typed` answers with what there is.
      expect((await received.typed(100)).toString()).toBe("c");
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("changes the bar while a line is typed, and lands no change after the line's wait ended", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-typed-bar-"));
    try {
      const file = join(folder, "received");
      writeFileSync(file, "");
      const line = readFixture().lines.find((each) => each.text === "글.") as Line;
      const shown: string[] = [];
      // The bar is put over the page by one call of the page's evaluation, whose script holds the text as JSON.
      const app = { evaluate: async (script: string): Promise<void> => void shown.push(JSON.parse(/bar\.textContent = (".*");/u.exec(script)?.[1] ?? '""') as string) } as unknown as BuiltApp;
      const typing = barText(line, 7, 10, false, Buffer.from("글."));
      const waiting = waitForTyped(app, new Received(file), line, 7, 10, false, STATE_MS);
      // The bar is up at once: the first look is made in the call, before a look's interval has passed.
      expect(shown).toEqual([barText(line, 7, 10, false)]);
      appendFileSync(file, "글.");
      // The bytes typed before the Return show in the bar while no Return has arrived.
      await until(() => (shown.includes(typing) ? true : undefined), "the bar of the bytes typed before the Return");
      appendFileSync(file, "\r");
      expect((await waiting).toString()).toBe("글.\r");
      // A look that finds the bar as it stands puts nothing up again.
      expect(shown.every((text, at) => at === 0 || text !== shown[at - 1])).toBe(true);
      expect(shown.at(-1)).toBe(typing);
      // Bytes after the line's end are the next line's: the bar of this line holds no look at them.
      const settled = shown.length;
      appendFileSync(file, "x");
      // A wait that measures time on purpose: a look of the bar after the line's end would have come within it.
      await pause(500, "a look of the bar after the line's wait, which must not come");
      expect(shown).toHaveLength(settled);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("ends a line's wait only once the look in flight has landed", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-typed-bar-"));
    try {
      const file = join(folder, "received");
      writeFileSync(file, "");
      const line = readFixture().lines.find((each) => each.text === "글.") as Line;
      // A page that answers the first bar at once and holds its answer to every later one until the case lets it go, so a look stands in flight when the line's Return arrives.
      const asked: string[] = [];
      let answer = (): void => undefined;
      const app = {
        evaluate: (script: string): Promise<void> => {
          asked.push(JSON.parse(/bar\.textContent = (".*");/u.exec(script)?.[1] ?? '""') as string);
          return asked.length === 1 ? Promise.resolve() : new Promise<void>((resolve) => (answer = resolve));
        },
      } as unknown as BuiltApp;
      // The receiver's file, read as the run reads it, saying when its wait for the line has returned.
      class Seen extends Received {
        returned = false;
        override async typed(ms: number): Promise<Buffer> {
          const bytes = await super.typed(ms);
          this.returned = true;
          return bytes;
        }
      }
      const received = new Seen(file);
      let ended = false;
      const waiting = waitForTyped(app, received, line, 7, 10, false, STATE_MS).then((bytes) => ((ended = true), bytes));
      appendFileSync(file, "글.");
      await until(() => (asked.length === 2 ? true : undefined), "a look of the bytes typed, which the page holds");
      appendFileSync(file, "\r");
      await until(() => (received.returned ? true : undefined), "the wait for the line's Return");
      expect(ended).toBe(false);
      answer();
      expect((await waiting).toString()).toBe("글.\r");
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});

describe("a failed line of the replayed case", () => {
  it("says whether the page loaded anew since the app's start and how often the pane's textarea lost the keyboard, and what could not be read", () => {
    expect([conditionsSaid(false, 0), conditionsSaid(true, 1), conditionsSaid(null, 3), conditionsSaid(true, null)]).toEqual([
      "; the page had not loaded anew since the app's start, and the pane's textarea never lost the keyboard inside the window during the line",
      "; the page loaded anew under the case since the app's start, and the pane's textarea lost the keyboard once inside the window during the line",
      "; whether the page loaded anew could not be read, and the pane's textarea lost the keyboard 3 times inside the window during the line",
      "; the page loaded anew under the case since the app's start, and the page held no count of the times the pane's textarea lost the keyboard during the line",
    ]);
  });
});
