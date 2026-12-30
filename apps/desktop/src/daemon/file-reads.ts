// The reads of a work item's Files tab: the entries of one folder of its
// worktree with each entry's mark against the commit the branch last shares
// with its base (`readFolder`), and the file the worktree holds at a path
// with whether it differs from the file a side holds there, what the read
// says of editing it and which workflow file or inspector module file it is
// (`readWorktreeFile`, `hand-save.ts#editOf`, `workflow-draft.ts#draftNamed`). Each read runs when asked, in the worktree, kept
// nowhere and writing no file, no ref and no index of the worktree: the diff
// runs on a copy of the index (`index-copy.ts`). A link is never followed: a link among the folders above a path
// refuses the read, and a link at the path is read as the path it names, so no
// read reaches a file outside the worktree. The bounds are the Changes tab's
// (`diff-reads.ts#DIFF_FILE_BYTES`, `DIFF_FILES_LISTED`), which this module
// imports and states nowhere else.
import { lstat, open, readdir, readlink } from "node:fs/promises";
import { join } from "node:path";
import type { DiffSide } from "../shared/protocol-diff";
import type { FolderEntry, FolderRead, WorktreeFileRead } from "../shared/protocol-files";
import { execGit } from "./bounded-git";
import { branchHead, changesFrom } from "./branch-since-base";
import { worktreeHead } from "./commit-reads";
import { BINARY_PROBE_BYTES, commitOf, DIFF_FILE_BYTES, DIFF_FILES_LISTED, type DiffPlace, standing } from "./diff-reads";
import { pastFailedFilters } from "./failed-filters";
import { editOf } from "./hand-save";
import { onIndexCopy } from "./index-copy";
import { lookInside } from "./submodule-look";
import { draftNamed } from "./workflow-draft";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** Runs git in the worktree with paths read as they are, and gives what it printed. It throws git's words where git failed, with why as their `cause`. `env` is git's environment, the daemon's own where none is given. */
function run(worktree: string, args: string[], env?: NodeJS.ProcessEnv): Promise<string> {
  return new Promise((resolve, reject) => {
    execGit(["--literal-pathspecs", ...args], { cwd: worktree, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, env }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message, { cause: error }));
      else resolve(stdout);
    });
  });
}

/** What reads begun together give, or why the first of them that failed did, once every one of them has ended: a read that is answered leaves no git at work, nor the copy of the index that git reads. */
async function together<T extends readonly unknown[] | []>(reads: T): Promise<{ -readonly [At in keyof T]: Awaited<T[At]> }> {
  try {
    return await Promise.all(reads);
  } finally {
    await Promise.allSettled(reads);
  }
}

/** The first of a path's parts, joined from the top, that is a symbolic link, or null where none is. A part that stands nowhere ends the search: what is below it is not there to be a link. */
async function linkAmong(worktree: string, parts: string[]): Promise<string | null> {
  for (let at = 1; at <= parts.length; at++) {
    const stat = await lstat(join(worktree, ...parts.slice(0, at))).catch(() => null);
    if (stat === null) return null;
    if (stat.isSymbolicLink()) return parts.slice(0, at).join("/");
  }
  return null;
}

/** The whole hash of the commit the marks are read against, as `branch-since-base.ts#changesFrom` gives it for the work item's head, or null where the work item records no base commit, its head cannot be read or the commit is gone. */
async function markedFrom(place: DiffPlace): Promise<string | null> {
  const { worktree } = place;
  if (place.baseCommit === null) return null;
  const head = place.branch === null ? await worktreeHead(worktree).catch(() => null) : await branchHead(worktree, place.branch);
  if (head === null) return null;
  const from = await changesFrom(worktree, place.baseCommit, place.baseBranch, head);
  return git(worktree, ["rev-parse", "--verify", "--quiet", `${from}^{commit}`]).then((printed) => printed.trim() || null, () => null);
}

type Change = "added" | "modified" | "deleted";

/** What the changed paths say of one name of the folder: how its own path changed, and whether a path below it did. */
interface Noted {
  exact: Change | null;
  deeper: boolean;
}

/** Two changes of one path, a deletion and an addition of it, are a modification: the base held it, and so does the disk. */
function joined(one: Change | null, other: Change): Change {
  return one === null || one === other ? other : "modified";
}

