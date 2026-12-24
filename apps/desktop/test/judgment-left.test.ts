// layer: logic
// Which blocks of a record of decisions are taken for a settlement or a
// weighing an earlier run of the chain wrote (`src/daemon/judgment-left.ts`),
// and which are not: another round's, one on other findings, and one a person
// wrote or rewrote by hand; and which are taken for the ruling on an
// inspector's question (`src/daemon/chain/inspector-ruling.ts`). Each record is written through the record's own
// writers and read as the chain's run reads it, and no case starts a process.
// What the chain does with a judgment it found stands in
// `chain-judgment-cut.test.ts`.
import { describe, expect, it } from "vitest";
import { holdsRuling, rulingGrounds } from "../src/daemon/chain/inspector-ruling";
import { followUpStep, settlementDecided, settlementGrounds, settlementHeavy } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import type { Settled } from "../src/daemon/chain/step";
import { withDecision, withReversal, withStep, withStepTaken, withoutBlock } from "../src/daemon/decision-record-text";
import { type ClosingOwed, closingLeft, stepLeft } from "../src/daemon/judgment-left";

const SETTLED: Settled[] = [
  { finding: 1, settles: "defer", grounds: "No policy settles it." },
  { finding: 2, settles: "reject", grounds: "The line ends as it should." },
  { finding: 3, settles: "follow-up", grounds: "A `should` past the rounds." },
];
const OWED: ClosingOwed = { what: "settlement", round: 2, findings: [1, 2, 3], admits: ({ finding, settles }) => (finding === 3) === (settles === "follow-up") };

/** The text with a settlement of the round as the daemon writes one, by the maker given. */
const settles = (text: string, round = 2, settled = SETTLED, by: string | null = "orchestrator"): string => withDecision(text, { kind: "route", decided: settlementDecided(round, settled), grounds: settlementGrounds(round, settled), heavy: settlementHeavy(round, settled), by });

/** What the filing step of the round's findings does. */
const does = (round: number, settled: readonly Settled[] = SETTLED): string => followUpStep(round, settled, [], "round.md", "branch")?.does ?? "";
const files = (text: string, round = 2, by = "owlery"): string => withStep(text, { does: does(round), how: "File it.", grounds: "Filing leaves the machine.", by });

describe("a settlement an earlier run wrote", () => {
  it("is found by its round and its findings, with its id, its maker and each finding's value and grounds, whichever maker of the two wrote it", () => {
    expect(closingLeft(settles("# Decisions\n"), OWED)).toEqual({ id: 1, by: "orchestrator", settled: SETTLED });
    expect(closingLeft(settles("", 2, SETTLED.slice(2), "owlery"), { ...OWED, findings: [3] })).toEqual({ id: 1, by: "owlery", settled: SETTLED.slice(2) });
  });

  it("is found where the person reversed it, and the last of two counts", () => {
    expect(closingLeft(withReversal(settles(""), 1, "Fix it now."), OWED)?.id).toBe(1);
    const again: Settled[] = [{ ...SETTLED[0]!, settles: "fix" }, ...SETTLED.slice(1)];
    expect(closingLeft(settles(settles(""), 2, again), OWED)).toMatchObject({ id: 2, settled: [{ settles: "fix" }, {}, {}] });
  });

  it("is not another round's, nor one on more, fewer or other findings, nor a weighing's (S9)", () => {
    const text = settles("");
    expect(closingLeft(null, OWED)).toBeNull();
    expect(closingLeft("", OWED)).toBeNull();
    expect(closingLeft(settles("", 1), OWED)).toBeNull();
    for (const findings of [[1, 2], [1, 2, 3, 4], [1, 3, 4]]) expect(closingLeft(text, { ...OWED, findings, admits: () => true }), findings.join()).toBeNull();
    expect(closingLeft(text, { ...OWED, what: "weighing" })).toBeNull();
    // One finding named twice is no settlement of two.
    expect(closingLeft(settles("", 2, [SETTLED[1]!, SETTLED[1]!]), { ...OWED, findings: [1, 2], admits: () => true })).toBeNull();
  });

  it("is not a decision a person wrote by hand, with no maker or another, nor hides the daemon's own above it", () => {
    expect(closingLeft(settles("", 2, SETTLED, null), OWED)).toBeNull();
    expect(closingLeft(settles("", 2, SETTLED, "the person"), OWED)).toBeNull();
    expect(closingLeft(settles(settles(""), 2, SETTLED, "the person"), OWED)?.id).toBe(1);
  });

  it("is not one whose sentence a person rewrote to a value the judgment does not offer, or to or from `defer`, nor one whose grounds do not name each finding", () => {
    const text = settles("");
    const rewritten = (from: string, to: string): string => {
      expect(text).toContain(from);
      return text.replace(from, to);
    };
    expect(closingLeft(rewritten("round-2#2 reject", "round-2#2 follow-up"), OWED)).toBeNull();
    expect(closingLeft(rewritten("round-2#3 follow-up", "round-2#3 fix"), OWED)).toBeNull();
    expect(closingLeft(rewritten("round-2#1 defer", "round-2#1 fix"), OWED)).toBeNull();
    expect(closingLeft(rewritten("; round-2#2: The line ends as it should.", ""), OWED)).toBeNull();
    const none = settles("", 2, SETTLED.slice(1)).replace("round-2#2 reject", "round-2#2 defer");
    expect(closingLeft(none, { ...OWED, findings: [2, 3] })).toBeNull();
  });
});

