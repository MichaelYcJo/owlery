// The inbox's group of the cases that fail on this machine (#1587), drawn
// after the states' groups and before the drafts' group: the head in the
// form of a group's head, which counts the rows, and a row for each case.
// What the group holds and says is decided in ./view/failing-cases. A row is
// no button and no line of the inbox: it selects nothing, shows no preview,
// and J and K do not reach it. Its one button, "Copy issue", puts the issue
// Owlery proposes for the case (./failing-case-issue) on the clipboard
// through the main process, and the status line then says so.
import { issueText, proposedIssue } from "./failing-case-issue";
import { part } from "./shared";
import { tell } from "./sidebar";
import { COPY_ISSUE, COPY_ISSUE_SAYS, type FailingGroup, type FailingRow, issueCopiedSays } from "./view/failing-cases";

/** Puts the row's issue on the clipboard, and once it stands there, says so in the status line. */
function copyIssue(row: FailingRow): void {
  void window.owlery.copyText(issueText(proposedIssue(row.failing, row.repository))).then(() => tell(issueCopiedSays(row)));
}

function caseElement(row: FailingRow): HTMLElement {
  const element = document.createElement("div");
  element.className = "failing-case";
  element.dataset.file = row.failing.file;
  element.dataset.case = row.failing.name ?? "";
  const first = part("first", "");
  first.append(part("title", row.name), part("age", row.age));
  const second = part("second", "");
  second.append(part("file", row.file), part("repo", row.repository));
  const branches = part("branches", "");
  branches.append(part("says", row.branchesSay), ...row.branches.map((branch) => part("branch", branch)));
  const copy = document.createElement("button");
  copy.className = "quiet copy-issue";
  copy.textContent = COPY_ISSUE;
  copy.title = COPY_ISSUE_SAYS;
  copy.dataset.keyboard = `copy-issue ${JSON.stringify([row.repositoryId, row.failing.file, row.failing.name])}`;
  copy.addEventListener("click", () => copyIssue(row));
  const words = part("words", "");
  words.append(first, second, branches, ...(row.message === null ? [] : [part("message", row.message)]));
  element.append(words, copy);
  const item = document.createElement("li");
  item.append(element);
  return item;
}

/** The group's elements in the order they stand: its head, which counts the rows, and its list of rows. */
export function failingPart(group: FailingGroup): HTMLElement[] {
  const heading = document.createElement("h2");
  heading.className = "caption";
  heading.append(part("word", group.heading), part("count", String(group.rows.length)));
  const list = document.createElement("ul");
  list.append(...group.rows.map(caseElement));
  return [heading, list];
}
