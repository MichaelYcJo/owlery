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
// are (`record-blocks.ts#read`), which refuses a block that something stands
// before: a block behind an indent or in a list item is
// one, and so is one whose fence bears another word or never closes. A block
// inside a longer fence, or inside a comment, is a quotation and no finding,
// and the form of one, repeated as Owlery's texts show it, is no finding either
// (`answer-forms.ts#isForm`): its lines are taken out and make no step.
//
// A block that stands inside a round's record or an inspection's section is
// taken out of it too, since neither record holds the kind and the record's
// reader would refuse the whole for it.
import { FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS } from "../../shared/finding-step";
import { LINES_WITH_ENDS } from "../decision-record-text";
import { type Fence, containerOf, fenceCloses, fenceOpener, gfmLines, stripped, walk } from "../markdown-walk";
import { ASK_BLOCK, MET_BLOCK, OPENER, field, read } from "../record-blocks";
import { isForm } from "./answer-forms";
import type { LeavesStep } from "./answers";
import { costSaysExposes, publicWarning } from "./exposes-cost";
import { answerKinds, heldLines } from "./unread-blocks";

/** The findings of an answer: a step for each, in the answer's order, and the answer with an empty line in place of each line of their blocks and of a form's, so that every other line keeps its number. It is the answer itself where it holds none. */
export interface MetFindings {
  steps: LeavesStep[];
  rest: string;
}

