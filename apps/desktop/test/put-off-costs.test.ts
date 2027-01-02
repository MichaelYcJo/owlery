// layer: logic
// What a `should` finding Owlery put off with nothing left to judge of it
// costs a person (`src/daemon/chain/put-off-costs.ts`): the prompt that asks
// the orchestrator for that alone, and the reading of its answer. The costs a
// weighing's and a settlement's own answer hold stand in
// `should-weighing.test.ts` and `chain-settlement.test.ts`, the steps they
// are sorted into in `chain-settlement.test.ts`, and the daemon's run of the
// question in `chain-judgments.test.ts`. No case starts a process.
import { describe, expect, it } from "vitest";
import { costed, costsPrompt } from "../src/daemon/chain/put-off-costs";
import { followUpSettled } from "../src/daemon/chain/settlement";
import { givenCosts, givenQuestions, givenSettlement, givenWeighing, judges, settlementBlock } from "./chain-roles";
import { DIRECTORY, NAME } from "./chain-work-item";

const PUT_OFF = followUpSettled([2, 3]);

describe("the prompt that asks the cost of what Owlery put off, and nothing else (#2015 S16)", () => {
  const given = { round: 2, worktree: "/repos/owlery-wt-2", directory: DIRECTORY, putOff: [2, 3], settles: false, decisions: true };

  it("gives the round, the findings, the records to read, why each was put off and the form of the answer, which offers `follow-up` alone, and is no weighing's, no settlement's and asks no question", () => {
    const { shown } = costsPrompt(given);
    expect(shown.split("\n")).toEqual([
      `The cost of what Owlery put off after review round 2 of the work item \`${NAME}\`, in its worktree \`/repos/owlery-wt-2\`. Every path below is from that worktree's top.`,
      "",
      `- The work item's directory: \`${DIRECTORY}\``,
      `- The round's record: \`${DIRECTORY}/trail/rounds/round-2.md\`, whose open \`should\` findings Owlery put off are 2 and 3`,
      `- The frame and the phase records, where they stand: \`${DIRECTORY}/frame/\`, \`${DIRECTORY}/trail/phases/\``,
      `- The decisions and the answers to hold to: \`${DIRECTORY}/decisions.md\``,
      "",
      "The round leaves no other finding open, and the work item's route takes no inspection, so every fix would owe a review round. So Owlery put each off as `follow-up` itself, and no fix pass takes them.",
      "",
      "Say from the code what each costs. Your answer holds one `aicd` block for each finding, written so:",
      "",
      "```aicd",
      "settles: <the finding's number> follow-up",
      "grounds: <on one line: what happens to that person, and where the code shows it>",
      "costs: <what the finding costs a person who meets it as it stands, in one word as contract rule 25 says them: loses, stops, misstates, exposes, convenience or unsettled>",
      "```",
      "",
      "A `met:` block for each finding you met outside the work item may stand beside them (contract rule 25).",
      "",
      "Owlery records what it put off as one decision made without asking, closes each finding `deferred decision <id>` in the round's record, and leaves the person one step that files an issue for each, but for those that cost a `convenience`, which a step of their own keeps in the work item's list. Write no file and run no command: read the files of that worktree.",
      "",
    ]);
    expect(givenCosts(shown)).toEqual({ round: 2, putOff: [2, 3] });
    expect([givenWeighing(shown), givenSettlement(shown), givenQuestions(shown)]).toEqual([null, null, 0]);
  });

  it("says after a settlement that the rounds have stopped, and names one finding as one and no record of decisions where none stands", () => {
    const { shown } = costsPrompt({ ...given, putOff: [3], settles: true, decisions: false });
    expect(shown).toContain("whose open `should` finding Owlery put off is 3\n");
    expect(shown).toContain("\nThe round leaves no other finding open, and the rounds have stopped fixing every finding. So Owlery put it off as `follow-up` itself, and no fix pass takes it.\n\nSay from the code what it costs. ");
    expect(shown).not.toContain("decisions.md");
  });
});

