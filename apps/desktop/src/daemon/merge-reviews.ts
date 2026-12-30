// The reviews of a pull request whose merge the person delegated
// (`frame/design.md` *Scope* item 2 of #1359, and *Scope* item 1 of #1436):
// one more of the reads of GitHub that the watch makes for a work item's
// merge, and the close of a release for the release's merge
// (`release-merge.ts`, which `daemon-release-close.ts` calls), each for a
// merge owed on every other condition, or, for a work item's, held only on a
// needed check GitHub does not list, or on both, for a pull request in
// conflict with its base
// (`chain/pull-request.ts#mergeOwed`), in the merge's turn of the base,
// through the person's `gh`. It
// reads every review GitHub holds on the pull request, a page of
// `REVIEWS_PAGE` at a time, with `gh api graphql`, and gives whose request
// for changes stands (`shared/changes-requested.ts#changesRequested`).
// The same answer gives when the pull request's base was last changed, or when
// it was last opened again, which
// `merge-runs.ts` judges beside the workflow runs (`frame/design.md` H3 of
// #2128), so that question costs no call of its own.
// `mergeReviewsOf` reads one page's answer alone; `readMergeReviews` makes the
// calls, never throws, and stores nothing.
import { authorsSaid, changesRequested, type ReviewRead } from "../shared/changes-requested";
import { type GhRead, repositoryOf } from "./check-output";
import { timeOf } from "./head-runs";

/** How many reviews one page of the answer holds at most: GitHub's page of a connection. */
export const REVIEWS_PAGE = 100;

/** The query of the reviews read: of the pull request, `REVIEWS_PAGE` of its reviews after the cursor given, oldest first, each with GitHub's whole id, its state, its time and its author's login, and whether a page follows; and the last of the pull request's changes of base, a person's or GitHub's own once the base's branch merged, and its reopenings. It opens with `query`, holds no `mutation`, and its name tells it from Owlery's other reads of `gh api graphql`. */
export const REVIEWS_QUERY = `query MergeReviews($owner: String!, $name: String!, $number: Int!, $cursor: String) { repository(owner: $owner, name: $name) { pullRequest(number: $number) { reviews(first: ${String(REVIEWS_PAGE)}, after: $cursor) { pageInfo { hasNextPage endCursor } nodes { databaseId state submittedAt author { login } } } timelineItems(last: 1, itemTypes: [BASE_REF_CHANGED_EVENT, AUTOMATIC_BASE_CHANGE_SUCCEEDED_EVENT, REOPENED_EVENT]) { nodes { __typename ... on BaseRefChangedEvent { createdAt } ... on AutomaticBaseChangeSucceededEvent { createdAt } ... on ReopenedEvent { createdAt } } } } } }`;

/** The arguments after `gh api graphql` of the reviews read of the pull request at the address, by its number, from the page after `cursor`, or from the first where it is null: the host and the repository the address names, each a raw text, and the number as a whole number. It throws where the address names no pull request of a repository. */
export function reviewsArgs(url: string, number: number, cursor: string | null): string[] {
  const { host, owner, name } = repositoryOf(url);
  return ["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-F", `number=${String(number)}`, ...(cursor === null ? [] : ["-f", `cursor=${cursor}`]), "-f", `query=${REVIEWS_QUERY}`];
}

/** Whether no request for changes holds the merge, with `rebasedAt`, when the pull request's base was last changed, as milliseconds, only where it was and the pull request was not opened again since, and `reopenedAt`, when it was last opened again, as milliseconds, only where its base was not changed since; or that one does, with the authors whose request stands, oldest first, and the sentence of the hold; or that the read did not give the reviews, with `changes` empty and the sentence naming why. */
export type MergeReviews = { holds: false; why: null; rebasedAt?: number; reopenedAt?: number } | { holds: true; changes: (string | null)[]; why: string };

/** One page of the answer: the reviews that count on it (`changesRequested`), the cursor of the page after it, or null where none follows, and `MergeReviews`' `rebasedAt` and `reopenedAt`, each null where it has none. */
export interface ReviewsPage {
  reviews: ReviewRead[];
  next: string | null;
  rebasedAt: number | null;
  reopenedAt: number | null;
}

/** What a review says, by GitHub's state, for the two that count; every other state, a dismissed and a pending one among them, is none. */
const COUNTED: Readonly<Record<string, ReviewRead["review"]>> = { APPROVED: "approved", CHANGES_REQUESTED: "changes-requested" };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** The events of `REVIEWS_QUERY` that change a pull request's base. The other it asks for opens the pull request again, at which GitHub starts the workflows of the base that stands then. */
const REBASES: ReadonlySet<unknown> = new Set(["BaseRefChangedEvent", "AutomaticBaseChangeSucceededEvent"]);

/** When the pull request's base was last changed, where that is later than its last reopening, or when it was last opened again, where that is the later; undefined where the answer does not say. */
function baseIn(pullRequest: Record<string, unknown>): Pick<ReviewsPage, "rebasedAt" | "reopenedAt"> | undefined {
  const events = isRecord(pullRequest.timelineItems) ? pullRequest.timelineItems.nodes : undefined;
  if (!Array.isArray(events)) return undefined;
  const event = events.at(-1) as unknown;
  if (event === undefined) return { rebasedAt: null, reopenedAt: null };
  const at = isRecord(event) ? timeOf(event.createdAt) : null;
  if (!isRecord(event) || at === null) return undefined;
  if (REBASES.has(event.__typename)) return { rebasedAt: at, reopenedAt: null };
  return event.__typename === "ReopenedEvent" ? { rebasedAt: null, reopenedAt: at } : undefined;
}

