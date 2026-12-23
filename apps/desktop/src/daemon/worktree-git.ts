// How the modules of a work item's git side run git: `git`, which gives what
// git printed and throws git's words where it fails, and `gitIn`, which gives
// whether it failed with its words and the lines it printed; the bound on
// what a read of a branch's log or diff, or of the repository's refs, holds;
// and the read of a local branch that the making, the naming and the removal
// of a branch share.
import { execFile } from "node:child_process";

/**
 * How much of git's output a read of a branch's log or diff, or of the
 * repository's branches, holds. `--numstat` prints a line for every file, and
 * the lists are cut to their length only after the read, so the limit Node
 * gives a child's output, a megabyte, ends the read of a branch that changed
 * some thousands of files, and of a repository that holds as many branches.
 */
export const BRANCH_OUTPUT_BYTES = 256 * 1024 * 1024;

export function git(cwd: string, args: string[], maxBuffer = 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile("git", args, { cwd, encoding: "utf8", maxBuffer }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout);
    });
  });
}

export async function branchExists(repo: string, branch: string): Promise<boolean> {
  try {
    await git(repo, ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`]);
    return true;
  } catch {
    return false;
  }
}

/** Runs git in a worktree, and gives whether it failed, its words, and the lines it printed. `env` is what the child's environment holds beside the daemon's, such as the locale a caller that reads git's words needs. */
export function gitIn(worktree: string, args: string[], env: Record<string, string> = {}): Promise<{ failed: boolean; said: string; printed: string[] }> {
  return new Promise((done) => {
    execFile("git", args, { cwd: worktree, encoding: "utf8", env: { ...process.env, ...env } }, (error, stdout, stderr) => done({ failed: error !== null, said: `${stderr}${stdout}`.trim() || (error?.message ?? ""), printed: stdout.split("\n").filter((line) => line !== "") }));
  });
}
