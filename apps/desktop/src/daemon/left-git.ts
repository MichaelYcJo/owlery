// The git a daemon that ended left running in a work item's worktree. A commit
// of Owlery's runs in a process group of its own, with each program git starts
// at it, such as one that signs it (`bounded-git.ts#commitRunner`), so where
// the daemon's process is killed that git runs on, and holds the worktree's
// index by its lock until that program ends. A commit made meanwhile is
// refused, whichever it is, so the chain's run
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) waits for the lock to go
// before it commits anything in a turn. This module reads the lock and removes
// none: a lock whose git is gone is the person's to remove.
import { existsSync } from "node:fs";
import type { Chain } from "../shared/protocol-chain";
import { COMMIT_LIMIT_MS, type CommitBounds } from "./bounded-git";
import { ChainStop, gitLockedSays, gitWaitSays } from "./chain/says";
import type { Held } from "./repositories";
import type { InTurn } from "./stage-commit";
import { gitIn } from "./worktree-git";

/** How long, in milliseconds, the wait lets pass between two looks at the lock. */
const LOOK_MS = 200;

/** What the wait takes of the daemon, each by name. */
export interface LeftGitActs {
  /** Whether the daemon closed. */
  closed: () => boolean;
  /** Why nothing can run in the work item now, or null (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: (workItemId: number) => string | null;
  /** The bounds of one commit, whose limit bounds the wait. */
  commitBounds: () => CommitBounds;
  turnOf: (item: Held["item"]) => InTurn;
  /** The work item's chain as the store holds it now. */
  chainOf: (workItemId: number) => Chain | null | undefined;
  chainSet: (workItemId: number, chain: Chain) => void;
}

/**
 * Waits while another git holds the index of the work item's worktree by the
 * `index.lock` of its git folder, and gives whether it waited, so the turn
 * then reads what that git left. Each look is taken in the worktree's turn,
 * so no commit of this daemon's own is waited for, and the turn is let go
 * between two looks. From the second look that finds the lock the chain says
 * that it waits, and it says again what it said before once the lock is gone:
 * a git that only refreshes the index holds it for less than that. It ends at
 * the next look where the daemon closed or nothing can run in the work item
 * any more, which the turn then reads. Where the lock stands for longer than
 * the limit of one commit, counted from the first look that found it, it
 * throws a `ChainStop` that names it. Where git names no path for the lock
 * nothing is waited for.
 */
export async function leftGitEnds({ item }: Held, acts: LeftGitActs): Promise<boolean> {
  const { failed, printed } = await gitIn(item.worktree, ["rev-parse", "--path-format=absolute", "--git-path", "index.lock"]);
  const [lock] = printed;
  if (failed || lock === undefined) return false;
  const limitMs = acts.commitBounds().limitMs ?? COMMIT_LIMIT_MS;
  const says = (said: string): string | undefined => {
    const chain = acts.chainOf(item.id);
    if (chain && chain.says !== said) acts.chainSet(item.id, { ...chain, says: said });
    return chain?.says;
  };
  let since: number | null = null;
  let before: string | undefined;
  while (await acts.turnOf(item)(() => Promise.resolve(existsSync(lock)))) {
    if (acts.closed() || acts.whyNoRun(item.id) !== null) return true;
    if (since === null) since = Date.now();
    else before ??= says(gitWaitSays(lock));
    if (Date.now() - since > limitMs) throw new ChainStop(gitLockedSays(lock, limitMs / 1000));
    await new Promise((resolve) => setTimeout(resolve, LOOK_MS));
  }
  if (before !== undefined && !acts.closed()) says(before);
  return since !== null;
}
