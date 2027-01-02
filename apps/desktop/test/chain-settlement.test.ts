// layer: logic
// The orchestrator's settlement of a round's open findings (#538): why it is
// asked and what it offers, the split of its open findings between Owlery
// and the orchestrator, its prompt with the work item's cost, the reading of
// its answer and the whole it makes, the decision the daemon records of it and the close
// blocks it writes into the round's record. Each case calls the module's
// functions with the values it is given, and starts no process. The order
// that asks the settlement stands in `chain.test.ts`, and the daemon's run
// of it in `chain-judgments.test.ts`.
import { describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { STATE_TEXT_CHARS, cutText } from "../src/daemon/daemon-text";
import { settlementDecided, settlementHeavy } from "../src/daemon/chain/own-lines";
import { SETTLES, followUpSettled, followUpsOf, putOffSteps, settledWhole, settlementGrounds, settlementOf, settlementOffers, settlementPrompt, settlementSplit, settlementStands, settlementWhy, settlementsOf, withSettlementCloses, workItemCost } from "../src/daemon/chain/settlement";
import { costsTaken } from "../src/daemon/chain/costs-told";
import { costed } from "../src/daemon/chain/put-off-costs";
import type { Settled } from "../src/daemon/chain/step";
import { readRoundRecord } from "../src/daemon/round-record";
import type { ChainStage } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { closedRecord, givenQuestions, givenSettlement, judges, linedRecord, round, roundRecord, settlementBlock } from "./chain-roles";
import { settledBefore } from "../src/daemon/chain/part-bounds";
import { ROUNDS_CEILING, gateBefore, stepOwed, type Standing } from "../src/daemon/chain/step";
import { A, B, DIRECTORY, HEADING, NAME } from "./chain-work-item";

/** The top of the work item's worktree, which a stage's prompt names by its absolute path. */
const WORKTREE = "/repos/owlery-wt-2";
const TARGET = `${B}, fixes ${A}..${B}`;

/** The message of the `ChainStop` the call throws, or `taken` where it throws none. */
function refused(read: () => unknown): string {
  try {
    read();
  } catch (error) {
    expect(error).toBeInstanceOf(ChainStop);
    return (error as Error).message;
  }
  return "taken";
}

describe("why the settlement is asked and what it offers", () => {
  it("is asked at the ceiling with every value, after it with `defer` alone, and below it on a `no` or after an earlier settlement with every value (#538 scenarios 1 to 4)", () => {
    expect(settlementWhy(6, 6, false)).toBe("ceiling");
    expect(settlementWhy(6, 6, true)).toBe("ceiling");
    expect(settlementWhy(7, 6, true)).toBe("past");
    expect(settlementWhy(3, 6, false)).toBe("unconverged");
    expect(settlementWhy(3, 6, true)).toBe("settled");
    expect(settlementOffers("past")).toEqual(["defer"]);
    for (const why of ["ceiling", "unconverged", "settled"] as const) expect(settlementOffers(why), why).toEqual(["fix", "reject", "defer"]);
    expect(SETTLES).toEqual(["fix", "reject", "defer"]);
  });
});

describe("the settlements of a later part, whose records open with the rounds 1 to 4 of the part before it (#2010)", () => {
  const EARLIER = 4;
  const CEILING = EARLIER + ROUNDS_CEILING;
  const RUN = { judged: true, first: false, settles: true, earlier: EARLIER };
  const settlement = (at: number) => ({ id: at, round: at, settled: [{ finding: 1, settles: "fix" as const, grounds: "The code says so." }] });
  /** What the daemon's chain does before the fix pass of round `at`, whose finding 1 is open, where settlements stand after the rounds `after`. */
  const before = (at: number, ...after: number[]) => gateBefore({ round: at, open: [1] }, [], CEILING, RUN, { planning: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: after.map(settlement), shoulds: [], weighings: [], atThird: [] });
  /** Why the settlement after round `at` is asked, as the chain's run reads it. */
  const why = (at: number, ...after: number[]) => settlementWhy(at, CEILING, settledBefore(after.map(settlement), at, EARLIER));

  it("settles none of the part's rounds 5 to 9, round 10 with every value and round 11 with `defer` alone, and names round 10 as the ceiling (S15, S16)", () => {
    expect([5, 6, 7, 8, 9, 10, 11].map((at) => before(at))).toEqual(["none", "none", "none", "none", "none", "settlement", "settlement"]);
    expect([settlementOffers(why(10)), settlementOffers(why(11))]).toEqual([["fix", "reject", "defer"], ["defer"]]);
    const shown = (round: number): string => settlementPrompt({ round, worktree: WORKTREE, directory: DIRECTORY, rounds: [round], open: [1], why: why(round), ceiling: CEILING, cost: null, decisions: true }).shown;
    expect(shown(10)).toContain("\nRound 10 is the ceiling of rounds, 10, so the rounds end in your settlement of its open findings:");
    expect(shown(11)).toContain("\nRound 11 comes after the ceiling of rounds, 10, and no round after it would read a fix or a rejection,");
  });

  it("reads no round of the part as settled by a settlement of the part before it, and each round after the part's own as settled (S17)", () => {
    expect([5, 9].map((at) => before(at, 3, 4))).toEqual(["none", "none"]);
    expect(why(5, 3, 4)).toBe("unconverged");
    expect([before(5, 4, 5), before(6, 4, 5), before(9, 4, 5)]).toEqual(["none", "settlement", "settlement"]);
    expect([why(5, 4, 5), why(6, 4, 5)]).toEqual(["unconverged", "settled"]);
    // The settlement of the earlier part's last round answers for that round, where the later part takes its fix pass.
    expect(before(4, 4)).toBe("none");
  });
});

describe("the settlement's prompt", () => {
  const given = { round: 6, worktree: WORKTREE, directory: DIRECTORY, rounds: [5, 6], open: [1, 3], why: "ceiling" as const, ceiling: 6, cost: "6 review rounds; rounds, fix passes and judgments $4.00; broad gate and inspection $0.00", decisions: true };

  it("gives the round, every round record, the round's open findings, the frame, the decisions, why it is asked, the work item's cost and the form of its answer, and asks no question (#538 scenarios 4 and 18)", () => {
    expect(settlementPrompt(given).shown.split("\n")).toEqual([
      `The settlement after review round 6 of the work item \`${NAME}\`, in its worktree \`${WORKTREE}\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The round records, the oldest first, each fix pass's answer in their close blocks: \`${DIRECTORY}/trail/rounds/round-5.md\`, \`${DIRECTORY}/trail/rounds/round-6.md\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-6.md\`, whose open findings you settle are 1 and 3`,
      `- The frame and the phase records, where they stand: \`${DIRECTORY}/frame/\`, \`${DIRECTORY}/trail/phases/\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "Round 6 is the ceiling of rounds, 6, so the rounds end in your settlement of its open findings: a fix or a rejection is read by one more round, which is settled with `defer` alone.",
      "",
      "What this work item's stages have cost so far, by Owlery's ledger: 6 review rounds; rounds, fix passes and judgments $4.00; broad gate and inspection $0.00.",
      "",
      "Settle each open finding from the code and the policy, by the rule of your definition, as `fix`, `reject` or `defer`. Your answer holds one `aicd` block for each open finding, written so:",
      "",
      "```aicd",
      "settles: <the finding's number> <fix, reject or defer>",
      "grounds: <on one line: under fix, what the code or a policy says and how the finding is fixed; under reject, why the finding does not hold; under defer, why neither the code nor a policy settles it; where the finding costs `exposes`, name in the grounds neither what it exposes nor how one reaches it, since the pull request that shows them may be public>",
      "costs: <under defer alone, what the finding costs a person who meets it as it stands, in one word as contract rule 25 says them: loses, stops, misstates, exposes, convenience or unsettled>",
      "```",
      "",
      "Owlery records your settlement as one decision made without asking, closes each rejected finding `rejected` and each deferred one `deferred decision <id>` in the round's record, shows the deferred ones to the person at the top of the pull request as a heavy decision, and gives the fix pass the findings left to fix with your grounds. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(settlementPrompt(given).diff).toBe("");
    expect(givenQuestions(settlementPrompt(given).shown)).toBe(0);
  });

  it("offers `defer` alone after the ceiling, says that no cost is held where the ledger holds none, names one open finding as one, and leaves out a record of decisions that does not stand", () => {
    const past = settlementPrompt({ ...given, round: 7, rounds: [6, 7], open: [2], why: "past", cost: null, decisions: false }).shown;
    expect(past).toContain("\nRound 7 comes after the ceiling of rounds, 6, and no round after it would read a fix or a rejection, so each open finding is deferred to the person, and the chain then goes on to each check owed on this machine and the inspection.\n");
    expect(past).toContain("\nsettles: <the finding's number> <defer>\n");
    expect(past).toContain("by the rule of your definition, as `defer`. Your answer");
    expect(past).toContain("\nOwlery's ledger holds no cost of this work item's stages.\n");
    expect(past).toContain("/round-7.md`, whose open finding you settle is 2\n");
    expect(past).not.toContain("decisions.md");
    expect(givenSettlement(past)).toEqual({ round: 7, open: [2], offered: ["defer"] });
    expect(settlementPrompt({ ...given, round: 3, why: "unconverged" }).shown).toContain("\nYou judged after round 3 that the review rounds are not converging, so the rounds end in your settlement of its open findings, before any fix pass.\n");
    expect(settlementPrompt({ ...given, round: 4, why: "settled" }).shown).toContain("\nA settlement stands after an earlier round, so each later round that leaves a finding open is settled, before any fix pass, and the judgment of convergence is not asked again.\n");
  });

  /** A ledger entry of a chain's stage of a work item of `/repos/owlery`, costing `costUsd`. */
  const entry = (workItemId: number, kind: ChainStage["kind"], round: number, costUsd: number | null, more: Partial<LedgerEntry> = {}): LedgerEntry => ({ workItemId, repo: "/repos/owlery", branch: `owlery/item-${String(workItemId)}`, stage: null, chain: { kind, round }, startedAt: 1, endedAt: 2, state: "finished", stopped: null, usage: { costUsd, converted: false, models: [] }, account: null, ...more });

  it("counts the cost of the work item's own stages alone: none of another work item, of another repository or of no chain's stage, and null where none is held (#538 scenario 18)", () => {
    const entries = [entry(7, "round", 1, 1), entry(7, "fix-pass", 1, 0.5), entry(7, "round", 2, 0.25), entry(7, "inspection", 2, 0.75), entry(8, "round", 3, 9), entry(7, "round", 4, 9, { repo: "/repos/other" }), entry(7, "round", 5, 9, { chain: null })];
    expect(workItemCost(entries, "/repos/owlery", 7)).toBe("2 review rounds; rounds, fix passes and judgments $1.75; broad gate and inspection $0.75");
    expect(workItemCost(entries, "/repos/owlery", 9)).toBeNull();
    expect(workItemCost([entry(7, "round", 1, 1, { chain: null })], "/repos/owlery", 7)).toBeNull();
    expect(workItemCost([], "/repos/owlery", 7)).toBeNull();
  });
});

describe("the orchestrator's settlement", () => {
  const ALL = ["fix", "reject", "defer"] as const;

  it("settles each open finding as its block says, the lowest finding first, whatever stands around the blocks (H1)", () => {
    const answer = `I read the records.\n\n${settlementBlock(3, "defer", "No policy settles it.")}\n${settlementBlock(1, "fix", "The code says so.")}\n${settlementBlock(2, "reject", "It does not hold.")}\nThat is all.\n`;
    expect(settlementOf(answer, [1, 2, 3], ALL)).toEqual([
      { finding: 1, settles: "fix", grounds: "The code says so." },
      { finding: 2, settles: "reject", grounds: "It does not hold." },
      { finding: 3, settles: "defer", grounds: "No policy settles it." },
    ]);
    expect(settlementOf(settlementBlock(2, "defer"), [2], ["defer"])).toEqual([{ finding: 2, settles: "defer", grounds: "Finding 2's settlement stands on `frame/design.md`." }]);
  });

  it("is refused where a value is none of the three or is not offered, a finding is settled twice or is not open, or an open finding is settled by none (#538 scenarios 4 and 10)", () => {
    expect(refused(() => settlementOf(settlementBlock(1, "keep"), [1], ALL))).toBe("its answer settles finding 1 as `keep`, and a finding is settled as `fix`, `reject` or `defer`");
    expect(refused(() => settlementOf(settlementBlock(1, "fix"), [1], ["defer"]))).toBe("its answer settles finding 1 as `fix`, and this settlement offers `defer` alone");
    expect(refused(() => settlementOf(settlementBlock(1, "reject"), [1], ["defer"]))).toBe("its answer settles finding 1 as `reject`, and this settlement offers `defer` alone");
    expect(refused(() => settlementOf(`${settlementBlock(1, "fix")}\n${settlementBlock(1, "reject")}`, [1], ALL))).toBe("its answer settles finding 1 twice");
    expect(refused(() => settlementOf(`${settlementBlock(1, "fix")}\n${settlementBlock(4, "fix")}`, [1], ALL))).toBe("its answer settles finding 4, and the round leaves open finding 1 alone");
    expect(refused(() => settlementOf(settlementBlock(4, "fix"), [1, 2], ALL))).toBe("its answer settles finding 4, and the round leaves open findings 1 and 2 alone");
    expect(refused(() => settlementOf(settlementBlock(1, "fix"), [1, 2, 3], ALL))).toBe("its answer settles no findings 2 and 3: no `aicd` block of it opens with `settles: 2 `");
    expect(refused(() => settlementOf(settlementBlock(1, "fix"), [1, 2], ALL))).toBe("its answer settles no finding 2: no `aicd` block of it opens with `settles: 2 `");
    expect(refused(() => settlementOf("I settle them all as fix.", [1], ALL))).toBe("its answer settles no finding 1: no `aicd` block of it opens with `settles: 1 `");
    expect(refused(() => settlementOf("```aicd\nsettles: 1 fix\n```\n", [1], ALL))).toMatch(/^the reader refuses line 1 of its settlement: /u);
  });

  it("is answered by the test's orchestrator with `fix` for each open finding, and `defer` where nothing else is offered", () => {
    const at = settlementPrompt({ round: 6, worktree: WORKTREE, directory: DIRECTORY, rounds: [6], open: [1, 2], why: "ceiling", ceiling: 6, cost: null, decisions: false }).shown;
    expect(settlementOf(judges(at), [1, 2], ALL).map(({ settles }) => settles)).toEqual(["fix", "fix"]);
    const past = settlementPrompt({ round: 7, worktree: WORKTREE, directory: DIRECTORY, rounds: [7], open: [1], why: "past", ceiling: 6, cost: null, decisions: false }).shown;
    expect(settlementOf(judges(past), [1], ["defer"]).map(({ settles }) => settles)).toEqual(["defer"]);
  });
});

describe("what the daemon records of a settlement", () => {
  const settled: Settled[] = [
    { finding: 1, settles: "fix", grounds: "The code says so; the frame agrees." },
    { finding: 2, settles: "reject", grounds: "It does not hold." },
    { finding: 3, settles: "defer", grounds: "No policy settles it." },
  ];

  it("writes one decision whose sentence, grounds and heavy line name each finding, and reads it back with each finding's grounds whole (#538 scenarios 5 to 7)", () => {
    expect(settlementDecided(6, settled)).toBe("Round 6's open findings are settled: round-6#1 fix, round-6#2 reject and round-6#3 defer.");
    expect(settlementGrounds(6, settled)).toBe("round-6#1: The code says so; the frame agrees.; round-6#2: It does not hold.; round-6#3: No policy settles it.");
    expect(settlementHeavy(6, settled)).toBe("Finding round-6#3 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.");
    expect(settlementHeavy(7, [{ finding: 1, settles: "defer" }, { finding: 2, settles: "defer" }])).toBe("Findings round-7#1 and round-7#2 stand open in the merged code unless the person acts on them: neither the code nor a policy settles them.");
    expect(settlementHeavy(6, [{ finding: 1, settles: "fix" }, { finding: 2, settles: "reject" }])).toBeNull();
    const block = { id: 9, kind: "route" as const, decided: settlementDecided(6, settled), grounds: settlementGrounds(6, settled) };
    expect(settlementsOf([block])).toEqual([{ id: 9, round: 6, settled }]);
    expect(settlementsOf([{ ...block, decided: settlementDecided(6, [settled[0]!]), grounds: settlementGrounds(6, [settled[0]!]) }])).toEqual([{ id: 9, round: 6, settled: [settled[0]] }]);
  });

  it("keeps each finding's name and a share of its grounds in a line the record's cut of a text would take whole, so no finding reads back with no grounds (#538 round 1, finding 2)", () => {
    const long: Settled[] = [1, 2, 3, 4, 5, 6].map((finding) => ({ finding, settles: "fix", grounds: `${"The code at apps/desktop/src/daemon/x.ts says the guard holds; ".repeat(6)}finding ${String(finding)} ends here` }));
    const line = settlementGrounds(3, long);
    expect(line.length).toBeLessThanOrEqual(STATE_TEXT_CHARS);
    const decided = "Round 3's open findings are settled: round-3#1 fix, round-3#2 fix, round-3#3 fix, round-3#4 fix, round-3#5 fix and round-3#6 fix.";
    const read = settlementsOf([{ id: 1, kind: "route", decided, grounds: cutText(line) }]);
    expect(read[0]?.settled.map(({ finding }) => finding)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const { grounds } of read[0]?.settled ?? []) expect(grounds.startsWith("The code at apps/desktop/src/daemon/x.ts says")).toBe(true);
    // A line that fits is kept whole.
    expect(settlementGrounds(3, [long[0]!])).toBe(`round-3#1: ${long[0]!.grounds}`);
  });

  it("opens the grounds with the round's record judged, reads each finding's grounds back without the opening, and leaves it its room where the grounds are cut (#1807 round 1, finding 2)", () => {
    const line = settlementGrounds(6, settled, "0123456789ab");
    expect(line).toBe(`On round 6's record at blob 0123456789ab: ${settlementGrounds(6, settled)}`);
    const block = { id: 9, kind: "route" as const, decided: settlementDecided(6, settled), grounds: line };
    expect(settlementsOf([block])).toEqual([{ id: 9, round: 6, settled }]);
    const long: Settled[] = [1, 2, 3].map((finding) => ({ finding, settles: "fix", grounds: "The code says the guard holds; ".repeat(60) }));
    const cut = settlementGrounds(6, long, "0123456789ab");
    expect(cut.length).toBeLessThanOrEqual(STATE_TEXT_CHARS);
    const [read] = settlementsOf([{ ...block, decided: settlementDecided(6, long), grounds: cut }]);
    expect(read?.settled.map(({ grounds }) => grounds.endsWith("…"))).toEqual([true, true, true]);
    // The opening of another round's record is none of this line's.
    expect(settlementsOf([{ ...block, grounds: line.replace("On round 6's", "On round 5's") }])[0]?.settled[0]?.grounds).toBe("");
  });

  it("reads no settlement from a decision of another kind or sentence, nor one whose findings name another round", () => {
    const block = { id: 9, kind: "route" as const, decided: settlementDecided(6, settled), grounds: settlementGrounds(6, settled) };
    expect(settlementsOf([{ ...block, kind: "fold" }])).toEqual([]);
    expect(settlementsOf([{ ...block, decided: "The review rounds are not converging after round 6, so the orchestrator settles its open findings." }])).toEqual([]);
    expect(settlementsOf([{ ...block, decided: "Round 6's open findings are settled: round-5#1 fix." }])).toEqual([]);
    expect(settlementsOf([{ ...block, decided: "Round 6's open findings are settled: round-6#1 keep." }])).toEqual([]);
    expect(settlementsOf([{ ...block, decided: "Round 6's open findings are settled: round-6#1 fix, round-6#2 reject." }])).toEqual([]);
    // Grounds that name no finding leave each finding's grounds empty, and the settlement stands.
    expect(settlementsOf([{ ...block, grounds: "Cut." }])[0]?.settled.map(({ grounds }) => grounds)).toEqual(["", "", ""]);
  });

  it("closes each finding it rejects or defers at the end of its section with the grounds as the answer, and none it leaves to fix, so the record reads it as standing (#538 scenarios 5 to 7)", () => {
    const text = roundRecord(HEADING(6), TARGET, [1, 2, 3]);
    const written = withSettlementCloses(text, settled)(9);
    const read = readRoundRecord(written);
    expect(read.refusals).toEqual([]);
    expect(read.findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null, close?.answer ?? null])).toEqual([
      [1, null, null, null],
      [2, "rejected", null, "It does not hold."],
      [3, "deferred", "decision 9", "No policy settles it."],
    ]);
    expect(settlementStands({ id: 9, round: 6, settled }, read.findings)).toBe(true);
    expect(settlementStands({ id: 8, round: 6, settled }, read.findings)).toBe(false);
    // Each line the record held stands as it stood.
    expect(written.split("\n").filter((line) => !text.split("\n").includes(line))).toEqual(["verdict: rejected", "answer: It does not hold.", "verdict: deferred decision 9", "answer: No policy settles it."]);
    // A settlement that leaves every finding to fix writes nothing.
    expect(withSettlementCloses(text, [settled[0]!])(9)).toBe(text);
  });

  it("refuses, before any decision is written, a record that holds no section of a finding it closes or holds a close block under it already", () => {
    expect(refused(() => withSettlementCloses(roundRecord(HEADING(6), TARGET, [1, 2]), settled))).toBe("the round's record holds no section of finding 3");
    // A number two sections hold names neither, so no close block is written under the wrong one.
    expect(refused(() => withSettlementCloses(roundRecord(HEADING(6), TARGET, [1, 2, 3, 3]), settled))).toBe("the round's record holds no section of finding 3");
    expect(refused(() => withSettlementCloses(closedRecord(6, TARGET, { 1: null, 2: `fixed ${B}`, 3: null }), settled))).toBe("finding 2 of the round's record is closed already");
    // A finding left to fix is not read, so a close block under it refuses nothing.
    expect(refused(() => withSettlementCloses(closedRecord(6, TARGET, { 1: `fixed ${B}`, 2: null, 3: null }), settled))).toBe("taken");
  });

  it("reads the record with its close blocks back before it gives the writer, so a record that cannot take them is refused at the call that makes the writer, before any decision is written (#538 scenario 10)", () => {
    const text = roundRecord(HEADING(6), TARGET, [1, 2, 3]);
    // The reader's own refusal, here of a ground on two lines, which no answer's `grounds:` line can hold, comes with the call and not with the writer's.
    expect(() => withSettlementCloses(text, [{ finding: 2, settles: "reject", grounds: "It does not hold.\nAnd not at all." }])).toThrow("`And not at all.` is no field of a close block");
    expect(refused(() => withSettlementCloses(text, settled))).toBe("taken");
  });

  it("stands only where each finding it rejects and defers is closed so at the head, and a finding left to fix asks nothing of the record", () => {
    const settlement = { id: 9, round: 6, settled };
    expect(settlementStands(settlement, round(6, closedRecord(6, TARGET, { 1: null, 2: "rejected", 3: "deferred decision 9" })).findings)).toBe(true);
    expect(settlementStands(settlement, round(6, closedRecord(6, TARGET, { 1: null, 2: "rejected", 3: null })).findings)).toBe(false);
    expect(settlementStands(settlement, round(6, closedRecord(6, TARGET, { 1: null, 2: `fixed ${B}`, 3: "deferred decision 9" })).findings)).toBe(false);
    expect(settlementStands(settlement, round(6, closedRecord(6, TARGET, { 1: null, 2: "rejected", 3: "rejected" })).findings)).toBe(false);
    expect(settlementStands(settlement, [])).toBe(false);
    expect(settlementStands({ id: 9, round: 6, settled: [settled[0]!] }, [])).toBe(true);
  });
});

describe("the settlement of a round a hand resolution owes (#538 scenario 19, with #536's H3)", () => {
  const HEAD = "c".repeat(40);
  const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [{ merge: B, paths: ["src/a.ts"], why: null }], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };
  /** The round the order owes after round `at`, whose findings a settlement closed, with a merge of the base after it whose resolution changed `src/a.ts`. */
  const owed = (at: number): number => {
    const step = stepOwed({ ...NOTHING, rounds: [round(at, closedRecord(at, TARGET, { 1: "deferred decision 4" }))] });
    if (step.is !== "round") throw new Error(`the order owes ${JSON.stringify(step)}`);
    return step.round;
  };

  it("offers every value in the round at the ceiling and `defer` alone in the round past it, where the round is the one the resolution owes after the ceiling's own settlement, so a finding on a hand resolution made past the ceiling reaches the person", () => {
    expect(owed(ROUNDS_CEILING - 1)).toBe(ROUNDS_CEILING);
    expect(owed(ROUNDS_CEILING)).toBe(ROUNDS_CEILING + 1);
    expect(settlementOffers(settlementWhy(owed(ROUNDS_CEILING - 1), ROUNDS_CEILING, true))).toEqual(["fix", "reject", "defer"]);
    const past = settlementWhy(owed(ROUNDS_CEILING), ROUNDS_CEILING, true);
    expect(past).toBe("past");
    expect(settlementOffers(past)).toEqual(["defer"]);
    // The prompt of that settlement says so, and an answer that fixes or rejects is refused.
    const prompt = settlementPrompt({ round: owed(ROUNDS_CEILING), worktree: WORKTREE, directory: DIRECTORY, rounds: [6, 7], open: [1], why: past, ceiling: ROUNDS_CEILING, cost: null, decisions: true }).shown;
    expect(prompt).toContain("Round 7 comes after the ceiling of rounds, 6, and no round after it would read a fix or a rejection");
    for (const value of ["fix", "reject"]) expect(refused(() => settlementOf(settlementBlock(1, value, "Read."), [1], settlementOffers(past)))).toContain("this settlement offers `defer` alone");
    expect(refused(() => settlementOf(settlementBlock(1, "defer", "No policy settles it."), [1], settlementOffers(past)))).toBe("taken");
  });
});

