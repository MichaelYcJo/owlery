// layer: logic
// The window's reading of a work item's line state (`src/renderer/view/line.ts`
// over `src/shared/line-state.ts`): the state the daemon sent, read over the
// rule's, the second row that follows its row, the six groups with their
// headings, the inbox's sentence, the filter with the bell's choice, the
// history, the pull request's notification, which reads the line's row, and
// the notification of a person's writing on a pull request.
// The rule itself stands in `line-state.test.ts`.
import { describe, expect, it } from "vitest";
import { type Ahead, inboxGroups, inboxLine, inboxSummary, lineText, workItemEntries } from "../src/renderer/view/line";
import { BELL_CHOICE, filterChoices, filterMark, historyLines, matchWorkItems } from "../src/renderer/view/lists";
import { pullRequestNotifications } from "../src/shared/notices";
import { stateHeading } from "../src/shared/words";
import type { WaitedIssue } from "../src/shared/protocol-chain";
import type { CommentEvent, PersonHold, PullRequest } from "../src/shared/protocol-github";
import type { LineState, WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, NOW, session } from "./view-fixtures";

/** A work item of the id given, carrying the line state given as the daemon sent it. */
const sent = (id: number, state: LineState, fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work item ${id}`, branch: `owlery/work-item-${id}`, state, ...fields });
const is = (state: LineState["is"], why: LineState["why"], since: number | null = null): LineState => ({ is: state, why, since });
const pullRequest = (checks: PullRequest["checks"]): PullRequest => ({ number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "3f2a9c1", pushed: "3f2a9c1", checks, list: [], listCount: 0, readAt: 10, failure: null });
/** A person's open comment event on the pull request, by `author`. */
const wrote = (id: number, author: string | null, fields: Partial<CommentEvent> = {}): CommentEvent => ({ kind: "conversation", id, author, bot: false, review: null, place: null, url: `https://github.com/o/r/pull/12#issuecomment-${String(id)}`, written: "2026-12-15T09:00:00Z", since: NOW, words: true, taken: null, ...fields });

describe("the state the window reads", () => {
  it("reads the state the daemon sent over what the rule would give, with its row and its time, and runs the rule on a work item that carries none", () => {
    // The work item holds no inspection, so the rule gives it no state; the daemon's word is what the line shows.
    const cleared = sent(1, is("cleared", "cleared", 77));
    expect(inboxLine(cleared, [], KINDS)).toMatchObject({ state: "cleared", why: "cleared", since: 77 });
    const { state: _state, ...unsent } = cleared;
    expect(inboxLine(unsent, [session(2, { state: "working", stateSince: 40 })], KINDS)).toMatchObject({ state: "working", why: "pane", since: 40 });
  });

  it("says in the second row the words of the row the daemon sent, and where the row is one this build has no words for, what the line's pane says", () => {
    const pane = session(2, { state: "working", stateSince: 40, stateText: "Running the tests" });
    const row = (state: LineState, fields: Partial<WorkItem> = {}) => {
      const workItem = sent(1, state, fields);
      return lineText(workItem, inboxLine(workItem, [pane], KINDS), pane, false);
    };
    expect(row(is("cleared", "cleared"))).toEqual({ says: "inspection", text: "Cleared" });
    expect(row(is("lapsed", "lapsed"))).toEqual({ says: "inspection", text: "Inspection lapsed" });
    expect(row(is("finished", "reviewed"), { route: { route: "review", destination: "stop" } })).toEqual({ says: "inspection", text: "Reviewed: the route takes no inspection" });
    expect(row(is("working", "checks"), { pullRequest: pullRequest("pending") })).toEqual({ says: "pull-request", text: "Checks running" });
    expect(row(is("working", "framing"))).toEqual({ says: "batch", text: "Its request is still being framed" });
    // A person's writing that holds the line names who wrote the oldest of it and how many more people wrote such events; an approval, a bot's writing and writing set aside count for no one.
    const writing = (...comments: CommentEvent[]) => row(is("waiting", "wrote", NOW), { pullRequest: { ...pullRequest("passed"), comments } });
    expect(writing(wrote(1, "dana"))).toEqual({ says: "pull-request", text: "dana wrote on the pull request" });
    expect(writing(wrote(1, "dana"), wrote(2, "dana"), wrote(3, "lee"), wrote(4, "kim", { kind: "review", review: "approved" }), wrote(5, "bot", { bot: true }), wrote(6, "ana", { taken: "set aside" }))).toEqual({ says: "pull-request", text: "dana wrote on the pull request (and 1 more person)" });
    expect(writing(wrote(1, null), wrote(2, "lee"), wrote(3, "kim"))).toEqual({ says: "pull-request", text: "A deleted account wrote on the pull request (and 2 more people)" });
    // A merge the person delegated that waits for a request for changes names who requested the oldest and how many more people did; an author with no login is named as a deleted account and counts as one person.
    const waits = (...changesHold: (string | null)[]) => row(is("waiting", "changes"), { pullRequest: { ...pullRequest("passed"), changesHold } });
    expect(waits("dana")).toEqual({ says: "pull-request", text: "The merge waits for the changes dana requested" });
    expect(waits("dana", "lee", "kim")).toEqual({ says: "pull-request", text: "The merge waits for the changes dana requested (and 2 more people)" });
    expect(waits("dana", "lee")).toEqual({ says: "pull-request", text: "The merge waits for the changes dana requested (and 1 more person)" });
    expect(waits(null, "lee")).toEqual({ says: "pull-request", text: "The merge waits for the changes a deleted account requested (and 1 more person)" });
    expect(waits(null, null, "lee")).toEqual({ says: "pull-request", text: "The merge waits for the changes a deleted account requested (and 1 more person)" });
    // A merge the person delegated that is left to them says why it is, as the daemon's row `merge` names it (#1641's M11); a value a later daemon may send has no words here, so the line says what its pane says.
    const left = (personHold: unknown) => row(is("waiting", "merge"), { pullRequest: { ...pullRequest("passed"), personHold: personHold as PersonHold } });
    expect([left("record"), left("read"), left("call"), left("base"), left("later")]).toEqual([{ says: "pull-request", text: "The merge waits for you to put the work item's records right" }, { says: "pull-request", text: "A heavy decision waits for your read before the merge" }, { says: "pull-request", text: "GitHub did not merge the pull request" }, { says: "pull-request", text: "The merge of the base is yours" }, { says: "state", text: "Running the tests" }]);
    expect(left("reversal")).toEqual({ says: "pull-request", text: "No fix pass answered your reversal, so the merge waits for you" });
    expect(["step", "into", "draft", "local", "method", "folder"].map((hold) => left(hold).text)).toEqual(["A step left for you holds the merge", "Owlery does not merge into the pull request's base", "The pull request is a draft, so its merge waits for you", "Owlery cannot follow the pull request's base on GitHub", "GitHub allows no merge method on the base", "The work item's worktree is gone, so the merge is yours"]);
    // A cleared work item whose merge waits for a release that closes says so after "Cleared", under the heading "Cleared"; the row with no version in the lists' pull request, and the row `cleared` over one that names a version, say "Cleared" alone.
    const waitsFor = (why: string, fields: Partial<PullRequest>) => row(is("cleared", why), { pullRequest: { ...pullRequest("passed"), ...fields } });
    expect(waitsFor("release", { releaseHold: "0.8.0" })).toEqual({ says: "inspection", text: "Cleared, the merge waits for release 0.8.0" });
    expect([waitsFor("release", {}), waitsFor("cleared", { releaseHold: "0.8.0" })]).toEqual([{ says: "inspection", text: "Cleared" }, { says: "inspection", text: "Cleared" }]);
    // Another row's words stay its own where the pull request still holds the hold.
    expect(row(is("working", "checks"), { pullRequest: { ...pullRequest("pending"), changesHold: ["dana"] } })).toEqual({ says: "pull-request", text: "Checks running" });
    // The row a daemon sent that the pull request in the lists no longer holds says what its pane says, and so does another row the daemon sent over a pull request that holds writing.
    expect(writing()).toEqual({ says: "state", text: "Running the tests" });
    expect(row(is("waiting", "pane", NOW), { pullRequest: { ...pullRequest("passed"), comments: [wrote(1, "dana")] } })).toEqual({ says: "state", text: "Running the tests" });
    // A daemon of a later build may name a row this build's rule does not hold: the line says what its pane says, and no lookup gives it nothing.
    expect(row(is("working", "a row of a later build"))).toEqual({ says: "state", text: "Running the tests" });
  });

  it("says the chain's sentence in the second row of a line whose chain rests on its account's usage limit, under the heading Working, as the daemon wrote it (H5, S1)", () => {
    const says = "The chain waits for the usage limit of Work: 5-hour limit at 95%. It goes on once it resets, at 14:30.";
    const held = sent(1, is("working", "usage", NOW), { chain: { state: "rested", says, stages: [], since: NOW, waits: "usage", resumesAt: NOW + 60_000 } });
    const pane = session(2, { state: "working", stateSince: 40, stateText: "Running the tests" });
    expect(lineText(held, inboxLine(held, [pane], KINDS), pane, false)).toEqual({ says: "chain", text: says });
    expect(stateHeading(inboxLine(held, [pane], KINDS).state)).toBe("Working");
  });

  it("names the issues a build waits for in the second row of a line whose chain rests on them, those whose wait is the person's first, the same under Needs you and under Working, and says the chain's sentence where it holds no list (#2017, S12, S13)", () => {
    const says = "The build waits for the work it is built after: #7 has not merged.";
    const pane = session(2, { state: "working", stateSince: 40, stateText: "Running the tests" });
    const text = (is: "waiting" | "working", waitsFor?: WaitedIssue[], ahead: Ahead | null = null) => {
      const item = sent(1, { is, why: "prerequisites", since: NOW }, { chain: { state: "rested", says, stages: [], since: NOW, waits: "prerequisites", ...(waitsFor === undefined ? {} : { waitsFor }) } });
      return lineText(item, inboxLine(item, [pane], KINDS), pane, false, ahead);
    };
    const issue = (number: number, person = false): WaitedIssue => ({ issue: number, says: "", ...(person ? { person } : {}) });
    expect(text("waiting", [issue(7), issue(8, true), issue(9), issue(6, true)])).toEqual({ says: "chain", text: "Build waits for #8, #6, #7 and #9" });
    expect(text("working", [issue(9), issue(7)], 2)).toEqual({ says: "chain", text: "Build waits for #9 and #7" });
    expect(text("waiting", [issue(9, true)])).toEqual({ says: "chain", text: "Build waits for #9" });
    expect(text("working")).toEqual({ says: "chain", text: says });
  });
});

describe("the groups, the sentence, the filter and the history over six states", () => {
  const LINES = [sent(1, is("finished", "pane")), sent(2, is("waiting", "question")), sent(3, is(null, null)), sent(4, is("cleared", "cleared")), sent(5, is("working", "stage")), sent(6, is("lapsed", "lapsed"))];
  const entries = workItemEntries(LINES, [], KINDS);

  it("groups the lines by state in the order Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep, each under its heading", () => {
    expect(inboxGroups(entries).map((group) => [group.heading, group.entries.map((entry) => entry.workItem.id)])).toEqual([
      ["Needs you", [2]],
      ["Inspection lapsed", [6]],
      ["Working", [5]],
      ["Cleared", [4]],
      ["Finished", [1]],
      ["Asleep", [3]],
    ]);
    expect([...["waiting", "lapsed", "working", "cleared", "finished"] as const, null].map(stateHeading)).toEqual(["Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep"]);
  });

  it("counts the lines of each state in the inbox's sentence, in that order, the words after the count and agreeing with it", () => {
    expect(inboxSummary(entries.map((entry) => entry.line))).toBe("1 needs you, 1 inspection lapsed, 1 working, 1 cleared, 1 finished");
    expect(inboxSummary([...entries, ...workItemEntries([sent(7, is("lapsed", "lapsed")), sent(8, is("cleared", "cleared"))], [], KINDS)].map((entry) => entry.line))).toBe("1 needs you, 2 inspections lapsed, 1 working, 2 cleared, 1 finished");
  });

  it("offers each of the six headings in the filter, and holds the bell's choice apart from them: the lines that need the person and those whose inspection lapsed", () => {
    expect(filterChoices().map((choice) => choice.label)).toEqual(["All", "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep", "Decided without asking"]);
    expect(filterChoices().map((choice) => choice.value)).not.toContain(BELL_CHOICE.value);
    expect(matchWorkItems(entries, "", BELL_CHOICE.value).map((entry) => entry.workItem.id)).toEqual([2, 6]);
    expect(filterMark("", BELL_CHOICE.value)).toEqual({ on: true, says: "Showing: Needs you and Inspection lapsed" });
    expect(matchWorkItems(entries, "", "lapsed").map((entry) => entry.workItem.id)).toEqual([6]);
    expect(matchWorkItems(entries, "", "cleared").map((entry) => entry.workItem.id)).toEqual([4]);
  });

  it("lists the finished and the cleared lines in the history", () => {
    expect(historyLines(entries).map((entry) => entry.workItem.id).sort()).toEqual([1, 4]);
  });
});

describe("the pull request's notification", () => {
  it("is raised where the line's row is one a branch gives, the pull request's or a cleared inspection's, with the heading of the state the pull request gives, and not where another row gives the line", () => {
    const before = sent(1, is("working", "checks"), { pullRequest: pullRequest("pending") });
    const notified = (state: LineState) => pullRequestNotifications([before], [sent(1, state, { pullRequest: pullRequest("passed") })], [], KINDS, undefined);
    expect(notified(is("cleared", "cleared"))).toEqual([{ workItemId: 1, title: "Work item 1", body: "Finished" }]);
    // A pull request that finished while a release holds its merge is told as one that did beside no release.
    expect(notified(is("cleared", "release"))).toEqual([{ workItemId: 1, title: "Work item 1", body: "Finished" }]);
    expect(notified(is("finished", "pull-request"))).toEqual([{ workItemId: 1, title: "Work item 1", body: "Finished" }]);
    for (const state of [is("waiting", "pane", NOW), is("working", "stage", NOW), is("lapsed", "lapsed"), is("waiting", "question", NOW), is("waiting", "wrote", NOW), is("waiting", "changes")]) expect(notified(state), state.why ?? "").toEqual([]);
  });

  it("tells once, for each work item, the person's writing the window did not hold, naming who wrote the first of it and how many came, beside a check's failure, and tells no bot's writing, none set aside or handed, and none of a muted work item or the one in front", () => {
    const writtenOn = (comments: CommentEvent[], fields: Partial<WorkItem> = {}) => sent(1, is("waiting", "wrote", NOW), { pullRequest: { ...pullRequest("passed"), comments }, ...fields });
    const notified = (before: WorkItem[], now: WorkItem, inFront: number | undefined = undefined) => pullRequestNotifications(before, [now], [], KINDS, inFront);
    const told = (body: string) => [{ workItemId: 1, title: "Work item 1", body }];
    const dana = wrote(1, "dana", { kind: "review", review: "changes-requested" });
    expect(notified([writtenOn([])], writtenOn([dana]))).toEqual(told("dana wrote on the pull request"));
    // A work item that a later list adds has what it holds told, but for what the person handed or set aside; an approval is a person's writing too.
    expect(notified([], writtenOn([wrote(2, "lee", { taken: "set aside" }), dana, wrote(3, "kim", { kind: "review", review: "approved" }), wrote(4, "lee")]))).toEqual(told("dana wrote on the pull request (3 new)"));
    // Writing the window held is told no more, and an event is one by its kind and its id.
    expect(notified([writtenOn([dana])], writtenOn([dana, wrote(5, "lee")]))).toEqual(told("lee wrote on the pull request"));
    expect(notified([writtenOn([])], writtenOn([dana, wrote(5, "lee")]))).toEqual(told("dana wrote on the pull request (2 new)"));
    expect(notified([writtenOn([dana])], writtenOn([{ ...dana, words: false, since: NOW + 1 }]))).toEqual([]);
    expect(notified([writtenOn([dana])], writtenOn([dana, { ...dana, kind: "line" }]))).toEqual(told("dana wrote on the pull request"));
    for (const quiet of [wrote(6, "bot", { bot: true }), wrote(7, "lee", { taken: 2 })]) expect(notified([writtenOn([])], writtenOn([quiet])), String(quiet.id)).toEqual([]);
    expect(notified([writtenOn([])], writtenOn([dana], { muted: true }))).toEqual([]);
    expect(notified([writtenOn([])], writtenOn([dana]), 1)).toEqual([]);
    // A check that failed at the head is told first, then the writing.
    const failing = writtenOn([dana], { pullRequest: { ...pullRequest("failed"), comments: [dana], failedChecks: [{ name: "build", link: null, head: "3f2a9c1", since: NOW, output: "kept" }] } });
    expect(notified([writtenOn([])], failing).map(({ body }) => body)).toEqual(["Check failed: build", "dana wrote on the pull request"]);
    // A check that ran again and failed again at the same head is a new event, with the time of the read that made it, and is told; the event the window held is told no more (#1441 S6).
    const failedAt = (since: number) => writtenOn([dana], { pullRequest: { ...pullRequest("failed"), comments: [dana], failedChecks: [{ name: "build", link: "https://github.com/owner/project/runs/9", head: "3f2a9c1", since, output: "kept" }] } });
    expect(notified([failedAt(NOW)], failedAt(NOW + 1)).map(({ body }) => body)).toEqual(["Check failed: build"]);
    expect(notified([failedAt(NOW)], failedAt(NOW))).toEqual([]);
  });
});
