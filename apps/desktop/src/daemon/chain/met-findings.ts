// What a stage met outside its work item, as its answer hands it over: one
// block of the kind `record-blocks.ts#MET_BLOCK` for each finding. This
// module takes the blocks out of the answer and gives each as a step left for
// the person, sorted by the one word the stage says of what the finding costs
// a person: a `convenience` is kept in the work item's list, and every other
// word files an issue (`shared/finding-step.ts`).
//
// Nothing here fails a stage, and no block of a finding is dropped without a
// word: one the reader refuses is a step that files an issue and holds the
// block's lines. So the blocks are looked for with more give than a record's
// are (`record-blocks.ts#read`), which decides nothing under a line it cannot
// place: a block behind an indent, in a list item or under a line of HTML is
// one, and so is one whose fence bears another word or never closes. A block
// inside a longer fence, or inside a comment, is a quotation and no finding.
//
// A block that stands inside a round's record or an inspection's section is
// taken out of it too, since neither record holds the kind and the record's
// reader would refuse the whole for it.
import { FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS } from "../../shared/finding-step";
import { LINES_WITH_ENDS } from "../decision-record-text";
import { type Fence, containerOf, fenceCloses, fenceOpener, gfmLines, stripped, walk } from "../markdown-walk";
import { MET_BLOCK, OPENER, field, read } from "../record-blocks";
import type { LeavesStep } from "./answers";

/** The findings of an answer: a step for each, in the answer's order, and the answer without their blocks, which is the answer itself where it holds none. */
export interface MetFindings {
  steps: LeavesStep[];
  rest: string;
}

/** The first words of a fence that an `aicd` block opens with (`record-blocks.ts#read`). */
const BLOCK_WORDS: readonly string[] = ["aicd", "iadd"];
/** The heading a stage's own record opens with in its answer, a round's (`answers.ts#roundRecordOf`) or an inspection's (`inspection-records.ts#sectionOf`), which no block of a finding holds. */
const RECORD_HEADING = /^(?:# Review round |## Run )/u;
/** A line of a block that bears one of the kind's keys, however the key is spelt around its colon. */
const KEYED = new RegExp(`^(${[...MET_BLOCK.keys.keys()].map((key) => key.slice(0, -1)).join("|")})\\s*:\\s*(.*)$`, "iu");

/** A line without the indentation, the quote marks and the list marker in front of it. */
const bare = (line: string): string => line.slice(containerOf(line).length);
/** The first word after a fence's run, in lower case. */
const wordOf = (line: string, { length }: Fence): string => (stripped(line.slice(length)).split(/\s/u)[0] ?? "").toLowerCase();
/** The keys the lines bear, in their order. */
const keysOf = (lines: readonly string[]): string[] => lines.flatMap((line) => KEYED.exec(line)?.[1]?.toLowerCase() ?? []);

/**
 * Where the fence opened at `first` ends: the index after its last line of
 * content, and the index the answer goes on at. A fence that meets the
 * heading of a stage's record, or another opener as long as its own with a
 * word after it, before its closer was never closed, and nor was one that
 * meets none: its content is then its lines up to the first blank one, and
 * what stands below stays in the answer.
 */
function extentOf(lines: readonly string[], first: number, opener: Fence): { end: number; next: number; closed: boolean } {
  let at = first + 1;
  for (; at < lines.length; at += 1) {
    const line = bare(lines[at] ?? "");
    if (fenceCloses(line, opener)) return { end: at, next: at + 1, closed: true };
    const other = fenceOpener(line);
    if (RECORD_HEADING.test(line) || (other !== null && other.character === opener.character && other.length >= opener.length && wordOf(line, other) !== "")) break;
  }
  let end = first + 1;
  while (end < at && stripped(lines[end] ?? "") !== "") end += 1;
  return { end, next: end, closed: false };
}

/** Whether a fence's content hands a finding over: in a fence that opens as a block does, one whose first line bears a key of the kind and that holds a `met:` or a `costs:` line; in any other, one that holds both, and no fence above them, which would make the lines a quotation of a block. */
function handsOver(content: readonly string[], word: string): boolean {
  const keys = keysOf(content);
  if (!BLOCK_WORDS.includes(word)) return keys.includes("met") && keys.includes("costs") && fenceOpener(content.find((line) => KEYED.test(line) || fenceOpener(line) !== null) ?? "") === null;
  return KEYED.test(content.find((line) => stripped(line) !== "") ?? "") && (keys.includes("met") || keys.includes("costs"));
}

/** A text as a sentence, with a full stop at its end where it holds no end of its own. */
const sentence = (text: string): string => (/[.!?]$/u.test(text) ? text : `${text}.`);

/** The step a finding is kept as, from the lines of its block, handed over by `role`. */
function stepOf(content: readonly string[], role: string): LeavesStep {
  const got = read([OPENER, ...content, "```", ""].join("\n"), [MET_BLOCK]);
  const [block] = got.blocks;
  // A block that ends before its lines do, as one between tildes that holds a fence of its own, would drop the lines past it.
  if (block?.end !== content.length + 2) {
    const met = content.map((line) => KEYED.exec(line)).find((found) => found?.[1]?.toLowerCase() === "met" && stripped(found[2] ?? "") !== "")?.[2];
    return {
      does: `${FILES_OUTSIDE_OPENS}${met ?? "one Owlery could not read."}`,
      how: `Owlery could not read the block that hands it over. Its lines: ${content.map(stripped).filter((line) => line !== "").join(" / ")}`,
      grounds: `Owlery sorted it to an issue, since it could not read what the ${role} says it costs: ${(block === undefined ? got.refusals[0]?.why : undefined) ?? "its lines do not make one block"}.`,
    };
  }
  const value = (key: string): string => stripped(field(block, key)?.value ?? "");
  const costs = value("costs:");
  const kept = costs === "convenience";
  return {
    does: `${kept ? KEPT_OUTSIDE_OPENS : FILES_OUTSIDE_OPENS}${value("met:")}`,
    how: `${sentence(value("how:"))} Where: ${value("where:")}. Shown: ${sentence(value("shown:"))}`,
    grounds: `Owlery sorted it to ${kept ? "the list" : "an issue"} on the word of the ${role} on what it costs a person: \`${costs}\`.`,
  };
}

/** What the answer of a stage run as `role` hands over from outside its work item. It throws nothing. */
export function metFindingsOf(answer: string, role: string): MetFindings {
  const lines = gfmLines(answer);
  const raw = answer.match(LINES_WITH_ENDS) ?? [];
  const { kinds } = walk(lines);
  const steps: LeavesStep[] = [];
  const rest: string[] = [];
  for (let at = 0; at < lines.length; ) {
    const line = bare(lines[at] ?? "");
    const opener = kinds[at] === "comment" ? null : fenceOpener(line);
    let next = at + 1;
    if (opener !== null) {
      const extent = extentOf(lines, at, opener);
      const content = lines.slice(at + 1, extent.end).map(bare);
      if (handsOver(content, wordOf(line, opener))) {
        steps.push(stepOf(content, role));
        at = extent.next;
        continue;
      }
      if (extent.closed) next = extent.next;
    }
    rest.push(...raw.slice(at, next));
    at = next;
  }
  return { steps, rest: steps.length === 0 ? answer : rest.join("") };
}
