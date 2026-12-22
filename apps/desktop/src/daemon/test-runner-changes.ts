// What a branch changed of the check that runs its repository's suite, since
// the commit it last shared with its base: the key `Test runner` of the
// records root's `config.json`, and the files GitHub runs a pull request's
// workflow from. The inspection's prompt names both
// (`chain/test-runner-lines.ts#runnerChangeLines`), so the inspector judges
// whether the branch weakened the check that answers for the suite.
//
// What the key says at a base is `test-runner.ts`'s. A script or a package
// command a workflow calls, an action fetched from another repository and a
// check that a service outside GitHub's Actions reports are not read here
// (docs/aicd.md, *The inspection and its check*).
import { fileAt, pathsBetween, sharedCommit } from "./commit-reads";
import { configFrom } from "./records-place";
import { TEST_RUNNER_KEY } from "./test-runner";

/** What the branch changed: the key's value at each commit as JSON's text, or null for a commit whose `config.json` holds no such key, where the two differ, and null where they do not; and the changed paths under the folders GitHub runs a workflow from, from the repository's top. */
export interface RunnerChanges {
  key: { before: string | null; after: string | null } | null;
  workflows: string[];
}

/** The folders GitHub reads a repository's workflows and its own actions from, each as a pathspec that takes no letter of it for a pattern. */
const WORKFLOW_FOLDERS = [".github/workflows", ".github/actions"].map((folder) => `:(top,literal)${folder}`);

/** The value a `config.json`'s text holds under the key as JSON's text, or null where it holds none. */
function keyValue(text: string | null): string | null {
  const config = configFrom(text) ?? {};
  return Object.hasOwn(config, TEST_RUNNER_KEY) ? JSON.stringify(config[TEST_RUNNER_KEY]) : null;
}

/**
 * What differs of the key, in `config` from the repository's top, and of the
 * workflow folders between the commit `target` and the commit it last shared
 * with `base`, a name git reads as a commit. Nothing where the two share no
 * commit. It throws git's words where git cannot read a commit.
 */
export async function runnerChanges(worktree: string, config: string, target: string, base: string): Promise<RunnerChanges> {
  const shared = await sharedCommit(worktree, target, base);
  if (shared === null) return { key: null, workflows: [] };
  const [was, is, workflows] = await Promise.all([fileAt(worktree, shared, config), fileAt(worktree, target, config), pathsBetween(worktree, shared, target, WORKFLOW_FOLDERS)]);
  const [before, after] = [keyValue(was), keyValue(is)];
  return { key: before === after ? null : { before, after }, workflows };
}
