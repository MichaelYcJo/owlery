// The record of the issue a work item was picked from: `issue.md` of the
// work item's directory, written once at the work item's creation from what
// `gh issue view` gave (`issues.ts#readPickedIssue`), and read by the daemon
// for the lists and by the inspector as what was asked. The record is the
// issue as it stood when it was picked, and no later edit of the issue
// changes it.
//
// The fields the daemon reads stand in one `iadd` block (`record-blocks.ts#ISSUE_BLOCK`).
// The issue's body and each comment stand in a fence of their own, one
// backtick longer than the longest run of backticks in the text it holds and
// three at least, so no line of the issue closes the fence, opens an `iadd`
// block or reads as a heading of the record.
//
// It reads no file and writes none: the caller writes the text
// (`stage-records.ts#recordIssue`) and reads the file.
import type { WorkItemIssue } from "../shared/protocol";
import type { IssueComment, PickedIssue } from "./issues";
import { ISSUE_BLOCK, assemble, field, read } from "./record-blocks";
import { REPOSITORY_FILE_BYTES } from "./repository-file";

/** The record's name in a work item's directory. */
export const ISSUE_FILE = "issue.md";

/** The text with its line ends written as `\n`. */
function lineFed(text: string): string {
  return text.replace(/\r\n|\r/gu, "\n");
}

/** The text of one line: each line end in it a space, and the white space at its ends taken off. */
function oneLine(text: string): string {
  return text.replace(/\r\n|\r|\n/gu, " ").trim();
}

/** The text in a fence of backticks with the info string `markdown`, one backtick longer than its longest run of backticks and three at least, ended by a line feed. */
export function fenced(text: string): string {
  const body = lineFed(text);
  const longest = Math.max(0, ...[...body.matchAll(/`+/gu)].map(([run]) => run.length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  const inside = body === "" || body.endsWith("\n") ? body : `${body}\n`;
  return `${fence}markdown\n${inside}${fence}\n`;
}

/** A time as GitHub writes one, to the second: `2026-11-29T10:00:00Z`. */
function gitHubTime(at: number): string {
  return new Date(at).toISOString().replace(/\.[0-9]{3}Z$/u, "Z");
}

/** Who wrote a comment and when, as its heading names it. GitHub names a deleted account `ghost`. */
function byline(author: string | null, association: string | null, at: string): string {
  return `${author ?? "ghost"}${association === null ? "" : ` (${association})`}, ${at}`;
}

/** One comment as the record holds it: a heading of who wrote it and when, then its text in its own fence. */
function commentText(comment: IssueComment): string {
  return `### ${byline(comment.author, comment.association, comment.createdAt)}\n\n${fenced(comment.body)}`;
}

/** The sentence the record ends with: how many comments were left out, those GitHub hides and those past the limit, and where they stand. */
function leftOutText(hidden: number, cut: number, limit: number, url: string): string {
  const many = (count: number): string => `${String(count)} ${count === 1 ? "comment" : "comments"}`;
  return `Left out: ${many(hidden)} GitHub hides, and ${many(cut)} past the ${String(limit)} bytes Owlery reads of a record. The issue's page holds every comment: ${url}\n`;
}

/**
 * The text of `issue.md` for the issue as `gh issue view` gave it, picked at
 * the time given in milliseconds: a heading of its number and title, the
 * `iadd` block, then `## Body` with its author and when it was opened, and
 * the body in its fence, then `## Comments`, each comment GitHub does not
 * hide under a heading of its author, their association to the repository
 * and its time, in a fence of its own, and the sentence of what was left
 * out. GitHub names no association of an issue's own author, so the body's
 * line names none. Comments are kept in GitHub's order while the text stays
 * within `limit` bytes of UTF-8, the most of a record the daemon reads, and
 * the first that would take it past the limit is left out with every one
 * after it. The body is kept whole, which GitHub holds to 65,536 characters.
 * Every line end is written as `\n`.
 */
export function issueRecordText(issue: PickedIssue, pickedAt: number, limit: number = REPOSITORY_FILE_BYTES): string {
  const title = oneLine(issue.title);
  const head = [
    `# Issue #${String(issue.number)}: ${title}`,
    "",
    assemble(
      [
        ["issue:", String(issue.number)],
        ["url:", issue.url],
        ["title:", title],
        ["state:", issue.state],
        ["picked:", gitHubTime(pickedAt)],
      ],
      [ISSUE_BLOCK],
    ),
    "## Body",
    "",
    byline(issue.author, null, issue.createdAt),
    "",
    fenced(issue.body),
    "## Comments",
    "",
    "",
  ].join("\n");
  const shown = issue.comments.filter((comment) => !comment.hidden);
  const hidden = issue.comments.length - shown.length;
  const bytes = (text: string): number => Buffer.byteLength(text, "utf8");
  // The sentence is held at its longest, with every shown comment counted as cut, so a kept comment never pushes it past the limit.
  const room = limit - bytes(head) - bytes(leftOutText(hidden, shown.length, limit, issue.url));
  let used = 0;
  const kept: string[] = [];
  for (const comment of shown) {
    const text = `${commentText(comment)}\n`;
    if (used + bytes(text) > room) break;
    used += bytes(text);
    kept.push(text);
  }
  return `${head}${kept.join("")}${leftOutText(hidden, shown.length - kept.length, limit, issue.url)}`;
}

/** The issue a record names: the number, the title and the address of its one `iadd` block, or null where the reader refuses a line of it, or it holds no issue block or more than one. */
export function readIssueRecord(text: string): WorkItemIssue | null {
  const got = read(text, [ISSUE_BLOCK]);
  const [block] = got.blocks;
  if (got.refusals.length > 0 || got.blocks.length !== 1 || block === undefined) return null;
  return { number: Number(field(block, "issue:")?.value), title: field(block, "title:")?.value ?? "", url: field(block, "url:")?.value ?? "" };
}
