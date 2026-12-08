// The person's own commit from a work item's Changes tab (`commitStaged`): the
// index as it stands committed on the worktree's branch with the person's
// message, identity and hooks. Nothing is staged or unstaged for it, so what
// the person, a shell or an agent staged is what the commit holds, and what
// is not staged stays where it stood. Git runs with the environment it is
// given, the `PATH` of the person's interactive login shell from the daemon
// (`daemon-hand-git.ts`), so a hook finds the programs a terminal finds. No
// option skips a hook or a signature, no trailer is added, and no lock of
// git's is removed.
import { execFile } from "node:child_process";
import { ignoredAmong } from "./commit-reads";
import { type CommitBounds, commitRunner } from "./worktree-stands";

/** What a refusal of the commit opens with. */
const NOT_COMMITTED = "Nothing was committed";

/** Runs a git that reads, with the environment given, and gives its exit code and what it printed. */
function gitRead(worktree: string, args: string[], env: Record<string, string> | undefined): Promise<{ code: number; printed: string; said: string }> {
  return new Promise((resolve) => {
    execFile("git", args, { cwd: worktree, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, ...(env === undefined ? {} : { env }) }, (error, stdout, stderr) => {
      const code = error === null ? 0 : typeof error.code === "number" ? error.code : -1;
      resolve({ code, printed: stdout, said: stderr.trim() || (error?.message ?? "") });
    });
  });
}

/** The commit the worktree's `HEAD` names, whole. It throws git's words where git cannot say. */
async function headOf(worktree: string, env: Record<string, string> | undefined): Promise<string> {
  const read = await gitRead(worktree, ["rev-parse", "--verify", "HEAD"], env);
  if (read.code !== 0) throw new Error(read.said);
  return read.printed.trim();
}

/**
 * Commits the index of a worktree as it stands, with `message`, by
 * `git commit -m`, so git's cleanup of a message given on the command line
 * applies, and gives the new commit, whole. The caller has read that the
 * worktree stands on the work item's branch with nothing under way
 * (`worktree-stands.ts#whyNoCommit`). Git runs under `bounds`, as
 * `worktree-stands.ts#commitRunner` states, with `bounds.env` as its
 * environment.
 *
 * It throws a sentence, with nothing committed and the index as it stood,
 * for a message that is empty or only white space, for an index that holds
 * nothing to commit, and for an index that holds a path the repository's
 * ignore rules name, tracked or not, as one staged from a shell with
 * `--force`. Where git refuses, a hook among what refused, it throws git's
 * output as git printed it, its error output before its standard output, and
 * where the bounds ended git, why they did. A commit that stands after git
 * was ended, as in a hook that runs after it, is given as made.
 */
export async function commitStaged(worktree: string, message: string, bounds: CommitBounds = {}): Promise<string> {
  const { env } = bounds;
  if (message.trim() === "") throw new Error(`${NOT_COMMITTED}: the message is empty.`);
  // Exit code 0: the index holds what `HEAD` holds. A git that fails here fails the read of the staged paths after it too, which throws its words.
  const anything = await gitRead(worktree, ["diff", "--cached", "--quiet"], env);
  if (anything.code === 0) throw new Error(`${NOT_COMMITTED}: nothing is staged.`);
  const staged = await gitRead(worktree, ["diff", "--cached", "--name-only", "--no-renames", "--diff-filter=d", "-z"], env);
  if (staged.code !== 0) throw new Error(staged.said);
  const ignored = await ignoredAmong(
    worktree,
    staged.printed.split("\0").filter((path) => path !== ""),
  );
  if (ignored.length > 0) throw new Error(`${NOT_COMMITTED}: the index holds ${ignored.map((path) => `\`${path}\``).join(", ")}, which the repository's ignore rules name, and Owlery commits no path they name. Unstage it first.`);
  const before = await headOf(worktree, env);
  const committed = await commitRunner(bounds)(worktree, ["commit", "-m", message]);
  const after = await headOf(worktree, env);
  if (after !== before) return after;
  if (committed.ended !== null) throw new Error(`${NOT_COMMITTED}: ${committed.ended}.`);
  throw new Error(committed.said || `git commit exited with code ${String(committed.code)}`);
}
