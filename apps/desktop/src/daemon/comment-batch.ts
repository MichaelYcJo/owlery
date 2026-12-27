// The record of a batch of the person's line comments, or of comments others
// wrote on the work item's pull request and checks that failed on it that the
// person handed over: the file `trail/comments/batch-<N>.md` of a work item's
// directory (`chain/record-names.ts#COMMENTS_FOLDER`), written from the work
// item's pending comments when the person sends them, or from the comment
// events and the failed-check events the person hands (`frame/design.md` H4
// of #71, H2 of #72), and read back into its comments and their closes. A
// failed check stands in it as one comment's section. Its findings and close blocks keep a round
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
import type { CommentEvent, FailedCheck } from "../shared/protocol-github";
import { SIGN_SAYS, cutClean, gainsSign, seenAddress, seenText } from "../shared/unseen-text";
import { findingSections, readFindings, type Close, type Finding } from "./round-record";
import { type Fence, fenceCloses, fenceOpener, gfmLines } from "./markdown-walk";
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

/**
 * One comment event of the work item's pull request as the writer takes it
 * when the person hands it to the crafter: what the event holds of its
 * author, what it is, its place on the diff and its address
 * (`protocol-github.ts#CommentEvent`), its text, and GitHub's diff hunk of a
 * comment on the diff, or null, as the daemon keeps them
 * (`pull-request-comments.ts#CommentText`). The writer gives the text and the
 * hunk as `shared/unseen-text.ts#seenText` gives them.
 */
export interface HandedComment {
  event: Pick<CommentEvent, "kind" | "author" | "bot" | "review" | "place" | "url">;
  text: string;
  hunk: string | null;
}

/**
 * One failed-check event of the work item's pull request as the writer takes
 * it when the person hands it to the crafter: the check's name, the head it
 * failed at, whole, and its address, or null where GitHub gave none
 * (`protocol-github.ts#FailedCheck`). The writer gives the name as
 * `shared/unseen-text.ts#seenText` gives it, so a reader finds the check's
 * failure by comparing the names so (`check-output.ts#handedFailure`), and
 * the address as `seenAddress` does. It takes none of the failure's
 * text, which can hold a secret of the person's environment and which no
 * commit carries (`frame/design.md` H2 of #72).
 */
export interface HandedCheck {
  check: Pick<FailedCheck, "name" | "head" | "link">;
}

/** How many characters of a comment's first line its heading holds before it is cut. */
export const HEADING_CHARS = 80;

/** The line that stands above the person's words in each comment's section. */
export const WORDS_LINE = "The person's words:";

/** The line that stands above the words of a comment handed from the pull request, which also tells its section from one of the person's own (`readBatchRecord`). */
export const HANDED_WORDS_LINE = "The words on the pull request:";

/** The place a `location:` line names for a review or a conversation comment, which is on the pull request as a whole. */
export const WHOLE_PULL_REQUEST = ".";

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

/** The heading of a batch's record: of line comments; of comments handed from the pull request where every comment of the batch is one; and of what came back from the pull request where every comment of the batch was handed from it and one is a failed check. */
export function batchHeading(batch: number, workItem: string, handed: false | "comments" | "checks" = false): string {
  return `# ${handed === "checks" ? "What came back from the pull request" : handed === "comments" ? "Comments from the pull request" : "Line comments"}, batch ${String(batch)}: ${workItem}`;
}

/** Whether a comment the writer takes is a comment handed from the pull request. */
function isHanded(comment: BatchComment | HandedComment | HandedCheck): comment is HandedComment {
  return "event" in comment;
}

/** Whether a comment the writer takes is a failed check handed from the pull request. */
function isCheck(comment: BatchComment | HandedComment | HandedCheck): comment is HandedCheck {
  return "check" in comment;
}

