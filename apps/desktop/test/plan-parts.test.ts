// layer: logic
// Whether a work item's records name a part of it that is still to merge
// (`src/daemon/plan-parts.ts`, #2010's `frame/design.md` H2 and H3): the
// phases a plan leaves open once one Status cell is filled, the words that keep
// the directory for them, the plan written with those phases handed to an issue
// (#2023, S14), and the open rows of a closing memo on a later
// part, with every phase of a plan as the path of a work item takes it (#724).
// Each case calls the reader with text.
import { describe, expect, it } from "vitest";
import { laterPartRows, openPhaseLines, openPhases, planKeeps, plannedPhases, withPhasesDeferred } from "../src/daemon/plan-parts";
import { PHASE_2_ROW, partMemo, planOf } from "./part-records";

describe("the phases of a plan that are still to merge", () => {
  it("names each phase whose Status cell holds no commit, with or without backticks, and no `deferred #<issue>` and does not open with `done`, once one cell is filled, and none while every cell is empty", () => {
    expect(openPhases(planOf("831c70062", "", "`0123abcd`", "", "deferred #7"))).toEqual(["2", "4"]);
    expect(openPhases(planOf("done", ""))).toEqual(["2"]);
    expect(openPhases(planOf("", "`0123abcd`"))).toEqual(["1"]);
    expect(openPhases(planOf("`0123abcd`", "deferred #7"))).toEqual([]);
    expect(openPhases(planOf("built 831c70062; `trail/phases/phase-1.md`", `\`${"0123abcd".repeat(8)}\``, "Done by hand", ""))).toEqual(["4"]);
    for (const status of ["in progress", "-", "<!-- open -->", "not done", "0123ab"]) expect(openPhases(planOf("`0123abcd`", status)), status).toEqual(["2"]);
    // A word of a builder's own that closes nothing here leaves the work with a part to merge all the same.
    expect(openPhases(planOf("merged", ""))).toEqual(["1", "2"]);
    expect(openPhases(planOf("", ""))).toEqual([]);
    expect(openPhases(planOf(""))).toEqual([]);
    expect(openPhases(planOf("`0123abcd`", "").replaceAll("\n", "\r\n"))).toEqual(["2"]);
  });

  it("gives every phase with what it delivers, how it stands and each commit its cell names, a phase handed to an issue with none whatever else its cell names", () => {
    const plan = planOf("built `831C70062` and `0123abcd`", "done", "", "deferred #7, after `0123abcd`");
    expect(plannedPhases(plan)).toEqual([
      { name: "1", delivers: "*Scope* item 1", state: "built", commits: ["831c70062", "0123abcd"] },
      { name: "2", delivers: "*Scope* item 2", state: "built", commits: [] },
      { name: "3", delivers: "*Scope* item 3", state: "open", commits: [] },
      { name: "4", delivers: "*Scope* item 4", state: "deferred", commits: [] },
    ]);
    expect(plannedPhases(plan.replace("| Delivers |", "| Gives |")).map(({ delivers }) => delivers)).toEqual([null, null, null, null]);
  });

  it.each([
    ...["deferred", "deferred to the next release", "deferred until phase 1 merges", "not deferred"].map((status) => [status, "the word closes it with an issue's number alone"]),
    ...["in progress in 1798312222-a-settle", "built by de46b940-3576-4a45-b0b0-d0d5ca81bd8a", "see phase_0123abcd", "see 0123abcd_notes"].map((status) => [status, "a piece of a longer name is no commit's id"]),
  ])("leaves a phase open at `%s`, since %s", (status) => {
    expect(openPhases(planOf("`0123abcd`", status))).toEqual(["2"]);
  });

  it("leaves a phase open at a date in eight digits that opens with a year from 2000 to 2099, and closes one at a commit's id in digits alone or one that begins like a date", () => {
    expect(openPhases(planOf("`0123abcd`", "in progress since 20261227", "498555455", "97920139", "20269999", "20261227a", "since 20261227, at 97920139"))).toEqual(["2"]);
  });

  it("names none in a plan with no table under `## Phases`, with no `Phase` or no `Status` column, with a head and no delimiter row, or whose table stands under another heading, in a fence or in a comment (S10)", () => {
    // The first row's pipe is not escaped, and two rows stand below it, so a table read without its `Status` column or its delimiter row would name one.
    const plan = planOf("`0123abcd`", "deferred #7", "").replace("`node --test`", "`node --test | tee log`");
    expect(openPhases(plan)).toEqual(["3"]);
    const table = plan.split("\n").filter((line) => line.startsWith("|")).join("\n");
    for (const without of ["", "# Implementation Plan: x\n", plan.replace(table, "The work is one phase."), plan.replace("| Phase |", "| Part |"), plan.replace("| Status |", "| State |"), plan.replace("|---|---|---|---|---|\n", ""), plan.replace("## Phases", "## Overlap with the release"), plan.replace(table, `\`\`\`\n${table}\n\`\`\``), plan.replace(table, `<!--\n${table}\n-->`)]) {
      expect(openPhases(without), without).toEqual([]);
      expect(planKeeps(without), without).toBeNull();
    }
  });

  it("reads each table under the heading, one after a table of other columns or after a line of prose among them, and takes no table below the next heading", () => {
    const [head, rows] = [planOf("`0123abcd`", "").split("## Operational impact")[0] ?? "", "| Phase | Status |\n|---|---|\n| 3 | |\n"];
    expect(openPhases(`${head}### The second part\n\n${rows}`)).toEqual(["2", "3"]);
    expect(openPhases(`${head}## Later\n\n${rows}`)).toEqual(["2"]);
    expect(openPhases(planOf("`0123abcd`", "").replace("| Phase | Stands on", "| Word | Means |\n|---|---|\n| slice | a phase |\n\n| Phase | Stands on"))).toEqual(["2"]);
    expect(openPhases(`## Phases\n\n| Phase | Status |\n## Phases\n\n| Phase | Status |\n|---|---|\n| 1 | done |\n| 2 | |\n`)).toEqual(["2"]);
  });

  it("reads the Status cell a row was closed or left open in where a pipe in another cell is not escaped, as an empty cell where the row ends before it, and passes over a row that names no phase", () => {
    const piped = planOf("`0123abcd`", "").replaceAll("`node --test`", "`node --test | tee log`");
    expect(openPhases(piped)).toEqual(["2"]);
    expect(openPhases(piped.replace("tee log` |  |", "tee log` | `4567abcd` |"))).toEqual([]);
    expect(openPhases("## Phases\n\n| Phase | Delivers | Status |\n|---|---|---|\n| 1 | a | done |\n| 2 | b |\n| | c | |")).toEqual(["2"]);
  });

  it("says why the plan keeps the directory: each open phase by its number, the plan's file, that a part is still to merge, and what a person writes for the directory to go (H3)", () => {
    expect(planKeeps(planOf("831c70062", ""))).toBe(PHASE_2_ROW.why);
    expect(planKeeps(planOf("831c70062", "", "", "", "deferred #7"))).toBe(
      "a part of the work item is still to merge: phases 2, 3 and 4 of frame/plan.md are open; the directory goes once each such phase's Status cell names its commit or `deferred #<issue>`",
    );
    expect(planKeeps(planOf("831c70062", "", ""))).toContain(": phases 2 and 3 of frame/plan.md are open;");
  });
});

