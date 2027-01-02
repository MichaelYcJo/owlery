// Where one run's section of a work item's `inspection.md` ends and the next
// begins, and what the whole file then holds. Each run of an inspector appends
// a section, and a later one is written below whatever the earlier ones left:
// a comment, HTML or a list's fence that one leaves open would pair with a
// line of the next. So the text is cut at each line that is `## Run <N>` alone,
// and each part is read by itself by the records' one rule (`record-lines.ts`),
// the part above the first such line among them. An inspection the AgenticSeal
// plugin wrote holds no such line, and is read as one part.
//
// A comment that a part leaves open may hold what stands below it, as a person
// takes a run back, or its writer may have forgotten to end it, and the text
// does not say which. So the first run's heading or block it holds, up to the
// line that ends it or the file's end, is refused, and no block it holds is
// given (`commentedOut`). One that holds a comment of its own may go on past the
// end of that one, where Markdown ends both, up to the end that pairs with it.
// A lone one, whose HTML Markdown closes above any end below it, holds all that
// follows (`record-lines.ts#PlacedComment`). Owlery writes no such text: it ends
// each comment that a section leaves with no end of its own, and each lone one,
// on the line that opens it (`commentsEnded`), as the section is handed over and
// before the next is written below.
//
// A heading of a run in a fence that closes is a quotation the cut parts, or
// stands below a fence that a section left open. What the parts are refused for
// in that fence gives way to one refusal at the heading (`quotedRuns`).
//
// The newest verdict that reads is not taken for the work item's where a newer
// section holds none that reads, as one whose block's opener is misspelt: the
// first heading of the second level below that verdict, or line that opens with
// `Verdict:`, is refused there (`belowNewest`). A line in a quotation that holds
// a block says nothing of a section.
//
// The pull request check reads an inspection by the same rule in Python
// (`pr-check/lib/inspection_runs.py`), and the cases of
// `inspection-runs.test.ts` hand one table of texts to both. Every reader of
// `inspection.md` goes through `readRuns`.
//
// It reads no file, so a test and the daemon read alike.
import { COMMENT_CLOSER, COMMENT_OPENER, SPACE, gfmLines, stripped } from "./markdown-walk";
import { type BlocksRead, type Kind, VERDICT_BLOCK, readLines } from "./record-blocks";
import { type PlacedBlock, type PlacedComment, recordLines } from "./record-lines";
import { headingLevel } from "./round-record";

/** The line a run's section opens with, whole. */
const RUN_HEADING = /^## Run [1-9][0-9]*$/u;
/** A line that opens as a verdict's does, past white space, a list's marks and emphasis. */
const VERDICT_LOOKING = new RegExp(`^(?:[${SPACE}*_+-]|[0-9]{1,9}[.)](?=[ \\t]))*[vV][eE][rR][dD][iI][cC][tT][*_]*[ \\t]*:`, "u");

/** What opens a comment, what ends one, and the two shortest comments, `<!-->` and `<!--->`, whose opener ends them. */
const COMMENT_MARKS = new RegExp(`${COMMENT_OPENER}(?:-?>)?|${COMMENT_CLOSER}`, "gu");

export const noVerdictSays = (line: string): string =>
  `\`${stripped(line)}\` stands below the newest verdict that reads, so a newer section holds no verdict that reads: open its verdict's block with a line of three backticks and \`aicd\` alone, or, where it gives no verdict, move this line above that verdict or delete it`;

export const commentedOutSays = (what: string, comment: number): string =>
  `${what} may be commented out, since the HTML comment that opens at line ${String(comment)} may not have ended here: where it was taken back, delete it with the comment, and where it counts, end the comment above it`;
export const hiddenBelowSays = (what: string, comment: number): string =>
  `${what} may be commented out, since no line below line ${String(comment)} ends the HTML comment that opens there: where it was taken back, delete it with the comment, and where it counts, end the comment on line ${String(comment)}`;
