// What deleting a work item would remove, read in its repository, in its
// worktree, in the store of an archive that removed its folder and among the
// copies kept of texts Owlery took back or wrote over (`readLoss`), and the
// removal of its worktree and of its branch, each through the one git command
// that removes it. The worktrees git lists (`listedWorktrees`) are read here,
// by the making of a worktree and by the making and the rename of a branch,
// and the linked worktree at a folder (`linkedAt`) here, by the making of a
// worktree and by an archive's store (`worktree-archive.ts`).
import { createHash } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { type WorkItemLoss } from "../shared/protocol-work-item";
import { type CommitBounds, commitRunner, endedAtClose, gitLimitMs } from "./bounded-git";
import { branchHead } from "./branch-since-base";
import { CONFIG_LIMIT_MS, inConfigTurn } from "./config-turns";
import { pastFailedFilters } from "./failed-filters";
import { pastFlags } from "./index-copy";
import { type Planted, unlookedSays } from "./planted-gitlinks";
import { plantedNow } from "./planted-gitlinks-kept";
import { unopened } from "./submodule-look";
import { type SubmodulesLost, submodulesLost } from "./submodule-loss";
import { BRANCH_OUTPUT_BYTES, branchExists, git, gitIn, gitSaying } from "./worktree-git";
import type { BegunPush } from "./work-item-writes";
import { MAIN_CHECKOUT } from "./worktree-repository";

/** How many entries each list of a loss carries. */
const LOSS_LISTED = 500;

/** One worktree as `git worktree list --porcelain` prints it: its folder, the commit its `HEAD` is at, the local branch it has checked out, or null where it has none, whether it is locked, and the reason its lock gives, or null where it is not locked or its lock gives none. */
interface ListedWorktree {
  folder: string;
  head: string | null;
  branch: string | null;
  locked: boolean;
  lockReason: string | null;
}

/** Every worktree `git worktree list --porcelain` printed, the first of them the main checkout or the git directory (`worktree-repository.ts#MAIN_CHECKOUT`), and the others the linked worktrees. */
export function listedWorktrees(listed: string): ListedWorktree[] {
  return listed.split("\n\n").flatMap((block) => {
    const lines = block.split("\n");
    const value = (key: string): string | null => lines.find((line) => line.startsWith(`${key} `))?.slice(key.length + 1) ?? null;
    const folder = value("worktree");
    if (folder === null) return [];
    const ref = value("branch");
    return [{ folder, head: value("HEAD"), branch: ref !== null && ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : null, locked: lines.some((line) => line === "locked" || line.startsWith("locked ")), lockReason: value("locked") }];
  });
}

/** A folder's path with every link in it followed, so two spellings of one folder compare equal. A folder that is gone is spelt by its parent's path, and one whose parent is gone too as it was given. */
export function placeOf(folder: string): string {
  try {
    return realpathSync(folder);
  } catch {
    try {
      return join(realpathSync(dirname(folder)), basename(folder));
    } catch {
      return folder;
    }
  }
}

/** The linked worktree git lists at a folder, or undefined where it lists none there. The main checkout is none, whatever folder is asked for. */
export function linkedAt(listed: string, folder: string): ListedWorktree | undefined {
  const place = placeOf(folder);
  return listedWorktrees(listed)
    .slice(1)
    .find((known) => placeOf(known.folder) === place);
}

/** The git directory of the linked worktree git lists at a folder, by the entry of the repository that names the folder, which stands where the folder is gone too. It throws where no entry names it. */
export async function gitDirectoryOf(repo: string, folder: string): Promise<string> {
  const entries = join((await git(repo, ["rev-parse", "--path-format=absolute", "--git-common-dir"])).trim(), "worktrees");
  const place = placeOf(folder);
  for (const name of await readdir(entries)) {
    const directory = join(entries, name);
    const named = await readFile(join(directory, "gitdir"), "utf8").catch(() => null);
    if (named !== null && placeOf(dirname(resolve(directory, named.trim()))) === place) return directory;
  }
  throw new Error(`Owlery did not find the git directory of the worktree ${folder}`);
}

