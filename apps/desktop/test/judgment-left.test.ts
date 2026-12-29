// layer: logic
// Which blocks of a record of decisions are taken for a settlement or a
// weighing an earlier run of the chain wrote (`src/daemon/judgment-left.ts`),
// and which are not: another round's, one made on another text of the round's
// record, one on other findings, and one a person wrote or rewrote by hand;
// and which are taken for the ruling on an
// inspector's question (`src/daemon/chain/inspector-ruling.ts`). Each record is written through the record's own
// writers and read as the chain's run reads it, and no case starts a process.
// What the chain does with a judgment it found stands in
// `chain-judgment-cut.test.ts`.
import { describe, expect, it } from "vitest";
import { holdsRuling, rulingGrounds } from "../src/daemon/chain/inspector-ruling";
import { putOffSteps, settlementDecided, settlementGrounds, settlementHeavy } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import type { Settled } from "../src/daemon/chain/step";
import { withDecision, withReversal, withStep, withStepTaken, withoutBlock } from "../src/daemon/decision-record-text";
import { type ClosingOwed, closingLeft, stepLeft } from "../src/daemon/judgment-left";

const SETTLED: Settled[] = [
  { finding: 1, settles: "defer", grounds: "No policy settles it." },
  { finding: 2, settles: "reject", grounds: "The line ends as it should." },
  { finding: 3, settles: "follow-up", grounds: "A `should` past the rounds." },
];
/** The short ids of the text judged and of another. */
const [BLOB, OTHER] = ["0123456789ab", "ba9876543210"];
const OWED: ClosingOwed = { what: "settlement", round: 2, blob: BLOB, findings: [1, 2, 3], admits: ({ finding, settles }) => (finding === 3) === (settles === "follow-up") };

/** The text with a settlement of the round as the daemon writes one, by the maker given. */
const settles = (text: string, round = 2, settled = SETTLED, by: string | null = "orchestrator", blob: string | undefined = BLOB): string => withDecision(text, { kind: "route", decided: settlementDecided(round, settled), grounds: settlementGrounds(round, settled, blob), heavy: settlementHeavy(round, settled), by });

/** The filing step of the round's findings, finding 3 under the heading given. */
const step = (round: number, settled: readonly Settled[] = SETTLED, heading = "The line runs on"): { does: string; how: string; grounds: string } => putOffSteps(round, settled, [{ number: 3, heading }], "round.md", "branch").files ?? { does: "", how: "", grounds: "" };
const files = (text: string, round = 2, by = "owlery"): string => withStep(text, { ...step(round), by });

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

  it("is not one made on another text of the round's record, nor one an earlier build wrote, whose grounds name no text (round 1, finding 2)", () => {
    expect(settles("")).toContain(`grounds: On round 2's record at blob ${BLOB}: round-2#1: No policy settles it.`);
    expect(closingLeft(settles("", 2, SETTLED, "orchestrator", OTHER), OWED)).toBeNull();
    const earlier = withDecision("", { kind: "route", decided: settlementDecided(2, SETTLED), grounds: settlementGrounds(2, SETTLED), heavy: settlementHeavy(2, SETTLED), by: "orchestrator" });
    expect(closingLeft(earlier, OWED)).toBeNull();
    expect(closingLeft(settles(earlier), OWED)?.id).toBe(2);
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
    // The `heavy:` line names each deferred finding, so one that names another set is not the daemon's.
    const two = settles("", 2, [SETTLED[0]!, SETTLED[1]!, { finding: 3, settles: "defer", grounds: "Neither." }]);
    const all: ClosingOwed = { ...OWED, admits: () => true };
    expect(closingLeft(two, all)?.id).toBe(1);
    expect(closingLeft(two.replace("round-2#2 reject", "round-2#2 defer"), all)).toBeNull();
    expect(closingLeft(two.replace("round-2#1 defer", "round-2#1 reject"), all)).toBeNull();
    const none = settles("", 2, SETTLED.slice(1)).replace("round-2#2 reject", "round-2#2 defer");
    expect(closingLeft(none, { ...OWED, findings: [2, 3] })).toBeNull();
  });
});

