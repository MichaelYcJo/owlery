// layer: logic
// What a work item's view shows of what logins other than the person's own
// wrote on its pull request (`src/renderer/view/pull-request-comments.ts`,
// `frame/design.md` C6 and C8 of #71): the people's rows and the bots', each
// with its author, what it is, its place, its age, its address, its text and
// what the person did with it, the sentence of the read of the texts, the
// pick of each check that failed at the pull request's head (#72 W1), the
// picks that stand on the rows, and what a press of "Hand to the crafter" or
// "Set aside" sends (#2044).
import { describe, expect, it } from "vitest";
import { batchRecordText } from "../src/daemon/comment-batch";
import { actsOf, commentsFacts, type CommentTextsRead, editedSays, handCarries, NO_WORDS, picksStanding, placeLabel, setAsideTakes, TEXT_NOT_KEPT, TEXTS_READING } from "../src/renderer/view/pull-request-comments";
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

  it("shows a text and a failed check's name with a sign in the place of what a person cannot see, the same as the batch's record gives the crafter of the same text, and hands both as the daemon sent them (#2044 S1, S4)", () => {
    const raw = "Rename it.\u{E0072}\u{E006D}\r\nThe\u202E rest\u200B stays.";
    const name = "bu\u{E0072}ild";
    const failedChecks: FailedCheck[] = [{ name, link: null, head: pullRequest.head, since: NOW, output: "kept" }];
    const facts = commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, comments: [REQUEST, BOT], failedChecks } }, { workItemId: LOGIN.id, texts: [{ kind: "review", id: 1, text: raw }, { kind: "conversation", id: 3, text: raw }] }, NOW);
    const shown = "Rename it.⟨U+E0072 and 1 more⟩\nThe⟨U+202E⟩ rest⟨U+200B⟩ stays.";
    expect([facts?.people[0], facts?.bots[0]].map((row) => [row?.text, row?.given])).toEqual([[shown, raw], [shown, raw]]);
    expect(facts?.checks[0]).toMatchObject({ key: `check:${name}`, check: { kind: "check", name }, name: "bu⟨U+E0072⟩ild" });
    // A hand sends the text and the name as the daemon sent them, which is what the daemon compares them with.
    expect(handCarries(facts!, new Map([["review:1", raw], [`check:${name}`, null]]))).toEqual([{ kind: "review", id: 1, text: raw }, { kind: "check", name }]);
    const record = batchRecordText({ workItem: "1-login", batch: 1, sent: "2026-12-15", head: "a".repeat(40), comments: [{ event: REQUEST, text: raw, hunk: null }, { check: { name, head: "a".repeat(40), link: null } }] });
    expect(record).toContain(`\`\`\`text\n${facts?.people[0]?.text ?? "none"}\n\`\`\``);
    expect(record).toContain(`The check \`${facts?.checks[0]?.name ?? "none"}\` failed`);
  });

  it("shows an emoji, and a word of a script written with joiners, as they are (#2044 S2)", () => {
    const text = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467} \u2764\uFE0F \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0645\u3000\u0915\u094D\u200D\u0937";
    expect(commentsFacts(withComments([REQUEST]), { workItemId: LOGIN.id, texts: [{ kind: "review", id: 1, text }] }, NOW)?.people[0]?.text).toBe(text);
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

/** The picks of the keys given, each comment's made on the text `TEXTS` holds of it. */
const picksOf = (...keys: string[]): Map<string, string | null> => new Map(keys.map((key) => [key, TEXTS.texts.find(({ kind, id }) => `${kind}:${String(id)}` === key)?.text ?? null]));

describe("the picks that stand on the rows", () => {
  const facts = commentsFacts(withComments(ALL), TEXTS, NOW + MINUTE)!;

  it("keeps a pick whose text did not change, and lets go one whose row shows another text, naming its author once (#2044 S7)", () => {
    const edited = commentsFacts(withComments(ALL), { workItemId: LOGIN.id, texts: TEXTS.texts.map((each) => (each.id === 3 ? each : { ...each, text: `${each.text}\u200B` })) }, NOW)!;
    expect(picksStanding(facts, picksOf("review:1", "conversation:3"))).toEqual({ picks: picksOf("review:1", "conversation:3"), edited: [] });
    expect(picksStanding(edited, picksOf("review:1", "line:2", "conversation:3"))).toEqual({ picks: picksOf("conversation:3"), edited: ["dana"] });
    expect(picksStanding(edited, picksOf("conversation:4", "review:1")).edited).toEqual(["dana", "A deleted account"]);
    // A comment its author emptied shows no words, which is another text too.
    expect(picksStanding(commentsFacts(withComments([{ ...REQUEST, words: false }]), TEXTS, NOW)!, picksOf("review:1"))).toEqual({ picks: new Map(), edited: ["dana"] });
  });

  it("says in one sentence that a picked comment was edited, whose it is and what to do", () => {
    expect(editedSays(["lee"])).toBe("The writing of lee that you picked was edited on GitHub, so its pick was let go. Read the new text and pick it again.");
    expect(editedSays(["lee", "kim"])).toContain("The writing of lee and kim that you picked was edited");
  });

  it("keeps a pick with its text while its row shows none, and gives a pick made then the text the row shows once it does (#2044 S9)", () => {
    const reading = commentsFacts(withComments(ALL), null, NOW)!;
    expect(picksStanding(reading, picksOf("review:1"))).toEqual({ picks: picksOf("review:1"), edited: [] });
    expect(picksStanding(reading, new Map([["line:2", null]]))).toEqual({ picks: new Map([["line:2", null]]), edited: [] });
    expect(picksStanding(facts, new Map([["line:2", null]]))).toEqual({ picks: picksOf("line:2"), edited: [] });
  });

  it("lets go a pick of an event handed since or no longer held, and of a check handed since or no longer failed, and every pick where the part shows nothing, with no word of an edit", () => {
    const failedChecks: FailedCheck[] = [{ name: "build", link: null, head: pullRequest.head, since: NOW, output: "kept" }, { name: "lint", link: null, head: pullRequest.head, since: NOW, output: "none", taken: 2 }];
    const both = commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, comments: ALL, failedChecks } }, TEXTS, NOW)!;
    expect(picksStanding(both, picksOf("line:5", "review:99", "check:build", "check:lint", "check:gone"))).toEqual({ picks: new Map([["check:build", null]]), edited: [] });
    expect(picksStanding(commentsFacts(LOGIN, TEXTS, NOW), picksOf("review:1", "check:build"))).toEqual({ picks: new Map(), edited: [] });
  });
});

