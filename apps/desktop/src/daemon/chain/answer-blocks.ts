// The `aicd` blocks a stage's answer hands over, found as Markdown finds a
// fenced block: in a list, behind a quote mark, below a line of HTML, in a
// fence that never closes. The records' reader (`record-blocks.ts#read`)
// decides nothing under a line it cannot place and refuses it, since a record
// is a text Owlery writes. An answer is prose an agent wrote, and a question in it
// is not dropped for the place it stands in, so its lines are placed by the
// CommonMark parser of the package `commonmark`, whose fences carry their lines
// without the marks of the list and the quote around them. What a block's
// lines have to say is the records' (`record-blocks.ts#blockOf`).
//
// Two things quote a block, and nothing is read from them: an HTML comment
// that closes, and a closed fence longer than the block's or of the other
// character. A closed fence no longer than the opener inside it holds none
// either, since Markdown shows its lines as they stand, and nor does HTML that
// holds its text as written, such as `<pre>`.
//
// The parser is changed in four ways for this reading, all in `parserOf`:
//
// - An HTML block that would end at a blank line, as below `<details>`, holds
//   its first line alone, and so does a comment that never closes. What stands
//   below is read as any text is.
// - A fence of the text's own that never closes and opens no block holds its
//   opener's line alone. One inside a list or a quote holds the rest of that
//   list item or quote, whose lines are read again as a text of their own.
// - A heading holds nothing, and no line's inline marks are read.
// - A line's leading marks are cut at `MARKS` characters, and a fence's run at
//   `RUN`, and of blank lines one after another the first alone is read.
//
// The last two keep the time of the reading in step with the length of a text
// nobody vouches for, where the package alone took more than 20 s on some texts
// of 500,000 characters. A list nested deeper than its marks are read is read
// as one that deep.
//
// It reads no file, so a test and the daemon read alike.
import { type BlockStart, Parser } from "commonmark";
import { containerOf, gfmLines, leavesOpen } from "../markdown-walk";
import { type Block, type Kind, type Refusal, blockOf } from "../record-blocks";

/** A block of an answer: its opener's 1-based line in the answer, and the lines under it, without the marks of the list and the quote around them. */
export interface AnswerBlock {
  line: number;
  lines: string[];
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
const HEADING = /^#{1,6}(?:[ \t]|$)/u;
const COMMENT_END = "-->";

/** The line as it is read, its leading marks and its fence's run cut to the length the reading follows. */
function cut(line: string): string {
  // The marks are looked for in the line's first characters alone, since a line may hold nothing else.
  const marks = containerOf(line.slice(0, MARKS + 1));
  let at = marks.length;
  for (let more = at; at > MARKS && more > 0; at += more) more = containerOf(line.slice(at, at + MARKS)).length;
  return marks.slice(0, MARKS) + line.slice(at).replace(LONG_RUN, "$1");
}

/** Opens a heading, whose words no block of the answer stands in, and leaves them out: the time the package's own takes grows with the square of a run of spaces in them. */
const heading: BlockStart = (parser) => {
  if (parser.indented || !HEADING.test(parser.currentLine.slice(parser.nextNonspace, parser.nextNonspace + 7))) return 0;
  parser.closeUnmatchedBlocks();
  parser.addChild("heading", parser.nextNonspace);
  parser.advanceOffset(parser.currentLine.length - parser.offset);
  return 2;
};

/** The first word of a fence's info string, in lower case. */
const wordOf = (info: string): string => (info.trim().split(/\s/u, 1)[0] ?? "").toLowerCase();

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
  const reader = new Parser();
  const { code_block: code, html_block: html } = reader.blocks;
  if (code === undefined || html === undefined) throw new Error("the Markdown parser has no rule for a fence or for HTML");
  reader.inlineParser = { parse: () => undefined, parseReference: () => 0 };
  reader.blockStarts = [heading, ...reader.blockStarts];
  reader.blocks = {
    ...reader.blocks,
    code_block: {
      ...code,
      continue: (parser, block) => {
        // Asked at the first line below the opener alone, where the fence holds its info string and nothing more.
        if (block._isFenced && parser.lineNumber === block.sourcepos[0][0] + 1 && block.parent?.type === "document") {
          const closer = closers[block._fenceChar === "~" ? "~" : "`"][parser.lineNumber - 1] ?? 0;
          if (closer < block._fenceLength && !BLOCK_WORDS.includes(wordOf(block._string_content ?? ""))) return 1;
        }
        return code.continue(parser, block);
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

/** The blocks of a text whose line at index `i` is line `numbers[i]` of the answer, added to `found` in their order. */
function collect(lines: readonly string[], numbers: readonly number[], found: AnswerBlock[]): void {
  const walker = parserOf(lines).parse(`${lines.join("\n")}\n`).walker();
  for (let event = walker.next(); event !== null; event = walker.next()) {
    const { node } = event;
    if (node.type !== "code_block" && node.type !== "html_block") continue;
    const [[first], [last]] = node.sourcepos;
    const literal = node.literal ?? "";
    if (node.type === "html_block") {
      // A comment that the end of its list item or its quote left open. What stands beside its opener is no line of its own.
      if (node._htmlBlockType === 2 && !literal.includes(COMMENT_END) && last > first) collect(literal.split("\n").slice(1), numbers.slice(first, last), found);
      continue;
    }
    if (!node._isFenced) continue;
    const content = literal.split("\n").slice(0, -1);
    // The closer is a line of the fence and none of its content.
    const closed = last - first > content.length;
    if (BLOCK_WORDS.includes(wordOf(node.info ?? ""))) {
      while (!closed && content.at(-1)?.trim() === "") content.pop();
      found.push({ line: numbers[first - 1] ?? 0, lines: content });
    } else if (!closed && content.length > 0) collect(content, numbers.slice(first, last), found);
  }
}

/** Every block of an answer, in its order, whatever its kind and whether or not its lines read. */
export function answerBlocks(answer: string): AnswerBlock[] {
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
  const found: AnswerBlock[] = [];
  collect(lines, numbers, found);
  return found;
}

/** The blocks of an answer whose first line opens as `kind` does, in its order: each as the kind reads it, or why it does not read with the line of the answer, beside that first line. */
export function blocksOpening(answer: string, kind: Kind): { opens: string; got: Block | Refusal }[] {
  return answerBlocks(answer).flatMap(({ line, lines }) => {
    const opens = lines[0] ?? "";
    return opens === kind.opener || opens.startsWith(`${kind.opener} `) ? [{ opens, got: blockOf(lines, line, [kind]) }] : [];
  });
}
