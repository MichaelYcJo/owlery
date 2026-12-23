// layer: logic
// What a budget holds a launch to (`src/daemon/budget-hold.ts`): a work
// item's spend from its entries of the ledger, the unit of a launch, its cap,
// whether a running session's count reached it, and the clause that names the
// budget. The daemon's own holding of a session stands in
// `daemon-budgets.test.ts`.
import { describe, expect, it } from "vitest";
import { type Spend, accountUnit, amountSays, capReached, launchHold, launchUnit, reachedSays, usageTokens, withCall, workItemSpend } from "../src/daemon/budget-hold";
import { type Budgets, noBudgets } from "../src/shared/budgets";
import type { Usage } from "../src/shared/protocol-ledger";

/** A usage of one model, with its four counts and its cost, as a turn's result reports it. */
function used(converted: boolean, counts: [number | null, number | null, number | null, number | null], costUsd: number | null, model = "owl-1"): Usage {
  const [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens] = counts;
  return { costUsd, converted, models: [{ model, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd }] };
}

/** The budgets of no stage but the frame's, and of each work item, as the case gives them. */
function budgets(frame: Partial<Budgets["workItem"]>, workItem: Partial<Budgets["workItem"]> = {}): Budgets {
  const none = noBudgets();
  return { stages: { ...none.stages, frame: { ...none.stages.frame, ...frame } }, workItem: { ...none.workItem, ...workItem } };
}

/** A spend the case gives, which fails the case where it is read though no budget of the work item is set. */
const spent = (spend: Spend) => () => spend;
const unread = (): Spend => {
  throw new Error("the work item's spend was read with no budget of the work item set in the unit");
};

