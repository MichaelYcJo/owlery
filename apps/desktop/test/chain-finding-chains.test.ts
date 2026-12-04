// layer: logic
// The chains of findings a work item's round records make (#801 H1): the
// longest run back from each open finding of a round through the `reopens:`
// and `recurs:` lines, which findings it counts, and which open findings it
// sets at a chain's second and third finding. Each case reads records it
// builds as text, and starts no process. The daemon's run of what it decides
// stands in `chain-judgments.test.ts`, and a pane's `owed` in
// `chain-command-stages.test.ts`.
import { describe, expect, it } from "vitest";
import { atSecond, atThird, chainsOf, chainsSaid, unconvergedGrounds } from "../src/daemon/chain/finding-chains";
import { closeBlock, round, roundRecord } from "./chain-roles";
import { A, B, DIRECTORY, HEADING } from "./chain-work-item";

const TARGET = `${A} against main`;

/** A round's record whose findings are numbered as given, each given lines beside its own, each given a verdict closed, and each named in `records` located in the work item's directory alone. */
const record = (number: number, findings: number[], lines: Record<number, string> = {}, verdicts: Record<number, string> = {}, records: number[] = []): ReturnType<typeof round> => {
  let text = roundRecord(HEADING(number), TARGET, findings);
  for (const [finding, verdict] of Object.entries(verdicts)) text = text.replace(`finding ${finding} leaves a sentence with no end.\n`, `finding ${finding} leaves a sentence with no end.\n${closeBlock(verdict)}`);
  for (const [finding, line] of Object.entries(lines)) text = text.replace(`evidence: read \`feature.txt:${finding}\``, `evidence: read \`feature.txt:${finding}\`\n${line}`);
  for (const finding of records) text = text.replace(`location: \`feature.txt:${String(finding)}\``, `location: \`${DIRECTORY}/frame/design.md:${String(finding)}\``);
  return round(number, text);
};

const FIXED = { 1: `fixed ${B}` };
/** Round 1's finding 1, fixed. */
const ROUND_1 = record(1, [1], {}, FIXED);

