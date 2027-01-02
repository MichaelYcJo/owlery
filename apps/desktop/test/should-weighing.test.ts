// layer: logic
// The weighing of a round's open `should` findings before its fix pass
// (#1790): the findings Owlery decides itself, the prompt for the others, the reading of its answer, the decision the daemon
// records of it and what stands of it at the head. Each case calls the
// module's functions with the values it is given and starts no process. What
// the orchestrator's definition says of a weighing stands in
// `role-bundle-texts.test.ts`, the order that owes one in `chain.test.ts` and
// `chain-turn.test.ts`, what it writes into the record
// of decisions in `judgment-records.test.ts`, how the standing reads it in
// `chain-standing.test.ts`, and the daemon's run of it in
// `chain-judgments.test.ts`.
import { describe, expect, it } from "vitest";
import { convergedOf, foldsOf } from "../src/daemon/chain/judgments";
import { ChainStop } from "../src/daemon/chain/says";
import { settlementGrounds, settlementStands, settlementsOf, withSettlementCloses } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/own-lines";
import { weighingOf, weighingPrompt, weighingSplit, weighingsOf } from "../src/daemon/chain/should-weighing";
import type { Settled } from "../src/daemon/chain/step";
import { givenQuestions, givenSettlement, givenWeighing, linedRecord, round, settlementBlock } from "./chain-roles";
import { A, B, DIRECTORY, HEADING, NAME } from "./chain-work-item";

const TARGET = `${B}, fixes ${A}..${B}`;