describe("what a budget holds a launch to", () => {
  it("counts the four token counts of every model, a null count adding nothing, and none for no usage", () => {
    const two: Usage = { ...used(true, [1, 2, 3, 4], null), models: [...used(true, [1, 2, 3, 4], null).models, ...used(true, [10, null, 20, null], null, "owl-2").models] };
    expect([usageTokens(two), usageTokens(null), usageTokens({ costUsd: null, converted: true, models: [] })]).toEqual([40, 0, 0]);
  });

  it("reads a work item's spend from its entries: the cost of each entry billed for each token in dollars, the tokens of each other entry, and nothing of an entry with no usage or a cost that is null (H6)", () => {
    const entries = [{ usage: used(false, [100, 100, 0, 0], 0.75) }, { usage: used(true, [1000, 200, 30, 4], 9.99) }, { usage: null }, { usage: used(false, [5, 5, 5, 5], null) }, { usage: used(false, [0, 0, 0, 0], 0.5) }];
    expect(workItemSpend(entries)).toEqual({ tokens: 1234, usd: 1.25, costed: [entries[0]?.usage, entries[4]?.usage] });
    expect(workItemSpend([])).toEqual({ tokens: 0, usd: 0, costed: [] });
  });

  it("holds a launch in dollars where the account's latest turn reported a cost billed for each token, and in tokens where it reported one converted at API prices or none yet (H6)", () => {
    expect([launchUnit(true), launchUnit(false), launchUnit(null)]).toEqual(["usd", "tokens", "tokens"]);
  });

  it("reads the unit of a launch under an account from the accounts listed, System default's for none, and tokens for an account the list does not hold", () => {
    const accounts = [{ id: 0, keyed: true }, { id: 4, keyed: false }, { id: 5, keyed: true }];
    expect([accountUnit(accounts, null), accountUnit(accounts, 4), accountUnit(accounts, 5), accountUnit(accounts, 9)]).toEqual(["usd", "tokens", "usd", "tokens"]);
  });

  it("caps a launch at the stage's budget where no budget of the work item is set, and reads no spend (S3, S9)", () => {
    expect(launchHold(budgets({ tokens: 30000 }), "frame", "tokens", unread)).toEqual({ cap: { unit: "tokens", amount: 30000, by: "stage", budget: 30000, spent: 0, costed: [] } });
    // A budget in the other unit holds nothing, and neither does another stage's.
    expect(launchHold(budgets({ usd: 5 }), "frame", "tokens", unread)).toEqual({ cap: null });
    expect(launchHold(budgets({ tokens: 30000 }), "frame", "usd", unread)).toEqual({ cap: null });
    expect(launchHold(budgets({ tokens: 30000 }), "build", "tokens", unread)).toEqual({ cap: null });
    expect(launchHold(noBudgets(), "frame", "usd", unread)).toEqual({ cap: null });
  });

  it("caps a launch at the smaller of the stage's budget and what the work item has left of its own, naming the stage's where the two are equal (S6)", () => {
    const spend = spent({ tokens: 70000, usd: 12.5, costed: [] });
    expect(launchHold(budgets({ tokens: 20000 }, { tokens: 100000 }), "frame", "tokens", spend)).toEqual({ cap: { unit: "tokens", amount: 20000, by: "stage", budget: 20000, spent: 70000, costed: [] } });
    expect(launchHold(budgets({ tokens: 30000 }, { tokens: 100000 }), "frame", "tokens", spend)).toEqual({ cap: { unit: "tokens", amount: 30000, by: "stage", budget: 30000, spent: 70000, costed: [] } });
    expect(launchHold(budgets({ tokens: 40000 }, { tokens: 100000 }), "frame", "tokens", spend)).toEqual({ cap: { unit: "tokens", amount: 30000, by: "workItem", budget: 100000, spent: 70000, costed: [] } });
    expect(launchHold(budgets({}, { usd: 20 }), "frame", "usd", spend)).toEqual({ cap: { unit: "usd", amount: 7.5, by: "workItem", budget: 20, spent: 12.5, costed: [] } });
  });

  it("refuses a launch where the work item has spent its budget or more, with the clause that names the budget and the spend (S7)", () => {
    expect(launchHold(budgets({ tokens: 30000 }, { tokens: 70000 }), "frame", "tokens", spent({ tokens: 70000, usd: 0, costed: [] }))).toEqual({ refused: "the work item reached its budget of 70,000 tokens, having spent 70,000 tokens, so no session began" });
    expect(launchHold(budgets({}, { usd: 20 }), "frame", "usd", spent({ tokens: 0, usd: 20.4, costed: [] }))).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.40, so no session began" });
  });

  it("refuses a launch where the work item has under one cent of its dollar budget left, as it does at nothing left, and caps one that has the cent", () => {
    const says = (spend: number) => launchHold(budgets({}, { usd: 20 }), "frame", "usd", spent({ tokens: 0, usd: spend, costed: [] }));
    expect(says(19.995)).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.00, so no session began" });
    expect(says(20 - 3.5e-15)).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.00, so no session began" });
    expect(says(19.99)).toEqual({ cap: { unit: "usd", amount: expect.closeTo(0.01, 9), by: "workItem", budget: 20, spent: 19.99, costed: [] } });
    // Tokens have no cent: one token left is a cap.
    expect(launchHold(budgets({}, { tokens: 100 }), "frame", "tokens", spent({ tokens: 99, usd: 0, costed: [] }))).toEqual({ cap: { unit: "tokens", amount: 1, by: "workItem", budget: 100, spent: 99, costed: [] } });
  });

  it("reaches a cap where the count is the cap's amount or more (S5, S10)", () => {
    const cap = { unit: "tokens", amount: 30000, by: "stage", budget: 30000, spent: 0, costed: [] } as const;
    expect([capReached(cap, 29999), capReached(cap, 30000), capReached(cap, 31234)]).toEqual([false, true, true]);
  });

  it("says which budget a session reached and what was spent: the session's spend for the stage's, the work item's with it for the work item's, and no spend where none was reported (S4, S5, S6)", () => {
    expect(reachedSays({ unit: "tokens", amount: 30000, by: "stage", budget: 30000, spent: 5000, costed: [] }, used(true, [31000, 200, 30, 4], null))).toBe("the session reached its stage's budget of 30,000 tokens, having spent 31,234 tokens");
    expect(reachedSays({ unit: "usd", amount: 7.5, by: "workItem", budget: 20, spent: 12.5, costed: [used(false, [1, 1, 1, 1], 12.5)] }, used(false, [1, 1, 1, 1], 7.92))).toBe("the session reached its work item's budget of $20.00, the work item having spent $20.42");
    expect(reachedSays({ unit: "usd", amount: 5, by: "stage", budget: 5, spent: 0, costed: [] }, null)).toBe("the session reached its stage's budget of $5.00");
  });

  it("counts a cost that is a guess in full, and says after the dollars spent how much of them is a guess, in the refusal of a launch and at a session's cap, and says no guess in tokens (S8 of #141)", () => {
    const guess = (costUsd: number): Usage => ({ ...used(false, [1, 1, 1, 1], costUsd), guessed: true });
    const sure = used(false, [1, 1, 1, 1], 20);
    const spend = (...usages: Usage[]) => () => workItemSpend(usages.map((usage) => ({ usage })));
    const refused = (...usages: Usage[]) => launchHold(budgets({}, { usd: 20 }), "frame", "usd", spend(...usages));
    expect(refused(sure, guess(0.3))).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.30 ($0.30 of it a guess), so no session began" });
    expect(refused(guess(20))).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.00 (a guess), so no session began" });
    // A part these surfaces would word `$0.00` is worded as under a cent.
    expect(refused(sure, guess(0.003))).toEqual({ refused: "the work item reached its budget of $20.00, having spent $20.00 (under $0.01 of it a guess), so no session began" });
    // A guess converted at API prices counts its tokens, which are no guess.
    expect(launchHold(budgets({}, { tokens: 4 }), "frame", "tokens", spend({ ...guess(9), converted: true }, guess(1)))).toEqual({ refused: "the work item reached its budget of 4 tokens, having spent 4 tokens, so no session began" });

    const ofStage = { unit: "usd", amount: 5, by: "stage", budget: 5, spent: 1, costed: [guess(1)] } as const;
    expect([reachedSays(ofStage, guess(5.1)), reachedSays(ofStage, used(false, [1, 1, 1, 1], 5.1))]).toEqual(["the session reached its stage's budget of $5.00, having spent $5.10 (a guess)", "the session reached its stage's budget of $5.00, having spent $5.10"]);
    // The work item's spend is what stood before the session with the session's own, and each may hold the guess.
    const left = (...usages: Usage[]) => {
      const hold = launchHold(budgets({}, { usd: 25 }), "frame", "usd", spend(...usages));
      if (!("cap" in hold) || hold.cap === null) throw new Error("the budget gave no cap");
      return hold.cap;
    };
    expect(reachedSays(left(sure, guess(0.3)), used(false, [1, 1, 1, 1], 5))).toBe("the session reached its work item's budget of $25.00, the work item having spent $25.30 ($0.30 of it a guess)");
    expect(reachedSays(left(sure), guess(5))).toBe("the session reached its work item's budget of $25.00, the work item having spent $25.00 ($5.00 of it a guess)");
    expect(reachedSays({ unit: "tokens", amount: 4, by: "stage", budget: 4, spent: 0, costed: [] }, guess(1))).toBe("the session reached its stage's budget of 4 tokens, having spent 4 tokens");
  });

  it("names an amount of tokens with a comma at each thousand, one token alone, and dollars with two decimals", () => {
    expect([amountSays("tokens", 400000), amountSays("tokens", 1), amountSays("usd", 20), amountSays("usd", 0.6007)]).toEqual(["400,000 tokens", "1 token", "$20.00", "$0.60"]);
  });

  it("adds up a session's model calls by model, in the order the models first appear, with a count null on both sides staying null, no cost, and the first call's billing (H7)", () => {
    const first = withCall(null, used(true, [1, 2, 3, null], 0.5));
    expect(first).toEqual(used(true, [1, 2, 3, null], null));
    const both = withCall(withCall(first, used(true, [100, 200, 300, null], 0.9)), used(false, [10, null, 30, null], 0.2, "owl-2"));
    expect(both).toEqual({ costUsd: null, converted: true, models: [used(true, [101, 202, 303, null], null).models[0], used(true, [10, null, 30, null], null, "owl-2").models[0]] });
    // The sum before is left as it was.
    expect(first).toEqual(used(true, [1, 2, 3, null], null));
  });
});
