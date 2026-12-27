// Which requests for changes stand on a pull request (`frame/design.md` H3 of
// #1359), from its reviews alone, as GitHub reads a reviewer's standing
// opinion: the daemon's hold of a merge the person delegated, a work item's
// and a release's into its default branch, reads it over the reviews it
// reads in the merge's turn (`daemon/merge-reviews.ts`), and
// the window's "Merge" button over the review events the comments read
// stored (`protocol-github.ts#CommentEvent`), so the two give one answer.

/** A review as the rule reads it: its author's login, or null where GitHub gives none, as for a deleted account; what it says, `approved` and `changes-requested` being the two that count; GitHub's time of it in ISO 8601; and GitHub's whole id of it. A comment event (`protocol-github.ts#CommentEvent`) is one. */
export interface ReviewRead {
  author: string | null;
  review: string | null;
  written: string;
  id: number;
}

/** What a review says that counts as its author's opinion: an approval and a request for changes. A review that comments, a pending one, a dismissed one and a state GitHub may add later count as none. */
const OPINIONS: ReadonlySet<unknown> = new Set(["approved", "changes-requested"]);

/** Whether review `a` comes after review `b`: by GitHub's time, then by GitHub's id where two times are one. */
const later = (a: ReviewRead, b: ReviewRead): boolean => {
  const by = Date.parse(a.written) - Date.parse(b.written);
  return by > 0 || (!(by < 0) && a.id > b.id);
};

/**
 * The authors whose request for changes stands, oldest first by the time of
 * that request, then by its id. A review counts where it approves or
 * requests changes, and every other review counts as none. Each login's
 * latest review that counts is its standing opinion, and its request stands
 * where that opinion requests changes, so a later approval takes it away, a
 * later review that only comments does not, and a dismissal, which GitHub
 * reads as a review in another state, leaves the login's opinion at its
 * review before. A review GitHub gives no login for is an author of its own,
 * so only its dismissal takes its request away. Every login counts, a bot's
 * and the person's own among them.
 */
export function changesRequested(reviews: readonly ReviewRead[]): (string | null)[] {
  const standing = new Map<string | number, ReviewRead>();
  for (const review of reviews) {
    if (!OPINIONS.has(review.review)) continue;
    const key = review.author ?? review.id;
    const kept = standing.get(key);
    if (kept === undefined || later(review, kept)) standing.set(key, review);
  }
  const requests = [...standing.values()].filter((review) => review.review === "changes-requested");
  requests.sort((a, b) => (later(a, b) ? 1 : later(b, a) ? -1 : 0));
  return requests.map((review) => review.author);
}

/** The words that name an author whose request stands where GitHub gives no login, as for a deleted account. */
export const NO_LOGIN = "a deleted account";

/** The authors given, in their order, as one phrase: "dana", "dana and lee" or "dana, lee and kim", an author with no login named `NO_LOGIN`. */
export function authorsSaid(authors: readonly (string | null)[]): string {
  const names = authors.map((author) => author ?? NO_LOGIN);
  const last = names.at(-1) ?? "";
  return names.length < 2 ? last : `${names.slice(0, -1).join(", ")} and ${last}`;
}

/**
 * What the line's second row says, and the notification of a request a bot wrote
 * (`merge-left.ts#mergeLeftNotifications`), where the merge the person delegated waits
 * for changes a reviewer requested (`changes`), `authors` being the logins
 * its pull request names (`PullRequest.changesHold`), oldest first: the
 * oldest request's author and how many more people requested, as in "The
 * merge waits for the changes dana requested (and 2 more people)". An
 * author GitHub gives none for counts as one person, and is named "a deleted
 * account" (`NO_LOGIN`).
 */
export function changesSays(authors: readonly (string | null)[]): string {
  const first = authors[0] ?? null;
  const others = new Set(authors.filter((author) => author !== first)).size;
  return `The merge waits for the changes ${first ?? NO_LOGIN} requested${others > 0 ? ` (and ${String(others)} more ${others === 1 ? "person" : "people"})` : ""}`;
}
