// What GitHub's answer says of an issue a build waits for (#2017,
// `frame/design.md` *Scope* item 1), decided from values: the query of one
// page of the issue's mentions, and what one page of the answer gives: whether
// the issue reads closed, the commit GitHub names as what closed it, and the
// commits of the merged pull requests whose descriptions close it. GitHub
// links and closes no issue from a pull request into a branch other than the
// default one, so those descriptions are read as the close of a release reads
// them (`closing-issues.ts#closingIssues`). Whether a base holds one of the
// commits is git's to say. `issue-done-reads.ts` makes the calls and keeps
// what they gave, and `prerequisite-hold.ts` judges the build. Nothing here
// calls `gh` or git.
import { closingIssues } from "./closing-issues";
import { isRecord, json } from "./json-values";

/** How many mentions of the issue one page of the answer holds at most: GitHub's page of a connection. */
export const MENTIONS_PAGE = 100;

/** The query of one page: the issue's state, its last close with what closed it, when it was last opened again, and `MENTIONS_PAGE` of its mentions before the cursor given, the newest where none is given, with how many it has and the cursor of the page before. It holds no `mutation`, and its name tells it from Owlery's other reads of `gh api graphql`. */
export const ISSUE_DONE_QUERY = `query IssueDone($owner: String!, $name: String!, $number: Int!, $cursor: String) { repository(owner: $owner, name: $name) { nameWithOwner issue(number: $number) { state closed: timelineItems(last: 1, itemTypes: [CLOSED_EVENT]) { nodes { ... on ClosedEvent { closer { __typename ... on Commit { oid repository { nameWithOwner } } ... on PullRequest { number merged mergeCommit { oid } repository { nameWithOwner } } } } } } reopened: timelineItems(last: 1, itemTypes: [REOPENED_EVENT]) { nodes { ... on ReopenedEvent { createdAt } } } mentions: timelineItems(last: ${String(MENTIONS_PAGE)}, before: $cursor, itemTypes: [CROSS_REFERENCED_EVENT]) { totalCount pageInfo { hasPreviousPage startCursor } nodes { ... on CrossReferencedEvent { source { __typename ... on PullRequest { number mergedAt body mergeCommit { oid } repository { nameWithOwner } } } } } } } } }`;

/** The arguments after `gh api graphql` of the read of the issue's page before `cursor`, or of its newest page where it is null: the owner and the name are `gh`'s own placeholders, which it fills from the remotes of the folder it runs in. */
export function issueDoneArgs(issue: number, cursor: string | null): string[] {
  return ["-F", "owner={owner}", "-F", "name={repo}", "-F", `number=${String(issue)}`, ...(cursor === null ? [] : ["-f", `cursor=${cursor}`]), "-f", `query=${ISSUE_DONE_QUERY}`];
}

/** What closes the issue: a merged pull request by its number, with the commit of its merge, or null where GitHub names none, or a commit alone; and in `of` the repository it stands in, by its owner and name, only where that is not the issue's. */
export type Closing = ({ pullRequest: number; commit: string | null } | { pullRequest: null; commit: string }) & { of?: string };

/** One page of the answer: whether the issue reads closed, what GitHub names as what closed it while it does, or null, the merged pull requests on the page whose descriptions close it, the newest mention first, how many mentions the issue has in all, and the cursor of the page's oldest mention, with whether an older page stands before it. */
export interface IssuePage {
  closed: boolean;
  closer: Closing | null;
  closings: Closing[];
  mentions: number;
  cursor: string | null;
  older: boolean;
}

/** What a read of the issue on GitHub gave against one base: a commit that closes it and that the base holds; what closes it where the base holds none of those commits, the one GitHub names before a description's, and the newest of those; that it reads closed and nothing GitHub names closed it; that it reads open and nothing closes it; or why it was not read. */
export type IssueDone = { is: "done"; commit: string } | { is: "unheld"; by: Closing } | { is: "closed" } | { is: "open" } | { is: "unread"; why: string };

