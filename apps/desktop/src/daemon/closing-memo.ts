// The reader of a work item's closing memo, `gaps.md` of its directory. Each
// row of what went out unverified is one `aicd` block of the kind
// `record-blocks.ts#CLOSING_MEMO_BLOCK`, and a memo with nothing unverified
// holds the block `unverified: none`. The reader reads a block wherever it
// stands in the file and reads no row from a line outside every block, a
// heading and a table among them, so no spelling of Markdown hides a row or
// makes one. A line outside every block that the block reader refuses, an
// HTML comment's opener or a fence it cannot place (`record-blocks.ts#UNSURE`),
// makes the memo `unread`.
//
// A memo reads as the first of these that holds: `old form`, where a line of
// it is the table's head of the form before this one; `unread`, where the
// block reader refuses something, names something as not read, or this reader
// refuses a block; `no block`, where it holds no block of the form; `rows`;
// and `none`. The settle lets a directory go for `none` and for `rows` with no
// open row (`memoKeeps`).
//
// Beside the reader stands the one write of a memo that is Owlery's own: the
// close of a row, at a person's press at a settle (issue #2023), with the
// person's words or the issue they carried the row to.
//
// It reads no file and no git, so a test and the daemon read alike.
import { linesOf, moved, rewritten } from "./decision-record-text";
import { gfmLines, stripped } from "./markdown-walk";
import { CLOSING_MEMO_BLOCK, field, read } from "./record-blocks";

/** The file of a work item's directory that holds its closing memo. */
export const CLOSING_MEMO_FILE = "gaps.md";

/** The table's head of the closing memo's form before this one, which a memo of that form holds under `## Not verified`. */
export const OLD_FORM_HEAD = "| Item | Who must answer |";

/** What a memo of the form before this one is mended by. */
export const REWRITE_SAYS = "each row is rewritten as an `aicd` block of the closing memo's form";

/** One row of a closing memo: its id, what was not verified, who or what can answer it, its state, what closed it or null where it is open, and the 1-based line of its block's opener. */
export interface MemoRow {
  id: number;
  item: string;
  answerer: string;
  state: "open" | "closed";
  closure: string | null;
  line: number;
}

/** What a closing memo reads as. */
export type MemoReading =
  /** A line of it, `line`, is `OLD_FORM_HEAD`. */
  | { is: "old form"; line: number }
  /** Each refusal and each notice of the readers, at its 1-based line, in line order. */
  | { is: "unread"; problems: { line: number; why: string }[] }
  | { is: "no block" }
  | { is: "rows"; rows: MemoRow[] }
  /** The grounds of its one block `unverified: none`. */
  | { is: "none"; grounds: string };

/**
 * What the text of a closing memo reads as, the first of the readings that
 * holds. A line is the old form's head where it is `OLD_FORM_HEAD` with
 * nothing but white space after it. Beside the block reader's refusals and
 * notices, it refuses a block whose id a block above it holds, and a block
 * `unverified: none` in a memo that holds a row block, above it or below it,
 * or a block `unverified: none` above it.
 */