describe("the chains of findings (#801 H1)", () => {
  it("counts a first reopen as a chain of two and a second as a chain of three, the open finding last (scenarios 1 and 2)", () => {
    const two = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" })];
    expect(chainsOf(two, 2, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1"], counts: 2 }]);
    expect(atThird(chainsOf(two, 2, [1], DIRECTORY))).toEqual([]);
    expect(atSecond(chainsOf(two, 2, [1], DIRECTORY))).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1"], counts: 2 }]);
    const three = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-2#1" })];
    expect(atThird(chainsOf(three, 3, [1], DIRECTORY))).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }]);
    expect(atSecond(chainsOf(three, 3, [1], DIRECTORY))).toEqual([]);
    // A finding with no line is a chain of one.
    expect(chainsOf([ROUND_1, record(2, [2])], 2, [2], DIRECTORY)).toEqual([{ finding: 2, findings: ["round-2#2"], counts: 1 }]);
  });

  it("joins a chain through a recurs line as through a reopens line, and takes the longest run where a finding holds both, whatever round each names (scenario 3)", () => {
    const recurring = [ROUND_1, record(2, [1], { 1: "recurs: round-1#1" }, FIXED), record(3, [1], { 1: "recurs: round-2#1" })];
    expect(chainsOf(recurring, 3, [1], DIRECTORY).map(({ counts }) => counts)).toEqual([3]);
    const mixed = [ROUND_1, record(2, [1], { 1: "recurs: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-2#1" })];
    expect(chainsOf(mixed, 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }]);
    // Round 3's finding reopens round 1's finding 2, a chain of two, and recurs on round 2's finding 1, a chain of three: the longer one decides, whichever line it is.
    const both = [record(1, [1, 2], {}, { 1: `fixed ${B}`, 2: `fixed ${B}` }), record(2, [1], { 1: "recurs: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-1#2\nrecurs: round-2#1" })];
    expect(chainsOf(both, 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }]);
    const turned = [record(1, [1, 2], {}, { 1: `fixed ${B}`, 2: `fixed ${B}` }), record(2, [1], { 1: "recurs: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-2#1\nrecurs: round-1#2" })];
    expect(chainsOf(turned, 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }]);
    // Where both runs are as long, the reopens run is named.
    const even = [record(1, [1, 2], {}, { 1: `fixed ${B}`, 2: `fixed ${B}` }), record(2, [1], { 1: "recurs: round-1#1\nreopens: round-1#2" })];
    expect(chainsOf(even, 2, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#2", "round-2#1"], counts: 2 }]);
  });

  it("makes no chain of three of one round's two findings on one earlier finding, a sibling and a second parent alike (scenario 4)", () => {
    const siblings = [ROUND_1, record(2, [1, 2], { 1: "reopens: round-1#1", 2: "recurs: round-1#1" })];
    expect(chainsOf(siblings, 2, [1, 2], DIRECTORY).map(({ counts }) => counts)).toEqual([2, 2]);
    expect(atThird(chainsOf(siblings, 2, [1, 2], DIRECTORY))).toEqual([]);
    const parents = [record(1, [1, 2], {}, { 1: `fixed ${B}`, 2: `fixed ${B}` }), record(2, [1], { 1: "reopens: round-1#1\nrecurs: round-1#2" })];
    expect(atThird(chainsOf(parents, 2, [1], DIRECTORY))).toEqual([]);
  });

  it("passes over a finding located in the work item's records alone and counts it not, the open finding among them, and counts one whose close names a path outside (scenario 5)", () => {
    const middle = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" }, FIXED, [1]), record(3, [1], { 1: "reopens: round-2#1" })];
    expect(chainsOf(middle, 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-3#1"], counts: 2 }]);
    expect(atThird(chainsOf(middle, 3, [1], DIRECTORY))).toEqual([]);
    // The open finding located in the records alone counts not, and is still named last.
    const last = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-2#1" }, {}, [1])];
    expect(chainsOf(last, 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 2 }]);
    // A fix that went outside the directory, named on its close block's location line, counts the finding.
    const outside = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" }, { 1: `fixed ${B}\nlocation: \`feature.txt:1\`` }, [1]), record(3, [1], { 1: "reopens: round-2#1" })];
    expect(chainsOf(outside, 3, [1], DIRECTORY).map(({ counts }) => counts)).toEqual([3]);
  });

  it("joins nothing through a regression line alone (scenario 6)", () => {
    const regression = [ROUND_1, record(2, [1], { 1: "regression: round-1#1" })];
    expect(chainsOf(regression, 2, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-2#1"], counts: 1 }]);
    const later = [ROUND_1, record(2, [1], { 1: "regression: round-1#1" }, FIXED), record(3, [1], { 1: "regression: round-2#1" })];
    expect(atThird(chainsOf(later, 3, [1], DIRECTORY))).toEqual([]);
  });

  it("ends a run at a reference that names a round no record holds, a finding its record does not hold, or a round not earlier than its own, and counts the findings it passed (scenario 7)", () => {
    for (const line of ["reopens: round-2#1", "recurs: round-1#9", "reopens: round-3#1", "reopens: round-5#1", "recurs: round-4#1"]) {
      const rounds = [ROUND_1, record(2, [1], { 1: "reopens: round-1#1" }, FIXED), record(3, [2], { 2: line })];
      expect(chainsOf(rounds, 3, [2], DIRECTORY), line).toEqual([{ finding: 2, findings: line === "reopens: round-2#1" ? ["round-1#1", "round-2#1", "round-3#2"] : ["round-3#2"], counts: line === "reopens: round-2#1" ? 3 : 1 }]);
    }
    // Round 2 was never written, so round 3's line ends the run at round 3's own finding.
    expect(chainsOf([ROUND_1, record(3, [1], { 1: "reopens: round-2#1" })], 3, [1], DIRECTORY)).toEqual([{ finding: 1, findings: ["round-3#1"], counts: 1 }]);
    // An earlier record committed outside the daemon's writer that names a later round ends its run there.
    const backwards = [record(1, [1], { 1: "reopens: round-2#1" }, FIXED), record(2, [1], { 1: "reopens: round-1#1" }, FIXED), record(3, [1], { 1: "reopens: round-2#1" })];
    expect(chainsOf(backwards, 3, [1], DIRECTORY).map(({ counts }) => counts)).toEqual([3]);
  });

  it("gives the open findings `open` names alone, in the order of their numbers, and none of another round", () => {
    const rounds = [ROUND_1, record(2, [3, 1, 2], { 1: "reopens: round-1#1", 3: "recurs: round-1#1" }, { 2: "rejected" })];
    expect(chainsOf(rounds, 2, [3, 1], DIRECTORY).map(({ finding, counts }) => [finding, counts])).toEqual([
      [1, 2],
      [3, 2],
    ]);
    expect(chainsOf(rounds, 4, [1], DIRECTORY)).toEqual([]);
  });

  it("says each chain's findings oldest first, and the grounds of the daemon's own decision name each chain at its third finding (H2)", () => {
    const chains = [
      { finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 },
      { finding: 2, findings: ["round-1#2", "round-2#3", "round-3#2"], counts: 3 },
    ];
    expect(chainsSaid(chains)).toBe("round-1#1, round-2#1, round-3#1; round-1#2, round-2#3, round-3#2");
    expect(unconvergedGrounds(3, chains)).toBe("Owlery counted the chains of findings joined by `reopens:` and `recurs:` lines, and open findings of round 3 stand at a chain's third finding: round-1#1, round-2#1, round-3#1; round-1#2, round-2#3, round-3#2.");
    expect(unconvergedGrounds(3, chains.slice(0, 1))).toBe("Owlery counted the chains of findings joined by `reopens:` and `recurs:` lines, and an open finding of round 3 stands at a chain's third finding: round-1#1, round-2#1, round-3#1.");
  });
});
