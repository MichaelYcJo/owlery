// The step Owlery leaves the person beside a decision whose reversal the fix
// pass that got it did not carry out (`daemon/chain/reversal-answers.ts`).
// It is told by what its `grounds:` line opens with and by nothing else, so
// the daemon, the window and any later build read the same step. An action a
// role leaves whose grounds would open so is given words of Owlery's in front
// (`daemon/chain/answers.ts#leftStepsOf`).
//
// Beside it stands which decisions a person can reverse, which the window
// offers "Reverse" by and the daemon's writer takes a reversal by.
import type { DecisionState, LeftStep } from "./protocol-decisions";

/** The `grounds:` line of the step beside the returned decision of that id: the opening that names the decision first, then why its reversal was not carried out. */
export function returnedGrounds(id: number, why: string): string {
  return `On the reversal of decision ${String(id)}: ${why}`;
}

/** The id of the decision a `grounds:` line names as that step's does, or null where it opens otherwise. */
export function returnedOf(grounds: string): number | null {
  const id = /^On the reversal of decision ([1-9][0-9]*): /u.exec(grounds)?.[1];
  return id === undefined ? null : Number(id);
}

/** Whether a `grounds:` line opens as that step's does, for any decision. */
export function opensReturned(grounds: string): boolean {
  return returnedOf(grounds) !== null;
}

/** The step of the returned decision of that id among a record's steps: the newest one that names it, since a decision a pass returned again has a step from each time, or undefined where none does. */
export function returnedStepOf<S extends Pick<LeftStep, "grounds">>(steps: readonly S[], id: number): S | undefined {
  return steps.findLast(({ grounds }) => returnedOf(grounds) === id);
}

/** Whether a person can reverse a decision that stands so: one that stands as made, and one whose reversal the fix pass did not carry out, which they say again in other words. */
export function reversible(state: DecisionState): boolean {
  return state === "decided" || state === "returned";
}
