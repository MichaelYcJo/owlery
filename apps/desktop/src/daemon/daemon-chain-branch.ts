// The branch a chain's stage commits on, which the chain's start, the
// chain's run and the pull request's stage read, with the sentence that says
// why no chain runs on a work item with no branch yet. It reads no state of
// the daemon.
import { ChainStop } from "./chain/says";
import type { StoredWorkItem } from "./repositories";

/** Why a chain does not start on a work item with no branch yet, and why one stops where it meets one: a chain's records are committed on the work item's branch. */
export const NO_BRANCH_FOR_CHAIN = "The work item has no branch yet. Owlery makes one at the first commit in its worktree, or when it is renamed.";

/** The branch a chain's stage commits on. It throws a `ChainStop` with `NO_BRANCH_FOR_CHAIN` where the work item has none, which stops the chain. */
export function chainBranch(item: Pick<StoredWorkItem, "branch">): string {
  if (item.branch === null) throw new ChainStop(NO_BRANCH_FOR_CHAIN);
  return item.branch;
}
