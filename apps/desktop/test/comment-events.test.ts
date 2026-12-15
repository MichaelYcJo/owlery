// layer: logic
// The comment events of a followed pull request across reads, judged from
// values (`src/daemon/comment-events.ts`): which events stand after a
// comments read, the pull request with its events, the events a store of
// the same pull request carries, the person's set aside, and how the store
// reads an event and a pull request that holds them (`src/daemon/github.ts`).
// The events read through a daemon stand in
// `daemon-pull-request-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { commentEventOf, commentsAfter, commentsCarried, isCommentEvent, sameComment, setAside, withComments } from "../src/daemon/comment-events";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import type { ReadEvent } from "../src/daemon/pull-request-comments";
import type { CommentEvent, PullRequest } from "../src/shared/protocol-github";

const URL = "https://github.com/owner/project/pull/1";
const HEAD = "a".repeat(40);

/** An event as a read gives it. */
const read = (kind: ReadEvent["kind"], id: number, more: Partial<ReadEvent> = {}): ReadEvent => ({ kind, id, author: "lee", bot: false, review: kind === "review" ? "changes-requested" : null, place: kind === "line" ? { path: "src/a.ts", lines: { first: 4, last: 6 }, side: "new", commit: HEAD, outdated: false, resolved: false } : null, url: `${URL}#${kind}-${String(id)}`, written: "2026-12-16T09:00:00Z", words: true, ...more });
/** An event as the daemon stores it. */
const stored = (kind: ReadEvent["kind"], id: number, more: Partial<CommentEvent> = {}): CommentEvent => ({ ...read(kind, id), since: 5, taken: null, ...more });
const pullRequest: PullRequest = { number: 1, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: "none", list: [], listCount: 0, readAt: 9, failure: null };

describe("which events stand after a comments read", () => {
  it("makes a new event of each the read gives at the read's time with nothing taken, and keeps a stored one's since and taken while it takes what the read gives of it (C1, C10)", () => {
    const after = commentsAfter([read("review", 1, { review: "approved" }), read("line", 2, { place: { ...read("line", 2).place!, resolved: true } }), read("conversation", 3)], [stored("review", 1, { taken: "set aside" }), stored("line", 2, { since: 4, taken: 7 })], 9);
    expect(after).toEqual([
      { ...read("review", 1, { review: "approved" }), since: 5, taken: "set aside" },
      { ...read("line", 2, { place: { ...read("line", 2).place!, resolved: true } }), since: 4, taken: 7 },
      { ...read("conversation", 3), since: 9, taken: null },
    ]);
  });

  it("lets a stored event go that the read no longer gives, and tells two events apart by their kind as well as their id (C10)", () => {
    expect(commentsAfter([read("conversation", 2)], [stored("review", 1), stored("line", 2, { since: 3 })], 9)).toEqual([{ ...read("conversation", 2), since: 9, taken: null }]);
    expect(commentsAfter([], [stored("review", 1)], 9)).toEqual([]);
    expect(sameComment({ kind: "line", id: 2 }, { kind: "line", id: 2 })).toBe(true);
    expect(sameComment({ kind: "line", id: 2 }, { kind: "review", id: 2 })).toBe(false);
  });
});

describe("the pull request with its events", () => {
  it("holds the events given, and no field where none is given, as a store of an earlier build holds none", () => {
    expect(withComments(pullRequest, [stored("review", 1)])).toEqual({ ...pullRequest, comments: [stored("review", 1)] });
    expect("comments" in withComments({ ...pullRequest, comments: [stored("review", 1)] }, [])).toBe(false);
  });

  it("carries the stored events into a store of the same pull request, and none into another's or where none were stored (C11)", () => {
    const held = { ...pullRequest, comments: [stored("review", 1, { taken: "set aside" })] };
    expect(commentsCarried(held, URL)).toEqual({ comments: held.comments });
    expect(commentsCarried(held, "https://github.com/owner/project/pull/2")).toEqual({});
    expect(commentsCarried(pullRequest, URL)).toEqual({});
    expect(commentsCarried(null, URL)).toEqual({});
    expect(commentsCarried(undefined, URL)).toEqual({});
  });
});