/** A text as an inline code span holds it: between single backticks where it holds none, and otherwise between runs of backticks longer than every run it holds, with a space inside each, which the reader takes off again (`checkOf`). */
function codeSpan(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/gu)].map(([run]) => run.length));
  if (longest === 0) return `\`${text}\``;
  const fence = "`".repeat(longest + 1);
  return `${fence} ${text} ${fence}`;
}

/** The words a failed check's line opens with before its name. */
const CHECK_OPENS = "The check ";

/** A handed check as its section gives it: its name as a person is shown it, and its address with each character a person cannot see percent-encoded (`HandedCheck`). */
function checkSeen({ name, head, link }: HandedCheck["check"]): HandedCheck["check"] {
  return { name: seenText(name), head, link: link === null ? null : seenAddress(link) };
}

/** The line of a handed check's section after its finding block: its name, the head it failed at, whole, and its address, or that GitHub gave none (`frame/design.md` H2 of #72). */
export function checkSays(check: HandedCheck["check"]): string {
  const opens = `${CHECK_OPENS}${codeSpan(check.name)} failed on the pull request at its head \`${check.head}\``;
  return check.link === null ? `${opens}, and GitHub gave no address of it.` : `${opens}: ${check.link}`;
}

/** A failed check's line as `checkSays` writes it: the run of backticks that opens its name, its name, its head, and its address or none. */
const CHECK_LINE = /^The check (`+)(.*?)\1 failed on the pull request at its head `([0-9a-f]{40}|[0-9a-f]{64})`(?:: (\S+)|, and GitHub gave no address of it\.)$/u;

/** What a section's line of a failed check names, read from the lines of its text outside its fenced blocks, or null where none is such a line. */
function checkOf(lines: readonly string[]): BatchCommentRead["check"] {
  for (const line of lines) {
    const [, fence = "", named = "", head = "", address] = CHECK_LINE.exec(line) ?? [];
    if (head === "") continue;
    return { name: fence.length > 1 ? named.slice(1, -1) : named, head, address: address ?? null };
  }
  return null;
}

/** Why a handed check cannot be written into a batch's record, or null where it can. */
function checkUnwritable(check: HandedCheck["check"], number: number): string | null {
  const which = `comment ${String(number)}`;
  if (check.name.trim() === "") return `${which} names no check`;
  if (/[\r\n]/u.test(`${check.name}${check.link ?? ""}`)) return `${which} holds a line end in its check's name or its address, which its line cannot hold`;
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/u.test(check.head)) return `${which} names the head \`${check.head}\`, and a check's section names a commit whole`;
  if (check.link !== null && /\s/u.test(check.link)) return `${which} names an address with white space in it, which its line cannot hold`;
  return null;
}

/** What an event is, as the line of a handed comment names it. */
function handedWhat(event: HandedComment["event"]): string {
  if (event.kind === "review") return event.review === "approved" ? "an approval" : event.review === "changes-requested" ? "a request for changes" : "a review's comment";
  if (event.kind === "line") return event.place?.lines ? "a comment on lines of the diff" : "a comment on a file of the diff";
  return "a comment of the conversation";
}

/** The line of a handed comment's section that names its author, or a deleted account, whether GitHub names the author a bot, what it is and its address on GitHub. */
export function handedSays(event: HandedComment["event"]): string {
  const who = event.author === null ? "a deleted account" : `\`${event.author}\``;
  return `Written on the pull request by ${who}${event.bot ? ", which GitHub names a bot," : ""} as ${handedWhat(event)}: ${event.url}`;
}