/** The paths the worktree changed since `from`, with how each changed: the tracked ones from `git diff`, which counts what is committed, staged and not staged, and each untracked one git does not ignore, a repository of its own as its folder, as added. A file whose filter failed is compared as it stands on disk (`failed-filters.ts`), so it can carry a mark though nothing of it changed. */
async function changedPaths(worktree: string, from: string, scope: string[]): Promise<{ path: string; change: Change }[]> {
  const [{ value: diff }, untracked] = await together([
    pastFailedFilters(worktree, (options) => onIndexCopy(worktree, (env) => run(worktree, [...options, "diff", "--raw", "-z", from, "--", ...scope], env))),
    run(worktree, ["ls-files", "--others", "--exclude-standard", "-z", "--", ...scope]),
  ]);
  const parts = diff.split("\0");
  const changed: { path: string; change: Change }[] = [];
  for (let at = 0; at + 1 < parts.length; at += 2) {
    const status = parts[at]!.split(" ").at(-1) ?? "";
    changed.push({ path: parts[at + 1]!, change: status.startsWith("A") ? "added" : status.startsWith("D") ? "deleted" : "modified" });
  }
  for (const path of untracked.split("\0")) if (path !== "") changed.push({ path: path.endsWith("/") ? path.slice(0, -1) : path, change: "added" });
  return changed;
}

/** The initialized submodules at or below the folder, `folder` being "" for the worktree's top, that something changed inside, and those of which no change is known and that Owlery could not look at whole (`submodule-look.ts#lookInside`), each by its path. The diff above compares the commit a submodule stands at alone. */
async function submodulesIn(worktree: string, folder: string): Promise<{ changed: string[]; unread: string[] }> {
  const looks = await lookInside(worktree, folder === "" ? null : folder);
  return { changed: looks.filter(({ changes }) => changes.length > 0).map(({ path }) => path), unread: looks.filter(({ changes, unread }) => changes.length === 0 && unread.length > 0).map(({ path }) => path) };
}

/** The paths below the folder that git ignores, each as its path from the folder: an ignored file, and an ignored folder as git collapses it, so a name of the folder is ignored where this holds it. */
async function ignoredPaths(worktree: string, scope: string[], prefix: string): Promise<Set<string>> {
  const printed = await run(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "-z", "--", ...scope]);
  return new Set(printed.split("\0").map((path) => path.slice(prefix.length).replace(/\/$/u, "")));
}

/** Whether git's index holds a path at or below the folder. */
async function indexHolds(worktree: string, folder: string): Promise<boolean> {
  return (await run(worktree, ["ls-files", "--cached", "-z", "--", `${folder}/`])) !== "";
}

/** Gives `read` of each item, in their order, with no more than 16 reads under way at once. */
async function inTurns<T, R>(items: readonly T[], read: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let next = 0;
  const reader = async (): Promise<void> => {
    while (next < items.length) {
      const at = next++;
      results[at] = await read(items[at]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(16, items.length) }, reader));
  return results;
}

/** Orders entries as a person reads a tree: folders and repositories before files and links, each group by the bytes of the names. */
function inOrder(one: FolderEntry, other: FolderEntry): number {
  const group = (entry: FolderEntry): number => (entry.kind === "folder" || entry.kind === "repository" ? 0 : 1);
  return group(one) - group(other) || Buffer.compare(Buffer.from(one.name, "utf8"), Buffer.from(other.name, "utf8"));
}

/**
 * The entries of one folder of the worktree, `folder` being "" for its top,
 * each with its mark (`protocol-files.ts#FolderEntry`), and the commit the
 * marks are read against. The disk gives the entries that stand, git the
 * ignored ones and the changed paths, and a file deleted since that commit
 * stands in its folder as `deleted`. A submodule whose files alone changed is
 * `modified`, and one of which no change is known and that Owlery could not
 * look at whole is `unread`. It throws the sentence a worktree that
 * is gone, a link among the folder's parts, a folder that neither the disk,
 * git's index nor the base holds, and a folder with more entries than
 * `DIFF_FILES_LISTED` (or the bound a caller gives) are refused with.
 */
