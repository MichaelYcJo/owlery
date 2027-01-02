// Where the blocks of a work item's record stand among the lines of its
// prose. One rule finds them: a block is read only where Markdown has no fence
// open at its line.
//
// - A block opens at a line that is an opener whole, and ends at the first
//   line below that closes a fence of three backticks.
// - Fences pair as Markdown pairs them (`fencesOf`), a list's end included. A
//   comment that holds no block hides nothing, and nor does HTML, but for the
//   kind whose text Markdown shows as it is written: `<pre>`, `<script>`,
//   `<style>` and `<textarea>`, up to the line that holds the closing tag of
//   one of the four, or to the text's end where none does. No fence opens in it.
// - A quotation gives nothing and refuses nothing: a fence of four or more
//   backticks, or of tildes, that stands in no list and closes below, and a
//   line behind `>`. Where a line in that fence pairs with none, where the
//   fence opens at a line that may end one of a list, or where a fence of the
//   text never closes (`oddOf`), one of them may have been closed with another
//   length than its own, and each block in it is refused, since it may be the
//   record's own.
// - Every other block that stands in a fence is refused at its opener, whether
//   the fence closes or not. So is a block inside a comment or in such HTML,
//   one that never closes, and an opener with something before it on its line. A finding lost
//   with no word, or an example taken for a close, costs more than a record
//   that is refused.
// - A block that Markdown shows is refused too where a fence may have been
//   opened wrongly or ended too early above it: above a bare fence that never
//   closes, which may be that fence's end, and where a list's end alone parts
//   it from a fence whose closing line stands below it.
// - A fence in no list that never closes, and such HTML that never ends, are
//   refused at their own line where nothing else is refused, since Owlery
//   writes blocks below what stands.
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
/** The line that opens HTML whose text Markdown shows as it is written, and a line that ends it, by the closing tag of any of the four. No other letter of Unicode stands for one of a tag's, so neither takes the flag `u`, which would fold some. */
const RAW_OPENER = /^ {0,3}<(?:pre|script|style|textarea)(?:[ \t>]|$)/i;
const RAW_CLOSER = /<\/(?:pre|script|style|textarea)>/i;
/** A tag behind nothing but a line's marks, or other HTML there that is no comment: Markdown hands the lines below on as they are written, up to a blank one. */
const TAG_OPENER = /^<(?!!--)/u;
/** Such HTML that goes on past a blank line, and a line that may end it. */
const LONG_OPENER = /^<(?:(?:pre|script|style|textarea)(?:[ \t>]|$)|[?!])/i;
const LONG_CLOSER = /<\/(?:pre|script|style|textarea)>|\?>|\]\]>/i;
/** A comment as a browser reads HTML: to the first end, which its opener may hold, or to the text's. */
const HTML_COMMENT = /<!(?=--).*?(?:-->|$)/gsu;
/** A line that reads as a block's field, below an opener that stands behind something. */
const FIELD_LOOKING = /^[A-Za-z][A-Za-z-]*:(?: |$)/u;

/** A block: the 0-based lines of its opener and of its closer. */
export interface PlacedBlock {
  first: number;
  last: number;
}

/** A comment, its last line the text's length where no end stands below it. */
export interface PlacedComment extends PlacedBlock {
  /** Whether no line below its own ends it. Markdown hands the HTML of such a comment on as it is written and closes that HTML above any end, as with its list or at a blank line, so the page shows an end below as text and hides all that follows. */
  lone: boolean;
}

