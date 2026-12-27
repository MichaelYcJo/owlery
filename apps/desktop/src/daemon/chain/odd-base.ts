// A base branch whose name a record's `target:` line does not take
// (`record-blocks.ts#ROUND_BASE`), such as `release/1.0+rc`. The line names a
// commit in that name's place, and git reads the branch against the base
// branch where it stands, as it reads one the line takes. Every reader of a
// recorded base asks `readFor` which of the two git takes.
import type { BaseReads } from "../commit-reads";
import { ROUND_BASE } from "../record-blocks";

/** The first of the bases a caller holds whose name the `target:` line does not take, or null where it takes each. */
export function oddOf(stored: readonly (string | null)[]): string | null {
  return stored.find((name) => name !== null && !ROUND_BASE.test(name)) ?? null;
}

/**
 * What git reads a branch against where round 1's record names the base
 * `recorded`: `recorded` itself, but the odd name among `stored`, the bases
 * the caller holds (`oddOf`), where `recorded` is a commit's id and a base
 * branch of that name stands (`worktree-bases.ts#baseRef`) and is or holds the
 * commit. So a record that names a branch or a tag rules, and so does a
 * commit the odd branch does not hold, as after that branch was rewritten.
 * A commit of another base that the odd branch holds too is read as its
 * stand-in, since the record cannot name an odd branch. Git is asked only
 * where the caller holds an odd name.
 */
export async function readFor(reads: BaseReads, recorded: string, stored: readonly (string | null)[]): Promise<string> {
  const odd = oddOf(stored);
  if (odd === null) return recorded;
  const commit = await reads.commitNamed(recorded);
  if (commit === null || !commit.startsWith(recorded) || (await reads.baseRef(odd)) === null) return recorded;
  return (await reads.holdsCommit(odd, commit)) ? odd : recorded;
}
