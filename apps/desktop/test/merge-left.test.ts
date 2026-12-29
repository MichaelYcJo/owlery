// layer: logic
// The notification of a merge left to the person (`src/shared/merge-left.ts`,
// #1641's M12), from two lists of the daemon: one for one refusal. The words
// of the line stand in `view-line-state.test.ts`.
import { describe, expect, it } from "vitest";
import { LAST_READ_FAILED, mergeLeftNotifications, mergeLeftSays, tellsApart } from "../src/shared/merge-left";
import type { Decision } from "../src/shared/protocol-decisions";
import type { CommentEvent, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN, SEARCH } from "./view-fixtures";

const HEAD = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
const REFUSED = "Owlery's merge did not go through: no.";
const PULL: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };
const on = (fields: Partial<PullRequest>, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, pullRequest: { ...PULL, ...fields }, ...more });
const OPEN = on({});
const CALL = on({ personHold: "call", held: REFUSED });
const BASE = on({ personHold: "base", held: "Git cannot merge main into the branch alone." });
const CALL_SAYS = { workItemId: 1, title: "Fix the login bug", body: "GitHub did not merge the pull request" };
const BASE_SAYS = { ...CALL_SAYS, body: "The merge of the base is yours" };
/** The notifications of a run of lists of one work item, one entry for each list after the first, with what was told kept across them. */
const run = (first: WorkItem, ...later: WorkItem[]) => {
  const told = new Map<number, string>();
  return later.map((now, place) => mergeLeftNotifications([[first, ...later][place]!], [now], undefined, told));
};

const decided = (id: number, read: boolean): Decision => ({ id, kind: "chosen", says: `Decision ${String(id)}.`, grounds: "The frame names none.", by: "crafter", state: "decided", reversal: null, landed: null, since: null, heavy: "It moves every draft.", read });
const READ = (...decisions: Decision[]) => on({ personHold: "read", held: "Read it." }, { decisions });
const READ_SAYS = { ...CALL_SAYS, body: "A heavy decision waits for your read before the merge" };

