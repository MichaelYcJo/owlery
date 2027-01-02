// Which patterns of the branches a person merges match no branch now, a
// subject of its own (#2080), and what a person reads of them: at a Save of
// the patterns, which the daemon answers (`daemon/idle-merges.ts`), and as a
// repository's settings open (`renderer/view/settings.ts#idleMergesHint`).
// The two judge by this file's one rule, over the branches of a plan
// (`protocol.ts`, `workItemPlan`), which both read of the clone and never of
// GitHub: a remote's branch is known as of the clone's last fetch. So the
// words speak of this clone. They first say what a mistyped pattern lets
// through, call no pattern mistyped themselves, and then say to leave one that
// matches a branch GitHub holds and the clone does not, or one still to come.
import { branchOf, DEFAULT_BRANCH_PATTERN, matchesBranch } from "./protocol-route";

/** The branches of a clone as a plan names them: the local ones, the remotes' ones as `<remote>/<branch>`, and the default branch or null where the clone names none. */
export interface ClonesBranches {
  localBases: readonly string[];
  remoteBases: readonly string[];
  defaultBranch: string | null;
}

/**
 * The patterns, in their order, that match none of the clone's branches by
 * `protocol-route.ts#matchesBranch`, which a merge goes by: a local branch
 * by its name, and a remote's branch without its remote's name.
 * `~DEFAULT_BRANCH` is never among them, since a repository has a default
 * branch whether or not the clone names it.
 */
export function idleMergePatterns(patterns: readonly string[], { localBases, remoteBases, defaultBranch }: ClonesBranches): string[] {
  const names = [...localBases, ...remoteBases.map((base) => branchOf(base, true))];
  return patterns.filter((pattern) => pattern !== DEFAULT_BRANCH_PATTERN && !names.some((name) => matchesBranch(name, pattern, defaultBranch)));
}

/** What a person reads of the patterns `idleMergePatterns` gave, each on a line of its own between quotation marks, or undefined where it gave none. */
export function idleMergesSay(idle: readonly string[]): string | undefined {
  if (idle.length === 0) return undefined;
  const [these, it] = idle.length === 1 ? ["this pattern", "it"] : ["these patterns", "one"];
  return [
    `No branch of this clone matches ${these} of "Branches you merge" now:`,
    ...idle.map((pattern) => `"${pattern}"`),
    `If you mistyped ${it}, it does not stop Owlery from merging a work item's pull request into the branch you meant to keep. If ${it} matches a branch still to come, or a branch on GitHub that this clone has not fetched, leave it: Owlery merges no work item's pull request into that branch.`,
  ].join("\n");
}
