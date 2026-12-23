// layer: logic
// What a work item is expected to spend and the budgets the expectation
// passes (`src/daemon/expected-spend.ts`): which cleared work items of a
// repository count, in each unit, the newest of them, the medians of their
// sums and of each stage's sessions, and whether a line says it. The
// daemon's reading of the files and its lists stand in
// `daemon-expected-spend.test.ts`.
import { describe, expect, it } from "vitest";
import { expectedPast, type History, historyOf, median, saysExpected } from "../src/daemon/expected-spend";
import type { ModelOutcome } from "../src/daemon/model-outcomes";
import { type Budgets, noBudgets } from "../src/shared/budgets";
import type { LedgerEntry, LedgerStage, Usage } from "../src/shared/protocol-ledger";
import type { LineIs } from "../src/shared/protocol-work-item";
import type { StageName } from "../src/shared/stage-models";

const REPO = "/work/owl";

/** Every stage of `ROLE_STAGES`, as a work item on the whole Owl Chain runs them. */
const EVERY: StageName[] = ["frame", "build", "round", "fix-pass", "inspection", "judgment"];

/** What each counted work item of the history spent in all, the newest first. */
const totals = (history: History): number[] => history.workItems.map(({ stages, unstaged }) => Object.values(stages).reduce((sum, spend) => sum + spend, unstaged));

/** A usage of one model, with its four counts and the turn's cost, as the ledger holds a stage's. */
function used(counts: [number | null, number | null, number | null, number | null], costUsd: number | null, converted = true): Usage {
  const [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens] = counts;
  return { costUsd, converted, models: [{ model: "owl-1", inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd }] };
}

/** A usage that counts `tokens` tokens, all of them input, and costs `usd`. */
const spent = (tokens: number, usd: number | null, converted = true): Usage => used([tokens, 0, 0, 0], usd, converted);

const PROOFER: LedgerStage = { role: "proofer", stage: "round" };
const FRAMER: LedgerStage = { role: "framer", stage: "frame" };
const GATE: LedgerStage = { role: null, stage: "gate" };

/** An entry of the ledger of the work item, of the stage, with the usage given. */
function entry(workItemId: number, stage: LedgerStage, usage: Usage | null, repo = REPO): LedgerEntry {
  return { workItemId, repo, branch: `owl-${workItemId}`, stage, chain: null, startedAt: 1, endedAt: 2, state: "finished", stopped: null, usage, account: null, model: null, head: null, session: null, given: null };
}

/** A line of the record of the cleared work items, of the work item, at the time given. */
function line(workItemId: number, at: number, repo = REPO): ModelOutcome {
  return { workItemId, repo, branch: `owl-${workItemId}`, commit: `c${workItemId}-${at}`, at, rounds: 1, model: null };
}

/** The budgets of each work item and of the review rounds, each in the units given, and of no other stage. */
function budgets(workItem: Partial<Budgets["workItem"]>, round: Partial<Budgets["workItem"]> = {}): Budgets {
  const none = noBudgets();
  return { stages: { ...none.stages, round: { ...none.stages.round, ...round } }, workItem: { ...none.workItem, ...workItem } };
}