export async function readFolder(place: DiffPlace, folder: string, bounds: { listed?: number } = {}): Promise<FolderRead> {
  const { worktree } = place;
  standing(worktree);
  const parts = folder === "" ? [] : folder.split("/");
  const link = await linkAmong(worktree, parts);
  if (link !== null) throw new Error(`\`${link}\` is a link, and Owlery lists no folder through a link.`);
  const prefix = folder === "" ? "" : `${folder}/`;
  const scope = folder === "" ? [] : [prefix];
  const from = await markedFrom(place);
  const [dirents, changed, ignored, submodules] = await together([
    readdir(join(worktree, folder), { withFileTypes: true }).catch(() => null),
    from === null ? [] : changedPaths(worktree, from, scope),
    ignoredPaths(worktree, scope, prefix),
    from === null ? { changed: [], unread: [] } : submodulesIn(worktree, folder),
  ]);
  const listed = bounds.listed ?? DIFF_FILES_LISTED;
  const noted = new Map<string, Noted>();
  // A submodule the branch added, or whose commit moved, keeps the mark the diff gave it.
  const marked = new Set(changed.map(({ path }) => path));
  for (const { path, change } of [...changed, ...submodules.changed.filter((path) => !marked.has(path)).map((path) => ({ path, change: "modified" as const }))]) {
    const below = path.slice(prefix.length).split("/");
    const note = noted.get(below[0]!) ?? { exact: null, deeper: false };
    if (below.length === 1) note.exact = joined(note.exact, change);
    else note.deeper = true;
    noted.set(below[0]!, note);
  }
  const entries = new Map<string, FolderEntry>();
  for (const dirent of dirents ?? []) {
    if (dirent.name === ".git") continue;
    entries.set(dirent.name, { name: dirent.name, kind: dirent.isSymbolicLink() ? "link" : dirent.isDirectory() ? "folder" : "file", ignored: ignored.has(dirent.name), change: null });
  }
  // A path the changes name and the disk does not hold stands as it was deleted: a folder where a path below it is named, otherwise a file.
  for (const [name, note] of noted) if (!entries.has(name) && (note.deeper || note.exact === "deleted")) entries.set(name, { name, kind: note.deeper ? "folder" : "file", ignored: false, change: null });
  // A folder that holds a repository of its own is one, and git lists it as a path whole.
  const onDisk = new Set((dirents ?? []).map(({ name }) => name));
  await inTurns([...entries.values()].filter(({ kind, name, ignored: skipped }) => kind === "folder" && !skipped && onDisk.has(name)), async (entry) => {
    if (await lstat(join(worktree, folder, entry.name, ".git")).then(() => true, () => false)) entry.kind = "repository";
  });
  for (const entry of entries.values()) {
    const note = noted.get(entry.name);
    if (entry.ignored || note === undefined) continue;
    entry.change = entry.kind === "folder" && note.deeper ? "holds" : note.exact;
  }
  for (const path of submodules.unread) {
    const entry = entries.get(path.slice(prefix.length));
    if (entry?.change === null) entry.unread = true;
  }
  if (entries.size > listed) throw new Error(`The folder ${folder === "" ? "at the worktree's top" : folder} holds ${String(entries.size)} entries, more than the ${String(listed)} the Files tab lists.`);
  if (dirents === null && entries.size === 0 && !(await indexHolds(worktree, folder))) throw new Error(`The folder ${folder} is none that the worktree, git's index or the base holds.`);
  return { from, entries: [...entries.values()].sort(inOrder) };
}

/** What a side holds at a path: nothing a file could be, or a blob by its mode and hash. */
type Held = { mode: string; oid: string } | null;

/** What a side holds at a path, `null` where it holds no file there, or `"gone"` where the side can no longer be read. */
async function heldBy(worktree: string, side: DiffSide, path: string): Promise<Held | "gone"> {
  try {
    if (side === "index") {
      // `-s` prints `mode hash stage` before a tab; a stage above 0 is an unmerged path, which no one file holds.
      const printed = await run(worktree, ["ls-files", "-s", "-z", "--", path]);
      const lines = printed.split("\0").map((line) => /^(\d+) ([0-9a-f]+) (\d)\t([\s\S]*)$/u.exec(line)).filter((found) => found !== null && found[4] === path);
      if (lines.length === 0) return null;
      const stood = lines.find((found) => found![3] === "0");
      return stood === undefined ? "gone" : stood![1] === "160000" ? null : { mode: stood![1]!, oid: stood![2]! };
    }
    // A commit is named as the records name it, a hash that may be shortened, and is read by the hash alone, so a name git reads as a ref makes the side unreadable.
    const revision = "commit" in (side as object) ? await commitOf(worktree, (side as { commit: string }).commit) : (side as { tree: string }).tree;
    const printed = await run(worktree, ["ls-tree", "-z", revision, "--", path]);
    const entry = printed.split("\0").map((line) => /^(\d+) (\w+) ([0-9a-f]+)\t([\s\S]*)$/u.exec(line)).find((found) => found !== null && found[4] === path);
    return entry === undefined || entry === null || entry[2] !== "blob" ? null : { mode: entry[1]!, oid: entry[3]! };
  } catch {
    return "gone";
  }
}

