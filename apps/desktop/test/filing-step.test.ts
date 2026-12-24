// layer: logic
import { describe, expect, it } from "vitest";
import { readDecisionRecord, withStep } from "../src/daemon/decision-record-text";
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

  it("is no step another party left in the same words, and no other step of Owlery's", () => {
    expect(isFilingStep({ ...EARLIER, by: "crafter" })).toBe(false);
    expect(isFilingStep({ ...EARLIER, by: null })).toBe(false);
    expect(isFilingStep({ ...EARLIER, does: "Publish the page." })).toBe(false);
  });
});
