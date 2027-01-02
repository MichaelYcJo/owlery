// layer: logic
// Which findings of a review round a line of prose names
// (`src/daemon/finding-names.ts`, #2088): each spelling an agent or a person
// writes of one, several findings in a row, a name Markdown cuts, the words
// that look like one and are none, and a finding named with no round inside a
// block that holds the round. What a public text does with a name stands in
// `withheld-findings.test.ts`.
import { describe, expect, it } from "vitest";
import { findingsNamed } from "../src/daemon/finding-names";

/** Each finding once, in the order of its name. */
const names = (text: string, round?: number): string[] => [...new Set(findingsNamed(text, round))].sort();

describe("the findings a text names", () => {
  for (const spelling of [
    "round-2#1", "ROUND-2#1", "round-02#01", "round-2 #1", "round 2 #1", "round 2, #1",
    "round 2 finding 1", "Round 2's finding 1", "round 2’s finding 1", "round 2's open finding 1", "round-2's finding #1", "round 2, finding 1", "round 2 (finding 1)", "round 2: finding 1",
    "Finding 1 of round 2", "finding #1 of round-2", "finding 1 in round 2", "finding 1 from the review round 2", "finding 1 in the record of round 2", "finding 1, round 2", "finding 1 (round 2)", "finding 1 in agentory/threads/1-x/trail/rounds/round-2.md", "agentory/threads/1-x/trail/rounds/round-2.md, finding 1",
    "`round-2#1`", "`round-2` finding **1**", "**round-2**#1", "round-2\\#1", "round 2's\n  finding 1", "[the door](round-2.md): round-2#1",
  ]) {
    it(`reads ${JSON.stringify(spelling)} as the finding 1 of round 2, and as no other`, () => {
      expect(names(`The key of ${spelling} stays in the address.`)).toEqual(["round-2#1"]);
      expect(names(`${spelling}.`)).toEqual(["round-2#1"]);
    });
  }

  it("reads each of several in a row, and each between the ends of a span", () => {
    for (const several of ["round-2#1 and #3", "round-2#1, #3", "findings 1 and 3 of round 2", "round 2's findings 3 and 1", "findings #1/#3 in round 2"]) expect(names(`${several}.`), several).toEqual(["round-2#1", "round-2#3"]);
    for (const span of ["findings 1 to 3 of round 2", "round 2's findings 1-3", "round 2's findings 1, 2, and 3"]) expect(names(span), span).toEqual(["round-2#1", "round-2#2", "round-2#3"]);
    expect(names("findings 1 to 999999999 of round 2")).toEqual(["round-2#1", "round-2#999999999"]);
    expect(names("round-1#2 and round-2#1, then finding 4 of round 3")).toEqual(["round-1#2", "round-2#1", "round-3#4"]);
    expect(names("round 1's finding 4, round 2's finding 3")).toEqual(["round-1#4", "round-2#3"]);
  });

  it("reads none where a round or a number stands with no finding, and no number past its end", () => {
    for (const none of ["Round 2's open findings change no design.", "Issue #1 after round 2.", "Ground 2, finding 1", "round 2 took 1 minute", "round-2.5#1", "finding 1.5 of round 2", "round 2's finding 1.5"]) expect(names(none), none).toEqual([]);
    expect(names("round-2#12")).toEqual(["round-2#12"]);
    expect(names("finding 1, round 12's finding 3")).toEqual(["round-12#3"]);
    expect(names("finding 1")).toEqual([]);
  });

  it("takes a finding named with no round for one of the round its block holds, and leaves each that names its own", () => {
    expect(names("Does finding 1 keep the key?", 2)).toEqual(["round-2#1"]);
    expect(names("Findings 1 and 3, as finding 4 of round 1 was.", 2)).toEqual(["round-1#4", "round-2#1", "round-2#3"]);
  });
});
