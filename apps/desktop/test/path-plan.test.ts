// layer: logic
// What the path of a work item reads from its plan (`src/daemon/path-plan.ts`,
// #724's `frame/design.md` H1): what a phase says it delivers, the issues the
// build waits for, and the orders of two merges the plan names by number.
import { describe, expect, it } from "vitest";
import { deliversSays, overlapOrders, readPathPlan } from "../src/daemon/path-plan";
import { planOf } from "./part-records";

describe("what a phase says it delivers", () => {
  it.each([
    ["The window says **why** it waits, in `one` line. *Scope* item 2", "The window says why it waits, in one line."],
    ["A change of routing.md is put back", "A change of routing.md is put back"],
    ["*Scope* items 1 to 3, S1 to S6", null],
    ["S1 and S2. The window waits.", null],
    ["`## Rule changes`, its first row", null],
    ["", null],
    [null, null],
  ])("is the first sentence of %j, and nothing where that sentence cites the plan", (delivers, says) => {
    expect(deliversSays(delivers)).toBe(says);
  });

  it("is nothing in a row whose cells a pipe moved", () => {
    const plan = planOf("0123abcd").replace("*Scope* item 1", "It waits.");
    expect([plan, plan.replace("`node --test`", "`node --test | tee log`")].map((text) => readPathPlan(text, null).phases.map(({ says }) => says))).toEqual([["It waits."], [null]]);
  });
});

describe("the issues the build waits for", () => {
  const block = (value: string): string => `${planOf("")}\n\`\`\`aicd\nbuild-after: ${value}\n\`\`\`\n`;
  it("are the block's, none where it says none, and null with no block or one that does not read, which names the plan as not read", () => {
    expect([block("#3 #5"), block("none"), planOf(""), block("the other one")].map((plan) => readPathPlan(plan, null)).map(({ buildAfter, unread }) => [buildAfter, unread])).toEqual([[[3, 5], false], [[], false], [null, false], [null, true]]);
  });
});

describe("the orders of two merges", () => {
  const plan = (...rows: [names: string, first: string][]): string => ["## Overlap with the release", "", "| Work item | Where both change | Merges first | Grounds |", "|---|---|---|---|", ...rows.map(([names, first]) => `| ${names} | a file | ${first} | it stands first |`), "", "## Next", "", "| Work item | x | Merges first |", "|---|---|---|", "| #99 | x | #99 |", ""].join("\n");

  it("are read from a cell that names issues alone or this work, whose row then names the others, and counted where the cell says it in other words", () => {
    expect(overlapOrders(plan(["#1, the lists", "#1"], ["#2 and #3", "this work"], ["#4, #5 and #6", "#4, #5 and #6"], ["#7", "#7, whichever is ready"], ["#8", "either"], ["#9", ""]), null)).toEqual({
      order: [{ issue: 1, first: "it" }, { issue: 2, first: "this" }, { issue: 3, first: "this" }, { issue: 4, first: "it" }, { issue: 5, first: "it" }, { issue: 6, first: "it" }],
      orderInWords: 1,
    });
  });

  it("reads the work's own issue as this work, and draws no order of an issue the plan orders both ways", () => {
    expect(overlapOrders(plan(["#1", "#50"], ["#2, its first part", "#2"], ["#2, its second part", "this work"]), 50)).toEqual({ order: [{ issue: 1, first: "this" }], orderInWords: 1 });
  });

  it("are none in a table with no such column, in a fence or in a row whose cells a pipe moved", () => {
    const one = plan(["#1", "#1"]);
    for (const without of [one.replace("Merges first", "First"), one.replace("## Overlap with the release\n", "## Overlap with the release\n\n```\n").replace("## Next", "```\n\n## Next"), plan(["#1 | x", "#1"])]) expect(overlapOrders(without, null), without).toEqual({ order: [], orderInWords: 0 });
  });
});