/** What the store of an archive that removed a work item's folder keeps, as a delete's loss names it (`worktree-archive.ts#storedWork`): the store's folder, the archived commit, whether the store bundles commits, and the kept paths by the kinds a loss names. */
export interface StoredWork {
  folder: string;
  commit: string;
  bundle: boolean;
  uncommitted: string[];
  untracked: string[];
  ignored: string[];
}

/** The subject a loss gives the archived commit where git no longer holds it and the store's bundle does. */
export const BUNDLED_ONLY = "Git no longer holds this commit, and the archive's bundle keeps it.";

/** What a delete of a work item would remove, and whether git removes its worktree only by force for the submodules in it, whatever the loss names. */
export interface LossRead {
  loss: WorkItemLoss;
  forced: boolean;
}

/** What a removal takes of the submodules of a worktree that is none. */
const NO_SUBMODULES: SubmodulesLost = { forced: false, submodules: [], commits: [], uncommitted: [], untracked: [], ignored: [] };

/** The first `LOSS_LISTED` of the entries, and how many there are. */
function cut<T>(entries: T[]): { listed: T[]; count: number } {
  return { listed: entries.slice(0, LOSS_LISTED), count: entries.length };
}

/**
 * What deleting a work item would remove, read in its repository and in its
 * worktree. Nothing is removed, nothing is fetched, and a remote's branches
 * are read as the clone holds them.
 *
 * `branch` is the branch a delete would remove, or null where it removes
 * none: the work item has no branch, or its branch is one Owlery did not
 * make, which stays. The commits are those the branch or the worktree's
 * `HEAD` holds and no other local branch, no remote's branch and no tag
 * holds, so a branch that stays holds its own commits and they are no
 * loss. `--all` is not
 * what they are read against: it takes the worktree's own `HEAD`, which
 * hides every one of them. The worktree's files are read only where git
 * lists a linked worktree at the folder and the folder stands: in any other
 * folder git would answer for whichever repository the folder is inside.
 * The untracked files are listed each by its own path, and the ignored ones
 * with a folder as one name, which takes two reads.
 *
 * What goes of the submodules there joins the lists by kind
 * (`submodule-loss.ts#submodulesLost`), the commits and the files each under
 * its submodule's path, and a sentence for each thing Owlery could not read
 * among the files with changes, a folder of the worktree git could not open
 * among them. `submodules` names those whose repositories
 * go. Git removes a worktree whose submodule was made ready only by force,
 * whether or not anything there would be lost, which `forced` says.
 *
 * `stored` is what the store of an archive that removed the work item's
 * folder keeps, or null where no archive did. Its kept paths join the lists
 * by kind, its folder is the loss's `archive`, and its archived commit is a
 * tip the commits are read from, where git holds it. Where git no longer
 * holds it and the store bundles commits, the archived commit is listed
 * alone, as one the bundle keeps. Where git reads nothing in the
 * repository's folder, a delete removes nothing on disk, the store neither,
 * so the lists stay empty and `archive` names the store that stays.
 *
 * `copies` are the texts the daemon keeps of what was written in the work
 * item's merges that it took back, at a record a stage wrote again
 * (`cut-commit.ts#takesBack`) and at one Owlery put back after a stage
 * (`session-record.ts#HeldRecords`), each by its path from the run folder, and
 * each folder of them the daemon cannot read, by its path and a slash
 * (`taken-back-copies.ts#keptTexts`). They join the untracked files, which a
 * delete loses only by force: it removes the texts with the worktree, and
 * leaves every copy where it cannot read one of their folders.
 *
 * `baseCommit` is the commit the work item started at, or null where the
 * caller names none. A submodule's commit it named already is no loss
 * (`submodule-loss.ts#submodulesLost`).
 *
 * `push` is a push of Owlery's whose landing the read leaves out, or null for
 * a read of what stands: the one remote-tracking branch it writes is read as
 * it stood before the push, and everything else as it stands now. A commit is
 * left out of a loss only where a ref that stays after the delete holds it, and
 * the commit that branch stood at before is no ref. So where the delete would
 * lose, as the refs stand now, a commit that this read leaves out, as once
 * somebody else deleted or moved the branch on the remote and a fetch brought
 * that, the read gives what stands.
 */
