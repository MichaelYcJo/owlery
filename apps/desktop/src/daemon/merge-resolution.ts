// What a merge commit's resolution changed: the paths where the committed
// result differs from git's own merge of its two parents, or why that cannot
// be read. The pull request check reads the same answer for the same commit
// (`pr-check/lib/merge_resolution.py`), and the reading of an inspection at a
// head reads it for each merge after the cleared commit
// (`commit-reads.ts#pathsSinceCleared`), as the order does for each merge
// after the last round's target (`round-commits.ts#mergesAfter`).
//
// git's own merge is the one the git that reads it makes, under the
// configuration that git reads. The pull request's runner holds no person's
// configuration, so each command here runs with no global and no system
// configuration of git and with no attributes file but the repository's own
// and one its configuration names (`RESOLUTION_ENV`): a merge driver or a `merge.*` setting of the person's
// own then changes neither reading, and a setting the repository's own
// configuration holds changes both where both read the same clone.
import { execGit } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** The paths a merge's resolution changed, in git's order, and why it cannot be read, else null; a merge that cannot be read has no path. */
export interface Resolution {
  paths: string[];
  why: string | null;
}

/** The environment git reads a resolution under, on top of the daemon's own: no global and no system configuration file, and no attributes file of the person's or the machine's but one the repository's own configuration names. Git reads the person's from `git/attributes` under `XDG_CONFIG_HOME`, or under `~/.config` where that is not set, though no configuration names it, and such a file can give a path a merge driver git holds itself. Git reads `safe.directory` from the configuration taken away here, so in a repository only the person's own configuration trusts, each command under this environment fails. */
export const RESOLUTION_ENV = { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_ATTR_NOSYSTEM: "1", XDG_CONFIG_HOME: "/dev/null" } as const;

/** The command that prints each path where a merge commit differs from git's own merge of its parents, with the merge after it. The submodule flag keeps a moved submodule pointer in the listing, and with no rename paired a moved file is both of its paths. */
const COMMAND = ["show", "--remerge-diff", "--ignore-submodules=none", "--no-renames", "--format=", "--name-only"];

/** The command that prints a commit followed by its parents, on one line. */
const PARENTS = ["rev-list", "--no-walk", "--parents"];

/** Why a commit of other than two parents cannot be read, as the pull request check says it. */
export function parentCountSays(count: number): string {
  return `it has ${String(count)} parent${count === 1 ? "" : "s"}, and git reads the resolution of a merge of two parents alone`;
}

/** Runs `command` with `rest` after it in the worktree under `RESOLUTION_ENV`, and gives what git printed, or why it failed: the first line it wrote to its error output, or that the command exited with its code, as the pull request check says it. */
function run(worktree: string, command: readonly string[], rest: readonly string[]): Promise<{ printed: string } | { why: string }> {
  return new Promise((done) => {
    execGit([...command, ...rest], { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, env: { ...process.env, ...RESOLUTION_ENV } }, (error, stdout, stderr) => {
      if (error === null) return done({ printed: stdout });
      const first = (stderr.trim().split("\n")[0] ?? "").trim();
      done({ why: first !== "" ? first : `\`git ${command.join(" ")}\` exited ${String(error.code ?? 1)}` });
    });
  });
}

/**
 * What the resolution of the commit `merge` changed, read as the pull
 * request check reads it: for a commit of exactly two parents, the paths
 * `git show --remerge-diff` prints for it, none for a merge git made and each
 * path a party resolved or changed in the merge commit, a file it moved as
 * both of its paths; for a commit of any
 * other count of parents, read from git's own listing of the commit, no
 * path and why it cannot be read; and for a commit at which either command
 * fails, as a git older than 2.36 fails for every merge, no path and the
 * first line git wrote to its error output. It writes nothing to the tree or
 * to a ref, and throws nothing.
 */
export async function mergeResolution(worktree: string, merge: string): Promise<Resolution> {
  const listed = await run(worktree, PARENTS, [merge]);
  if ("why" in listed) return { paths: [], why: listed.why };
  const parents = (listed.printed.split("\n")[0] ?? "").split(" ").filter((word) => word !== "").slice(1);
  if (parents.length !== 2) return { paths: [], why: parentCountSays(parents.length) };
  const done = await run(worktree, COMMAND, ["-z", merge]);
  if ("why" in done) return { paths: [], why: done.why };
  return { paths: done.printed.split("\0").filter((path) => path !== ""), why: null };
}

/**
 * The diff of what the resolution of the commit `merge` changed, as `git show
 * --remerge-diff` prints it under `RESOLUTION_ENV`, with three lines of context
 * whatever the repository's configuration sets for them, where `mergeResolution`
 * names its paths, or null where git cannot print it. A file the merge moved is
 * one entry there, which names both paths. A verifying round reads
 * it in place of the base's content a merge brought (`round-commits.ts`).
 */
export async function resolutionDiff(worktree: string, merge: string): Promise<string | null> {
  const done = await run(worktree, ["show", "--remerge-diff", "--ignore-submodules=none", "--format=", "-U3"], [merge]);
  return "why" in done ? null : done.printed;
}
