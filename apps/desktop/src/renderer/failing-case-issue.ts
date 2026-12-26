// The issue Owlery proposes for a case that fails on this machine (#1587,
// S9): a title and a body, made from one case as the daemon sends it
// (`Repository.failingCases`), which the press of "Copy issue" in the inbox's
// group "Failing on this machine" puts on the clipboard. The person pastes it
// where they file issues; Owlery files none. The title names the case and its
// file, and says it failed in the broad gates of the count of branches on one
// machine. The body lists each branch with the commit and the start of its
// newest failed gate run, quotes the first line of the newest message, whose
// home folder the daemon already wrote `~`, and says that Owlery did not read
// what makes the case fail. It reads no clock and no page.
import type { FailingCase } from "../shared/protocol-repository";

/** A title and a body of an issue. */
export interface ProposedIssue {
  title: string;
  body: string;
}

/** The fence that holds `text` in a block of Markdown: three backticks, or one more than the longest run of them the text holds. */
function fenceFor(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/gu)].map((run) => run[0].length));
  return "`".repeat(Math.max(3, longest + 1));
}

/** `text` as one code span of Markdown: in a run of backticks one longer than the longest run it holds, with a space inside each end where it opens or ends with a backtick, which Markdown takes off again. A case's name, a file and a branch may each hold backticks. */
export function codeSpan(text: string): string {
  const ticks = "`".repeat(Math.max(0, ...[...text.matchAll(/`+/gu)].map((run) => run[0].length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${ticks}${pad}${text}${pad}${ticks}`;
}

/** The issue for `failing`, a case of the repository named `repository`. */
export function proposedIssue(failing: FailingCase, repository: string): ProposedIssue {
  const span = codeSpan;
  const what = failing.name === null ? `A failure outside every case of ${span(failing.file)}` : `${span(failing.name)} in ${span(failing.file)}`;
  const count = failing.branches.length;
  const title = `${what} failed in the broad gates of ${count} branches on one machine`;
  const branches = failing.branches.map(({ branch, head, startedAt }) => `- ${span(branch)}, ${head === null ? "at a commit the run did not name" : `at ${span(head)}`}, in the gate run started ${new Date(startedAt).toISOString()}`);
  const message = failing.message === null ? ["The newest failure kept no message."] : ["The first line of the newest failure's message:", "", fenceFor(failing.message), failing.message, fenceFor(failing.message)];
  const body = [
    `${what} of ${repository} failed in the broad gate of each of these ${count} branches on one machine, each with the commit and the start of its newest failed run:`,
    "",
    ...branches,
    "",
    ...message,
    "",
    "Owlery read these failures from the records the suite keeps of its failed runs on that machine. It did not read what makes the case fail: the case's code, the machine and the load it ran under are each still to be read.",
  ].join("\n");
  return { title, body };
}

/** The text "Copy issue" puts on the clipboard: the title, then the body after an empty line. */
export function issueText(issue: ProposedIssue): string {
  return `${issue.title}\n\n${issue.body}\n`;
}
