// layer: logic
// The block of a plan's prerequisites (`src/daemon/prerequisites-record.ts`,
// `src/daemon/record-blocks.ts#PREREQUISITES_BLOCK`): the issues a work
// item's build waits for, as `frame/plan.md` names them, read from text
// alone, and that text with an issue taken out of the block (#1248, H3). Each
// case calls the reader or the writer with a plan's text (H1, scenarios P1 and
// P9 of #917).
import { describe, expect, it } from "vitest";
import { PrerequisitesUnread, readPrerequisites, withoutPrerequisites } from "../src/daemon/prerequisites-record";

const F = "```";

/** A plan whose *Overlap with the release* holds the lines given after its table. */
function plan(...after: string[]): string {
  return ["# Implementation Plan: cleared work", "", "## Phases", "", "| Phase | Status |", "|---|---|", "| 1 | |", "", "## Overlap with the release", "", "| Work item | Where both change | Merges first | Grounds |", "|---|---|---|---|", "| #12 | `src/a.ts` | #12 | It is smaller. |", "", ...after, "", "## Operational impact", "", "None.", ""].join("\n");
}

/** The block of the lines given. */
function block(...lines: string[]): string {
  return [`${F}iadd`, ...lines, F].join("\n");
}

/** What `readPrerequisites` refuses the text with, as `line: why`, or the issues it reads. */
function readOf(text: string, own: number | null = null): string | number[] {
  try {
    return readPrerequisites(text, own);
  } catch (error) {
    if (error instanceof PrerequisitesUnread) return `${String(error.line)}: ${error.why}`;
    throw error;
  }
}

describe("the block of a plan's prerequisites", () => {
  it("reads each issue the block names in its order, wherever the block stands outside every other fence, with CRLF line ends too", () => {
    expect(readOf(plan(block("build-after: #12 #3 #1234567")))).toEqual([12, 3, 1234567]);
    expect(readOf(plan(block("build-after: #917")).replace(/\n/gu, "\r\n"), 12)).toEqual([917]);
    // Above the plan's first heading, the block is the plan's all the same.
    expect(readOf(`${block("build-after: #5")}\n\n${plan()}`)).toEqual([5]);
  });

  it("names no prerequisite for a block that reads none, a plan with no block, a block inside another fence, and a fence like the block's that is not one (P9)", () => {
    expect(readOf(plan(block("build-after: none")), 12)).toEqual([]);
    // A plan a framer of an earlier build wrote holds no block.
    expect(readOf(plan())).toEqual([]);
    expect(readOf(plan(`${F}${F}markdown`, block("build-after: #12"), `${F}${F}`))).toEqual([]);
    for (const opener of [`${F}iadd `, `${F}IADD`, `${F} iadd`, `${F}iadd plan`]) expect(readOf(plan(`${opener}\nbuild-after: #12\n${F}`)), opener).toEqual([]);
  });

  it("leaves to the plan's other readers a block of another kind, an empty block, an HTML comment, a fence the walk cannot place and a fence that never closes, and reads the block beside them", () => {
    expect(readOf(plan("<!-- a note -->", block("issue: 12"), "", block(), "", "- a list item", "  ```iadd", "  build-after: #3", "  ```", "", block("build-after: #4")))).toEqual([4]);
    // The walk reads the opener of a fence that never closes as an ordinary line, as every reader of the records does (`markdown-walk.ts#walk`), so the block under it is read.
    expect(readOf(plan("~~~", "", block("build-after: #12")))).toEqual([12]);
  });

  it("refuses a block whose line does not read whole: another word than none, an issue not written #<N>, a leading zero, a separator that is no single space, a value past 15 digits and an issue named twice (P1)", () => {
    const says = "`build-after: <value>` does not read whole as `build-after: <value>`: it is `none`, or one issue or more, each written `#<N>` with `<N>` a whole number from 1 with no leading zero and at most 15 digits, separated by single spaces";
    for (const value of ["nothing", "#12, #3", "#12  #3", "12", "#012", "#0", "# 12", "#12 none", "none #12", "#1234567890123456", "#12 "]) {
      expect(readOf(plan(block(`build-after: ${value}`))), value).toBe(`16: ${says.replace("<value>", value)}`);
    }
    expect(readOf(plan(block("build-after: #12 #3 #12")))).toBe("15: the prerequisites block names `#12` twice: it names each issue once");
  });

  it("refuses a block that opens with the key and holds another line, a blank line or nothing after the key, and one that writes no space after the key (P1)", () => {
    expect(readOf(plan(block("build-after: #12", "grounds: it reads #12's code")))).toBe("17: `grounds: it reads #12's code` is no field of a prerequisites block, which takes `build-after:`, each written `<key>: <value>`");
    expect(readOf(plan(block("build-after: #12", "build-after: #3")))).toBe("17: a second `build-after:` line: a prerequisites block holds one");
    expect(readOf(plan(block("build-after: #12", "", "#3")))).toBe("17: a blank line inside an `aicd` block: its lines are fields, one after another, and the block is not read past it");
    expect(readOf(plan(block("build-after:")))).toBe("16: `build-after:` does not read whole as `build-after: <value>`: it is `none`, or one issue or more, each written `#<N>` with `<N>` a whole number from 1 with no leading zero and at most 15 digits, separated by single spaces");
    expect(readOf(plan(block("build-after:#12")))).toBe("16: `build-after:#12` opens no `aicd` block this record holds: a block's first line opens with `build-after:`");
  });

  it("refuses a second block, and a block that names the work item's own issue, each at its line (P1)", () => {
    expect(readOf(plan(block("build-after: #12"), "", block("build-after: none")))).toBe("19: a second `build-after:` block, where the plan holds one and the first stands at line 15");
    expect(readOf(plan(block("build-after: #12 #917")), 917)).toBe("16: the block names #917, the work item's own issue, and a work item is not built after itself");
    // A work item made from its name alone holds no issue of its own.
    expect(readOf(plan(block("build-after: #12 #917")), null)).toEqual([12, 917]);
  });

  it("takes issues out of the block, whose line then names the others in their order or `none`, and leaves every other line and every line end as it was (#1248, H3)", () => {
    const text = plan(block("build-after: #12 #3 #7"));
    expect(withoutPrerequisites(text, [3])).toBe(text.replace("#12 #3 #7", "#12 #7"));
    expect(withoutPrerequisites(text, [7, 12, 3])).toBe(text.replace("#12 #3 #7", "none"));
    expect(withoutPrerequisites(text, [40])).toBe(text);
    const ended = text.replace(/\n/gu, "\r\n");
    expect(withoutPrerequisites(ended, [12])).toBe(ended.replace("#12 #3 #7", "#3 #7"));
    // A plan with no block has no line to write.
    expect(withoutPrerequisites(plan(), [12])).toBe(plan());
    expect(() => withoutPrerequisites(plan(block("build-after: 12")), [12])).toThrow(PrerequisitesUnread);
  });
});
