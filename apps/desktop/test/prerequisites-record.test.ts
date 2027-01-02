// layer: logic
// The block of a plan's prerequisites (`src/daemon/prerequisites-record.ts`,
// `src/daemon/record-blocks.ts#PREREQUISITES_BLOCK`): the issues a work
// item's build waits for, as `frame/plan.md` names them, read from text
// alone, and that text with an issue taken out of the block (#1248, H3). Each
// case calls the reader or the writer with a plan's text (H1, scenarios P1 and
// P9 of #917).
import { describe, expect, it } from "vitest";
import { PrerequisitesUnread, readPrerequisites, withoutPrerequisites } from "../src/daemon/prerequisites-record";
import { MISPLACED, NO_CLOSER, inFenceSays, inHtmlSays, inOddFenceSays } from "../src/daemon/record-lines";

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

  it("names no prerequisite for a block that reads none, a plan with no block, and a block inside another fence (P9)", () => {
    expect(readOf(plan(block("build-after: none")), 12)).toEqual([]);
    // A plan a framer of an earlier build wrote holds no block.
    expect(readOf(plan())).toEqual([]);
    expect(readOf(plan(`${F}${F}markdown`, block("build-after: #12"), `${F}${F}`))).toEqual([]);
  });

  it("leaves to the plan's other readers a block of another kind, an empty block, an HTML comment and a fence, and reads the block beside them", () => {
    expect(readOf(plan("<!-- a note -->", block("issue: 12"), "", block(), "", block("build-after: #4")))).toEqual([4]);
    expect(readOf(plan("~~~", "~~~", "", block("build-after: #12")))).toEqual([12]);
  });

  it("reads a block below a line of HTML, one that opens with a placeholder, and under a block of another kind that never closes (S8, S9 of #2104)", () => {
    for (const lines of [
      ["<details>", "</details>", "", block("build-after: #3")],
      ["<the issue of each work item>", "", block("build-after: #3")],
      [`${F}aicd`, "decision: 3 chosen", block("build-after: #3")],
    ])
      expect(readOf(plan(...lines)), lines.join("\n")).toEqual([3]);
    // The plan's template holds this block below a line that opens with a placeholder, and it is the plan's own.
    const template = ["<the issue of each work item>", "", block("build-after: none")];
    expect(readOf(plan(...template))).toEqual([]);
    expect(readOf(plan(block("build-after: #4"), "", ...template))).toBe("21: a second `build-after:` block, where the plan holds one and the first stands at line 15");
  });

  const PASSED = "the block that names it stands where Owlery does not read it, and the build would start without that work: ";
  const STANDS = "the plan holds one such block, opened by three backticks and `aicd` alone, with each of its lines at the start of a line and outside every list, quote, comment and other fence, and its line opens with `build-after:`";
  it.each<[where: string, line: number, lines: string[], why: string]>([
    ["in an item of a list", 17, ["- It waits:", "", "  ```aicd", "  build-after: #3", "  ```"], MISPLACED],
    ["behind a quote mark", 15, ["> ```aicd", "> build-after: #3", "> ```"], STANDS],
    ["between two fences of three backticks that may quote it", 16, [F, block("build-after: #3"), F], inFenceSays(15)],
    ["behind an opener with a space at its end", 15, [`${F}iadd `, "build-after: #3", F], STANDS],
    ["behind an opener in capitals", 15, [`${F}AICD`, "build-after: #3", F], STANDS],
    ["behind an opener with a word after it", 15, [`${F}aicd plan`, "build-after: #3", F], STANDS],
    ["in a fence that never closes", 15, [`${F}aicd`, "build-after: #3"], NO_CLOSER],
    ["below a fence of tildes that never closes", 16, ["~~~", block("build-after: #3")], inFenceSays(15)],
    ["inside a <pre>, which shows it as it is written (S37 of #2237)", 16, ["<pre>", block("build-after: #3"), "</pre>"], inHtmlSays(15)],
    ["in a longer fence that may be no quotation, below one closed with three backticks (S38 of #2237)", 19, [`${F}\`ts`, "a();", F, "", block("build-after: #3"), "", `${F}\`ts`, "b();", `${F}\``], inOddFenceSays(15, 23)],
    ["behind words on its opener's line (S38 of #2237)", 15, [`It waits: ${F}aicd`, "build-after: #3", F], MISPLACED],
    ["behind words, with no line that ends it", 15, [`It waits: ${F}aicd`, "build-after: #3"], MISPLACED],
    ["indented as code", 15, ["    ```aicd", "    build-after: #3", "    ```"], MISPLACED],
    ["under a key in capitals", 15, [block("Build-After: #3")], STANDS],
    ["with a line that does not read", 17, ["- It waits:", "", "  ```aicd", "  build-after: 3, 4", "  ```"], MISPLACED],
    ["beside the plan's own block", 21, [block("build-after: #4"), "", "- It waits too:", "", "  ```aicd", "  build-after: #3", "  ```"], MISPLACED],
  ])("refuses with its line a block that names work and stands where the plan's reader passes it by, and says what to change: %s (#2059 S11)", (_where, line, lines, why) => {
    expect(readOf(plan(...lines))).toBe(`${String(line)}: ${PASSED}${why}`);
    expect(readOf(plan(...lines).replace(/\n/gu, "\r\n"))).toBe(`${String(line)}: ${PASSED}${why}`);
  });

  it("passes by one that names no work, a quotation of one, and one of another kind, wherever it stands, and reads the plan's own (#2059 S11)", () => {
    const listed = (...lines: string[]): string => ["- An example:", "", ...block(...lines).split("\n").map((line) => `  ${line}`), ""].join("\n");
    for (const quiet of [
      listed("build-after: none"),
      listed("build-after: <the issues, each `#<N>`>"),
      listed("build-after:"),
      listed("issue: #3"),
      `<!--\n${block("build-after: #3")}\n-->`,
      `- An example:\n\n  ${F}${F}\n  ${F}aicd\n  build-after: #3\n  ${F}\n  ${F}${F}`,
      `<!--\n\u00a0${block("build-after: #3")}\n-->`,
      `- An example:\n\n  ~~~\n  ${F}aicd\n  build-after: #3\n  ${F}\n  ~~~`,
      "A block of the plan reads `build-after: #3`, opened by ```aicd alone.",
      // The same longer fence that may be no quotation, around a block that names no work (S38 of #2237).
      `${F}\`ts\na();\n${F}\n${block("build-after: none")}\n${F}\`ts\nb();\n${F}\``,
    ]) {
      expect(readOf(plan(quiet)), quiet).toEqual([]);
      expect(readOf(plan(block("build-after: #4"), "", quiet)), quiet).toEqual([4]);
    }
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