describe("a weighing an earlier run wrote", () => {
  it("is found by its own sentence, and is no settlement of the same findings", () => {
    const weighed: Settled[] = [{ finding: 3, settles: "follow-up", grounds: "Its fix changes a stored file." }];
    const text = withDecision("", { kind: "route", decided: weighingDecided(2, weighed), grounds: settlementGrounds(2, weighed, BLOB), by: "orchestrator" });
    expect(closingLeft(text, { ...OWED, what: "weighing", findings: [3] })).toEqual({ id: 1, by: "orchestrator", settled: weighed });
    expect(closingLeft(text, { ...OWED, findings: [3] })).toBeNull();
  });

  it("is found with what each finding it put off costs, so its steps are owed as the run that wrote it owed them (#2015 S18)", () => {
    const weighed: Settled[] = [{ finding: 3, settles: "follow-up", grounds: "Its fix changes a stored file.", costs: "loses" }, { finding: 4, settles: "follow-up", grounds: "It moves a label.", costs: "convenience" }];
    const text = withDecision("", { kind: "route", decided: weighingDecided(2, weighed), grounds: settlementGrounds(2, weighed, BLOB), by: "owlery" });
    expect(closingLeft(text, { ...OWED, what: "weighing", findings: [3, 4], admits: () => true })).toEqual({ id: 1, by: "owlery", settled: weighed });
    // Each of the two steps is found by its own words alone.
    const { files, keeps } = putOffSteps(2, weighed, [], "round.md", "branch");
    const both = withStep(withStep(text, { ...files!, by: "owlery" }), { ...keeps!, by: "owlery" });
    expect([stepLeft(both, files!, 1), stepLeft(both, keeps!, 1), stepLeft(withoutBlock(both, "step", 3), keeps!, 1), stepLeft(withoutBlock(both, "step", 2), files!, 1)]).toEqual([2, 3, null, null]);
    // So is the one that keeps, once the branch was renamed.
    const renamed = putOffSteps(2, weighed, [], "round.md", "renamed").keeps!;
    expect([stepLeft(both, renamed), stepLeft(both, renamed, 1)]).toEqual([null, 3]);
  });
});

describe("the filing step an earlier run wrote", () => {
  it("is found by what it does and how, left or taken, the last of two", () => {
    const text = files(settles(""));
    expect(stepLeft(text, step(2))).toBe(2);
    expect(stepLeft(withStepTaken(text, 2), step(2))).toBe(2);
    expect(stepLeft(files(text), step(2))).toBe(3);
  });

  it("is found by what it does alone below the decision found, where it was written before the branch was renamed: the first below it, and one that says how too before it (round 2, finding 1)", () => {
    const text = files(settles(""));
    const renamed = { ...step(2), how: step(2).how.replace("`branch`", "`renamed`") };
    expect(renamed.how).not.toBe(step(2).how);
    expect([stepLeft(text, renamed), stepLeft(text, renamed, 1), stepLeft(text, renamed, 3)]).toEqual([null, 2, null]);
    // Below it stands the step of a later judgment on another text of the round's record, under another heading.
    const later = withStep(text, { ...step(2, SETTLED, "The token is logged"), by: "owlery" });
    expect([stepLeft(later, renamed, 1), stepLeft(later, step(2), 1), stepLeft(later, step(2, SETTLED, "The token is logged"), 1)]).toEqual([2, 2, 3]);
  });

  it("is not a later judgment's step where the decision found has none of its own, by the orchestrator or Owlery, and is its own past a decision that is no judgment's (round 3, finding 1)", () => {
    // Decision 1 has no step, and step 3 is that of decision 2, on another text.
    for (const by of ["orchestrator", "owlery"]) {
      const other = withStep(settles(settles(""), 2, SETTLED, by, OTHER), { ...step(2, SETTLED, "The token is logged"), by: "owlery" });
      expect([stepLeft(other, step(2), 1), stepLeft(other, step(2), 2)], by).toEqual([null, 3]);
    }
    const answered = withDecision(settles(""), { kind: "answered", decided: "It may.", grounds: "The frame says so.", by: "orchestrator" });
    const past = files(settles(answered, 2, SETTLED, "the person"));
    expect(stepLeft(past, { ...step(2), how: "Written before the rename." }, 1)).toBe(4);
  });

  it("is not another round's, nor one for other findings, nor one for a finding of the same number under another heading, nor one by another maker, and none where the record holds none (S9)", () => {
    const text = files(settles(""));
    expect(stepLeft(null, step(2))).toBeNull();
    expect(stepLeft(withoutBlock(text, "step", 2), step(2))).toBeNull();
    expect(stepLeft(files("", 1), step(2))).toBeNull();
    expect(stepLeft(text, step(2, [...SETTLED, { finding: 4, settles: "follow-up", grounds: "Another." }]))).toBeNull();
    expect(stepLeft(text, step(2, SETTLED, "The token is logged"))).toBeNull();
    // Its `does:` line alone rewritten by hand, the step is no longer the daemon's.
    expect(stepLeft(text.replace("does: File one", "does: Do not file one"), step(2))).toBeNull();
    expect(stepLeft(files("", 2, "the person"), step(2))).toBeNull();
  });
});

