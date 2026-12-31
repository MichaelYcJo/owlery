// The records of a work item that a commit of a stage's own session changed,
// as git holds them, and what Owlery's next commit of the stage gives the
// branch's head in their place (#2037): each record's entry of git's tree,
// its mode and its blob, before the session and after it. A session's commit
// stays on the branch, which is never rewritten, so its change ends only in a
// later commit that holds the entry Owlery names. That entry need not be what
// the worktree holds, as where a person's change of `routing.md` that no
// commit held was taken along, so it is written into git's index and never
// through the worktree (`worktree-stands.ts#commitPaths`).
//
// Which records those are and which entry each is given back is
// `session-commits.ts`'s. The module makes no commit. None of its git enters a
// repository inside the worktree, since a stage may have planted one.
import { gitWith } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** A path's entry of a tree of git's: its mode, as git prints it, and the whole id of its blob. */
export interface TreeEntry {
  mode: string;
  blob: string;
}

/** A path whose entry differs between two trees, null where a tree holds none. */
export interface TreeChange {
  path: string;
  was: TreeEntry | null;
  now: TreeEntry | null;
}

/** One record that the next commit gives back: its path from the worktree's top, the entry that commit holds, or null where it holds none, and the entry the session's commit left, by which a later read knows that the head still holds the session's. */
export interface GivenBack {
  path: string;
  entry: TreeEntry | null;
  left: TreeEntry | null;
}

export const sameEntry = (one: TreeEntry | null, other: TreeEntry | null): boolean => one?.mode === other?.mode && one?.blob === other?.blob;

/** Whether an entry is a file's own, and no link's and no repository's. */
export const isFileEntry = ({ mode }: TreeEntry): boolean => mode.startsWith("100");

/** The changes git's raw form names between NUL characters: `:<mode> <mode> <blob> <blob> <letter>`, then the path. */
function rawChanges(printed: string): TreeChange[] {
  const parts = printed.split("\0");
  const entry = (mode = "", blob = ""): TreeEntry | null => (/^0+$/u.test(mode) ? null : { mode, blob });
  const changes: TreeChange[] = [];
  for (let at = 0; at + 1 < parts.length; at += 2) {
    const [was, now, wasBlob, nowBlob] = (parts[at] ?? "").slice(1).split(" ");
    changes.push({ path: parts[at + 1] ?? "", was: entry(was, wasBlob), now: entry(now, nowBlob) });
  }
  return changes;
}

/** Each path under `folder` whose entry differs between two commits, a moved file as both of its paths. It throws git's words where either names no commit. */
export async function treeChanges(worktree: string, from: string, to: string, folder: string): Promise<TreeChange[]> {
  return rawChanges(await git(worktree, ["diff-tree", "-r", "-z", "--no-renames", from, to, "--", `:(literal)${folder}`], BRANCH_OUTPUT_BYTES));
}

/** Each path under `folder` whose entry in the index is another than the head's, the head's as `was`. It throws git's words where git cannot say. */
export async function stagedChanges(worktree: string, folder: string): Promise<TreeChange[]> {
  return rawChanges(await git(worktree, ["diff-index", "--cached", "-z", "--no-renames", "HEAD", "--", `:(literal)${folder}`], BRANCH_OUTPUT_BYTES));
}

/** The id of the blob a text of the worktree's file at `path` is committed as, which git then holds. It throws git's words where git refuses it. */
export async function blobOf(worktree: string, path: string, text: string): Promise<string> {
  const { code, stdout, stderr } = await gitWith(worktree, ["hash-object", "-w", "--stdin", `--path=${path}`], text);
  if (code !== 0) throw new Error(stderr.trim() || "git hash-object failed");
  return stdout.trim();
}

/** The worktree's text of the file at `path` as git commits it, where only its line ends can differ: a text that holds `\r\n` where the head's holds none is read back from the blob git makes of it, since `core.autocrlf` or an attribute turns them. It throws git's words where git refuses the text. */
export async function textAsCommitted(worktree: string, path: string, text: string, head: string | null): Promise<string> {
  return !text.includes("\r\n") || head?.includes("\r\n") === true ? text : git(worktree, ["cat-file", "blob", await blobOf(worktree, path, text)], BRANCH_OUTPUT_BYTES);
}

/** The text of an entry's blob. */
export async function entryText(worktree: string, entry: TreeEntry): Promise<string> {
  return git(worktree, ["cat-file", "blob", entry.blob], BRANCH_OUTPUT_BYTES);
}

/**
 * Those of the records whose entry at the head is still the one the session's
 * commit left: a later commit, a person's or Owlery's, that changed one settled
 * it. `head` names the commit, the worktree's `HEAD` where none is given, or
 * the work item's branch where the worktree may stand on another. A folder in a
 * record's place is no entry of the record, as `treeChanges` reads it, so the
 * head then holds none there; a link and a repository are entries of their own.
 * It asks git nothing where no record is given.
 */
export async function stillOwed(worktree: string, gives: readonly GivenBack[], head = "HEAD"): Promise<GivenBack[]> {
  if (gives.length === 0) return [];
  const printed = await git(worktree, ["ls-tree", "-z", head, "--", ...gives.map(({ path }) => path)], BRANCH_OUTPUT_BYTES);
  const entries = new Map(
    printed.split("\0").filter((line) => line !== "").flatMap((line): [string, TreeEntry][] => {
      const [entry = "", path = ""] = [line.slice(0, line.indexOf("\t")), line.slice(line.indexOf("\t") + 1)];
      const [mode = "", type = "", blob = ""] = entry.split(" ");
      return type === "tree" ? [] : [[path, { mode, blob }]];
    }),
  );
  return gives.filter(({ path, left }) => sameEntry(entries.get(path) ?? null, left));
}

/** The arguments and the input of the `git update-index` that writes each path's entry into the index, or takes the path out where it is null, and reads no file. */
export function indexWrite(entries: readonly { path: string; entry: TreeEntry | null }[]): { args: string[]; input: string } {
  return { args: ["update-index", "-z", "--replace", "--index-info"], input: entries.map(({ path, entry }) => `${entry === null ? `0 ${"0".repeat(40)}` : `${entry.mode} ${entry.blob}`}\t${path}\0`).join("") };
}

/** Writes entries into the worktree's index (`indexWrite`). It throws git's words where git refuses one. */
export async function writesIndex(worktree: string, entries: readonly { path: string; entry: TreeEntry | null }[]): Promise<void> {
  if (entries.length === 0) return;
  const { args, input } = indexWrite(entries);
  const { code, stderr } = await gitWith(worktree, args, input);
  if (code !== 0) throw new Error(stderr.trim() || "git update-index failed");
}
