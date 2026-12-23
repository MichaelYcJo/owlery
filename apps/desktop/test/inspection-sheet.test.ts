// layer: logic
// The inspection sheet as one function composes it, for the window and for
// the pull request's body alike, from what the committed records say and
// the ledger's entries. It reads no file and no clock, so each case hands it
// the values and reads what it gives.
import { describe, expect, it } from "vitest";
import type { BackFinding, BackRound, InspectionRecord, BackRecords } from "../src/shared/protocol-back-records";
import type { ChainStageKind } from "../src/shared/protocol-chain";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { type StageLine, STAGE_COLUMNS, composeBack, costText, costWords, limitUsedWords, modelText, spanWords, tokenWords } from "../src/shared/inspection-sheet";

const A = "3f2a9c1".padEnd(40, "a");
const B = "86cb04d".padEnd(40, "b");
const MINUTE = 60_000;

/** A usage of one model, converted where not said otherwise. */
function usage(cost: number | null, converted = true, counts: [number | null, number | null, number | null, number | null] = [100, 20, 300, 40]): Usage {
  const [inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens] = counts;
  return { costUsd: cost, converted, models: [{ model: "owl-1", inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens, costUsd: cost }] };
}

/** The pair a chain's stage of the kind runs as. */
const PAIRS: Record<string, LedgerEntry["stage"]> = {
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  judgment: { role: "orchestrator", stage: "judgment" },
  ruling: { role: "orchestrator", stage: "judgment" },
  inspection: { role: "inspector", stage: "inspection" },
  gate: { role: null, stage: "gate" },
};

/** An entry of a chain's stage that ran four minutes and a half and cost $0.28 converted, with what else a case gives it. */
function entry(chain: LedgerEntry["chain"], more: Partial<LedgerEntry> = {}): LedgerEntry {
  return {
    workItemId: 1,
    repo: "/repos/project",
    branch: "feat/x",
    stage: chain === null ? null : (PAIRS[chain.kind] ?? null),
    chain,
    startedAt: 0,
    endedAt: 4 * MINUTE + 30_000,
    state: "finished",
    stopped: null,
    usage: chain?.kind === "gate" ? null : usage(0.28),
    ...more,
  };
}

/** A finding of the record, fixed in `B` where not said otherwise. */
function finding(number: number, more: Partial<BackFinding> = {}): BackFinding {
  return { number, says: `Symptom ${String(number)}`, severity: "must", places: [{ path: "src/a.ts", lines: "12" }], close: { verdict: "fixed", commit: B, home: null, answer: null }, reopens: null, regression: null, ...more };
}

function round(number: number, findings: BackFinding[] = [], more: Partial<BackRound> = {}): BackRound {
  return { round: number, target: A, findings, confirms: [], unread: 0, ...more };
}

const RECORD: InspectionRecord = { commit: A, branch: "feat/x", base: "main", item: "1795400730-x", gate: A, rounds: 3, builtBy: ["the session", "s-1"], inspectedBy: "s-2", model: "fake", rules: "owlery 0.0.2" };

function records(rounds: BackRound[], more: Partial<BackRecords> = {}): BackRecords {
  return { head: A, record: RECORD, lapsedBy: null, rounds, refusals: [], unreadRefusals: 0, left: [], ...more };
}

/** What the back says of the costs where the ledger holds no stage of the chain. */
const OUTSIDE_DAEMON = "The stages of this chain ran outside Owlery's daemon, in a pane's session or in another tool, and Owlery read no cost of them.";

