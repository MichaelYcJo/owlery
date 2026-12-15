// The decisions of a release's close that read no git, no `gh` and no store
// (issue #1107, `frame/design.md` *Scope* item 8, A1 to A4, H3 and H4):
// whether a close is owed and what holds it, the title and the body of the
// release's pull request into the default branch, and the name and the
// message of its tag. The daemon's subject that runs a close reads the facts
// these take, and does what they decide.
import type { Release } from "../shared/protocol-release";
import { joinedWithAnd } from "./daemon-text";
import { releaseTag } from "./release-opening";
import type { UnsettledDirectory } from "./settle";

/** A work item of a release as the close reads it: its issue's number and its branch where it holds them, whether it is archived, and its stored pull request. */
export interface CloseWorkItem {
  issue: number | null;
  branch: string | null;
  archived: boolean;
  pullRequest: { number: number; state: "open" | "merged" | "closed" } | null;
}

/** A pull request into the release's branch that is open on GitHub. */
export interface OpenPullRequest {
  number: number;
  title: string;
}

/** What a close is owed from: the release's branch, the work items of the release (`protocol-release.ts#ofRelease`), the pull requests open into that branch, and the directories its tip holds that its settle removes (`settle.ts#readSettledAt`). */
export interface CloseFacts {
  branch: string;
  workItems: readonly CloseWorkItem[];
  openPullRequests: readonly OpenPullRequest[];
  unsettled: readonly UnsettledDirectory[];
}

/** Whether a close is owed, or the one sentence of what holds it. */
export type CloseOwed = { owed: true } | { owed: false; says: string };

/** A work item by its issue and its branch, as the sentence names it. */
function named({ issue, branch }: CloseWorkItem): string {
  const issued = issue === null ? "a work item with no issue" : `#${String(issue)}`;
  return branch === null ? issued : `${issued} (${branch})`;
}

/** What holds one work item that has not merged. */
function holding({ pullRequest }: CloseWorkItem): string {
  if (pullRequest === null) return "holds no pull request";
  return pullRequest.state === "open" ? `has its pull request #${String(pullRequest.number)} open` : `has its pull request #${String(pullRequest.number)} closed without a merge`;
}

/**
 * Whether the release's close is owed (`frame/design.md` *Scope* item 1):
 * at least one work item of the release is not archived, each that is not
 * archived holds a pull request that reads `merged`, no pull request into the
 * release's branch is open, and no directory stands at the branch's tip that
 * its settle removes. Where it is not, the sentence says what holds it, and
 * says the first of these that does not hold, in that order: the work, the
 * open pull requests, the settle. An archived work item holds nothing.
 */
export function closeOwed({ branch, workItems, openPullRequests, unsettled }: CloseFacts): CloseOwed {
  const live = workItems.filter((item) => !item.archived);
  if (live.length === 0) return { owed: false, says: "No work item of this release is left that is not archived, so there is nothing to close." };
  const waiting = live.filter((item) => item.pullRequest?.state !== "merged");
  if (waiting.length > 0) return { owed: false, says: `Waits for the work to merge: ${joinedWithAnd(waiting.map((item) => `${named(item)} ${holding(item)}`))}.` };
  if (openPullRequests.length > 0) return { owed: false, says: `Waits for the pull requests open into \`${branch}\` to merge or close: ${joinedWithAnd(openPullRequests.map(({ number, title }) => `#${String(number)} (${title})`))}.` };
  if (unsettled.length > 0) {
    const stands = unsettled.map(({ directory, why }) => (why === null ? directory : `${directory} (${why})`));
    return { owed: false, says: `Waits for the settle of the release: ${joinedWithAnd(stands)} stand${unsettled.length === 1 ? "s" : ""} on \`${branch}\`, and the settle removes them.` };
  }
  return { owed: true };
}

/** A pull request merged into the release's branch, with the description its work item wrote. */
export interface MergedPullRequest {
  number: number;
  title: string;
  body: string;
}

/** The title of the release's pull request: `Release <version>`. */
export function pullRequestTitle(version: string): string {
  return `Release ${version}`;
}

/**
 * The issues a description closes, ascending and once each, as GitHub reads
 * a closing keyword (`frame/design.md` G7): `close`, `closes`, `closed`,
 * `fix`, `fixes`, `fixed`, `resolve`, `resolves` or `resolved`, in any case,
 * not part of a longer word, followed by a colon or a space and then `#<number>`
 * or `<owner>/<repository>#<number>` where that names `repository`, as
 * `<owner>/<repository>`, whatever its case. It does not read Markdown, so a
 * keyword in a code block counts here where GitHub would not read it.
 */
export function closingIssues(description: string, repository: string): number[] {
  const own = repository.toLowerCase();
  const found = new Set<number>();
  for (const match of description.matchAll(/(?<![\p{L}\p{N}_])(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)(?::[ \t]*|[ \t]+)(?:([\p{L}\p{N}_.-]+\/[\p{L}\p{N}_.-]+))?#([1-9][0-9]*)(?![\p{L}\p{N}_])/giu)) {
    const [, named, number] = match as unknown as [string, string | undefined, string];
    if (named === undefined || named.toLowerCase() === own) found.add(Number(number));
  }
  return [...found].sort((a, b) => a - b);
}

/**
 * The body of the release's pull request (`frame/design.md` H3): the
 * paragraph that says who opened it and what it merges, the heading
 * `## Pull requests of the release` and a line `- #<number> <title>` for each
 * pull request merged into the release's branch in the order they merged, and,
 * where there is one, the heading `## Issues it closes` and a line
 * `Closes #<number>` for each issue the pull requests' descriptions close
 * (`closingIssues`). The heading of the list stands only where a pull request
 * merged.
 */
export function pullRequestBody(release: Pick<Release, "version" | "branch" | "defaultBranch">, repository: string, merged: readonly MergedPullRequest[]): string {
  const lines = [`Owlery opened this pull request to close release ${release.version}, merging \`${release.branch}\` into \`${release.defaultBranch}\`.`];
  if (merged.length > 0) lines.push("", "## Pull requests of the release", "", ...merged.map(({ number, title }) => `- #${String(number)} ${title}`));
  const closes = [...new Set(merged.flatMap(({ body }) => closingIssues(body, repository)))].sort((a, b) => a - b);
  if (closes.length > 0) lines.push("", "## Issues it closes", "", ...closes.map((issue) => `Closes #${String(issue)}`));
  return lines.join("\n");
}

/** The tag the close makes (`frame/design.md` H4): its name `v<version>` and its message `Release <version>`. */
export function releaseTagOf(version: string): { name: string; message: string } {
  return { name: releaseTag(version), message: `Release ${version}` };
}