/**
 * One page of what `gh api graphql` printed for `REVIEWS_QUERY`, or the
 * sentence that says why it does not read: GitHub answered with `errors`,
 * naming the first; the answer holds no reviews of a pull request; a page
 * says one follows and gives no cursor; it does not say whether the base was
 * changed; or a review that approves or
 * requests changes holds no whole id or no time. A review in any other state
 * is left out whatever it holds.
 */
export function mergeReviewsOf(value: unknown): ReviewsPage | { unread: string } {
  if (isRecord(value) && Array.isArray(value.errors) && value.errors.length > 0) {
    const [first] = value.errors;
    return { unread: `GitHub answered with an error: ${isRecord(first) && typeof first.message === "string" ? first.message : JSON.stringify(first)}` };
  }
  const data = isRecord(value) ? value.data : undefined;
  const repository = isRecord(data) ? data.repository : undefined;
  const pullRequest = isRecord(repository) ? repository.pullRequest : undefined;
  const reviews = isRecord(pullRequest) ? pullRequest.reviews : undefined;
  const info = isRecord(reviews) ? reviews.pageInfo : undefined;
  if (!isRecord(reviews) || !Array.isArray(reviews.nodes) || !isRecord(info) || typeof info.hasNextPage !== "boolean") return { unread: "gh api graphql printed no reviews of a pull request Owlery reads" };
  if (info.hasNextPage && typeof info.endCursor !== "string") return { unread: "gh api graphql printed a page of reviews that says another follows and gives no cursor" };
  const base = isRecord(pullRequest) ? baseIn(pullRequest) : undefined;
  if (base === undefined) return { unread: "the answer does not say whether the pull request's base was changed" };
  const read: ReviewRead[] = [];
  for (const node of reviews.nodes as unknown[]) {
    const review = isRecord(node) && typeof node.state === "string" ? (COUNTED[node.state] ?? null) : null;
    if (review === null || !isRecord(node)) continue;
    if (typeof node.databaseId !== "number" || !Number.isSafeInteger(node.databaseId) || typeof node.submittedAt !== "string") return { unread: "gh api graphql printed a review that approves or requests changes with no id or no time" };
    const author = isRecord(node.author) && typeof node.author.login === "string" ? node.author.login : null;
    read.push({ author, review, written: node.submittedAt, id: node.databaseId });
  }
  return { reviews: read, next: info.hasNextPage ? (info.endCursor as string) : null, ...base };
}

/** The words of a merge held because the requests of `authors` stand (`changesRequested`), after "holds the merge": who requested the changes and what releases the merge. The sentence of a work item's merge (`changesHeldSays`) and the one of a release's (`release-close.ts#closeSays`) both take them. */
export function changesStandSays(authors: readonly (string | null)[]): string {
  const [only] = authors;
  const releases = authors.length > 1 ? "each of them approves or their request is dismissed on GitHub" : only === null || only === undefined ? "the request is dismissed on GitHub" : `${only} approves or the request is dismissed on GitHub`;
  return `while the changes ${authorsSaid(authors)} requested stand: it merges once ${releases}`;
}

/** The sentence of a work item's merge held because the requests of `authors` stand (`changesRequested`), which names each of them, what releases the merge, and that "Merge" in the work item's view merges over them. */
export function changesHeldSays(authors: readonly (string | null)[]): string {
  return `Owlery holds the merge ${changesStandSays(authors)}, and "Merge" in the work item's view merges over ${authors.length > 1 ? "them" : "it"}.`;
}

/** The hold of a read that did not give the reviews, naming why. */
const unreadHold = (detail: string): MergeReviews => ({ holds: true, changes: [], why: `Owlery could not read the reviews of the pull request, so it does not merge it: ${detail.replace(/\.+$/u, "")}.` });

/**
 * Reads every review of the pull request at the address, by its number,
 * through the person's `gh`, one call of `gh api graphql` for each page, and
 * judges them (`changesRequested`). It holds the merge with
 * `changesHeldSays` where a request stands, and with a sentence naming why
 * where a call fails, a page does not read (`mergeReviewsOf`), or a page
 * gives as the next a cursor it was asked from already. Where nothing holds
 * it, it gives when the base was last changed, or when the pull request was opened again since, as the last page said it.
 */
export async function readMergeReviews(read: GhRead, url: string, number: number): Promise<MergeReviews> {
  const reviews: ReviewRead[] = [];
  const asked = new Set<string>();
  let cursor: string | null = null;
  let base: Pick<ReviewsPage, "rebasedAt" | "reopenedAt"> = { rebasedAt: null, reopenedAt: null };
  do {
    let text: string;
    try {
      text = await read("api", "graphql", reviewsArgs(url, number, cursor));
    } catch (error) {
      return unreadHold(error instanceof Error ? error.message : String(error));
    }
    let value: unknown;
    try {
      value = JSON.parse(text) as unknown;
    } catch {
      value = undefined;
    }
    const page = mergeReviewsOf(value);
    if ("unread" in page) return unreadHold(page.unread);
    reviews.push(...page.reviews);
    base = page;
    if (cursor !== null) asked.add(cursor);
    if (page.next !== null && asked.has(page.next)) return unreadHold("GitHub gave a page of reviews it had given before");
    cursor = page.next;
  } while (cursor !== null);
  const changes = changesRequested(reviews);
  const { rebasedAt, reopenedAt } = base;
  return changes.length === 0 ? { holds: false, why: null, ...(rebasedAt === null ? {} : { rebasedAt }), ...(reopenedAt === null ? {} : { reopenedAt }) } : { holds: true, changes, why: changesHeldSays(changes) };
}
