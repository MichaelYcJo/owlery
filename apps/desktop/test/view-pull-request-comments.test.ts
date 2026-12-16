// layer: logic
// What a work item's view shows of what logins other than the person's own
// wrote on its pull request (`src/renderer/view/pull-request-comments.ts`,
// `frame/design.md` C6 and C8 of #71): the people's rows and the bots', each
// with its author, what it is, its place, its age, its address, its text and
// what the person did with it, the sentence of the read of the texts, the
// pick of each check that failed at the pull request's head (#72 W1), and the
// picks a press of "Hand to the crafter" or "Set aside" sends.
import { describe, expect, it } from "vitest";
import { actsOf, commentsFacts, type CommentTextsRead, NO_WORDS, pickedEvents, placeLabel, TEXT_NOT_KEPT, TEXTS_READING } from "../src/renderer/view/pull-request-comments";
import type { CommentEvent, CommentPlace, FailedCheck, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { HOUR, LOGIN, MINUTE, NOW } from "./view-fixtures";

const WRITTEN = "2026-12-15T09:00:00Z";
const AT = Date.parse(WRITTEN);
const PLACE: CommentPlace = { path: "src/login.ts", lines: { first: 3, last: 4 }, side: "new", commit: "3f2a9c1".padEnd(40, "0"), outdated: false, resolved: false };
const event = (kind: CommentEvent["kind"], id: number, fields: Partial<CommentEvent> = {}): CommentEvent => ({ kind, id, author: "dana", bot: false, review: null, place: null, url: `https://github.com/o/r/pull/12#${kind}-${String(id)}`, written: WRITTEN, since: NOW, words: true, taken: null, ...fields });
const pullRequest: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "3f2a9c1", pushed: "3f2a9c1", checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };
const withComments = (comments: CommentEvent[] | undefined): WorkItem => ({ ...LOGIN, pullRequest: comments === undefined ? pullRequest : { ...pullRequest, comments } });

const REQUEST = event("review", 1, { review: "changes-requested", written: "2026-12-15T08:00:00Z" });
const LINES = event("line", 2, { place: PLACE });
const BOT = event("conversation", 3, { author: "review-bot", bot: true });
const TALK = event("conversation", 4, { author: null, taken: "set aside" });
const FILE = event("line", 5, { place: { ...PLACE, lines: null }, taken: 2 });
const APPROVAL = event("review", 6, { review: "approved", words: false });
const ALL = [REQUEST, LINES, BOT, TALK, FILE, APPROVAL];
const TEXTS: CommentTextsRead = { workItemId: LOGIN.id, texts: [{ kind: "review", id: 1, text: "Please keep the query string.\n\nSee the redirect." }, { kind: "line", id: 2, text: "This drops it." }, { kind: "conversation", id: 3, text: "Coverage fell by 0.2%." }, { kind: "conversation", id: 4, text: "Looks close." }] };

