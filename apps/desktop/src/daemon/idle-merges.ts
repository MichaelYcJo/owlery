// What the answer to a Save of the branches a person merges says of the
// patterns that match no branch of the clone now (#2080), which
// `daemon-repositories.ts#RepositoriesSubject.setRepository` sends. The
// branches are the ones a plan lists (`worktrees.ts#basesOf`), so a Save and
// the settings that open next judge a pattern by one reading, and the rule
// and the words are `../shared/idle-merge-patterns.ts`'s. No remote is asked.
import { idleMergePatterns, idleMergesSay } from "../shared/idle-merge-patterns";
import { DEFAULT_BRANCH_PATTERN } from "../shared/protocol-route";
import { whyOf } from "./included-paths";
import { basesOf } from "./worktrees";

/** What is said of `patterns`, as the settings hold them, for the repository whose main checkout is `repo`: the ones that match none of its branches as git lists them now, or why git could not list them, or undefined where each matches one. Git is not asked where the one pattern is `~DEFAULT_BRANCH`, which is never idle. Nothing is thrown. */
export async function idleMergesSaid(repo: string, patterns: readonly string[]): Promise<string | undefined> {
  if (patterns.every((pattern) => pattern === DEFAULT_BRANCH_PATTERN)) return undefined;
  try {
    return idleMergesSay(idleMergePatterns(patterns, await basesOf(repo)));
  } catch (error) {
    return `Owlery could not tell which branches the patterns of "Branches you merge" match: ${whyOf(error)}`;
  }
}
