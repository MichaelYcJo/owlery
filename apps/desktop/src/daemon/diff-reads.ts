// The reads of a work item's Changes tab from git: the list of a source's
// files with the two sides it is read between (`sourceFiles`), one file's
// hunks (`sourceFile`), and a file as a commit holds it (`fileAtCommit`).
// Every read runs in the work item's worktree and writes no index, no ref and
// no file of it: the source `unstaged`, the one whose diff compares the
// worktree, is read on a copy of the index with no optional lock
// (`index-copy.ts`), and git refreshes no index in a diff of two commits or
// of the index against one. Git prints the hunks with three lines of context, with
// renames, external diff programs and text conversions off, so a hunk holds
// the bytes of the files and is the hunk `git apply` takes; `diff-text.ts`
// reads them. An untracked file is read here, from disk, into the entry and
// the hunk git prints for it once it is taken into the index with intent to
// add. What changed inside a submodule joins the source `unstaged` from
// `diff-submodules.ts`.
import { existsSync, realpathSync, statSync } from "node:fs";
import { lstat, open, readlink } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { DiffFileBody, DiffFileEntry, DiffHunk, DiffSide, DiffSource } from "../shared/protocol-diff";
import { execGit } from "./bounded-git";
import { branchHead, changesFrom } from "./branch-since-base";
import { worktreeHead } from "./commit-reads";
import { insideOf, withSubmodules } from "./diff-submodules";
import { pastFailedFilters } from "./failed-filters";
import { readDiff } from "./diff-text";
import { onIndexCopy } from "./index-copy";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** How many bytes of git's diff of one file, or of a file's text, the daemon sends at most. A file past it is sent as too large, with its counts, and drawn by no window. */
export const DIFF_FILE_BYTES = 2 * 1024 * 1024;

/** How many files of a source the daemon lists at most. A source that changed more is refused with a sentence that says how many. */
export const DIFF_FILES_LISTED = 20_000;

/** How many bytes from a file's start git reads for a NUL to call the file binary (`FIRST_FEW_BYTES` of git's `xdiff-interface.c`). */
export const BINARY_PROBE_BYTES = 8000;

/** What a work item a read is given of: its worktree, its branch or none yet, the commit its branch started from and the base branch it is read against, and for the source `turn`, the two trees of its last turn and whether it runs (`turn-bounds.ts#TurnRead`). */
export interface DiffPlace {
  worktree: string;
  branch: string | null;
  baseCommit: string | null;
  baseBranch: string | null;
  turn?: { from: string; to: string; running: boolean };
}

/** The bounds a read keeps, `DIFF_FILES_LISTED` and `BRANCH_OUTPUT_BYTES` where none is given, and whether it only shows what it reads: the failure of a filter is then passed over, as `failed-filters.ts` states. A read that an act or a comment goes by does not say so. */
export interface DiffBounds {
  shows?: true;
  listed?: number;
  /** How many bytes of git's list of a source's files, or of one file's counts, the daemon reads at most. */
  output?: number;
}

/** A hash a client may name a commit by: four hex digits to the 64 of a SHA-256 name. A name is checked against it before git sees it, so no name reaches git as an option or as a revision of another form; a name of hex digits alone that git reads as a branch's or a tag's is refused after git reads it (`commitOf`). */
export const COMMIT_HASH = /^[0-9a-f]{4,64}$/iu;

/** What the options common to every diff the reads run say, beside those every such git is given (`git-past-settings.ts`): no renames, and a submodule as its pointer alone, since under `diff.submodule=diff` git runs a `git diff` inside the submodule, which writes the submodule's index. A list of files takes these alone, since an option of the patch, `-U3` among them, would have git print every file's patch after the list; the read of one file's hunks adds them, and so does the read again of an index act (`index-acts.ts`). */
export const DIFF_OPTIONS = ["--no-renames", "--submodule=short"];

/** A source read to its sides, and the revisions `git diff` is given for it: two commits or trees, the index against a commit, or the worktree against the index, an unmerged path against our side. */
interface Range {
  sides: { from: DiffSide; to: DiffSide };
  revisions: string[];
  untracked: boolean;
}

