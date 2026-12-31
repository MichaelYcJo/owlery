// Where the blocks of a work item's record stand among the lines of its
// prose. One rule finds them: a block is read only where Markdown has no fence
// open at its line.
//
// - A block opens at a line that is an opener whole, and ends at the first
//   line below that closes a fence of three backticks.
// - Fences pair as Markdown pairs them (`fencesOf`), a list's end included. HTML
//   and a comment that holds no block hide nothing.
// - A quotation gives nothing and refuses nothing: a fence of four or more
//   backticks, or of tildes, that stands in no list and closes below, and a
//   line behind `>`. Where a line in that fence pairs with none, where the
//   fence opens at a line that may end one of a list, or where a fence of the
//   text never closes (`oddOf`), one of them may have been closed with another
//   length than its own, and each block in it is refused, since it may be the
//   record's own.
// - Every other block that stands in a fence is refused at its opener, whether
//   the fence closes or not. So is a block inside a comment, one that never
//   closes, and an opener with something before it on its line. A finding lost
//   with no word, or an example taken for a close, costs more than a record
//   that is refused.
// - Two blocks that Markdown shows are refused too, since each can stand in a
//   fence that was closed wrongly: one that the end of a list alone parts from
//   a fence whose closing line stands below it, and one between a fence of
//   three backticks that holds a line of three more and a bare one of three
//   that never closes.
// - Two longer fences that hold a block with nothing odd about them are a
//   quotation, though a writer may have left both open: the text says
//   nothing of it (`round-record.ts#skippedFindings` asks one thing more of
//   a round's record, the numbers of its findings).
//
// The pull request check holds the same rule in Python
// (`pr-check/lib/record_lines.py`), and the cases of `record-lines.test.ts`
// hand one table of texts to both. A change to the rule is a change to both,
// with a text for it there. The walk that readers of tables use
// (`markdown-walk.ts#walk`) is another rule: it says where a line is not sure,
// and its readers fall back there, where a record's reader has nothing to
// fall back to.
//
// It reads no file, so a test and the daemon read alike.
import { COMMENT_CLOSER, COMMENT_OPENER, SPACES, containerOf, gfmLines, leftStripped, rightStripped, stripped } from "./markdown-walk";

const FENCE = "```";
/** The lines that open a block, each spelt as its own literal and none taken from `record-blocks.ts#OPENER`, the one Owlery writes, so a change of the opener written changes no opener read (`pr-check/lib/record_lines.py#OPENERS`). */
export const OPENERS_READ: readonly string[] = ["```iadd", "```aicd"];
/** The line that ends a block. CommonMark takes spaces and tabs alone after a closing run. */
const BLOCK_CLOSER = /^ {0,3}`{3,}[ \t]*$/u;
/** A fence's run and its info string, once the line's marks are taken off. */
const RUN = /^(?<run>`{3,}|~{3,})(?<info>.*)$/su;
/** A line that reads as a block's field, below an opener that stands behind something. */
const FIELD_LOOKING = /^[A-Za-z][A-Za-z-]*:(?: |$)/u;

/** A block: the 0-based lines of its opener and of its closer. */
export interface PlacedBlock {
  first: number;
  last: number;
}

/** What a record's lines hold. */
export interface RecordLines {
  /** Each block that is the record's own, in the file's order. */
  blocks: PlacedBlock[];
  /** Each opener refused for where it stands, by its 0-based line, in no order. */
  refusals: { index: number; why: string }[];
  /** The 0-based line of each fence whose word is an opener's and whose line is no opener. */
  notices: number[];
  /** Each quotation that holds a block's opener, by the lines of its fence, in the file's order. */
  quotations: PlacedBlock[];
  /** The 0-based line of each opener that stands in no quotation, read or refused, in no order. */
  opened: number[];
  /** The lines with every quotation and every closed fence of prose blanked, where a reader looks for headings. A block's own lines stay: none of them that reads as a field is a heading. */
  shown: string[];
}