export async function readLossToRemove(repo: string, branch: string | null, worktree: string, stored: StoredWork | null = null, copies: readonly string[] = [], baseCommit: string | null = null, push: BegunPush | null = null): Promise<LossRead> {
  const nothing = { branch: null, worktree: null, commits: [], commitCount: 0, uncommitted: [], uncommittedCount: 0, untracked: [], untrackedCount: 0, ignored: [], ignoredCount: 0, submodules: [], submoduleCount: 0, blocked: null };
  let listed: string;
  try {
    listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
  } catch {
    const archive = stored?.folder ?? null;
    return { loss: { ...nothing, archive, unreachable: true, stamp: createHash("sha256").update(JSON.stringify(["unreachable", archive])).digest("hex") }, forced: false };
  }
  const own = linkedAt(listed, worktree);
  const tip = branch === null ? null : await branchHead(repo, branch);
  const elsewhere = branch === null ? undefined : listedWorktrees(listed).find((known) => known.branch === branch && known.folder !== own?.folder);
  const blocked = elsewhere ? `The branch ${branch} is checked out in ${elsewhere.folder}, so it cannot be deleted.` : own?.locked ? `The worktree ${own.folder} is locked, so git does not remove it.` : null;
  const archived = stored === null || (await gitIn(repo, ["cat-file", "-e", `${stored.commit}^{commit}`])).failed ? null : stored.commit;
  const tips = [...new Set([tip, own?.head ?? null, archived].filter((commit): commit is string => commit !== null))];
  // Every commit is read, so the stamp differs for one the list leaves out. The names of the refs reach git as patterns under their kinds, and a branch's name holds none of a pattern's characters.
  const unheld = async (remotes: string[]): Promise<string> => (tips.length === 0 ? "" : await git(repo, ["log", "--format=%H%x1f%h%x1f%s", ...tips, "--not", ...(branch === null ? [] : [`--exclude=${branch}`]), "--branches", ...remotes, "--tags", "--"], BRANCH_OUTPUT_BYTES));
  const before = push === null ? null : await unheld([`--exclude=${push.remote}/${push.branch}`, "--remotes", ...(push.before === null ? [] : [push.before])]);
  // Read after the one without the push, so a branch of the remote that goes between the two is missed by neither.
  const now = await unheld(["--remotes"]);
  const named = new Set(before?.split("\n"));
  const log = before !== null && now.split("\n").every((commit) => commit === "" || named.has(commit)) ? before : now;
  let status = "";
  let others = "";
  // A sentence for each folder git could not open, whose files it names in no list.
  let shut: string[] = [];
  let planted: Planted | null = null;
  if (own !== undefined && existsSync(own.folder)) {
    // NUL ends each path, so a path is as it is on disk. A moved file is two entries, each with one path. A repository a stage planted here is named as one nobody looked inside.
    planted = await plantedNow(own.folder);
    // A file whose filter failed is named by its bytes on disk (`failed-filters.ts`), one whose entry of the index has git pass over it is compared (`index-copy.ts`), and no program that watches files answers for the disk, so the loss leaves no change out.
    status = (await pastFailedFilters(own.folder, (options) => pastFlags(own.folder, (env) => git(own.folder, ["--no-optional-locks", "-c", "core.fsmonitor=false", ...options, "status", "--porcelain=v1", "-z", "--untracked-files=all"], BRANCH_OUTPUT_BYTES, env)))).value;
    const listing = await gitSaying(own.folder, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "-z"], BRANCH_OUTPUT_BYTES, { ...process.env, LC_ALL: "C" });
    others = listing.stdout;
    shut = unopened(listing.stderr);
  }
  const inside = own === undefined ? NO_SUBMODULES : await submodulesLost(await gitDirectoryOf(repo, own.folder), existsSync(own.folder) ? own.folder : null, new Set(planted === null || "unread" in planted ? [] : planted.named.map(({ path }) => path)), baseCommit);
  const entries = status.split("\0").filter((entry) => entry.length > 3);
  const bundled = stored !== null && archived === null && stored.bundle ? [{ hash: stored.commit.slice(0, 7), subject: BUNDLED_ONLY }] : [];
  const commits = cut([...log.split("\n").filter((line) => line !== "").map((line) => { const [, hash = "", ...subject] = line.split("\x1f"); return { hash, subject: subject.join("\x1f") }; }), ...bundled, ...inside.commits]);
  // A path a cut restore put back and the store keeps too is named once.
  const joined = (read: string[], kept: readonly string[]): string[] => [...new Set([...read, ...kept])];
  const uncommitted = cut(joined(entries.filter((entry) => !entry.startsWith("?? ")).map((entry) => entry.slice(3)), [...shut, ...inside.uncommitted, ...(stored?.uncommitted ?? []), ...(planted === null ? [] : unlookedSays(planted))]));
  const untracked = cut(joined(entries.filter((entry) => entry.startsWith("?? ")).map((entry) => entry.slice(3)), [...inside.untracked, ...(stored?.untracked ?? []), ...copies]));
  const ignored = cut(joined(others.split("\0").filter((path) => path !== ""), [...inside.ignored, ...(stored?.ignored ?? [])]));
  const submodules = cut(inside.submodules);
  const held = { branch: tip === null ? null : branch, worktree: own?.folder ?? null, archive: stored?.folder ?? null, blocked, unreachable: false };
  const loss = {
    ...held,
    commits: commits.listed,
    commitCount: commits.count,
    uncommitted: uncommitted.listed,
    uncommittedCount: uncommitted.count,
    untracked: untracked.listed,
    untrackedCount: untracked.count,
    ignored: ignored.listed,
    ignoredCount: ignored.count,
    submodules: submodules.listed,
    submoduleCount: submodules.count,
    stamp: createHash("sha256").update(JSON.stringify([held, log, status, others, shut, inside, stored, copies])).digest("hex"),
  };
  return { loss, forced: inside.forced };
}

