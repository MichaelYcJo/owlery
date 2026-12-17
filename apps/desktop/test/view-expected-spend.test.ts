// layer: logic
// The words of a spend expected past a budget on a line of the inbox
// (`src/renderer/view/expected-spend.ts`), from the statement the daemon sends
// with a work item (`WorkItem.expected`). What the daemon expects, and what it
// judges passed, stands in `expected-spend.test.ts`.
import { describe, expect, it } from "vitest";
import { expectedMark } from "../src/renderer/view/expected-spend";
import type { ExpectedPast } from "../src/shared/protocol-work-item";

describe("the words of a spend expected past a budget", () => {
  it("say nothing where the work item carries no statement, as from a daemon of an earlier build, or where it names no budget passed (S3, S10)", () => {
    const none = { text: "", says: "" };
    expect([expectedMark({}), expectedMark({ expected: null }), expectedMark({ expected: { unit: "tokens", from: 3, past: [] } })]).toEqual([none, none, none]);
  });

  it("say Likely over budget, and to a pointer and a screen reader the work item's budget, the expected spend rounded up to a whole token and the budget, and how many work items it was read from (S1)", () => {
    const expected: ExpectedPast = { unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 1_250_000.5, budget: 1_250_000 }] };
    expect(expectedMark({ expected })).toEqual({
      text: "Likely over budget",
      says: "Likely over budget. Each work item: expected 1,250,001 tokens, budget 1,250,000 tokens. Expected from the 3 cleared work items of this repository.",
    });
  });

  it("name each budget passed in the order the daemon sent, a stage by its row in the Settings dialog with the spend of one session, in dollars rounded up to a cent and a whole cent kept, and one work item read from in the singular (S2)", () => {
    const expected: ExpectedPast = {
      unit: "usd",
      from: 1,
      past: [
        { limit: "work-item", expected: 4.001, budget: 4 },
        { limit: "round", expected: 1.1, budget: 0.5 },
        { limit: "fix-pass", expected: 0.29, budget: 0.25 },
      ],
    };
    expect(expectedMark({ expected }).says).toBe(
      "Likely over budget. Each work item: expected $4.01, budget $4.00. Review rounds: expected $1.10 a session, budget $0.50. Fix passes: expected $0.29 a session, budget $0.25. Expected from the 1 cleared work item of this repository.",
    );
  });
});