/** The line of `handedSays` up to its author: the login in a code span, or a deleted account. */
const HANDED_BY = /^Written on the pull request by (?:`([^`]+)`|a deleted account)[,\s]/mu;

/** The login of a handed comment's author, as the line of `handedSays` in its section's text names it, or null where the line names a deleted account or the text holds no such line. */
export function handedAuthor(body: string): string | null {
  return HANDED_BY.exec(body)?.[1] ?? null;
}

/** The place a handed comment's `location:` names: its path and its lines, its path where it has no line, and the pull request as a whole for a review or a conversation comment. */
function handedLocation(event: HandedComment["event"]): string {
  const place = event.place;
  if (place === null) return WHOLE_PULL_REQUEST;
  if (place.lines === null) return place.path;
  return place.lines.first === place.lines.last ? `${place.path}:${String(place.lines.first)}` : `${place.path}:${String(place.lines.first)}-${String(place.lines.last)}`;
}

/** Why a handed comment cannot be written into a batch's record, or null where it can. */
function handedUnwritable(comment: HandedComment, number: number): string | null {
  const which = `comment ${String(number)}`;
  const place = comment.event.place;
  if (place !== null && !locatable(place.path)) return `${which} is on \`${place.path}\`, and a \`location:\` line takes no path that holds white space, a colon, a \`#\` or a backtick, or that opens with \`/\``;
  const lines = place?.lines ?? null;
  if (lines !== null && (!Number.isSafeInteger(lines.first) || !Number.isSafeInteger(lines.last) || lines.first < 1 || lines.last < lines.first)) return `${which} names the lines ${String(lines.first)} to ${String(lines.last)}, and a span runs from a line of 1 or more to one no lower`;
  if (comment.text.trim() === "") return `${which} holds no words`;
  if (/[\r\n]/u.test(`${comment.event.author ?? ""}${comment.event.url}${place?.commit ?? ""}`)) return `${which} holds a line end in its author, its address or its commit, which its line cannot hold`;
  return null;
}

/** A handed comment as its section gives it: its words and GitHub's hunk as a person is shown them (`shared/unseen-text.ts#seenText`), each line end a line feed and a sign in the place of what a person cannot see. */
function commentSeen(comment: HandedComment): HandedComment {
  return { ...comment, text: seenText(comment.text), hunk: comment.hunk === null ? null : seenText(comment.hunk) };
}

/** Whether what a handed comment's or a handed check's section holds gains a sign, so the record says what one stands for. */
function gains(comment: BatchComment | HandedComment | HandedCheck): boolean {
  if (isCheck(comment)) return gainsSign(comment.check.name);
  return isHanded(comment) && (gainsSign(comment.text) || (comment.hunk !== null && gainsSign(comment.hunk)));
}

/**
 * The lines of a handed comment's section after its finding block: where it
 * has lines, the sentence of its side, its lines and its commit whole, and
 * whether GitHub reads it as outdated; the line of its author, what it is and
 * its address (`handedSays`); GitHub's diff hunk where it has one, in a fenced
 * block of the info string `diff`; and its words under `HANDED_WORDS_LINE` in
 * a fenced block of the info string `text`, the hunk and the words as they
 * are given (`commentSeen`).
 */