/** The loss `readLossToRemove` reads, for a party that removes nothing by it. */
export async function readLoss(...of: Parameters<typeof readLossToRemove>): Promise<WorkItemLoss> {
  return (await readLossToRemove(...of)).loss;
}

/** Whether an entry of the folder, at any depth, was made, moved or removed at the moment `since` or after it, as the times of its folders say. No link is followed. A folder that cannot be read says nothing. */
async function changedSince(folder: string, since: number): Promise<boolean> {
  try {
    if ((await stat(folder)).mtimeMs >= since) return true;
    for (const entry of await readdir(folder, { withFileTypes: true })) if (entry.isDirectory() && (await changedSince(join(folder, entry.name), since))) return true;
  } catch {
    // A file system that refuses the read leaves the question open, and git's words stand alone.
  }
  return false;
}

/**
 * Removes the linked worktree git lists at a folder, with `git worktree
 * remove`, and with `--force` only where `force` is true: without it git
 * itself refuses a worktree that holds a changed or an untracked file, and
 * its sentence is the error. The ignored files go with the folder either
 * way. Where git lists no linked worktree at the folder, the main checkout's
 * folder among them, nothing is removed: no file is ever removed but through
 * that one command.
 *
 * Without the force, git runs `git status` in the worktree, which can start
 * the hook of a change of the index there. So the removal runs with the hooks
 * off, as a git in the worktree does (`git-hooks.ts`), and where the hooks'
 * names cannot be read, nothing is removed and the error is git's words. A
 * forced one starts no git in the worktree and no hook.
 *
 * Git runs under `bounded-git.ts#gitLimitMs`. Where it was ended there, what
 * stands answers. A worktree that is gone, folder and entry, was removed.
 * Otherwise it throws the sentence that names the command and the limit, and
 * adds that the folder is gone, or that a part of it may be gone, where git
 * had begun to delete it: git deletes the files first and its entry last, so
 * it still lists the worktree. A folder that lost its `.git` file gets it
 * again from `git worktree repair`, since git reads and removes no worktree
 * without it, so a later removal goes on from what is left. Where that
 * fails, the error says so in git's words.
 */
