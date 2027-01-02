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
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { listedWords } from "./chain/says";
import { plantedIn } from "./planted-gitlinks";
import { releaseGit } from "./release-close-github";
import { type ReleaseDirectory, judgmentPaths, judgmentSubject } from "./release-settle-judgment";
import type { SettleReach } from "./release-settle-github";
import { respellNamed } from "./respelled-records";
import { SETTLE_TRAILER } from "./settle-removal";
import { treeCommit } from "./signed-tree-commit";
import { pathSaid } from "./taken-back-copies";
import { addWorktree } from "./worktree-making";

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

/** The folder under Owlery's folder of worktrees `root` in which the settle's worktrees of the repository whose folder is `folder` are made. */
const placeOf = (root: string, folder: string): string => join(root, basename(folder));

/** The path itself, and the path with every link resolved where it stands, so a path git prints through either reads as the same place. */
function spellings(path: string): Set<string> {
  const each = new Set([path]);
  try {
    each.add(realpathSync(path));
  } catch {
    // A folder that does not stand has no other spelling.
  }
  return each;
}

/**
 * The settle's worktrees of the repository whose folder is `reach.folder`
 * that git's list of the clone's worktrees holds, as a daemon that ended
 * while a settler's session ran leaves them (#1633's `frame/design.md` A13):
 * each worktree whose folder stands in `<root>/<the repository's folder
 * name>`, whose name opens with `SETTLE_WORKTREE_PREFIX`, and whose lock
 * gives the reason `SETTLE_WORKTREE_REASON`, whether its folder still stands
 * or not, in the order git lists them. It reads the list with no signal and
 * throws git's words where git fails.
 */
export async function leftSettleWorktrees(reach: SettleReach, root: string): Promise<string[]> {
  const place = spellings(placeOf(root, reach.folder));
  const listed = await unbounded(reach.folder, reach)(["worktree", "list", "--porcelain"]);
  return listed
    .split("\n\n")
    .map((block) => block.split("\n"))
    .filter((lines) => lines.includes(`locked ${SETTLE_WORKTREE_REASON}`))
    .map((lines) => (lines[0] ?? "").replace(/^worktree /u, ""))
    .filter((path) => basename(path).startsWith(SETTLE_WORKTREE_PREFIX) && place.has(dirname(path)));
}

/**
 * Makes a settle's worktree of the repository whose folder is `reach.folder`,
 * at the commit `tip`, and gives its folder: `<root>/<the repository's folder
 * name>/.owlery-settle-<eight hexadecimal digits>`, `root` being Owlery's
 * folder of worktrees. Git makes it detached, so it holds no branch, and
 * locked with the reason `SETTLE_WORKTREE_REASON`, so no prune of the clone's
 * worktrees takes it while a session works in it, and with no hook of the
 * repository, since no person works in it. Where git fails, it throws with
 * git's words, and what git left of the worktree is taken back
 * (`worktree-making.ts#addWorktree`).
 */
export async function makeSettleWorktree(reach: SettleReach, root: string, tip: string): Promise<string> {
  const folder = join(placeOf(root, reach.folder), `${SETTLE_WORKTREE_PREFIX}${randomBytes(4).toString("hex")}`);
  mkdirSync(dirname(folder), { recursive: true });
  const { env, limitMs, ended } = reach.cli;
  await addWorktree(reach.folder, folder, ["--detach", "--lock", "--reason", SETTLE_WORKTREE_REASON], tip, ended, { env: { ...env, GIT_TERMINAL_PROMPT: "0" }, limitMs, hooks: "none" }).catch((error: unknown) => {
    const said = error instanceof Error ? error.message : String(error);
    throw new Error(said.startsWith("git worktree add") ? said : `git worktree add failed: ${said}`);
  });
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
