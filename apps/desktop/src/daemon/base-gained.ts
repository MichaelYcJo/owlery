// Where a cleared inspection lapsed at work its base gained after it. The
// cleared commit can already hold a commit of another work item, as on a
// branch that stands on that work item's branch, and take work of it back.
// While the base does not hold that commit, the pull request changes nothing
// at such a path, and the inspection reads no change there. Once the base
// gains the commit, the pull request removes the base's work there. No content
// of the branch moves, so the comparison of the branch's own content since the
// cleared commit (`commit-reads.ts#pathsSinceCleared`, the one caller) shows
// nothing.
//
// So the reading starts from the commit of the base the inspection's verdict
// names. It takes, path by path, what changed from the state the cleared
// commit shared with that commit to the state the head shares with the base
// now (`shared-state.ts`), and names each path where the head does not hold
// that change. The pull request check gives the same answer for the same
// commits (`pr-check/lib/base_gained.py`).
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RESOLUTION_ENV } from "./merge-resolution";
import { type SharedState, sameShared, sharedState } from "./shared-state";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** What a commit holds at a path: its mode and its object's id, as `git diff --raw` prints them. A path the commit does not hold has the mode `000000` and an id of zeros. */
interface Side {
  mode: string;
  id: string;
}

/** The mode of a path a commit does not hold. */
const ABSENT = "000000";

/** The modes of a regular file, and the one of no file, which is read as an empty one. */
const MERGEABLE = new Set(["100644", "100755", ABSENT]);

/** How many of a file's first bytes git looks for a NUL in, to tell a binary file from a text. */
const BINARY_BYTES = 8000;

/** The arguments of git's listing of the paths at which two commits differ, a moved file as both of its paths. A moved submodule pointer is among them by the option every such git is given (`submodule-pointers.ts`). */
const DIFFER = ["diff-tree", "-r", "-z", "--no-renames"] as const;

/** The paths outside `folder`, a folder from the worktree's top, at which `from` and `to` differ, in git's order, with what each holds there. */
async function differing(worktree: string, from: string, to: string, folder: string): Promise<Map<string, { from: Side; to: Side }>> {
  const fields = (await git(worktree, [...DIFFER, "--raw", "--no-abbrev", from, to, "--", `:(top,exclude,literal)${folder}`], BRANCH_OUTPUT_BYTES)).split("\0");
  const paths = new Map<string, { from: Side; to: Side }>();
  for (let at = 0; at + 1 < fields.length; at += 2) {
    const [mode = "", toMode = "", id = "", toId = ""] = (fields[at] ?? "").replace(/^:/u, "").split(" ");
    paths.set(fields[at + 1] ?? "", { from: { mode, id }, to: { mode: toMode, id: toId } });
  }
  return paths;
}

/** The bytes of the file a commit holds at a path, and none for a path it does not hold. It throws git's words where git cannot read the object. */
function bytesOf(worktree: string, side: Side): Promise<Buffer> {
  if (side.mode === ABSENT) return Promise.resolve(Buffer.alloc(0));
  return new Promise((done, failed) => {
    execFile("git", ["cat-file", "blob", side.id], { cwd: worktree, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error) failed(new Error(stderr.toString("utf8").trim() || error.message));
      else done(stdout);
    });
  });
}

/**
 * Whether the text `head` lacks a change `fork` made to `seen`: git's merge of
 * the three, which keeps the head's lines where both changed the same ones or
 * ones side by side, gives another content than the head's. So a place
 * the head did not put back as `seen` holds it is not told: one with lines of
 * its own over the change or right beside it, one that took back only a part
 * of the change there, and lines the change edited that the head deleted. A
 * merge git does not make counts as another content.
 */
