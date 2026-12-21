// The sentence a merge of Owlery's held on the check a repository names in
// `Test runner` carries (docs/aicd.md, *The inspection and its check*): the
// daemon's merge stores it with the pull request
// (`daemon/chain/pull-request.ts#mergeOwed`). It is shared, so whatever else
// refuses a merge for that check says the same words.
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
