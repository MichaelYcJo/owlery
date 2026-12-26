// Which step left for the person is a filing step: the one Owlery leaves
// where a weighing or a settlement sends a review round's open `should`
// findings to follow-up issues (`daemon/chain/settlement.ts#followUpStep`),
// whose issues the person files. It is one of the steps that hold a finding,
// which `finding-step.ts` tells for the daemon and the window.
import type { LeftStep } from "./protocol-decisions";

/** What a filing step's `does:` opens with, in the wording of any build: a build that words the rest otherwise still reads another build's step. */
export const FILING_STEP_OPENS = "File one follow-up issue for each open `should`";

/** Whether a step left for the person is a filing step: one by `owlery` whose `does:` opens with `FILING_STEP_OPENS`, whether it stands left or taken. A step a stage or the orchestrator left is none, whatever it says. */
export function isFilingStep(step: Pick<LeftStep, "does" | "by">): boolean {
  return step.by === "owlery" && step.does.startsWith(FILING_STEP_OPENS);
}
