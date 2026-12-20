// The settle's worktree and the judgment's commit (issue #1633,
// `frame/design.md` *Scope* item 4 and H3), through the person's git: a
// detached, locked worktree of the person's clone at the tip of the release's
// branch, under Owlery's folder of worktrees, which a settler's session runs
// in; the commit of what that session changed, made from the worktree with
// indexes of its own, which takes only the paths the judgment's commit takes
// (`release-settle-judgment.ts#judgmentPaths`) and writes no ref; and the
// worktree's removal. It touches no checkout of the person's, no index of the
// repository's own and no branch. Whether a judgment is owed, its prompt and
// the paths it takes are `release-settle-judgment.ts`'s, and the steps that
// run a judgment are `daemon-release-settle-judgment.ts`'s.
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { releaseGit } from "./release-close-github";
import { type ReleaseDirectory, judgmentPaths, judgmentSubject } from "./release-settle-judgment";
import type { SettleReach } from "./release-settle-github";
import { SETTLE_TRAILER } from "./settle-removal";

/** The reason git's lock of a settle's worktree gives, which `git worktree list --porcelain` prints as `locked owlery settle worktree`. */
export const SETTLE_WORKTREE_REASON = "owlery settle worktree";

/** The start of a settle's worktree's folder name: the dot keeps it apart from every folder a title's slug gives, as a ready worktree's does. */
export const SETTLE_WORKTREE_PREFIX = ".owlery-settle-";

/** How many paths one `git add` is handed, so no call passes the system's bound on a command's arguments. */
const PATHS_A_CALL = 500;

/** The person's git in `folder` with `reach`'s environment and bounds, and with no signal, so a removal runs whatever ended the judgment, the daemon's close among them. */
const unbounded = (folder: string, reach: SettleReach) => releaseGit(folder, { ...reach.cli, ended: undefined });

/**
 * Removes the settle's worktree `worktree` of the repository whose folder is
 * `reach.folder`, with its lock, and its entry in git's list of the clone's
 * worktrees. It runs with no signal. A removal git refuses is named in the
 * daemon's log, and throws nothing.
 */
export async function removeSettleWorktree(reach: SettleReach, worktree: string): Promise<void> {
  try {
    await unbounded(reach.folder, reach)(["worktree", "remove", "--force", "--force", worktree]);
  } catch (error) {
    console.error(`the settle's worktree ${worktree} was not removed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Makes a settle's worktree of the repository whose folder is `reach.folder`,
 * at the commit `tip`, and gives its folder: `<root>/<the repository's folder
 * name>/.owlery-settle-<eight hexadecimal digits>`, `root` being Owlery's
 * folder of worktrees. Git makes it detached, so it holds no branch, and
 * locked with the reason `SETTLE_WORKTREE_REASON`, so no prune of the clone's
 * worktrees takes it while a session works in it, and with no hook of the
 * repository, since no person works in it. Where git fails, a worktree it
 * made is removed and the failure throws with git's words.
 */
export async function makeSettleWorktree(reach: SettleReach, root: string, tip: string): Promise<string> {
  const folder = join(root, basename(reach.folder), `${SETTLE_WORKTREE_PREFIX}${randomBytes(4).toString("hex")}`);
  mkdirSync(dirname(folder), { recursive: true });
  // The hooks are turned off through git's environment, so git's words of a failure name the command `git worktree`.
  const hookless = { ...reach.cli, env: { ...reach.cli.env, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.hooksPath", GIT_CONFIG_VALUE_0: "/dev/null" } };
  try {
    await releaseGit(reach.folder, hookless)(["worktree", "add", "--quiet", "--detach", "--lock", "--reason", SETTLE_WORKTREE_REASON, folder, tip]);
  } catch (error) {
    // The worktree may stand where git failed after it made it.
    await removeSettleWorktree(reach, folder);
    throw error;
  }
  return folder;
}

/** What the judgment's commit took of a session's changes: the commit, or null where it took no path, and the paths it took and left out, each in text order (`release-settle-judgment.ts#judgmentPaths`). */
export interface JudgmentMade {
  commit: string | null;
  takes: string[];
  leaves: string[];
}

/**
 * The judgment's commit of what a settler's session changed in the settle's
 * worktree `worktree` at `tip` (H3, A9, A11). Git reads the tip's tree into
 * an index file of its own, in a folder of the system's temporary folder
 * that it removes, adds every path of the worktree to it but those git
 * ignores, the paths the session removed and those it made among them, and
 * lists each path that differs from the tip, with no detection of
 * renames, so both sides of a moved file are listed. Of those, the commit
 * takes the paths `judgmentPaths` takes for the policy root and the
 * release's directories at the tip, each as the worktree holds it: git reads
 * the tip's tree into a second index of its own and adds those paths alone,
 * each as itself and no pattern. The commit's one parent is `tip`, its
 * subject `judgmentSubject(version)` and its one trailer `SETTLE_TRAILER`,
 * made with the person's git identity in the repository's folder, and with no
 * hook. No commit is made where it takes no path. It writes no ref, and
 * changes no file of the worktree and no index of the repository's own.
 */
export async function judgmentCommit(reach: SettleReach, given: { worktree: string; tip: string; version: string; policyRoot: string | null; directories: readonly ReleaseDirectory[] }): Promise<JudgmentMade> {
  const made = mkdtempSync(join(tmpdir(), "owlery-settle-judgment-"));
  try {
    const indexed = (name: string) => releaseGit(given.worktree, { ...reach.cli, env: { ...reach.cli.env, GIT_INDEX_FILE: join(made, name) } });
    const every = indexed("every");
    await every(["read-tree", given.tip]);
    await every(["add", "--all", "--", ":/"]);
    const changed = (await every(["diff", "--cached", "--name-only", "--no-renames", "-z", given.tip])).split("\0").filter((path) => path !== "");
    const { takes, leaves } = judgmentPaths({ changed, policyRoot: given.policyRoot, directories: given.directories });
    if (takes.length === 0) return { commit: null, takes, leaves };
    const taken = indexed("taken");
    await taken(["read-tree", given.tip]);
    for (let at = 0; at < takes.length; at += PATHS_A_CALL) await taken(["add", "--all", "--", ...takes.slice(at, at + PATHS_A_CALL).map((path) => `:(literal)${path}`)]);
    const tree = (await taken(["write-tree"])).trim();
    const commit = (await releaseGit(reach.folder, reach.cli)(["commit-tree", tree, "-p", given.tip, "-m", judgmentSubject(given.version), "-m", SETTLE_TRAILER])).trim();
    return { commit, takes, leaves };
  } finally {
    rmSync(made, { recursive: true, force: true });
  }
}
