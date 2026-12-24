// The shared state of two names: what a branch and its base both held before
// they went apart. The shared commits of two names are what `git merge-base
// --all` prints for them, and there is more than one where neither holds the
// other, as where another work item's branch that holds a commit of this one
// reached the base by a merge commit after this branch had merged the base.
// The pull request check reads the same answer for the same two names
// (`pr-check/lib/shared_state.py`), and the reading of a lapsed inspection
// (`commit-reads.ts#pathsSinceCleared`), its part on the work the base gained
// (`base-gained.ts`) and the reading of the check that runs the suite
// (`test-runner-changes.ts`) compare with it. The round records of an earlier
// part of a work item are read at it (`merged-rounds.ts`).
//
// With more than one shared commit the state is git's own merge of them, made
// under the environment a merge's resolution is read under
// (`merge-resolution.ts#RESOLUTION_ENV`), so a merge driver or a `merge.*`
// setting of the person's own changes nothing of it. The merge writes objects
// into the repository, and no ref, no index and no file of a worktree. Its
// commits hold one author and one date, so the same shared commits give the
// same id at every reading.
import { execGit } from "./bounded-git";
import { RESOLUTION_ENV } from "./merge-resolution";
import { TREE_ID } from "./merge-tree";
import { BRANCH_OUTPUT_BYTES, gitIn } from "./worktree-git";

/**
 * What two names last shared. `commits` are the shared commits in the order
 * of their ids, none where the two share none or git names no commit for one
 * of them. `state` is the commit that holds what they shared: the shared
 * commit where there is one, git's merge of them where there are more, and
 * null where there is none or git made no merge of them, as a git older than
 * 2.38 makes none, and as git makes none under `MERGE_ENV` in a repository
 * that only the person's own configuration trusts (`safe.directory`).
 * `conflicts` are the paths at which that merge conflicted, where `state`
 * holds what git wrote there: a file with its marks, or one side whole, as
 * for a binary file or a file one side deleted. So the content of `state` at
 * such a path says nothing of what the two shared.
 */
export interface SharedState {
  commits: string[];
  state: string | null;
  conflicts: string[];
}

/** The environment the merge of the shared commits is made under: the one a resolution is read under, with the one author and the one date its commits hold. */
const MERGE_ENV = {
  ...RESOLUTION_ENV,
  GIT_AUTHOR_NAME: "shared state",
  GIT_AUTHOR_EMAIL: "shared-state@localhost",
  GIT_AUTHOR_DATE: "1000000000 +0000",
  GIT_COMMITTER_NAME: "shared state",
  GIT_COMMITTER_EMAIL: "shared-state@localhost",
  GIT_COMMITTER_DATE: "1000000000 +0000",
} as const;

/** Runs git in the worktree under `MERGE_ENV`, and gives its exit code, or null where it did not exit with one, and what it printed. */
function run(worktree: string, args: readonly string[]): Promise<{ code: number | null; printed: string }> {
  return new Promise((done) => {
    execGit(args, { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, env: { ...process.env, ...MERGE_ENV } }, (error, stdout) => {
      done({ code: error === null ? 0 : typeof error.code === "number" ? error.code : null, printed: stdout });
    });
  });
}

/** Git's merge of two commits as a commit with the two as its parents, with the paths at which it conflicted, or null where git made none. */
async function mergeOf(worktree: string, one: string, other: string): Promise<{ commit: string; conflicts: string[] } | null> {
  const merged = await run(worktree, ["merge-tree", "--write-tree", "--name-only", "-z", "--no-messages", one, other]);
  // Git exits with 1 where the merge conflicts, and prints the tree it wrote and then each path in conflict.
  if (merged.code !== 0 && merged.code !== 1) return null;
  const [tree = "", ...conflicts] = merged.printed.split("\0").filter((field) => field !== "");
  if (!TREE_ID.test(tree)) return null;
  const made = await run(worktree, ["commit-tree", tree, "-p", one, "-p", other, "-m", "the shared state"]);
  return made.code === 0 ? { commit: made.printed.trim(), conflicts } : null;
}

/**
 * The shared state of two names of the worktree, as `SharedState` gives it.
 * More than two shared commits are merged one after another in the order of
 * their ids, each merge with the next commit. It starts one git process where
 * the two share one commit or none, and two more for each shared commit past
 * the first. It throws nothing.
 */
export async function sharedState(worktree: string, one: string, other: string): Promise<SharedState> {
  // Asked under the daemon's own environment, which holds the person's `safe.directory`: a refusal here would read as two names that share nothing. No setting of a merge and no attributes file changes which commits git prints. A setting that does, as `core.useReplaceRefs`, changes this read where the person's own configuration holds it, and not the reads under `merge-resolution.ts#RESOLUTION_ENV`, which takes that configuration away, so the two can then differ.
  const asked = await gitIn(worktree, ["merge-base", "--all", one, other]);
  const commits = asked.failed ? [] : asked.printed.sort();
  const [first, ...rest] = commits;
  if (first === undefined) return { commits, state: null, conflicts: [] };
  let state = first;
  const conflicts = new Set<string>();
  for (const commit of rest) {
    const merged = await mergeOf(worktree, state, commit);
    if (merged === null) return { commits, state: null, conflicts: [] };
    state = merged.commit;
    for (const path of merged.conflicts) conflicts.add(path);
  }
  return { commits, state, conflicts: [...conflicts] };
}

/** Whether two readings stand on the same shared commits, so nothing one state holds came after the other. */
export function sameShared(one: SharedState, other: SharedState): boolean {
  return one.commits.join(" ") === other.commits.join(" ");
}
