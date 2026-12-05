// What the messages of a work item's line comments carry: one pending
// comment as the daemon keeps it, an end of the span an add names, and the
// bound on its words. The messages themselves stand in `protocol.ts`, the
// store in `src/daemon/line-comments.ts`, and the daemon's handlers of the
// messages and of the send in `src/daemon/daemon-line-comments.ts`.
import type { DiffLine, DiffSide, DiffSource } from "./protocol-diff";

/** How many characters a comment's words hold at most, a character outside the Basic Multilingual Plane counted as one. An add or an edit past it is refused. */
export const LINE_COMMENT_CHARS = 4000;

/** One end of a span a client names in an add: the side that numbers its drawn line, the old side's for a removed line, and the line's number there, from 1. */
export interface SpanEnd {
  side: "old" | "new";
  line: number;
}

/**
 * One pending comment of a work item. `source` is the source of the Changes
 * tab it was left on, and for the kind `commit` its `commit` is the commit
 * whole, as the daemon read it at the add from `sides.to`, whatever spelling
 * the request gave. A client draws the comment on the source it shows where
 * the two kinds are equal and, for the kind `commit`, where `source.commit`
 * equals the commit of the `sides.to` of that source's `diffFiles` answer; it
 * never compares `source.commit` with the `source` an answer echoes, which
 * holds the request's spelling. `path` is from the worktree's top. `lines`
 * are each line drawn from the span's start to its end, in order, as the
 * daemon read them at the add, and `sides` the source's sides then. `side` is
 * the side the span is addressed on: the new side where a line of `lines`
 * has a new number, and the old side otherwise. `first` and `last` are the
 * first and the last number of `lines` on that side, as
 * `protocol-diff.ts#DiffLine` numbers them, so a removed line at an end of a
 * span addressed on the new side stands in `lines` alone. `text` is the
 * person's words with the white space at both ends taken off and each line
 * end written as `\n`, never empty. `at` and
 * `edited` are the daemon's clock at the add and at the last edit, `edited`
 * null where none was made. `id` counts from 1 within a work item and is
 * never given again in it.
 */
export interface LineComment {
  id: number;
  source: DiffSource;
  path: string;
  side: "old" | "new";
  first: number;
  last: number;
  sides: { from: DiffSide; to: DiffSide };
  lines: DiffLine[];
  text: string;
  at: number;
  edited: number | null;
}
