// layer: logic
// The comment events of a followed pull request across reads, judged from
// values (`src/daemon/comment-events.ts`): which events stand after a
// comments read, the pull request with its events, the events a store of
// the same pull request carries, the person's set aside, the events a hand
// to the crafter takes and their mark once handed, the comments and failed
// checks one hand takes together (#72 H3), and how the store
// reads an event and a pull request that holds them (`src/daemon/github.ts`).
// The events read through a daemon stand in
// `daemon-pull-request-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { NOTHING_PICKED, commentEventOf, commentsAfter, commentsCarried, handPicked, handTakes, handedIn, isCommentEvent, sameComment, setAside, withComments } from "../src/daemon/comment-events";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import type { ReadEvent } from "../src/daemon/pull-request-comments";
import type { CommentEvent, FailedCheck, PullRequest } from "../src/shared/protocol-github";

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

describe("the person's hand to the crafter", () => {
  const held = { ...pullRequest, comments: [stored("review", 1), stored("line", 2, { taken: "set aside" }), stored("conversation", 3, { taken: 4 }), stored("conversation", 5, { words: false }), stored("conversation", 6)] };
  /** The texts the daemon keeps: every event's but the sixth's, a comment on the diff's with its hunk. */
  const textOf = (event: { kind: string; id: number }) => (event.id === 6 ? null : { text: `Text ${String(event.id)}.`, hunk: event.kind === "line" ? "@@ -1 +1 @@" : null });

  it("takes each named event with its text and hunk, in the pull request's order, once where it is named twice, an event set aside among them (C8, C9)", () => {
    const picked = handPicked(held, 1, [{ kind: "line", id: 2 }, { kind: "review", id: 1 }, { kind: "line", id: 2 }], textOf);
    expect(typeof picked === "string" ? picked : picked.map(({ event, comment }) => [event.kind, event.id, comment.text, comment.hunk, comment.event.place?.path ?? null])).toEqual([
      ["review", 1, "Text 1.", null, null],
      ["line", 2, "Text 2.", "@@ -1 +1 @@", "src/a.ts"],
    ]);
  });

  it("refuses an empty pick, an entry that names no event, an event the pull request does not hold, one handed already, one with no words, one whose text the daemon keeps none of, and a comment on a path a location cannot name (C9)", () => {
    expect(handPicked(held, 1, [], textOf)).toBe(NOTHING_PICKED);
    expect(handPicked(held, 1, [null as unknown as { kind: "review"; id: number }], textOf)).toBe("Name each comment to hand by its kind and its id.");
    expect(handPicked(held, 1, [{ kind: "review", id: 1 }, { kind: "review", id: 9 }], textOf)).toBe("The pull request of work item 1 holds no review 9.");
    expect(handPicked(null, 1, [{ kind: "review", id: 1 }], textOf)).toBe("The pull request of work item 1 holds no review 1.");
    expect(handPicked(held, 1, [{ kind: "conversation", id: 3 }], textOf)).toBe("The comment of the conversation 3 was handed to the crafter in batch 4 already.");
    // The window sends the empty text of a comment with no words, and the refusal is the same.
    for (const text of [undefined, ""]) expect(handPicked(held, 1, [{ kind: "conversation", id: 5, text }], textOf)).toBe("The comment of the conversation 5 holds no words to hand to the crafter.");
    expect(handPicked(held, 1, [{ kind: "conversation", id: 6 }], textOf)).toBe("Owlery keeps no text of the comment of the conversation 6, so it cannot hand it. Owlery reads the text from GitHub again at a later read of the pull request; hand it once the view shows it.");
    const spaced = { ...held, comments: [stored("line", 7, { place: { ...stored("line", 7).place!, path: "src/a b.ts" } })] };
    expect(handPicked(spaced, 1, [{ kind: "line", id: 7 }], textOf)).toBe("Owlery cannot hand the comment on the diff 7: it is on `src/a b.ts`, and a review finding's location cannot name a path that holds white space, a colon, a `#` or a backtick, or that opens with `/`.");
  });

  it("refuses the whole hand where one entry's text is no longer the one the daemon keeps, naming the comment, and takes an entry with the text it keeps and one with none, as a window of an earlier build sends (#2044 S8, S10)", () => {
    const says = "The text of the review 1 changed since the view showed it: read it, and hand it again.";
    expect(handPicked(held, 1, [{ kind: "line", id: 2, text: "Text 2." }, { kind: "review", id: 1, text: "Text 1, as it was." }], textOf)).toBe(says);
    // A text that differs by characters a person cannot see alone is another text, and an entry named twice is refused for either.
    expect(handPicked(held, 1, [{ kind: "review", id: 1, text: "Text 1.\u200B" }], textOf)).toBe(says);
    expect(handPicked(held, 1, [{ kind: "review", id: 1, text: "Text 1." }, { kind: "review", id: 1, text: "" }], textOf)).toBe(says);
    const picked = handPicked(held, 1, [{ kind: "line", id: 2, text: "Text 2." }, { kind: "review", id: 1 }], textOf);
    expect(typeof picked === "string" ? picked : picked.map(({ comment }) => comment.text)).toEqual(["Text 1.", "Text 2."]);
  });

  it("marks each named event handed in the batch, leaves the others as they were, lets go a name of an event the pull request no longer holds, and adds no events to a pull request that holds none (H5, #72 H3)", () => {
    expect(handedIn(held, [{ kind: "review", id: 1 }, { kind: "line", id: 2 }, { kind: "review", id: 9 }], 7).comments?.map(({ taken }) => taken)).toEqual([7, 7, 4, null, null]);
    expect(handedIn(pullRequest, [{ kind: "review", id: 1 }], 7)).toEqual(pullRequest);
    expect("comments" in handedIn(pullRequest, [], 7)).toBe(false);
  });
});