/** Whether the file the worktree holds at a path, as `own` says, differs from what the side holds there, or null where the side cannot be read. */
async function differsFrom(worktree: string, side: DiffSide, path: string, own: { file: true } | null): Promise<boolean | null> {
  if (side === "worktree") return false;
  const held = await heldBy(worktree, side, path);
  if (held === "gone") return null;
  if (own === null || held === null) return own !== held;
  const isLink = held.mode === "120000";
  try {
    // Hashed as git cleans the path's file, through its attributes' filters and line endings, which is what a side's blob holds and what `git diff` compares.
    return isLink || (await run(worktree, ["hash-object", "--", path])).trim() !== held.oid;
  } catch {
    return null;
  }
}

/** The text of a file the worktree holds, with the bytes it was decoded from, or why none is sent: binary where a NUL stands in its first 8000 bytes, as git calls a file binary, and too large where it holds more than `DIFF_FILE_BYTES`, which no more than one part past is read to tell. */
async function fileOf(full: string): Promise<{ text: string | null; bytes: Buffer | null; binary: boolean; tooLarge: boolean }> {
  const none = { text: null, bytes: null, binary: false, tooLarge: false };
  const file = await open(full, "r").catch(() => null);
  if (file === null) return none;
  try {
    const parts: Buffer[] = [];
    let read = 0;
    for (;;) {
      const part = Buffer.alloc(64 * 1024);
      const { bytesRead } = await file.read(part, 0, part.length, null);
      if (bytesRead === 0) break;
      if (read < BINARY_PROBE_BYTES && part.subarray(0, Math.min(bytesRead, BINARY_PROBE_BYTES - read)).includes(0)) return { ...none, binary: true };
      read += bytesRead;
      if (read > DIFF_FILE_BYTES) return { ...none, tooLarge: true };
      parts.push(part.subarray(0, bytesRead));
    }
    const bytes = Buffer.concat(parts);
    return { text: bytes.toString("utf8"), bytes, binary: false, tooLarge: false };
  } finally {
    await file.close();
  }
}

/**
 * The file the worktree holds at a path now, with whether it differs from the
 * file `since` holds at the path (`protocol-files.ts#WorktreeFileRead`). A
 * path that holds no file gives no text; a folder, which a submodule is, gives none and says so in `folder`; a link gives the path
 * it names and is not followed; a socket or a pipe is read as no file. A file
 * differs from a side's where git's cleaned form of it, through the path's
 * attributes, differs from the side's blob, or one of the two holds no file, and is null where `since` is null, its side cannot be read, or the file is binary, past the bound or a link, since none of those has a line drawn. A file whose text is sent carries what the read says of editing it (`hand-save.ts#editOf`), from the bytes the text was decoded from, and every other path carries null. A file whose text is sent carries what `workflow-draft.ts#draftNamed` names it as, a workflow file or an inspector module file, and every other path carries null there too. It throws the sentence a worktree that is gone, or a link among the
 * folders above the path, is refused with.
 */
export async function readWorktreeFile(place: DiffPlace, path: string, since: DiffSide | null): Promise<WorktreeFileRead> {
  const { worktree } = place;
  standing(worktree);
  const link = await linkAmong(worktree, path.split("/").slice(0, -1));
  if (link !== null) throw new Error(`\`${link}\` is a link, and Owlery reads no file through a link.`);
  const full = join(worktree, path);
  const stat = await lstat(full).catch(() => null);
  const none = { text: null, bytes: null, binary: false, tooLarge: false, link: null };
  const named = stat?.isSymbolicLink() === true ? await readlink(full).catch(() => null) : null;
  const holdsFile = stat?.isFile() === true;
  const own = holdsFile ? { file: true as const } : null;
  const { bytes, ...body } = named !== null ? { ...none, link: named } : holdsFile ? { ...(await fileOf(full)), link: null } : none;
  // `differs` speaks of a line drawn in the file, so a file drawn without lines asks nothing of it, and git's comparison, which reads the file through the path's attributes and holds it whole in its process, is not run for it.
  const drawn = named === null && !body.binary && !body.tooLarge;
  const [differs, edit] = await Promise.all([since === null || !drawn ? null : differsFrom(worktree, since, path, own), bytes === null ? null : editOf(worktree, place.branch, path, bytes)]);
  return { ...body, differs, edit, draft: body.text === null ? null : draftNamed(path), ...(stat?.isDirectory() === true ? { folder: true as const } : {}) };
}