export async function removeWorktree(repo: string, worktree: string, force: boolean): Promise<void> {
  const own = linkedAt(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES), worktree);
  if (own === undefined) return;
  const began = Date.now();
  const removed = await commitRunner({ limitMs: gitLimitMs(), ...(force ? {} : { hooks: { of: own.folder } }) })(repo, ["worktree", "remove", ...(force ? ["--force"] : []), own.folder]);
  if (removed.code === 0) return;
  if (removed.ended === null) throw new Error(removed.said || "git worktree remove failed");
  if (!existsSync(own.folder)) {
    const left = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES).catch(() => null);
    if (left !== null && linkedAt(left, worktree) === undefined) return;
    throw new Error(`${removed.ended}. The folder ${own.folder} is gone, and git still lists it as a worktree.`);
  }
  if (!(await changedSince(own.folder, began))) throw new Error(removed.ended);
  const repaired = existsSync(join(own.folder, ".git")) ? "" : await git(repo, ["worktree", "repair"]).then(() => "", (error: unknown) => ` Git could not repair the worktree that is left: ${error instanceof Error ? error.message : String(error)}`);
  throw new Error(`${removed.ended}. A part of the folder ${own.folder} may be gone, and git still lists it as a worktree.${repaired}`);
}

/**
 * Removes a local branch of the repository, with `git branch -D` under
 * `limitMs`, where it exists. Git removes the branch's section of the
 * repository's `config` with it, so the removal takes that file's turn
 * (`config-turns.ts#inConfigTurn`). No ref of a remote is named to git, and
 * nothing is pushed.
 *
 * `bounds` says that a branch Owlery takes back goes with the hooks off
 * (`CommitBounds.hooks`). It also gives the signal of the daemon's
 * close, for a removal a person's delete asks for: `ended` ends that git as
 * the limit does, and a removal whose turn comes after it starts nothing.
 *
 * It returns null where git exited 0, and where the branch did not exist.
 * Where git did not exit 0 and the branch is gone, it returns a sentence that
 * says so with git's words, or that git was ended. Where the branch stands,
 * or git cannot say, it throws them.
 */
export async function removeBranch(repo: string, branch: string, limitMs = CONFIG_LIMIT_MS, bounds: Pick<CommitBounds, "hooks" | "ended"> = {}): Promise<string | null> {
  if (!(await branchExists(repo, branch))) return null;
  return inConfigTurn(
    repo,
    async (run) => {
      const ended = await run(repo, ["branch", "-D", "--", branch]);
      if (ended.code === 0) return null;
      const words = ended.ended ?? (ended.said || "git branch -D failed");
      const refs = await git(repo, ["for-each-ref", "--format=%(refname)", `refs/heads/${branch}`]).catch(() => null);
      if (refs === null || refs.split("\n").includes(`refs/heads/${branch}`)) throw new Error(words);
      return `The branch ${branch} is gone, but git did not say that it finished: ${/[.!?]$/u.test(words) ? words : `${words}.`}`;
    },
    limitMs,
    { ...bounds, aborted: endedAtClose },
  );
}
