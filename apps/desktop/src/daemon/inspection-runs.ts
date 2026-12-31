// Where one run's section of a work item's `inspection.md` ends and the next
// begins, and what the whole file then holds. Each run of an inspector appends
// a section, and a later one is written below whatever the earlier ones left:
// a comment, HTML or a list's fence that one leaves open would pair with a
// line of the next. So the text is cut at each line that is `## Run <N>` alone,
// wherever that line stands, in a quotation too, and each part is read by
// itself by the records' one rule (`record-lines.ts`), the part above the
// first such line among them. A section then reads for good as it read when it
// was handed over, and a comment that opens in one section holds nothing of
// the next. An inspection the AgenticSeal plugin wrote holds no such line, and
// is read as one part.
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
import { SPACE, gfmLines, stripped } from "./markdown-walk";
import { type BlocksRead, type Kind, VERDICT_BLOCK, readLines } from "./record-blocks";
import { recordLines } from "./record-lines";
import { headingLevel } from "./round-record";

/** The line a run's section opens with, whole. */
const RUN_HEADING = /^## Run [1-9][0-9]*$/u;
/** A line that opens as a verdict's does, past white space, a list's marks and emphasis. */
const VERDICT_LOOKING = new RegExp(`^(?:[${SPACE}*_+-]|[0-9]{1,9}[.)](?=[ \\t]))*[vV][eE][rR][dD][iI][cC][tT][*_]*[ \\t]*:`, "u");

export const noVerdictSays = (line: string): string =>
  `\`${stripped(line)}\` stands below the newest verdict that reads, so a newer section holds no verdict that reads: open its verdict's block with a line of three backticks and \`aicd\` alone, or, where it gives no verdict, move this line above that verdict or delete it`;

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
 * given: each part's blocks, refusals and notices, in the file's order, and
 * the refusal of a newer section that holds no verdict that reads. That one is
 * given only where nothing else below the newest verdict is refused, since the
 * other names what to change more closely.
 */
export function readRuns(text: string, kinds: readonly Kind[] = [VERDICT_BLOCK]): BlocksRead {
  const parts = partsOf(gfmLines(text));
  const reads = parts.map(({ above, lines }) => readLines(lines, kinds, above));
  const blocks = reads.flatMap((part) => part.blocks);
  const refusals = reads.flatMap((part) => part.refusals);
  const newest = blocks.at(-1);
  if (newest !== undefined && !refusals.some(({ line }) => line > newest.end)) {
    const below = belowNewest(parts, newest.end);
    if (below !== null) refusals.push({ line: below.line, why: noVerdictSays(below.said), block: below.line, unplaced: true });
  }
  return { blocks, refusals, notices: reads.flatMap((part) => part.notices) };
}