/** Runs git in a folder with paths read as they are, never as patterns, and gives what it printed, or null where it printed more than `bound` bytes. `env` is git's environment, the daemon's own where none is given. It throws git's words where git failed, with why as their `cause`. */
function gitBounded(cwd: string, args: string[], bound: number, env?: NodeJS.ProcessEnv): Promise<string | null> {
  return new Promise((resolve, reject) => {
    execGit(["--literal-pathspecs", ...args], { cwd, encoding: "utf8", maxBuffer: bound, env }, (error, stdout, stderr) => {
      if ((error as { code?: unknown } | null)?.code === "ERR_CHILD_PROCESS_STDIO_MAXBUFFER") resolve(null);
      else if (error) reject(new Error(stderr.trim() || error.message, { cause: error }));
      else resolve(stdout);
    });
  });
}

/** Runs git in a folder, with arguments that name no path, and gives what it printed as bytes. It throws git's words where git failed. */
function gitBytes(cwd: string, args: string[], bound: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    execGit(args, { cwd, encoding: "buffer", maxBuffer: bound }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.toString("utf8").trim() || error.message));
      else resolve(stdout);
    });
  });
}

/** The sentence a read of a worktree that is gone is refused with, which names `what` was asked of it. */
const goneSays = (worktree: string, what: string): string => `The worktree ${worktree} is gone, so Owlery cannot read ${what}.`;

/** What a read asks of a worktree where its caller names nothing else. */
const CHANGES = "its changes";

/** Throws the sentence a read of a worktree that is gone is refused with, which names `what` was asked of it. */
export function standing(worktree: string, what = CHANGES): void {
  if (!existsSync(worktree)) throw new Error(goneSays(worktree, what));
}

/** When the worktree's own entry on the disk last changed, and that of each folder above it up to the disk's top, in that order, or none of them where the disk does not give them all. */
type Placed = readonly bigint[];

/** Reads when a worktree was last placed (`Placed`), or null where no worktree stands. Whether it stands is asked as the lists ask it (`existsSync`), so the two never differ for good over a folder whose times the disk refuses. */
function placedAt(worktree: string): Placed | null {
  const times: bigint[] = [];
  try {
    for (let at = realpathSync(worktree); ; at = dirname(at)) {
      times.push(statSync(at, { bigint: true }).ctimeNs);
      if (dirname(at) === at) return times;
    }
  } catch {
    return existsSync(worktree) ? [] : null;
  }
}

/** Whether the worktree, or a folder above it, may have moved between two readings of its place. A move of a folder changes its own time and that of the folder it stands in. A new entry at the worktree's top, as a build makes, changes its own alone, and a worktree made or removed beside it changes the folder's above alone, so neither has a read made again. */
function placedAnew(before: Placed | null, after: Placed): boolean {
  if (before === null) return true;
  return after.some((time, at) => at + 1 < after.length && time !== before[at] && after[at + 1] !== before[at + 1]);
}

/** How many times a read whose worktree moved under it is made again, so a folder whose times keep changing holds no answer back. */
const READS_AGAIN = 2;

/**
 * What `read` gives of a worktree that stood through the whole of it. A git
 * that starts while the worktree is away fails, and a read can answer that
 * failure as what a file is, so the worktree's place is read before and after,
 * from the disk alone and with no process.
 *
 * Where the worktree is gone once the read ended, the read is refused as one
 * of a worktree that is gone, whatever it gave. `tellGone` tells every client
 * so first, and answers whether the lists say it: where they do not, the
 * worktree was back as they were composed, and the read is made again, since
 * no later list would take the refusal back. Where the worktree moved and
 * stands again, the read is made again, `READS_AGAIN` times at most, and the
 * last one is the answer. A refusal names `what` was asked, as `standing` does.
 */
export async function whileStanding<T>(worktree: string, read: () => Promise<T>, tellGone: () => boolean, what = CHANGES): Promise<T> {
  for (let again = READS_AGAIN; ; ) {
    const before = placedAt(worktree);
    const ended = await read().then((value) => ({ value }), (error: unknown) => ({ error }));
    const after = placedAt(worktree);
    if (after === null) {
      if (tellGone()) throw new Error(goneSays(worktree, what));
      continue;
    }
    if (again > 0 && placedAnew(before, after)) {
      again -= 1;
      continue;
    }
    if ("error" in ended) throw ended.error;
    return ended.value;
  }
}

