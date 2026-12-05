// The line comments of the Changes tab, apart from the page that draws them:
// the words of their controls, the ends of a span the window names in an
// add, the key that comments on the selected lines, the comments drawn on the
// source the tab shows, how a comment's lines and the count of the pending
// comments are said, and what a send's answer says. Like every module of this
// folder, it draws nothing.
import type { DiffSide, DiffSource } from "../../shared/protocol-diff";
import type { LineComment, SpanEnd } from "../../shared/protocol-line-comments";

/** The words a line's control in the comment gutter says to a pointer and a screen reader, with the line it comments on. */
export function commentLineSays(line: DrawnNumbers): string {
  return line.new !== null ? `Comment on new line ${String(line.new)}` : `Comment on old line ${String(line.old ?? 0)}`;
}

/** The words of the composer's field before the person writes. */
export const COMPOSER_PLACEHOLDER = "What should change here?";

/** The words of the composer's button that keeps the comment, and of the edit's. */
export const SAVE = "Save";

/** The words of the button that closes the composer or the edit with nothing kept. */
export const CANCEL = "Cancel";

/** The words of a comment's button that opens its edit. */
export const EDIT = "Edit";

/** The words of a comment's button that removes it. */
export const REMOVE = "Remove";

/** The words of the bar's button that sends the pending comments. */
export const SEND = "Send comments";

/** What the list says while the daemon has not answered its read. */
export const COMMENTS_READING = "Reading the comments.";

/** What the list says where no comment waits. */
export const NO_COMMENTS = "No comment waits to be sent. Press + beside a line, or select lines and press ⌘⌥C, to leave one.";

/** A drawn line's numbers on each side, null on the side it does not stand on. */
export interface DrawnNumbers {
  old: number | null;
  new: number | null;
}

/** The end of a span an add names for a drawn line: its new number where it has one, and the old one for a removed line. */
export function spanEnd(line: DrawnNumbers): SpanEnd {
  return line.new !== null ? { side: "new", line: line.new } : { side: "old", line: line.old ?? 0 };
}

/** How many comments wait: the list's length once the daemon answered it, and before that the work item's count in the lists, which a daemon of an earlier build sends none of and is then 0. */
export function pendingCount(comments: readonly LineComment[] | null, listed: number | undefined): number {
  return comments?.length ?? listed ?? 0;
}

/** The count of the pending comments, as the bar's button that opens their list says it. */
export function countSays(count: number): string {
  return count === 1 ? "1 comment" : `${String(count)} comments`;
}

/** A comment's lines, as its card and its row of the list name them: the side and the span. */
export function linesSay(comment: Pick<LineComment, "side" | "first" | "last">): string {
  const side = comment.side === "new" ? "" : "old ";
  return comment.first === comment.last ? `${side}line ${String(comment.first)}` : `${side}lines ${String(comment.first)}–${String(comment.last)}`;
}

/** What the composer says of the span it comments on: how many drawn lines it holds, or, given null, that its lines no longer read in the drawing as they did when it was opened, so a press of a line places it again. */
export function spanSays(lines: number | null): string {
  if (lines === null) return "These lines changed while you wrote. Press a line again to place the comment.";
  return lines === 1 ? "A comment on 1 line" : `A comment on ${String(lines)} lines`;
}

/**
 * Whether a key comments on the selected lines: C with the Command and the
 * Option keys on a Mac, and with the Control and the Alt keys elsewhere, and
 * with no other modifier.
 */
export function commentKey(key: { code: string; meta: boolean; ctrl: boolean; alt: boolean; shift: boolean }, mac: boolean): boolean {
  const command = mac ? key.meta && !key.ctrl : key.ctrl && !key.meta;
  return command && key.alt && !key.shift && key.code === "KeyC";
}

/**
 * The comments drawn on the source the tab shows, of one path: those whose
 * source is of the same kind and, for the kind `commit`, whose commit is the
 * commit of `to`, the side the source's `diffFiles` answer was read to. The
 * source an answer echoes holds the request's spelling of a commit, so it is
 * never compared (`protocol-line-comments.ts#LineComment`).
 */
export function commentsOn(comments: readonly LineComment[], source: DiffSource, to: DiffSide, path: string): LineComment[] {
  return comments.filter((comment) => {
    if (comment.path !== path || comment.source.kind !== source.kind) return false;
    if (comment.source.kind !== "commit") return true;
    return typeof to === "object" && "commit" in to && to.commit === comment.source.commit;
  });
}

/** The drawn line a comment's card stands under: the last of its lines, where the line `drawn` gives with its numbers still reads as it did at the add. A line whose text changed since is no longer the line the comment was left on, and the comment then stands in the list alone. */
export function cardLine(comment: Pick<LineComment, "lines">, drawn: (numbers: DrawnNumbers) => string | null): DrawnNumbers | null {
  const last = comment.lines[comment.lines.length - 1];
  if (last === undefined) return null;
  const numbers = { old: last.old, new: last.new };
  return drawn(numbers) === last.text ? numbers : null;
}

/** What the bar says once a send was taken: the batch, and where its pass runs or why it did not start. */
export function sentSays(answer: { batch: number; to: "chain" | "pane"; started: string | null }): string {
  const sent = `Sent as batch ${String(answer.batch)}.`;
  if (answer.to === "pane") return `${sent} It waits for the pane's chain, which runs it at its next \`owed\`.`;
  return answer.started === null ? `${sent} The crafter's pass on it has started.` : `${sent} The chain did not start: ${answer.started}`;
}
