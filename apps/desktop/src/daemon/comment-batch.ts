// The record of a batch of the person's line comments: the file
// `trail/comments/batch-<N>.md` of a work item's directory
// (`chain/record-names.ts#COMMENTS_FOLDER`), written from the work item's
// pending comments when the person sends them, and read back into its
// comments and their closes. Its findings and close blocks keep a round
// record's grammar, read through `round-record.ts#readFindings`, with a block
// of its own (`record-blocks.ts#COMMENT_BATCH_BLOCK`) in the round block's
// place. The order owes a crafter's pass on the lowest batch that holds a
// comment with no close block (`chain/standing.ts#standingOf`,
// `chain/step.ts#stepOwed`), and after the pass a verifying round where a
// round record stands whose target does not hold the batch, which reads each
// close against its comment (`Standing.batchesAfter`). The pull request
// check does not read the folder.
//
// It reads no file, so a test and the daemon read alike.
import type { DiffLine, DiffSide, DiffSource } from "../shared/protocol-diff";
import { findingSections, readFindings, type Close, type Finding } from "./round-record";
import { gfmLines } from "./markdown-walk";
import { CLOSE_BLOCK, COMMENT_BATCH_BLOCK, FINDING_BLOCK, type Kind, field, read } from "./record-blocks";

/** The kinds a batch's record holds. */
const BATCH_RECORD: readonly Kind[] = [COMMENT_BATCH_BLOCK, FINDING_BLOCK, CLOSE_BLOCK];

/**
 * One comment as the writer takes it: the source of the Changes tab it was
 * left on and the source's sides when it was left, the path from the
 * worktree's top, the side its span is numbered on and the span's first and
 * last line there, the span's lines from its first to its last as the daemon
 * read them, of which the writer reads each line's kind and text, and the
 * person's words, which hold a character that is no white space. A pending
 * comment the daemon keeps (`shared/protocol-line-comments.ts#LineComment`)
 * carries each of these under the same names.
 */
export interface BatchComment {
  source: DiffSource;
  sides: { from: DiffSide; to: DiffSide };
  path: string;
  side: "old" | "new";
  first: number;
  last: number;
  lines: readonly Pick<DiffLine, "kind" | "text">[];
  text: string;
}

/** How many characters of a comment's first line its heading holds before it is cut. */
export const HEADING_CHARS = 80;

/** The line that stands above the person's words in each comment's section. */
export const WORDS_LINE = "The person's words:";

/** What a line's kind is written with in front of its text: `+`, `-` or a space. */
const MARK: Record<DiffLine["kind"], string> = { added: "+", removed: "-", context: " " };

/**
 * A line of a span as its record holds it: its text with the carriage return
 * at its end left out, which a file whose lines end in `\r\n` holds in each
 * line #62's reader gives (`diff-text.ts#readDiff`), or null where the line
 * holds a line end, or a carriage return before its end, which the record
 * cannot keep as written. The add of a comment refuses such a line by this
 * rule too (`daemon-line-comments.ts`).
 */
export function lineWritten(text: string): string | null {
  const kept = text.endsWith("\r") ? text.slice(0, -1) : text;
  return /[\r\n]/u.test(kept) ? null : kept;
}

