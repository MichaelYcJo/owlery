// How the modules of a work item's git side run git: `git`, which gives what
// git printed and throws git's words where it fails, `gitSaying`, which gives
// its warnings beside, and `gitIn`, which gives
// whether it failed with its words and the lines it printed; the bound on
// what a read of a branch's log or diff, or of the repository's refs, holds;
// the read of a local branch that the making, the naming and the removal of a
// branch share, and that of the branch a folder's `HEAD` is on; the environment of a git that runs no hook of the repository
// (`withoutHooks`), for what Owlery takes back or puts back; and git's words
// as a sentence (`closed`).
import { execGit } from "./bounded-git";

/**
 * How much of git's output a read of a branch's log or diff, or of the
 * repository's branches, holds. `--numstat` prints a line for every file, and
 * the lists are cut to their length only after the read, so the limit Node
 * gives a child's output, a megabyte, ends the read of a branch that changed
 * some thousands of files, and of a repository that holds as many branches.
 */
export const BRANCH_OUTPUT_BYTES = 256 * 1024 * 1024;

/** Runs git in a folder, and gives what it printed and what it said beside, such as a warning. It throws git's words where git failed. `env` is git's environment, the daemon's own where none is given. */
export function gitSaying(cwd: string, args: string[], maxBuffer = 1024 * 1024, env?: NodeJS.ProcessEnv): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execGit(args, { cwd, encoding: "utf8", maxBuffer, env }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve({ stdout, stderr });
    });
  });
}

/** What `gitSaying` gives of git's output alone. */
export async function git(...of: Parameters<typeof gitSaying>): Promise<string> {
  return (await gitSaying(...of)).stdout;
}

export async function branchExists(repo: string, branch: string): Promise<boolean> {
  try {
    await git(repo, ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`]);
    return true;
  } catch {
    return false;
  }
}

/** The name of the branch HEAD is on in the folder, or null where it is on none. */
export async function branchOfHead(folder: string): Promise<string | null> {
  try {
    const ref = (await git(folder, ["symbolic-ref", "--quiet", "HEAD"])).trim();
    return ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : null;
  } catch {
    return null;
  }
}

/** Runs git in a worktree, and gives whether it failed, its words, and the lines it printed. `env` is what the child's environment holds beside the daemon's, such as the locale a caller that reads git's words needs. */
export function gitIn(worktree: string, args: string[], env: Record<string, string> = {}): Promise<{ failed: boolean; said: string; printed: string[] }> {
  return new Promise((done) => {
    execGit(args, { cwd: worktree, encoding: "utf8", env: { ...process.env, ...env } }, (error, stdout, stderr) => done({ failed: error !== null, said: `${stderr}${stdout}`.trim() || (error?.message ?? ""), printed: stdout.split("\n").filter((line) => line !== "") }));
  });
}

/** The environment of a git that runs none of the repository's hooks: those of its hooks folder, and those its configuration names, which git 2.54 and later run beside them. */
export async function withoutHooks(repo: string): Promise<Record<string, string>> {
  const named = (await git(repo, ["config", "--null", "--name-only", "--get-regexp", "^hook\\..*\\.event$"]).catch(() => "")).split("\0").filter((key) => key !== "");
  const set: [string, string][] = [["core.hooksPath", "/dev/null"], ...named.map((key): [string, string] => [`${key.slice(0, -".event".length)}.enabled`, "false"])];
  const given = Number(process.env.GIT_CONFIG_COUNT ?? 0) || 0;
  const env = { ...process.env, GIT_CONFIG_COUNT: String(given + set.length) } as Record<string, string>;
  set.forEach(([key, value], index) => Object.assign(env, { [`GIT_CONFIG_KEY_${String(given + index)}`]: key, [`GIT_CONFIG_VALUE_${String(given + index)}`]: value }));
  return env;
}

/** Git's words, or why git was ended, closed as a sentence. */
export const closed = (words: string): string => (/[.!?]$/u.test(words) ? words : `${words}.`);