/** What a record's lines hold. */
export interface RecordLines {
  /** Each block that is the record's own, in the file's order. */
  blocks: PlacedBlock[];
  /** Each opener refused for where it stands, or the one fence or HTML refused because it never closes, by its 0-based line, in no order. `mayBeOwn` stands on one that Markdown shows as no block and that may be the record's own: one in a quotation that may be none (`oddOf`), and one with something before its opener outside every fence and comment. */
  refusals: { index: number; why: string; mayBeOwn?: true }[];
  /** The 0-based line of each fence whose word is an opener's and whose line is no opener. */
  notices: number[];
  /** Each quotation that holds a block's opener, by the lines of its fence, in the file's order. */
  quotations: PlacedBlock[];
  /** Each fence that closes and is blanked in `shown`, a quotation or prose's own, by its lines, in the file's order. */
  closed: PlacedBlock[];
  /** Each comment that opens at a line's start outside every fence, each in a tag's HTML there and each `lone` one, in the file's order but that one in a tag's HTML may stand twice. One that never ends hides nothing here, and a reader of a part of a file asks what follows it (`inspection-runs.ts`). */
  comments: PlacedComment[];
  /** The 0-based line of each opener that stands in no quotation, read or refused, in no order. */
  opened: number[];
  /** The lines with every quotation and every closed fence of prose blanked, where a reader looks for headings. A block's own lines stay: none of them that reads as a field is a heading. */
  shown: string[];
}

export const NO_CLOSER = "the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
export const MISPLACED = "something stands before the opener of a block on this line: write each line of a block at the line's start, and quote an example in a fence of four backticks that opens at the line's start";
export const inCommentSays = (comment: number): string => `the block may be commented out, since an HTML comment opens at line ${String(comment)} and ends below this line: delete the comment, or end it above the block`;
export const inHtmlSays = (html: number): string =>
  `the block may be an example, since the HTML that opens at line ${String(html)} shows its text as it is written and has not ended here: quote an example in a fence of four backticks that opens at the line's start and closes with four, and for the record's own block, end that HTML above it with its closing tag`;
export const HTML_NEVER_ENDS = "the HTML opened here shows its text as it is written and never ends, so a block written below it could not be read: end it with its closing tag, as `</pre>` ends `<pre>`, or delete it";
export const NEVER_CLOSES = "the fence opened here never closes, so a block written below it could not be read: close it with as many marks as it opens with, or delete it";
export const mayBeExampleSays = (below: number): string =>
  `the block may be an example, since the fence at line ${String(below)} never closes and may be the end of one that was to open above the block: for an example, quote it in a fence of four backticks that opens at the line's start and closes with four, and for the record's own, delete the fence at line ${String(below)} or close it`;
export const inFenceSays = (above: number): string =>
  `the block may be an example, since the fence at line ${String(above)} is still open here: close that fence above the block with as many marks as it opens with, or quote an example in a fence of four backticks that opens at the line's start and closes with four`;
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
 * comments and the HTML that open at a line's start outside every fence, each
 * by its first line with its last, where `hiddenTo` gives one. No fence opens
 * in either. A fence ends at the
 * first bare run of its character below it that is as long, and one in a list
 * also above the first line indented less than its item, so a closing line at
 * the line's start opens a fence of its own there. Where that line opens a
 * block and the next fence line below the block would close the fence, the
 * fence may quote the block, and it ends at the block's opener. An item ends
 * at each line indented less than its text, where Markdown goes on with it in
 * a paragraph that is wrapped so.
 */
