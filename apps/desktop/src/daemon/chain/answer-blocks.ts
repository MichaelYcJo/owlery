// The `aicd` blocks a stage's answer hands over, found as Markdown finds a
// fenced block: in a list, behind a quote mark, below a line of HTML, in a
// fence that never closes. The records' reader (`record-blocks.ts#read`)
// takes a block at its line's start alone and refuses one it finds in a list,
// since a record is written in a form. An answer is prose an agent wrote, and a
// question in it is not dropped for the place it stands in, so its lines are placed by the
// CommonMark parser of the package `commonmark`, whose fences carry their lines
// without the marks of the list and the quote around them. What a block's
// lines have to say is the records' (`record-blocks.ts#blockOf`).
//
// Two things quote a block, and nothing is read from them: an HTML comment
// that closes, and a closed fence longer than the block's or of the other
// character. A closed fence no longer than the opener inside it holds none
// either, since Markdown shows its lines as they stand, and nor does HTML that
// holds its text as written, such as `<pre>`. A line that opens a block there is
// given as an opening that was not read, with the lines under it, and so is one
// Markdown shows as the text of a paragraph (`answerText`). So is one in a
// longer fence that was left open inside HTML, below the tag that ends that
// HTML: the fence quotes nothing past its end.
//
// No line of a block opens another, since every kind's reader refuses such a
// line. So a block that meets the opener of another below its own first line was
// never closed and ends above it, unless the two make a quotation. One whose
// opener ends the list or the quote it stands in, its lines at the left edge,
// holds none of them, and is given as an opening too.
//
// A form of `answer-forms.ts#FORMS`, repeated as it stands, is a block that
// hands nothing over (`answer-forms.ts#isForm`).
//
// The reading changes what the parser gives in six ways, the last in
// `answerText` and the others in `parserOf`:
//
// - An HTML block that would end at a blank line, as below `<details>`, holds
//   its first line alone, and so does a comment that never closes. What stands
//   below is read as any text is.
// - A fence of the text's own that never closes and opens no block holds its
//   opener's line alone. One inside a list or a quote holds the rest of that
//   list item or quote, whose lines are read again as a text of their own.
// - A fence that opens a block ends above the opener of another it does not
//   quote.
// - The line that closes a fence which Markdown ended above it opens no fence
//   of its own, so it hides no block below it: that of an opening apart from
//   its lines or in a paragraph, that of a block in a list, in a quote or
//   indented as code whose closing fence stands at the left edge, and that of a
//   fence which the closing fence of a block it shows closed. It is the first
//   line below that can close the fence, above the opener of the next block.
//   Where nothing closes that fence, this can be a bare fence of the text's
//   own: a block below it is then told or held, and an example in it is read.
// - No line's inline marks are read.
// - A line's leading marks are cut at `MARKS` characters, and a fence's run at
//   `RUN`, and of blank lines one after another the first alone is read.
//
// The last two keep the time of the reading in step with the length of a text
// nobody vouches for, where the package alone took more than 20 s on some texts
// of 500,000 characters. A list nested deeper than its marks are read is read
// as one that deep.
//
// It reads no file, so a test and the daemon read alike.
import { type Node, Parser } from "commonmark";
import { oneLine } from "../decision-record-text";
import { type Fence, containerOf, fenceCloses, fenceOpener, gfmLines, leavesOpen } from "../markdown-walk";
import { type Block, type Kind, type Refusal, blockOf } from "../record-blocks";
import { isForm } from "./answer-forms";

/** A block of an answer: its opener's 1-based line in the answer, and the lines under it, without the marks of the list and the quote around them. */
export interface AnswerBlock {
  line: number;
  lines: string[];
}

/** Where a line that opens a block stands that was not read as one: in lines indented as code, in HTML that holds its text as written, in a closed fence, in a paragraph, or apart from its lines, where the list or the quote it stands in ends at it. */
export type UnreadPlace = "code" | "html" | "fence" | "paragraph" | "apart";

/** A line of an answer that opens a block past its indentation and its list and quote marks, and stands in no block and no quotation: its 1-based line in the answer, the lines under it without those marks, up to the fence that closes it, or, where none does above the next such line, up to the first empty line below one that is not, and where it stands. */
export interface UnreadOpening extends AnswerBlock {
  place: UnreadPlace;
}

/** What a text holds: its blocks and the openings that were not read, each in the text's order. */
export interface AnswerText {
  blocks: AnswerBlock[];
  openings: UnreadOpening[];
}