export const NO_CLOSER = "the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
export const MISPLACED = "something stands before the opener of a block on this line: write each line of a block at the line's start, and quote an example in a fence of four backticks that opens at the line's start";
export const inCommentSays = (comment: number): string => `the block may be commented out, since an HTML comment opens at line ${String(comment)} and ends below this line: delete the comment, or end it above the block`;
export const mayBeExampleSays = (above: number, below: number): string =>
  `the block may be an example, since the fence of three backticks at line ${String(above)} does not close above it and the one at line ${String(below)} can be its end: close the first above the block or delete the one that is not meant, and quote an example in a fence of four backticks that opens at the line's start`;
export const inFenceSays = (above: number): string =>
  `the block may be an example, since the fence at line ${String(above)} is still open here: close that fence above the block with as many marks as it opens with, or quote an example in a fence of four backticks that opens at the line's start and closes with four`;
export const inListFenceSays = (fence: number): string => `the block may be an example, since it stands in the longer fence that opens at line ${String(fence)} in a list: move the block out of that fence, or, for an example, open the fence at the line's start`;
export const inOddFenceSays = (fence: number, odd: number): string =>
  `the block may be the record's own, since it stands in the longer fence that opens at line ${String(fence)} and the fence at line ${String(odd)} has no other to pair with: close each fence with as many marks as it opens with, or, for an example, close or delete the one at line ${String(odd)}`;

/** A fence line's run: its character, its length, its info string, whether that is blank, whether a list mark stands before it, and how far it is indented. */
interface Run {
  character: string;
  length: number;
  info: string;
  bare: boolean;
  marked: boolean;
  width: number;
}

/** How many columns white space and marks take, a tab to the next multiple of four. */
function columnsOf(prefix: string): number {
  let width = 0;
  for (const character of prefix) width += character === "\t" ? 4 - (width % 4) : 1;
  return width;
}

/** The fence run a line opens with past its indentation and its list marks, or null: a line behind `>` is a quotation, and a run of backticks whose info string holds a backtick is a code span. */
function runOf(line: string): Run | null {
  const prefix = containerOf(line);
  const [, run, info] = RUN.exec(line.slice(prefix.length)) ?? [];
  if (run === undefined || info === undefined || prefix.includes(">") || (run.startsWith("`") && info.includes("`"))) return null;
  return { character: run.charAt(0), length: run.length, info, bare: /^[ \t]*$/u.test(info), marked: /[^ \t]/u.test(prefix), width: columnsOf(prefix) };
}

/** Whether a run is one of three backticks, the fence prose uses, whose lines quote no block. */
const isShort = (run: Run | null | undefined): run is Run & { length: 3 } => run?.character === "`" && run.length === FENCE.length;

/** Whether a run ends the fence `opener` opened, wherever the two stand. */
const closes = (run: Run | null, opener: Run): boolean => run !== null && run.bare && !run.marked && run.character === opener.character && run.length >= opener.length;

/** A fence as Markdown has it: its lines, the last the text's length where it never closes. */
interface Fence extends PlacedBlock {
  run: Run;
  /** Whether it stands in an item of a list. */
  listed: boolean;
  /** The fence of a list that ends above this one's line, where that line would have closed it a few columns further in, so the writer may have meant it to. */
  ended: number | undefined;
}

/**
 * The fences of a text as Markdown has them, each block among them, and the
 * comments that open at a line's start outside every fence, each by its first
 * line with its last, where `commentEnd` gives one below. A fence ends at the
 * first bare run of its character below it that is as long, and one in a list
 * also above the first line indented less than its item, so a closing line at
 * the line's start opens a fence of its own there. Where that line opens a
 * block and the next fence line below the block would close the fence, the
 * fence may quote the block, and it ends at the block's opener. An item ends
 * at each line indented less than its text, where Markdown goes on with it in
 * a paragraph that is wrapped so.
 */
