// The store of the person's pending line comments: each work item's comments
// that wait to be sent, in `line-comments.json` of the daemon's run folder,
// read at the daemon's start and written whole at each change, so they
// outlive the app and the daemon. Nothing of them reaches the person's
// repository before a send writes them as a batch's record
// (`daemon-line-comments.ts`), and the store lets them go once that commit
// stands. One comment's shape is `shared/protocol-line-comments.ts#LineComment`.
import type { DiffLine, DiffSide, DiffSource } from "../shared/protocol-diff";
import type { LineComment } from "../shared/protocol-line-comments";
import { type AsideWords, type SetAside, StateFile, asideSays } from "./state-file";

/** The store's file in the run folder. */
export const LINE_COMMENTS_FILE = "line-comments.json";

/** What an add is given of a comment: every field but those the store gives, its id and its clock. */
export type CommentFields = Omit<LineComment, "id" | "at" | "edited">;

/** One work item's entry: the id its next comment takes, and its pending comments in the order of their ids. */
interface Entry {
  next: number;
  comments: LineComment[];
}

/** Whether a value is a whole number of 1 or more. */
const counted = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 1;

/** Whether a value is a number or null. */
const numberOrNull = (value: unknown): boolean => value === null || typeof value === "number";

/** Whether a value is a source of `protocol-diff.ts#DiffSource`, with no field its kind does not have. */
function isSource(value: unknown): value is DiffSource {
  if (typeof value !== "object" || value === null) return false;
  const { kind, commit, ...rest } = value as { kind?: unknown; commit?: unknown };
  if (Object.keys(rest).length > 0) return false;
  if (kind === "commit") return typeof commit === "string";
  return commit === undefined && (kind === "branch" || kind === "staged" || kind === "unstaged" || kind === "turn");
}

/** Whether a value is a side of `protocol-diff.ts#DiffSide`. */
function isSide(value: unknown): value is DiffSide {
  if (value === "index" || value === "worktree") return true;
  if (typeof value !== "object" || value === null) return false;
  const keys = Object.keys(value);
  return keys.length === 1 && ((keys[0] === "commit" && typeof (value as { commit?: unknown }).commit === "string") || (keys[0] === "tree" && typeof (value as { tree?: unknown }).tree === "string"));
}

/** Whether a value is a line of `protocol-diff.ts#DiffLine`. */
function isLine(value: unknown): value is DiffLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (line.kind === "context" || line.kind === "added" || line.kind === "removed") && typeof line.text === "string" && numberOrNull(line.old) && numberOrNull(line.new) && (line.noNewline === undefined || line.noNewline === true);
}

/** A comment as the file holds it, or null where this build does not read it. */
function commentOf(value: unknown): LineComment | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as Record<string, unknown>;
  const sides = raw.sides as { from?: unknown; to?: unknown } | null | undefined;
  const read =
    counted(raw.id) &&
    isSource(raw.source) &&
    typeof raw.path === "string" &&
    (raw.side === "old" || raw.side === "new") &&
    counted(raw.first) &&
    counted(raw.last) &&
    raw.first <= raw.last &&
    typeof sides === "object" &&
    sides !== null &&
    isSide(sides.from) &&
    isSide(sides.to) &&
    Array.isArray(raw.lines) &&
    raw.lines.length > 0 &&
    raw.lines.every(isLine) &&
    typeof raw.text === "string" &&
    raw.text.trim() !== "" &&
    typeof raw.at === "number" &&
    numberOrNull(raw.edited);
  return read ? (raw as unknown as LineComment) : null;
}

/** The entries a file holds, by work item id, or null where this build does not read its shape or one of its comments. */
function entriesOf(value: unknown): Map<number, Entry> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const workItems = (value as { workItems?: unknown }).workItems;
  if (typeof workItems !== "object" || workItems === null || Array.isArray(workItems)) return null;
  const entries = new Map<number, Entry>();
  for (const [key, raw] of Object.entries(workItems)) {
    const id = /^[1-9][0-9]*$/u.test(key) ? Number(key) : null;
    const { next, comments } = (typeof raw === "object" && raw !== null ? raw : {}) as { next?: unknown; comments?: unknown };
    if (id === null || !counted(next) || !Array.isArray(comments)) return null;
    const read = comments.map(commentOf);
    if (read.some((comment) => comment === null)) return null;
    const kept = (read as LineComment[]).sort((a, b) => a.id - b.id);
    // A `next` that stands at or below an id the file holds is raised past it, so no id is given twice.
    entries.set(id, { next: Math.max(next, ...kept.map((comment) => comment.id + 1)), comments: kept });
  }
  return entries;
}

