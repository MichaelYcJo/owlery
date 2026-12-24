// What a branch changed of the check that runs its repository's suite, since
// what it last shared with its base: the key `Test runner` of the
// records root's `config.json`, and the files GitHub runs a pull request's
// workflow from. The inspection's prompt names both
// (`chain/test-runner-lines.ts#runnerChangeLines`), so the inspector judges
// whether the branch weakened the check that answers for the suite. It also
// reads the name of such a check that a merge of the base brought after an
// inspection, which `chain/standing.ts#standingOf` lapses the inspection by.
//
// What the key says at a base is `test-runner.ts`'s. A script or a package
// command a workflow calls, an action fetched from another repository and a
// check that a service outside GitHub's Actions reports are not read here
// (docs/aicd.md, *The inspection and its check*).
import { fileAt, pathsBetween } from "./commit-reads";
import { configFrom } from "./records-place";
import { type SharedState, sameShared, sharedState } from "./shared-state";
import { TEST_RUNNER_KEY, namedCheck, testRunnerAt } from "./test-runner";

/** What the branch changed: the key's value at each commit as JSON's text, or null for a commit whose `config.json` holds no such key, where the two differ, and null where they do not; and the changed paths under the folders GitHub runs a workflow from, from the repository's top. */
export interface RunnerChanges {
  key: { before: string | null; after: string | null } | null;
  workflows: string[];
}

/** The folders GitHub reads a repository's workflows and its own actions from, and each as a pathspec that takes no letter of it for a pattern. */
const WORKFLOWS_UNDER = [".github/workflows", ".github/actions"];
const WORKFLOW_FOLDERS = WORKFLOWS_UNDER.map((folder) => `:(top,literal)${folder}`);

/** The value a `config.json`'s text holds under the key as JSON's text, or null where it holds none. */
function keyValue(text: string | null): string | null {
  const config = configFrom(text) ?? {};
  return Object.hasOwn(config, TEST_RUNNER_KEY) ? JSON.stringify(config[TEST_RUNNER_KEY]) : null;
}

/**
 * What differs of the key, in `config` from the repository's top, and of the
 * workflow folders between the commit `target` and the state it last shared
 * with `base` (`shared-state.ts#sharedState`), a name git reads as a commit.
 * Nothing where the two share no commit. Where git cannot merge the commits
 * the two share, or its merge conflicts at `config`, `target` is read against
 * each of those commits, so a change against any of them is named, the key's
 * against the first it differs from. A path of the workflow folders at which
 * that merge conflicts is named too. It throws git's words where git cannot
 * read a commit.
 */
export async function runnerChanges(worktree: string, config: string, target: string, base: string): Promise<RunnerChanges> {
  const shared = await sharedState(worktree, target, base);
  if (shared.commits.length === 0) return { key: null, workflows: [] };
  const against = settledAt(shared, config);
  const from = against === null ? shared.commits : [against];
  const [is, ...reads] = await Promise.all([fileAt(worktree, target, config), ...from.map((commit) => Promise.all([fileAt(worktree, commit, config), pathsBetween(worktree, commit, target, WORKFLOW_FOLDERS)]))]);
  const after = keyValue(is);
  const was = reads.map(([text]) => keyValue(text)).filter((value) => value !== after);
  const conflicted = shared.conflicts.filter((path) => WORKFLOWS_UNDER.some((folder) => path.startsWith(`${folder}/`)));
  return { key: was.length === 0 ? null : { before: was[0] ?? null, after }, workflows: [...new Set([...reads.flatMap(([, paths]) => paths), ...conflicted])] };
}

/** The commit a shared state's `path` is read at, or null where there is none or the shared commits conflict there. */
function settledAt(shared: SharedState, path: string): string | null {
  return shared.conflicts.includes(path) ? null : shared.state;
}

/**
 * The name of the check that a merge of the base after the commit `cleared`
 * brought to the commit `to` as the one that runs the suite, or null where it
 * brought none: the name `Test runner` holds, in `config` from the
 * repository's top, in the state `to` last shared with `base`, where the
 * state `cleared` last shared with it holds no such name. Both are read at
 * those states, and never at the base's tip: a name the branch has not merged
 * would lapse each new inspection of the same head again, and one the branch
 * merged stands in both states once the merged head is inspected. Where git
 * cannot merge the commits `to` shares with the base, or its merge conflicts
 * at `config`, the name is read at `base` itself, and where that holds for
 * `cleared`, `cleared` is read as standing on no name, so a name can be given
 * that no merge brought. It gives null where both share the same commits, so
 * an inspection of `to` settles it.
 */
export async function runnerBrought(worktree: string, config: string, cleared: string, to: string, base: string): Promise<string | null> {
  const [stood, stands] = await Promise.all([sharedState(worktree, cleared, base), sharedState(worktree, to, base)]);
  if (stands.commits.length === 0 || sameShared(stood, stands)) return null;
  const check = namedCheck(await testRunnerAt(worktree, [settledAt(stands, config) ?? base]));
  return check !== null && check !== namedCheck(await testRunnerAt(worktree, [settledAt(stood, config)])) ? check : null;
}
