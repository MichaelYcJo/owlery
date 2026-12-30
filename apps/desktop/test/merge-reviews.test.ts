// layer: logic
// The reviews read of a merge the person delegated
// (`src/daemon/merge-reviews.ts`, *Scope* item 2 of #1359): the reading of one
// page of GitHub's answer, the sentence of the hold, and the calls of the
// person's `gh api graphql`, a page at a time, given here as a function that
// answers each call from a list and notes it, so no case starts a command.
import { describe, expect, it } from "vitest";
import type { GhRead } from "../src/daemon/check-output";
import { changesHeldSays, mergeReviewsOf, readMergeReviews, REVIEWS_QUERY, reviewsArgs } from "../src/daemon/merge-reviews";
import { baseEvent, reviewsPage } from "./reviews-answer";

const URL = "https://github.com/owner/project/pull/12";

/** A review node as GitHub's answer gives it, by the login given, or with no author where it is null. */
const node = (login: string | null, state: string, minute: number, id = minute) => ({ databaseId: id, state, submittedAt: `2026-12-17T10:${String(minute).padStart(2, "0")}:00Z`, author: login === null ? null : { login } });

/** An answer of the query holding the nodes given, with the cursor of a next page and the last event of the pull request's base where they are given. */
const page = (nodes: unknown[], next: string | null = null, event?: unknown) => reviewsPage(nodes, { next, event });

/** A `gh` that gives each answer in turn, or throws one that is an `Error`, and notes each call. */
function gh(...answers: unknown[]): GhRead & { calls: string[][] } {
  const calls: string[][] = [];
  const read = async (group: string, call: string, args: readonly string[]): Promise<string> => {
    calls.push([group, call, ...args]);
    const answer = answers[calls.length - 1];
    if (answer instanceof Error) throw answer;
    return typeof answer === "string" ? answer : JSON.stringify(answer);
  };
  return Object.assign(read as GhRead, { calls });
}

const held = (detail: string) => ({ holds: true, changes: [], why: `Owlery could not read the reviews of the pull request, so it does not merge it: ${detail}.` });

describe("one page of the reviews read", () => {
  it("reads each review that approves or requests changes, with its login, or none where GitHub gives no author, and the cursor of the next page, and leaves out a review in any other state whatever it holds", () => {
    expect(mergeReviewsOf(page([node("dana", "CHANGES_REQUESTED", 1), node(null, "APPROVED", 2), { state: "DISMISSED" }, { state: "PENDING", databaseId: 9, submittedAt: null }, node("lee", "COMMENTED", 3)], "c1"))).toEqual({
      reviews: [
        { author: "dana", review: "changes-requested", written: "2026-12-17T10:01:00Z", id: 1 },
        { author: null, review: "approved", written: "2026-12-17T10:02:00Z", id: 2 },
      ],
      next: "c1",
      rebasedAt: null,
      reopenedAt: null,
    });
    expect(mergeReviewsOf(page([]))).toEqual({ reviews: [], next: null, rebasedAt: null, reopenedAt: null });
  });

  it("gives when the base was last changed, by a person or by GitHub, and where the pull request was opened again since, when that was and no change of base, and does not read an answer that does not say (#2128 H3, A27)", () => {
    const at = "2026-12-30T12:00:00Z";
    for (const [event, rebasedAt, reopenedAt] of [["BaseRefChangedEvent", Date.parse(at), null], ["AutomaticBaseChangeSucceededEvent", Date.parse(at), null], ["ReopenedEvent", null, Date.parse(at)]] as const) expect(mergeReviewsOf(page([], null, baseEvent(event, at))), event).toMatchObject({ rebasedAt, reopenedAt });
    const without = { data: { repository: { pullRequest: { reviews: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [] } } } } };
    for (const bad of [without, page([], null, null), page([], null, baseEvent("BaseRefChangedEvent", "soon")), page([], null, baseEvent("ReopenedEvent", "soon")), page([], null, { __typename: "ClosedEvent", createdAt: at })]) expect(mergeReviewsOf(bad), JSON.stringify(bad)).toEqual({ unread: "the answer does not say whether the pull request's base was changed" });
  });

  it("does not read an answer with GitHub's errors, naming the first, nor one with no reviews of a pull request, a next page with no cursor, or a counted review with no id or no time", () => {
    expect(mergeReviewsOf({ errors: [{ message: "Could not resolve to a PullRequest with the number of 12." }] })).toEqual({ unread: "GitHub answered with an error: Could not resolve to a PullRequest with the number of 12." });
    for (const value of [undefined, null, "text", {}, { data: { repository: { pullRequest: null } } }, { data: { repository: { pullRequest: { reviews: { nodes: [] } } } } }]) {
      expect(mergeReviewsOf(value), JSON.stringify(value)).toEqual({ unread: "gh api graphql printed no reviews of a pull request Owlery reads" });
    }
    expect(mergeReviewsOf({ data: { repository: { pullRequest: { reviews: { pageInfo: { hasNextPage: true, endCursor: null }, nodes: [] } } } } })).toEqual({ unread: "gh api graphql printed a page of reviews that says another follows and gives no cursor" });
    for (const bad of [{ ...node("dana", "APPROVED", 1), databaseId: "1" }, { ...node("dana", "CHANGES_REQUESTED", 1), submittedAt: null }]) {
      expect(mergeReviewsOf(page([bad])), JSON.stringify(bad)).toEqual({ unread: "gh api graphql printed a review that approves or requests changes with no id or no time" });
    }
  });
});