describe("the open phases handed to an issue", () => {
  it("each hold `deferred #<issue>` in the place of what their Status cell held, a commit and every other cell, line and line end as they stood, and the plan names no part still to merge (#2023, S14)", () => {
    for (const end of ["\n", "\r\n"]) {
      const plan = planOf("`0123abcd`", "", "in progress", "deferred", "deferred #7").replaceAll("\n", end);
      const after = withPhasesDeferred(plan, 12);
      expect(after).toBe(planOf("`0123abcd`", "deferred #12", "deferred #12", "deferred #12", "deferred #7").replaceAll("\n", end));
      expect(planKeeps(after)).toBeNull();
    }
  });

  it("are written in a row whose other cell holds a pipe no backslash escapes, in one that ends before the cell, with or without a pipe at its end, in one that stands in from its line's start and in each table under the heading", () => {
    const head = "## Phases\n\n| Phase | Delivers | Status |\n|---|---|---|\n| 1 | a | done |\n";
    const wide = "## Phases\n\n| Phase | Delivers | Verified by | Status |\n|---|---|---|---|\n| 1 | a | b | done |\n";
    for (const [plan, after] of [
      [`${head}| 2 | a | b | open |\n`, `${head}| 2 | a | b | deferred #12 |\n`],
      [`${head}| 2 | b |\n`, `${head}| 2 | b | deferred #12 |\n`],
      [`${head}| 2 | b  `, `${head}| 2 | b | deferred #12 |`],
      [`${head}| 2 | b | open`, `${head}| 2 | b | deferred #12 `],
      [`${wide}| 2 | b |\n`, `${wide}| 2 | b |  | deferred #12 |\n`],
      [`${head}  | 2 | b | open |\n`, `${head}  | 2 | b | deferred #12 |\n`],
      [`${head}| 2 | b | |\n\nMore:\n\n| Phase | Status |\n|---|---|\n| 3 | |\n`, `${head}| 2 | b | deferred #12 |\n\nMore:\n\n| Phase | Status |\n|---|---|\n| 3 | deferred #12 |\n`],
    ] as const) {
      expect(withPhasesDeferred(plan, 12), plan).toBe(after);
      expect(openPhases(after), after).toEqual([]);
    }
  });

  it("are none in a plan that names no part still to merge, which is refused, and stand under their own table's head as the plan holds them", () => {
    for (const plan of ["", planOf("", ""), planOf("done", "deferred #7")]) {
      expect(() => withPhasesDeferred(plan, 12)).toThrow("the plan names no phase still to merge");
      expect(openPhaseLines(plan)).toBe("");
    }
    expect(openPhaseLines("## Phases\r\n\r\n| Phase | Status |\r\n|---|---|\r\n| 1 | done |\r\n| 2 | |\r\n\r\nMore:\r\n\r\n| Status | Phase |\r\n|:--|---|\r\n| | 3 |")).toBe("| Phase | Status |\n|---|---|\n| 2 | |\n| Status | Phase |\n|:--|---|\n| | 3 |\n");
  });
});

describe("the rows of a closing memo that name a later part", () => {
  it("takes the open rows whose `answerer:` opens with `a later part`, and no closed row, no row of another opening and no row of a memo that does not read", () => {
    expect(laterPartRows(partMemo("open")).map(({ id, line }) => [id, line])).toEqual([[1, 3]]);
    expect(laterPartRows(partMemo("closed"))).toEqual([]);
    expect(laterPartRows(partMemo("open").replace("a later part:", "the person:"))).toEqual([]);
    // A comment leaves the memo readable, and quoted code left open at its end does not.
    expect(laterPartRows(`${partMemo("open")}\n<!-- a comment -->\n`).map(({ id }) => id)).toEqual([1]);
    expect(laterPartRows(`${partMemo("open")}\n\`\`\`\n`)).toEqual([]);
    expect(laterPartRows("")).toEqual([]);
  });
});
