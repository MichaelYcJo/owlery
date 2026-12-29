// Which step left for the person holds a finding, and of which kind: one that
// files an issue, or one that keeps a finding in the work item's list; and
// which one asks a question that nothing ruled on. Each
// kind is told by what the step's `does:` opens with, whoever left it, so a
// step reads the same from the daemon, the window and any later build. An
// action a role leaves in its answer (`chain/answers.ts#leftStepsOf`) or by a
// ruling (`chain/judgments.ts#rulingsOf`) is given words of Owlery's in front
// where it would open so. The step that files the follow-up issues of a
// review round is `filing-step.ts`'s, and is one that files an issue here.
import { isFilingStep } from "./filing-step";
import type { LeftStep } from "./protocol-decisions";

/** What the `does:` opens with of a step that files an issue for a finding a stage met outside its work item. */
export const FILES_OUTSIDE_OPENS = "File an issue for a finding outside this work: ";

/** What the `does:` opens with of every step that keeps a finding in the work item's list. */
export const KEPT_OPENS = "Kept in the list, ";

/** What the `does:` opens with of a step that keeps in the list a finding a stage met outside its work item. */
export const KEPT_OUTSIDE_OPENS = `${KEPT_OPENS}a finding outside this work: `;

/** What the `does:` opens with of the step Owlery leaves over a question a stage asked that nothing ruled on before the work merged (`daemon/unruled-questions.ts`), which goes on with the question. */
export const UNRULED_OPENS = "Answer a question nothing ruled on: ";

/** What the `grounds:` line opens with, before the run's number, of a ruling on an inspector's question (`daemon/chain/inspector-ruling.ts`) and of the step Owlery leaves over one. */
export const INSPECTOR_ASKED = "On the inspector's question of run ";

/** Whether a step is that one, by `owlery`, left or taken. It holds no finding. */
export function asksUnruled(step: Pick<LeftStep, "does" | "by">): boolean {
  return step.by === "owlery" && step.does.startsWith(UNRULED_OPENS);
}

/** Whether a step is that one over the question of an inspector's verdict, which stands in `inspection.md` and which no settle asks. */
export function asksInspectors(step: Pick<LeftStep, "does" | "by" | "grounds">): boolean {
  return asksUnruled(step) && step.grounds.startsWith(INSPECTOR_ASKED);
}

/** Whether a step files an issue: the step that files a round's follow-up issues, or one for a finding met outside the work item, left or taken. */
export function filesIssue(step: Pick<LeftStep, "does" | "by">): boolean {
  return isFilingStep(step) || step.does.startsWith(FILES_OUTSIDE_OPENS);
}

/** Whether a step keeps a finding in the work item's list and files nothing, left or taken. */
export function isKeptFinding(step: Pick<LeftStep, "does">): boolean {
  return step.does.startsWith(KEPT_OPENS);
}

/** Whether a step holds a finding, of either kind, left or taken. No merge the person delegated waits for one: what becomes of the finding changes nothing of the pull request. */
export function isFindingStep(step: Pick<LeftStep, "does" | "by">): boolean {
  return filesIssue(step) || isKeptFinding(step);
}

/** Whether a step is one that a merge the person delegated waits for: left, and none that holds a finding (`isFindingStep`). */
export function holdingStep(step: Pick<LeftStep, "does" | "by" | "state">): boolean {
  return step.state === "left" && !isFindingStep(step);
}