async function lacksChange(head: Buffer, seen: Buffer, fork: Buffer): Promise<boolean> {
  const folder = await mkdtemp(join(tmpdir(), "owlery-base-gained-"));
  try {
    await Promise.all([writeFile(join(folder, "head"), head), writeFile(join(folder, "seen"), seen), writeFile(join(folder, "fork"), fork)]);
    const merged = await new Promise<Buffer | null>((done) => {
      execFile("git", ["merge-file", "-p", "--ours", "head", "seen", "fork"], { cwd: folder, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, env: { ...process.env, ...RESOLUTION_ENV } }, (error, stdout) => done(error === null ? stdout : null));
    });
    return merged === null || !merged.equals(head);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/**
 * Whether the head took back, at one path, a change `fork` made to `seen`,
 * where the two hold different things there. It did where its content or its
 * mode is what `seen` holds and `fork` holds another. Otherwise, where each
 * side that stands is a regular file and none is binary, as git tells one, it
 * did where `lacksChange` says so. A binary file, a link and a submodule that
 * both sides changed are read as the head's own change.
 */
async function tookBack(worktree: string, head: Side, seen: Side, fork: Side): Promise<boolean> {
  if ((head.id === seen.id && fork.id !== seen.id) || (head.mode === seen.mode && fork.mode !== seen.mode)) return true;
  if (![head, seen, fork].every(({ mode }) => MERGEABLE.has(mode))) return false;
  const [ours, base, theirs] = await Promise.all([bytesOf(worktree, head), bytesOf(worktree, seen), bytesOf(worktree, fork)]);
  if ([ours, base, theirs].some((bytes) => bytes.subarray(0, BINARY_BYTES).includes(0))) return false;
  return lacksChange(ours, base, theirs);
}

/**
 * The paths outside `folder` that differ between `head` and one of the
 * commits `fork` shares, and between one of those and one of the commits
 * `seen` shares: where work the base gained may be missing, as far as it can
 * be told where git makes no merge of the shared commits of either.
 */
async function unmerged(worktree: string, head: string, seen: SharedState, fork: SharedState, folder: string): Promise<string[]> {
  const still = new Set<string>();
  const gained = new Set<string>();
  for (const shares of fork.commits) {
    for (const path of (await differing(worktree, shares, head, folder)).keys()) still.add(path);
    for (const shared of seen.commits) for (const path of (await differing(worktree, shared, shares, folder)).keys()) gained.add(path);
  }
  return [...still].filter((path) => gained.has(path));
}

/**
 * The paths outside `folder`, a folder from the worktree's top, at which the
 * inspection of the commit `cleared`, read against the base's commit
 * `recorded`, lapsed by the commit `head` over work the base `base` gained
 * since, in git's order. None where the cleared commit shares the same
 * commits with `base` as with `recorded`: the base gained no commit the
 * cleared one already held.
 *
 * A path is read where the head differs from the state it shares with the
 * base now. It is named where the shared commits of either state conflict
 * there, and otherwise where the two states hold different things there and
 * the head took the change between them back (`tookBack`). Where git makes no
 * merge of the shared commits of either state, the paths are `unmerged`'s. It
 * throws git's words where git cannot read a commit or a file.
 */
export async function takenFromGained(worktree: string, given: { cleared: string; recorded: string; head: string; base: string; folder: string }): Promise<string[]> {
  const { cleared, recorded, head, base, folder } = given;
  const seen = await sharedState(worktree, cleared, recorded);
  if (sameShared(seen, await sharedState(worktree, cleared, base))) return [];
  const fork = await sharedState(worktree, head, base);
  if (seen.state === null || fork.state === null) return unmerged(worktree, head, seen, fork, folder);
  const still = await differing(worktree, fork.state, head, folder);
  const gained = await differing(worktree, seen.state, fork.state, folder);
  const conflicts = new Set([...seen.conflicts, ...fork.conflicts]);
  const paths: string[] = [];
  for (const [path, held] of still) {
    const change = gained.get(path);
    if (conflicts.has(path) || (change !== undefined && (await tookBack(worktree, held.to, change.from, held.from)))) paths.push(path);
  }
  return paths;
}
