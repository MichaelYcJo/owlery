// A client's request of a work item's Changes tab or Files tab, read as
// whatever arrived: the source it names, the path inside the worktree it
// names, and the side a file is compared with, or the sentence each is
// refused with. The diffs' subject (`daemon-diffs.ts#DiffsSubject`) calls
// them before each read of git or the disk they feed, and keeps the reads, the answers and their order. They read no state
// of the daemon and start nothing.
import type { DiffSide, DiffSource } from "../shared/protocol-diff";

/** The source a client named, as whatever arrived: one of `protocol-diff.ts#DiffSource`'s kinds with the fields that kind has and no other, or null for anything else. */
function sourceOf(value: unknown): DiffSource | null {
  if (typeof value !== "object" || value === null) return null;
  const { kind, commit } = value as { kind?: unknown; commit?: unknown };
  if (kind === "branch" || kind === "staged" || kind === "unstaged" || kind === "turn") return { kind };
  if (kind === "commit" && typeof commit === "string") return { kind, commit };
  return null;
}

/** Whether a client's path names a place inside a worktree by its path from the worktree's top: no empty path, and no empty, `.` or `..` part, so one place has one spelling. A path from the disk's top opens with an empty part, so it is refused with them. */
function insideWorktree(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !path.split("/").some((part) => part === "" || part === "." || part === "..");
}

/** A client's source, read as whatever arrived. It throws the sentence a source that is none of the kinds is refused with. */
export function sourceNamed(value: unknown): DiffSource {
  const source = sourceOf(value);
  if (source === null) throw new Error(`Owlery reads no source ${JSON.stringify(value)} of a work item's changes.`);
  return source;
}

/** A client's path, read as whatever arrived. It throws the sentence a path that is no path inside the worktree is refused with. */
export function pathNamed(value: unknown): string {
  if (!insideWorktree(value)) throw new Error(`Owlery reads a file only by its path inside the work item's worktree, and \`${String(value)}\` is no such path.`);
  return value;
}

/** A client's folder, read as whatever arrived: "" for the worktree's top, and otherwise a path `pathNamed` takes. It throws the sentence a path that is no path inside the worktree is refused with. */
export function folderNamed(value: unknown): string {
  return value === "" ? "" : pathNamed(value);
}

/** A whole hash of a tree: 40 hexadecimal digits of SHA-1, or 64 of SHA-256. */
const WHOLE_HASH = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/iu;

/** A commit's hash as a round's record writes it, whole or shortened to 4 digits or more, which the read resolves in the worktree and refuses where git reads the name as a ref. */
const COMMIT_HASH = /^[0-9a-f]{4,64}$/iu;

/** The side a client named a file is compared with, as whatever arrived: null where it named none, or a side `protocol-diff.ts#DiffSide` holds, a commit by its hash, whole or shortened, or a tree by its whole hash. It throws the sentence a value that is no such side is refused with. */
export function sideNamed(value: unknown): DiffSide | null {
  if (value === null || value === undefined) return null;
  if (value === "index" || value === "worktree") return value;
  if (typeof value === "object") {
    const { commit, tree } = value as { commit?: unknown; tree?: unknown };
    if (typeof commit === "string" && tree === undefined && COMMIT_HASH.test(commit)) return { commit };
    if (typeof tree === "string" && commit === undefined && WHOLE_HASH.test(tree)) return { tree };
  }
  throw new Error(`Owlery reads no side ${JSON.stringify(value)} to compare a file with.`);
}
