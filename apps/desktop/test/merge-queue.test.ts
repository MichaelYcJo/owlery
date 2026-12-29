// layer: logic
// Whether GitHub still has in hand a merge it took from Owlery
// (`src/daemon/merge-queue.ts`, S10 and S11 of #2016), from the answers of
// `gh api graphql` given as text, and the one call the read makes.
import { describe, expect, it } from "vitest";
import { QUEUE_QUERY, queueOf, readQueue } from "../src/daemon/merge-queue";

const URL = "https://github.com/owner/project/pull/12";
/** GitHub's answer for a pull request with the fields given over one that is open, in no queue and not set to merge by itself. */
const answer = (more: Record<string, unknown> = {}): string => JSON.stringify({ data: { repository: { pullRequest: { state: "OPEN", isInMergeQueue: false, autoMergeRequest: null, ...more } } } });

describe("whether GitHub still has a merge it took in hand (#2016, S10, S11)", () => {
  it("lets it go only where the pull request is open, in no queue and not set to merge by itself", () => {
    expect(queueOf(answer())).toEqual({ is: "let-go" });
    expect(queueOf(answer({ isInMergeQueue: true }))).toEqual({ is: "holds" });
    expect(queueOf(answer({ autoMergeRequest: { enabledAt: "2026-12-27T10:00:00Z" } }))).toEqual({ is: "holds" });
    // The queue merged it, or a person closed it, since the read of the pull request: the next read of that says so.
    for (const state of ["MERGED", "CLOSED"]) expect(queueOf(answer({ state })), state).toEqual({ is: "holds" });
  });

  it("says nothing where GitHub answers with an error, or gives no pull request or not each of the three fields", () => {
    expect(queueOf(JSON.stringify({ errors: [{ message: "Field 'isInMergeQueue' doesn't exist." }], data: null }))).toEqual({ is: "unread", why: "GitHub answered with an error: Field 'isInMergeQueue' doesn't exist" });
    const none = { is: "unread", why: "gh api graphql printed nothing Owlery reads of the pull request's merge queue" };
    for (const text of ["", "<html>", "{}", JSON.stringify({ data: { repository: { pullRequest: null } } }), answer({ state: undefined }), answer({ isInMergeQueue: null }), answer({ autoMergeRequest: undefined })]) expect(queueOf(text), text).toEqual(none);
  });

  it("makes one call, of the host, the repository and the number, that writes nothing, and gives the line of a call that fails", async () => {
    const calls: unknown[] = [];
    expect(await readQueue((group, call, args) => (calls.push([group, call, args]), Promise.resolve(answer())), URL, 12)).toEqual({ is: "let-go" });
    expect(calls).toEqual([["api", "graphql", ["--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", "number=12", "-f", `query=${QUEUE_QUERY}`]]]);
    expect(QUEUE_QUERY).toMatch(/^query MergeQueue\(/u);
    expect(QUEUE_QUERY).not.toContain("mutation");
    expect(await readQueue(() => Promise.reject(new Error("gh api exited with code 1: HTTP 502.")), URL, 12)).toEqual({ is: "unread", why: "gh api exited with code 1: HTTP 502" });
    expect(await readQueue(() => Promise.resolve(answer()), "no address", 12)).toMatchObject({ is: "unread" });
  });
});
