// The settle's worktree and the judgment's commit (issue #1633,
// `frame/design.md` *Scope* item 4 and H3), through the person's git: a
// detached, locked worktree of the person's clone at the tip of the release's
// branch, under Owlery's folder of worktrees, which a settler's session runs
// in; the commit of what that session changed, made from the worktree with
// indexes of its own, which takes only the paths the judgment's commit takes
// (`release-settle-judgment.ts#judgmentPaths`) and writes no ref; and the
// worktree's removal, and the reading of the settle's worktrees a daemon that
// ended left in the clone's list. It touches no checkout of the person's, no index of the
// repository's own and no branch. Whether a judgment is owed, its prompt and
// the paths it takes are `release-settle-judgment.ts`'s, and the steps that
// run a judgment are `daemon-release-settle-judgment.ts`'s.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { listedWords } from "./chain/says";
import { plantedIn } from "./planted-gitlinks";
import { releaseGit } from "./release-close-github";
import { type ReleaseDirectory, judgmentPaths, judgmentSubject } from "./release-settle-judgment";
import type { SettleReach } from "./release-settle-github";
import { respellNamed } from "./respelled-records";
import { type SessionWorktree, leftSessionWorktrees, makeSessionWorktree, removeSessionWorktree } from "./session-worktrees";
import { SETTLE_TRAILER } from "./settle-removal";
import { treeCommit } from "./signed-tree-commit";
import { pathSaid } from "./taken-back-copies";

/** The reason git's lock of a settle's worktree gives, which `git worktree list --porcelain` prints as `locked owlery settle worktree`. */
export const SETTLE_WORKTREE_REASON = "owlery settle worktree";

/** The start of a settle's worktree's folder name. */
export const SETTLE_WORKTREE_PREFIX = ".owlery-settle-";

/** A settle's worktree among those Owlery makes for a session of its own. */
const SETTLE: SessionWorktree = { prefix: SETTLE_WORKTREE_PREFIX, reason: SETTLE_WORKTREE_REASON, named: "the settle's worktree" };

/** How many paths one `git add` is handed, so no call passes the system's bound on a command's arguments. */
const PATHS_A_CALL = 500;

/** Removes the settle's worktree `worktree` of the repository whose folder is `reach.folder` (`session-worktrees.ts#removeSessionWorktree`), whatever ended the judgment, the daemon's close among them. */
export const removeSettleWorktree = (reach: SettleReach, worktree: string): Promise<void> => removeSessionWorktree(SETTLE, reach.folder, worktree, reach.cli.env);

/** The settle's worktrees of the repository whose folder is `reach.folder` that a daemon that ended while a settler's session ran left below Owlery's folder of worktrees `root` (`session-worktrees.ts#leftSessionWorktrees`, #1633's `frame/design.md` A13). */
export const leftSettleWorktrees = (reach: SettleReach, root: string): Promise<string[]> => leftSessionWorktrees(SETTLE, reach.folder, root, reach.cli.env);

/** Makes a settle's worktree of the repository whose folder is `reach.folder`, at the commit `tip`, below Owlery's folder of worktrees `root`, under the limit and the signal of `reach`, and gives its folder (`session-worktrees.ts#makeSessionWorktree`). */
export const makeSettleWorktree = (reach: SettleReach, root: string, tip: string): Promise<string> => makeSessionWorktree(SETTLE, reach.folder, root, tip, reach.cli);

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
 * each as itself and no pattern, a record among them without the folders of the
 * person's machine the session wrote there (`respelled-records.ts#respellNamed`). The commit's one parent is `tip`, its
 * subject `judgmentSubject(version)` and its one trailer `SETTLE_TRAILER`.
 * It is unsigned whatever the person's settings say, since the settle makes
 * it again with a signature as it is about to push it
 * (`signed-tree-commit.ts`). No commit is made where it takes no path. It
 * writes no ref, and changes no other file of the worktree and no index of the
 * repository's own.
 * Before any of it, it throws where a repository stands inside the worktree:
 * git made the worktree with none, so the session left it, and the adding of
 * every path could enter it.
 */
export async function judgmentCommit(reach: SettleReach, given: { worktree: string; tip: string; version: string; policyRoot: string | null; directories: readonly ReleaseDirectory[] }): Promise<JudgmentMade> {
  const planted = await plantedIn(given.worktree, new Map());
  if (planted.length > 0) throw new Error(`the session left ${listedWords(planted.map(({ path }) => pathSaid(path)))} in the settle's worktree, where git would run what the settings of a repository name, so Owlery commits nothing of it`);
  const made = mkdtempSync(join(tmpdir(), "owlery-settle-judgment-"));
  try {
    const indexed = (name: string) => releaseGit(given.worktree, { ...reach.cli, env: { ...reach.cli.env, GIT_INDEX_FILE: join(made, name) } });
    const every = indexed("every");
    await every(["read-tree", given.tip]);
    await every(["add", "--all", "--", ":/"]);
    const changed = (await every(["diff", "--cached", "--name-only", "-z", given.tip])).split("\0").filter((path) => path !== "");
    const { takes, leaves } = judgmentPaths({ changed, policyRoot: given.policyRoot, directories: given.directories });
    if (takes.length === 0) return { commit: null, takes, leaves };
    await respellNamed(given.worktree, takes, given.tip);
    const taken = indexed("taken");
    await taken(["read-tree", given.tip]);
    for (let at = 0; at < takes.length; at += PATHS_A_CALL) await taken(["add", "--all", "--", ...takes.slice(at, at + PATHS_A_CALL).map((path) => `:(literal)${path}`)]);
    const tree = (await taken(["write-tree"])).trim();
    const commit = await treeCommit(releaseGit(reach.folder, reach.cli), null, { tree, parent: given.tip, message: `${judgmentSubject(given.version)}\n\n${SETTLE_TRAILER}` });
    return { commit, takes, leaves };
  } finally {
    rmSync(made, { recursive: true, force: true });
  }
}