describe("the reading of its answer (#2015 H5, S17)", () => {
  it("gives each finding the cost its block says, and leaves one it says nothing of as Owlery put it off, so an answer that says no cost at all refuses nothing", () => {
    expect(costed(`I read it.\n\n${settlementBlock(3, "follow-up", "The list is slow.", "convenience")}`, PUT_OFF)).toEqual([PUT_OFF[0], { ...PUT_OFF[1], costs: "convenience", costsWhy: "The list is slow." }]);
    expect(costed("I could not read the round.", PUT_OFF)).toEqual(PUT_OFF);
    // The test's orchestrator answers the prompt so.
    expect(costed(judges(costsPrompt({ round: 2, worktree: "/w", directory: DIRECTORY, putOff: [2, 3], settles: true, decisions: false }).shown), PUT_OFF).map(({ costs }) => costs)).toEqual(["stops", "stops"]);
  });

  it("reads the cost of a finding whose block stands in a list, as an orchestrator that numbers its findings writes it (#2059 S1)", () => {
    const three = settlementBlock(3, "follow-up", "The list is slow.", "convenience");
    expect(costed(`1. Finding 3:\n\n   ${three.trimEnd().replaceAll("\n", "\n   ")}\n`, PUT_OFF)).toEqual([PUT_OFF[0], { ...PUT_OFF[1], costs: "convenience", costsWhy: "The list is slow." }]);
  });

  it("reads a cost it cannot read as one nobody said, and keeps each other finding's: a block of another finding or of another value, a finding two blocks name, and a block the reader refuses", () => {
    const three = settlementBlock(3, "follow-up", "The list is slow.", "convenience");
    const block = settlementBlock(2, "follow-up", "One.", "loses");
    for (const other of [settlementBlock(1, "follow-up", "One.", "loses"), settlementBlock(2, "fix", "One line.", "loses"), `${block}\n${block}`, `${block}\n${settlementBlock(2, "follow-up", "Two.")}`, block.replace("grounds: One.\n", ""), block.replace("costs: loses", "costs: loses\ncosts: loses")]) {
      expect(costed(`${other}\n${three}`, PUT_OFF).map(({ costs }) => costs), other).toEqual([undefined, "convenience"]);
    }
  });

  it("reads `exposes` where any block that puts the finding off says it at or below its `costs:` line, in any spelling, one of two that name the finding and one the reader refuses among them, since a mark that is missed posts the finding (#2088)", () => {
    const block = settlementBlock(2, "follow-up", "One.", "exposes");
    const loses = settlementBlock(2, "follow-up", "Two.", "loses");
    for (const answer of [block, block.replace("costs: exposes", "costs: `Exposes`"), `${loses}\n${block}`, `${block}\n${loses}`, block.replace("grounds: One.\n", ""), `${loses}\n${block.replace("grounds: One.\n", "")}`, block.replace("costs: exposes", "costs:\n  exposes")]) expect(costed(answer, PUT_OFF).map(({ costs }) => costs), answer).toEqual(["exposes", undefined]);
    for (const answer of [block, `${loses}\n${block}`]) expect(costed(answer, PUT_OFF)[0], answer).toEqual({ ...PUT_OFF[0], costs: "exposes", costsWhy: "One." });
    // The word in the grounds alone, and a block that fixes the finding, mark nothing.
    for (const answer of [settlementBlock(2, "follow-up", "It exposes nothing.").replace("grounds: ", "note: "), settlementBlock(2, "fix", "One.", "exposes")]) expect(costed(answer, PUT_OFF).map(({ costs }) => costs), answer).toEqual([undefined, undefined]);
    // Nor does it in the grounds below another cost, whose line ends where the next key opens (round 58).
    const above = (word: string): string => `\`\`\`aicd\nsettles: 2 follow-up\ncosts: ${word}\ngrounds: The menu exposes no shortcut.\n\`\`\`\n`;
    expect(costed(above("convenience"), PUT_OFF)[0]).toEqual({ ...PUT_OFF[0], costs: "convenience", costsWhy: "The menu exposes no shortcut." });
    for (const answer of [above("exposes"), above("loses,\n  exposes"), above("loses").replace("shortcut.", "shortcut.\ncosts: exposes")]) expect(costed(answer, PUT_OFF)[0]?.costs, answer).toBe("exposes");
  });
});