describe("the notification of a merge left to the person (#1641, M12)", () => {
  it("is raised once, with the work item's title and its line's words, where the lists before held no such merge or held the other one, and not at a later read of the same", () => {
    expect(run(OPEN, CALL, CALL, BASE, BASE, CALL)).toEqual([[CALL_SAYS], [], [BASE_SAYS], [], [CALL_SAYS]]);
    // The same hold with another sentence, as where a required check came since, is a later read of the same.
    expect(run(OPEN, CALL, on({ personHold: "call", held: `${REFUSED} More.` }))).toEqual([[CALL_SAYS], []]);
    // The same hold at another head is another refusal, though no list between the two dropped the hold.
    expect(run(OPEN, CALL, on({ personHold: "call", held: REFUSED, head: "9".repeat(40) }))).toEqual([[CALL_SAYS], [CALL_SAYS]]);
    // A list that adds the work item, or its first pull request, tells of it too.
    expect(mergeLeftNotifications([SEARCH], [SEARCH, BASE], undefined, new Map())).toEqual([BASE_SAYS]);
    expect(mergeLeftNotifications([{ ...LOGIN, pullRequest: null }], [CALL], undefined, new Map())).toEqual([CALL_SAYS]);
  });

  it("is not raised again for a refusal told already, where a read between took the hold away and a later one set it again, and is where GitHub refused for another reason or at another head", () => {
    expect(run(OPEN, CALL, on({ checks: "pending" }), CALL)).toEqual([[CALL_SAYS], [], []]);
    expect(run(OPEN, BASE, on({ held: "Another hold." }), { ...BASE, pullRequest: { ...BASE.pullRequest!, held: "Git cannot merge main into the branch alone. The order is another." } })).toEqual([[BASE_SAYS], [], []]);
    expect(run(OPEN, CALL, OPEN, on({ personHold: "call", held: "Owlery's merge did not go through: another." }))).toEqual([[CALL_SAYS], [], [CALL_SAYS]]);
    expect(run(OPEN, CALL, OPEN, on({ personHold: "call", held: REFUSED, head: "9".repeat(40) }))).toEqual([[CALL_SAYS], [], [CALL_SAYS]]);
    // The first lists a window finds are its first `before`, so what they hold is told by none, nor is the same refusal later.
    expect(run(CALL, OPEN, CALL)).toEqual([[], []]);
  });

  it("is raised once for a merge that waits for the person's read: not for a second decision that joins it, for one of two read, or for the same one after a check ran, and again for a decision made after the read, at the same head (#548, S21, S23)", () => {
    const [unread, read] = [decided(1, false), decided(1, true)];
    expect(run(OPEN, READ(unread), READ(unread, decided(2, false)), READ(read, decided(2, false)), READ(read, decided(2, false)))).toEqual([[READ_SAYS], [], [], []]);
    expect(run(OPEN, READ(unread), on({ checks: "pending" }, { decisions: [unread] }), READ(unread))).toEqual([[READ_SAYS], [], []]);
    expect(run(OPEN, READ(unread), on({}, { decisions: [read] }), READ(read, decided(2, false)))).toEqual([[READ_SAYS], [], [READ_SAYS]]);
  });

  it("is raised again for a hold on what the head alone holds once it is another, and not for the same one after a check ran (#548, round 1)", () => {
    const apart = (held: string) => on({ personHold: "record", held });
    const says = { ...CALL_SAYS, body: "The merge waits for you to put the work item's records right" };
    expect(run(OPEN, apart("Bring the file back."), OPEN, apart("Bring the file back."), OPEN, apart("Two folders."))).toEqual([[says], [], [], [], [says]]);
  });

  it("is raised once for a merge that waits for a line of the record its reader refused, though the line moves, and again for another reason (#548, S25)", () => {
    const refused = (line: number, why: string) => on({ personHold: "record", held: "Mend it." }, { unread: [{ line, why }] });
    const says = { ...CALL_SAYS, body: "The merge waits for you to put the work item's records right" };
    expect(run(OPEN, refused(9, "No line."), refused(12, "No line."), OPEN, refused(12, "No line."), OPEN, refused(12, "A fence."))).toEqual([[says], [], [], [], [], [says]]);
  });

  it("is raised once for an hour of failed reads, whatever the head, over another daemon's lists, and again for the next hour alone (#2016, S21)", () => {
    const hour = (unreadSince: number, more: Partial<PullRequest> = {}) => on({ personHold: "unread", unreadSince, heldForPerson: true, held: "For an hour.", ...more });
    const says = { ...CALL_SAYS, body: "For an hour Owlery could not read what the merge needs" };
    expect(run(OPEN, hour(5), hour(5, { held: "For 2 hours." }), hour(5, { head: "9".repeat(40) }), OPEN, hour(5), OPEN, hour(9))).toEqual([[says], [], [], [], [], [], [says]]);
    expect(run(hour(5), hour(5))).toEqual([[]]);
  });

  it("reads a hold as the same one where a later read failed and says so after it (#2016, S9)", () => {
    const failed = `${LAST_READ_FAILED}no.`;
    for (const personHold of ["call", "record", "check"] as const) {
      const held = on({ personHold, held: "The hold." });
      expect(run(OPEN, held, OPEN, on({ personHold, held: `The hold.${failed}` })).map((each) => each.length), personHold).toEqual([1, 0, 0]);
    }
  });

  it.each(["into", "draft", "local", "method", "folder", "branch", "several", "body", "route"] as const)("is raised once for the hold %s, whatever the head, over a push, a check, and the hold gone and back, and again only for another reason (#2016, S3)", (personHold) => {
    const holds = (head: string) => on({ personHold, heldForPerson: true, held: "A hold.", head });
    const [first, pushed] = [holds(HEAD), holds("9".repeat(40))];
    const says = { ...CALL_SAYS, body: mergeLeftSays(first.pullRequest) };
    expect(run(OPEN, first, first, pushed, on({ checks: "pending" }), pushed, OPEN, first)).toEqual([[says], [], [], [], [], [], []]);
    expect(run(OPEN, first, BASE, first)).toEqual([[says], [BASE_SAYS], [says]]);
    // A daemon that starts again holds it in its first lists.
    expect(run(first, first, OPEN, pushed)).toEqual([[], [], []]);
    // Another pull request of the work item is another.
    expect(run(OPEN, first, on({ personHold, held: "A hold.", url: "https://github.com/o/r/pull/13" }))).toEqual([[says], [says]]);
  });

  it("is raised once for a bring-up whose start is refused, whatever the head and over another reason, a gap and another daemon's lists, and again once a chain started after it (#2016, H1's start)", () => {
    const refused = (since: number | null, more: Partial<PullRequest> = {}) => on({ personHold: "start", heldForPerson: true, held: "A loose file.", ...more }, { chain: since === null ? null : { state: "rested", says: "", stages: [], since } });
    const says = { ...CALL_SAYS, body: "Bringing the branch up to its base waits for you" };
    expect(run(OPEN, refused(5), refused(5, { held: "A rebase is under way.", head: "9".repeat(40) }), OPEN, refused(5), OPEN, refused(9))).toEqual([[says], [], [], [], [], [says]]);
    expect(run(refused(5), OPEN, refused(5))).toEqual([[], []]);
    // A work item whose chain never ran is told of it once too.
    expect(run(OPEN, refused(null), OPEN, refused(null), OPEN, refused(5)).map((each) => each.length)).toEqual([1, 0, 0, 0, 1]);
  });

  it("is raised once for a commit that was refused, whatever the head and over a try that waits, a reason in other words and another daemon's lists, and again for another commit (#2016, H1's commit)", () => {
    const refused = (why: string, refusedCommit = "route whole", head = HEAD) => on({ personHold: "commit", refusedCommit, heldForPerson: true, held: `Not made: ${why}.`, head });
    const says = { ...CALL_SAYS, body: "A commit the merge waits for was refused" };
    // A hook's first line can hold the time, so its words differ at each try though the reason does not.
    const [first, later] = [refused("1:22PM INF 1 commits scanned"), refused("1:24PM INF 1 commits scanned")];
    expect(run(OPEN, first, later, refused("1:28PM INF 1 commits scanned", "route whole", "9".repeat(40)), OPEN, later, refused("a merge is under way"))).toEqual([[says], [], [], [], [], []]);
    expect(run(OPEN, first, OPEN, refused("a merge is under way", "step 3"), later)).toEqual([[says], [], [says], []]);
    // A daemon that starts again holds it in its first lists.
    expect(run(first, later, OPEN, later)).toEqual([[], [], []]);
  });

  it.each([
    ["head", "The pull request is not at the branch's commit"],
    ["check", "A check the merge needs waits for you"],
    ["queue", "GitHub's merge queue let the pull request go"],
  ] as const)("is raised once at each head for the hold %s, and not where it went and came back there, as at a check that ran again or a queue that took the pull request back (#2016, S3)", (personHold, body) => {
    const holds = (head: string) => on({ personHold, heldForPerson: true, held: "A hold.", head });
    const [first, moved, again] = [holds(HEAD), holds("9".repeat(40)), holds("8".repeat(40))];
    const says = { ...CALL_SAYS, body };
    expect(run(OPEN, first, first, on({ checks: "pending" }), first, on({ held: "GitHub took it." }), first)).toEqual([[says], [], [], [], [], []]);
    expect(run(OPEN, first, moved, OPEN, moved, again)).toEqual([[says], [says], [], [], [says]]);
    // A daemon that starts again holds it in its first lists.
    expect(run(first, OPEN, first)).toEqual([[], []]);
  });

  it("is raised again at the same head for another check that will not judge, after the first one's hold ended (#2016, S3)", () => {
    const holds = (held: string) => on({ personHold: "check", heldForPerson: true, held });
    const says = { ...CALL_SAYS, body: "A check the merge needs waits for you" };
    expect(run(OPEN, holds("The check inspection judged nothing."), OPEN, holds("The check suite was skipped."))).toEqual([[says], [], [says]]);
  });

  it("is raised once for a step left for the person, over a push and a check, and again for one left after they took it (#2016, S3)", () => {
    const step = (id: number, state: "left" | "taken" = "left") => ({ id, does: `Publish page ${String(id)}.`, how: "By hand.", grounds: "It leaves the machine.", by: "crafter", state });
    const holds = (head: string, ...steps: ReturnType<typeof step>[]) => on({ personHold: "step", held: "Take it.", head }, { steps });
    const says = { ...CALL_SAYS, body: "A step left for you holds the merge" };
    const pushed = "9".repeat(40);
    expect(run(OPEN, holds(HEAD, step(1)), holds(HEAD, step(1), step(2)), on({ checks: "pending", head: pushed }, { steps: [step(1), step(2)] }), holds(pushed, step(1), step(2)), holds(pushed, step(1, "taken"), step(2)))).toEqual([[says], [], [], [], []]);
    expect(run(OPEN, holds(HEAD, step(1)), on({}, { steps: [step(1, "taken")] }), holds(pushed, step(1, "taken"), step(2)))).toEqual([[says], [], [says]]);
  });

  it("is raised once for a reversal no fix pass answered, over a push, a check and a second reversal, and again for one made after the first was answered (#2048 S15)", () => {
    const reversed = (id: number, state: Decision["state"] = "reversed"): Decision => ({ ...decided(id, false), heavy: null, state });
    const holds = (head: string, ...decisions: Decision[]) => on({ personHold: "reversal", held: "No fix pass.", heldForPerson: true, head }, { decisions });
    const says = { ...CALL_SAYS, body: "No fix pass answered your reversal, so the merge waits for you" };
    const pushed = "9".repeat(40);
    expect(run(OPEN, holds(HEAD, reversed(1)), holds(HEAD, reversed(1), reversed(2)), on({ checks: "pending", head: pushed }, { decisions: [reversed(1)] }), holds(pushed, reversed(1)))).toEqual([[says], [], [], []]);
    expect(run(OPEN, holds(HEAD, reversed(1)), on({}, { decisions: [reversed(1, "applied")] }), holds(pushed, reversed(1, "applied"), reversed(2)))).toEqual([[says], [], [says]]);
    // What is kept of a list tells the same holds apart, beside a heavy decision that stands.
    const kept = tellsApart({ decisions: [decided(1, true), decided(2, false), reversed(3), reversed(4)], steps: [], unread: [] });
    expect(kept.decisions.map(({ id }) => id)).toEqual([2, 3]);
  });

  it("is raised once for a request for changes a bot wrote, with the line's words, once the events hold it, and for none a person wrote, which is told as writing (#2016, S20)", () => {
    const review = (id: number, author: string, bot: boolean): CommentEvent => ({ kind: "review", id, author, bot, review: "changes-requested", place: null, url: `https://github.com/o/r/pull/12#r${String(id)}`, written: "2026-12-26T10:00:00Z", since: 5, words: true, taken: null });
    const asked = (authors: (string | null)[], comments: CommentEvent[], head = HEAD) => on({ changesHold: authors, held: "Changes.", comments, head });
    const says = { ...CALL_SAYS, body: "The merge waits for the changes checker requested" };
    const first = asked(["checker"], [review(1, "checker", true)]);
    expect(run(OPEN, asked(["checker"], []), first, first, asked(["checker"], [review(1, "checker", true)], "9".repeat(40)), OPEN, first)).toEqual([[], [says], [], [], [], []]);
    // A later request of the bot's is another, at the same head too.
    expect(run(first, asked(["checker"], [review(1, "checker", true), review(4, "checker", true)]))).toEqual([[says]]);
    // A person's, a bot's that holds nothing, and a bot's comment are told by none here.
    expect(run(OPEN, asked(["dana"], [review(1, "dana", false), review(2, "checker", true)]), on({ comments: [review(2, "checker", true)] }), asked(["checker"], [{ ...review(3, "checker", true), review: "commented" }]))).toEqual([[], [], []]);
  });

  it("is not raised for a muted work item, for the one in front of a focused window, whose refusal then counts as told, nor for a pull request that is not open or that a daemon of an earlier build sent", () => {
    expect(mergeLeftNotifications([OPEN], [{ ...CALL, muted: true }], undefined, new Map())).toEqual([]);
    const told = new Map<number, string>();
    expect(mergeLeftNotifications([OPEN], [CALL], 1, told)).toEqual([]);
    expect(mergeLeftNotifications([OPEN], [CALL], undefined, told)).toEqual([]);
    expect(mergeLeftNotifications([OPEN], [CALL], 2, new Map())).toEqual([CALL_SAYS]);
    expect(run(OPEN, on({ state: "merged", personHold: "call", held: REFUSED }), OPEN, on({ held: REFUSED }))).toEqual([[], [], []]);
  });
});