/** What the store says of a `line-comments.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its list of pending comments", did: "started with none", lost: "no change to the pending comments" };

/**
 * The daemon's pending line comments, by work item. A missing file reads as
 * no comments. A file that holds no JSON, or whose shape or one of whose
 * comments this build does not read, is kept aside at the store's start or,
 * where it cannot be moved, never written over (`state-file.ts#StateFile`),
 * the store starts with no comments, and `setAside()` answers what became
 * of the file. Each change
 * writes the whole file (`whole-file.ts#writeWholeFile`) before the store
 * holds it, so a change whose write throws is refused with what refused the
 * write and the store holds what it held. Given no run folder, the store is
 * kept in memory alone.
 */
export class LineCommentStore {
  private entries = new Map<number, Entry>();
  private readonly file: StateFile;
  private readonly now: () => number;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.now = now;
    this.file = new StateFile(runDir, LINE_COMMENTS_FILE);
    const entries = this.file.start((json) => {
      const read = entriesOf(json);
      return { taken: read, unread: read === null };
    }, (refused) => asideSays(WORDS, refused), now);
    if (entries !== null) this.entries = entries;
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** A work item's pending comments, in the order of their ids. */
  list(workItemId: number): LineComment[] {
    return (this.entries.get(workItemId)?.comments ?? []).map((comment) => ({ ...comment }));
  }

  /** How many comments a work item holds pending. */
  count(workItemId: number): number {
    return this.entries.get(workItemId)?.comments.length ?? 0;
  }

  /** Adds a comment to a work item under its next id, with the daemon's clock, and gives it. */
  add(workItemId: number, fields: CommentFields): LineComment {
    const entry = this.entries.get(workItemId) ?? { next: 1, comments: [] };
    const comment: LineComment = { id: entry.next, ...fields, at: this.now(), edited: null };
    this.changed(workItemId, { next: entry.next + 1, comments: [...entry.comments, comment] });
    return { ...comment };
  }

  /** Sets a pending comment's words, with the daemon's clock as its edit's, and gives it, or null where the work item holds no such comment. */
  edit(workItemId: number, commentId: number, text: string): LineComment | null {
    const entry = this.entries.get(workItemId);
    const found = entry?.comments.find(({ id }) => id === commentId);
    if (entry === undefined || found === undefined) return null;
    const edited: LineComment = { ...found, text, edited: this.now() };
    this.changed(workItemId, { next: entry.next, comments: entry.comments.map((comment) => (comment.id === commentId ? edited : comment)) });
    return { ...edited };
  }

  /** Removes a pending comment, and says whether the work item held it. */
  remove(workItemId: number, commentId: number): boolean {
    const entry = this.entries.get(workItemId);
    if (entry === undefined || !entry.comments.some(({ id }) => id === commentId)) return false;
    this.changed(workItemId, { next: entry.next, comments: entry.comments.filter(({ id }) => id !== commentId) });
    return true;
  }

  /** Lets go the comments of a work item that a send wrote into a committed batch, and keeps its others and the id its next comment takes. */
  release(workItemId: number, commentIds: readonly number[]): void {
    const entry = this.entries.get(workItemId);
    if (entry !== undefined) this.changed(workItemId, { next: entry.next, comments: entry.comments.filter(({ id }) => !commentIds.includes(id)) });
  }

  /** Drops the deleted work items' entries whole, their comments and their ids. */
  drop(workItemIds: Iterable<number>): void {
    const next = new Map(this.entries);
    let dropped = false;
    for (const id of workItemIds) dropped = next.delete(id) || dropped;
    if (dropped) this.write(next);
  }

  /** Writes the store with one work item's entry set, and holds it once the write stands. */
  private changed(workItemId: number, entry: Entry): void {
    this.write(new Map(this.entries).set(workItemId, entry));
  }

  /** Writes the whole store, and holds it once the write stands; a write that throws leaves the store as it was. */
  private write(entries: Map<number, Entry>): void {
    this.file.write(`${JSON.stringify({ workItems: Object.fromEntries([...entries].map(([id, entry]) => [String(id), entry])) }, null, 2)}\n`);
    this.entries = entries;
  }
}