describe("what a press of the buttons sends", () => {
  const failedChecks: FailedCheck[] = [{ name: "build", link: null, head: pullRequest.head, since: NOW, output: "kept" }, { name: "lint", link: null, head: pullRequest.head, since: NOW, output: "none", taken: 2 }];
  const factsOf = (read: CommentTextsRead | null) => commentsFacts({ ...LOGIN, pullRequest: { ...pullRequest, comments: ALL, failedChecks } }, read, NOW)!;

  it("hands the picked comments the person can pick in the rows' order, each with the text it was picked on, and then the picked failed checks, and sets the comments aside alone (#72 W1, #2044 S7)", () => {
    const picks = picksOf("check:build", "check:lint", "conversation:3", "line:5", "review:1", "review:99");
    expect(handCarries(factsOf(TEXTS), picks)).toEqual([{ kind: "review", id: 1, text: "Please keep the query string.\n\nSee the redirect." }, { kind: "conversation", id: 3, text: "Coverage fell by 0.2%." }, { kind: "check", name: "build" }]);
    expect(setAsideTakes(factsOf(TEXTS), picks)).toEqual([{ kind: "review", id: 1 }, { kind: "conversation", id: 3 }]);
    expect([handCarries(factsOf(TEXTS), new Map()), setAsideTakes(factsOf(TEXTS), picksOf("check:build"))]).toEqual([[], []]);
  });

  it("hands nothing while a picked comment's text is not on its row or is another one, sets it aside as before, and hands a failed check picked alone (#2044 S9)", () => {
    const picks = picksOf("review:1", "check:build");
    const refused: CommentTextsRead = { workItemId: LOGIN.id, refusal: "The daemon does not know this request." };
    const without: CommentTextsRead = { workItemId: LOGIN.id, texts: TEXTS.texts.filter(({ id }) => id !== 1) };
    const other: CommentTextsRead = { workItemId: LOGIN.id, texts: [{ kind: "review", id: 1, text: "Another text." }] };
    for (const read of [null, refused, without, other]) {
      expect(handCarries(factsOf(read), picks)).toEqual([]);
      expect(setAsideTakes(factsOf(read), picks)).toEqual([{ kind: "review", id: 1 }]);
      expect(handCarries(factsOf(read), picksOf("check:build"))).toEqual([{ kind: "check", name: "build" }]);
    }
  });

  it("takes a picked comment that holds no words with the others, so the press answers with the daemon's sentence that names it (#2044 S9)", () => {
    const picks = new Map([...picksOf("review:1"), ["review:6", ""]]);
    expect(handCarries(factsOf(TEXTS), picks)).toEqual([{ kind: "review", id: 1, text: "Please keep the query string.\n\nSee the redirect." }, { kind: "review", id: 6, text: "" }]);
    expect(setAsideTakes(factsOf(TEXTS), picks)).toEqual([{ kind: "review", id: 1 }, { kind: "review", id: 6 }]);
  });
});