describe("which cleared work items an expectation reads", () => {
  it("counts a cleared work item's sessions in tokens whatever their billing, in dollars only where each holds the turn's cost, adds nothing of the broad gate, and counts no work item with a session of no usage (S5)", () => {
    const entries = [
      // Billed for each token and converted alike, in both units; a null count adds nothing.
      entry(1, FRAMER, used([100, 20, null, 5], 1.5, false)),
      entry(1, PROOFER, used([200, 0, 0, 0], 2, true)),
      entry(1, GATE, null),
      // A session of no stage, which a daemon before release 0.0.5 entered, adds to the sum and to no stage.
      entry(1, null, spent(7, 0.5)),
      // A stopped stage: its tokens and no cost, so the work item counts in tokens alone. Its two sessions of one stage add up in its spend on the stage.
      entry(2, PROOFER, spent(400, null)),
      entry(2, PROOFER, spent(50, null)),
      // A pane's stage enters no usage, so the work item counts in neither unit.
      entry(3, PROOFER, spent(1000, 9)),
      entry(3, FRAMER, null),
    ];
    const history = historyOf(REPO, entries, [line(1, 10), line(2, 20), line(3, 30), line(4, 40)]);
    expect(history.tokens).toEqual({
      workItems: [
        { stages: { round: 450 }, unstaged: 0 },
        { stages: { frame: 125, round: 200 }, unstaged: 7 },
      ],
      stages: { round: [400, 50, 200], frame: [125] },
    });
    expect(history.usd).toEqual({ workItems: [{ stages: { frame: 1.5, round: 2 }, unstaged: 0.5 }], stages: { frame: [1.5], round: [2] } });
  });

  it("leaves a work item with a cost that is a guess out in dollars, and counts it in tokens (S8 of #141)", () => {
    const entries = [entry(1, PROOFER, spent(100, 1)), entry(2, FRAMER, spent(20, 0.2)), entry(2, PROOFER, { ...spent(200, 2), guessed: true })];
    const history = historyOf(REPO, entries, [line(1, 10), line(2, 20)]);
    expect([totals(history.tokens), totals(history.usd)]).toEqual([[220, 100], [1]]);
    // Nor do its sessions count in what a stage's sessions spent.
    expect([history.tokens.stages, history.usd.stages]).toEqual([{ frame: [20], round: [200, 100] }, { round: [1] }]);
  });

  it("counts a work item that cleared at several commits once, placed by its newest line, and counts nothing of another repository's lines and entries, nor of a line whose work item holds no entry (S5)", () => {
    const entries = [entry(1, PROOFER, spent(10, 1)), entry(2, PROOFER, spent(20, 2)), entry(3, PROOFER, spent(30, 3), "/work/other"), entry(5, PROOFER, spent(50, 5))];
    const lines = [line(1, 10), line(2, 20), line(1, 30), line(3, 40, "/work/other"), line(5, 50, "/work/other"), line(6, 60)];
    expect(totals(historyOf(REPO, entries, lines).tokens)).toEqual([10, 20]);
  });

  it("reads the newest 20 work items that count, the newest first, placing two newest lines at one time by their order in the record", () => {
    const ids = Array.from({ length: 23 }, (_, index) => index + 1);
    // Work item 23 counts in no unit, so the 20 read are 22 down to 3, and 21 and 22 take one time, 22 standing later in the record.
    const entries = ids.map((id) => entry(id, PROOFER, id === 23 ? null : spent(id, id)));
    const lines = ids.map((id) => line(id, id === 22 ? 21 : id));
    const history = historyOf(REPO, entries, lines);
    expect(totals(history.tokens)).toEqual([22, 21, ...Array.from({ length: 18 }, (_, index) => 20 - index)]);
    expect(history.tokens.workItems).toHaveLength(20);
    // A work item's two lines at one time place it by the later of them, after a line of another work item between them.
    expect(totals(historyOf(REPO, [entry(1, PROOFER, spent(1, 1)), entry(2, PROOFER, spent(2, 2))], [line(1, 5), line(2, 5), line(1, 5)]).tokens)).toEqual([1, 2]);
  });
});