/** The first words of a fence that opens a block, in lower case. */
const BLOCK_WORDS: readonly string[] = ["aicd", "iadd"];
/** How many characters of the indentation, the list marks and the quote marks in front of a line are read. */
const MARKS = 100;
/** How long a fence's run is read to be. */
const RUN = 100;
const LONG_RUN = new RegExp(`^(\`{${String(RUN)}}|~{${String(RUN)}})[\`~]+`, "u");
/** A line that closes a fence no list and no quote holds. */
const CLOSER = /^ {0,3}(`{3,}|~{3,})[ \t]*$/u;
const COMMENT_END = "-->";
/** A tag that opens at a line's start or inside it, and one that ends an element at a line's start. */
const TAG = /<([A-Za-z][\w-]*)/gu;
const END_TAG = /^[ \t]*<\/([A-Za-z][\w-]*)/u;

/** The line as it is read, its leading marks and its fence's run cut to the length the reading follows. */
function cut(line: string): string {
  // The marks are looked for in the line's first characters alone, since a line may hold nothing else.
  const marks = containerOf(line.slice(0, MARKS + 1));
  let at = marks.length;
  for (let more = at; at > MARKS && more > 0; at += more) more = containerOf(line.slice(at, at + MARKS)).length;
  return marks.slice(0, MARKS) + line.slice(at).replace(LONG_RUN, "$1");
}

/** The first word of a fence's info string, in lower case. */
const wordOf = (info: string): string => (info.trim().split(/\s/u, 1)[0] ?? "").toLowerCase();

/** The line without the indentation, the list marks and the quote marks in front of it. */
const bare = (line: string): string => line.slice(containerOf(line).length);
/** The fence a line opens past its marks where the fence is a block's, or null. */
function opens(line: string): Fence | null {
  const its = bare(line);
  const fence = fenceOpener(its);
  return fence !== null && BLOCK_WORDS.includes(wordOf(its.slice(fence.length))) ? fence : null;
}

/** The index of the first line of a fence's content that ends an element no line of the content above it opens, or the content's length: what stands below it is past the end of the HTML the fence was left open in. */
function htmlEnd(content: readonly string[]): number {
  const opened = new Set<string>();
  const at = content.findIndex((line) => {
    const ends = END_TAG.exec(line)?.[1]?.toLowerCase();
    if (ends !== undefined && !opened.has(ends)) return true;
    for (const [, tag = ""] of line.matchAll(TAG)) opened.add(tag.toLowerCase());
    return false;
  });
  return at === -1 ? content.length : at;
}

/** The fence of a parser's node. */
const fenceOf = (node: Node): Fence => ({ character: node._fenceChar ?? "", length: node._fenceLength });

/** Whether an inner fence is shown as text by a closed fence around it: the one around it is longer or of the other character. */
const quotes = (outer: Fence, inner: Fence): boolean => outer.length > inner.length || outer.character !== inner.character;

/** The parser of one text's lines, changed as this module's head says. */
function parserOf(lines: readonly string[]): Parser {
  // The longest run of each character that closes a fence at a line or below it, and the last line that ends a comment.
  const closers = { "`": new Uint8Array(lines.length + 1), "~": new Uint8Array(lines.length + 1) };
  let commentEnds = -1;
  for (let at = lines.length - 1; at >= 0; at -= 1) {
    const run = CLOSER.exec(lines[at] ?? "")?.[1] ?? "";
    for (const character of ["`", "~"] as const) closers[character][at] = Math.max(closers[character][at + 1] ?? 0, run.startsWith(character) ? run.length : 0);
    if (commentEnds === -1 && lines[at]?.includes(COMMENT_END)) commentEnds = at;
  }
  /** Whether a line at `number` or below it can close a fence that stands in no list and no quote. */
  const closes = (block: Node, number: number): boolean => (closers[block._fenceChar === "~" ? "~" : "`"][number - 1] ?? 0) >= block._fenceLength;
  /** The number of the line at index `at` or below it that closes `fence`, above the opener of the next block. Where none does, it is that of no line at `at` or below. */
  const closerOf = (at: number, fence: Fence): number => {
    while (at < lines.length && opens(lines[at] ?? "") === null && !fenceCloses(bare(lines[at] ?? ""), fence)) at += 1;
    return opens(lines[at] ?? "") === null ? at + 1 : 0;
  };
  /** The fence a block's opener opens at the first line of a parser's node, or null. */
  const openerOf = (node: Node): Fence | null => (node.type === "code_block" ? opens(lines[node.sourcepos[0][0] - 1] ?? "") : null);
  /** That fence where no line the node holds closes it, as one indented as code can. */
  const unclosedOf = (node: Node): Fence | null => {
    const opener = openerOf(node);
    return opener !== null && node._string_content?.split("\n").some((line) => fenceCloses(bare(line), opener)) ? null : opener;
  };
  /** Whether the line is the closer of the last block the node shows and does not quote, which none of its lines closes. */
  const shownOf = (node: Node, line: string): boolean => {
    const content = (node._string_content ?? "").split("\n");
    const fences = content.map((each) => {
      const its = opens(each);
      return its !== null && !quotes(fenceOf(node), its) ? its : null;
    });
    const at = fences.findLastIndex((its) => its !== null);
    const shown = fences[at] ?? null;
    return shown !== null && fenceCloses(bare(line), shown) && !content.slice(at + 1).some((each) => fenceCloses(bare(each), shown));
  };
  // The line that closes the last fence whose lines ended above it, which opens no fence of its own.
  let leftover = 0;
  const reader = new Parser();
  const { code_block: code, html_block: html, paragraph } = reader.blocks;
  if (code === undefined || html === undefined || paragraph === undefined) throw new Error("the Markdown parser has no rule for a fence, for HTML or for a paragraph");
  reader.inlineParser = { parse: () => undefined, parseReference: () => 0 };
  /** Whether the line closes a block whose lines Markdown ended right above it. */
  const ends = ({ tip, lineNumber }: Parser): boolean => {
    const opener = unclosedOf(tip);
    return opener !== null && closerOf(lineNumber - 1, opener) === lineNumber;
  };
  reader.blockStarts = reader.blockStarts.map((start) => (parser, container) => (parser.lineNumber === leftover || ends(parser) ? 0 : start(parser, container)));
  reader.blocks = {
    ...reader.blocks,
    code_block: {
      ...code,
      finalize: (parser, block) => {
        const opener = unclosedOf(block);
        if (opener !== null) leftover = closerOf(parser.lineNumber - 1, opener);
        // The closer of a block this one shows and does not quote closed it.
        else if (shownOf(block, lines[parser.lineNumber - 1] ?? "")) leftover = closerOf(parser.lineNumber, fenceOf(block));
        code.finalize(parser, block);
      },
      continue: (parser, block) => {
        const line = lines[parser.lineNumber - 1] ?? "";
        const inner = openerOf(block) !== null ? opens(line) : null;
        // One in a list or a quote that never closes is ended by `collect`, since the closers known here are those of no list and no quote.
        if (inner !== null && (!quotes(fenceOf(block), inner) || (block.parent?.type === "document" && !closes(block, parser.lineNumber)))) return 1;
        // Asked at the first line below the opener alone, where the fence holds its info string and nothing more.
        if (block._isFenced && parser.lineNumber === block.sourcepos[0][0] + 1 && block.parent?.type === "document") {
          if (!closes(block, parser.lineNumber) && !BLOCK_WORDS.includes(wordOf(block._string_content ?? ""))) return 1;
        }
        return code.continue(parser, block);
      },
    },
    paragraph: {
      ...paragraph,
      continue: (parser, block) => {
        const opener = opens(lines[parser.lineNumber - 2] ?? "");
        if (opener !== null) leftover = closerOf(parser.lineNumber - 1, opener);
        return paragraph.continue(parser, block);
      },
    },
    html_block: {
      ...html,
      continue: (parser, block) => {
        const ends = commentEnds >= parser.lineNumber - 1;
        const type = block._htmlBlockType ?? 0;
        // A tag's line that leaves a comment open, as `<summary>Example</summary> <!--`, is read as a comment from there.
        if (type >= 6 && ends && leavesOpen(block._string_content ?? "")) block._htmlBlockType = 2;
        else if (type >= 6 || (type === 2 && !ends)) return 1;
        return html.continue(parser, block);
      },
    },
  };
  return reader;
}

