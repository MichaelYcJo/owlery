// What logins other than the person's own wrote on a followed pull request,
// as GitHub gives it (`frame/design.md` *Scope* item 1 of #71): the one query
// of `gh api graphql` that reads it, which opens with `query` and holds no
// `mutation`, the arguments of its call through the person's `gh`, and the
// reading of its answer into comment events (`protocol-github.ts#CommentEvent`)
// with their texts. The comments reads' subject
// (`daemon-pull-request-comments.ts#PullRequestCommentsSubject`) makes the
// call, judges the events across reads (`comment-events.ts`) and keeps the
// texts (`comment-texts.ts`). Nothing here stores, logs or sends a message.
import type { CommentEvent, CommentPlace } from "../shared/protocol-github";
import { repositoryOf } from "./check-output";

/** How many of a connection's newest nodes the query asks for: GitHub's page of a connection, which one point of the GraphQL limit pays for. */
export const COMMENTS_PAGE = 100;

/**
 * The query of the comments read: the viewer's login, and of the pull request
 * its `updatedAt`, the newest `COMMENTS_PAGE` of its conversation's comments,
 * of its reviews and of its review threads, each thread with the newest
 * `COMMENTS_PAGE` of its comments and what places them in the diff. It costs
 * one point of the person's GraphQL limit, as the probe of the frame read it.
 */
export const COMMENTS_QUERY = `query($owner: String!, $name: String!, $number: Int!) { viewer { login } repository(owner: $owner, name: $name) { pullRequest(number: $number) { updatedAt comments(last: ${String(COMMENTS_PAGE)}) { nodes { databaseId url body createdAt author { __typename login } } } reviews(last: ${String(COMMENTS_PAGE)}) { nodes { databaseId url body state submittedAt author { __typename login } } } reviewThreads(last: ${String(COMMENTS_PAGE)}) { nodes { isResolved isOutdated path line startLine originalLine originalStartLine diffSide subjectType comments(last: ${String(COMMENTS_PAGE)}) { nodes { databaseId url body createdAt diffHunk commit { oid } originalCommit { oid } author { __typename login } } } } } } } }`;

/** The arguments after `gh api graphql` of the comments read of the pull request at the address, by its number: the host and the repository the address names, each a raw text, and the number as a whole number. It throws where the address names no pull request of a repository. */
export function commentsArgs(url: string, number: number): string[] {
  const { host, owner, name } = repositoryOf(url);
  return ["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-F", `number=${String(number)}`, "-f", `query=${COMMENTS_QUERY}`];
}

/** A comment event as a read gives it, before the daemon's `since` and the person's `taken`. */
export type ReadEvent = Omit<CommentEvent, "since" | "taken">;

/** What the daemon keeps of an event in the run folder: its text, and GitHub's diff hunk of a comment on the diff, which a hand of the event to the crafter quotes, or null for the other kinds. */
export interface CommentText {
  text: string;
  hunk: string | null;
}