export const quotedRunSays = (heading: string, first: number, last: number): string =>
  `\`${heading}\` stands between the fence that opens at line ${String(first)} and the one that closes at line ${String(last)}, and Owlery begins another run's section at each such line, in a quotation too: where the fence quotes it, write \`>\` before it on its line, and where the section counts, close the fence above it`;

/** A part of an inspection: how many of the file's lines stand above it, and its own. */
interface Part {
  above: number;
  lines: string[];
}

/** The 0-based line of each heading of a run's section, in the file's order. */
export const runHeadings = (lines: readonly string[]): number[] => lines.flatMap((line, index) => (RUN_HEADING.test(line) ? [index] : []));

function partsOf(lines: readonly string[]): Part[] {
  const starts = [0, ...runHeadings(lines).filter((index) => index > 0)];
  return starts.map((above, at) => ({ above, lines: lines.slice(above, starts[at + 1]) }));
}

/** The line that holds the end that pairs with the opener of the comment that opens at the line `first`, each comment opened within it ended first, or undefined where none does. */
function pairOf(lines: readonly string[], first: number): number | undefined {
  let depth = 0;
  for (let index = first; index < lines.length; index += 1) {
    for (const [mark] of (lines[index] ?? "").matchAll(COMMENT_MARKS)) {
      depth += mark === COMMENT_OPENER ? 1 : mark === COMMENT_CLOSER ? -1 : 0;
      if (depth === 0) return index;
    }
  }
  return undefined;
}

/** The line at which a comment may end that opens at the line `first`: the one of `pairOf`; where there is none, the first below that ends a comment, as Markdown has it; and the text's length where none does. */
function endOf(lines: readonly string[], first: number): number {
  const ends = pairOf(lines, first) ?? lines.findIndex((line, index) => index >= first && line.includes(COMMENT_CLOSER));
  return ends === -1 ? lines.length : ends;
}

/** The comments that open in the parts, each by its 0-based line in the file with the line that ends it (`endOf`), the text's length for a `lone` one. One that opens within another is left out, but for a `lone` one within one that ends. */
function commentsOf(lines: readonly string[], parts: readonly Part[]): PlacedComment[] {
  const comments: PlacedComment[] = [];
  for (const { first, last, lone } of parts.flatMap(({ above, lines: own }) => recordLines(own).comments.map((comment) => ({ ...comment, first: above + comment.first, last: above + comment.last })))) {
    const past = comments.at(-1)?.last ?? -1;
    if (first >= past || (lone && past < lines.length)) comments.push({ first, last: lone ? lines.length : Math.max(last, endOf(lines, first)), lone });
  }
  return comments;
}

/** What a text's parts gave without what a comment holds: the first run's heading in it, or block that its part gave, is refused. */
function commentedOut(lines: readonly string[], parts: readonly Part[], got: BlocksRead): BlocksRead {
  let { blocks, refusals } = got;
  for (const { first, last, lone } of commentsOf(lines, parts)) {
    const holds = (line: number): boolean => line > first + 1 && line <= last + 1;
    const heading = (runHeadings(lines).find((index) => holds(index + 1)) ?? lines.length) + 1;
    const line = Math.min(heading, blocks.find((block) => holds(block.line))?.line ?? lines.length + 1);
    if (line > lines.length) continue;
    blocks = blocks.filter((block) => !holds(block.line));
    refusals = [...refusals, { line, why: (lone ? hiddenBelowSays : commentedOutSays)(line === heading ? `\`${lines[line - 1] ?? ""}\`` : "the block", first + 1), block: line, unplaced: true }];
  }
  return { ...got, blocks, refusals };
}

/** The lines of a part to read, those of each fence blank that opens above the part or closes below it, since the part read alone would hold that fence, or the line that closes it, left open. */
function besideQuotes({ above, lines }: Part, closed: readonly PlacedBlock[]): string[] {
  const below = above + lines.length;
  const cut = closed.filter(({ first, last }) => (first < above && last >= above) || (first < below && last >= below));
  return lines.map((line, index) => (cut.some(({ first, last }) => above + index >= first && above + index <= last) ? "" : line));
}

