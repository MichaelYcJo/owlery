// layer: logic
// The phases of a work item's plan, the table under `## Phases` of
// `frame/plan.md` (`src/daemon/plan-record.ts`): the reader the order takes
// each phase and whether it is open from, and the writer of a closed phase's
// Status cell, which Owlery fills with the commit the phase's build ended
// at. Each case calls the reader or the writer with text (scenario 9 of #54).
import { describe, expect, it } from "vitest";
import { PhasesUnread, readPhases, withClosed } from "../src/daemon/plan-record";

/** A plan whose Phases table holds the rows given, each `[phase, status]`, under the heading and the header row given. */
function plan(rows: readonly (readonly [string, string])[], heading = "## Phases", header = "| Phase | Delivers | Verified by | Status |"): string {
  return [
    "# Implementation Plan: cleared work",
    "",
    "## Technical context",
    "",
    "The tree as read at `0123abc`.",
    "",
    heading,
    "",
    header,
    "|---|---|---|---|",
    ...rows.map(([phase, status]) => `| ${phase} | *Scope* item ${phase} | \`node --test\` \\| the case | ${status} |`),
    "",
    "## Operational impact",
    "",
    "None.",
    "",
  ].join("\n");
}

/** What `readPhases` refuses the text with, as `line: why`. */
function refused(text: string): string {
  try {
    readPhases(text);
  } catch (error) {
    if (error instanceof PhasesUnread) return `${String(error.line)}: ${error.why}`;
    throw error;
  }
  return "read";
}

describe("the phases of a plan", () => {
  it("reads each phase by its number, open where its Status cell is empty and closed where it holds a commit between backticks or `deferred #N`", () => {
    expect(readPhases(plan([["1", "`9771b389`"], ["2", ""], ["3", "deferred #490"], ["4", "`0123456789abcdef0123456789abcdef01234567`"]]))).toEqual([
      { phase: 1, open: false, commit: "9771b389" },
      { phase: 2, open: true, commit: null },
      { phase: 3, open: false, commit: null },
      { phase: 4, open: false, commit: "0123456789abcdef0123456789abcdef01234567" },
    ]);
    // The rows are read by their header cells, whatever the columns between them, and given in the order of their numbers.
    expect(readPhases("## Phases\n\n| Status | Phase | Delivers |\n| :-- | --: | --- |\n|  | 2 | *Scope* item 2 |\n| `abcdef0` | 1 | *Scope* item 1 |\n")).toEqual([
      { phase: 1, open: false, commit: "abcdef0" },
      { phase: 2, open: true, commit: null },
    ]);
  });

  it("refuses a plan with no Phases table, a table a renderer hides, a phase number twice or missing, a number that is no whole number from 1, and a Status cell of other text, each with the line", () => {
    expect(refused("# Implementation Plan\n\n## Technical context\n\nNone.\n")).toBe("0: the plan holds no `## Phases` heading");
    expect(refused(plan([["1", ""]]).replace("## Phases", "## Phases\n\n## Phases"))).toBe("9: a heading above reads `## Phases` too, so neither is read");
    expect(refused(plan([]).replace(/\| Phase \|[^\n]*\n\|---\|---\|---\|---\|\n/u, ""))).toBe("7: no table stands under `## Phases`");
    // A table inside a fence or a comment is no table: a renderer shows no row of it.
    expect(refused(plan([["1", ""]]).replace("| Phase |", "```\n| Phase |").replace("\n\n## Operational", "\n```\n\n## Operational"))).toBe("7: no table stands under `## Phases`");
    expect(refused(plan([["1", ""]]).replace("| Phase |", "<!--\n| Phase |").replace("\n\n## Operational", "\n-->\n\n## Operational"))).toBe("7: no table stands under `## Phases`");
    expect(refused(plan([["1", ""]], "## Phases", "| Step | Delivers | Verified by | Status |"))).toBe("9: the table's head holds no `Phase` cell");
    expect(refused(plan([["1", ""]], "## Phases", "| Phase | Delivers | Verified by | State |"))).toBe("9: the table's head holds no `Status` cell");
    expect(refused(plan([["1", ""]]).replace("|---|---|---|---|", "| a | b | c | d |"))).toBe("10: the line under the table's head is no delimiter row");
    expect(refused(plan([]))).toBe("9: the table holds no phase");
    expect(refused(plan([["1", ""], ["1", ""]]))).toBe("12: phase 1 stands twice");
    expect(refused(plan([["1", ""], ["3", ""]]))).toBe("12: the phases are not the whole numbers from 1: phase 2 stands nowhere");
    for (const number of ["0", "01", "one", "1.5", ""]) expect(refused(plan([[number, ""]])), number).toBe(`11: the Phase cell reads "${number}", and a phase is a whole number from 1`);
    for (const status of ["done", "9771b389", "`9771b3`", "`9771B389`", "deferred", "deferred #", "`9771b389` done"]) expect(refused(plan([["1", status]])), status).toBe(`11: phase 1's Status cell reads "${status}", where it is empty, a commit between backticks or \`deferred #<issue>\``);
    expect(refused(plan([["1", ""]]).replace("| 1 | *Scope* item 1 | `node --test` \\| the case |  |", "| 1 | *Scope* item 1 |  |"))).toBe("11: the row holds 3 cells, and the table's head 4");
  });

  it("writes a phase's Status cell as the commit's first eight characters between backticks, which the reader reads back closed, and changes no other line", () => {
    const before = plan([["1", "`9771b389`"], ["2", ""], ["3", ""]]).replace(/\n/gu, "\r\n");
    const after = withClosed(before, 2, "0123456789abcdef0123456789abcdef01234567");
    expect(readPhases(after)).toEqual([
      { phase: 1, open: false, commit: "9771b389" },
      { phase: 2, open: false, commit: "01234567" },
      { phase: 3, open: true, commit: null },
    ]);
    const [was, now] = [before.split("\r\n"), after.split("\r\n")];
    expect(now.length).toBe(was.length);
    expect(now.flatMap((line, index) => (line === was[index] ? [] : [[was[index], line]]))).toEqual([["| 2 | *Scope* item 2 | `node --test` \\| the case |  |", "| 2 | *Scope* item 2 | `node --test` \\| the case | `01234567` |"]]);
  });

  it("refuses to write a phase the plan does not hold, a phase that is closed, and a plan that does not read", () => {
    const text = plan([["1", "`9771b389`"], ["2", ""]]);
    expect(() => withClosed(text, 3, "0123456789abcdef")).toThrow("the plan holds no phase 3");
    expect(() => withClosed(text, 1, "0123456789abcdef")).toThrow("phase 1's Status cell is closed already");
    expect(() => withClosed(plan([["1", "done"]]), 1, "0123456789abcdef")).toThrow(PhasesUnread);
  });

  it("names another commit in a cell a commit closed where that is asked for, and never in one a person deferred", () => {
    const text = plan([["1", "`9771b389`"], ["2", "deferred #12"]]);
    expect(withClosed(text, 1, "0123456789abcdef", true)).toBe(text.replace("9771b389", "01234567"));
    expect(() => withClosed(text, 2, "0123456789abcdef", true)).toThrow("phase 2's Status cell is closed already");
  });
});
