// The person's own push from a work item's Changes tab (`pushWorkItem`): the
// branch's tip, by its id, pushed with the
// person's git to the remote the pull request stage pushes to
// (`github.ts#pushTarget`), never by force. A refusal keeps git's whole
// output, the `hint:` lines that say why among it, where the pull request
// stage keeps one line (`github.ts#pushBranch`). No commit the branch holds
// since it left its base sends a path the ignore rules name, or a `.env` file
// the base's `Committed env files` does not name, as the pull request stage
// refuses one (`env-files.ts#unsentPaths`).
import { changesFrom } from "./branch-since-base";
import { envSentSays, unsentPaths } from "./env-files";
import { pushTarget, runProcess } from "./github";

/** How much of what a refused push printed is kept, from its start. */
export const PUSH_OUTPUT_CHARS = 64 * 1024;

/** What a refusal of the push opens with. */
const NOT_PUSHED = "Nothing was pushed";

/** What a push sent: the remote, the branch there, the commit, whole, and whether the remote's branch held that commit already. */
export interface Pushed {
  remote: string;
  branch: string;
  commit: string;
  upToDate: boolean;
}

/** Where a work item's branch stands and what it started from, as the daemon keeps them. */
export interface PushPlace {
  worktree: string;
  branch: string;
  baseCommit: string | null;
  baseBranch: string | null;
}

/** The bounds of one push: its environment, how long it may run and a signal that ends it. */
export interface PushBounds {
  env: Record<string, string>;
  limitMs: number;
  ended?: AbortSignal;
}

/**
 * Pushes a work item's branch as its tip stands now:
 * `git push <remote> <commit>:refs/heads/<branch>`, with no force option,
 * with `GIT_TERMINAL_PROMPT=0` so a push that would ask for a credential
 * fails, and with the repository's own push hooks. It gives what was pushed;
 * where git says the remote held the commit already, `upToDate` is true.
 *
 * It throws a sentence, with nothing pushed, where the branch is gone, where
 * no base commit is recorded to read the branch's commits from, where a
 * commit of the branch since the commit it last shares with its base branch
 * (`branch-since-base.ts#changesFrom`) adds or changes a path the ignore
 * rules name, or a `.env` file the base's `Committed env files` does not
 * name, whether or not git ignores it (`env-files.ts#unsentPaths`), and
 * where no remote can be chosen. Where git refuses, it
 * throws git's output as git printed it, its error output before its
 * standard output, up to `PUSH_OUTPUT_CHARS`; where the bounds ended it, or
 * it did not start, why.
 */
export async function pushWorkItem(place: PushPlace, bounds: PushBounds): Promise<Pushed> {
  const { worktree, branch } = place;
  const read = await runProcess("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}^{commit}`], { cwd: worktree, env: bounds.env, limitMs: bounds.limitMs });
  if (read.code !== 0) throw new Error(`${NOT_PUSHED}: the branch ${branch} is gone.`);
  const commit = read.out.trim();
  if (place.baseCommit === null) throw new Error(`${NOT_PUSHED}: the work item has no base commit recorded, so Owlery cannot tell which commits the push sends.`);
  const from = await changesFrom(worktree, place.baseCommit, place.baseBranch, commit);
  const unsent = await unsentPaths(worktree, from, commit, place.baseBranch);
  const refused = [...(unsent.ignored.length > 0 ? [`The branch commits ${unsent.ignored.map((path) => `\`${path}\``).join(", ")}, which the repository's ignore rules name, and Owlery sends no such file.`] : []), ...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])];
  if (refused.length > 0) throw new Error(`${NOT_PUSHED}: ${refused.join(" ").replace(/^The/u, "the")}`);
  let remote: string;
  try {
    ({ remote } = await pushTarget(worktree, place.baseBranch));
  } catch (error) {
    throw new Error(`${NOT_PUSHED}: ${error instanceof Error ? error.message : String(error)}.`);
  }
  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${branch}`], { cwd: worktree, env: { ...bounds.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: bounds.limitMs, ...(bounds.ended === undefined ? {} : { ended: bounds.ended }) });
  if (ended.stopped) throw new Error(`${NOT_PUSHED}: git push did not end in ${String(bounds.limitMs / 1000)} seconds and was ended.`);
  if (ended.error !== null) throw new Error(`${NOT_PUSHED}: git push did not start: ${ended.error}.`);
  if (ended.code !== 0) {
    const said = `${ended.err}${ended.out}`.trim();
    throw new Error(said === "" ? `${NOT_PUSHED}: ${ended.signal === null ? `git push exited with code ${String(ended.code)}` : `the signal ${ended.signal} ended git push`}.` : said.slice(0, PUSH_OUTPUT_CHARS));
  }
  // Git says so on its error output, where the remote's branch holds the commit already.
  return { remote, branch, commit, upToDate: /^Everything up-to-date$/mu.test(ended.err) };
}