/** What `collect` finds of an answer: its blocks, where each line that a quotation or a block does not hold and that is no ordinary text stands, and the lines a quotation or a block holds, each by its number in the answer. */
interface Found {
  blocks: AnswerBlock[];
  places: Map<number, UnreadPlace>;
  held: Set<number>;
}

/** What a text holds whose line at index `i` is line `numbers[i]` of the answer, added to `found`, the blocks in their order. */
function collect(lines: readonly string[], numbers: readonly number[], found: Found): void {
  const walker = parserOf(lines).parse(`${lines.join("\n")}\n`).walker();
  for (let event = walker.next(); event !== null; event = walker.next()) {
    const { node } = event;
    if (node.type !== "code_block" && node.type !== "html_block") continue;
    const [[first], [last]] = node.sourcepos;
    const own = numbers.slice(first - 1, last);
    const literal = node.literal ?? "";
    if (node.type === "html_block") {
      const type = node._htmlBlockType ?? 0;
      if (type !== 2) for (const number of type < 6 ? own : []) found.places.set(number, "html");
      else if (literal.includes(COMMENT_END)) for (const number of own) found.held.add(number);
      // A comment that the end of its list item or its quote left open. What stands beside its opener is no line of its own.
      else if (last > first) collect(literal.split("\n").slice(1), numbers.slice(first, last), found);
      continue;
    }
    if (!node._isFenced) {
      for (const number of own) found.places.set(number, "code");
      continue;
    }
    const content = literal.split("\n").slice(0, -1);
    // The closer is a line of the fence and none of its content.
    const closed = last - first > content.length;
    const outer = fenceOf(node);
    if (BLOCK_WORDS.includes(wordOf(node.info ?? ""))) {
      // The opener of another in one that never closes, which ends above it: what stands from there on is read again.
      const other = closed ? -1 : content.findIndex((line) => opens(line) !== null);
      const below = other === -1 ? [] : content.splice(other);
      while (!closed && content.at(-1)?.trim() === "") content.pop();
      // The list or the quote ended at the opener, or the answer did, or another block opens below it.
      if (!closed && content.length === 0) found.places.set(numbers[first - 1] ?? 0, "apart");
      else for (const number of own.slice(0, own.length - below.length)) found.held.add(number);
      // One whose first line opens another block, which it holds as a quotation does, is a quotation of that one.
      const shown = opens(content.find((line) => line.trim() !== "") ?? "");
      if (closed ? shown === null || !quotes(outer, shown) : content.length > 0) found.blocks.push({ line: numbers[first - 1] ?? 0, lines: content });
      if (below.length > 0) collect(below, numbers.slice(first + other, last), found);
    } else if (closed) {
      const ends = htmlEnd(content);
      for (const [index, fence] of content.map(opens).entries()) {
        if (fence === null) continue;
        const number = numbers[first + index] ?? 0;
        if (quotes(outer, fence) && index < ends) found.held.add(number);
        else found.places.set(number, "fence");
      }
    } else if (content.length > 0) collect(content, numbers.slice(first, last), found);
  }
}

