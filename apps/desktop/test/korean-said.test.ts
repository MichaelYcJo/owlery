// layer: logic
// How a fixture line is told to a person at a typed run's bar
// (`korean-said.ts`, #1228): each space and each full stop of its text, and
// each Space and `.` of its keys, in words; a line that cannot be told is an
// error that names it; and the bytes a pane's process received are told
// by the same rule, a character with no name by its code point. The bars the
// three typed runs show stand in `editor-korean.test.ts`,
// `korean-file-edit-run.test.ts` and `korean-pane.test.ts`.
import { describe, expect, it } from "vitest";
import { readFixture } from "./korean-pane";
import { saidLine, saidText } from "./korean-said";

const line = (text: string, keys: string): { text: string; keys: string } => ({ text, keys });

describe("a fixture line told to a person", () => {
  it("names a full stop and the key `.` apart from the sentence's own punctuation", () => {
    expect(saidLine(line("글.", "r m f ."))).toBe("글, then a full stop (keys: r m f, then the . key)");
  });

  it("names a space in the text and in the keys, with each run of other keys as the fixture writes it", () => {
    expect(saidLine(line("한 글", "g k s Space r m f"))).toBe("한, then a space, then 글 (keys: g k s, then Space, then r m f)");
    expect(saidLine(line("안녕하세요 반갑습니다", "d k s s u d g k t p d y Space q k s r k q t m q s l e k"))).toBe(
      "안녕하세요, then a space, then 반갑습니다 (keys: d k s s u d g k t p d y, then Space, then q k s r k q t m q s l e k)",
    );
  });

  it("drops the empty part before a space the text opens with", () => {
    expect(saidLine(line(" 아", "Space d k"))).toBe("a space, then 아 (keys: Space, then d k)");
  });

  it("tells a line with nothing to name as the fixture holds it", () => {
    expect(saidLine(line("한글", "g k s r m f"))).toBe("한글 (keys: g k s r m f)");
    expect(saidLine(line("한1", "g k s 1"))).toBe("한1 (keys: g k s 1)");
  });

  it("tells each line of the fixture in the tree, and none bare where it holds a space or a full stop", () => {
    for (const each of readFixture().lines) {
      const said = saidLine(each);
      expect(said.endsWith(")"), each.text).toBe(true);
      if (/[ .]/u.test(each.text)) expect(said, each.text).not.toContain(each.text);
    }
  });

  it("throws, naming the line's text, for a character that is no letter, digit, space or full stop", () => {
    expect(() => saidLine(line("글,", "r m f ,"))).toThrow(/"글,".*U\+002C/u);
    expect(() => saidLine(line("a?", "a ?"))).toThrow('"a?"');
  });

  it("throws, naming the line's text, where its spaces and full stops stand in another order than its keys'", () => {
    expect(() => saidLine(line("한 글.", "g k s . r m f Space"))).toThrow('"한 글."');
    expect(() => saidLine(line("한 글", "g k s r m f"))).toThrow('"한 글"');
  });
});

describe("the bytes a pane's process received, told", () => {
  it("tells a space and a full stop by the same words as a line's text", () => {
    expect(saidText("글.")).toBe("글, then a full stop");
    expect(saidText("한 글")).toBe("한, then a space, then 글");
    expect(saidText("글..")).toBe("글, then a full stop, then a full stop");
  });

  it("names a character with no name by its code point, at least four digits in upper case, and goes on", () => {
    expect(saidText("글,")).toBe("글, then the character U+002C");
    expect(saidText("a\u{1F600}.")).toBe("a, then the character U+1F600, then a full stop");
    expect(saidText(Buffer.from([0xff]).toString("utf8"))).toBe("the character U+FFFD");
  });
});