describe("a ruling on an inspector's question", () => {
  const decides = (grounds: string, by: string | null = "orchestrator"): string => withDecision("", { kind: "answered", decided: "It may.", grounds, by });
  const leaves = (grounds: string, by: string | null = "orchestrator"): string => withStep("", { does: "Push it.", how: "By hand.", grounds, by });
  const ASKED = { run: 1, blob: BLOB };
  const OPENED = rulingGrounds(ASKED, "The frame says so.");

  it("is held where a decision or a step by orchestrator opens its grounds with the run that asked and the inspection's text, one the person reversed or took among them (#1807, H1)", () => {
    expect(OPENED).toBe("On the inspector's question of run 1, inspection.md at blob 0123456789ab: The frame says so.");
    for (const text of [decides(OPENED), withReversal(decides(OPENED), 1, "It may not."), leaves(OPENED), withStepTaken(leaves(OPENED), 1)]) expect(holdsRuling(text, ASKED), text).toBe(true);
    expect(holdsRuling(withDecision(decides(OPENED), { kind: "answered", decided: "Another.", grounds: "Another." , by: "crafter" }), ASKED)).toBe(true);
  });

  it("is not another run's, nor one of the same run in another inspection, nor one with no opening, as an earlier build wrote it, nor one that names the run later in its grounds, nor a block by another maker or by none (S9)", () => {
    expect([holdsRuling(null, ASKED), holdsRuling("", ASKED)]).toEqual([false, false]);
    // Run 1 and run 11 open with the same digit.
    expect([holdsRuling(decides(rulingGrounds({ ...ASKED, run: 11 }, "Yes.")), ASKED), holdsRuling(decides(OPENED), { ...ASKED, run: 11 }), holdsRuling(leaves(OPENED), { ...ASKED, run: 2 })]).toEqual([false, false, false]);
    expect([holdsRuling(decides(OPENED), { run: 1, blob: OTHER }), holdsRuling(leaves(OPENED), { run: 1, blob: OTHER })]).toEqual([false, false]);
    expect(holdsRuling(decides("On the inspector's question of run 1: The frame says so."), ASKED)).toBe(false);
    for (const grounds of ["The frame says so.", `As said: ${OPENED}`]) expect([holdsRuling(decides(grounds), ASKED), holdsRuling(leaves(grounds), ASKED)], grounds).toEqual([false, false]);
    for (const by of ["crafter", "owlery", null]) expect([holdsRuling(decides(OPENED, by), ASKED), holdsRuling(leaves(OPENED, by), ASKED)], String(by)).toEqual([false, false]);
  });
});
