// The words on the check a repository names in `Test runner` (docs/aicd.md,
// *The inspection and its check*). The sentence of a merge held on it is one
// for the daemon's merge, which stores it with the pull request
// (`daemon/chain/pull-request.ts#mergeOwed`), and for a person's, whose button
// shows it and whose press answers with it (`merge-offer.ts#mergeOffer`). The
// inspection sheet and the body of a pull request name the check beside what
// they say of the broad gate.
import { asCode } from "./code-span";
import type { TestRunnerCheck } from "./protocol-github";

/** What each state of the named check says of it at the head, in the middle of `testRunnerHeldSays`'s sentence. */
const STATE_SAYS: Record<Exclude<TestRunnerCheck["state"], "passed">, string> = {
  absent: "GitHub lists no check of that name there",
  failed: "it failed there, or was cancelled or timed out",
  pending: "it has not ended there",
  neutral: "it concluded neutral there, which is no pass",
  skipped: "it was skipped there, which is no pass",
};

/** Why Owlery does not merge a pull request whose named check is in the state given, any but `passed`: it names the check and says its state at the head. */
export function testRunnerHeldSays(name: string, state: Exclude<TestRunnerCheck["state"], "passed">): string {
  return `The repository names the check ${name} as its \`Test runner\`, and Owlery merges only where that check passed on the pull request's head: ${STATE_SAYS[state]}.`;
}

/** What the row `Test runner` of the inspection's record on the inspection sheet says: the check by its name, and where it runs. */
export function testRunnerRow(name: string): string {
  return `${asCode(name)}, which runs the suite on the pull request's head`;
}

/** The line of the inspection section of a pull request's body that names the check: a paragraph of its own, which opens with a word, so no name makes it a marker line, a fence or a field of the verdict block above it. */
export function testRunnerBodySays(name: string): string {
  return `The check ${asCode(name)} runs the suite on this pull request's head commit, as the repository's key \`Test runner\` names it.`;
}