/** The first words of a fence that an `aicd` block opens with (`record-blocks.ts#read`). */
const BLOCK_WORDS: readonly string[] = ["aicd", "iadd"];
/** The heading a stage's own record opens with in its answer, a round's (`answers.ts#roundRecordOf`) or an inspection's (`inspection-records.ts#sectionOf`), which no block of a finding holds. */
const RECORD_HEADING = /^(?:# Review round |## Run )/u;
/** A line of a block that bears one of the kind's keys, however the key is spelt around its colon, in bold or as code too. */
const KEYED = new RegExp(`^[*_\`]*(${[...MET_BLOCK.keys.keys()].map((key) => key.slice(0, -1)).join("|")})[*_\`]*\\s*:[*_\`]*\\s*(.*)$`, "iu");
/** A line without the indentation, the quote marks and the list marker in front of it, and with a space for each Unicode line end inside it: Markdown ends no line there, and the record's reader takes no value that holds one. */
const bare = (line: string): string => line.slice(containerOf(line).length).replace(/[\u2028\u2029]/gu, " ");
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

/**
 * Whether a fence's content hands a finding over. In a fence that opens as a
 * block does, one that holds a `met:` line does, whatever stands above it,
 * and so does one that holds a `costs:` line beside a `where:` or a `shown:`
 * line or under a first line that bears a key of the kind. In any other fence
 * one that holds both `met:` and `costs:` does. A question, and a block of another kind that
 * Owlery reads in the role's answer, which its first line tells, does not,
 * and nor does one with a fence above the first of its keys, which makes the
 * lines a quotation of a block.
 */
function handsOver(content: readonly string[], word: string, role: string): boolean {
  if (fenceOpener(content.find((line) => KEYED.test(line) || fenceOpener(line) !== null) ?? "") !== null) return false;
  const keys = keysOf(content);
  if (!BLOCK_WORDS.includes(word)) return keys.includes("met") && keys.includes("costs");
  const first = content.find((line) => stripped(line) !== "") ?? "";
  // Such a block is its own reader's, which refuses a line that is none of its kind's, or is told of as one no reader takes (`unread-blocks.ts`), as a question of a role whose questions Owlery does not take is.
  const { takes, record } = answerKinds(role);
  if ([ASK_BLOCK, ...takes, ...record].some(({ opener }) => first.startsWith(opener))) return false;
  return keys.includes("met") || (keys.includes("costs") && (KEYED.test(first) || keys.includes("where") || keys.includes("shown")));
}

/** A text as a sentence, with a full stop at its end where it holds no end of its own. */
export const sentence = (text: string): string => (/[.!?]$/u.test(text) ? text : `${text}.`);

/** The step a finding is kept as, from the lines of its block, handed over by `role`. The `how:` of one that files an issue opens with what to do in a public repository where the block's cost says `exposes`, whether or not the block reads (`exposes-cost.ts`). */
function stepOf(content: readonly string[], role: string): LeavesStep {
  const warns = publicWarning(costSaysExposes(content, (line) => keysOf([line]).map((key) => `${key}:`)[0] ?? null) ? ["this finding"] : []);
  const got = read([OPENER, ...content, "```", ""].join("\n"), [MET_BLOCK]);
  const [block] = got.blocks;
  // A block that ends before its lines do, as one between tildes that holds a fence of its own, would drop the lines past it.
  if (block?.end !== content.length + 2) {
    // A refusal for where the block stands names lines of the text built here, which nobody sees.
    const why = block === undefined && got.refusals[0]?.unplaced !== true ? got.refusals[0]?.why : undefined;
    const met = content.map((line) => KEYED.exec(line)).find((found) => found?.[1]?.toLowerCase() === "met" && stripped(found[2] ?? "") !== "")?.[2];
    return {
      does: `${FILES_OUTSIDE_OPENS}${met ?? "one Owlery could not read."}`,
      how: `${warns}Owlery could not read the block that hands it over. Its lines: ${heldLines(content)}`,
      grounds: `Owlery sorted it to an issue, since it could not read what the ${role} says it costs: ${why ?? "its lines do not make one block"}.`,
    };
  }
  const value = (key: string): string => stripped(field(block, key)?.value ?? "");
  const costs = value("costs:");
  const kept = costs === "convenience";
  return {
    does: `${kept ? KEPT_OUTSIDE_OPENS : FILES_OUTSIDE_OPENS}${value("met:")}`,
    how: `${warns}${sentence(value("how:"))} Where: ${value("where:")}. Shown: ${sentence(value("shown:"))}`,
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
  let taken = false;
  for (let at = 0; at < lines.length; ) {
    const line = bare(lines[at] ?? "");
    const opener = kinds[at] === "comment" ? null : fenceOpener(line);
    let next = at + 1;
    if (opener !== null) {
      const { end, next: after, closed } = extentOf(lines, at, opener);
      const content = lines.slice(at + 1, end).map(bare);
      if (handsOver(content, wordOf(line, opener), role)) {
        next = after;
        // A finding whose fence never closes takes for its closer the first line of a fence below it that no word follows. So one with no key below its first blank line ends there, where its closer is longer than its opener, as the opener of a quotation is, or where one of the fences with no word that follow it then stays open or closes on a longer one.
        const blank = content.findIndex((each) => stripped(each) === "");
        let from = blank === -1 || content.slice(blank).some((each) => KEYED.test(each)) ? lines.length : at;
        for (let fence: Fence | null = opener; from < lines.length && fence !== null && (from === at || wordOf(bare(lines[from] ?? ""), fence) === ""); fence = fenceOpener(bare(lines[from] ?? ""))) {
          const extent = extentOf(lines, from, fence);
          if (!extent.closed || (fenceOpener(bare(lines[extent.end] ?? ""))?.length ?? 0) > fence.length) {
            content.length = blank;
            next = at + 1 + blank;
            break;
          }
          from = extent.next;
          while (from < lines.length && fenceOpener(bare(lines[from] ?? "")) === null) from += 1;
        }
        taken = true;
        if (!isForm(content)) steps.push(stepOf(content, role));
        rest.push(...raw.slice(at, next).map((each) => /[\r\n]*$/u.exec(each)?.[0] ?? ""));
        at = next;
        continue;
      }
      if (closed) next = after;
    }
    rest.push(...raw.slice(at, next));
    at = next;
  }
  return { steps, rest: taken ? rest.join("") : answer };
}