function fencesOf(lines: readonly string[], runs: readonly (Run | null)[], opensBlock: (index: number) => boolean, commentEnd: (index: number) => number | undefined): { fences: Fence[]; comments: Map<number, number> } {
  const fences: Fence[] = [];
  const comments = new Map<number, number>();
  /** Whether the next fence line below the block opened at a line closes the fence a run opened. */
  const closedBelow = (opener: Run, block: number): boolean => {
    let at = block + 1;
    while (at < lines.length && !BLOCK_CLOSER.test(lines[at] ?? "")) at += 1;
    do at += 1;
    while (runs[at] === null);
    return closes(runs[at] ?? null, opener);
  };
  // How far the text of each list item that is open is indented, and the fence that is open with its own item's indent.
  const items: number[] = [];
  let open: Fence | null = null;
  let base = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (stripped(line) === "") continue;
    const run = runs[index] ?? null;
    const indent = columnsOf(/^[ \t]*/u.exec(line)?.[0] ?? "");
    let ended: number | undefined;
    if (open !== null && indent < base) {
      open.last = opensBlock(index) && closedBelow(open.run, index) ? index : index - 1;
      if (closes(run, open.run)) ended = open.first;
      open = null;
    }
    if (open !== null) {
      if (run !== null && closes(run, open.run) && run.width <= base + 3) {
        open.last = index;
        open = null;
      }
      continue;
    }
    const last = commentEnd(index);
    if (last !== undefined) {
      comments.set(index, last);
      index = last;
      continue;
    }
    while (indent < (items.at(-1) ?? 0)) items.pop();
    // Each mark opens an item, and what stands behind a quote's mark opens none of the text's own.
    const marks = containerOf(line).split(">")[0] ?? "";
    for (const { 0: mark, index: at } of marks.matchAll(/[^ \t]+[ \t]*/gu)) items.push(columnsOf(marks.slice(0, at + mark.length)));
    base = items.at(-1) ?? 0;
    if (run === null || run.width > base + 3) continue;
    open = { first: index, last: lines.length, run, listed: base > 0, ended };
    fences.push(open);
  }
  return { fences, comments };
}