describe("the findings Owlery weighs itself (S5)", () => {
  /** Round 1's findings, each by its severity and the places its `location:` line names. */
  const findings = (given: Record<number, [severity: "must" | "should", ...places: string[]]>) =>
    round(1, Object.entries(given).reduce((text, [finding, [severity, ...places]]) => text.replace(`severity: must\nlocation: \`feature.txt:${finding}\``, `severity: ${severity}\nlocation: ${places.map((place) => `\`${place}\``).join(", ")}`), linedRecord(HEADING(1), `${A} against main`, Object.keys(given).map(Number)))).findings;
  const PLAN = `${DIRECTORY}/frame/plan.md:3`;
  const split = (given: Parameters<typeof findings>[0], inspects: boolean, open = Object.keys(given).map(Number)) => {
    const { owlery, asked, others } = weighingSplit(findings(given), open, DIRECTORY, inspects);
    return { owlery: owlery.map(({ finding, settles }) => [finding, settles]), asked, others };
  };

  it("gives the fix pass each `should` whose every place stands in the work item's directory, on a route with an inspection, and has the orchestrator asked about every other", () => {
    expect(split({ 1: ["must", PLAN], 2: ["should", PLAN], 3: ["should", "feature.txt:3"], 4: ["should", PLAN, "feature.txt:4"], 5: ["should", PLAN, `${DIRECTORY}/gaps.md:1`] }, true)).toEqual({ owlery: [[2, "fix"], [5, "fix"]], asked: [3, 4], others: [1] });
    // A finding the record closed is weighed by nobody, and a folder whose name the directory's opens is no part of it.
    expect(split({ 1: ["should", PLAN], 2: ["should", `${DIRECTORY}-more/plan.md:1`] }, true, [2])).toEqual({ owlery: [], asked: [2], others: [] });
    // One that names no place may stand anywhere, so it is asked about.
    const unplaced = findings({ 1: ["should", PLAN] }).map((finding) => ({ ...finding, located: [] }));
    expect(weighingSplit(unplaced, [1], DIRECTORY, true)).toEqual({ owlery: [], asked: [1], others: [] });
  });

  it("puts each `should` off to the person on a route with no inspection where no other finding is open, one in the records among them, and has the orchestrator asked about each where one is", () => {
    expect(split({ 1: ["should", "feature.txt:1"], 2: ["should", PLAN] }, false)).toEqual({ owlery: [[1, "follow-up"], [2, "follow-up"]], asked: [], others: [] });
    expect(split({ 1: ["should", "feature.txt:1"], 2: ["should", PLAN], 3: ["must", "feature.txt:3"] }, false)).toEqual({ owlery: [], asked: [1, 2], others: [3] });
  });

  it("names in its grounds why nothing is left to judge", () => {
    const grounds = (inspects: boolean) => weighingSplit(findings({ 1: ["should", PLAN] }), [1], DIRECTORY, inspects).owlery.map((each) => each.grounds);
    expect(grounds(true)).toEqual(["a `should` located in the work item's records alone, whose fix owes no review round; Owlery gives it to the fix pass."]);
    expect(grounds(false)).toEqual(["a `should` in a round that leaves no other finding open, on a route with no inspection, where every fix owes a review round; Owlery leaves it to the person, sorted by what it costs."]);
  });
});

describe("the weighing's prompt", () => {
  const given = { round: 2, worktree: "/repos/owlery-wt-2", directory: DIRECTORY, rounds: [1, 2], asked: [2, 3], others: [1], inspects: true, bound: { lines: 40, why: null }, decisions: true };

  it("gives the round, the findings it weighs, the ones the fix pass takes whatever it answers, the records to read, the bound over the whole pass and the form of the answer, and asks no question", () => {
    const { shown } = weighingPrompt(given);
    expect(shown.split("\n")).toEqual([
      `The weighing after review round 2 of the work item \`${NAME}\`, in its worktree \`/repos/owlery-wt-2\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The round records, the oldest first, each fix pass's answer in their close blocks: \`${DIRECTORY}/trail/rounds/round-1.md\`, \`${DIRECTORY}/trail/rounds/round-2.md\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-2.md\`, whose open \`should\` findings you weigh are 2 and 3`,
      "- Its other open finding, which the fix pass takes whatever you answer: 1",
      `- The frame and the phase records, where they stand: \`${DIRECTORY}/frame/\`, \`${DIRECTORY}/trail/phases/\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "A fix pass owes no review round where it is small: by the count of `Small change`, its commits together change one path or none outside the tests and the work item's directory, with fewer than 40 added and deleted lines in it. So weigh the sum of the fixes of the other open findings and of those you answer `fix`.",
      "",
      "Weigh each of those `should` findings by the rule of your definition, as `fix` or `follow-up`. Your answer holds one `aicd` block for each, written so:",
      "",
      "```aicd",
      "settles: <the finding's number> <fix or follow-up>",
      "grounds: <on one line: under fix, how the finding is fixed and why that fix buys no round of its own; under follow-up, what its fix would take and which clause of a small change it does not meet; where the finding costs `exposes`, name in the grounds neither what it exposes nor how one reaches it, since the pull request that shows them may be public>",
      "costs: <under follow-up alone, what the finding costs a person who meets it as it stands, in one word as contract rule 25 says them: loses, stops, misstates, exposes, convenience or unsettled>",
      "```",
      "",
      "Owlery records your weighing as one decision made without asking. It closes each `follow-up` finding `deferred decision <id>` in the round's record, leaves the person one step that files an issue for each, but for those that cost a `convenience`, which a step of their own keeps in the work item's list, and gives the fix pass each `fix` finding with your grounds. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(givenWeighing(shown)).toEqual({ round: 2, asked: [2, 3], others: [1] });
    expect([givenSettlement(shown), givenQuestions(shown)]).toEqual([null, 0]);
  });

  it("names one finding as one, no other finding and no record of decisions where none stands", () => {
    const { shown } = weighingPrompt({ ...given, asked: [2], others: [], decisions: false });
    expect(shown).toContain("whose open `should` finding you weigh is 2\n");
    expect(shown).toContain("So weigh the sum of the fixes of the findings you answer `fix`.\n");
    for (const absent of ["other open finding", "records alone", "decisions.md"]) expect(shown, absent).not.toContain(absent);
  });

  it("names apart the findings Owlery gives the fix pass itself, which it does not ask about (S5)", () => {
    const { shown } = weighingPrompt({ ...given, taken: [4, 5] });
    expect(shown).toContain("\n- Its open `should` findings located in the work item's records alone, which Owlery gives the fix pass itself, so you weigh none of them: 4 and 5\n");
    expect(weighingPrompt({ ...given, taken: [4] }).shown).toContain("\n- Its open `should` finding located in the work item's records alone, which Owlery gives the fix pass itself, so you weigh none of it: 4\n");
    expect(givenWeighing(shown)).toEqual({ round: 2, asked: [2, 3], others: [1] });
  });

  it("says that every fix owes a round where the route takes no inspection, and every fix outside the records where the key does not read", () => {
    const unread = { lines: null, why: "`Small change` will not read, so no line is counted: `lines` is not a whole number of 1 or more" };
    expect(weighingPrompt({ ...given, inspects: false }).shown).toContain("\nThe work item's route takes no inspection, so no inspector confirms a small fix, and every fix owes a review round. By the count of `Small change`, the commits of a small fix together change one path or none outside the tests and the work item's directory, with fewer than 40 added and deleted lines in it.\n");
    expect(weighingPrompt({ ...given, bound: unread }).shown).toContain(`\nEvery fix outside the work item's directory owes a review round, since no fix is small by count: ${unread.why}.\n`);
    expect(weighingPrompt({ ...given, inspects: false, bound: unread }).shown).toContain(`\nEvery fix owes a review round, since no fix is small by count: ${unread.why}.\n`);
  });
});

