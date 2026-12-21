// The rows of a work item's closing memo that no review round read, and the
// lines of the inspection's prompt that name them. A round reads what the
// branch did to `gaps.md` up to its target, so a row closed, removed or
// rewritten after the last round record's target reaches no reader but the
// inspector.
//
// The module decides which rows are named, from the memo as two commits hold
// it, and nothing about them: whether a `closure:` shows its item, and
// whether a rewritten `item:` still names what it named, is the inspector's to
// judge. It reads a row as `closing-memo.ts` gives it and reads no opening of
// an `answerer:` or a `closure:` line. It reads no file and no git: the memos
// are the caller's (`stage-records.ts#inspectionStage`), and the lines stand
// in the prompt both launches hand (`chain/prompts.ts#inspectionPrompt`).
import { type MemoRow, readClosingMemo } from "./closing-memo";

/** The words that open, in bold, the paragraph of the inspector's definition that reads a row no round read, which each line of the prompt names. `test/role-bundle-review.test.ts` holds them to the definition in the tree. */
export const MEMO_RULE_LEAD = "**A row of the memo that no round read**";

/** What opens the prompt's line of the rows closed since the last round record's target. */
export const CLOSED_SINCE_LINE = "The rows of the closing memo closed since the last round record's target, which no round read:";

/** What opens the prompt's line of the closed rows where no round record stands. */
export const CLOSED_LINE = "The closed rows of the closing memo, which no round read:";

/** What opens the prompt's line of the rows the memo no longer holds. */
export const GONE_LINE = "The rows of the closing memo that stood at the last round record's target and stand no more, which no round read:";

/** What opens the prompt's line of the rows whose `item:` line is another. */
export const CHANGED_LINE = "The rows of the closing memo whose item changed since the last round record's target, which no round read:";

/** The rows of a memo no round read, each kind by its ids in ascending order, and whether a round record stands. A row closed since the target whose item changed too is of both kinds. */
export interface MemoUnread {
  round: boolean;
  closed: number[];
  gone: number[];
  changed: number[];
}

/**
 * The rows of a closing memo that no round read. `audited` is the memo's text
 * at the audited commit, null where none stands there, and `last` holds its
 * text at the last round record's target, null where that commit holds none
 * or git cannot read it, and is itself null where no round record stands.
 *
 * Rows are matched by their id. A row is closed since the target where it
 * reads `closed` at the audited commit and did not read `closed` with the same
 * `closure:` at the target, gone where the target's memo holds its id and the
 * audited one does not, and changed where its `item:` differs between the two.
 *
 * Where the target gives no rows to match, because no round record stands or
 * its memo is absent or does not read as rows, each closed row of the audited
 * memo is named and no row is gone or changed, so a memo nobody can compare is
 * read whole and never taken for one with nothing to read. Where the audited
 * memo reads `old form`, `no block` or `unread`, no row is named.
 */
export function memoUnread(audited: string | null, last: { memo: string | null } | null): MemoUnread {
  const none: MemoUnread = { round: last !== null, closed: [], gone: [], changed: [] };
  const rows = audited === null ? [] : rowsOf(audited);
  if (rows === null) return none;
  const closed = rows.filter(({ state }) => state === "closed");
  const target = last === null || last.memo === null ? null : readClosingMemo(last.memo);
  if (target?.is !== "rows") return { ...none, closed: idsOf(closed) };
  const before = new Map(target.rows.map((row) => [row.id, row]));
  const stand = new Set(rows.map(({ id }) => id));
  return {
    ...none,
    // An open row's `closure` is null, so a row that was open differs here too.
    closed: idsOf(closed.filter(({ id, closure }) => before.get(id)?.closure !== closure)),
    gone: idsOf(target.rows.filter(({ id }) => !stand.has(id))),
    changed: idsOf(rows.filter(({ id, item }) => before.has(id) && before.get(id)?.item !== item)),
  };
}

/** The rows of a memo that reads as rows, none for one that reads `unverified: none`, and null for one that does not read as either. */
function rowsOf(text: string): MemoRow[] | null {
  const reading = readClosingMemo(text);
  return reading.is === "rows" ? reading.rows : reading.is === "none" ? [] : null;
}

const idsOf = (rows: readonly MemoRow[]): number[] => rows.map(({ id }) => id).sort((a, b) => a - b);

/** The lines of the inspection's prompt that name those rows, one for each kind that holds a row, in the order closed, gone and changed, each ending on the paragraph of the inspector's definition that reads it. None where no kind holds a row. */
export function memoUnreadLines({ round, closed, gone, changed }: MemoUnread): string[] {
  const kinds: [string, readonly number[]][] = [[round ? CLOSED_SINCE_LINE : CLOSED_LINE, closed], [GONE_LINE, gone], [CHANGED_LINE, changed]];
  return kinds.filter(([, ids]) => ids.length > 0).map(([opens, ids]) => `- ${opens} ${ids.map((id) => `\`unverified: ${String(id)}\``).join(", ")}. Read each by the paragraph of your definition that opens ${MEMO_RULE_LEAD}`);
}
