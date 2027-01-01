// What stands in a work item's worktree that no review read (#2086): the
// files that differ from the commit a round or an inspection read last, and
// the files git ignores that changed while a stage whose session may write
// ran. A hook of the repository runs files of the folder it starts in, so an
// act that would run one in the worktree asks this first. What the act then
// does, and what it says, is its own.
//
// A session writes the worktree's index too, and can tell git there to pass
// over a file it changed. So the files are compared through an index made for
// this read from the commit alone, and git reads each of them. A session can
// write the clone's refs as well. So git reads the commit as it was made, past
// any replacement (`worktree-git.ts#AS_MADE`), and what the remote's base
// branch holds is asked of the remote.
import { lstatSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { ROUNDS_FOLDER, roundNumber } from "./chain/record-names";
import { commitNamed, fileAt, filesAt, heldCommit, holdsCommit, sharedCommit } from "./commit-reads";
import { pastFailedFilters } from "./failed-filters";
import { ignoredSays } from "./gate-where";
import { type GitHubCli, NoRemoteNamed, fetchCommit, pushTarget, remoteBranchHead } from "./github";
import type { IgnoredSaid } from "./ignored-reads";
import { verdictAt } from "./inspection-state";
import { readRoundRecord } from "./round-record";
import { lookWhole } from "./submodule-look";
import { AS_MADE, BRANCH_OUTPUT_BYTES, closed, git } from "./worktree-git";

/** The worktree that is read, and what says which commit a review read last: the work item's directory there, a folder of the worktree, or null where it has none, the branch's head, and the base and the commit the branch started from, as the daemon stores them. */
export interface WorkToRead {
  worktree: string;
  directory: string | null;
  head: string;
  baseBranch: string | null;
  baseCommit: string | null;
}

/** What no review read: each such path from the worktree's top, in text order; the review that read last, as a sentence names it, or null where none did, and the paths are then what stands there otherwise than at the commit the daemon stores as the branch's start; why the remote's base branch could not be read, as a sentence, so that a file a merge of it brought is among the paths, and empty where it was read or no path differs; and what the daemon says of the files git ignores (`gate-where.ts#ignoredSays`), empty where it read them around each stage that may write and none changed, and where no such stage ran. */
export interface UnreadWork {
  paths: string[];
  since: string | null;
  baseUnread: string;
  ignored: string;
}

/** Whether a review read everything that stands in the worktree. */
export const allRead = ({ paths, ignored }: UnreadWork): boolean => paths.length === 0 && ignored === "";

const nul = (printed: string): string[] => printed.split("\0").filter((path) => path !== "");

/** The commit of the newest round record the head holds that names one the head still holds, with the round, or null where none does. */
async function roundRead(worktree: string, directory: string, head: string): Promise<{ commit: string; by: string } | null> {
  const from = relative(worktree, directory);
  const rounds = (await filesAt(worktree, head, join(from, ROUNDS_FOLDER))).flatMap((path) => {
    const round = roundNumber(path.slice(path.lastIndexOf("/") + 1));
    return round === null ? [] : [{ round, path }];
  });
  for (const { round, path } of rounds.sort((one, other) => other.round - one.round)) {
    const target = readRoundRecord((await fileAt(worktree, head, path)) ?? "").target;
    const commit = target === null ? null : await heldCommit(worktree, target.commit, head);
    if (commit !== null) return { commit, by: `review round ${String(round)}` };
  }
  return null;
}

/** The commit a round or an inspection read last, of those the head holds: a verdict's whatever its word, since the inspector read the whole tree for each. Null where none did. */
async function lastRead({ worktree, directory, head }: WorkToRead): Promise<{ commit: string; by: string } | null> {
  if (directory === null) return null;
  const round = await roundRead(worktree, directory, head);
  const verdict = await verdictAt(worktree, directory, head);
  const commit = verdict === null ? null : await heldCommit(worktree, verdict.commit, head);
  if (commit === null || (round !== null && !(await holdsCommit(worktree, commit, round.commit)))) return round;
  return { commit, by: "the inspection" };
}

/** Whether nothing stands at a path. */
function absent(path: string): boolean {
  try {
    lstatSync(path);
    return false;
  } catch {
    return true;
  }
}

/**
 * The paths at which the worktree's files differ from the commit, the new
 * ones git does not ignore among them, and each that the worktree's own index
 * holds otherwise, so a file git ignores that was added all the same is one.
 * A file that is not there since the worktree is checked out in part is none.
 */
async function differing(worktree: string, commit: string): Promise<string[]> {
  const folder = await mkdtemp(join(tmpdir(), "owlery-read-"));
  let listed: string[];
  try {
    const env = { ...process.env, ...AS_MADE, GIT_INDEX_FILE: join(folder, "index") };
    await git(worktree, ["read-tree", commit], undefined, env);
    listed = nul((await pastFailedFilters(worktree, (options) => git(worktree, [...options, "-c", "core.fsmonitor=false", "ls-files", "-z", "--modified", "--others", "--exclude-standard"], BRANCH_OUTPUT_BYTES, env))).value);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
  const gone = new Set(listed.filter((path) => absent(join(worktree, path))));
  const leftOut = gone.size === 0 ? [] : nul(await git(worktree, ["ls-files", "-z", "-t"], BRANCH_OUTPUT_BYTES)).flatMap((entry) => (entry.startsWith("S ") ? [entry.slice(2)] : []));
  const indexed = nul(await git(worktree, ["--no-optional-locks", "diff-index", "--cached", "--name-only", "-z", commit, "--"], BRANCH_OUTPUT_BYTES, { ...process.env, ...AS_MADE }));
  return [...listed.filter((path) => !gone.has(path) || !leftOut.includes(path)), ...indexed];
}

/** The paths of what changed inside the worktree's submodules, of each folder of one that is not initialized and holds anything all the same, which git names nowhere, and of each submodule that could not be looked into, since what it holds is then not known. */
async function insideSubmodules(worktree: string): Promise<string[]> {
  const { looked, filled } = await lookWhole(worktree, new Set());
  return [...filled, ...looked.flatMap((look) => [...look.changes.map((change) => change.path), ...look.filled, ...(look.unread.length > 0 ? [look.path] : [])])];
}

/** What a remote is asked with: the environment, how long each ask may run, and the signal that ends it. */
export type RemoteAsks = Pick<GitHubCli, "env" | "limitMs" | "ended">;

/** The newest commit of the base branch that the head holds, as the remote has that branch now, and why that could not be read, as a sentence, or empty. The commit is null there, and where the remote has no such branch or the clone no remote: the base then exists here alone, as a branch nobody pushed does. The remote-tracking branch does not answer, since a session can write it. A commit the clone lacks is fetched. */
async function remoteBase({ worktree, head, baseBranch }: WorkToRead, asks: RemoteAsks): Promise<{ commit: string | null; unread: string }> {
  const none = { commit: null, unread: "" };
  let named = "";
  try {
    const { remote, base } = await pushTarget(worktree, baseBranch);
    if (base === null) return none;
    named = ` \`${base}\` on \`${remote}\``;
    const at = { ...asks, cwd: worktree };
    const tip = await remoteBranchHead(at, remote, base);
    if (tip === null) return none;
    if ((await commitNamed(worktree, tip)) === null) await fetchCommit(at, remote, tip);
    return { commit: await sharedCommit(worktree, head, tip, AS_MADE), unread: "" };
  } catch (error) {
    if (error instanceof NoRemoteNamed) return none;
    return { commit: null, unread: `Owlery could not read the base branch${named}, so a file that a merge of it brought counts here too: ${closed(error instanceof Error ? error.message : String(error))}` };
  }
}

/**
 * What stands in the worktree that no review read, `said` being what the
 * daemon's reads of the files git ignores came to, and `asks` what the remote
 * is asked with. The Markdown files of the work item's own records are none of
 * it, since Owlery commits some after each review, as the review's own record
 * and a person's marks. Nor is a file that stands as the remote's base branch
 * holds it at the commit the head holds of it (`remoteBase`), as after a merge
 * of a base that moved since the review: the remote has that file already. A
 * base that exists here alone can hold what nobody read, so its files count,
 * and so do a base's that could not be read. The remote is asked only where
 * another file differs from what the review read. It throws why where that
 * cannot be told.
 */
export async function unreadWork(of: WorkToRead, said: IgnoredSaid, asks: RemoteAsks): Promise<UnreadWork> {
  const { worktree, directory } = of;
  const read = await lastRead(of);
  const from = read?.commit ?? of.baseCommit;
  if (from === null) throw new Error("no round and no inspection read the branch, and no commit is recorded that it started from");
  const records = directory === null ? null : `${relative(worktree, directory)}/`;
  const counts = (path: string): boolean => records === null || !path.startsWith(records) || !path.endsWith(".md");
  const changed = (await differing(worktree, from)).filter(counts);
  const base = changed.length === 0 ? { commit: null, unread: "" } : await remoteBase(of, asks);
  const fromBase = base.commit === null ? null : new Set(await differing(worktree, base.commit));
  const paths = new Set([...changed.filter((path) => fromBase?.has(path) ?? true), ...(await insideSubmodules(worktree)).filter(counts)]);
  return {
    paths: [...paths].sort(),
    since: read?.by ?? null,
    baseUnread: base.unread,
    ignored: said.folders.length === 0 && said.unread.length === 0 ? "" : ignoredSays(said, worktree),
  };
}