/** What a text's parts gave, with one refusal at the first run's heading in each fence of the whole text that closes, in place of the refusals and the blocks that stand in the fence. The cut leaves that fence open in one part, which is refused by itself too, so no text is refused for this alone. */
function quotedRuns(lines: readonly string[], closed: readonly PlacedBlock[], got: BlocksRead): BlocksRead {
  let { blocks, refusals } = got;
  for (const { first, last } of closed) {
    const holds = ({ line }: { line: number }): boolean => line > first && line <= last + 1;
    const heading = runHeadings(lines).find((index) => index > first && index < last);
    if (heading === undefined) continue;
    blocks = blocks.filter((block) => !holds(block));
    refusals = [...refusals.filter((refusal) => !holds(refusal)), { line: heading + 1, why: quotedRunSays(lines[heading] ?? "", first + 1, last + 1), block: heading + 1, unplaced: true }];
  }
  return { ...got, blocks, refusals };
}

/** The text with each comment that a part of it leaves `lone`, or with no end that pairs with it, ended on the line that opens it, so what a later part holds cannot end it. A part that holds a line the records' rule refuses stays as it is. */
export function commentsEnded(text: string): string {
  const pieces = text.split(/(\r\n|\r|\n)/u);
  for (const { above, lines } of partsOf(gfmLines(text))) {
    const open = (): number | undefined => recordLines(lines).comments.find(({ first, lone }) => lone || pairOf(lines, first) === undefined)?.first;
    for (let at = recordLines(lines).refusals.length === 0 ? open() : undefined; at !== undefined; at = open()) {
      // A line that opens two comments comes round again and takes a second end.
      const ended = `${lines[at] ?? ""} ${COMMENT_CLOSER}`;
      lines[at] = ended;
      pieces[2 * (above + at)] = ended;
    }
  }
  return pieces.join("");
}

/** The 1-based line of the first heading of the second level, or line that opens with `Verdict:`, below the line `end`, and that line, or null where none stands. */
function belowNewest(parts: readonly Part[], end: number): { line: number; said: string } | null {
  for (const { above, lines } of parts) {
    if (above + lines.length <= end) continue;
    const { shown, quotations } = recordLines(lines);
    const quoted = (index: number): boolean => quotations.some(({ first, last }) => index >= first && index <= last);
    const at = lines.findIndex((line, index) => above + index >= end && (headingLevel(shown[index] ?? "") === 2 || (VERDICT_LOOKING.test(line) && !quoted(index))));
    if (at !== -1) return { line: above + at + 1, said: lines[at] ?? "" };
  }
  return null;
}

/**
 * What an inspection's text holds of the kinds, the verdict's where none are
 * given: each part's blocks, refusals and notices, in the file's order, what
 * a comment left open or a fence around a run's heading makes of them, and
 * the refusal of a newer section that holds no verdict that reads. That one is
 * given only where nothing else below the newest verdict is refused, since the
 * other names what to change more closely.
 */
export function readRuns(text: string, kinds: readonly Kind[] = [VERDICT_BLOCK]): BlocksRead {
  const all = gfmLines(text);
  const parts = partsOf(all);
  const { closed } = recordLines(all);
  const reads = parts.map((part) => readLines(besideQuotes(part, closed), kinds, part.above));
  const { blocks, refusals, notices } = commentedOut(all, parts, quotedRuns(all, closed, { blocks: reads.flatMap((part) => part.blocks), refusals: reads.flatMap((part) => part.refusals), notices: reads.flatMap((part) => part.notices) }));
  const newest = blocks.at(-1);
  if (newest !== undefined && !refusals.some(({ line }) => line > newest.end)) {
    const below = belowNewest(parts, newest.end);
    if (below !== null) refusals.push({ line: below.line, why: noVerdictSays(below.said), block: below.line, unplaced: true });
  }
  return { blocks, refusals, notices };
}