/** Where the blocks of a record stand among its lines, each without its line end, with `openers` as the lines that open one. */
export function recordLines(lines: readonly string[], openers: readonly string[] = OPENERS_READ): RecordLines {
  const count = lines.length;
  const words = openers.map((opener) => opener.slice(FENCE.length));
  const opensBlock = (index: number): boolean => openers.includes(lines[index] ?? "");
  const runs = lines.map(runOf);
  // For each line, the first line from it on that opens a block, and the first that ends a comment.
  const nextOpener: number[] = new Array<number>(count + 1).fill(count);
  const nextEnd: number[] = new Array<number>(count + 1).fill(count);
  for (let index = count - 1; index >= 0; index -= 1) {
    nextOpener[index] = opensBlock(index) ? index : (nextOpener[index + 1] ?? count);
    nextEnd[index] = lines[index]?.includes(COMMENT_CLOSER) === true ? index : (nextEnd[index + 1] ?? count);
  }

  const blocks: PlacedBlock[] = [];
  const refusals: RecordLines["refusals"] = [];
  const notices: number[] = [];
  const quotations: PlacedBlock[] = [];
  const opened: number[] = [];
  const shown = [...lines];

  /** Whether an opener stands on the line behind something. Past white space or a list mark it is one whatever its word's case, and past any other text or a `>` only where the line below reads as its field, since prose names an opener too. */
  const misplaced = (index: number, inFence: boolean): boolean => {
    const line = lines[index] ?? "";
    if (opensBlock(index)) return false;
    const run = runs[index];
    if (isShort(run) && (run.marked || run.width > 0) && isWord(run)) return true;
    const ended = rightStripped(line);
    const opener = openers.find((each) => ended.endsWith(each));
    if (opener === undefined) return false;
    const before = ended.slice(0, -opener.length);
    return before !== "" && (stripped(before) === "" || (!inFence && FIELD_LOOKING.test(leftStripped(lines[index + 1] ?? ""))));
  };
  /** Whether the first word of the run's info string is an opener's, in any case of its letters. */
  const isWord = (run: Run): boolean => words.includes((stripped(run.info).split(SPACES)[0] ?? "").toLowerCase());

  const { fences, comments } = fencesOf(lines, runs, opensBlock, (index) => (leftStripped(lines[index] ?? "").startsWith(COMMENT_OPENER) && (nextEnd[index] ?? count) < count ? nextEnd[index] : undefined));
  const opensAt = new Map(fences.map((fence) => [fence.first, fence]));
  /** The fence that never closes, a block apart, which is refused by itself. */
  const never = fences.find(({ first, last }) => last === count && !opensBlock(first));

  /** A fence of three backticks that holds a line of three more. Where a bare one below it never closes, that may be the first one's end, and what stands between them its text. */
  const nested = fences.find(({ first, last, run }) => isShort(run) && !opensBlock(first) && runs.slice(first + 1, last).some(isShort));
  const mayEnd = never !== undefined && isShort(never.run) && never.run.bare && !never.run.marked;

  /** The line that says a longer fence may be no quotation, or undefined: a fence of a list that its opener may have been meant to end, a line in it that would open another, a fence of three backticks there that pairs with none, or a fence of the text that never closes. A fence closed with another length than its own leaves one of them. */
  const oddOf = ({ first, last, run, ended }: Fence): number | undefined => {
    if (ended !== undefined) return ended;
    const alone: number[] = [];
    for (let at = first + 1; at < last; at += 1) {
      const each = runs[at];
      if (each === null || each === undefined) continue;
      if (!each.marked && each.width <= 3 && each.character === run.character && each.length >= run.length) return at;
      if (!isShort(each)) continue;
      if (alone.length > 0 && each.bare && !each.marked) alone.pop();
      else alone.push(at);
    }
    return alone.find((at) => !opensBlock(at)) ?? never?.first;
  };

  // The last comment above, and the last fence above that never closes or holds a block it does not quote.
  let comment = { first: -1, last: -1 };
  let within: Fence | null = null;
  for (let index = 0; index < count; index += 1) {
    const run = runs[index] ?? null;
    const inComment = index < comment.last;
    if (opensBlock(index)) {
      const stop = nextOpener[index + 1] ?? count;
      let last = index + 1;
      while (last < stop && !BLOCK_CLOSER.test(lines[last] ?? "")) last += 1;
      opened.push(index);
      const fence = within !== null && index <= within.last ? within : null;
      const why =
        last >= stop ? NO_CLOSER
        : inComment ? inCommentSays(comment.first + 1)
        : fence !== null ? (fence.listed && !isShort(fence.run) ? inListFenceSays : inFenceSays)(fence.first + 1)
        : mayEnd && nested !== undefined && nested.last < index ? mayBeExampleSays(nested.first + 1, never.first + 1)
        : null;
      if (why !== null) refusals.push({ index, why });
      else blocks.push({ first: index, last });
      if (last < stop) index = last;
      continue;
    }
    const commentLast = comments.get(index);
    if (commentLast !== undefined) comment = { first: index, last: commentLast };
    if (misplaced(index, inComment) && (run === null || isShort(run))) {
      refusals.push({ index, why: MISPLACED });
      opened.push(index);
    } else if (run !== null && isWord(run) && !inComment) notices.push(index);
    const fence = opensAt.get(index);
    if (fence === undefined) continue;
    const quotes = !isShort(fence.run) && !fence.listed;
    const holds = (nextOpener[index] ?? count) <= fence.last;
    if (fence.last === count || (holds && !quotes)) {
      within = fence;
      continue;
    }
    for (let at = index; at <= fence.last; at += 1) {
      shown[at] = "";
      if (!quotes && at > index && misplaced(at, true)) refusals.push({ index: at, why: MISPLACED });
    }
    if (holds) {
      quotations.push({ first: index, last: fence.last });
      const odd = oddOf(fence);
      for (let at = nextOpener[index] ?? count; odd !== undefined && at < fence.last; at = nextOpener[at + 1] ?? count) {
        refusals.push({ index: at, why: inOddFenceSays(index + 1, odd + 1) });
        opened.push(at);
      }
    }
    index = fence.last;
  }
  return { blocks, refusals, notices, quotations, opened, shown };
}

/** The lines of a record's text a reader looks for headings in (`RecordLines.shown`). */
export const shownLines = (text: string): string[] => recordLines(gfmLines(text)).shown;