describe("the inspection sheet, composed", () => {
  it("says that rounds that caught nothing caught nothing, in the head and in the round's part, with the round's stage and the sum of its cost", () => {
    const back = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { model: "opus" })], 0);
    expect(back.head).toEqual(["The review rounds caught nothing."]);
    expect(back.rounds).toEqual([
      {
        round: 1,
        title: "Round 1, on `3f2a9c1`",
        findings: [],
        says: "No finding.",
        unread: null,
        stages: [{ name: "Round 1", model: "opus", ended: null, failed: false, time: "4 min", tokens: { input: "100", output: "20", cacheRead: "300", cacheWritten: "40" }, cost: { amount: "$0.28", converted: true, guessed: false }, limitUsed: null, kind: "round", round: 1, read: null, session: null, given: null, record: [], outside: false }],
      },
    ]);
    expect(back.after).toEqual([]);
    expect(back.sums).toEqual(["The chain's stages cost $0.28 converted."]);
    expect(back.outside).toBeNull();
    expect(back.converted).toBe("A converted cost is the usage priced at API prices, and it is not a charge.");
    expect(back.limitUsed).toBeNull();
    expect(composeBack(records([]), [], 0).head).toEqual(["No review round is recorded."]);
  });

  it("counts a finding closed, reopened and closed again as one defect caught and fixed, and the findings of each round in order", () => {
    const rounds = [
      round(1, [finding(1)]),
      round(2, [finding(1, { says: "The fix does not hold", reopens: { round: 1, finding: 1 }, places: [{ path: "src/a.ts", lines: "3-9" }, { path: "src/b.ts", lines: null }] })], { target: B }),
      round(3, [], { confirms: [{ round: 2, finding: 1 }] }),
    ];
    const back = composeBack(records(rounds), [], 0);
    expect(back.head).toEqual(["The review rounds caught 1 defect that was fixed before the inspection.", "Findings by round: 1, 1, 0."]);
    expect(back.rounds.map(({ title, findings, says }) => ({ title, findings, says }))).toEqual([
      { title: "Round 1, on `3f2a9c1`", findings: [{ number: 1, says: "Symptom 1", severity: "must", places: ["src/a.ts:12"], close: "Fixed in `86cb04d`", open: false, names: null }], says: null },
      { title: "Round 2, on `86cb04d`", findings: [{ number: 1, says: "The fix does not hold", severity: "must", places: ["src/a.ts:3-9", "src/b.ts"], close: "Fixed in `86cb04d`", open: false, names: "It reopens round 1's finding 1." }], says: null },
      { title: "Round 3, on `3f2a9c1`", findings: [], says: "No finding. It confirmed round 2's finding 1." },
    ]);

    // A rejected, a deferred and an open finding are counted apart, and a regression is named.
    const closes = composeBack(
      records([
        round(1, [finding(1), finding(2, { close: { verdict: "rejected", commit: null, home: null, answer: "It holds." } }), finding(3, { close: { verdict: "deferred", commit: null, home: "#141", answer: null } })]),
        round(2, [finding(1, { close: null, regression: { round: 1, finding: null } }), finding(2, { regression: { round: 1, finding: 3 } })], { target: null }),
      ]),
      [],
      0,
    );
    expect(closes.head).toEqual(["The review rounds caught 2 defects that were fixed before the inspection.", "1 finding was rejected, 1 was deferred and 1 is open.", "Findings by round: 3, 2."]);
    expect(closes.rounds.map(({ title, findings }) => [title, findings.map(({ close, open, names }) => [close, open, names])])).toEqual([
      [
        "Round 1, on `3f2a9c1`",
        [
          ["Fixed in `86cb04d`", false, null],
          ["Rejected", false, null],
          ["Deferred to `#141`", false, null],
        ],
      ],
      [
        "Round 2",
        [
          ["Open", true, "It is a regression of round 1."],
          ["Fixed in `86cb04d`", false, "It is a regression of round 1's finding 3."],
        ],
      ],
    ]);
  });

  it("never adds a converted cost to a charged one: the sum gives each with its word, and each stage's line its own, its tokens summed over its models", () => {
    const two: Usage = { costUsd: 0.41, converted: false, models: [usage(0.1, false, [100, 20, 300, 40]).models[0]!, usage(0.31, false, [12_200, null, 47_700, 9_160]).models[0]!] };
    const back = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }), entry({ kind: "fix-pass", round: 1 }, { usage: two })], 0);
    expect(back.rounds[0]?.stages.map(({ name, tokens, cost }) => [name, tokens, cost, costText(cost)])).toEqual([
      ["Round 1", { input: "100", output: "20", cacheRead: "300", cacheWritten: "40" }, { amount: "$0.28", converted: true, guessed: false }, "$0.28 converted"],
      ["Fix pass on round 1", { input: "12,300", output: "20", cacheRead: "48,000", cacheWritten: "9,200" }, { amount: "$0.41", converted: false, guessed: false }, "$0.41"],
    ]);
    expect(back.sums).toEqual(["The chain's stages cost $0.28 converted and $0.41 charged."]);
    // A usage that names no model gives no tokens, and a count no model reported reads `none`.
    const counts = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { usage: { ...usage(0.1), models: [] } }), entry({ kind: "round", round: 1 }, { usage: usage(0.1, true, [null, 5, null, null]) })], 0);
    expect(counts.rounds[0]?.stages.map(({ tokens }) => tokens)).toEqual([null, { input: "none", output: "5", cacheRead: "none", cacheWritten: "none" }]);
    expect(composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { usage: usage(0.2, false) })], 0)).toMatchObject({ sums: ["The chain's stages cost $0.20 charged."], converted: null });
  });

  it("shows what a stopped stage cost on its own line, beside how it ended and apart from the stage that replaced it, counts it in the sum, and says once which calls such a cost holds, and says nothing of it where no stopped stage reported a cost (S9 of #141)", () => {
    const stopped = (more: Partial<LedgerEntry>) => entry({ kind: "fix-pass", round: 1 }, { state: "failed", stopped: "limit", ...more });
    const back = composeBack(records([round(1)]), [stopped({ usage: usage(0.1) }), stopped({ stopped: "request", usage: usage(0.2) }), entry({ kind: "fix-pass", round: 1 })], 0);
    expect(back.rounds[0]?.stages.map(({ name, ended, cost }) => [name, ended, costText(cost)])).toEqual([
      ["Fix pass on round 1", "Stopped at its limit", "$0.10 converted"],
      ["Fix pass on round 1", "Stopped", "$0.20 converted"],
      ["Fix pass on round 1", null, "$0.28 converted"],
    ]);
    expect(back.sums).toEqual(["The chain's stages cost $0.58 converted."]);
    expect(back.stopped).toBe("A stopped stage's cost holds the model calls that ended before the stop, and not one the stop cut off.");
    expect(composeBack(records([round(1)]), [stopped({ usage: usage(null) }), stopped({ usage: null }), entry({ kind: "fix-pass", round: 1 })], 0)).toMatchObject({ stopped: null, sums: ["The chain's stages cost $0.28 converted.", "2 stages reported no cost."] });
  });

  describe("where a cost is a guess (#141)", () => {
    const guess = (cost: number, converted = true): Usage => ({ ...usage(cost, converted), guessed: true });
    const GUESS = "A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.";
    const E = "e".repeat(40);

    it("says so on the stage's own line, says how much of a sum is one, the chain's, the sessions' outside it and a way back's, and says once what a guess is (S4)", () => {
      const entries = [entry({ kind: "round", round: 1 }), entry({ kind: "round", round: 2 }, { usage: guess(0.3), head: E }), entry({ kind: "fix-pass", round: 2 }, { head: E }), entry(null, { usage: guess(0.004) }), entry(null, { usage: usage(0.05) })];
      const earlier: BackRecords["earlier"] = [{ run: 1, commit: A, lapsedBy: { commit: B, subject: "feat: more", outsideChain: false }, wayBack: [E] }];
      const back = composeBack(records([round(1), round(2)], { earlier }), entries, 0);
      expect(back.rounds.flatMap(({ stages }) => stages.map(({ cost }) => costText(cost)))).toEqual(["$0.28 converted", "$0.30 converted (a guess)", "$0.28 converted"]);
      expect(back.sums).toEqual(["The chain's stages cost $0.86 converted ($0.30 of it a guess)."]);
      expect(back.outside).toBe("2 sessions asked outside the chain cost $0.05 converted (under $0.01 of it a guess).");
      expect(back.earlier[0]?.cost).toBe("The stages from `86cb04d` on cost $0.58 converted ($0.30 of it a guess).");
      expect(back.guessed).toBe(GUESS);
    });

    it("says of a sum whose every cost is one that it is a guess as a whole, a stage that reported no cost aside (S4)", () => {
      const back = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { usage: guess(0.1) }), entry({ kind: "round", round: 1 }, { usage: guess(0.2) }), entry({ kind: "fix-pass", round: 1 }, { usage: usage(null) })], 0);
      expect(back.sums).toEqual(["The chain's stages cost $0.30 converted (a guess).", "1 stage reported no cost."]);
    });

    it("says it of the converted cost alone where that one is a guess and the charged one is not, adds neither to the other, and says it of a charged one with no word before it (S5)", () => {
      const back = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { usage: guess(0.3) }), entry({ kind: "fix-pass", round: 1 }, { usage: usage(0.41, false) })], 0);
      expect(back.rounds[0]?.stages.map(({ cost }) => costText(cost))).toEqual(["$0.30 converted (a guess)", "$0.41"]);
      expect(back.sums).toEqual(["The chain's stages cost $0.30 converted (a guess) and $0.41 charged."]);
      const charged = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { usage: guess(0.3, false) })], 0);
      expect(charged.rounds[0]?.stages.map(({ cost }) => costText(cost))).toEqual(["$0.30 (a guess)"]);
      expect([charged.sums, charged.converted, charged.guessed]).toEqual([["The chain's stages cost $0.30 charged (a guess)."], null, GUESS]);
    });

    it("says no word of it where no cost is one (S4)", () => {
      const back = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }), entry(null)], 0);
      expect(back.guessed).toBeNull();
      expect(back.rounds[0]?.stages.map(({ cost }) => costText(cost))).toEqual(["$0.28 converted"]);
      expect([back.sums, back.outside]).toEqual([["The chain's stages cost $0.28 converted."], "1 session asked outside the chain cost $0.28 converted."]);
    });
  });

  it("names the entry's model on each stage's line as the entry holds it, null where the entry names none and on a line the records alone name, and words it in the model column's cell as the window's word of an alias, the model's own text for any other, and nothing for null (#419)", () => {
    const entries = [
      entry({ kind: "round", round: 1 }, { model: "sonnet" }),
      entry({ kind: "fix-pass", round: 1 }, { model: "claude-opus-4-1" }),
      entry({ kind: "judgment", round: 1 }, { model: null }),
      entry({ kind: "gate", round: 1 }),
      entry({ kind: "inspection", round: 1 }),
    ];
    const left: BackRecords["left"] = [{ kind: "build", round: 1, paths: ["trail/phases/phase-1.md"], read: null }];
    const back = composeBack(records([round(1)], { left }), entries, 0);
    const lines = [...back.before, ...(back.rounds[0]?.stages ?? []), ...back.after];
    expect(lines.map(({ name, model }) => [name, model, modelText(model)])).toEqual([
      ["Build of phase 1", null, ""],
      ["Round 1", "sonnet", "Sonnet"],
      ["Fix pass on round 1", "claude-opus-4-1", "claude-opus-4-1"],
      ["Judgment after round 1", null, ""],
      ["Broad gate", null, ""],
      ["Inspector", null, ""],
    ]);
    // A pane's entry names a model and no session, and the model stands on its line all the same.
    const pane = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { model: "sonnet", usage: null })], 0).rounds[0]?.stages[0];
    expect([pane?.model, pane?.session]).toEqual(["sonnet", null]);
    const named = composeBack(records([round(1)]), [entry({ kind: "round", round: 1 }, { model: "haiku", session: "s-1", account: { id: 1, name: "Work" } })], 0).rounds[0]?.stages[0];
    expect([named?.model, named?.session]).toEqual(["haiku", { id: "s-1", account: "Work" }]);
  });

  describe("the limit used beside each stage's cost (#1101, H2)", () => {
    const RESETS = 1_797_775_200_000;
    /** A window of an entry's `windows`, by its name and its first and last share. */
    const risen = (window: string | null, from: number, to: number) => ({ window, from, to, resetsAt: RESETS });
    const LIMIT_USED = "The limit used is how far each usage window of the stage's account rose while the stage ran, and every session under that account in that time adds to it.";

    it("gives each stage's line, in a column after its cost, each window its entry keeps, in their order, by the usage panel's name and how far it rose, under 1% for a rise that rounds to 0%, and one sentence under the sums that says every session under the account adds to it (S1, S2, S3, S10)", () => {
      const entries = [
        entry({ kind: "round", round: 1 }, { windows: [risen("seven_day", 0.5, 0.52)] }),
        entry({ kind: "fix-pass", round: 1 }, { windows: [risen("seven_day", 0.52, 0.524), risen("five_hour", 0.1, 0.13)] }),
        entry({ kind: "judgment", round: 1 }, { windows: [risen(null, 0.4, 0.4)] }),
      ];
      const back = composeBack(records([round(1)]), entries, 0);
      expect(STAGE_COLUMNS.slice(-2)).toEqual(["Cost", "Limit used"]);
      expect(back.rounds[0]?.stages.map(({ name, limitUsed }) => [name, limitUsed])).toEqual([
        ["Round 1", "Weekly limit 2%"],
        ["Fix pass on round 1", "Weekly limit under 1%, 5-hour limit 3%"],
        ["Judgment after round 1", "Usage limit under 1%"],
      ]);
      expect(back.limitUsed).toBe(LIMIT_USED);
      // A rise under half a percent rounds to 0% and reads under 1%; one above it rounds up to 1%.
      expect([limitUsedWords([risen("seven_day", 0.2, 0.2049)]), limitUsedWords([risen("seven_day", 0.2, 0.206)]), limitUsedWords([risen("seven_day_opus", 0, 1)])]).toEqual(["Weekly limit under 1%", "Weekly limit 1%", "Weekly Opus limit 100%"]);
    });

    it("leaves the cell empty where the entry keeps no window, as a line of an earlier build, on the gate's line whatever its entry keeps and on a line the records alone name, shows none for a session outside the chain, and says nothing of the limit used where no line shows one (S6, S9, S11)", () => {
      const left: BackRecords["left"] = [{ kind: "build", round: 1, paths: ["trail/phases/phase-1.md"], read: null }];
      const entries = [entry({ kind: "round", round: 1 }, { windows: null }), entry({ kind: "fix-pass", round: 1 }), entry({ kind: "gate", round: 1 }, { windows: [risen("seven_day", 0.5, 0.6)] }), entry(null, { windows: [risen("seven_day", 0.5, 0.6)] })];
      const back = composeBack(records([round(1)], { left }), entries, 0);
      expect([...back.before, ...(back.rounds[0]?.stages ?? []), ...back.after].map(({ name, limitUsed }) => [name, limitUsed])).toEqual([
        ["Build of phase 1", null],
        ["Round 1", null],
        ["Fix pass on round 1", null],
        ["Broad gate", null],
      ]);
      expect(back.outside).toBe("1 session asked outside the chain cost $0.28 converted.");
      expect(back.limitUsed).toBeNull();
      // One line that shows a limit used, in any group, brings the sentence.
      expect(composeBack(records([]), [entry({ kind: "inspection", round: 1 }, { windows: [risen("seven_day", 0.5, 0.5)] })], 0).limitUsed).toBe(LIMIT_USED);
    });
  });

  it("says how a stage ended where it did not finish by itself and that it reported no cost, and counts the stages that reported none, the gate apart", () => {
    const entries = [
      entry({ kind: "round", round: 1 }),
      entry({ kind: "fix-pass", round: 1 }, { state: "failed", stopped: "limit", usage: null, endedAt: 72 * MINUTE }),
      entry({ kind: "fix-pass", round: 1 }, { state: "failed", usage: usage(null) }),
      entry({ kind: "gate", round: 1 }, { endedAt: 30_000 }),
    ];
    const back = composeBack(records([round(1, [finding(1, { close: null })])]), entries, 0);
    expect(back.rounds[0]?.stages.slice(1).map(({ name, ended, failed, time, tokens, cost }) => [name, ended, failed, time, tokens, cost, costText(cost)])).toEqual([
      ["Fix pass on round 1", "Stopped at its limit", true, "1 h 12 min", null, "none", "No cost reported"],
      ["Fix pass on round 1", "Failed", true, "4 min", { input: "100", output: "20", cacheRead: "300", cacheWritten: "40" }, "none", "No cost reported"],
    ]);
    expect(back.after.map(({ name, ended, time, tokens, cost }) => [name, ended, time, tokens, cost, costText(cost)])).toEqual([["Broad gate", null, "under 1 min", null, null, ""]]);
    expect(back.sums).toEqual(["The chain's stages cost $0.28 converted.", "2 stages reported no cost."]);
    const ended = (more: Partial<LedgerEntry>) => composeBack(records([]), [entry({ kind: "inspection", round: 1 }, more)], 0).after[0]?.ended;
    expect([ended({ state: "failed", stopped: "request" }), ended({ state: "failed", stopped: "daemon" }), ended({ state: "finished" })]).toEqual(["Stopped", "Stopped with the daemon", null]);
  });

  it("sets no session outside the chain in a round, whatever its pair, and counts them with their cost in one line of their own and in no sum of the chain, which then holds no stage of the ledger", () => {
    const entries = [entry(null, { usage: usage(0.05) }), entry(null, { stage: { role: "proofer", stage: "round" }, usage: usage(0.07) })];
    const back = composeBack(records([round(1)]), entries, 0);
    expect(back.rounds.map(({ stages }) => stages)).toEqual([[]]);
    expect([back.after, back.sums, back.outside]).toEqual([[], [OUTSIDE_DAEMON], "2 sessions asked outside the chain cost $0.12 converted."]);
    expect(composeBack(records([]), [entry(null, { usage: null })], 0).outside).toBe("1 session asked outside the chain reported no cost.");
  });

  it("names a ruling apart from a judgment in its round's part, and sets a ruling that follows the inspector's entry after the inspector's line", () => {
    const entries = [
      entry({ kind: "round", round: 2 }),
      entry({ kind: "judgment", round: 2 }),
      entry({ kind: "ruling", round: 2 }),
      entry({ kind: "gate", round: 2 }),
      entry({ kind: "inspection", round: 2 }),
      entry({ kind: "ruling", round: 2 }),
    ];
    const back = composeBack(records([round(1), round(2)]), entries, 0);
    expect(back.rounds.map(({ stages }) => stages.map(({ name }) => name))).toEqual([[], ["Round 2", "Judgment after round 2", "Ruling after round 2"]]);
    expect(back.after.map(({ name }) => name)).toEqual(["Broad gate", "Inspector", "Ruling after round 2"]);
  });

  it("names the orchestrator's judgment of the route apart from a judgment of convergence, sets it among the stages after the rounds, which no round's part holds, and counts its cost", () => {
    const back = composeBack(records([]), [entry({ kind: "route", round: 0 }), entry({ kind: "gate", round: 0 }), entry({ kind: "inspection", round: 0 })], 0);
    expect(back.rounds).toEqual([]);
    expect(back.after.map(({ name, cost }) => [name, cost === null])).toEqual([["The orchestrator's judgment of the route", false], ["Broad gate", true], ["Inspector", false]]);
  });

  it("names the frame stage \"Framer\" and sets its line before the rounds, which no round's part holds, and counts its cost in the chain's sum (scenario 8 of #52)", () => {
    const back = composeBack(records([round(1, [])]), [entry({ kind: "frame", round: 0 }), entry({ kind: "round", round: 1 })], 0);
    expect(back.before.map(({ name, cost }) => [name, cost === null])).toEqual([["Framer", false]]);
    expect(back.rounds.map(({ stages }) => stages.map(({ name }) => name))).toEqual([["Round 1"]]);
    expect(back.after).toEqual([]);
    expect(composeBack(records([]), [], 0).before).toEqual([]);
  });

  it("names a frame stage of a round above 0 \"Reframe after round 1\" and sets its line among that round's stages, after the fold that asked for it and before the fix pass, and keeps the frame of round 0 before the rounds (#55, Scope item 7, scenario 6)", () => {
    const entries = [entry({ kind: "frame", round: 0 }), entry({ kind: "round", round: 1 }), entry({ kind: "judgment", round: 1 }), entry({ kind: "frame", round: 1 }), entry({ kind: "fix-pass", round: 1 }), entry({ kind: "round", round: 2 })];
    const back = composeBack(records([round(1, [finding(1)]), round(2, [])]), entries, 0);
    expect(back.before.map(({ name }) => name)).toEqual(["Framer"]);
    expect(back.rounds.map(({ round: number, stages }) => [number, stages.map(({ name, cost }) => [name, cost === null])])).toEqual([
      [1, [["Round 1", false], ["Judgment after round 1", false], ["Reframe after round 1", false], ["Fix pass on round 1", false]]],
      [2, [["Round 2", false]]],
    ]);
    expect(back.after).toEqual([]);
  });

  it("names a build stage's line by the phase it builds, \"Build of phase 2\", and counts its cost (scenario 13 of #54)", () => {
    const back = composeBack(records([]), [entry({ kind: "build", round: 2 })], 0);
    expect([...back.before, ...back.after].map(({ name, cost }) => [name, cost === null])).toEqual([["Build of phase 2", false]]);
    expect(back.rounds).toEqual([]);
  });

  it("sets each phase's build and a ruling during the build before the rounds, beside the frame, in the order their stages ended, and no round's part holds a ruling of round 0 (Scope item 12 of #54)", () => {
    const back = composeBack(records([round(1, [])]), [entry({ kind: "frame", round: 0 }), entry({ kind: "build", round: 1 }), entry({ kind: "ruling", round: 0 }), entry({ kind: "build", round: 1 }), entry({ kind: "build", round: 2 }), entry({ kind: "round", round: 1 })], 0);
    expect(back.before.map(({ name, cost }) => [name, cost === null])).toEqual([["Framer", false], ["Build of phase 1", false], ["Ruling during the build", false], ["Build of phase 1", false], ["Build of phase 2", false]]);
    expect(back.rounds.map(({ round: number, stages }) => [number, stages.map(({ name }) => name)])).toEqual([[1, ["Round 1"]]]);
    expect(back.after).toEqual([]);
  });

  describe("what each stage read, who ran it, what it was given and what it left (scenario 3 of #425)", () => {
    const C = "e91b0d4".padEnd(40, "e");
    const GIVEN = { agent: "agents/proofer.md", documents: ["skills/code-review/SKILL.md"] };
    const LEFT: BackRecords["left"] = [
      { kind: "frame", round: null, paths: ["frame/design.md", "frame/plan.md", "frame/questions.md"], read: null },
      { kind: "build", round: 1, paths: ["trail/phases/phase-1.md"], read: null },
      { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: A },
      { kind: "fix-pass", round: 1, paths: ["trail/rounds/round-1.md"], read: null },
      { kind: "gate", round: null, paths: ["trail/gate.md"], read: B },
      { kind: "inspection", round: null, paths: ["inspection.md"], read: B },
    ];
    const ran = (kind: ChainStageKind, number: number, more: Partial<LedgerEntry> = {}) => entry({ kind, round: number }, { account: { id: 1, name: "Work" }, model: "opus", head: C, session: `s-${kind}-${String(number)}`, given: GIVEN, ...more });

    it("names on a stage the ledger and the records both name the commit its round's record says it read, or else the entry's head, the entry's session under its account, what it was given and the records it left, and for the gate and the inspection the entry's head before the commit the record's newest run names", () => {
      const back = composeBack(records([round(1, [finding(1)])], { left: LEFT }), [ran("frame", 0), ran("build", 1), ran("round", 1), ran("fix-pass", 1, { model: null }), ran("gate", 1, { session: null, given: null, account: null, model: null }), ran("inspection", 1, { head: null })], 0);
      const facts = ({ kind, round: number, model, read, session, given, record, outside }: StageLine) => ({ kind, round: number, model, read, session, given, record, outside });
      expect([...back.before, ...(back.rounds[0]?.stages ?? []), ...back.after].map(facts)).toEqual([
        { kind: "frame", round: 0, model: "opus", read: C, session: { id: "s-frame-0", account: "Work" }, given: GIVEN, record: LEFT[0]?.paths, outside: false },
        { kind: "build", round: 1, model: "opus", read: C, session: { id: "s-build-1", account: "Work" }, given: GIVEN, record: ["trail/phases/phase-1.md"], outside: false },
        { kind: "round", round: 1, model: "opus", read: A, session: { id: "s-round-1", account: "Work" }, given: GIVEN, record: ["trail/rounds/round-1.md"], outside: false },
        { kind: "fix-pass", round: 1, model: null, read: C, session: { id: "s-fix-pass-1", account: "Work" }, given: GIVEN, record: ["trail/rounds/round-1.md"], outside: false },
        { kind: "gate", round: 1, model: null, read: C, session: null, given: null, record: ["trail/gate.md"], outside: false },
        { kind: "inspection", round: 1, model: "opus", read: B, session: { id: "s-inspection-1", account: "Work" }, given: GIVEN, record: ["inspection.md"], outside: false },
      ]);
      // The gate's one record holds every run and names the newest run's commit, so a gate that ran at A and again at B says A on its first line and B on its second.
      const twice = composeBack(records([round(1)], { left: LEFT }), [ran("gate", 1, { head: A, session: null, given: null }), ran("gate", 1, { head: B, session: null, given: null })], 0);
      expect(twice.after.filter(({ kind }) => kind === "gate").map(({ read }) => read)).toEqual([A, B]);
      // A session under no account names none, and a line written before entries named a session, a head or what was given names none of them.
      const bare = composeBack(records([round(1)]), [ran("round", 1, { account: null }), entry({ kind: "round", round: 1 })], 0);
      expect(bare.rounds[0]?.stages.map(facts)).toEqual([
        { kind: "round", round: 1, model: "opus", read: C, session: { id: "s-round-1", account: null }, given: GIVEN, record: [], outside: false },
        { kind: "round", round: 1, model: null, read: null, session: null, given: null, record: [], outside: false },
      ]);
    });

    it("gives each stage the records alone name a line of its own outside the daemon, with no time, tokens, cost, session or thing given, in its place by the rule that places the ledger's lines, and keeps the sums and the sentence of a chain run outside the daemon as they were", () => {
      const rounds = [round(1, [finding(1)]), round(2)];
      const left: BackRecords["left"] = [...LEFT.slice(0, 4), { kind: "round", round: 2, paths: ["trail/rounds/round-2.md"], read: B }, ...LEFT.slice(4)];
      const entries = [ran("build", 2), ran("round", 2), ran("judgment", 2), ran("gate", 2, { session: null, given: null, account: null, model: null })];
      const back = composeBack(records(rounds, { left }), entries, 0);
      const placed = (lines: readonly StageLine[]) => lines.map(({ name, outside, kind, round: number, model, time, tokens, cost, limitUsed, ended, failed, session, given, read, record }) => [name, outside, outside ? { kind, round: number, model, time, tokens, cost, limitUsed, ended, failed, session, given, read, record } : null]);
      const none = { model: null, time: null, tokens: null, cost: null, limitUsed: null, ended: null, failed: false, session: null, given: null };
      // A stage whose one file holds every run of its kind stands at round 0.
      expect(placed(back.before)).toEqual([
        ["Framer", true, { ...none, kind: "frame", round: 0, read: null, record: LEFT[0]?.paths }],
        ["Build of phase 1", true, { ...none, kind: "build", round: 1, read: null, record: ["trail/phases/phase-1.md"] }],
        ["Build of phase 2", false, null],
      ]);
      expect(back.rounds.map(({ stages }) => placed(stages))).toEqual([
        [
          ["Round 1", true, { ...none, kind: "round", round: 1, read: A, record: ["trail/rounds/round-1.md"] }],
          ["Fix pass on round 1", true, { ...none, kind: "fix-pass", round: 1, read: null, record: ["trail/rounds/round-1.md"] }],
        ],
        [
          ["Round 2", false, null],
          ["Judgment after round 2", false, null],
        ],
      ]);
      expect(placed(back.after)).toEqual([
        ["Broad gate", false, null],
        ["Inspector", true, { ...none, kind: "inspection", round: 0, read: B, record: ["inspection.md"] }],
      ]);
      // The sums count the ledger's stages alone, as they did before the records named a stage.
      expect(back.sums).toEqual(composeBack(records(rounds), entries, 0).sums);
      // Where the ledger holds no stage of the chain, every stage the records name stands outside the daemon, and the sentence that says so stays.
      const outside = composeBack(records(rounds, { left }), [], 0);
      expect([outside.before, ...outside.rounds.map(({ stages }) => stages), outside.after].flat().every((line) => line.outside)).toBe(true);
      expect(outside.sums).toEqual([OUTSIDE_DAEMON]);
    });

    it("matches an entry of a stage whose record holds every run of its kind whatever its round, as a frame stage of round 2 after a reframe, which stands among round 2's stages, and leaves a stage the ledger alone names with no record", () => {
      const back = composeBack(records([], { left: [LEFT[0]!] }), [ran("frame", 0), ran("frame", 2), ran("build", 1)], 0);
      expect(back.before.map(({ name, record, outside }) => [name, record, outside])).toEqual([
        ["Framer", LEFT[0]?.paths, false],
        ["Build of phase 1", [], false],
      ]);
      expect(back.rounds.map(({ round, stages }) => [round, stages.map(({ name, record, outside }) => [name, record, outside])])).toEqual([[2, [["Reframe after round 2", LEFT[0]?.paths, false]]]]);
    });
  });

  it("composes the back of a work item with no inspection: no record, the rounds recorded and the stages entered so far, a round entered and not recorded among them, and their sum", () => {
    const back = composeBack(records([round(1, [finding(1)])], { record: null }), [entry({ kind: "round", round: 1 }), entry({ kind: "fix-pass", round: 1 }), entry({ kind: "round", round: 2 }, { state: "failed", usage: usage(0.1) })], 0);
    expect(back.record).toEqual([]);
    expect(back.lapsedBy).toBeNull();
    expect(back.head).toEqual(["The review rounds caught 1 defect that was fixed.", "Findings by round: 1."]);
    expect(back.rounds.map(({ title, says, stages }) => [title, says, stages.map(({ name }) => name)])).toEqual([
      ["Round 1, on `3f2a9c1`", null, ["Round 1", "Fix pass on round 1"]],
      ["Round 2", "No record of round 2 is committed.", ["Round 2"]],
    ]);
    expect(back.sums).toEqual(["The chain's stages cost $0.66 converted."]);
  });

  it("says where the costs are where the records hold a round or a verdict and the ledger holds no stage of the chain: the stages ran outside the daemon and Owlery read no cost of them, and says nothing of it where the ledger holds a stage of the chain or the records hold neither", () => {
    expect(composeBack(records([round(1)]), [], 0).sums).toEqual([OUTSIDE_DAEMON]);
    // A verdict with no round, and a round with no verdict.
    expect(composeBack(records([]), [], 0).sums).toEqual([OUTSIDE_DAEMON]);
    expect(composeBack(records([round(1)], { record: null }), [], 0).sums).toEqual([OUTSIDE_DAEMON]);
    // One stage of the chain in the ledger, whatever it reported, and the daemon ran the chain.
    expect(composeBack(records([round(1)]), [entry({ kind: "round", round: 1 })], 0).sums).toEqual(["The chain's stages cost $0.28 converted."]);
    expect(composeBack(records([round(1)]), [entry({ kind: "gate", round: 1 })], 0).sums).toEqual([]);
    expect(composeBack(records([], { record: null }), [], 0).sums).toEqual([]);
  });

  it("gives the inspection's record as rows of a label and a value, the commit that lapsed a lapsed inspection, the refused calls of each stage, and the lines not read", () => {
    const back = composeBack(
      records([round(1), round(2, [], { unread: 3 }), round(3, [], { unread: 1 })], {
        lapsedBy: { commit: "e91b0d4".padEnd(40, "e"), subject: "fix: change the greeting" },
        refusals: [
          { kind: "round", round: 1, rule: "no-write" },
          { kind: "round", round: 1, rule: "no-command" },
          { kind: "round", round: 1, rule: "no-write" },
          { kind: "ruling", round: 1, rule: "no-write" },
        ],
        unreadRefusals: 1,
      }),
      [],
      2,
    );
    expect(back.record).toEqual([
      { label: "Tree", value: "`3f2a9c1` on `feat/x`" },
      { label: "Base", value: "`main`" },
      { label: "Item", value: "`1795400730-x`" },
      { label: "Gate", value: "`3f2a9c1`" },
      { label: "Rounds", value: "3" },
      { label: "Built by", value: "the session, s-1" },
      { label: "Inspected by", value: "s-2" },
      { label: "Model", value: "fake" },
      { label: "Rules", value: "owlery 0.0.2" },
    ]);
    expect(back.lapsedBy).toEqual({ says: "Lapsed by `e91b0d4`", subject: "fix: change the greeting" });
    expect(back.refused).toEqual(["Round 1 was refused 3 calls: 2 by `no-write` and 1 by `no-command`.", "Ruling after round 1 was refused 1 call: 1 by `no-write`."]);
    expect(back.rounds.map(({ unread }) => unread)).toEqual([null, "3 lines of round 2's record were not read.", "1 line of round 3's record was not read."]);
    expect(back.unread).toEqual(["1 row of the refused calls was not read.", "2 lines of the ledger were not read."]);
    // A record with no branch, no gate and none of the daemon's lines gives no row for each.
    const bare = composeBack(records([], { record: { ...RECORD, branch: null, gate: null, builtBy: [], inspectedBy: null, model: null, rules: null } }), [], 1);
    expect([bare.record.map(({ label }) => label), bare.record[0]?.value, bare.unread]).toEqual([["Tree", "Base", "Item", "Rounds"], "`3f2a9c1`", ["1 line of the ledger was not read."]]);
  });

  it("names the check the base names in `Test runner` in a row after the broad gate's, which stays, or in its place where the record holds no gate, and in none where the record stands not (acceptance row 20 of #1795)", () => {
    const row = { label: "Test runner", value: "`suite`, which runs the suite on the pull request's head in the place of a run on this machine" };
    const rows = (more: Partial<BackRecords>) => composeBack(records([], { testRunner: "suite", ...more }), [], 0).record;
    expect(rows({}).slice(3, 6)).toEqual([{ label: "Gate", value: "`3f2a9c1`" }, row, { label: "Rounds", value: "3" }]);
    expect(rows({ record: { ...RECORD, gate: null } }).slice(3, 5)).toEqual([row, { label: "Rounds", value: "3" }]);
    expect(rows({ testRunner: "a`b" })[4]?.value).toBe("``a`b``, which runs the suite on the pull request's head in the place of a run on this machine");
    expect(rows({ record: null })).toEqual([]);
  });

  it("gives each earlier inspection its run and the commit it cleared, the commit that lapsed it with its subject and, where that commit was made outside the chain, the words that say so, and the sum of what the chain's stages that started at a commit of its way back cost, or that they reported none or ran outside the daemon; and none where the daemon sends none (#66, acceptance rows 11, 14 and 15)", () => {
    const [C, D, E] = ["c0ffee1", "d00d1e5", "e1e2e3e"].map((short, at) => short.padEnd(40, "cde"[at] ?? "")) as [string, string, string];
    const earlier: NonNullable<BackRecords["earlier"]> = [
      { run: 1, commit: A, lapsedBy: { commit: C, subject: "fix: by hand", outsideChain: true }, wayBack: [C, D] },
      { run: 3, commit: D, lapsedBy: { commit: E, subject: "feat: by the chain", outsideChain: false }, wayBack: [E] },
      { run: 4, commit: E, lapsedBy: null, wayBack: [] },
    ];
    const entries = [
      entry({ kind: "round", round: 2 }, { head: C, usage: usage(0.5) }),
      entry({ kind: "inspection", round: 2 }, { head: D, usage: usage(0.25, false) }),
      entry({ kind: "gate", round: 2 }, { head: D }),
      // A line written before entries named their commit, an entry at a commit of no way back and a session outside the chain count toward no earlier inspection.
      entry({ kind: "round", round: 3 }, { usage: usage(9) }),
      entry({ kind: "round", round: 3 }, { head: B, usage: usage(9) }),
      entry(null, { head: C, usage: usage(9) }),
    ];
    expect(composeBack(records([], { earlier }), entries, 0).earlier).toEqual([
      { run: "Run 1 cleared `3f2a9c1`", lapsedBy: { says: "Lapsed by `c0ffee1`", subject: "fix: by hand", outside: "Made outside the chain" }, cost: "The stages from `c0ffee1` on cost $0.50 converted and $0.25 charged.", cameBack: [] },
      { run: "Run 3 cleared `d00d1e5`", lapsedBy: { says: "Lapsed by `e1e2e3e`", subject: "feat: by the chain", outside: null }, cost: "The stages from `e1e2e3e` on ran outside Owlery's daemon, and Owlery read no cost of them.", cameBack: [] },
      { run: "Run 4 cleared `e1e2e3e`", lapsedBy: null, cost: null, cameBack: [] },
    ]);
    // Stages of the way back that reported no cost, the broad gate among them.
    expect(composeBack(records([], { earlier: [earlier[1]!] }), [entry({ kind: "gate", round: 3 }, { head: E }), entry({ kind: "round", round: 3 }, { head: E, usage: null })], 0).earlier[0]?.cost).toBe("The stages from `e1e2e3e` on reported no cost.");
    // A daemon of an earlier build sends no earlier inspection.
    expect(composeBack(records([]), entries, 0).earlier).toEqual([]);
  });

  it("lists under an earlier inspection each failed check and comment that came back on its way back, in the order the daemon sends them, with its batch and its close: fixed with the commit, rejected with the crafter's answer apart, or open; and none where the daemon sends none, as a daemon of an earlier build (#72, H5, W9)", () => {
    const C = "c0ffee1".padEnd(40, "c");
    const earlier: NonNullable<BackRecords["earlier"]> = [
      {
        run: 1,
        commit: A,
        lapsedBy: { commit: C, subject: "chore: record the person's line comments, batch 1", outsideChain: false },
        wayBack: [C],
        cameBack: [
          { kind: "check", name: "records", batch: 1, close: "fixed", commit: B, answer: null },
          { kind: "comment", name: "lee", batch: 1, close: "rejected", commit: null, answer: "The name `x` stands." },
          { kind: "comment", name: null, batch: 2, close: "open", commit: null, answer: null },
          { kind: "check", name: "inspection", batch: 2, close: "fixed", commit: null, answer: null },
          // A deferred close comes as rejected, and may give no answer.
          { kind: "comment", name: "kim", batch: 2, close: "rejected", commit: null, answer: null },
        ],
      },
    ];
    expect(composeBack(records([], { earlier }), [], 0).earlier[0]?.cameBack).toEqual([
      { says: "The check `records` came back in batch 1 and was fixed in `86cb04d`.", answer: null },
      { says: "`lee`'s comment came back in batch 1 and was rejected.", answer: "The name `x` stands." },
      { says: "A deleted account's comment came back in batch 2 and is open.", answer: null },
      { says: "The check `inspection` came back in batch 2 and was fixed.", answer: null },
      { says: "`kim`'s comment came back in batch 2 and was rejected.", answer: null },
    ]);
    const { cameBack: _, ...sent } = earlier[0]!;
    expect(composeBack(records([], { earlier: [sent] }), [], 0).earlier[0]?.cameBack).toEqual([]);
  });

  it("words a cost in dollars with two decimals and under a cent, a count of tokens with a comma at each thousand, and a span in minutes and hours", () => {
    expect([costWords(0.28), costWords(1.1), costWords(0), costWords(0.004), costWords(12.5)]).toEqual(["$0.28", "$1.10", "$0.00", "under $0.01", "$12.50"]);
    expect([tokenWords(0), tokenWords(999), tokenWords(12_300), tokenWords(1_234_567)]).toEqual(["0", "999", "12,300", "1,234,567"]);
    expect([spanWords(59_999), spanWords(MINUTE), spanWords(4 * MINUTE + 59_000), spanWords(60 * MINUTE), spanWords(72 * MINUTE)]).toEqual(["under 1 min", "1 min", "4 min", "1 h", "1 h 12 min"]);
  });
});
