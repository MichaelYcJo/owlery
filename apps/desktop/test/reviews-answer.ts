// GitHub's answer to the reviews read of a merge (`src/daemon/merge-reviews.ts`),
// which the stand-ins for `gh` print and the cases of that read take: a page of
// reviews, and the last event of the pull request's base (#2128 H3).

/** The last event of a pull request's base: that a person or GitHub changed it, or that the pull request was opened again, at the time given. */
export const baseEvent = (is: "BaseRefChangedEvent" | "AutomaticBaseChangeSucceededEvent" | "ReopenedEvent", createdAt: string): Record<string, unknown> => ({ __typename: is, createdAt });

/** The answer with the review nodes given, the cursor of a next page where one is given, and the event of the base where one is given, as a value. */
export const reviewsPage = (nodes: readonly unknown[], { next = null, event }: { next?: string | null; event?: unknown } = {}) => ({
  data: { repository: { pullRequest: { reviews: { pageInfo: { hasNextPage: next !== null, endCursor: next ?? (nodes.length === 0 ? null : "last") }, nodes }, timelineItems: { nodes: event === undefined ? [] : [event] } } } },
});

/** The answer that holds a review for each login, state and minute of the hour given, on one page, of a pull request whose base was never changed. */
export const reviewsIn = (hour: string, ...reviews: readonly [string, string, number][]): string => JSON.stringify(reviewsPage(reviews.map(([login, state, minute]) => ({ databaseId: minute, state, submittedAt: `${hour}:0${String(minute)}:00Z`, author: { login } }))));
