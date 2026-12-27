// layer: logic
import { describe, expect, it } from "vitest";
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import type { Settled } from "../src/daemon/chain/step";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { closingLeft } from "../src/daemon/judgment-left";
import { type SettlementGiven, settlementRecord, weighingRecord } from "../src/daemon/judgment-records";
import { isFilingStep } from "../src/shared/filing-step";

/** The step that files a round's follow-up issues, in the wording of the builds before the weighing of issue #1790. */
const EARLIER = { does: "File one follow-up issue for each open `should` the settlement of round 2 sent to one: round-2#1.", how: "For the finding, file an issue.", grounds: "Filing an issue leaves the machine.", by: "owlery" };

describe("which step left for the person files follow-up issues", () => {
  it("is the step a weighing and a settlement leave, as the record holds it once written, and the one an earlier build wrote, left and taken alike (#1790 S9 to S11)", () => {
    const given: SettlementGiven = { directory: "/w/agentory/threads/1-a", inside: "agentory/threads/1-a", round: 2, settled: [{ finding: 1, settles: "follow-up", grounds: "Its fix changes a format." }], by: "orchestrator", findings: [{ number: 1, heading: "The reader takes any version" }], branch: "feature", blob: "0123456789ab" };
    for (const record of [weighingRecord(given), settlementRecord(given)]) {
      const step = record.writes.flatMap((write) => (write.is === "step" ? [write.step] : []))[0];
      if (step === undefined) throw new Error("the record leaves no step");
      expect(readDecisionRecord(withStep("", step)).steps.map(isFilingStep)).toEqual([true]);
    }
    expect(readDecisionRecord(withStep("", EARLIER)).steps.map(isFilingStep)).toEqual([true]);
  });

  it("is the one step of a judgment an earlier build wrote, whose decision says no cost: it is found as its own, and no step that keeps a finding is owed beside it (#2015 S19)", () => {
    const settled: Settled[] = [{ finding: 1, settles: "follow-up", grounds: "Its fix changes a format." }, { finding: 2, settles: "follow-up", grounds: "So does this." }];
    const findings = [{ number: 1, heading: "The reader takes any version" }, { number: 2, heading: "The writer writes any" }];
    const given: SettlementGiven = { directory: "/w/agentory/threads/1-a", inside: "agentory/threads/1-a", round: 2, settled, by: "orchestrator", findings, branch: "feature", blob: "0123456789ab" };
    const decision = { kind: "route" as const, decided: weighingDecided(2, settled), grounds: "On round 2's record at blob 0123456789ab: round-2#1: Its fix changes a format.; round-2#2: So does this.", by: "orchestrator" };
    // The words of the build before the sorting, for the same two findings.
    const step = { does: "File one follow-up issue for each open `should` of round 2 that goes to one: round-2#1 and round-2#2.", how: 'For each finding, file an issue in the repository from its section of `agentory/threads/1-a/trail/rounds/round-2.md` on the branch `feature`, which the issue names, and which stands on the base once the pull request merged, with the finding\'s heading as its title: round-2#1, "The reader takes any version"; round-2#2, "The writer writes any". Then mark this step taken.', grounds: "An open `should` goes to a follow-up issue where its fix is not small.", by: "owlery" };
    const text = withStep(withDecision("", decision), step);
    const left = closingLeft(text, { what: "weighing", round: 2, blob: "0123456789ab", findings: [1, 2], admits: () => true });
    expect(left).toEqual({ id: 1, by: "orchestrator", settled });
    expect(weighingRecord({ ...given, settled: left!.settled, left: { text, decision: left!.id } }).writes.map(({ is, found }) => [is, found])).toEqual([["decision", 1], ["step", 2]]);
  });

  it("is no step another party left in the same words, and no other step of Owlery's", () => {
    expect(isFilingStep({ ...EARLIER, by: "crafter" })).toBe(false);
    expect(isFilingStep({ ...EARLIER, by: null })).toBe(false);
    expect(isFilingStep({ ...EARLIER, does: "Publish the page." })).toBe(false);
  });
});