describe("what an expectation passes", () => {
  const three = historyOf(
    REPO,
    [entry(1, PROOFER, spent(100, 1)), entry(1, PROOFER, spent(300, 3)), entry(2, PROOFER, spent(500, 5)), entry(3, PROOFER, spent(900, 9)), entry(3, FRAMER, spent(50, 0.5))],
    [line(1, 1), line(2, 2), line(3, 3)],
  );

  it("takes the median of the values, the mean of the two middle ones where they are even in number", () => {
    expect([median([3, 1, 2]), median([4, 1, 3, 2]), median([7])]).toEqual([2, 2.5, 7]);
  });

  it("passes each work item's budget where the median of the counted work items' sums stands above it, and names how many were read, in the unit given (S1)", () => {
    // The sums are 400, 500 and 950 tokens, and $4, $5 and $9.50.
    expect(expectedPast(three, budgets({ tokens: 499 }), "tokens", EVERY)).toEqual({ unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 500, budget: 499 }] });
    expect(expectedPast(three, budgets({ usd: 4.99 }), "usd", EVERY)).toEqual({ unit: "usd", from: 3, past: [{ limit: "work-item", expected: 5, budget: 4.99 }] });
  });

  it("passes a stage's budget where the median of its counted sessions stands above it, after the work item's, and passes nothing of a stage with fewer than 3 sessions (S2, S4)", () => {
    // The review rounds' four sessions spent 100, 300, 500 and 900 tokens; the frame's one session 50.
    const both = budgets({ tokens: 400 }, { tokens: 399 });
    both.stages.frame = { tokens: 1, usd: null };
    expect(expectedPast(three, both, "tokens", EVERY)).toEqual({ unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 500, budget: 400 }, { limit: "round", expected: 400, budget: 399 }] });
  });

  it("passes nothing where no budget is set, where a budget stands only in the other unit, and where each expectation stands at its budget or under it (S3)", () => {
    expect(expectedPast(three, noBudgets(), "tokens", EVERY)).toBeNull();
    expect(expectedPast(three, budgets({ usd: 1 }, { usd: 1 }), "tokens", EVERY)).toBeNull();
    expect(expectedPast(three, budgets({ tokens: 500 }, { tokens: 400 }), "tokens", EVERY)).toBeNull();
  });

  it("stands on no expectation where fewer than 3 work items count in the unit (S4)", () => {
    const two = historyOf(REPO, [entry(1, PROOFER, spent(100, null)), entry(2, PROOFER, spent(500, 5)), entry(3, PROOFER, spent(900, 9))], [line(1, 1), line(2, 2), line(3, 3)]);
    expect(expectedPast(two, budgets({ usd: 0.01 }, { usd: 0.01 }), "usd", EVERY)).toBeNull();
    expect(expectedPast(two, budgets({ tokens: 1 }), "tokens", EVERY)).toMatchObject({ from: 3 });
  });

  it("sums for the work item only what the counted work items spent on the stages it runs, with their entries of no stage, names no budget of a stage it does not run, and says nothing of a work item that runs none (S14)", () => {
    // Each counted work item spent on review rounds, on the frame and on a session of no stage.
    const mixed = historyOf(
      REPO,
      [1, 2, 3].flatMap((id) => [entry(id, PROOFER, spent(100 * id, id)), entry(id, FRAMER, spent(10 * id, null)), entry(id, null, spent(id, null))]),
      [line(1, 1), line(2, 2), line(3, 3)],
    );
    // A work item that runs the frame and no review round: its sums are 11, 22 and 33, where a work item that runs every stage has 111, 222 and 333, and the budget of the review rounds is not named.
    const set = budgets({ tokens: 21 }, { tokens: 1 });
    expect(expectedPast(mixed, set, "tokens", ["frame", "inspection"])).toEqual({ unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 22, budget: 21 }] });
    expect(expectedPast(mixed, set, "tokens", EVERY)).toEqual({ unit: "tokens", from: 3, past: [{ limit: "work-item", expected: 222, budget: 21 }, { limit: "round", expected: 200, budget: 1 }] });
    // Its entries of no stage alone stand above a budget of 1 token, and a work item that runs no stage is still said nothing.
    expect(expectedPast(mixed, budgets({ tokens: 1 }, { tokens: 1 }), "tokens", [])).toBeNull();
  });
});

describe("which line says it", () => {
  const state = (is: LineIs | null) => ({ is, why: null, since: null });

  it("is said on a line that waits, works, lapsed or sleeps, and on one with no state, and not on a line that finished or cleared, nor on an archived work item (S7)", () => {
    const lines = [state("waiting"), state("working"), state("lapsed"), state(null), undefined].map((each) => saysExpected({ archivedAt: null, state: each }));
    expect(lines).toEqual([true, true, true, true, true]);
    expect([saysExpected({ archivedAt: null, state: state("finished") }), saysExpected({ archivedAt: null, state: state("cleared") }), saysExpected({ archivedAt: 5, state: state("waiting") })]).toEqual([false, false, false]);
  });
});