describe("the sentence of a merge held on requests for changes", () => {
  it("names each author and what releases the merge, and says that Merge in the view merges over it (S1, S6)", () => {
    expect(changesHeldSays(["dana"])).toBe('Owlery holds the merge while the changes dana requested stand: it merges once dana approves or the request is dismissed on GitHub, and "Merge" in the work item\'s view merges over it.');
    expect(changesHeldSays(["dana", "lee", null])).toBe('Owlery holds the merge while the changes dana, lee and a deleted account requested stand: it merges once each of them approves or their request is dismissed on GitHub, and "Merge" in the work item\'s view merges over them.');
    expect(changesHeldSays([null])).toBe('Owlery holds the merge while the changes a deleted account requested stand: it merges once the request is dismissed on GitHub, and "Merge" in the work item\'s view merges over it.');
  });
});

describe("the reviews read through the person's gh", () => {
  it("asks the reviews of the pull request the address names, by its number, with its host, and holds nothing where no request stands (S2, S13)", async () => {
    const read = gh(page([node("dana", "CHANGES_REQUESTED", 1), node("dana", "APPROVED", 2)]));
    expect(await readMergeReviews(read, URL, 12)).toEqual({ holds: false, why: null });
    expect(read.calls).toEqual([["api", "graphql", "--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", "number=12", "-f", `query=${REVIEWS_QUERY}`]]);
    expect(REVIEWS_QUERY.startsWith("query MergeReviews(")).toBe(true);
    expect(REVIEWS_QUERY).not.toContain("mutation");
  });

  it("holds the merge, naming the authors whose request stands oldest first, where a request stands, a later comment of its author kept (S1, S4, S5)", async () => {
    expect(await readMergeReviews(gh(page([node("lee", "CHANGES_REQUESTED", 2), node("dana", "CHANGES_REQUESTED", 1), node("dana", "COMMENTED", 3)])), URL, 12)).toEqual({ holds: true, changes: ["dana", "lee"], why: changesHeldSays(["dana", "lee"]) });
  });

  it("gives beside no standing request when the base was last changed or the pull request opened again, as the last page says it, and asks for it in the call of the reviews (#2128 H3)", async () => {
    const event = baseEvent("BaseRefChangedEvent", "2026-12-30T12:00:00Z");
    const read = gh(page([node("dana", "APPROVED", 1)], "c1"), page([], null, event));
    expect(await readMergeReviews(read, URL, 12)).toEqual({ holds: false, why: null, rebasedAt: Date.parse("2026-12-30T12:00:00Z") });
    expect(read.calls).toHaveLength(2);
    expect(await readMergeReviews(gh(page([], null, baseEvent("ReopenedEvent", "2026-12-30T12:00:00Z"))), URL, 12)).toEqual({ holds: false, why: null, reopenedAt: Date.parse("2026-12-30T12:00:00Z") });
    expect(REVIEWS_QUERY).toContain("timelineItems(last: 1, itemTypes: [BASE_REF_CHANGED_EVENT, AUTOMATIC_BASE_CHANGE_SUCCEEDED_EVENT, REOPENED_EVENT])");
  });

  it("releases the merge over a request GitHub reads as dismissed (S3)", async () => {
    expect(await readMergeReviews(gh(page([node("dana", "DISMISSED", 1)])), URL, 12)).toEqual({ holds: false, why: null });
  });

  it("reads every page, asking each after the cursor the page before gave, so a request on a page before the newest holds, and a later page's approval releases one (S9)", async () => {
    const read = gh(page([node("dana", "CHANGES_REQUESTED", 1), node("lee", "CHANGES_REQUESTED", 2)], "c1"), page([node("kim", "COMMENTED", 3)], "c2"), page([node("lee", "APPROVED", 4)]));
    expect(await readMergeReviews(read, URL, 12)).toEqual({ holds: true, changes: ["dana"], why: changesHeldSays(["dana"]) });
    expect(read.calls.map((call) => call.filter((arg) => arg.startsWith("cursor=")))).toEqual([[], ["cursor=c1"], ["cursor=c2"]]);
    expect(reviewsArgs(URL, 12, "c1")).toEqual(["--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", "number=12", "-f", "cursor=c1", "-f", `query=${REVIEWS_QUERY}`]);
  });

  it("holds the merge with a sentence naming the failure where a call fails, a page does not read, a page gives a cursor asked before, or the address names no pull request, and stops at the first (S8)", async () => {
    expect(await readMergeReviews(gh(new Error("gh api graphql exited with code 1: HTTP 502.")), URL, 12)).toEqual(held("gh api graphql exited with code 1: HTTP 502"));
    expect(await readMergeReviews(gh("<html>"), URL, 12)).toEqual(held("gh api graphql printed no reviews of a pull request Owlery reads"));
    const stuck = gh(page([], "c1"), page([], "c1"), page([]));
    expect(await readMergeReviews(stuck, URL, 12)).toEqual(held("GitHub gave a page of reviews it had given before"));
    expect(stuck.calls).toHaveLength(2);
    const failed = gh(page([node("dana", "APPROVED", 1)], "c1"), new Error("gh api graphql exited with code 1"));
    expect(await readMergeReviews(failed, URL, 12)).toEqual(held("gh api graphql exited with code 1"));
    const nowhere = gh(page([]));
    expect(await readMergeReviews(nowhere, "https://github.com/owner/project", 12)).toEqual(held("the address https://github.com/owner/project names no pull request of a repository"));
    expect(nowhere.calls).toEqual([]);
  });
});
