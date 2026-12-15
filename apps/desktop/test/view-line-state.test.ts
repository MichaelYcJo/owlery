// layer: logic
// The window's reading of a work item's line state (`src/renderer/view/line.ts`
// over `src/shared/line-state.ts`): the state the daemon sent, read over the
// rule's, the second row that follows its row, the six groups with their
// headings, the inbox's sentence, the filter with the bell's choice, the
// history, and the pull request's notification, which reads the line's row.
// The rule itself stands in `line-state.test.ts`.
import { describe, expect, it } from "vitest";
import { inboxGroups, inboxLine, inboxSummary, lineText, stateHeading, workItemEntries } from "../src/renderer/view/line";
import { BELL_CHOICE, filterChoices, filterMark, historyLines, matchWorkItems } from "../src/renderer/view/lists";
import { pullRequestNotifications } from "../src/renderer/view/notifications";
import type { PullRequest } from "../src/shared/protocol-github";
import type { LineState, WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, NOW, session } from "./view-fixtures";

/** A work item of the id given, carrying the line state given as the daemon sent it. */
const sent = (id: number, state: LineState, fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work item ${id}`, branch: `owlery/work-item-${id}`, state, ...fields });
const is = (state: LineState["is"], why: LineState["why"], since: number | null = null): LineState => ({ is: state, why, since });
const pullRequest = (checks: PullRequest["checks"]): PullRequest => ({ number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "3f2a9c1", pushed: "3f2a9c1", checks, list: [], listCount: 0, readAt: 10, failure: null });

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
    expect(notified(is("finished", "pull-request"))).toEqual([{ workItemId: 1, title: "Work item 1", body: "Finished" }]);
    for (const state of [is("waiting", "pane", NOW), is("working", "stage", NOW), is("lapsed", "lapsed"), is("waiting", "question", NOW)]) expect(notified(state), state.why ?? "").toEqual([]);
  });
});