/** What one comments read gives: the viewer's login, the pull request's `updatedAt`, and each event with its text, oldest first. */
export interface CommentsRead {
  viewer: string;
  updatedAt: string;
  comments: { event: ReadEvent; text: CommentText }[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The nodes of a connection, or null where the value holds no list of them. */
const nodesOf = (value: unknown): unknown[] | null => (isRecord(value) && Array.isArray(value.nodes) ? value.nodes : null);

/** The author of a node: the login, or null where GitHub gives none, and whether GitHub names its type `Bot`. */
function authorOf(node: Record<string, unknown>): { author: string | null; bot: boolean } {
  const author = node.author;
  if (!isRecord(author)) return { author: null, bot: false };
  return { author: typeof author.login === "string" ? author.login : null, bot: author.__typename === "Bot" };
}

/** The fields every event's node holds, or null where one is missing: its whole id, its address, its text and its time. */
function commonOf(node: unknown, time: "createdAt" | "submittedAt"): { id: number; url: string; body: string; written: string; author: string | null; bot: boolean } | null {
  if (!isRecord(node) || typeof node.databaseId !== "number" || !Number.isSafeInteger(node.databaseId) || typeof node.url !== "string" || typeof node[time] !== "string") return null;
  return { id: node.databaseId, url: node.url, body: typeof node.body === "string" ? node.body : "", written: node[time], ...authorOf(node) };
}

/** What a review says, by GitHub's state: an approval, a request for changes and a review's comment, and null for any other state, a dismissed or a pending one and a state GitHub may add later among them. */
const REVIEWS: Readonly<Record<string, ReadEvent["review"]>> = { APPROVED: "approved", CHANGES_REQUESTED: "changes-requested", COMMENTED: "commented" };

/** Whether a text holds words: more than white space. */
const hasWords = (text: string): boolean => text.trim() !== "";

/** A whole number GitHub gives, or null. */
const lineOf = (value: unknown): number | null => (typeof value === "number" && Number.isSafeInteger(value) ? value : null);

/** The id of a commit node, or null. */
const oidOf = (value: unknown): string | null => (isRecord(value) && typeof value.oid === "string" ? value.oid : null);

/** Where a thread's comment stands, or null where the comment names no commit: its lines from the thread's current lines, or its original ones where the thread is outdated, none for a comment on a file, and its commit, the original one where the thread is outdated. */
function placeOf(thread: Record<string, unknown>, comment: Record<string, unknown>): CommentPlace | null {
  if (typeof thread.path !== "string") return null;
  const outdated = thread.isOutdated === true;
  const commit = outdated ? oidOf(comment.originalCommit) : (oidOf(comment.commit) ?? oidOf(comment.originalCommit));
  if (commit === null) return null;
  const last = lineOf(outdated ? thread.originalLine : thread.line);
  const first = lineOf(outdated ? thread.originalStartLine : thread.startLine) ?? last;
  const lines = thread.subjectType === "FILE" || last === null || first === null ? null : { first, last };
  return { path: thread.path, lines, side: thread.diffSide === "LEFT" ? "old" : "new", commit, outdated, resolved: thread.isResolved === true };
}

/**
 * What `gh api graphql` printed for `COMMENTS_QUERY`, read into what one
 * comments read gives, or null where it holds no answer of the query's form.
 * A node that holds no whole id, no address or no time is left out. The
 * viewer's own writing is no event. A review is an event where GitHub reads
 * it as an approval or a request for changes, or as a review's comment with
 * words, and a review's comment with no words, which holds its comments on
 * lines, is none; nor is one GitHub reads as dismissed, pending, or in a state
 * GitHub may add later. Each comment of a review thread is a comment on the
 * diff, a reply among them. The events stand in the order of GitHub's times,
 * oldest first, and of their kinds and ids where two times are one.
 */
export function commentsOf(value: unknown): CommentsRead | null {
  if (!isRecord(value) || !isRecord(value.data)) return null;
  const { viewer, repository } = value.data;
  const pullRequest = isRecord(repository) ? repository.pullRequest : undefined;
  if (!isRecord(viewer) || typeof viewer.login !== "string" || !isRecord(pullRequest) || typeof pullRequest.updatedAt !== "string") return null;
  const conversation = nodesOf(pullRequest.comments);
  const reviews = nodesOf(pullRequest.reviews);
  const threads = nodesOf(pullRequest.reviewThreads);
  if (conversation === null || reviews === null || threads === null) return null;
  const login = viewer.login;
  const comments: CommentsRead["comments"] = [];
  const add = (common: NonNullable<ReturnType<typeof commonOf>>, kind: ReadEvent["kind"], review: ReadEvent["review"], place: CommentPlace | null, hunk: string | null): void => {
    if (common.author === login) return;
    const { id, url, body, written, author, bot } = common;
    comments.push({ event: { kind, id, author, bot, review, place, url, written, words: hasWords(body) }, text: { text: body, hunk } });
  };
  for (const node of conversation) {
    const common = commonOf(node, "createdAt");
    if (common !== null) add(common, "conversation", null, null, null);
  }
  for (const node of reviews) {
    const common = commonOf(node, "submittedAt");
    const review = isRecord(node) && typeof node.state === "string" ? (REVIEWS[node.state] ?? null) : null;
    if (common === null || review === null || (review === "commented" && !hasWords(common.body))) continue;
    add(common, "review", review, null, null);
  }
  for (const thread of threads) {
    const nodes = isRecord(thread) ? nodesOf(thread.comments) : null;
    if (!isRecord(thread) || nodes === null) continue;
    for (const node of nodes) {
      const common = commonOf(node, "createdAt");
      const place = isRecord(node) ? placeOf(thread, node) : null;
      if (common === null || place === null || !isRecord(node)) continue;
      add(common, "line", null, place, typeof node.diffHunk === "string" ? node.diffHunk : null);
    }
  }
  const order: readonly ReadEvent["kind"][] = ["review", "line", "conversation"];
  comments.sort((a, b) => Date.parse(a.event.written) - Date.parse(b.event.written) || order.indexOf(a.event.kind) - order.indexOf(b.event.kind) || a.event.id - b.event.id);
  return { viewer: login, updatedAt: pullRequest.updatedAt, comments };
}

/** A call of the person's `gh api graphql` with the arguments after it, giving what it printed. It throws where the call did not end well (`github.ts#ghCall`). */
export type GraphQlCall = (args: readonly string[]) => Promise<string>;

/**
 * Reads what logins other than the viewer wrote on the pull request at the
 * address, by its number, with one call of `gh api graphql` (`commentsArgs`),
 * and gives it read (`commentsOf`). It throws where the call fails, where
 * GitHub answers with `errors`, naming the first, and where the answer holds
 * none of the query's form.
 */
export async function readComments(call: GraphQlCall, url: string, number: number): Promise<CommentsRead> {
  const printed = await call(commentsArgs(url, number));
  let value: unknown;
  try {
    value = JSON.parse(printed);
  } catch {
    value = undefined;
  }
  if (isRecord(value) && Array.isArray(value.errors) && value.errors.length > 0) {
    const [first] = value.errors;
    throw new Error(`GitHub answered the read of the comments with an error: ${isRecord(first) && typeof first.message === "string" ? first.message : JSON.stringify(first)}`);
  }
  const read = commentsOf(value);
  if (read === null) throw new Error("gh api graphql printed no comments of a pull request Owlery reads");
  return read;
}