describe("a weighing an earlier run wrote", () => {
  it("is found by its own sentence, and is no settlement of the same findings", () => {
    const weighed: Settled[] = [{ finding: 3, settles: "follow-up", grounds: "Its fix changes a stored file." }];
    const text = withDecision("", { kind: "route", decided: weighingDecided(2, weighed), grounds: settlementGrounds(2, weighed), by: "orchestrator" });
    expect(closingLeft(text, { ...OWED, what: "weighing", findings: [3] })).toEqual({ id: 1, by: "orchestrator", settled: weighed });
    expect(closingLeft(text, { ...OWED, findings: [3] })).toBeNull();
  });
});

describe("the filing step an earlier run wrote", () => {
  it("is found by what it does, left or taken, the last of two", () => {
    const text = files(settles(""));
    expect(stepLeft(text, does(2))).toBe(2);
    expect(stepLeft(withStepTaken(text, 2), does(2))).toBe(2);
    expect(stepLeft(files(text), does(2))).toBe(3);
  });

  it("is not another round's, nor one for other findings, nor one by another maker, and none where the record holds none (S9)", () => {
    const text = files(settles(""));
    expect(stepLeft(null, does(2))).toBeNull();
    expect(stepLeft(withoutBlock(text, "step", 2), does(2))).toBeNull();
    expect(stepLeft(files("", 1), does(2))).toBeNull();
    expect(stepLeft(text, does(2, [...SETTLED, { finding: 4, settles: "follow-up", grounds: "Another." }]))).toBeNull();
    expect(stepLeft(files("", 2, "the person"), does(2))).toBeNull();
  });
});

describe("a ruling on an inspector's question", () => {
  const decides = (grounds: string, by: string | null = "orchestrator"): string => withDecision("", { kind: "answered", decided: "It may.", grounds, by });
  const leaves = (grounds: string, by: string | null = "orchestrator"): string => withStep("", { does: "Push it.", how: "By hand.", grounds, by });
  const OPENED = rulingGrounds(1, "The frame says so.");

  it("is held where a decision or a step by orchestrator opens its grounds with the run that asked, one the person reversed or took among them (#1807, H1)", () => {
    expect(OPENED).toBe("On the inspector's question of run 1: The frame says so.");
    for (const text of [decides(OPENED), withReversal(decides(OPENED), 1, "It may not."), leaves(OPENED), withStepTaken(leaves(OPENED), 1)]) expect(holdsRuling(text, 1), text).toBe(true);
    expect(holdsRuling(withDecision(decides(OPENED), { kind: "answered", decided: "Another.", grounds: "Another." , by: "crafter" }), 1)).toBe(true);
  });

  it("is not another run's, nor one with no opening, as an earlier build wrote it, nor one that names the run later in its grounds, nor a block by another maker or by none (S9)", () => {
    expect([holdsRuling(null, 1), holdsRuling("", 1)]).toEqual([false, false]);
    // Run 1 and run 11 open with the same digit.
    expect([holdsRuling(decides(rulingGrounds(11, "Yes.")), 1), holdsRuling(decides(OPENED), 11), holdsRuling(leaves(OPENED), 2)]).toEqual([false, false, false]);
    for (const grounds of ["The frame says so.", `As said: ${OPENED}`]) expect([holdsRuling(decides(grounds), 1), holdsRuling(leaves(grounds), 1)], grounds).toEqual([false, false]);
    for (const by of ["crafter", "owlery", null]) expect([holdsRuling(decides(OPENED, by), 1), holdsRuling(leaves(OPENED, by), 1)], String(by)).toEqual([false, false]);
  });
});
