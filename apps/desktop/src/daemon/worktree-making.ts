// The making of a linked worktree with `git worktree add`, answered by what
// stands once git has ended, since git's exit code does not say it: git
// exits with the code of a `post-checkout` hook that refused and leaves the
// worktree whole, and a git that was ended can leave a part of it. `runAdd`
// runs the command and gives why it did not finish. `addWorktree` also takes
// back what stands then, for a creation (`worktrees.ts`), a restore
// (`worktree-archive.ts`) and a worktree made for one session
// (`session-worktrees.ts`). The keeper of ready worktrees calls `runAdd`
// and removes by its own list (`ready-worktree.ts`).
//
// Git writes the files of the new worktree with the configuration of that
// worktree, and an include on its branch or its git directory can name a
// filter there that the main checkout's configuration does not
// (`git-programs.ts` states where a filter starts). So where the configuration
// holds such an include, the worktree is made with no file first, its
// configuration is read in it, it is removed, and git makes it whole with what
// was read. The files are not written into the first one, by a `git reset`,
// for two reasons. Git runs `post-checkout` only where `git worktree add`
// writes the files, and then the hook a relative hooks folder names is the
// main checkout's (`git-hooks.ts#relativeHooks`), where a git started in the worktree would run the one a
// stage wrote. And a `git worktree add` that is ended takes back what it
// wrote, which the daemon's stop waits for (`under-way.ts`).
import { existsSync } from "node:fs";
import { type BoundedGit, commandOf, commitRunner, type CommitBounds, endedAtClose, gitLimitMs, overdue } from "./bounded-git";
import { HooksUnread, hookEnvironment, includesByWorktree, relativeHooks, withoutHooks, withSetting } from "./git-hooks";
import { BRANCH_OUTPUT_BYTES, closed, git } from "./worktree-git";
import { linkedAt } from "./worktree-loss";
import { MAIN_CHECKOUT } from "./worktree-repository";

/** How long, in milliseconds, a `git worktree add` that was ended has to exit. Git then deletes the files it wrote, and one killed in the middle of that leaves a folder that no git command removes. */
const ADD_GRACE_MS = 60_000;

/** How a making is run where it is not with the daemon's environment, under `gitLimitMs` and with the repository's hooks: its environment, its limit, and `none` for one that runs no hook. */
type Making = Pick<CommitBounds, "env" | "limitMs"> & { hooks?: "none" };

/** Why a git of a making failed, or null where it exited 0. */
const whyNot = (args: readonly string[], { code, ended, said }: BoundedGit): string | null => (code === 0 ? null : (ended ?? (said || `${commandOf(args)} failed`)));

/**
 * Runs `git worktree add` in the repository, which makes a worktree at
 * `folder` from `at`, a commit or a branch, with the further `options`. It
 * runs under one limit, `bounded-git.ts#gitLimitMs` where `making` gives none,
 * `ended` ends it as the limit does, and an ended one has `ADD_GRACE_MS` to
 * take back what it wrote. Where the configuration holds an include that asks
 * for the branch or the git directory, the worktree is made with no file and
 * removed before, as the head of this file states. It gives
 * null where git exited 0, and otherwise git's words, or the sentence that
 * says git was ended. What git left is the caller's to read, a worktree with
 * no file among it.
 */
export async function runAdd(repo: string, folder: string, options: readonly string[], at: string, ended?: AbortSignal, making: Making = {}): Promise<string | null> {
  const { hooks, limitMs = gitLimitMs() } = making;
  let { env } = making;
  const until = Date.now() + limitMs;
  const left = (): { limitMs: number; ended?: AbortSignal } => ({ limitMs: Math.max(1, until - Date.now()), ended });
  const run = commitRunner({ limitMs, ended, aborted: endedAtClose, graceMs: ADD_GRACE_MS });
  const add = (...first: string[]): string[] => ["worktree", "add", "--quiet", ...first, ...options, folder, at];
  let as: Parameters<typeof run>[3];
  try {
    const own = hooks === "none" ? null : await relativeHooks(repo, env, left());
    // The `git reset` of the making runs in the new worktree, whose files a stage can have written.
    if (own !== null) env = withSetting(env ?? process.env, "core.hooksPath", own);
    as = { env, hooks };
    if (await includesByWorktree(repo, env, left())) {
      // The repository's hooks see the whole making alone.
      const empty = whyNot(add(), await run(repo, add("--no-checkout"), undefined, { env, hooks: "none" }));
      if (empty !== null) return empty;
      as = { env: hooks === "none" ? await withoutHooks(folder, left(), env) : ((await hookEnvironment(folder, env, left(), { hooks: "kept" })) ?? env), hooks: "given" };
      const removes = ["worktree", "remove", "--force", "--force", folder];
      // A removal is never ended by the signal, as `takenBack` states.
      const removed = whyNot(removes, await commitRunner({ limitMs: gitLimitMs(), env })(repo, removes));
      if (removed !== null) return removed;
    }
  } catch (error) {
    if (!(error instanceof HooksUnread)) throw error;
    return error.by === null ? error.message : error.by === "limit" ? overdue(add(), limitMs) : endedAtClose(add());
  }
  return whyNot(add(), await run(repo, add(), undefined, as));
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
export async function addWorktree(repo: string, folder: string, options: readonly string[], at: string, ended?: AbortSignal, making: Making = {}): Promise<void> {
  const free = !existsSync(folder) && (await listedAt(repo, folder).then((own) => own === undefined, () => false));
  const words = await runAdd(repo, folder, options, at, ended, making);
  if (words === null) return;
  const left = free ? await takenBack(repo, folder) : "";
  if (left !== "" && ended?.aborted === true) console.error(`${closed(words)}${left}`);
  throw new Error(left === "" ? words : `${closed(words)}${left}`);
}
