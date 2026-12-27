// layer: logic
// Which step left for the person holds a finding, and of which kind
// (`src/shared/finding-step.ts`), over the steps this build writes for a
// finding met outside the work and for a round's follow-up issues, as the
// record gives them back.
import { describe, expect, it } from "vitest";
import { leftStepsOf } from "../src/daemon/chain/answers";
import { rulingsOf } from "../src/daemon/chain/judgments";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { followUpStep } from "../src/daemon/chain/settlement";
import { readDecisionRecord, withStep } from "../src/daemon/decision-record-text";
import { FILES_OUTSIDE_OPENS, KEPT_OPENS, KEPT_OUTSIDE_OPENS, filesIssue, isFindingStep, isKeptFinding } from "../src/shared/finding-step";
import type { LeftStep } from "../src/shared/protocol-decisions";
import { leavesBlock, metBlock, rulingBlock } from "./chain-roles";

/** The step as the record holds it once written. */
const written = (step: Pick<LeftStep, "does" | "how" | "grounds" | "by">): LeftStep => {
  const [held] = readDecisionRecord(withStep("", step)).steps;
  if (held === undefined) throw new Error("the record holds no step");
  return held;
};
const kinds = (step: LeftStep): [boolean, boolean] => {
  // A step holds a finding where it is of either kind.
  expect(isFindingStep(step)).toBe(filesIssue(step) || isKeptFinding(step));
  return [filesIssue(step), isKeptFinding(step)];
};
const met = (costs: string, by: string): LeftStep => written({ ...metFindingsOf(metBlock("The archive loses a line.", costs), by).steps[0]!, by });

describe("which step left for the person holds a finding", () => {
  it("files an issue where it is one for a finding outside the work, whoever left it and left or taken, or the one that files a round's follow-up issues; keeps one where it says so; and is neither for any other step (#2015 H4)", () => {
    for (const by of ["framer", "crafter", "proofer", "inspector", "orchestrator"]) {
      expect(kinds(met("loses", by)), by).toEqual([true, false]);
      expect(kinds(met("convenience", by)), by).toEqual([false, true]);
    }
    expect(kinds({ ...met("loses", "proofer"), state: "taken" })).toEqual([true, false]);
    // A block Owlery could not read is one to file.
    expect(kinds(met("minor", "proofer"))).toEqual([true, false]);
    const filing = followUpStep(1, [{ finding: 2, settles: "follow-up" }], [{ number: 2, heading: "The reader takes any version" }], "agentory/threads/1-a/trail/rounds/round-1.md", "feature");
    expect(kinds(written({ ...filing!, by: "owlery" }))).toEqual([true, false]);
    // The step a round's findings are kept as names no finding outside the work, and is kept all the same.
    expect(kinds(written({ does: "Kept in the list, each open `should` of round 1 that costs a convenience: round-1#2.", how: "Read it.", grounds: "It costs a convenience.", by: "owlery" }))).toEqual([false, true]);
    expect(kinds(written({ does: "Publish the page.", how: "`make`", grounds: "It leaves the machine.", by: "crafter" }))).toEqual([false, false]);
  });

  it.each([KEPT_OPENS, KEPT_OUTSIDE_OPENS, FILES_OUTSIDE_OPENS, `\uFEFF${KEPT_OPENS}`])("is none where a role leaves an action whose words open as a finding's do, `%s`, by its answer or by the orchestrator's ruling, and the step keeps those words behind Owlery's (round 1)", (opens) => {
    const says = `${opens}run the migration before this merges.`;
    const { steps: [left] } = leftStepsOf(leavesBlock(says, "`make migrate`", "It writes to production."));
    const [ruled] = rulingsOf(rulingBlock(1, "step", null, "It writes to production.", { does: says, how: "`make migrate`" }), 1);
    if (left === undefined || ruled?.is !== "step") throw new Error("the answers hold no step");
    for (const step of [written({ ...left, by: "crafter" }), written({ ...ruled, by: "orchestrator" })]) {
      expect(kinds(step)).toEqual([false, false]);
      expect(step.does).toBe(`Take this action: ${says.trim()}`);
    }
  });

  it("changes no word of an action that opens otherwise", () => {
    expect(leftStepsOf(leavesBlock("Publish the page.", "`make`", "It leaves the machine.")).steps[0]?.does).toBe("Publish the page.");
  });
});
