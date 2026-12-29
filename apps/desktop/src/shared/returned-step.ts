// The step Owlery leaves the person beside a decision whose reversal the fix
// pass that got it did not carry out (`daemon/chain/reversal-answers.ts`).
// It is told by what its `grounds:` line opens with and by nothing else, so
// the daemon, the window and any later build read the same step. An action a
// role leaves whose grounds would open so is given words of Owlery's in front
// (`daemon/chain/answers.ts#leftStepsOf`).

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
