// The findings a work item's record keeps for the person
// (`src/shared/finding-step.ts`), as its view says them: the list "Kept
// findings" and its lines, and the issue "Copy issue" puts on the clipboard
// for a finding a stage met outside its work item. The person pastes that
// issue where they file issues, which may be public, and Owlery files none.
// Like every module of this folder, it draws nothing.
import { FILES_OUTSIDE_OPENS, isKeptFinding, KEPT_OPENS, KEPT_OUTSIDE_OPENS } from "../../shared/finding-step";
import type { LeftStep } from "../../shared/protocol-decisions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { codeSpan, type ProposedIssue } from "../failing-case-issue";
import { stepLine, type StepLine } from "./decisions";

/** The head a work item's view lists the kept findings under. */
export const KEPT_HEAD = "Kept findings";
/** What the head's button says to a pointer while the list is closed, and while it is open. */
export const KEPT_SHOWS = "Show the findings kept in this work item's list";
export const KEPT_HIDES = "Hide the findings kept in this work item's list";
/** What "Copy issue" says to a pointer on a finding's row. */
export const COPY_FINDING_SAYS = "Puts an issue for this finding on the clipboard";
/** What the status line says once the issue stands there. */
export const FINDING_COPIED_SAYS = "An issue for this finding is on the clipboard.";

/** The lines of the kept findings of a work item, every one of them, taken or not, in the order of its record. Each starts with what happens, or with the findings it keeps, since the head already says that they are kept. */
export function keptLines(workItem: WorkItem): StepLine[] {
  return (workItem.steps ?? []).filter(isKeptFinding).map((step) => ({ ...stepLine(step), does: met(step) ?? capital(step.does.slice(KEPT_OPENS.length)) }));
}

const capital = (text: string): string => text.replace(/^\p{Ll}/u, (letter) => letter.toUpperCase());

/** What happens, of a step that holds one finding met outside the work item, or null for every other step. */
function met(step: Pick<LeftStep, "does">): string | null {
  const opens = [FILES_OUTSIDE_OPENS, KEPT_OUTSIDE_OPENS].find((each) => step.does.startsWith(each));
  return opens === undefined ? null : step.does.slice(opens.length);
}

/** What stands before a path of the machine: nothing a longer path would hold, or the letter of an option that takes the path with no space. */
const PATH_OPENS = String.raw`(?:(?<![\w.~-])|(?<=(?:^|\s)-\w))`;
/** The folder of a person's home, and a path of the folders the system keeps for temporary files, its own variable files and mounted disks. */
const HOME = new RegExp(`${PATH_OPENS}/Users/[^/\\s\`'"),;:]+`, "gu");
const ELSEWHERE = new RegExp(`${PATH_OPENS}/(?:private|tmp|var|Volumes)/[^\\s\`'"),;]+`, "gu");

/**
 * A text of a step without the places of this machine, since what is copied
 * is posted. A path inside one of `folders`, the worktree and the repository,
 * is written from the repository's top, a folder of a person's home `~`, and
 * any other path of `ELSEWHERE` as `(a path of this machine)`.
 */
function posted(text: string, folders: readonly string[]): string {
  const inside = folders.filter((folder) => folder !== "" && folder !== "/").sort((a, b) => b.length - a.length);
  const from = inside.reduce((said, folder) => said.replace(new RegExp(`(?:/private)?${folder.replace(/[\\^$.*+?()[\]{}|]/gu, "\\$&")}(?:(/)(?=[^\\s\`'"),;])|(?![\\w@+-]|\\.\\w))`, "gu"), (_, inner: string | undefined) => (inner === undefined ? "." : "")), text);
  // In parentheses: between `<` and `>` the words are a tag of HTML, which an issue shows as nothing.
  return from.replace(HOME, "~").replace(ELSEWHERE, "(a path of this machine)");
}

/**
 * The issue for a step that holds one finding met outside the work item, of
 * either kind: what happens as its title, and a body of what happens, how a
 * person comes to it with its places and whether it was run or read, as the
 * step holds them, and the branch the stage worked on. Null for every other
 * step, one that keeps a round's findings among them, which holds more than
 * one. Its title and its body hold the step's texts as `posted` writes them,
 * with `folders` the worktree and the repository's folder.
 */
export function findingIssue(step: Pick<LeftStep, "does" | "how">, branch: string | null, folders: readonly string[]): ProposedIssue | null {
  const happens = met(step);
  if (happens === null) return null;
  const title = posted(happens, folders);
  const body = [title, "", posted(step.how, folders), "", `Met outside the work of ${branch === null ? "a work item with no branch" : `the branch ${codeSpan(branch)}`}.`].join("\n");
  return { title, body };
}
