// layer: logic
import { describe, expect, it } from "vitest";
import { noBudgets } from "../src/shared/budgets";
import { BUDGET_ROWS, BUDGETS_SAYS, budgetOfRow, fieldLabel, fieldsOf, readBudgets, sameBudgets, tokensText, usdText } from "../src/renderer/view/budgets";

const EMPTY = Object.fromEntries(BUDGET_ROWS.map(({ key }) => [key, { tokens: "", usd: "" }])) as Parameters<typeof readBudgets>[0];

describe("the rows of the budgets", () => {
  it("name the stages in the order of the stages' rows by the window's words, and the work item last", () => {
    expect(BUDGET_ROWS).toEqual([
      { key: "frame", label: "Frames" },
      { key: "build", label: "Builds" },
      { key: "round", label: "Review rounds" },
      { key: "fix-pass", label: "Fix passes" },
      { key: "inspection", label: "Inspection" },
      { key: "judgment", label: "Judgments between rounds" },
      { key: "settle", label: "Release settles" },
      { key: "workItem", label: "Each work item" },
    ]);
  });

  it("read the budget of a stage from its place and the work item's from its own", () => {
    const budgets = noBudgets();
    budgets.stages.round = { tokens: 400_000, usd: null };
    budgets.workItem = { tokens: null, usd: 20 };
    expect(budgetOfRow(budgets, "round")).toEqual({ tokens: 400_000, usd: null });
    expect(budgetOfRow(budgets, "workItem")).toEqual({ tokens: null, usd: 20 });
    expect(budgetOfRow(budgets, "frame")).toEqual({ tokens: null, usd: null });
  });

  it("say which budget holds a stage, what a stop does, and what no budget holds", () => {
    expect(BUDGETS_SAYS).toBe("The budget in force follows how the account a stage runs under is billed: its dollars where the account is billed for each token, and its tokens otherwise. A stage that reaches its budget, or the budget left to its work item, stops, and the work item's line says so. A pane's stages are held by no budget.");
  });
});

describe("a budget as its field shows it", () => {
  it("puts a comma at each thousand of tokens and two decimals on dollars, and nothing where there is no budget", () => {
    expect(tokensText(400_000)).toBe("400,000");
    expect(tokensText(999)).toBe("999");
    expect(tokensText(1_234_567)).toBe("1,234,567");
    expect(usdText(20)).toBe("20.00");
    expect(usdText(0.5)).toBe("0.50");
    expect(fieldsOf({ tokens: null, usd: null })).toEqual({ tokens: "", usd: "" });
    expect(fieldsOf({ tokens: 30_000, usd: 7.25 })).toEqual({ tokens: "30,000", usd: "7.25" });
  });

  it("names a field by its row and its unit", () => {
    expect(fieldLabel("Review rounds", "tokens")).toBe("Review rounds, Tokens");
    expect(fieldLabel("Each work item", "usd")).toBe("Each work item, Dollars");
  });
});

describe("readBudgets", () => {
  it("reads fields left empty, or of white space, as no budget", () => {
    expect(readBudgets({ ...EMPTY, build: { tokens: "  ", usd: "" } })).toEqual({ budgets: noBudgets() });
  });

  it("reads tokens typed with or without a comma at each thousand, and dollars with up to two decimals", () => {
    const read = readBudgets({ ...EMPTY, round: { tokens: "400,000", usd: "" }, build: { tokens: "1200000", usd: "3.5" }, workItem: { tokens: "", usd: "20" } });
    const budgets = noBudgets();
    budgets.stages.round = { tokens: 400_000, usd: null };
    budgets.stages.build = { tokens: 1_200_000, usd: 3.5 };
    budgets.workItem = { tokens: null, usd: 20 };
    expect(read).toEqual({ budgets });
  });

  it.each([["0"], ["-5"], ["1.5"], ["12,34"], ["1,2345"], ["ten"], ["1e6"]])("refuses the tokens %j with a sentence that names the row and the field", (text) => {
    const read = readBudgets({ ...EMPTY, round: { tokens: text, usd: "" } });
    expect(read).toEqual({ refused: `The "Tokens" budget of "Review rounds" takes a whole number of tokens from 1, and ${JSON.stringify(text)} is not one.` });
  });

  it.each([["0"], ["0.00"], ["1.234"], ["-1"], ["$5"], [".5"], ["5."], ["twenty"]])("refuses the dollars %j with a sentence that names the row and the field", (text) => {
    const read = readBudgets({ ...EMPTY, workItem: { tokens: "", usd: text } });
    expect(read).toEqual({ refused: `The "Dollars" budget of "Each work item" takes an amount of dollars above 0 with at most two decimals, and ${JSON.stringify(text)} is not one.` });
  });

  it("refuses the first value that does not read, in the order of the rows", () => {
    const read = readBudgets({ ...EMPTY, workItem: { tokens: "", usd: "x" }, build: { tokens: "x", usd: "" }, frame: { tokens: "", usd: "z" } });
    expect(read).toEqual({ refused: expect.stringContaining('"Dollars" budget of "Frames"') as string });
  });

  it("refuses the tokens of a row before its dollars", () => {
    const read = readBudgets({ ...EMPTY, build: { tokens: "x", usd: "y" } });
    expect(read).toEqual({ refused: expect.stringContaining('"Tokens" budget of "Builds"') as string });
  });

  it("names a value in the refusal as it was typed, without the white space around it", () => {
    expect(readBudgets({ ...EMPTY, round: { tokens: "  0 ", usd: "" } })).toEqual({ refused: expect.stringContaining('and "0" is not one.') as string });
  });
});

describe("sameBudgets", () => {
  it("holds two sets that agree in every row as the same, and tells one that differs in any unit of any row", () => {
    expect(sameBudgets(noBudgets(), noBudgets())).toBe(true);
    for (const { key } of BUDGET_ROWS) {
      for (const unit of ["tokens", "usd"] as const) {
        const changed = noBudgets();
        (key === "workItem" ? changed.workItem : changed.stages[key])[unit] = 5;
        expect(sameBudgets(noBudgets(), changed)).toBe(false);
        expect(sameBudgets(changed, noBudgets())).toBe(false);
      }
    }
  });
});
