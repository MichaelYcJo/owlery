// Where the blocks of a work item's record stand among the lines of its
// prose. A record is prose an agent or a person wrote with blocks in it, so
// the rule asks of each line that opens a block whether it can be a quotation,
// and of no other line what Markdown makes of it:
//
// - A block opens at a line that is an opener whole, and ends at the first
//   line below that closes a fence of three backticks.
// - A quotation gives nothing and refuses nothing: a fence of four or more
//   backticks, or of tildes, that stands behind at most three spaces and
//   closes below, and a line behind `>`.
// - A line of prose changes nothing of the blocks below it: HTML, a fence of
//   three backticks, a fence in a list or behind an indent, a comment that
//   holds no block. One that never closes holds its own line alone.
// - A block that may be a quotation or the record's own is refused at its
//   opener, and every other block is read as before. A finding lost with no
//   word costs more than a record that is refused, so each doubt is refused:
//   a block inside a comment; one between a fence of three backticks left
//   open above it and a bare fence below that can close it; one in a longer
//   fence behind a list mark or more than three spaces; one in a longer fence
//   while a longer fence of the same character is one too many; and one that
//   never closes. So is an opener with something before it on its line.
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
const OPENERS_READ: readonly string[] = ["```iadd", "```aicd"];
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
  /** Each opener refused for where it stands, by its 0-based line. */
  refusals: { index: number; why: string }[];
  /** The 0-based line of each fence whose word is an opener's and whose line is no opener. */
  notices: number[];
  /** The 0-based line of each opener that stands in no quotation, read or refused. */
  opened: number[];
  /** The lines with every quotation and every closed fence of prose blanked, where a reader looks for headings. A block's own lines stay: none of them that reads as a field is a heading. */
  shown: string[];
}

export const NO_CLOSER = "the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
export const MISPLACED = "something stands before the opener of a block on this line: write each line of a block at the line's start, and quote an example in a fence of four backticks that opens at the line's start";
export const inCommentSays = (comment: number): string => `the block may be commented out, since an HTML comment opens at line ${String(comment)} and ends below this line: delete the comment, or end it above the block`;
export const mayBeExampleSays = (above: number, below: number): string =>
  `the block may be an example, since the fence of three backticks at line ${String(above)} does not close above it and the one at line ${String(below)} can be its end: close the first above the block or delete the one that is not meant, and quote an example in a fence of four backticks that opens at the line's start`;
export const inListFenceSays = (fence: number): string => `the block may be an example, since it stands in the longer fence that opens at line ${String(fence)} in a list or behind more than three spaces: move the block out of that fence, or, for an example, open the fence at the line's start`;
export const inOddFenceSays = (fence: number, odd: number): string => `the block may be the record's own, since it stands in the longer fence that opens at line ${String(fence)} and a longer fence at line ${String(odd)} has no other to pair with: delete the longer fence that is not meant, or close it`;

/** A fence line's run: its character, its length, its info string, whether that is blank, whether a list mark stands before it, how far it is indented, and whether it stands behind more than CommonMark's three spaces. */
interface Run {
  character: string;
  length: number;
  info: string;
  bare: boolean;
  marked: boolean;
  width: number;
  shifted: boolean;
}

/** The fence run a line opens with past its indentation and its list marks, or null: a line behind `>` is a quotation, and a run of backticks whose info string holds a backtick is a code span. */
function runOf(line: string): Run | null {
  const prefix = containerOf(line);
  const [, run, info] = RUN.exec(line.slice(prefix.length)) ?? [];
  if (run === undefined || info === undefined || prefix.includes(">") || (run.startsWith("`") && info.includes("`"))) return null;
  let width = 0;
  for (const character of prefix) width += character === "\t" ? 4 - (width % 4) : 1;
  const marked = /[^ \t]/u.test(prefix);
  return { character: run.charAt(0), length: run.length, info, bare: /^[ \t]*$/u.test(info), marked, width, shifted: marked || width > 3 };
}