/** The commit a client's hash names in the worktree, whole. It throws the sentence a name that is no hash, one git reads no commit at, and one git reads as a branch's or a tag's name, is refused with. */
export async function commitOf(worktree: string, name: string): Promise<string> {
  if (!COMMIT_HASH.test(name)) throw new Error(`\`${name}\` is no commit's hash.`);
  let commit: string;
  try {
    commit = (await git(worktree, ["rev-parse", "--verify", "--quiet", `${name}^{commit}`])).trim();
  } catch {
    throw new Error(`Git reads no commit at \`${name}\` in the worktree ${worktree}.`);
  }
  // Git reads a branch's or a tag's name before a shortened hash, so a commit whose hash does not open with the name was read from a ref.
  if (!commit.startsWith(name.toLowerCase())) throw new Error(`Git reads \`${name}\` as a branch's or a tag's name in the worktree ${worktree}, and Owlery reads a commit by its hash alone.`);
  return commit;
}

/** Gives `read` the environment its diff of a source runs with: that of a git on a copy of the index where the diff compares the worktree, and none otherwise. */
function onRange<T>(worktree: string, range: Range, read: (env?: NodeJS.ProcessEnv) => Promise<T>): Promise<T> {
  return range.untracked ? onIndexCopy(worktree, read) : read();
}

/** The revisions and the sides of a source, read now. It throws the sentence a source that cannot be read is refused with. */
async function rangeOf(place: DiffPlace, source: DiffSource): Promise<Range> {
  const { worktree } = place;
  standing(worktree);
  switch (source.kind) {
    case "branch": {
      if (place.baseCommit === null) throw new Error("Owlery recorded no base commit for the work item, so it cannot read its branch's changes.");
      const head = place.branch === null ? await worktreeHead(worktree).catch(() => null) : await branchHead(worktree, place.branch);
      if (head === null) throw new Error(place.branch === null ? `Owlery cannot read the head of the worktree ${worktree}.` : `Owlery cannot read the head of the branch ${place.branch}.`);
      const from = await changesFrom(worktree, place.baseCommit, place.baseBranch, head);
      return { sides: { from: { commit: from }, to: { commit: head } }, revisions: [from, head], untracked: false };
    }
    case "staged": {
      const head = await worktreeHead(worktree).catch(() => null);
      if (head === null) throw new Error(`Owlery cannot read the head of the worktree ${worktree}.`);
      return { sides: { from: { commit: head }, to: "index" }, revisions: ["--cached", head], untracked: false };
    }
    case "unstaged":
      // `-2` reads an unmerged path against our side, as git's unified diff, where git would print its combined diff otherwise; it changes no other path.
      return { sides: { from: "index", to: "worktree" }, revisions: ["-2"], untracked: true };
    case "turn": {
      const { turn } = place;
      if (turn === undefined) throw new Error("Owlery read no turn of the work item.");
      // No ref holds a snapshot, so git's own cleaning may have removed one since the turn.
      for (const [tree, when] of [[turn.from, "started"], [turn.to, "ended"]] as const) {
        const stands = await git(worktree, ["cat-file", "-e", `${tree}^{tree}`]).then(() => true, () => false);
        if (!stands) throw new Error(`The snapshot of the worktree when the turn ${when} is gone from the repository, so Owlery can no longer read the turn.`);
      }
      return { sides: { from: { tree: turn.from }, to: turn.running ? "worktree" : { tree: turn.to } }, revisions: [turn.from, turn.to], untracked: false };
    }
    case "commit": {
      const commit = await commitOf(worktree, source.commit);
      const parent = await git(worktree, ["rev-parse", "--verify", "--quiet", `${commit}^1`]).then((printed) => printed.trim(), () => null);
      // A root commit is read against the empty tree, whose name git gives for the repository's own kind of hash.
      const from: DiffSide = parent === null ? { tree: (await git(worktree, ["hash-object", "-t", "tree", "/dev/null"])).trim() } : { commit: parent };
      return { sides: { from, to: { commit } }, revisions: [parent ?? (from as { tree: string }).tree, commit], untracked: false };
    }
  }
}

/** One count of git's `--numstat`, null for its dash. */
const counted = (text: string): number | null => (text === "-" ? null : Number(text));

/**
 * The files `git diff --raw --numstat -z` printed: each raw record names a
 * path and its status, and the numstat records follow in the same order,
 * one for each. An unmerged path's record is left out: it holds no change of
 * its own, and the unstaged source reads that path against our side in a
 * record of its own.
 */