/** The full id of the commit a node of the answer names under `oid`, or null where it names none. */
const oidOf = (node: unknown): string | null => (isRecord(node) && typeof node.oid === "string" ? node.oid : null);

/** The nodes of a connection of the answer, or null where the value is no connection. GitHub gives null in the place of a node it does not show the person. */
const nodesOf = (connection: unknown): unknown[] | null => (isRecord(connection) && Array.isArray(connection.nodes) ? connection.nodes : null);

/** What closed the issue of the repository `own` by its last close, or null where a person closed it by hand or something that is no merged pull request and no commit did. A pull request or a commit of another repository closes it too, where its text names the issue with this repository. */
function closerOf(event: unknown, own: string): Closing | null {
  const closer = isRecord(event) ? event.closer : null;
  if (!isRecord(closer)) return null;
  const stands = isRecord(closer.repository) ? closer.repository.nameWithOwner : undefined;
  const of = typeof stands === "string" && stands !== own ? { of: stands } : {};
  if (closer.__typename === "Commit" && typeof closer.oid === "string") return { pullRequest: null, commit: closer.oid, ...of };
  return closer.__typename === "PullRequest" && closer.merged === true && typeof closer.number === "number" ? { pullRequest: closer.number, commit: oidOf(closer.mergeCommit), ...of } : null;
}

/**
 * One page of what `gh api graphql` printed for `ISSUE_DONE_QUERY` of the
 * issue. A pull request closes the issue where it merged in the issue's own
 * repository, after the issue was last opened again, and its description
 * closes the issue (`closing-issues.ts#closingIssues`), whether the issue reads
 * open or closed. It throws, with a sentence, where the text is no answer of
 * the query's form, and where a page says an older one stands and gives no
 * cursor of it.
 */
export function issuePageOf(text: string, issue: number): IssuePage {
  const unread = new Error("gh api graphql printed no issue Owlery reads");
  const value = json(text);
  const repository = isRecord(value) && isRecord(value.data) ? value.data.repository : undefined;
  const read = isRecord(repository) ? repository.issue : undefined;
  if (!isRecord(repository) || typeof repository.nameWithOwner !== "string" || !isRecord(read) || typeof read.state !== "string") throw unread;
  const [closes, reopens, mentions] = [nodesOf(read.closed), nodesOf(read.reopened), nodesOf(read.mentions)];
  if (closes === null || reopens === null || mentions === null || !isRecord(read.mentions)) throw unread;
  const { totalCount, pageInfo } = read.mentions;
  if (typeof totalCount !== "number" || !isRecord(pageInfo) || typeof pageInfo.hasPreviousPage !== "boolean") throw unread;
  const cursor = typeof pageInfo.startCursor === "string" ? pageInfo.startCursor : null;
  if (pageInfo.hasPreviousPage && cursor === null) throw unread;
  const [reopen] = reopens;
  const reopenedAt = isRecord(reopen) && typeof reopen.createdAt === "string" ? Date.parse(reopen.createdAt) : null;
  if (Number.isNaN(reopenedAt)) throw unread;
  const closings: Closing[] = [];
  for (const mention of mentions) {
    const source = isRecord(mention) ? mention.source : null;
    if (!isRecord(source) || source.__typename !== "PullRequest" || source.mergedAt === null) continue;
    if (typeof source.number !== "number" || typeof source.mergedAt !== "string" || Number.isNaN(Date.parse(source.mergedAt)) || typeof source.body !== "string" || !isRecord(source.repository)) throw unread;
    if (source.repository.nameWithOwner !== repository.nameWithOwner || (reopenedAt !== null && Date.parse(source.mergedAt) <= reopenedAt)) continue;
    if (closingIssues(source.body, repository.nameWithOwner).includes(issue)) closings.push({ pullRequest: source.number, commit: oidOf(source.mergeCommit) });
  }
  const closed = read.state === "CLOSED";
  // GitHub gives a page's mentions the oldest first.
  return { closed, closer: closed ? closerOf(closes[0], repository.nameWithOwner) : null, closings: closings.reverse(), mentions: totalCount, cursor, older: pageInfo.hasPreviousPage };
}