describe("the person's set aside", () => {
  const held = { ...pullRequest, comments: [stored("review", 1), stored("line", 2, { taken: "set aside" }), stored("conversation", 3, { taken: 4 }), stored("conversation", 5)] };

  it("sets each named open event aside, leaves an event already set aside so, and leaves the others as they were (C8)", () => {
    expect(setAside(held, 1, [{ kind: "review", id: 1 }, { kind: "line", id: 2 }])).toEqual({ ...held, comments: [stored("review", 1, { taken: "set aside" }), stored("line", 2, { taken: "set aside" }), stored("conversation", 3, { taken: 4 }), stored("conversation", 5)] });
  });

  it("refuses an empty list, an event the pull request does not hold, an event handed to the crafter and an entry that names no event, setting nothing aside (H3)", () => {
    expect(setAside(held, 1, [])).toBe("Name at least one comment to set aside.");
    expect(setAside(held, 1, [{ kind: "review", id: 5 }])).toBe("The pull request of work item 1 holds no review 5.");
    expect(setAside(held, 1, [{ kind: "review", id: 1 }, { kind: "line", id: 9 }])).toBe("The pull request of work item 1 holds no comment on the diff 9.");
    expect(setAside(null, 1, [{ kind: "conversation", id: 3 }])).toBe("The pull request of work item 1 holds no comment of the conversation 3.");
    expect(setAside(held, 1, [{ kind: "conversation", id: 3 }])).toBe("The comment of the conversation 3 was handed to the crafter in batch 4, so it is not set aside.");
    expect(setAside(held, 1, [null as unknown as { kind: "review"; id: number }])).toBe("Name each comment to set aside by its kind and its id.");
    expect(held.comments.map(({ taken }) => taken)).toEqual([null, "set aside", 4, null]);
  });
});

describe("an event and a pull request as the store reads them", () => {
  it("reads an event with its fields, copies only those, and refuses one whose field is of another kind", () => {
    for (const good of [stored("review", 1), stored("line", 2, { taken: 3, author: null, bot: true }), stored("line", 3, { place: { ...read("line", 3).place!, lines: null, side: "old" } }), stored("conversation", 4, { taken: "set aside", words: false })]) expect(isCommentEvent(good), JSON.stringify(good)).toBe(true);
    expect(commentEventOf({ ...stored("line", 2), extra: 1, place: { ...read("line", 2).place!, extra: 2 } } as unknown as CommentEvent)).toEqual(stored("line", 2));
    const line = stored("line", 2);
    for (const wrong of [null, [], { ...line, kind: "issue" }, { ...line, id: 1.5 }, { ...line, author: 1 }, { ...line, bot: "no" }, { ...line, review: "rejected" }, { ...line, place: { ...line.place, side: "left" } }, { ...line, place: { ...line.place, lines: { first: 1 } } }, { ...line, place: { ...line.place, resolved: undefined } }, { ...line, url: null }, { ...line, written: 1 }, { ...line, since: "5" }, { ...line, words: 1 }, { ...line, taken: "handed" }, { ...line, taken: 1.5 }]) expect(isCommentEvent(wrong), JSON.stringify(wrong)).toBe(false);
  });

  it("keeps a stored pull request's events at its load, reads one with none as before, and refuses one whose events do not read (C11, C15)", () => {
    const withEvents = { ...pullRequest, comments: [stored("review", 1), stored("line", 2)] };
    expect(isPullRequest(withEvents)).toBe(true);
    expect(pullRequestOf({ ...withEvents, comments: [{ ...stored("review", 1), extra: 1 } as CommentEvent, stored("line", 2)] })).toEqual(withEvents);
    expect(isPullRequest(pullRequest)).toBe(true);
    expect("comments" in pullRequestOf(pullRequest)).toBe(false);
    expect(isPullRequest({ ...pullRequest, comments: [{ kind: "review" }] })).toBe(false);
    expect(isPullRequest({ ...pullRequest, comments: "none" })).toBe(false);
  });
});
