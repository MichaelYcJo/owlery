// layer: logic
// The Korean input case's own functions (`korean-pane.ts`) that start no app
// and no process: the steps a recording turns into, a line's Enter, the
// second typing of a line whose bytes differed, the fixture a typed run
// writes and the form it stands in, the verdicts and the bar's sentence, and
// the reading of a typed line from the receiver's file. `korean-input.test.ts`
// holds the replayed case and the typed run, and `korean-receiver.test.ts`
// what starts a program.
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { barText, ENTER, FIXTURE, fixtureAfter, formatFixture, type Line, type LineResult, type Noted, readFixture, Received, type Step, stepsOf, typedTwice, verdicts, withEnter } from "./korean-pane";
import { STATE_MS } from "./waits";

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

  it("names the line, its keys and its place in the bar", () => {
    const line: Line = { text: "하나", keys: "g k s k", steps: [], source: "assumed" };
    expect(barText(line, 1, 10, false)).toBe('Line 2 of 10. Click the terminal, then type 하나 (keys: g k s k) and press Enter. The terminal shows nothing of what you type.');
    expect(barText(line, 1, 10, true)).toBe('Line 2 of 10, once more: the bytes differed. Click the terminal, then type 하나 (keys: g k s k) and press Enter. The terminal shows nothing of what you type.');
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
});