function rawEntries(printed: string): DiffFileEntry[] {
  const parts = printed.split("\0");
  const raws: { status: string; path: string }[] = [];
  const counts: { added: number | null; removed: number | null }[] = [];
  for (let at = 0; at < parts.length; at++) {
    const part = parts[at]!;
    if (part.startsWith(":")) {
      raws.push({ status: part.split(" ").at(-1) ?? "", path: parts[at + 1] ?? "" });
      at += 1;
      continue;
    }
    const numstat = /^(\d+|-)\t(\d+|-)\t/u.exec(part);
    if (numstat) counts.push({ added: counted(numstat[1]!), removed: counted(numstat[2]!) });
  }
  return raws.flatMap(({ status, path }, at) => {
    if (status.startsWith("U")) return [];
    const { added = null, removed = null } = counts[at] ?? {};
    return [{ path, status: status.startsWith("A") ? "added" : status.startsWith("D") ? "deleted" : "modified", binary: added === null, added, removed }];
  });
}

/** What the daemon reads of an untracked path on disk: a folder, as a repository inside the worktree is; a binary file; or a text with its line count, and the text itself where `withText` and the text is under the bound. Null where the path is gone. */
type UntrackedRead = { kind: "folder" } | { kind: "binary" } | { kind: "text"; lines: number; text: string | null; endsOpen: boolean };

/**
 * Reads an untracked path as git would read it once it is taken into the
 * index: a symbolic link as the path it names, a file by its bytes, binary
 * where a NUL stands in its first 8000 bytes, as git calls a file binary. It
 * reads the file in parts, so a large file holds no more than one part in
 * memory, and keeps its text only where `withText` and the file is under the
 * bound. The file's attributes, which git would read for `binary` or `-diff`,
 * are not read.
 */
async function readUntracked(worktree: string, path: string, withText: boolean): Promise<UntrackedRead | null> {
  const full = join(worktree, path);
  const stat = await lstat(full).catch(() => null);
  if (stat === null) return null;
  if (stat.isDirectory()) return { kind: "folder" };
  if (stat.isSymbolicLink()) {
    const target = await readlink(full).catch(() => null);
    return target === null ? null : { kind: "text", lines: 1, text: target, endsOpen: true };
  }
  const file = await open(full, "r").catch(() => null);
  if (file === null) return null;
  try {
    const keep = withText && stat.size <= DIFF_FILE_BYTES;
    const parts: Buffer[] = [];
    const part = Buffer.alloc(64 * 1024);
    let read = 0;
    let newlines = 0;
    let last = -1;
    for (;;) {
      const { bytesRead } = await file.read(part, 0, part.length, null);
      if (bytesRead === 0) break;
      const chunk = part.subarray(0, bytesRead);
      if (read < BINARY_PROBE_BYTES && chunk.subarray(0, BINARY_PROBE_BYTES - read).includes(0)) return { kind: "binary" };
      for (let at = chunk.indexOf(10); at !== -1; at = chunk.indexOf(10, at + 1)) newlines += 1;
      last = chunk[bytesRead - 1]!;
      read += bytesRead;
      if (keep) parts.push(Buffer.from(chunk));
    }
    const endsOpen = read > 0 && last !== 10;
    return { kind: "text", lines: newlines + (endsOpen ? 1 : 0), text: keep ? Buffer.concat(parts).toString("utf8") : null, endsOpen };
  } finally {
    await file.close();
  }
}

/** The untracked paths git does not ignore, as `git ls-files --others --exclude-standard` names them, a repository inside the worktree as its folder with no slash at its end. With `path`, that path alone. */
async function untrackedPaths(worktree: string, path?: string): Promise<string[]> {
  const printed = await gitBounded(worktree, ["ls-files", "--others", "--exclude-standard", "-z", ...(path === undefined ? [] : ["--", path])], BRANCH_OUTPUT_BYTES);
  return (printed ?? "")
    .split("\0")
    .filter((listed) => listed !== "")
    .map((listed) => (listed.endsWith("/") ? listed.slice(0, -1) : listed));
}

/** The entry of an untracked path's list, as git's list names it once the path is taken into the index with intent to add, or null where it is gone. A repository inside the worktree is a folder with no lines counted. */
async function untrackedEntry(worktree: string, path: string): Promise<DiffFileEntry | null> {
  const read = await readUntracked(worktree, path, false);
  if (read === null) return null;
  if (read.kind === "folder") return { path, status: "added", binary: false, added: null, removed: null };
  if (read.kind === "binary") return { path, status: "added", binary: true, added: null, removed: null };
  return { path, status: "added", binary: false, added: read.lines, removed: 0 };
}

/** Orders paths by their bytes, as git orders the paths it prints. */
const byBytes = (one: DiffFileEntry, other: DiffFileEntry): number => Buffer.compare(Buffer.from(one.path, "utf8"), Buffer.from(other.path, "utf8"));

