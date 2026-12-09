// Whether Owlery merges a work item's pull request into a base, decided from
// what the repositories' subject (`daemon-repositories.ts#RepositoriesSubject.mergeBase`)
// reads: the base asked, the bases and the default branch the form's plan
// reads from the clone (`worktrees.ts#planWorktree`), and the patterns of the
// branches the person merges in the repository's settings. The subject keeps
// each read of git and of the store, and their order, and throws what
// `mergeIntoBase` throws; nothing here reads git, a file or the store.
import { DESTINATION_LABELS, matchesBranch, mergesInto } from "../shared/protocol-route";

/** What the form's plan read of a repository that the merge reads, each as `worktrees.ts#WorktreePlan` holds it. */
export interface MergePlan {
  defaultBase: string | null;
  localBases: readonly string[];
  remoteBases: readonly string[];
  defaultBranch: string | null;
}

/**
 * Refuses a merge of the work item's pull request where `mergesInto`
 * refuses the base it goes into, read against the patterns and the clone's
 * default branch, as the form's plan reads them. `asked` is the base a
 * creation names, or undefined for the repository's default base, or the
 * work item's stored base, or null where it stores none. A base is the
 * remote's where the plan lists it among the remotes' branches and not among
 * the local ones, and it is then read without its remote's name. The
 * sentence names the base and says which part of the rule refused it: no
 * base, a pattern of the branches the person merges, a default branch Owlery
 * cannot tell, or the default branch itself, which the patterns may leave
 * out. It ends, for a creation (`creation`), on the choice of the pull
 * request or of another base, and for the work item's view on the choice of
 * the pull request alone, since the view does not change the base. It
 * returns where Owlery merges into the base.
 */
export function mergeIntoBase(asked: string | null | undefined, plan: MergePlan, patterns: readonly string[], creation: boolean): void {
  const base = asked === undefined ? plan.defaultBase : asked;
  const remote = base !== null && plan.remoteBases.includes(base) && !plan.localBases.includes(base);
  const pullRequest = `Choose "${DESTINATION_LABELS["pull-request"]}"`;
  const choose = (or: string): string => (creation ? `${pullRequest} or ${or}.` : `${pullRequest}.`);
  if (base === null) throw new Error(creation ? `The work item would start from no branch, so Owlery has no base to merge its pull request into. ${choose("a base")}` : `The work item stores no base, so Owlery has no base to merge its pull request into. ${choose("")}`);
  if (mergesInto(base, remote, patterns, plan.defaultBranch)) return;
  const name = remote ? base.slice(base.indexOf("/") + 1) : base;
  if (patterns.some((pattern) => matchesBranch(name, pattern, plan.defaultBranch))) throw new Error(`${base} matches the branches you merge (${patterns.join(", ")}) in the repository's settings, so Owlery does not merge into it. ${choose("another base")}`);
  if (plan.defaultBranch === null) throw new Error(`Owlery cannot tell the repository's default branch, which it never merges into, so it merges into no base. ${pullRequest}.`);
  throw new Error(`${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. ${choose("another base")}`);
}