describe("one hand of comments and failed checks to the crafter (#72 H3)", () => {
  const failed = (name: string, more: Partial<FailedCheck> = {}): FailedCheck => ({ name, link: `${URL}/checks/${name}`, head: HEAD, since: 5, output: "kept", ...more });
  const held: PullRequest = { ...pullRequest, comments: [stored("review", 1), stored("conversation", 2)], failedChecks: [failed("build"), failed("lint", { taken: 3 })] };
  const textOf = (event: { id: number }) => ({ text: `Text ${String(event.id)}.`, hunk: null });

  it("takes the comments the entries name in the pull request's order and then the failed checks in its order, from entries in any order, and either alone", () => {
    const taken = handTakes(held, 1, [{ kind: "check", name: "build" }, { kind: "conversation", id: 2 }, { kind: "review", id: 1 }], textOf);
    expect(typeof taken === "string" ? taken : [...taken.comments.map(({ event }) => `${event.kind} ${String(event.id)}`), ...taken.checks.map(({ event }) => `check ${event.name}`)]).toEqual(["review 1", "conversation 2", "check build"]);
    expect(handTakes(held, 1, [{ kind: "check", name: "build" }], textOf)).toEqual({ comments: [], checks: [{ event: failed("build"), check: { check: { name: "build", head: HEAD, link: `${URL}/checks/build` } } }] });
    const comments = handTakes(held, 1, [{ kind: "review", id: 1 }], textOf);
    expect(typeof comments === "string" ? comments : [comments.comments.length, comments.checks.length]).toEqual([1, 0]);
  });

  it("refuses a hand that names nothing with the sentence that asks for a pick of either, and a hand whose comment or check is refused with that refusal, taking nothing", () => {
    expect(NOTHING_PICKED).toBe("Pick at least one comment or failed check to hand to the crafter.");
    expect(handTakes(held, 1, [], textOf)).toBe(NOTHING_PICKED);
    expect(handTakes(held, 1, [{ kind: "check", name: "build" }, { kind: "review", id: 9 }], textOf)).toBe("The pull request of work item 1 holds no review 9.");
    expect(handTakes(held, 1, [{ kind: "review", id: 1 }, { kind: "check", name: "lint" }], textOf)).toBe('The check "lint" was handed to the crafter in batch 3 already.');
    expect(handTakes(held, 1, [null], textOf)).toBe("Name each comment to hand by its kind and its id.");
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