/**
 * The files a source changed, in git's order of their paths, and the two
 * sides it was read between, read now. The unstaged source lists each
 * untracked file git does not ignore as added, and each submodule a file
 * changed inside, or one Owlery could not look at (`diff-submodules.ts`).
 * Where a filter failed at it, `failed` holds git's words, and the files the
 * filter converts are listed as they stand on disk (`failed-filters.ts`). It
 * throws the sentence a source that cannot be read is refused with, and one
 * that says how many files a source changed past the bound.
 */
export async function sourceFiles(place: DiffPlace, source: DiffSource, bounds: DiffBounds = {}): Promise<{ sides: Range["sides"]; files: DiffFileEntry[]; failed?: string }> {
  const range = await rangeOf(place, source);
  const listed = bounds.listed ?? DIFF_FILES_LISTED;
  const { value: printed, failed } = await pastFailedFilters(place.worktree, (options) => onRange(place.worktree, range, (env) => gitBounded(place.worktree, [...options, "diff", "--raw", "--numstat", "-z", ...DIFF_OPTIONS, ...range.revisions, "--"], bounds.output ?? BRANCH_OUTPUT_BYTES, env)));
  if (printed === null) throw new Error(`The source changed more files than the ${String(listed)} the Changes tab lists.`);
  const tracked = rawEntries(printed);
  const files = range.untracked ? await withSubmodules(place.worktree, tracked) : tracked;
  const untracked = range.untracked ? await untrackedPaths(place.worktree) : [];
  const count = files.length + untracked.length;
  if (count > listed) throw new Error(`The source changed ${String(count)} files, more than the ${String(listed)} the Changes tab lists.`);
  if (untracked.length > 0) {
    files.push(...(await inTurns(untracked, (path) => untrackedEntry(place.worktree, path))).flatMap((entry) => (entry === null ? [] : [entry])));
  }
  return { sides: range.sides, files: range.untracked ? files.sort(byBytes) : files, ...(failed === null ? {} : { failed }) };
}

/** How many untracked files the list reads at once, so a worktree of many opens no more files than this together. */
const UNTRACKED_AT_ONCE = 16;

/** Gives `read` of each item, in their order, with no more than `UNTRACKED_AT_ONCE` reads under way at once. */
async function inTurns<T, R>(items: readonly T[], read: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let next = 0;
  const reader = async (): Promise<void> => {
    while (next < items.length) {
      const at = next++;
      results[at] = await read(items[at]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(UNTRACKED_AT_ONCE, items.length) }, reader));
  return results;
}

/** The hunk git prints for an untracked file's text once the file is taken into the index with intent to add: every line added, the last marked where the file ends with no newline. None for an empty file. */
function addedHunks(text: string, endsOpen: boolean): DiffHunk[] {
  const lines = text.split("\n");
  if (!endsOpen) lines.pop();
  if (lines.length === 0) return [];
  return [
    {
      header: `@@ -0,0 +1${lines.length === 1 ? "" : `,${String(lines.length)}`} @@`,
      oldStart: 0,
      oldLines: 0,
      newStart: 1,
      newLines: lines.length,
      lines: lines.map((line, at) => ({ kind: "added", text: line, old: null, new: at + 1, ...(endsOpen && at === lines.length - 1 ? { noNewline: true as const } : {}) })),
    },
  ];
}

/** The body of an untracked path, as git prints it once the path is taken into the index with intent to add, or null where it is gone. */
async function untrackedBody(worktree: string, path: string): Promise<DiffFileBody | null> {
  const read = await readUntracked(worktree, path, true);
  if (read === null) return null;
  if (read.kind === "folder") return { kind: "text", hunks: [] };
  if (read.kind === "binary") return { kind: "binary" };
  if (read.text === null) return { kind: "too-large", added: read.lines, removed: 0 };
  return { kind: "text", hunks: addedHunks(read.text, read.endsOpen) };
}

/**
 * What one path of a source holds, read now: its hunks, as git prints them;
 * binary; too large, where git's diff of the file passes `DIFF_FILE_BYTES`,
 * with the counts git gives; or gone, where the source no longer changes the
 * path. Only the file at the path is read, never the files under a folder of
 * that name. A file whose kind changed is the hunks of its deletion and of
 * its addition, in git's order. Of the unstaged source, a submodule's body
 * holds what changed inside it too, beside the hunk of its commit where that
 * moved. It throws the sentence a source that cannot be read is refused with.
 */