/** What an answer, or any text, hands over: every block of it, whatever its kind and whether or not its lines read, and every line that opens one and was not read. */
export function answerText(answer: string): AnswerText {
  const lines: string[] = [];
  const numbers: number[] = [];
  let blank = false;
  for (const [index, line] of gfmLines(answer).entries()) {
    const was = blank;
    blank = /^[ \t]*$/u.test(line);
    if (blank && was) continue;
    lines.push(blank ? "" : cut(line));
    numbers.push(index + 1);
  }
  const found: Found = { blocks: [], places: new Map(), held: new Set() };
  collect(lines, numbers, found);
  const openings = lines.flatMap((line, at): UnreadOpening[] => {
    const number = numbers[at] ?? 0;
    const opener = found.held.has(number) ? null : opens(line);
    if (opener === null) return [];
    const place = found.places.get(number) ?? "paragraph";
    const under: string[] = [];
    let empty = -1;
    for (let below = at + 1; ; below += 1) {
      const next = bare(lines[below] ?? "");
      if (below < lines.length && fenceCloses(next, opener)) break;
      // Each scan ends at the next opener, so the scans of a text together read it once.
      if (below >= lines.length || opens(next) !== null) {
        if (empty !== -1) under.length = empty;
        // One that stands right above another block's holds nothing of its own.
        if (below < lines.length && under.length === 0 && place === "apart") return [];
        break;
      }
      if (next === "" && under.length === 0) continue;
      if (next === "" && empty === -1) empty = under.length;
      under.push(next);
    }
    return [{ line: number, lines: under, place }];
  });
  return { blocks: found.blocks, openings };
}

/** Every block of an answer, in its order, whatever its kind and whether or not its lines read. */
export const answerBlocks = (answer: string): AnswerBlock[] => answerText(answer).blocks;

/** Whether a block's first line opens as the kind does. */
export const opensAs = (head: string, { opener }: Kind): boolean => head === opener || head.startsWith(`${opener} `);

/** Whether a record would hold nothing of a text (`decision-record-text.ts#oneLine`), as of control characters alone. The parser gives a NUL as U+FFFD. */
const saysNothing = (text: string): boolean => oneLine(text.replaceAll("\ufffd", "")) === "";

/** The line as a kind's reader is given it: a value, or an option's label, that says nothing is empty, so the reader refuses it with its line and no write of a record meets it. */
function judged(line: string): string {
  const value = line.indexOf(" ") + 1;
  if (value > 0 && saysNothing(line.slice(value))) return line.slice(0, value);
  return line.replace(/^((?:option|default): `)([^`]+)(?=`)/u, (whole, before: string, label: string) => (saysNothing(label) ? before : whole));
}

/** The blocks of an answer whose first line opens as `kind` does, in its order, but for a form (`isForm`): each as the kind reads it, or why it does not read with the line of the answer, beside that first line. */
export function blocksOpening(answer: string, kind: Kind): { opens: string; got: Block | Refusal }[] {
  return answerBlocks(answer).flatMap(({ line, lines }) => {
    const head = lines[0] ?? "";
    return opensAs(head, kind) && !isForm(lines) ? [{ opens: head, got: blockOf(lines.map(judged), line, [kind]) }] : [];
  });
}