/** Whether a run closes the fence that `opener` opened: no list mark before it, and no more than three columns past where a fence behind a mark or an indent stands. */
const closes = (run: Run, opener: Run): boolean => run.character === opener.character && run.length >= opener.length && run.bare && !run.marked && run.width <= (opener.shifted ? opener.width : 0) + 3;

/** Whether a run is one of three backticks, the fence prose uses, whose lines quote no block. */
const isShort = (run: Run | null | undefined): run is Run & { length: 3 } => run?.character === "`" && run.length === FENCE.length;

/** Where the blocks of a record stand among its lines, each without its line end, with `openers` as the lines that open one. */
export function recordLines(lines: readonly string[], openers: readonly string[] = OPENERS_READ): RecordLines {
  const count = lines.length;
  const words = openers.map((opener) => opener.slice(FENCE.length));
  const opensBlock = (index: number): boolean => openers.includes(lines[index] ?? "");
  const runs = lines.map(runOf);
  // For each line, the first line from it on that opens a block, the first that ends a comment, and the first that can close a longer fence.
  const nextOpener: number[] = new Array<number>(count + 1).fill(count);
  const nextEnd: number[] = new Array<number>(count + 1).fill(count);
  const nextBare: number[] = new Array<number>(count + 1).fill(count);
  for (let index = count - 1; index >= 0; index -= 1) {
    const run = runs[index];
    nextBare[index] = run !== null && run !== undefined && run.bare && !run.marked && !isShort(run) ? index : (nextBare[index + 1] ?? count);
    nextOpener[index] = opensBlock(index) ? index : (nextOpener[index + 1] ?? count);
    nextEnd[index] = lines[index]?.includes(COMMENT_CLOSER) === true ? index : (nextEnd[index + 1] ?? count);
  }

  const placed: { first: number; last: number; why: string | null }[] = [];
  const refusals: RecordLines["refusals"] = [];
  const notices: number[] = [];
  const opened: number[] = [];
  const shown = [...lines];
  /** Each quotation that holds an opener, and each longer fence at a line's start that never closes and could close another. */
  const quotations: { first: number; last: number; run: Run }[] = [];
  const strays: { index: number; character: string }[] = [];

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
    if (before === "" || before.endsWith("`")) return false;
    return stripped(before) === "" || (!inFence && FIELD_LOOKING.test(leftStripped(lines[index + 1] ?? "")));
  };
  /** Whether the first word of the run's info string is an opener's, in any case of its letters. */
  const isWord = (run: Run): boolean => words.includes((stripped(run.info).split(SPACES)[0] ?? "").toLowerCase());
  /** Blanks the lines of a fence, and refuses each opener behind something inside it where `asks` is set. */
  const hide = (first: number, last: number, asks: boolean): void => {
    for (let index = first; index <= last; index += 1) {
      shown[index] = "";
      if (asks && index > first && misplaced(index, true)) refusals.push({ index, why: MISPLACED });
    }
  };
  /** The closer of each fence of three backticks from `first` up to `stop`, by its opener's line. A fence that names a language opens one inside another, so a fence left open above a closed one does not take its closing line. */
  const shortEnds = (first: number, stop: number): Map<number, number> => {
    const of = new Map<number, number>();
    const stack: { index: number; run: Run }[] = [];
    for (let index = first; index < stop; index += 1) {
      const run = runs[index];
      if (!isShort(run)) continue;
      const top = stack.at(-1);
      if (top === undefined || !run.bare || run.marked) stack.push({ index, run });
      else if (closes(run, top.run)) {
        of.set(top.index, index);
        stack.pop();
      }
    }
    return of;
  };

  // The last comment and the last longer fence behind a mark that hold an opener.
  let comment = { first: -1, last: -1 };
  let listFence = { first: -1, last: -1 };
  // The line of the short fence left open above, or -1, and the block below it that a bare fence before the next block would make an example.
  let open = -1;
  let candidate: (typeof placed)[number] | null = null;
  // The closer of each short fence that has one above the block at `stop`.
  let ends = { stop: -1, of: new Map<number, number>() };
  let index = 0;
  while (index < count) {
    const line = lines[index] ?? "";
    const run = runs[index];
    if (opensBlock(index)) {
      opened.push(index);
      const stop = nextOpener[index + 1] ?? count;
      let last = index + 1;
      while (last < stop && !BLOCK_CLOSER.test(lines[last] ?? "")) last += 1;
      if (last >= stop) {
        placed.push({ first: index, last: index, why: NO_CLOSER });
        candidate = null;
        index += 1;
        continue;
      }
      const why = index < comment.last ? inCommentSays(comment.first + 1) : index < listFence.last ? inListFenceSays(listFence.first + 1) : null;
      const block = { first: index, last, why };
      placed.push(block);
      candidate = open === -1 ? null : block;
      index = last + 1;
      continue;
    }
    if (leftStripped(line).startsWith(COMMENT_OPENER)) {
      const last = nextEnd[index] ?? count;
      if (last === count) index += 1;
      else if ((nextOpener[index] ?? count) < last) {
        comment = { first: index, last };
        index += 1;
      } else {
        for (let inside = index; inside <= last; inside += 1) if (misplaced(inside, true)) refusals.push({ index: inside, why: MISPLACED });
        index = last + 1;
      }
      continue;
    }
    if (run !== null && run !== undefined && !isShort(run)) {
      if (isWord(run)) notices.push(index);
      let last = nextBare[index + 1] ?? count;
      for (let below = runs[last]; below !== null && below !== undefined && !closes(below, run); below = runs[last]) last = nextBare[last + 1] ?? count;
      const holds = (nextOpener[index] ?? count) < last;
      if (last === count) {
        if (!run.shifted && run.bare) strays.push({ index, character: run.character });
        index += 1;
      } else if (run.shifted && holds) {
        if (last > listFence.last) listFence = { first: index, last };
        index += 1;
      } else {
        hide(index, last, run.shifted);
        if (holds) quotations.push({ first: index, last, run });
        index = last + 1;
      }
      continue;
    }
    if (misplaced(index, false)) {
      refusals.push({ index, why: MISPLACED });
      opened.push(index);
    } else if (isShort(run) && isWord(run)) notices.push(index);
    if (isShort(run)) {
      const stop = nextOpener[index] ?? count;
      if (stop !== ends.stop) ends = { stop, of: shortEnds(index, stop) };
      const last = ends.of.get(index);
      if (last !== undefined) {
        hide(index, last, true);
        index = last + 1;
        continue;
      }
      if (candidate !== null && run.bare && !run.marked) {
        candidate.why ??= mayBeExampleSays(open + 1, index + 1);
        candidate = null;
        open = -1;
      } else open = index;
    }
    index += 1;
  }

  for (const { first, last, run } of quotations) {
    // A longer fence below that nothing closes, or one inside that would have opened another, says that one of them was left open, so what stands between the two may be the record's own.
    const opensToo = (each: Run | null | undefined): boolean => each !== null && each !== undefined && !each.shifted && !each.bare && each.character === run.character && each.length >= run.length;
    let odd = strays.find((each) => each.index > last && each.character === run.character)?.index;
    for (let at = first + 1; odd === undefined && at < last; at += 1) if (opensToo(runs[at])) odd = at;
    if (odd === undefined) continue;
    for (let at = nextOpener[first] ?? count; at < last; at = nextOpener[at + 1] ?? count) {
      refusals.push({ index: at, why: inOddFenceSays(first + 1, odd + 1) });
      opened.push(at);
    }
  }
  for (const { first, why } of placed) if (why !== null) refusals.push({ index: first, why });
  return {
    blocks: placed.filter(({ why }) => why === null).map(({ first, last }) => ({ first, last })),
    refusals: refusals.sort((a, b) => a.index - b.index),
    notices,
    opened: opened.sort((a, b) => a - b),
    shown,
  };
}

/** The lines of a record's text a reader looks for headings in (`RecordLines.shown`). */
export const shownLines = (text: string): string[] => recordLines(gfmLines(text)).shown;
