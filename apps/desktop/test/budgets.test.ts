// layer: logic
// What a budget is (`src/shared/budgets.ts`): the values a person's tokens and
// dollars can take, how a file's value is read, and how a client's `setBudgets`
// is read and refused. The Settings dialog and the daemon read the same rules.
import { describe, expect, it } from "vitest";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { askedBudgets, budgetOf, budgetRefusal, budgetsOf, holdsBudget, noBudgets, tokensOf, usdOf } from "../src/shared/budgets";

describe("the values of a budget", () => {
  it("takes a whole number of tokens from 1, and no other value", () => {
    expect([1, 400000, Number.MAX_SAFE_INTEGER].map(tokensOf)).toEqual([1, 400000, Number.MAX_SAFE_INTEGER]);
    for (const value of [0, -5, 0.5, 12.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1, "400000", null, undefined, [1], {}]) expect(tokensOf(value), String(value)).toBeNull();
  });

  it("takes an amount of dollars above 0 with at most two decimals, and no other value", () => {
    expect([0.01, 0.1, 1, 20, 20.1, 20.05, 19.99, 1234.56].map(usdOf)).toEqual([0.01, 0.1, 1, 20, 20.1, 20.05, 19.99, 1234.56]);
    for (const value of [0, -1, 0.001, 20.005, 1.234, Number.NaN, Number.POSITIVE_INFINITY, 1e300, "20", null, undefined, {}]) expect(usdOf(value), String(value)).toBeNull();
  });

  it("holds a budget where either unit is set", () => {
    expect(holdsBudget({ tokens: null, usd: null })).toBe(false);
    expect(holdsBudget({ tokens: 1, usd: null })).toBe(true);
    expect(holdsBudget({ tokens: null, usd: 0.01 })).toBe(true);
  });
});

describe("the budgets a file holds", () => {
  it("reads each unit by itself, so a value that does not read takes no other value with it", () => {
    expect(budgetOf({ tokens: 5, usd: 2.5 })).toEqual({ tokens: 5, usd: 2.5 });
    expect(budgetOf({ tokens: "5", usd: 2.5 })).toEqual({ tokens: null, usd: 2.5 });
    expect(budgetOf({ tokens: 5, usd: 2.555 })).toEqual({ tokens: 5, usd: null });
    for (const value of [null, undefined, 3, "x", []]) expect(budgetOf(value), String(value)).toEqual({ tokens: null, usd: null });
  });

  it("reads the stages' own keys and the work item, and no other key, and none at all from a value that holds no object", () => {
    const read = budgetsOf({ stages: { round: { tokens: 400000, usd: null }, build: { usd: 5 }, gate: { tokens: 9 } }, workItem: { usd: 20 }, other: { tokens: 1 } });
    expect(read.stages.round).toEqual({ tokens: 400000, usd: null });
    expect(read.stages.build).toEqual({ tokens: null, usd: 5 });
    expect(read.workItem).toEqual({ tokens: null, usd: 20 });
    expect(Object.keys(read.stages)).toEqual(ROLE_STAGES.map(({ stage }) => stage));
    expect(Object.values(read.stages).filter(holdsBudget)).toHaveLength(2);
    for (const value of [null, undefined, "x", 5, [], { stages: "x", workItem: 3 }, { stages: null, workItem: null }]) expect(budgetsOf(value), JSON.stringify(value)).toEqual(noBudgets());
  });
});

describe("the budgets a client sends", () => {
  const whole = (changes: object = {}) => ({ stages: {}, workItem: {}, ...changes });

  it("takes every budget at once: a stage the request does not name, a unit left out and a unit at null hold none", () => {
    const asked = askedBudgets({ stages: { round: { tokens: 400000 }, build: { tokens: null, usd: 5.5 } }, workItem: { usd: 20 } });
    expect(asked).toEqual({ budgets: { ...noBudgets(), stages: { ...noBudgets().stages, round: { tokens: 400000, usd: null }, build: { tokens: null, usd: 5.5 } }, workItem: { tokens: null, usd: 20 } } });
    expect(askedBudgets(whole())).toEqual({ budgets: noBudgets() });
  });

  it("refuses a token budget that is no whole number from 1, naming its row and its unit", () => {
    for (const tokens of [0, 12.5, -3, "400000", true]) {
      expect(askedBudgets(whole({ stages: { round: { tokens } } })), String(tokens)).toEqual({ refused: `The "Tokens" budget of "Review rounds" takes a whole number of tokens from 1, and ${JSON.stringify(tokens)} is not one.` });
    }
  });

  it("refuses a dollar budget that is no amount above 0 with at most two decimals, naming its row and its unit", () => {
    for (const usd of [0, -1, 20.005, "20", false]) {
      expect(askedBudgets(whole({ workItem: { usd } })), String(usd)).toEqual({ refused: `The "Dollars" budget of "Each work item" takes an amount of dollars above 0 with at most two decimals, and ${JSON.stringify(usd)} is not one.` });
    }
    expect(budgetRefusal("Builds", "usd", 0)).toBe('The "Dollars" budget of "Builds" takes an amount of dollars above 0 with at most two decimals, and 0 is not one.');
  });

  it("refuses a stage that is none of the stages, a request that is no object and a stage or a work item that is no object, and takes nothing from a refused request", () => {
    expect(askedBudgets(whole({ stages: { gate: { tokens: 5 } } }))).toEqual({ refused: 'There is no stage "gate" to hold a budget: the stages are frame, build, round, fix-pass, inspection, judgment and settle.' });
    expect(askedBudgets(whole({ stages: { round: 5 } }))).toEqual({ refused: 'The budget of "Review rounds" is an object of tokens and usd, and 5 is not one.' });
    for (const value of [null, undefined, "x", 5]) expect(askedBudgets(value), String(value)).toEqual({ refused: "The budgets are an object of stages and workItem." });
    for (const value of [{}, { stages: {} }, { workItem: {} }, { stages: null, workItem: {} }, { stages: {}, workItem: null }]) expect(askedBudgets(value), JSON.stringify(value)).toEqual({ refused: "The budgets are an object of stages and workItem, each an object." });
    expect(askedBudgets({ stages: { round: { tokens: 5 } }, workItem: { usd: 0 } })).toHaveProperty("refused");
  });
});
