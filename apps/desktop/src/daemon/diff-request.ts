// A client's request of a work item's Changes tab, read as whatever arrived:
// the source it names and the path inside the worktree it names, or the
// sentence each is refused with. The diffs' subject
// (`daemon-diffs.ts#DiffsSubject`) calls them before each read of git they
// feed, and keeps the reads, the answers and their order. They read no state
// of the daemon and start nothing.
import type { DiffSource } from "../shared/protocol-diff";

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