function handedLines(comment: HandedComment): string[] {
  const place = comment.event.place;
  const lines = place?.lines ?? null;
  const span = lines === null ? "" : lines.first === lines.last ? `line ${String(lines.first)}` : `lines ${String(lines.first)} to ${String(lines.last)}`;
  const hunk = comment.hunk === null ? "" : comment.hunk.replace(/\n+$/u, "");
  return [
    ...(place === null || lines === null ? [] : [`The ${place.side} side's ${span}, at commit \`${place.commit}\`${place.outdated ? ", which GitHub reads as outdated" : ""}.`, ""]),
    handedSays(comment.event),
    "",
    ...(hunk === "" ? [] : [...fenced("diff", hunk.split("\n")), ""]),
    HANDED_WORDS_LINE,
    "",
    ...fenced("text", comment.text.trim().split("\n")),
    "",
  ];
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

/** The heading of a comment's section: its number and the first line of its words, cut at `HEADING_CHARS` characters with an ellipsis, less a sign or an emoji's joiner the cut parted at the end (`shared/unseen-text.ts#cutClean`). */
function commentHeading(number: number, text: string): string {
  const first = [...(text.split("\n")[0] ?? "").trim()];
  const cut = first.length > HEADING_CHARS ? `${cutClean(first.slice(0, HEADING_CHARS).join("")).trimEnd()}…` : first.join("");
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
 * under `WORDS_LINE`. A comment handed from the pull request holds the
 * `location:` of `handedLocation` and the lines of `handedLines` in their
 * place, its words and GitHub's hunk as `shared/unseen-text.ts#seenText`
 * gives them. A failed check handed from the pull request opens with the heading `### <n>. The check
 * <name> failed`, its name given so too, and holds a finding block whose `location:` names
 * `WHOLE_PULL_REQUEST`, then the line of `checkSays`. A record whose
 * comments are all handed takes the heading of `batchHeading` for them.
 * Where a handed section gains a sign, the sentence `SIGN_SAYS` stands once,
 * before `## Findings`. Each fence is longer than every run of backticks the
 * block holds, so every other character of the lines and the words of the
 * person's own comments stands as given, and of a handed section's as
 * `seenText` gives it. It throws an error that names the first comment it
 * cannot write (`unwritable`, `handedUnwritable`, `checkUnwritable`), where it is given none, and where the reader
 * would refuse the record, as it refuses a day or a head that does not read.
 */
export function batchRecordText(given: { workItem: string; batch: number; sent: string; head: string; comments: readonly (BatchComment | HandedComment | HandedCheck)[] }): string {
  if (given.comments.length === 0) throw new Error("a batch holds one comment or more, and it was given none");
  const sections = given.comments.flatMap((comment, index) => {
    const number = index + 1;
    if (isCheck(comment)) {
      const check = checkSeen(comment.check);
      const why = checkUnwritable(check, number);
      if (why !== null) throw new Error(why);
      return [`### ${String(number)}. The check ${check.name} failed`, "", "```aicd", "severity: must", `location: \`${WHOLE_PULL_REQUEST}\``, "```", "", checkSays(check), ""];
    }
    if (isHanded(comment)) {
      const seen = commentSeen(comment);
      const why = handedUnwritable(seen, number);
      if (why !== null) throw new Error(why);
      return [commentHeading(number, seen.text.trim()), "", "```aicd", "severity: must", `location: \`${handedLocation(comment.event)}\``, "```", "", ...handedLines(seen)];
    }
    const why = unwritable(comment, number);
    if (why !== null) throw new Error(why);
    const location = comment.first === comment.last ? `${comment.path}:${String(comment.first)}` : `${comment.path}:${String(comment.first)}-${String(comment.last)}`;
    return [
      commentHeading(number, comment.text.trim()),
      "",
      "```aicd",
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
  const handed = !given.comments.every((comment) => isHanded(comment) || isCheck(comment)) ? false : given.comments.some(isCheck) ? "checks" : "comments";
  const text = [batchHeading(given.batch, given.workItem, handed), "", "```aicd", `batch: ${String(given.batch)}`, `sent: ${given.sent}`, `head: ${given.head}`, "by: the person", "```", "", ...(given.comments.some(gains) ? [SIGN_SAYS, ""] : []), "## Findings", "", ...sections].join("\n");
  const back = readBatchRecord(text);
  const [refused] = back.refusals;
  if (refused !== undefined) throw new Error(`the reader refuses line ${String(refused.line)} of the batch's record: ${refused.why}`);
  return text;
}

/** One comment of a batch as its record holds it: its number and heading, the place its `location:` names with the span's first and last line, or null for each where it names none, as a comment handed from the pull request may, the side its section's sentence names, or null where the sentence names none, whether it was handed from the pull request, the failed check its section's line names with the head it failed at and its address, or null where it is no failed check (`checkSays`), the section's text outside its blocks, and its close, null while it is open. */
export interface BatchCommentRead {
  number: number;
  heading: string;
  path: string;
  first: number | null;
  last: number | null;
  side: "old" | "new" | null;
  handed: boolean;
  check: { name: string; head: string; address: string | null } | null;
  body: string;
  close: Close | null;
}

/** What a batch's record holds: its block, null where none reads, its comments, whether a handed section of it gained a sign, as the sentence `SIGN_SAYS` outside every fence says, and the refusals and notices of the reader. */
export interface BatchRecord {
  batch: { number: number; sent: string; head: string } | null;
  comments: BatchCommentRead[];
  signed: boolean;
  refusals: { line: number; why: string }[];
  notices: { line: number; why: string }[];
}

const NO_BATCH_BLOCK = "no batch block: a batch's record opens with one `aicd` block that holds `batch:`, `sent:`, `head:` and `by:`, outside every comment";
const SECOND_BATCH = "a second batch block: a batch's record holds one, outside every comment";

/** The lines of a text that stand outside every fenced block of it, the fences' own lines left out too. */
function unfenced(text: string): string[] {
  const kept: string[] = [];
  let open: Fence | null = null;
  for (const line of gfmLines(text)) {
    if (open !== null) {
      if (fenceCloses(line, open)) open = null;
      continue;
    }
    open = fenceOpener(line);
    if (open === null) kept.push(line);
  }
  return kept;
}

/** A comment as its finding gives it, with its section's text outside its blocks, or the refusal of a finding whose `location:` names more than one place, or names no span where the section is the person's own and not one handed from the pull request, whose text holds `HANDED_WORDS_LINE` or the line of a failed check (`checkOf`) outside its fenced blocks. */
function commentOf(finding: Finding, body: string): BatchCommentRead | { line: number; why: string } {
  const outside = unfenced(body);
  const check = checkOf(outside);
  const handed = check !== null || outside.includes(HANDED_WORDS_LINE);
  const [place, ...more] = finding.places;
  const [, first, last] = /^([0-9]+)(?:-([0-9]+))?$/u.exec(place?.lines ?? "") ?? [];
  if (place === undefined || more.length > 0 || (first === undefined && !handed)) return { line: finding.line, why: `${finding.heading} — a comment's \`location:\` names one path with the line or the span of lines it is on, and one handed from the pull request may name its path alone or \`${WHOLE_PULL_REQUEST}\`` };
  const [, side] = /^The (old|new) side's /u.exec(body) ?? [];
  return { number: finding.number, heading: finding.heading, path: place.path, first: first === undefined ? null : Number(first), last: first === undefined ? null : Number(last ?? first), side: side === "old" || side === "new" ? side : null, handed, check, body, close: finding.close };
}

/**
 * What a batch's record holds, as `batchRecordText` writes it and a crafter's
 * pass closes it: the findings of `round-record.ts#readFindings` as
 * comments, each with the text of its section outside its blocks, the blank
 * lines at both ends left out, and the one batch block outside every
 * comment. A record with no batch block and no other refusal is refused with
 * that sentence alone, and a second batch block is refused at its line. A
 * comment whose `location:` names more than one place, or a comment of the
 * person's own whose `location:` names no line, is refused and not returned;
 * a comment handed from the pull request may name a path with no line, or
 * the pull request as a whole (`WHOLE_PULL_REQUEST`), as a failed check
 * handed from it does.
 */
export function readBatchRecord(text: string): BatchRecord {
  const got = readFindings(text, BATCH_RECORD);
  const [block, ...more] = got.outside;
  if (block === undefined && got.placed.length === 0) return { batch: null, comments: [], signed: false, refusals: [{ line: 0, why: NO_BATCH_BLOCK }], notices: got.notices };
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
  return { batch: block === undefined || number === undefined ? null : { number: Number(number), sent: field(block, "sent:")?.value ?? "", head: field(block, "head:")?.value ?? "" }, comments, signed: unfenced(text).includes(SIGN_SAYS), refusals, notices: got.notices };
}

/** The numbers of a batch's comments that hold no close block, in the record's order. */
export function openComments(record: Pick<BatchRecord, "comments">): number[] {
  return record.comments.filter(({ close }) => close === null).map(({ number }) => number);
}
