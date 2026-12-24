// The test of a merge (`frame/design.md` H1 of #683): whether git can merge
// one commit into another with no conflict, and at which paths it cannot,
// read from `git merge-tree --write-tree`, which writes no ref, no index and
// no file of a worktree. `mergeTestOf` decides from what git gave alone;
// `testMerge` runs git and never throws. The daemon's bring-up of a work item
// to its base (`daemon-bring-up.ts`) asks it before any merge is made.
import { execFile } from "node:child_process";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";
import { COMMIT_LIMIT_MS } from "./worktree-stands";

/** What the test answers: git can merge the commit with no conflict; git cannot, at each path it names as in conflict, once and in git's order; or git gave no answer, with why. */
export type MergeTest = { merges: true } | { merges: false; paths: string[] } | { merges: null; why: string };

/** A tree's id as git prints it: forty hexadecimal digits, or sixty-four in a repository of SHA-256. */
export const TREE_ID = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u;

/** What one run of git gave: its exit code, or null where it did not exit with one, what it printed on each stream, and why it did not run or was ended, or null where it ran to its exit. */
export interface MergeTreeRun {
  code: number | null;
  out: string;
  err: string;
  failure: string | null;
}

/**
 * The answer of the test from what `git merge-tree --write-tree --name-only -z
 * --no-messages` gave: git can merge where it exited with 0; git cannot where
 * it exited with 1 and the first field of its output, up to the first NUL, is
 * a tree's id, at each path of the fields after it, each once; and no answer
 * otherwise, with why git did not run, else the first line git printed on its
 * error stream that is not empty, else the exit code.
 */
export function mergeTestOf(run: MergeTreeRun): MergeTest {
  if (run.failure === null && run.code === 0) return { merges: true };
  const [tree = "", ...fields] = run.out.split("\0");
  if (run.failure === null && run.code === 1 && TREE_ID.test(tree)) return { merges: false, paths: [...new Set(fields.filter((field) => field !== ""))] };
  const line = run.err.split("\n").find((text) => text.trim() !== "")?.trim();
  return { merges: null, why: run.failure ?? line ?? `git merge-tree exited with ${String(run.code)}` };
}

/**
 * Tests whether git can merge `commit` into `into` with no conflict, in the
 * folder given, a work item's worktree, with the daemon's environment, so
 * under the configuration of git the merge of the base runs with
 * (`take-base.ts#mergeBase`). Git writes the trees of the merge into the
 * repository's objects, and no ref, no index and no file of the worktree. A
 * git that cannot start, or that runs past `limitMs`, `COMMIT_LIMIT_MS` where
 * none is given, gives no answer.
 */
export function testMerge(folder: string, into: string, commit: string, limitMs = COMMIT_LIMIT_MS): Promise<MergeTest> {
  return new Promise((resolve) => {
    execFile("git", ["merge-tree", "--write-tree", "--name-only", "-z", "--no-messages", into, commit], { cwd: folder, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, timeout: limitMs }, (error, out, err) => {
      const code = error === null ? 0 : typeof error.code === "number" ? error.code : null;
      const failure = error === null || typeof error.code === "number" ? null : error.killed ? `git merge-tree did not end in ${String(limitMs / 1000)} seconds and was ended` : error.message;
      resolve(mergeTestOf({ code, out, err, failure }));
    });
  });
}
