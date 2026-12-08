// layer: logic
// The output a pane keeps for a client that attaches later
// (`src/daemon/buffer.ts#OutputBuffer`): where it cuts old output, and the
// private modes it keeps once it was emptied. Each case appends text and
// reads what the buffer holds; none starts a pane.
import { describe, expect, it } from "vitest";
import { OutputBuffer } from "../src/daemon/buffer";

describe("OutputBuffer", () => {
  it("keeps all of the output while it is within its size", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ab\ncdef\n");
  });

  it("opens at the first character after a line break once it dropped old output, so at no escape sequence's middle", () => {
    const buffer = new OutputBuffer(16);
    buffer.append("one\r\n\u001b[31mtwo\u001b[0m\r\n");
    // The first piece is already over the size and loses its first line. The second puts the cut inside `\u001b[0m`, the colour sequence that closes the line `two`.
    buffer.append("three\r\nfour");
    expect(buffer.text()).toBe("three\r\nfour");
  });

  it("keeps a line whole where the cut falls at its start, between two pieces of output or inside one", () => {
    const between = new OutputBuffer(6);
    between.append("abc\n");
    between.append("def\ngh");
    expect(between.text()).toBe("def\ngh");
    const inside = new OutputBuffer(5);
    inside.append("abc\nde\nfg");
    expect(inside.text()).toBe("de\nfg");
  });

  it("counts what it keeps after it dropped a line's rest, so later output is cut at its size again", () => {
    const buffer = new OutputBuffer(8);
    buffer.append("abcdef\ngh\nij");
    buffer.append("klmnop");
    expect(buffer.text()).toBe("ijklmnop");
  });

  it("cuts at the count of characters where what it keeps holds no line break", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    expect(buffer.text()).toBe("cdefghijkl");
  });

  it("drops the rest of a line that had no line break yet at the first line break that follows it", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("abcdef");
    buffer.append("ghijkl");
    buffer.append("\nmn");
    expect(buffer.text()).toBe("mn");
    // The pieces dropped before the line break's own are counted out as well.
    buffer.append("opqrstuv");
    expect(buffer.text()).toBe("mnopqrstuv");
  });

  it("keeps what the count of characters left where the first line break stands past the first 4,096 characters it keeps", () => {
    const buffer = new OutputBuffer(8000);
    buffer.append("a".repeat(8000));
    // 2,002 characters are over the size, so the line break is the 6,000th character kept, near the start of a long piece.
    buffer.append(`b\n${"c".repeat(2000)}`);
    expect(buffer.text()).toBe(`${"a".repeat(5998)}b\n${"c".repeat(2000)}`);
  });

  it("drops through a line break that is the 4,096th character it keeps, and nothing where it is the 4,097th", () => {
    const within = new OutputBuffer(5000);
    // One character is over the size in each buffer.
    within.append(`${"a".repeat(4096)}\n${"z".repeat(904)}`);
    expect(within.text()).toBe("z".repeat(904));
    const past = new OutputBuffer(5000);
    past.append(`${"a".repeat(4097)}\n${"z".repeat(903)}`);
    expect(past.text()).toBe(`${"a".repeat(4096)}\n${"z".repeat(903)}`);
  });

  it("holds nothing once it was emptied, and keeps what is printed afterwards under its size as before", () => {
    const buffer = new OutputBuffer(10);
    buffer.append("ab\ncd");
    buffer.clear();
    expect(buffer.text()).toBe("");
    buffer.append("ef\n");
    expect(buffer.text()).toBe("ef\n");
    // The count starts again: ten characters fit, and the eleventh drops the first line.
    buffer.append("ghijklm");
    expect(buffer.text()).toBe("ef\nghijklm");
    buffer.append("\nn");
    expect(buffer.text()).toBe("ghijklm\nn");
  });

  it("drops its older output at once, from a line's start, where its size is made smaller, and keeps more of what is printed afterwards where it is made larger (scenario B2)", () => {
    const buffer = new OutputBuffer(12);
    buffer.append("ab\ncd\nefgh\n");
    buffer.setLimit(6);
    // Six characters open at "\nefgh\n", inside the line "cd", whose rest is dropped through its line break.
    expect(buffer.text()).toBe("efgh\n");
    buffer.setLimit(20);
    buffer.append("ijklmnopqrst");
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
    // A limit that holds what is kept drops nothing.
    buffer.setLimit(17);
    expect(buffer.text()).toBe("efgh\nijklmnopqrst");
  });

  /** What a buffer keeps of a text once it was emptied with its modes kept. */
  const modesOf = (text: string): string => {
    const buffer = new OutputBuffer(1000);
    buffer.append(text);
    buffer.clear(true);
    return buffer.text();
  };

  it("keeps a private mode that was set, first in what it holds once it was emptied with its modes kept, and keeps it again at the next such emptying", () => {
    const buffer = new OutputBuffer(1000);
    // The sequence arrived in two pieces.
    buffer.append("a line\r\n\u001b[?20");
    buffer.append("04hanother\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    buffer.append("later\r\n");
    expect(buffer.text()).toBe("\u001b[?2004hlater\r\n");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?2004h");
    // What it kept counts toward its size, as what is printed does: the thirteenth character drops the first line, and the sequence is in it.
    const small = new OutputBuffer(12);
    small.append("\u001b[?25l");
    small.clear(true);
    small.append("abcdef\n");
    expect(small.text()).toBe("");
  });

  it("keeps none of the modes where it is emptied without them", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("\u001b[?2004ha line\r\n");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it("keeps a mode that was set and later reset as reset", () => {
    expect(modesOf("\u001b[?2004hone\r\n\u001b[?2004ltwo\r\n")).toBe("\u001b[?2004l");
  });

  it("reads a mode's number as a number, so one written with a zero before it names the same mode", () => {
    expect(modesOf("\u001b[?025l\u001b[?25h")).toBe("\u001b[?25h");
  });

  it("keeps the sequence its output stopped inside after the modes, so what the program prints next completes it", () => {
    const buffer = new OutputBuffer(1000);
    buffer.append("a line\r\n\u001b[?1000h\u001b[?20");
    buffer.clear(true);
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?20");
    buffer.append("04hrest\r\n");
    expect(buffer.text()).toBe("\u001b[?1000h\u001b[?2004hrest\r\n");
    // Emptied without its modes, it keeps no unfinished sequence either.
    buffer.append("\u001b[?20");
    buffer.clear();
    expect(buffer.text()).toBe("");
  });

  it.each([
    ["an escape with nothing after it", "\u001b"],
    ["an escape sequence that has only its intermediate character", "\u001b("],
    ["a CSI sequence that has its parameters and no final character", "\u001b[38;5;1"],
    ["an OSC string with no end", "\u001b]0;a ti"],
  ])("keeps %s where its output stopped there", (_kind, open) => {
    expect(modesOf(`one\r\n\u001b[1mtwo${open}`)).toBe(open);
  });

  it("keeps no sequence that ended before its output stopped: an OSC string ended by a bell, by its terminator, by a cancel or by a code from 80 to 9f, and a CSI sequence with its final character", () => {
    expect(modesOf("\u001b]0;a title\u0007")).toBe("");
    expect(modesOf("\u001b]0;a title\u0007one")).toBe("");
    expect(modesOf("\u001b]0;a title\u001b\\one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0018one")).toBe("");
    expect(modesOf("\u001b]0;a ti\u001aone")).toBe("");
    expect(modesOf("\u001b]0;a title\u009cone\r\n")).toBe("");
    expect(modesOf("\u001b]0;a ti\u0085one\r\n")).toBe("");
    expect(modesOf("\u001b[1m")).toBe("");
    expect(modesOf("\u001b(B")).toBe("");
  });

  it("keeps a mode that was only reset", () => {
    expect(modesOf("\u001b[?25lone\r\n")).toBe("\u001b[?25l");
  });

  it("keeps one sequence for each number of a sequence that names several modes", () => {
    expect(modesOf("\u001b[?1000;1006hone\r\n")).toBe("\u001b[?1000h\u001b[?1006h");
  });

  it("keeps the modes in the order of the last sequence that named each", () => {
    expect(modesOf("\u001b[?25l\u001b[?2004h\u001b[?1000h\u001b[?25h\u001b[?2004l")).toBe("\u001b[?1000h\u001b[?25h\u001b[?2004l");
  });

  it("keeps no mode set before the last full reset, and each set after it", () => {
    expect(modesOf("\u001b[?1000h\u001bc\u001b[?1004h\u001bcone\u001b[?2004h\u001b[?25l")).toBe("\u001b[?2004h\u001b[?25l");
  });

  it("keeps no sequence that is no private mode sequence: a mode that is not private, and a request for a mode's state", () => {
    expect(modesOf("\u001b[4h\u001b[?25$p\u001b[?2004h")).toBe("\u001b[?2004h");
  });

  it("holds nothing once it was emptied with its modes kept where it held no private mode sequence", () => {
    expect(modesOf("one\r\n\u001b[1mtwo\u001b[0m\r\n")).toBe("");
  });
});