describe("commentsFacts", () => {
  it("lists the people's events and then the bots', each oldest first as the pull request holds them, with its author, what it is, its place, its age from GitHub's time, its address, its text whole and what the person did with it", () => {
    const facts = commentsFacts(withComments(ALL), TEXTS, AT + 2 * HOUR);
    expect(facts?.people.map(({ key, author, what, age, text, state, pickable }) => ({ key, author, what, age, text, state, pickable }))).toEqual([
      { key: "review:1", author: "dana", what: "requested changes", age: "3 h", text: "Please keep the query string.\n\nSee the redirect.", state: "", pickable: true },
      { key: "line:2", author: "dana", what: "commented on lines", age: "2 h", text: "This drops it.", state: "", pickable: true },
      { key: "conversation:4", author: "A deleted account", what: "commented", age: "2 h", text: "Looks close.", state: "Set aside", pickable: true },
      { key: "line:5", author: "dana", what: "commented on a file", age: "2 h", text: TEXT_NOT_KEPT, state: "Handed in batch 2", pickable: false },
      { key: "review:6", author: "dana", what: "approved", age: "2 h", text: NO_WORDS, state: "", pickable: true },
    ]);
    expect(facts?.bots.map(({ key, author, text }) => ({ key, author, text }))).toEqual([{ key: "conversation:3", author: "review-bot", text: "Coverage fell by 0.2%." }]);
    expect(facts?.people[1]).toMatchObject({ event: { kind: "line", id: 2 }, url: LINES.url, place: { label: "src/login.ts:3-4", title: "Open src/login.ts:3-4 in the Changes tab", opens: PLACE } });
    expect([facts?.people[0]?.place, facts?.people[3]?.place?.label]).toEqual([null, "src/login.ts"]);
    expect(facts?.says).toBe("");
    expect(commentsFacts(withComments([event("review", 7, { review: "commented" })]), TEXTS, NOW)?.people[0]?.what).toBe("reviewed");
  });

  it("says it is reading the texts until the window holds an answer of this work item's, and the daemon's refusal in its words in place of them", () => {
    const reading = commentsFacts(withComments([REQUEST, APPROVAL]), null, NOW);
    expect([reading?.says, reading?.people.map(({ text }) => text)]).toEqual([TEXTS_READING, ["", NO_WORDS]]);
    expect(commentsFacts(withComments([REQUEST]), { ...TEXTS, workItemId: LOGIN.id + 1 }, NOW)?.says).toBe(TEXTS_READING);
    const refused = commentsFacts(withComments([REQUEST]), { workItemId: LOGIN.id, refusal: "The daemon does not know this request." }, NOW);
    expect([refused?.says, refused?.people[0]?.text]).toEqual(["The daemon does not know this request.", ""]);
  });

  it("shows nothing for a work item with no pull request, a pull request with no event, and one a daemon of an earlier build sent", () => {
    expect([commentsFacts(LOGIN, TEXTS, NOW), commentsFacts(withComments([]), TEXTS, NOW), commentsFacts(withComments(undefined), TEXTS, NOW)]).toEqual([null, null, null]);
  });

  it("offers each check that failed at the pull request's head a pick, in the order the pull request lists them, says a handed one's batch with no pick, lists none of another head, and stands with checks alone, reading no text (#72 W1)", () => {
    const failed = (name: string, more: Partial<FailedCheck> = {}): FailedCheck => ({ name, link: null, head: pullRequest.head, since: NOW, output: "kept", ...more });
    const failedChecks = [failed("build"), failed("lint", { taken: 3 }), failed("records", { output: "none", taken: null }), failed("docs", { head: "0d1e2f3" })];
    const facts = commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, failedChecks } }, null, NOW);
    expect(facts).toEqual({ people: [], bots: [], says: "", checks: [
      { key: "check:build", check: { kind: "check", name: "build" }, name: "build", state: "", pickable: true },
      { key: "check:lint", check: { kind: "check", name: "lint" }, name: "lint", state: "Handed in batch 3", pickable: false },
      { key: "check:records", check: { kind: "check", name: "records" }, name: "records", state: "", pickable: true },
    ] });
    const both = commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, comments: [REQUEST], failedChecks } }, TEXTS, NOW);
    expect([both?.people.length, both?.checks.length, both?.says]).toEqual([1, 3, ""]);
    expect(commentsFacts(withComments(ALL), TEXTS, NOW)?.checks).toEqual([]);
    // "Set aside" stands where an event stands, and "Hand to the crafter" wherever the part does, since a failed check is not set aside.
    expect([facts && actsOf(facts), both && actsOf(both), actsOf(commentsFacts(withComments([BOT]), TEXTS, NOW)!)]).toEqual([["hand"], ["hand", "set-aside"], ["hand", "set-aside"]]);
    expect(commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, failedChecks: [failed("docs", { head: "0d1e2f3" })] } }, null, NOW)).toBeNull();
  });
});

describe("placeLabel", () => {
  it("names a comment's place as a location names it: the path and its lines, one line alone, and the path of a comment on a file with no line", () => {
    expect([placeLabel(PLACE), placeLabel({ ...PLACE, lines: { first: 7, last: 7 } }), placeLabel({ ...PLACE, lines: null })]).toEqual(["src/login.ts:3-4", "src/login.ts:7", "src/login.ts"]);
  });
});

describe("pickedEvents", () => {
  it("sends the picks of events the person can pick, in the rows' order, and lets go a pick of an event handed since or no longer held", () => {
    const facts = commentsFacts(withComments(ALL), TEXTS, NOW + MINUTE);
    expect(facts && pickedEvents(facts, new Set(["conversation:3", "line:5", "review:1", "review:99"]))).toEqual([{ kind: "review", id: 1 }, { kind: "conversation", id: 3 }]);
  });

  it("sends the picked failed checks after the picked comments, and lets go a pick of a check handed since or no longer failed (#72 W1)", () => {
    const failedChecks: FailedCheck[] = [{ name: "build", link: null, head: pullRequest.head, since: NOW, output: "kept" }, { name: "lint", link: null, head: pullRequest.head, since: NOW, output: "none", taken: 2 }];
    const facts = commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, comments: ALL, failedChecks } }, TEXTS, NOW);
    expect(facts && pickedEvents(facts, new Set(["check:build", "check:lint", "check:gone", "review:1"]))).toEqual([{ kind: "review", id: 1 }, { kind: "check", name: "build" }]);
  });
});