describe("the split of `must` from `should` in every settlement (#801 H3, H4)", () => {
  /** A round record of round `at` whose findings are numbered as given, each `must` but those `should` names, which read `should`, and those `other` names, which read the word `could`. */
  const graded = (at: number, findings: number[], should: number[], other: number[] = []): string => {
    let text = linedRecord(HEADING(at), TARGET, findings, { should });
    for (const finding of other) text = text.replace(`severity: must\nlocation: \`feature.txt:${String(finding)}\``, `severity: could\nlocation: \`feature.txt:${String(finding)}\``);
    return text;
  };

  it("settles each open `should` `follow-up` and leaves a `must` and a finding of another severity word to the orchestrator, whatever ended the rounds (scenarios 10 and 11)", () => {
    const findings = round(3, graded(3, [1, 2, 3, 4], [2, 4], [3])).findings;
    expect(followUpsOf(findings, [1, 2, 3, 4])).toEqual([2, 4]);
    // A `should` the record closes already is not open.
    expect(followUpsOf(findings, [1, 3, 4])).toEqual([4]);
    expect(followUpsOf(findings, [1, 3])).toEqual([]);
    // The lowest first, in whatever order the findings are given.
    expect(followUpsOf([...findings].reverse(), [1, 2, 3, 4])).toEqual([2, 4]);
    expect(followUpSettled([2, 4]).map(({ finding, settles }) => [finding, settles])).toEqual([
      [2, "follow-up"],
      [4, "follow-up"],
    ]);
    // Every reason a settlement is asked offers the orchestrator the values it offered before, and `follow-up` never.
    for (const why of ["unconverged", "settled", "ceiling", "past"] as const) expect(settlementOffers(why), why).not.toContain("follow-up");
    expect(SETTLES).not.toContain("follow-up");
  });

  it("splits a round's open findings: each open `should` to Owlery with its settlement, each other open finding to the orchestrator in the order it is open, and Owlery alone where no other finding is open, which starts no session (scenario 9)", () => {
    const findings = round(3, graded(3, [1, 2, 3, 4], [2, 4], [3])).findings;
    expect(settlementSplit(findings, [3, 1, 2, 4])).toEqual({ followUp: [2, 4], owlery: followUpSettled([2, 4]), asked: [3, 1], alone: false });
    expect(settlementSplit(findings, [2, 4])).toEqual({ followUp: [2, 4], owlery: followUpSettled([2, 4]), asked: [], alone: true });
    expect(settlementSplit(findings, [1])).toEqual({ followUp: [], owlery: [], asked: [1], alone: false });
  });

  it("gives the whole settlement in the order of the findings' numbers, the orchestrator's part and Owlery's interleaved, and keeps each settlement as it was given", () => {
    const orchestrator: Settled[] = [
      { finding: 3, settles: "reject", grounds: "Not so." },
      { finding: 1, settles: "fix", grounds: "Fix it." },
    ];
    const owlery = followUpSettled([2, 4]);
    expect(settledWhole(orchestrator, owlery)).toEqual([orchestrator[1], owlery[0], orchestrator[0], owlery[1]]);
    expect(settledWhole([], owlery)).toEqual(owlery);
  });

  it("names in the orchestrator's prompt the findings it settles alone, each `should` Owlery settled, and each chain at its third finding where Owlery decided that the rounds are not converging (scenario 8, H5)", () => {
    const chains = [{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }];
    const shown = settlementPrompt({ round: 3, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2, 3], open: [1], followUp: [2], chains, why: "unconverged", ceiling: 6, cost: null, decisions: true }).shown;
    expect(shown).toContain(`- The round's record: \`${DIRECTORY}/trail/rounds/round-3.md\`, whose open finding you settle is 1\n- Its open \`should\` finding, which Owlery settled \`follow-up\` itself, so you settle none of it: 2\n`);
    expect(shown).toContain("\nOwlery counted the chains of findings after round 3, and an open finding stands at a chain's third finding: round-1#1, round-2#1, round-3#1. So the review rounds are not converging, and the rounds end in your settlement of its open findings, before any fix pass.\n");
    expect(shown).toContain(" The same decision holds Owlery's `follow-up` of each `should`, which it closes `deferred decision <id>` too, and leaves the person one step that files an issue for each, but for those that cost a `convenience`, which a step of their own keeps in the work item's list. Write no file");
    // One more block says what each costs, after the block of the findings it settles (#2015 H5).
    expect(shown).toContain("\n```\n\nSay too from the code what the `should` finding Owlery settled costs, in one more block for it, written so:\n\n```aicd\nsettles: <the finding's number> follow-up\ngrounds: <on one line: what happens to that person, and where the code shows it>\ncosts: <what the finding costs a person who meets it as it stands, in one word as contract rule 25 says them: loses, stops, misstates, exposes, convenience or unsettled>\n```\n\nOwlery records");
    expect(givenSettlement(shown)).toEqual({ round: 3, open: [1], offered: ["fix", "reject", "defer"] });
    // The orchestrator's own `no` is said as before, and a prompt with no `should` names none.
    const judged = settlementPrompt({ round: 3, worktree: WORKTREE, directory: DIRECTORY, rounds: [1, 2, 3], open: [1, 2], why: "unconverged", ceiling: 6, cost: null, decisions: true }).shown;
    expect(judged).toContain("\nYou judged after round 3 that the review rounds are not converging,");
    expect(judged).not.toContain("follow-up");
    // At the ceiling the `should` findings are Owlery's too, and the reason is the ceiling's, whatever chains are given.
    const ceiling = settlementPrompt({ round: 6, worktree: WORKTREE, directory: DIRECTORY, rounds: [6], open: [1], followUp: [2, 3], chains, why: "ceiling", ceiling: 6, cost: null, decisions: false }).shown;
    expect(ceiling).toContain("\n- Its open `should` findings, which Owlery settled `follow-up` itself, so you settle none of them: 2 and 3\n");
    expect(ceiling).toContain("\nRound 6 is the ceiling of rounds, 6,");
    expect(ceiling).not.toContain("Owlery counted the chains");
  });

  it("refuses an answer that settles a finding `follow-up`, or settles a `should` the prompt did not name, naming the block (scenario 12)", () => {
    const ALL = ["fix", "reject", "defer"] as const;
    expect(refused(() => settlementOf(settlementBlock(1, "follow-up"), [1], ALL, [2]))).toBe("its answer settles finding 1 as `follow-up`, and Owlery alone settles a finding `follow-up`: each open `should`");
    expect(refused(() => settlementOf(`${settlementBlock(1, "fix")}\n${settlementBlock(2, "fix")}`, [1], ALL, [2]))).toBe("its answer settles finding 2, a `should` that Owlery settled `follow-up` itself");
    expect(refused(() => settlementOf(settlementBlock(1, "fix"), [1], ALL, [2]))).toBe("taken");
  });

  it("takes from the same answer what each `should` Owlery settled costs and why, leaves one with no block, no word or another word than the list's as it was, and never touches its grounds (#2015 H5, S14, S17)", () => {
    const ALL = ["fix", "reject", "defer"] as const;
    const answer = [settlementBlock(4, "follow-up", "The label is hard to find.", "convenience"), settlementBlock(1, "fix"), settlementBlock(2, "follow-up", "A crash drops the draft.", "loses"), settlementBlock(5, "follow-up", "It is minor.", "minor"), settlementBlock(6, "follow-up", "No cost said.")].join("\n");
    expect(settlementOf(answer, [1], ALL, [2, 3, 4, 5, 6]).map(({ finding }) => finding)).toEqual([1]);
    const [two, three, four, five, six] = followUpSettled([2, 3, 4, 5, 6]);
    expect(costed(answer, [two!, three!, four!, five!, six!])).toEqual([{ ...two, costs: "loses", costsWhy: "A crash drops the draft." }, three, { ...four, costs: "convenience", costsWhy: "The label is hard to find." }, five, six]);
    expect(costed(settlementBlock(2, "defer", "It is another value.", "loses"), [two!])).toEqual([two]);
    // A cost Owlery cannot read is one nobody said, and the settlement beside it stands.
    const block = settlementBlock(2, "follow-up", "One.", "loses");
    for (const unread of [`${block}\n${settlementBlock(2, "follow-up", "Two.", "convenience")}`, block.replace("grounds: One.\n", ""), block.replace("costs: loses", "costs: loses\nand more")]) {
      expect(costed(unread, [two!]), unread).toEqual([two]);
      expect(settlementOf(`${unread}\n${settlementBlock(1, "fix")}`, [1], ALL, [2]).map(({ finding }) => finding), unread).toEqual([1]);
    }
    for (const other of [settlementBlock(1, "fix"), settlementBlock(2, "defer")]) expect(refused(() => settlementOf(other.replace(/grounds: .*\n/u, ""), [1], ALL, [2])), other).toMatch(/^the reader refuses line \d+ of its settlement: /u);
  });

  it("takes what a finding it defers costs, which the decision's grounds keep as they keep a `follow-up`'s, and refuses nothing where none is said (#2088)", () => {
    const ALL = ["fix", "reject", "defer"] as const;
    const answer = [settlementBlock(1, "defer", "No policy settles it.", "exposes"), settlementBlock(2, "defer", "Nor this."), settlementBlock(3, "reject", "Not so.", "exposes")].join("\n");
    const settled = settlementOf(answer, [1, 2, 3], ALL);
    expect(settled.map(({ costs }) => costs)).toEqual(["exposes", undefined, undefined]);
    const grounds = settlementGrounds(3, settled);
    expect(grounds).toBe("round-3#1: No policy settles it.; round-3#2: Nor this.; round-3#3: Not so. What each finding put off costs a person: round-3#1 `exposes`.");
    expect(settlementsOf([{ id: 4, kind: "route", decided: settlementDecided(3, settled), grounds }])).toEqual([{ id: 4, round: 3, settled }]);
  });

  it("says in the decision's grounds what each finding put off costs, reads it back, and keeps it whole where the grounds are cut, with the sentence of the decision and each close as they are with no cost (#2015 S14, S18)", () => {
    const [two, three, four] = followUpSettled([2, 3, 4]);
    const settled: Settled[] = [{ finding: 1, settles: "fix", grounds: "The code says so." }, { ...two!, costs: "loses" }, { ...three!, costs: "convenience" }, four!];
    const plain = settlementGrounds(3, settled.map(({ finding, settles, grounds }) => ({ finding, settles, grounds })), "0123456789ab");
    const line = settlementGrounds(3, settled, "0123456789ab");
    expect(line).toBe(`${plain} What each finding put off costs a person: round-3#2 \`loses\`, round-3#3 \`convenience\`.`);
    expect(costsTaken(line).line).toBe(plain);
    const block = { id: 4, kind: "route" as const, decided: settlementDecided(3, settled), grounds: line };
    expect(settlementsOf([block])).toEqual([{ id: 4, round: 3, settled }]);
    const text = graded(3, [1, 2, 3, 4], [2, 3, 4]);
    expect(withSettlementCloses(text, settled)(4)).toBe(withSettlementCloses(text, settlementsOf([{ ...block, grounds: plain }])[0]!.settled)(4));
    const long = settlementGrounds(3, settled.map((each) => ({ ...each, grounds: "The code says the guard holds; ".repeat(60) })), "0123456789ab");
    expect(long.length).toBeLessThanOrEqual(STATE_TEXT_CHARS);
    expect(settlementsOf([{ ...block, grounds: cutText(long) }])[0]?.settled.map(({ costs }) => costs)).toEqual([undefined, "loses", "convenience", undefined]);
    // An end that is not whole in that shape is a finding's own grounds.
    for (const other of [line.replace("`loses`", "`minor`"), line.replace("round-3#3 `", "three `"), line.slice(0, -1), `${line.slice(0, -1)}!`]) expect(settlementsOf([{ ...block, grounds: other }])[0]?.settled.map(({ costs }) => costs), other).toEqual([undefined, undefined, undefined, undefined]);
    // A cost said of a finding left to fix, by a hand that rewrote the value, is none.
    expect(settlementsOf([{ ...block, decided: block.decided.replace("round-3#2 follow-up", "round-3#2 fix") }])[0]?.settled[1]).toEqual({ finding: 2, settles: "fix", grounds: two!.grounds });
  });

  it("records the `follow-up` beside the orchestrator's values in one decision, reads it back, closes the finding to the decision, and names it on no heavy line (scenario 8, H3)", () => {
    const settled: Settled[] = [{ finding: 1, settles: "fix", grounds: "The code says so." }, ...followUpSettled([2])];
    expect(settlementDecided(3, settled)).toBe("Round 3's open findings are settled: round-3#1 fix and round-3#2 follow-up.");
    expect(settlementGrounds(3, settled)).toBe("round-3#1: The code says so.; round-3#2: a `should`, which is put off once the rounds stop fixing every finding; Owlery leaves it to the person, sorted by what it costs.");
    expect(settlementHeavy(3, settled)).toBeNull();
    expect(settlementHeavy(3, [...settled, { finding: 3, settles: "defer", grounds: "No policy settles it." }])).toBe("Finding round-3#3 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.");
    const block = { id: 4, kind: "route" as const, decided: settlementDecided(3, settled), grounds: settlementGrounds(3, settled) };
    expect(settlementsOf([block])).toEqual([{ id: 4, round: 3, settled }]);
    const text = graded(3, [1, 2], [2]);
    const read = readRoundRecord(withSettlementCloses(text, settled)(4));
    expect(read.refusals).toEqual([]);
    expect(read.findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null])).toEqual([
      [1, null, null],
      [2, "deferred", "decision 4"],
    ]);
    expect(settlementStands({ id: 4, round: 3, settled }, read.findings)).toBe(true);
    expect(settlementStands({ id: 4, round: 3, settled }, round(3, text).findings)).toBe(false);
  });

  it("leaves one step that files an issue for each finding put off but those that cost a convenience, one with no cost said among them, and one that keeps those in the list, each naming its findings, how it is taken and what each costs, and neither where it would name none (#801 H4, #2015 H3, S14, S15)", () => {
    const findings = round(3, graded(3, [1, 2, 3, 4], [2, 3, 4])).findings;
    const record = `${DIRECTORY}/trail/rounds/round-3.md`;
    const [two, three, four] = followUpSettled([2, 3, 4]);
    const steps = (...settled: Omit<Settled, "grounds">[]) => putOffSteps(3, [{ finding: 1, settles: "fix" }, ...settled], findings, record, "feature");
    const why = 'An open `should` is put off where its fix is not small, or once the rounds stop fixing every finding, and goes to an issue unless the orchestrator said that it costs a `convenience`. Filing an issue leaves the machine, which is the person\'s (docs/architecture.md, "Code runs the order, the orchestrator judges").';
    expect(steps(two!, three!)).toEqual({
      files: {
        does: "File one follow-up issue for each open `should` of round 3 that goes to one: round-3#2 and round-3#3.",
        how: `For each finding, file an issue in the repository from its section of \`${record}\` on the branch \`feature\`, which the issue names, and which stands on the base once the pull request merged, with the finding's heading as its title: round-3#2, "### 2. The greeting of line 2 misses its full stop"; round-3#3, "### 3. The greeting of line 3 misses its full stop". Then mark this step taken.`,
        grounds: `${why} The orchestrator on what each finding costs a person: round-3#2 with no word; round-3#3 with no word`,
      },
      keeps: null,
    });
    expect(steps({ ...two!, costs: "loses", costsWhy: "A crash drops the draft." }, { ...three!, costs: "convenience", costsWhy: "The label is hard to find." }, { ...four!, costs: "unsettled" })).toEqual({
      files: {
        does: "File one follow-up issue for each open `should` of round 3 that goes to one: round-3#2 and round-3#4.",
        how: expect.stringMatching(/^For each finding, .* title: round-3#2, "### 2\..*"; round-3#4, "### 4\..*"\. Then mark this step taken\.$/u) as string,
        grounds: `${why} The orchestrator on what each finding costs a person: round-3#2 \`loses\`: A crash drops the draft.; round-3#4 \`unsettled\``,
      },
      keeps: {
        does: "Kept in the list, each open `should` of round 3 that costs a convenience: round-3#3.",
        how: `Read the finding in its section of \`${record}\` on the branch \`feature\`: round-3#3, "### 3. The greeting of line 3 misses its full stop". A settle after the merge can remove the record from the base, and git's history then keeps it. File an issue for any you want done, and mark this step taken once you have read it.`,
        grounds: "Owlery sorted the finding to the list on the word of the orchestrator on what it costs a person: round-3#3 `convenience`: The label is hard to find.",
      },
    });
    const both = steps({ ...two!, costs: "convenience" }, { ...three!, costs: "convenience" });
    expect([both.files, both.keeps?.does]).toEqual([null, "Kept in the list, each open `should` of round 3 that costs a convenience: round-3#2 and round-3#3."]);
    expect(steps(two!).files?.how).toMatch(/^For the finding, /u);
    expect(steps({ finding: 2, settles: "defer" })).toEqual({ files: null, keeps: null });
    // An issue of a public repository is read by everyone, so a finding that `exposes` something is named first as one to file no issue for there (#2088).
    const plain = steps({ ...two!, costs: "loses" }, { ...three!, costs: "loses" }, { ...four!, costs: "loses" }).files?.how ?? "";
    const otherwise = plain.replace(/^For/u, "In every other case, for");
    expect(steps({ ...two!, costs: "exposes" }, { ...three!, costs: "loses" }, { ...four!, costs: "loses" }).files?.how).toBe(`Where the repository is public, file no issue for round-3#2 while nobody has fixed what it exposes, since everyone can read an issue there: report it where only the people who fix it can read the report. ${otherwise}`);
    expect(steps({ ...two!, costs: "exposes" }, { ...three!, costs: "loses" }, { ...four!, costs: "exposes" }).files?.how).toBe(`Where the repository is public, file no issue for round-3#2 and round-3#4 while nobody has fixed what they expose, since everyone can read an issue there: report them where only the people who fix them can read the report. ${otherwise}`);
  });

  it("reads a record an earlier build wrote, of `fix`, `reject` and `defer` alone, as it read it before (scenario 15)", () => {
    const earlier: Settled[] = [
      { finding: 1, settles: "fix", grounds: "Read." },
      { finding: 2, settles: "defer", grounds: "Neither." },
    ];
    const block = { id: 2, kind: "route" as const, decided: "Round 2's open findings are settled: round-2#1 fix and round-2#2 defer.", grounds: "round-2#1: Read.; round-2#2: Neither." };
    expect(settlementsOf([block])).toEqual([{ id: 2, round: 2, settled: earlier }]);
    expect(followUpsOf(round(2, roundRecord(HEADING(2), TARGET, [1, 2])).findings, [1, 2])).toEqual([]);
  });
});