/** A place a `location:` line takes: a path with no white space, colon, `#` or backtick in it, and no `/` at its start. */
const LOCATED = /^[^`\s:/#][^`\s:#]*$/u;

/** Whether a `location:` line can name a path (`LOCATED`). The add of a comment refuses a path it cannot name by this rule too (`daemon-line-comments.ts`). */
export function locatable(path: string): boolean {
  return LOCATED.test(path);
}

/** The heading of a batch's record. */
export function batchHeading(batch: number, workItem: string): string {
  return `# Line comments, batch ${String(batch)}: ${workItem}`;
}

/** A side of a source as a sentence names it. */
function sideSaid(side: DiffSide): string {
  if (side === "index") return "the index";
  if (side === "worktree") return "the worktree";
  return "commit" in side ? `commit \`${side.commit}\`` : `tree \`${side.tree}\``;
}

/** A source as a sentence names it. */
function sourceSaid(source: DiffSource): string {
  if (source.kind === "branch") return "the branch against its base";
  if (source.kind === "staged") return "the staged changes";
  if (source.kind === "unstaged") return "the changes not staged";
  if (source.kind === "turn") return "the last turn";
  return `commit \`${source.commit}\``;
}

/** The sentence a comment's section opens with: the side, the span, the source and its sides. */
export function spanSaid(comment: Pick<BatchComment, "source" | "sides" | "side" | "first" | "last">): string {
  const span = comment.first === comment.last ? `line ${String(comment.first)}` : `lines ${String(comment.first)} to ${String(comment.last)}`;
  return `The ${comment.side} side's ${span}, in ${sourceSaid(comment.source)}, read from ${sideSaid(comment.sides.from)} to ${sideSaid(comment.sides.to)}.`;
}

/** A fenced block of the lines given, with the info string given, whose fence is longer than every run of backticks the lines hold, so no line closes it. */
function fenced(info: string, lines: readonly string[]): string[] {
  const longest = Math.max(0, ...lines.flatMap((line) => [...line.matchAll(/`+/gu)].map(([run]) => run.length)));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return [`${fence}${info}`, ...lines, fence];
}

/** The heading of a comment's section: its number and the first line of its words, cut at `HEADING_CHARS` characters with an ellipsis. */
function commentHeading(number: number, text: string): string {
  const first = [...(text.split("\n")[0] ?? "").trim()];
  const cut = first.length > HEADING_CHARS ? `${first.slice(0, HEADING_CHARS).join("").trimEnd()}…` : first.join("");
  return `### ${String(number)}. ${cut}`;
}

/** Why a comment cannot be written into a batch's record, or null where it can. */
function unwritable(comment: BatchComment, number: number): string | null {
  const which = `comment ${String(number)}`;
  if (!locatable(comment.path)) return `${which} is on \`${comment.path}\`, and a \`location:\` line takes no path that holds white space, a colon, a \`#\` or a backtick, or that opens with \`/\``;
  if (!Number.isSafeInteger(comment.first) || !Number.isSafeInteger(comment.last) || comment.first < 1 || comment.last < comment.first) return `${which} names the lines ${String(comment.first)} to ${String(comment.last)}, and a span runs from a line of 1 or more to one no lower`;
  if (comment.lines.length === 0) return `${which} holds no line of its span`;
  if (comment.text.trim() === "") return `${which} holds no words`;
  if (/\r/u.test(comment.text)) return `${which} holds a carriage return in its words, which the record cannot keep as written`;
  if (comment.lines.some(({ text }) => lineWritten(text) === null)) return `${which} holds a line of its span with a line end, or with a carriage return before its end, which the record cannot keep as written`;
  return null;
}

/**
 * The record of a batch: its heading with the work item's directory's
 * name, the batch's block with its number, the day it was sent, the
 * branch's head whole and `by: the person`, then one `## Findings` section
 * that holds a section for each comment, numbered from 1 in the order
 * given. A comment's section opens with its heading (`commentHeading`) and
 * holds one finding block, `severity: must` and the `location:` of its span
 * on its side, then the sentence of its side, its span and its source
 * (`spanSaid`), a fenced block of the span's lines, each opened by `+`, `-`
 * or a space as its kind is and with the carriage return at its end left
 * out (`lineWritten`), and the person's words in a fenced block of their own
 * under `WORDS_LINE`. Each fence is longer than every run of backticks the
 * block holds, so every other character of the lines and the words stands
 * as given. It throws an error that names the first comment it
 * cannot write (`unwritable`), where it is given none, and where the reader
 * would refuse the record, as it refuses a day or a head that does not read.
 */
export function batchRecordText(given: { workItem: string; batch: number; sent: string; head: string; comments: readonly BatchComment[] }): string {
  if (given.comments.length === 0) throw new Error("a batch holds one comment or more, and it was given none");
  const sections = given.comments.flatMap((comment, index) => {
    const number = index + 1;
    const why = unwritable(comment, number);
    if (why !== null) throw new Error(why);
    const location = comment.first === comment.last ? `${comment.path}:${String(comment.first)}` : `${comment.path}:${String(comment.first)}-${String(comment.last)}`;
    return [
      commentHeading(number, comment.text.trim()),
      "",
      "```iadd",
      "severity: must",
      `location: \`${location}\``,
      "```",
      "",
      spanSaid(comment),
      "",
      ...fenced("diff", comment.lines.map(({ kind, text }) => `${MARK[kind]}${lineWritten(text) ?? ""}`)),
      "",
      WORDS_LINE,
      "",
      ...fenced("text", comment.text.trim().split("\n")),
      "",
    ];
  });
  const text = [batchHeading(given.batch, given.workItem), "", "```iadd", `batch: ${String(given.batch)}`, `sent: ${given.sent}`, `head: ${given.head}`, "by: the person", "```", "", "## Findings", "", ...sections].join("\n");
  const back = readBatchRecord(text);
  const [refused] = back.refusals;
  if (refused !== undefined) throw new Error(`the reader refuses line ${String(refused.line)} of the batch's record: ${refused.why}`);
  return text;
}

/** One comment of a batch as its record holds it: its number and heading, the place its `location:` names with the span's first and last line, the side its section's sentence names, or null where the sentence names none, the section's text outside its blocks, and its close, null while it is open. */
export interface BatchCommentRead {
  number: number;
  heading: string;
  path: string;
  first: number;
  last: number;
  side: "old" | "new" | null;
  body: string;
  close: Close | null;
}

/** What a batch's record holds: its block, null where none reads, its comments, and the refusals and notices of the reader. */
export interface BatchRecord {
  batch: { number: number; sent: string; head: string } | null;
  comments: BatchCommentRead[];
  refusals: { line: number; why: string }[];
  notices: { line: number; why: string }[];
}

const NO_BATCH_BLOCK = "no batch block: a batch's record opens with one `iadd` block that holds `batch:`, `sent:`, `head:` and `by:`, outside every comment";
const SECOND_BATCH = "a second batch block: a batch's record holds one, outside every comment";

/** A comment as its finding gives it, with its section's text outside its blocks, or the refusal of a finding whose `location:` names more than one place or no span. */
function commentOf(finding: Finding, body: string): BatchCommentRead | { line: number; why: string } {
  const [place, ...more] = finding.places;
  const [, first, last] = /^([0-9]+)(?:-([0-9]+))?$/u.exec(place?.lines ?? "") ?? [];
  if (place === undefined || more.length > 0 || first === undefined) return { line: finding.line, why: `${finding.heading} — a comment's \`location:\` names one path with the line or the span of lines it is on` };
  const [, side] = /^The (old|new) side's /u.exec(body) ?? [];
  return { number: finding.number, heading: finding.heading, path: place.path, first: Number(first), last: Number(last ?? first), side: side === "old" || side === "new" ? side : null, body, close: finding.close };
}

/**
 * What a batch's record holds, as `batchRecordText` writes it and a crafter's
 * pass closes it: the findings of `round-record.ts#readFindings` as
 * comments, each with the text of its section outside its blocks, the blank
 * lines at both ends left out, and the one batch block outside every
 * comment. A record with no batch block and no other refusal is refused with
 * that sentence alone, and a second batch block is refused at its line. A
 * comment whose `location:` names more than one place, or no line, is
 * refused and not returned.
 */
export function readBatchRecord(text: string): BatchRecord {
  const got = readFindings(text, BATCH_RECORD);
  const [block, ...more] = got.outside;
  if (block === undefined && got.placed.length === 0) return { batch: null, comments: [], refusals: [{ line: 0, why: NO_BATCH_BLOCK }], notices: got.notices };
  const refusals = [...got.placed, ...more.map((extra) => ({ line: extra.line, why: SECOND_BATCH })), ...got.read];
  const lines = gfmLines(text);
  const blocks = read(text, BATCH_RECORD).blocks;
  const sections = findingSections(text);
  const comments: BatchCommentRead[] = [];
  for (const finding of got.findings) {
    const section = sections.get(finding.number);
    const kept: string[] = [];
    for (let index = (section?.first ?? 0) + 1; index < (section?.stop ?? 0); index += 1) if (!blocks.some(({ line, end }) => line - 1 <= index && index <= end - 1)) kept.push(lines[index] ?? "");
    while (kept[0]?.trim() === "") kept.shift();
    while (kept.at(-1)?.trim() === "") kept.pop();
    const comment = commentOf(finding, kept.join("\n"));
    if ("why" in comment) refusals.push(comment);
    else comments.push(comment);
  }
  refusals.sort((a, b) => a.line - b.line);
  const number = block === undefined ? undefined : field(block, "batch:")?.value;
  return { batch: block === undefined || number === undefined ? null : { number: Number(number), sent: field(block, "sent:")?.value ?? "", head: field(block, "head:")?.value ?? "" }, comments, refusals, notices: got.notices };
}

/** The numbers of a batch's comments that hold no close block, in the record's order. */
export function openComments(record: Pick<BatchRecord, "comments">): number[] {
  return record.comments.filter(({ close }) => close === null).map(({ number }) => number);
}