describe("the reading of a weighing's answer (H2)", () => {
  /** The message of the `ChainStop` the reading throws, or `taken` where it throws none. */
  const refused = (answer: string, asked: readonly number[]): string => {
    try {
      weighingOf(answer, asked);
    } catch (error) {
      expect(error).toBeInstanceOf(ChainStop);
      return (error as Error).message;
    }
    return "taken";
  };

  it("takes one block for each finding asked, in any order, the lowest finding first", () => {
    expect(weighingOf(`I read both.\n\n${settlementBlock(3, "follow-up", "It needs a stored field.")}\n${settlementBlock(2, "fix", "One line.")}`, [2, 3])).toEqual([
      { finding: 2, settles: "fix", grounds: "One line." },
      { finding: 3, settles: "follow-up", grounds: "It needs a stored field." },
    ]);
  });

  it("takes the cost of a finding sent on in one word, and none where the block says no word of the list or none, or fixes the finding, and refuses none of those, but `exposes` in any spelling, since a mark that is missed posts the finding (#2015 H5, S17, #2088)", () => {
    const costs = (block: string): unknown => weighingOf(block, [2]).map((each) => ("costs" in each ? each.costs : "none"));
    for (const word of ["loses", "stops", "misstates", "exposes", "convenience", "unsettled"]) expect(costs(settlementBlock(2, "follow-up", "It needs a stored field.", word)), word).toEqual([word]);
    for (const other of ["minor", "`loses`", "loses, stops", "Convenience"]) expect(costs(settlementBlock(2, "follow-up", "It needs a stored field.", other)), other).toEqual(["none"]);
    expect(costs(settlementBlock(2, "follow-up"))).toEqual(["none"]);
    for (const settles of ["follow-up", "fix"]) for (const other of ["costs:", "costs: ", "costs: loses\ncosts: loses", "costs: loses\ncosts: convenience"]) expect(costs(settlementBlock(2, settles, "One line.", "loses").replace("costs: loses", other)), `${settles} ${other}`).toEqual(["none"]);
    for (const exposes of ["`exposes`", "Exposes", "exposes, loses", "exposure", "loses\ncosts: exposes"]) expect(costs(settlementBlock(2, "follow-up", "It needs a stored field.", exposes)), exposes).toEqual(["exposes"]);
    for (const fixed of ["loses", "exposes"]) expect(costs(settlementBlock(2, "fix", "One line.", fixed))).toEqual(["none"]);
  });

  it("refuses another value, a finding the prompt does not ask, a finding named twice and an asked finding with no block, naming the finding (S7)", () => {
    for (const value of ["defer", "reject", "keep"]) expect(refused(settlementBlock(2, value), [2])).toBe(`its answer weighs finding 2 as \`${value}\`, and a finding is weighed as \`fix\` or \`follow-up\``);
    expect(refused(`${settlementBlock(2, "fix")}\n${settlementBlock(1, "fix")}`, [2])).toBe("its answer weighs finding 1, and its prompt asks it to weigh finding 2 alone");
    expect(refused(`${settlementBlock(2, "fix")}\n${settlementBlock(2, "follow-up")}`, [2, 3])).toBe("its answer weighs finding 2 twice");
    expect(refused(settlementBlock(2, "fix"), [2, 3, 4])).toBe("its answer weighs no findings 3 and 4: no `aicd` block of it opens with `settles: 3 `");
  });
});

describe("the decision of a weighing (H3)", () => {
  const weighed: Settled[] = [
    { finding: 1, settles: "fix", grounds: "One line." },
    { finding: 2, settles: "follow-up", grounds: "It needs a stored field; an earlier build reads the file." },
  ];
  const block = { id: 4, kind: "route" as const, decided: weighingDecided(3, weighed), grounds: settlementGrounds(3, weighed) };

  it("is read back with each finding's value and grounds, and is no settlement and no other judgment, so an earlier build and every reader of those takes it for a decision alone (S6, S11)", () => {
    expect(block.decided).toBe("Round 3's open `should` findings are weighed: round-3#1 fix and round-3#2 follow-up.");
    expect(weighingsOf([block])).toEqual([{ id: 4, round: 3, settled: weighed }]);
    expect([settlementsOf([block]), convergedOf([block], true), convergedOf([block], false), foldsOf([block])]).toEqual([[], [], [], []]);
    // A settlement is no weighing, nor is a sentence that gives a finding a value no weighing answers, nor another kind.
    expect(weighingsOf([{ ...block, decided: "Round 3's open findings are settled: round-3#1 fix." }, { ...block, decided: block.decided.replace("follow-up", "defer") }, { ...block, kind: "scope" }])).toEqual([]);
  });

  it("stands only where the round's record closes each finding it sent on to its decision, which an earlier build reads as closed (S7, S11)", () => {
    const text = linedRecord(HEADING(3), TARGET, [1, 2], { should: [1, 2] });
    const [weighing] = weighingsOf([block]);
    const closed = round(3, withSettlementCloses(text, weighed, "the weighing's")(4)).findings;
    expect(closed.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null, close?.answer ?? null])).toEqual([
      [1, null, null, null],
      [2, "deferred", "decision 4", "It needs a stored field; an earlier build reads the file."],
    ]);
    expect(settlementStands(weighing!, closed)).toBe(true);
    expect(settlementStands(weighing!, round(3, text).findings)).toBe(false);
  });
});
