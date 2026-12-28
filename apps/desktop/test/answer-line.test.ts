// layer: logic
// The one line of a record that a person's typed answer becomes
// (`src/shared/answer-line.ts`, issue #2023). What the record then holds in
// each kind of row is `kept-row-act.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answerLine } from "../src/shared/answer-line";

describe("the line of an answer", () => {
  it("holds every character as typed, with each run of line breaks and other control characters as one space, a tab kept, and the white space at the ends taken off", () => {
    expect(answerLine("  Use `a|b`, <b>한글</b> 🦉 \\n\t")).toBe("Use `a|b`, <b>한글</b> 🦉 \\n");
    expect(answerLine("one\r\n\r\ntwo\u0000three\u2028four\u0085five\u001b[31m\tsix")).toBe("one two three four five [31m\tsix");
    expect(answerLine("half \ud800 a character")).toBe("half \ufffd a character");
  });

  it("is none where the words hold no character that would stand", () => {
    for (const words of ["", "   ", "\n\t\r\n", "\u0000\u2029"]) expect(answerLine(words), JSON.stringify(words)).toBeNull();
  });
});
