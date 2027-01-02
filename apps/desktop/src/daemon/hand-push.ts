// The person's own push from a work item's Changes tab (`pushWorkItem`): the
// branch's tip, by its id, pushed with the person's git to the remote the pull
// request stage pushes to (`github.ts#pushTarget`) and to the branch there the
// stage's rule picks (`push-name.ts#pushName`), never by force, and that branch
// then written as the local branch's upstream where the repository's `config`
// does not name it yet, as the stage writes it. A
// refusal keeps git's whole output, the `hint:` lines that say why among it,
// where the pull request stage keeps one line (`github.ts#pushBranch`). No
// commit the branch holds since it left its base sends a path the ignore rules
// name, or a `.env` file the base's `Committed env files` does not name, as the
// pull request stage refuses one (`env-files.ts#unsentPaths`).
import { changesFrom } from "./branch-since-base";
import { envSentSays, unsentPaths } from "./env-files";
import { type GitHubCli, pushTarget, runProcess, writeUpstream } from "./github";
import { shellQuote } from "./hooks";
import type { Earlier } from "./pull-request-find";
import { UpstreamUnlisted, UpstreamUnread, pushName } from "./push-name";
import { codeSpan } from "./release-close";

/** How much of what a refused push printed is kept, from its start. */
export const PUSH_OUTPUT_CHARS = 64 * 1024;

/** What a refusal of the push opens with. */
export const NOT_PUSHED = "Nothing was pushed";

/** What the push cannot do without the person's `gh`, as the sentence that says none stands on the login shell's `PATH` names it (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
export const PUSH_DOES = "list the pull requests of the branch it pushes to";
export type PushDoes = typeof PUSH_DOES;

/** What a push sent: the remote, the branch there, the commit, whole, and whether the remote's branch held that commit already. */
export interface Pushed {
  remote: string;
  branch: string;
  commit: string;
  upToDate: boolean;
}

/** Where a work item's branch stands, what it started from, and what tells the names it bore before, as the daemon keeps them. */
export interface PushPlace {
  worktree: string;
  branch: string;
  baseCommit: string | null;
  baseBranch: string | null;
  earlier: Earlier;
}

/** The bounds of one push: its environment, how long each process it starts may run, a signal that ends them, and the person's `gh` for the worktree, asked for only where the branch has another name on the remote whose pull requests have to be listed, which throws the second half of a sentence where none stands. */
export interface PushBounds {
  env: Record<string, string>;
  limitMs: number;
  ended?: AbortSignal;
  github: () => GitHubCli;
}

/**
 * Pushes a work item's branch as its tip stands now:
 * `git push <remote> <commit>:refs/heads/<name>`, with no force option,
 * with `GIT_TERMINAL_PROMPT=0` so a push that would ask for a credential
 * fails, and with the repository's own push hooks. `<name>` is the branch
 * the pull request stage pushes to (`push-name.ts#pushName`): the one the
 * branch's upstream names on the remote, where it holds the work item's
 * records, or a name the branch bore before a rename in git, and `gh` lists
 * one open pull request of this repository on it, and otherwise the branch's own name. The list runs under the push's bounds.
 * Once git pushed, it writes `<name>` on the remote as the branch's upstream,
 * where the repository's `config` does not name it yet
 * (`github.ts#writeUpstream`). It gives what was pushed, with `<name>` as
 * the branch; where git says the remote held the commit already, `upToDate`
 * is true.
 *
 * It throws a sentence, with nothing pushed, where the branch is gone, where
 * no base commit is recorded to read the branch's commits from, where a
 * commit of the branch since the commit it last shares with its base branch
 * (`branch-since-base.ts#changesFrom`) adds or changes a path the ignore
 * rules name, or a `.env` file the base's `Committed env files` does not
 * name, whether or not git ignores it (`env-files.ts#unsentPaths`), where no
 * remote can be chosen, where git cannot be read for the branch's refs, and
 * where the list of the pull requests of a branch of another name cannot
 * be made, as where the remote is no GitHub: that sentence gives the command
 * with which the person pushes to the branch's own name, which the next push
 * goes on to without a list. Where git refuses, it throws git's output as git printed it, its
 * error output before its standard output, up to `PUSH_OUTPUT_CHARS`; where
 * the bounds ended it, or it did not start, why. Where git pushed and the
 * upstream could not be written, it throws a sentence that says the commit was
 * pushed and why the upstream was not written.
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
  const run = { cwd: worktree, env: bounds.env, limitMs: bounds.limitMs, ...(bounds.ended === undefined ? {} : { ended: bounds.ended }) };
  // The list runs under the push's own bounds, so the daemon's close and the push's limit end it as they end the push.
  const name = await nameOf(place, remote, () => ({ ...bounds.github(), limitMs: run.limitMs, ...(run.ended === undefined ? {} : { ended: run.ended }) }));
  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${name}`], { ...run, hooks: "kept", env: { ...bounds.env, GIT_TERMINAL_PROMPT: "0" } });
  if (ended.stopped) throw new Error(`${NOT_PUSHED}: git push did not end in ${String(bounds.limitMs / 1000)} seconds and was ended.`);
  if (ended.error !== null) throw new Error(`${NOT_PUSHED}: git push did not start: ${ended.error}.`);
  if (ended.code !== 0) {
    const said = `${ended.err}${ended.out}`.trim();
    throw new Error(said === "" ? `${NOT_PUSHED}: ${ended.signal === null ? `git push exited with code ${String(ended.code)}` : `the signal ${ended.signal} ended git push`}.` : said.slice(0, PUSH_OUTPUT_CHARS));
  }
  try {
    await writeUpstream(run, remote, branch, name);
  } catch (error) {
    throw new Error(`The commit ${commit.slice(0, 7)} was pushed to ${name} on ${remote}, and Owlery could not write that branch as the upstream of ${branch}: ${error instanceof Error ? error.message : String(error)}.`);
  }
  // Git says so on its error output, where the remote's branch holds the commit already.
  return { remote, branch: name, commit, upToDate: /^Everything up-to-date$/mu.test(ended.err) };
}

/** The branch of the remote the push goes to (`push-name.ts#pushName`). It throws the sentence the push is refused with, with nothing pushed, where git cannot be read for the branch's refs or the pull requests of a branch of another name cannot be listed. */
async function nameOf(place: PushPlace, remote: string, cli: () => GitHubCli): Promise<string> {
  try {
    return (await pushName({ worktree: place.worktree, branch: place.branch, baseBranch: place.baseBranch, earlier: place.earlier, cli })).name;
  } catch (error) {
    if (error instanceof UpstreamUnread) throw new Error(`${NOT_PUSHED}: Owlery could not read the branch's upstream${error.line === null ? "" : `: ${error.line}`}.`);
    if (error instanceof UpstreamUnlisted) throw new Error(`${NOT_PUSHED}: Owlery pushes to ${error.upstream} on ${remote}, the name the branch has there, only where GitHub lists one open pull request of this repository on it, and it could not list them: ${error.message.replace(/\.$/u, "")}. To push to the branch's own name instead, run ${codeSpan(`git push --set-upstream ${shellQuote(remote)} ${shellQuote(place.branch)}`)} once in the worktree.`);
    throw error;
  }
}