export async function sourceFile(place: DiffPlace, source: DiffSource, path: string, bounds: DiffBounds = {}): Promise<DiffFileBody> {
  return (await sourceFileRead(place, source, path, bounds)).body;
}

/** What one path of a source holds, as `sourceFile` reads it, with the two sides the source was read between in the same read, as `sourceFiles` gives them. The add of a line comment reads it (`daemon-line-comments.ts`), and keeps both. */
export async function sourceFileRead(place: DiffPlace, source: DiffSource, path: string, bounds: DiffBounds = {}): Promise<{ sides: Range["sides"]; body: DiffFileBody }> {
  const range = await rangeOf(place, source);
  const read = (options: string[]): Promise<DiffFileBody> => onRange(place.worktree, range, (env) => bodyOf(place.worktree, range, path, bounds, options, env));
  const body = bounds.shows === true ? (await pastFailedFilters(place.worktree, read)).value : await read([]);
  const inside = range.untracked && (body.kind === "text" || body.kind === "gone") ? await insideOf(place.worktree, path) : null;
  return { sides: range.sides, body: inside === null ? body : { kind: "text", hunks: body.kind === "text" ? body.hunks : [], submodule: inside } };
}

/** What one path holds between a source's revisions, as `sourceFile` states it, its diffs run with git's options `options` and in `env` (`onRange`). */
async function bodyOf(worktree: string, range: Range, path: string, bounds: DiffBounds, options: string[], env?: NodeJS.ProcessEnv): Promise<DiffFileBody> {
  // Three lines of context, whatever git's configuration sets for them.
  const printed = await gitBounded(worktree, [...options, "diff", ...DIFF_OPTIONS, "-U3", ...range.revisions, "--", path], DIFF_FILE_BYTES, env);
  if (printed === null) {
    const counts = rawEntries((await gitBounded(worktree, [...options, "diff", "--raw", "--numstat", "-z", ...DIFF_OPTIONS, ...range.revisions, "--", path], bounds.output ?? BRANCH_OUTPUT_BYTES, env)) ?? "").find((entry) => entry.path === path);
    return counts === undefined ? { kind: "gone" } : { kind: "too-large", added: counts.added, removed: counts.removed };
  }
  const files = readDiff(printed).filter((file) => file.path === path);
  if (files.length > 0) return files.some((file) => file.binary) ? { kind: "binary" } : { kind: "text", hunks: files.flatMap((file) => file.hunks) };
  if (range.untracked && (await untrackedPaths(worktree, path)).includes(path)) return (await untrackedBody(worktree, path)) ?? { kind: "gone" };
  return { kind: "gone" };
}

/**
 * A file as a commit, named by its hash, holds it: its text, or no text with
 * what keeps it out, binary where a NUL stands in its first 8000 bytes, or
 * too large where it holds more than `DIFF_FILE_BYTES`. No text, and neither
 * mark, where the commit holds no file at the path: no entry, a folder, or a
 * submodule. A symbolic link's text is the path it names. It throws the
 * sentence a name that is no hash, one git reads no commit at, and one git
 * reads as a branch's or a tag's name, is refused with.
 */
export async function fileAtCommit(worktree: string, name: string, path: string): Promise<{ text: string | null; binary: boolean; tooLarge: boolean }> {
  standing(worktree);
  const commit = await commitOf(worktree, name);
  const none = { text: null, binary: false, tooLarge: false };
  // `-l` gives each entry's size, so a large file is never read.
  const listed = (await gitBounded(worktree, ["ls-tree", "-l", "-z", commit, "--", path], BRANCH_OUTPUT_BYTES)) ?? "";
  const entry = listed
    .split("\0")
    .map((line) => /^\d+ (\w+) ([0-9a-f]+) +(\d+|-)\t([\s\S]*)$/u.exec(line))
    .find((found) => found !== null && found[4] === path);
  if (entry === undefined || entry === null || entry[1] !== "blob") return none;
  if (Number(entry[3]) > DIFF_FILE_BYTES) return { ...none, tooLarge: true };
  const bytes = await gitBytes(worktree, ["cat-file", "blob", entry[2]!], DIFF_FILE_BYTES + 1);
  if (bytes.subarray(0, BINARY_PROBE_BYTES).includes(0)) return { ...none, binary: true };
  return { text: bytes.toString("utf8"), binary: false, tooLarge: false };
}
