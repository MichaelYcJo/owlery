// The making of a linked worktree with `git worktree add`, answered by what
// stands once git has ended, since git's exit code does not say it: git
// exits with the code of a `post-checkout` hook that refused and leaves the
// worktree whole, and a git that was ended can leave a part of it. `runAdd`
// runs the command and gives why it did not finish. `addWorktree` also takes
// back what stands then, for a creation (`worktrees.ts`) and a restore
// (`worktree-archive.ts`). The keeper of ready worktrees calls `runAdd` and
// removes by its own list (`ready-worktree.ts`).
import { existsSync } from "node:fs";
import { commitRunner, endedAtClose, gitLimitMs } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES, closed, git } from "./worktree-git";
import { linkedAt } from "./worktree-loss";
import { MAIN_CHECKOUT } from "./worktree-repository";

/** How long, in milliseconds, a `git worktree add` that was ended has to exit. Git then deletes the files it wrote, and one killed in the middle of that leaves a folder that no git command removes. */
const ADD_GRACE_MS = 60_000;

/**
 * Runs `git worktree add` in the repository, which makes a worktree at
 * `folder` from `at`, a commit or a branch, with the further `options`. It
 * runs under `bounded-git.ts#gitLimitMs`, `ended` ends it as the limit does,
 * and an ended one has `ADD_GRACE_MS` to take back what it wrote. It gives
 * null where git exited 0, and otherwise git's words, or the sentence that
 * says git was ended. What git left is the caller's to read.
 */
export async function runAdd(repo: string, folder: string, options: readonly string[], at: string, ended?: AbortSignal): Promise<string | null> {
  const added = await commitRunner({ limitMs: gitLimitMs(), ended, aborted: endedAtClose, graceMs: ADD_GRACE_MS })(repo, ["worktree", "add", "--quiet", ...options, folder, at]);
  return added.code === 0 ? null : (added.ended ?? (added.said || "git worktree add failed"));
}

/** The linked worktree git lists at the folder, or undefined where it lists none. It throws git's words where git cannot list them. */
const listedAt = async (repo: string, folder: string) => linkedAt(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES), folder);

/**
 * Removes what a `git worktree add` that did not finish left at the folder,
 * with `git worktree remove` and `--force` given twice, since git locks a
 * worktree while it makes it. A removal forced so reads no index and starts
 * no hook of the repository, and the daemon's close does not end it. A
 * worktree whose `.git` file is gone or wrong gets it again from
 * `git worktree repair`, and is removed then. It gives an empty text where
 * nothing is left, and otherwise a sentence, with a space before it, that
 * names the folder. A folder git lists no worktree at is not removed: no
 * file is ever removed but through git.
 */
async function takenBack(repo: string, folder: string): Promise<string> {
  let why: string | null = null;
  try {
    const own = await listedAt(repo, folder);
    if (own !== undefined) {
      const run = (args: string[]) => commitRunner({ limitMs: gitLimitMs() })(repo, ["worktree", ...args, own.folder]);
      const remove = () => run(["remove", "--force", "--force"]);
      let removed = await remove();
      if (removed.code !== 0 && removed.ended === null) {
        await run(["repair"]);
        removed = await remove();
      }
      if (removed.code !== 0) why = removed.ended ?? (removed.said || "git worktree remove failed");
    }
  } catch (error) {
    why = error instanceof Error ? error.message : String(error);
  }
  if (existsSync(folder)) return ` A part of the worktree still stands in ${folder}, and Owlery could not remove it: ${closed(why ?? "git lists no worktree there")}`;
  return why === null ? "" : ` Owlery could not take back what git kept of the worktree ${folder}: ${closed(why)}`;
}

/**
 * Makes a worktree as `runAdd` does, and throws where git did not finish:
 * git's words, or that git was ended. What git left is taken back first
 * (`takenBack`), and where a part stays, the error says so and names the
 * folder, and so does the log where the daemon's close ended git, since no
 * window hears the answer then. Nothing is taken back where the folder stood
 * or git listed a worktree there right before the command, or where git
 * could not say: that worktree is not this command's.
 */
export async function addWorktree(repo: string, folder: string, options: readonly string[], at: string, ended?: AbortSignal): Promise<void> {
  const free = !existsSync(folder) && (await listedAt(repo, folder).then((own) => own === undefined, () => false));
  const words = await runAdd(repo, folder, options, at, ended);
  if (words === null) return;
  const left = free ? await takenBack(repo, folder) : "";
  if (left !== "" && ended?.aborted === true) console.error(`${closed(words)}${left}`);
  throw new Error(left === "" ? words : `${closed(words)}${left}`);
}