function fencesOf(lines: readonly string[], runs: readonly (Run | null)[], opensBlock: (index: number) => boolean, hiddenTo: (index: number) => number | undefined): { fences: Fence[]; hidden: Map<number, number> } {
  const fences: Fence[] = [];
  const hidden = new Map<number, number>();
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
    const last = hiddenTo(index);
    if (last !== undefined) {
      hidden.set(index, last);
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
  return { fences, hidden };
}

/** What reads the comments and the HTML of a text's lines. It takes each line outside every fence, comment and HTML in turn, notes its comments in `comments`, and gives the last line of the comment or HTML it opens, the text's length for HTML that never ends. */
function hiddenIn(lines: readonly string[], comments: PlacedComment[]): (index: number) => number | undefined {
  const count = lines.length;
  const nextOf = (is: (line: string) => boolean): number[] => {
    const next = new Array<number>(count + 1).fill(count);
    for (let index = count - 1; index >= 0; index -= 1) next[index] = is(lines[index] ?? "") ? index : (next[index + 1] ?? count);
    return next;
  };
  const nextEnd = nextOf((line) => line.includes(COMMENT_CLOSER));
  const nextRawEnd = nextOf((line) => RAW_CLOSER.test(line));
  const nextBlank = nextOf((line) => stripped(line) === "");
  const nextLongEnd = nextOf((line) => LONG_CLOSER.test(line));
  const indentOf = (index: number): number => columnsOf(/^[ \t]*/u.exec(lines[index] ?? "")?.[0] ?? "");
  // The line below the HTML of a tag above, and whether an item of a list above may be open.
  let htmlTo = -1;
  let listed = false;
  const endsIn = (text: string): number => text.split("\n").length - 1;
  /** Notes each comment of the HTML from a character of a line on to the end of the line `last` that goes on below its own line, one still open at that end as a `lone` one. */
  const note = (first: number, from: number, last: number): void => {
    const html = [(lines[first] ?? "").slice(from), ...lines.slice(first + 1, last + 1)].join("\n");
    for (const { 0: comment, index } of html.matchAll(HTML_COMMENT)) {
      const opens = first + endsIn(html.slice(0, index));
      const lone = !comment.endsWith(COMMENT_CLOSER);
      if (lone || endsIn(comment) > 0) comments.push({ first: opens, last: lone ? count : opens + endsIn(comment), lone });
    }
  };
  /** Whether a comment at a line's start outlives the item of a list that holds it, which ends at a line indented less, or with the text. */
  const outlives = (first: number, last: number): boolean =>
    listed && (last === count ? indentOf(first) > 0 : lines.slice(first + 1, last + 1).some((line, at) => stripped(line) !== "" && indentOf(first + 1 + at) < indentOf(first)));
  return (index) => {
    const line = lines[index] ?? "";
    const marks = containerOf(line);
    if (/[^ \t>]/u.test(marks)) listed = true;
    else if (nextBlank[index - 1] === index - 1 && indentOf(index) === 0) listed = false;
    if (RAW_OPENER.test(line)) {
      const last = nextRawEnd[index] ?? count;
      if (last < count) note(index, 0, last);
      return last;
    }
    const behind = line.slice(marks.length);
    const tag = TAG_OPENER.test(behind);
    // One walk takes the whole of a tag's HTML, and another from a tag within it would note nothing new.
    if (tag && index >= htmlTo) {
      htmlTo = Math.max(nextBlank[index] ?? count, LONG_OPENER.test(behind) ? Math.min((nextLongEnd[index] ?? count) + 1, count) : 0);
      note(index, 0, htmlTo - 1);
    }
    if (!leftStripped(line).startsWith(COMMENT_OPENER)) {
      if (tag || behind.startsWith(COMMENT_OPENER)) note(index, 0, index);
      return undefined;
    }
    const last = nextEnd[index] ?? count;
    comments.push({ first: index, last, lone: outlives(index, last) });
    // What stands behind the comment's end on its line, where another may open.
    if (last < count) note(last, (lines[last] ?? "").indexOf(COMMENT_CLOSER) + COMMENT_CLOSER.length, last);
    return last < count ? last : undefined;
  };
}

/** Where the blocks of a record stand among its lines, each without its line end, with `openers` as the lines that open one. Where the lines are a part of a file, `above` of its lines stand above them, and what a refusal says names a line by its place in the file. */
export function recordLines(lines: readonly string[], openers: readonly string[] = OPENERS_READ, above = 0): RecordLines {
  const count = lines.length;
  const words = openers.map((opener) => opener.slice(FENCE.length));
  const opensBlock = (index: number): boolean => openers.includes(lines[index] ?? "");
  const runs = lines.map(runOf);
  /** A line's 1-based number in the file. */
  const numberOf = (index: number): number => above + index + 1;
  // For each line, the first line from it on that opens a block.
  const nextOpener: number[] = new Array<number>(count + 1).fill(count);
  for (let index = count - 1; index >= 0; index -= 1) nextOpener[index] = opensBlock(index) ? index : (nextOpener[index + 1] ?? count);

  const blocks: PlacedBlock[] = [];
  const refusals: RecordLines["refusals"] = [];
  const notices: number[] = [];
  const quotations: PlacedBlock[] = [];
  const closed: PlacedBlock[] = [];
  const comments: PlacedComment[] = [];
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

  const opensHtml = (index: number): boolean => RAW_OPENER.test(lines[index] ?? "");
  // A comment left open hides nothing, and HTML left open hides all below it.
  const { fences, hidden } = fencesOf(lines, runs, opensBlock, hiddenIn(lines, comments));
  const opensAt = new Map(fences.map((fence) => [fence.first, fence]));
  /** The fence that never closes, a block apart, which is refused by itself. */
  const never = fences.find(({ first, last }) => last === count && !opensBlock(first));

  /** Whether that fence is bare, and may be the end of one that Markdown does not have open there. */
  const ends = never !== undefined && never.run.bare && !never.run.marked;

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

  // The last comment or HTML above, and the last fence above that never closes or holds a block it does not quote.
  let hides = { first: -1, last: -1 };
  let within: Fence | null = null;
  for (let index = 0; index < count; index += 1) {
    const run = runs[index] ?? null;
    const inside = index < hides.last;
    if (opensBlock(index)) {
      const stop = nextOpener[index + 1] ?? count;
      let last = index + 1;
      while (last < stop && !BLOCK_CLOSER.test(lines[last] ?? "")) last += 1;
      opened.push(index);
      const fence = within !== null && index <= within.last ? within : null;
      const why =
        last >= stop ? NO_CLOSER
        : inside ? (opensHtml(hides.first) ? inHtmlSays : inCommentSays)(numberOf(hides.first))
        : fence !== null ? inFenceSays(numberOf(fence.first))
        : ends ? mayBeExampleSays(numberOf(never.first))
        : null;
      if (why !== null) refusals.push({ index, why });
      else blocks.push({ first: index, last });
      if (last < stop) index = last;
      continue;
    }
    const hiddenLast = hidden.get(index);
    if (hiddenLast !== undefined) hides = { first: index, last: hiddenLast };
    if (misplaced(index, inside) && (run === null || isShort(run))) {
      refusals.push({ index, why: MISPLACED, ...(inside ? {} : { mayBeOwn: true }) });
      opened.push(index);
    } else if (run !== null && isWord(run) && !inside) notices.push(index);
    const fence = opensAt.get(index);
    if (fence === undefined) continue;
    const quotes = !isShort(fence.run) && !fence.listed;
    const holds = (nextOpener[index] ?? count) <= fence.last;
    if (fence.last === count || (holds && !quotes)) {
      within = fence;
      continue;
    }
    closed.push({ first: index, last: fence.last });
    for (let line = index; line <= fence.last; line += 1) {
      shown[line] = "";
      if (!quotes && line > index && misplaced(line, true)) refusals.push({ index: line, why: MISPLACED });
    }
    if (holds) {
      quotations.push({ first: index, last: fence.last });
      const odd = oddOf(fence);
      for (let line = nextOpener[index] ?? count; odd !== undefined && line < fence.last; line = nextOpener[line + 1] ?? count) {
        refusals.push({ index: line, why: inOddFenceSays(numberOf(index), numberOf(odd)), mayBeOwn: true });
        opened.push(line);
      }
    }
    index = fence.last;
  }
  // Owlery writes blocks below what stands, a close or the next run's verdict among them, and each would be refused for this fence or this HTML. A fence in a list ends at such a block.
  if (refusals.length === 0) {
    const html = [...hidden].find(([, last]) => last === count)?.[0];
    if (never !== undefined && !never.listed) refusals.push({ index: never.first, why: NEVER_CLOSES });
    else if (html !== undefined) refusals.push({ index: html, why: HTML_NEVER_ENDS });
  }
  return { blocks, refusals, notices, quotations, closed, comments: comments.sort((a, b) => a.first - b.first), opened, shown };
}

/** The lines of a record's text a reader looks for headings in (`RecordLines.shown`). */
export const shownLines = (text: string): string[] => recordLines(gfmLines(text)).shown;