export function readClosingMemo(text: string): MemoReading {
  const head = gfmLines(text).findIndex((line) => line.startsWith(OLD_FORM_HEAD) && stripped(line.slice(OLD_FORM_HEAD.length)) === "");
  if (head !== -1) return { is: "old form", line: head + 1 };
  const got = read(text, [CLOSING_MEMO_BLOCK]);
  const problems = [...got.refusals.map(({ line, why }) => ({ line, why })), ...got.notices];
  const idOf = (block: (typeof got.blocks)[number]): string | undefined => field(block, "unverified:")?.groups.id;
  const anyRow = got.blocks.some((block) => idOf(block) !== undefined);
  const rows: MemoRow[] = [];
  const seen = new Set<string>();
  let none: string | null = null;
  for (const block of got.blocks) {
    const id = idOf(block);
    if (id === undefined) {
      if (anyRow) problems.push({ line: block.line, why: "the memo holds a row block, so this `unverified: none` block is not read: a memo holds its rows or says it holds none" });
      else if (none !== null) problems.push({ line: block.line, why: "a block above reads `unverified: none` too: a memo holds one, so this block is not read" });
      else none = field(block, "grounds:")?.value ?? "";
      continue;
    }
    if (seen.has(id)) {
      problems.push({ line: block.line, why: `a block above holds the id ${id}: an id is given once over the memo, so this block is not read` });
      continue;
    }
    seen.add(id);
    const value = (key: string): string => field(block, key)?.value ?? "";
    const closed = value("state:") === "closed";
    rows.push({ id: Number(id), item: value("item:"), answerer: value("answerer:"), state: closed ? "closed" : "open", closure: closed ? value("closure:") : null, line: block.line });
  }
  if (problems.length > 0) return { is: "unread", problems: problems.sort((a, b) => a.line - b.line) };
  if (got.blocks.length === 0) return { is: "no block" };
  return none === null ? { is: "rows", rows } : { is: "none", grounds: none };
}

/** Why a memo of that reading does not read in the form, with each reason `memoKeeps` gives, or null where it reads as rows or as none. */
export function memoUnreadWhy(reading: MemoReading): string | null {
  return reading.is === "rows" || reading.is === "none" ? null : memoKeeps(reading).join("; ");
}

/** An open row of a closing memo in the words that say why it keeps its directory: its id, its line, its item and its answerer. */
export const openRowSays = (row: MemoRow): string => `row ${String(row.id)} of ${CLOSING_MEMO_FILE} is open at line ${String(row.line)}; item: ${row.item}; answerer: ${row.answerer}`;

/**
 * Why a memo of that reading keeps its work item's directory, one sentence
 * for each reason, each naming the memo's file and the line it stands on
 * where it stands on one: each open row, with its id, its item and its
 * answerer; each problem of a memo that does not read; a memo of the form
 * before this one, with how it is mended; and a memo with no block. None
 * where it reads `none`, or `rows` with no open row.
 */
export function memoKeeps(reading: MemoReading): string[] {
  switch (reading.is) {
    case "old form":
      return [`${CLOSING_MEMO_FILE} is in the closing memo's form before this one, whose table's head \`${OLD_FORM_HEAD}\` stands at line ${String(reading.line)}: ${REWRITE_SAYS}`];
    case "unread":
      return reading.problems.map(({ line, why }) => `${CLOSING_MEMO_FILE} cannot be read at line ${String(line)}: ${why}`);
    case "no block":
      return [`${CLOSING_MEMO_FILE} holds no row block and no \`unverified: none\` block of the closing memo's form`];
    case "rows":
      return reading.rows.filter((row) => row.state === "open").map(openRowSays);
    case "none":
      return [];
  }
}

/** The block of the memo's open row of that id. It throws where the memo does not read as rows, and where it holds no such row that is open. */
function openRow(text: string, id: number): ReturnType<typeof read>["blocks"][number] {
  const reading = readClosingMemo(text);
  const row = reading.is === "rows" ? reading.rows.find((each) => each.id === id && each.state === "open") : undefined;
  const block = read(text, [CLOSING_MEMO_BLOCK]).blocks.find(({ line }) => line === row?.line);
  if (block === undefined) throw new Error(`the memo holds no open row ${String(id)}`);
  return block;
}

/** The lines of the block of the memo's open row of that id as the text holds them, its opener and its closer among them. It throws as `withMemoRowClosed` does. */
export function memoRowLines(text: string, id: number): string {
  return linesOf(text, openRow(text, id));
}

/** The memo's text with its open row of that id written `closed` with that closure, one line, and every line outside the block as it stands. It throws where the memo does not read as rows, and where it holds no such row that is open. */
export function withMemoRowClosed(text: string, id: number, closure: string): string {
  const block = openRow(text, id);
  return rewritten(text, block, moved(block, "closed", [["closure:", closure]]), [CLOSING_MEMO_BLOCK]);
}
