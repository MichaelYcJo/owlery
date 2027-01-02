// layer: logic
// The comparison of two lists of the daemon (`src/shared/notices.ts`, #1266
// H1 and H2): the notice of each kind with what a click on it opens, the order
// of the notices, what is in front of a focused window, what is kept of the
// lists until the next ones, and the text of a target. When each kind is told and when it is not is held by the cases of
// its own function, in `view-notifications.test.ts`, `view-line.test.ts`,
// `view-line-state.test.ts`, `view-questions.test.ts`,
// `view-inspection.test.ts`, `inspection-apart.test.ts`, `merge-left.test.ts` and `prerequisite-rings.test.ts`.
import { describe, expect, it } from "vitest";
import { lineState } from "../src/shared/line-state";
import { type Compared, keptLists, type NoticeLists, noticesBetween, opensText, readOpens } from "../src/shared/notices";
import type { Chain } from "../src/shared/protocol-chain";
import type { Decision, Question } from "../src/shared/protocol-decisions";
import type { CommentEvent, PersonHold, PullRequest } from "../src/shared/protocol-github";
import type { ListedRelease, ReleaseStopKind } from "../src/shared/protocol-release";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { closeOf, heldRelease } from "./held-release";
import { KINDS, LOGIN, PROJECT, session } from "./view-fixtures";

const HEAD = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
const of = (id: number, fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work item ${String(id)}`, ...fields });
const lists = (fields: Partial<NoticeLists>): NoticeLists => ({ sessions: [], workItems: [], archived: [], repositories: [], ...fields });
const told = (before: NoticeLists, now: NoticeLists, fields: Partial<Compared> = {}) => noticesBetween({ before, now, paneKinds: KINDS, inFront: null, endsTold: new Map(), mergesLeftTold: new Map(), releaseStopsTold: new Map(), ...fields });

const PARKS: Question = { id: 1, asks: "Which base?", grounds: "None.", by: "inspector", options: [], default: null, answer: null, since: 5 };
const CHAIN: Chain = { state: "running", says: "", since: 5, stages: [] };
const PULL_REQUEST: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "pending", list: [], listCount: 0, readAt: 10, failure: null, failedChecks: [], comments: [] };
const WROTE: CommentEvent = { kind: "conversation", id: 1, author: "dana", bot: false, review: null, place: null, url: "https://github.com/o/r/pull/12#issuecomment-1", written: "2026-12-25T00:00:00Z", since: 5, words: true, taken: null };
const CLEARED: WorkItem["inspection"] = { state: "cleared", commit: HEAD, why: null };
const CAME_BACK: WorkItem["cameBack"] = { events: [{ kind: "check", name: "records", batch: 1, close: "fixed" }], cleared: HEAD };

/** Each kind of the frame's table: the fields of its work item before and now, and what its notice says and opens. */
const WORK_ITEM_KINDS: [string, Partial<WorkItem>, Partial<WorkItem>, string][] = [
  ["a work item parked with a question", {}, { questions: [PARKS] }, "Waiting for your answer"],
  ["a chain that stopped", { chain: CHAIN }, { chain: { ...CHAIN, state: "stopped" } }, "Needs you"],
  ["an inspection that lapsed", { inspection: CLEARED }, { inspection: { state: "lapsed", commit: HEAD, why: "A commit after it." } }, "Inspection lapsed"],
  ["a check that failed", { pullRequest: PULL_REQUEST }, { pullRequest: { ...PULL_REQUEST, failedChecks: [{ name: "lint", head: HEAD, since: 5, link: null, output: "none" }] } }, "Check failed: lint"],
  ["a person's writing on a pull request", { pullRequest: PULL_REQUEST }, { pullRequest: { ...PULL_REQUEST, comments: [WROTE] } }, "dana wrote on the pull request"],
  ["a pull request that made the line finish", { pullRequest: PULL_REQUEST }, { pullRequest: { ...PULL_REQUEST, checks: "passed" } }, "Finished"],
  ["a way back that ended", { inspection: CLEARED, cameBack: CAME_BACK, pullRequest: PULL_REQUEST }, { inspection: CLEARED, cameBack: CAME_BACK, pullRequest: { ...PULL_REQUEST, checks: "passed" } }, "Inspection cleared again after check records came back"],
  ["a merge left to the person", { pullRequest: PULL_REQUEST }, { pullRequest: { ...PULL_REQUEST, personHold: "call", held: "GitHub said no." } }, "GitHub did not merge the pull request"],
];

describe("the comparison of two lists (#1266, N2)", () => {
  it.each(WORK_ITEM_KINDS)("tells of %s once, and a click opens the work item", (_kind, before, now, body) => {
    const then = lists({ workItems: [of(1, before)] });
    const since = lists({ workItems: [of(1, now)] });
    expect(told(then, since)).toEqual([{ title: "Work item 1", body, opens: "work-item/1" }]);
    expect(told(since, since)).toEqual([]);
    expect(told(then, lists({ workItems: [of(1, { ...now, muted: true })] }))).toEqual([]);
    // The archived ones of the lists before are held too, so a work item restored tells of nothing it held.
    expect(told(lists({ archived: [of(1, now)] }), since)).toEqual([]);
  });

  it("tells of work items that wait for each other once, by the lists it keeps too, and a click opens the first of them (#1004)", () => {
    const on = (id: number, ring: number[]) => of(id, { baseBranch: "main", issue: { number: ring[0]!, title: "", url: "" }, ring });
    const [before, now] = [lists({ workItems: [of(1), of(2)] }), lists({ workItems: [on(1, [7, 8]), on(2, [8, 7])] })];
    expect(told(before, now)).toEqual([{ title: "Work item 1 and 1 more", body: "These work items wait for each other, and none starts while they do: “Work item 1” and “Work item 2”", opens: "work-item/1", ring: [1, 2] }]);
    expect(told(keptLists(now), now)).toEqual([]);
  });

  it("tells of a session that began to wait or finished, and a click opens its work item with its pane in front, and the window alone for a session without a work item", () => {
    const before = lists({ workItems: [of(1)], sessions: [session(3, { state: "working" }), session(4, { state: "working" }), session(5, { workItemId: null, state: "working" })] });
    const now = lists({ workItems: [of(1)], sessions: [session(3, { state: "waiting" }), session(4, { state: "finished" }), session(5, { workItemId: null, state: "waiting" })] });
    expect(told(before, now)).toEqual([
      { title: "Work item 1", body: "Needs you", opens: "work-item/1/pane/3" },
      { title: "Work item 1", body: "Finished", opens: "work-item/1/pane/4" },
      { title: "Claude Code", body: "Needs you", opens: "window" },
    ]);
    expect(told(now, now)).toEqual([]);
    expect(told(before, { ...now, workItems: [], archived: [of(1)] })).toEqual([{ title: "Claude Code", body: "Needs you", opens: "window" }]);
  });

  it("tells of a request whose batch became ready, and a click opens the question screen at the request, and of a published draft, and a click opens the window alone", () => {
    const framing = lists({ workItems: [of(1, { request: 7 })], repositories: [PROJECT] });
    const ready = lists({ workItems: [of(1, { request: 7, questions: [{ ...PARKS, asked: "batch" }] })], repositories: [{ ...PROJECT, published: [{ tag: "v0.13.0", title: "Owlery 0.13.0", offer: "offered" }] }] });
    expect(told(framing, ready)).toEqual([
      { title: "Work item 1", body: "Waiting for answers", opens: "request/7" },
      { title: "Owlery 0.13.0 is published", body: "Installed signed apps are offered this version.", opens: "window" },
    ]);
    expect(told(ready, ready)).toEqual([]);
  });

  it("gives the notices of one change in the window's order: sessions, parks, stopped chains, lapses, pull requests, merges left to the person, requests, publishes", () => {
    const changing: [Partial<WorkItem>, Partial<WorkItem>][] = [
      [{ request: 7 }, { request: 7, questions: [{ ...PARKS, asked: "batch" }] }],
      ...[7, 3, 2, 1, 0].map((at): [Partial<WorkItem>, Partial<WorkItem>] => [WORK_ITEM_KINDS[at]![1], WORK_ITEM_KINDS[at]![2]]),
    ];
    const before = lists({ workItems: changing.map(([then], at) => of(at + 1, then)), sessions: [session(9, { state: "working" })], repositories: [PROJECT] });
    const now = lists({ workItems: changing.map(([, since], at) => of(at + 1, since)), sessions: [session(9, { state: "waiting" })], repositories: [{ ...PROJECT, published: [{ tag: "v0.13.0", title: "", offer: "offered" }] }] });
    expect(told(before, now).map(({ opens }) => opens)).toEqual(["work-item/1/pane/9", "work-item/6", "work-item/5", "work-item/4", "work-item/3", "work-item/2", "request/7", "window"]);
  });

  it("tells of nothing that is in front of a focused window: not of the work item whose view is in front, nor of a pane on the stage", () => {
    const before = lists({ workItems: [of(1), of(2)], sessions: [session(3, { state: "working" }), session(4, { state: "working" })] });
    const now = lists({ workItems: [of(1, { questions: [PARKS] }), of(2, { questions: [PARKS] })], sessions: [session(3, { state: "waiting" }), session(4, { state: "waiting" })] });
    expect(told(before, now, { inFront: { workItem: 1, panes: new Set([3]) } }).map(({ opens }) => opens)).toEqual(["work-item/1/pane/4", "work-item/2"]);
    expect(told(before, now, { inFront: { workItem: undefined, panes: new Set() } })).toHaveLength(4);
  });

  it("keeps the end of a way back it found in the ends told, and tells of none that they already name", () => {
    const [, before, now] = WORK_ITEM_KINDS[6]!;
    const endsTold = new Map<number, string>();
    expect(told(lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, now)] }), { endsTold })).toHaveLength(1);
    expect(endsTold).toEqual(new Map([[1, HEAD]]));
    expect(told(lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, now)] }), { endsTold })).toEqual([]);
  });

  it("keeps the merge left to the person it found in the merges told, tells of none that they already name, and finds the same one in what is kept of the lists before", () => {
    const [, before, now] = WORK_ITEM_KINDS[7]!;
    const [then, since] = [lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, now)] })];
    const mergesLeftTold = new Map<number, string>();
    expect(told(then, since, { mergesLeftTold })).toHaveLength(1);
    expect(told(then, since, { mergesLeftTold })).toEqual([]);
    // The first lists a daemon kept held the refusal, a read took it away, and it stands again.
    const ofKept = new Map<number, string>();
    expect(told(keptLists(since), then, { mergesLeftTold: ofKept })).toEqual([]);
    expect(ofKept).toEqual(mergesLeftTold);
  });
});

describe("a merge and a stop of the chain (#2074, S9)", () => {
  const MERGED: PullRequest = { ...PULL_REQUEST, state: "merged", readAt: 20 };
  const PASSED: PullRequest = { ...PULL_REQUEST, checks: "passed" };
  const STOPPED: Chain = { ...CHAIN, state: "stopped", since: 30 };
  const FINISHED = ["Finished"];
  /** What each list tells after the one before it, as a daemon with no window compares them, and the window's comparison gives the same. */
  const bodies = (...states: Partial<WorkItem>[]): string[][] =>
    states.slice(1).map((now, at) => {
      const [before, after] = [lists({ workItems: [of(1, states[at])] }), lists({ workItems: [of(1, now)] })];
      const given = told(keptLists(before), after).map(({ body }) => body);
      expect(told(before, after).map(({ body }) => body)).toEqual(given);
      return given;
    });

  it.each([["pending", PULL_REQUEST], ["passed", PASSED]] as const)("tells one Finished and no Needs you where the merge is read while the chain runs and the chain then stops, in two lists or in one, the checks before the merge being %s", (_checks, open) => {
    expect(bodies({ chain: CHAIN, pullRequest: open }, { chain: CHAIN, pullRequest: MERGED }, { chain: STOPPED, pullRequest: MERGED })).toEqual([[], FINISHED]);
    expect(bodies({ chain: CHAIN, pullRequest: open }, { chain: STOPPED, pullRequest: MERGED })).toEqual([FINISHED]);
    // A chain that ran to its rest as the merge landed.
    expect(bodies({ chain: CHAIN, pullRequest: open }, { chain: CHAIN, pullRequest: MERGED }, { chain: { ...CHAIN, state: "rested", since: 30 }, pullRequest: MERGED })).toEqual([[], FINISHED]);
  });

  it.each([["pending", PULL_REQUEST], ["passed", PASSED]] as const)("tells Finished at the merge of work whose chain had stopped or waited, and nothing at a later stop, the checks before the merge being %s", (_checks, open) => {
    expect(bodies({ chain: CHAIN, pullRequest: open }, { chain: STOPPED, pullRequest: open }, { chain: STOPPED, pullRequest: MERGED })).toEqual([["Needs you"], FINISHED]);
    for (const waits of ["usage", "prerequisites"] as const) {
      const rests: Chain = { ...CHAIN, state: "rested", waits };
      expect(bodies({ chain: rests, pullRequest: open }, { chain: rests, pullRequest: MERGED }, { chain: STOPPED, pullRequest: MERGED }), waits).toEqual([FINISHED, []]);
    }
  });

  it("tells Finished at the merge of work whose request held its line, waiting for another work item to be framed or for its answer", () => {
    const answered = { ...PARKS, asked: "batch" as const, answer: "The cookie" };
    const own = { request: 7, questions: [answered], pullRequest: PASSED };
    for (const questions of [[], [{ ...answered, answer: null }]]) {
      const other = of(2, { request: 7, questions });
      expect(told(lists({ workItems: [of(1, own), other] }), lists({ workItems: [of(1, { ...own, pullRequest: MERGED }), other] })).map(({ body }) => body)).toEqual(FINISHED);
    }
  });

  it("tells nothing where a chain came to its rest on a pull request whose passed checks were told, which has not merged", () => {
    expect(bodies({ chain: CHAIN, pullRequest: PASSED }, { chain: { ...CHAIN, state: "rested", since: 30 }, pullRequest: PASSED })).toEqual([[]]);
  });

  it("tells Finished once where a start crossed the read of the merge, so the chain began to run on work already read merged", () => {
    const crossed: Chain = { ...CHAIN, since: 25 };
    expect(bodies({ pullRequest: PULL_REQUEST }, { pullRequest: MERGED }, { chain: crossed, pullRequest: MERGED }, { chain: STOPPED, pullRequest: MERGED })).toEqual([FINISHED, [], []]);
  });

  it("tells one Finished, of the pane, once the agent a finished session left has ended on work whose merge was read beside it, and nothing at the merge or where the pane's end cut that agent (#2076)", () => {
    // The daemon sends each line's state with its lists, so the pane's row of the lists before is known once the agent has ended.
    const at = (chain: Chain, pullRequest: PullRequest, ...pane: Parameters<typeof session>): NoticeLists => {
      const [workItem, sessions] = [of(1, { chain, pullRequest }), [session(...pane)]];
      return lists({ workItems: [{ ...workItem, state: lineState(workItem, [workItem], sessions, KINDS) }], sessions });
    };
    const beside = { state: "finished", stateSince: 15, agentWorks: true } as const;
    for (const chain of [CHAIN, STOPPED]) {
      const states = [at(chain, PASSED, 3, beside), at(chain, MERGED, 3, beside), at(STOPPED, MERGED, 3, beside)];
      const next = (now: NoticeLists) => [...states, now].slice(1).map((after, place) => told(keptLists(states[place] as NoticeLists), after));
      expect(next(at(STOPPED, MERGED, 3, { state: "finished", stateSince: 15 }))).toEqual([[], [], [{ title: "Work item 1", body: "Finished", opens: "work-item/1/pane/3" }]]);
      expect(next(at(STOPPED, MERGED, 3, { state: "finished", stateSince: 15, alive: false }))).toEqual([[], [], []]);
    }
  });

  it("tells of neither for a muted work item, one whose view is in front and one that is archived, and tells of a stop whose pull request is open or closed as before", () => {
    const [before, now] = [{ chain: CHAIN, pullRequest: PASSED }, { chain: STOPPED, pullRequest: MERGED }];
    expect(told(lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, { ...now, muted: true })] }))).toEqual([]);
    expect(told(lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, now)] }), { inFront: { workItem: 1, panes: new Set() } })).toEqual([]);
    expect(told(lists({ workItems: [of(1, before)] }), lists({ archived: [of(1, now)] }))).toEqual([]);
    for (const state of ["open", "closed"] as const) expect(bodies({ chain: CHAIN, pullRequest: { ...PASSED, state } }, { chain: STOPPED, pullRequest: { ...PASSED, state } }), state).toEqual([["Needs you"]]);
  });
});

describe("what is kept of lists until the next ones (#1266)", () => {
  it("tells of a hold on the record once where a check between took it away, from what is kept as from the lists themselves (#2016, S3)", () => {
    const step = { id: 4, does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter", state: "left" as const };
    const decision: Decision = { id: 2, kind: "chosen", says: "The drafts go to a file.", grounds: "None.", by: "crafter", state: "decided", reversal: null, landed: null, since: null, heavy: "It moves every draft.", read: false };
    const holds: [PersonHold, Partial<WorkItem>][] = [["step", { steps: [{ ...step, id: 3, state: "taken" }, step] }], ["read", { decisions: [decision] }], ["record", { unread: [{ line: 3, why: "No line." }] }]];
    for (const [personHold, record] of holds) {
      const open = lists({ workItems: [of(1, { ...record, pullRequest: PULL_REQUEST })] });
      const held = lists({ workItems: [of(1, { ...record, pullRequest: { ...PULL_REQUEST, personHold, held: "Held." } })] });
      const mergesLeftTold = new Map<number, string>();
      const run = [open, held, held, open, held].map((now, at, all) => (at === 0 ? [] : told(keptLists(all[at - 1]!), now, { mergesLeftTold })));
      expect(run.map((notices) => notices.length), personHold).toEqual([0, 1, 0, 0, 0]);
    }
  });

  /** A comparison with what is kept of the lists before gives what one with the lists themselves gives, and tells of nothing against the same lists. */
  const alike = (before: NoticeLists, now: NoticeLists): void => {
    expect(told(keptLists(before), now)).toEqual(told(before, now));
    expect(told(before, now)).not.toEqual([]);
    expect(told(keptLists(now), now)).toEqual([]);
  };

  it.each(WORK_ITEM_KINDS)("tells of %s alike", (_kind, before, now) => {
    alike(lists({ workItems: [of(1, before)] }), lists({ workItems: [of(1, now)] }));
    // One that was archived, and is restored as it was, tells of nothing.
    expect(told(keptLists(lists({ archived: [of(1, now)] })), lists({ workItems: [of(1, now)] }))).toEqual([]);
  });

  it("tells of a session, a request and a published draft alike", () => {
    const batch = { ...PARKS, asked: "batch" as const };
    alike(
      lists({ workItems: [of(1, { request: 7 })], sessions: [session(3, { state: "working" })], repositories: [PROJECT] }),
      lists({ workItems: [of(1, { request: 7, questions: [batch] })], sessions: [session(3, { state: "waiting" })], repositories: [{ ...PROJECT, published: [{ tag: "v0.13.0", title: "", offer: "offered" }] }] }),
    );
  });

  it("holds no commit, no changed file, no decision, no draft and none of an agent's or a question's texts", () => {
    const kept = keptLists(lists({ workItems: [of(1, { questions: [{ ...PARKS, grounds: "Private grounds", options: [{ label: "Main", implies: "Private" }] }], commits: [{ hash: HEAD, subject: "Private subject", author: "dana", date: 5 } as never], decisions: [{ says: "Private decision" } as never] })], sessions: [session(3, { state: "waiting", stateText: "Private words" })], repositories: [{ ...PROJECT, drafts: [{ title: "Private draft" } as never] }] }));
    expect(JSON.stringify(kept)).not.toMatch(/Private|Which base/u);
  });
});

describe("a release whose close stopped for the person (#2016, H4 and H6)", () => {
  const release = (is: ReleaseStopKind | null) => heldRelease({ id: 3, close: closeOf({ says: "Private sentence", ...(is === null ? {} : { stops: { is, at: HEAD } }) }) });
  const at = (is: ReleaseStopKind | null) => lists({ repositories: [PROJECT], releases: [{ ...release(is), repo: "/r/project" } as ListedRelease] });

  it("is told of last, and a click opens the release, which the lists kept for the next comparison hold with its stop and no more of its close", () => {
    const published = { ...at("check"), repositories: [{ ...PROJECT, published: [{ tag: "v0.13.0", title: "Owlery 0.13.0", offer: "offered" as const }] }] };
    expect(told(at(null), published).map(({ title, body, opens }) => [title, body, opens])).toEqual([
      ["Owlery 0.13.0 is published", "Installed signed apps are offered this version.", "window"],
      ["Release 0.8.0 of project", "A check stops the merge", "release/3"],
    ]);
    expect(keptLists(at("check")).releases).toEqual([{ id: 3, repositoryId: 1, version: "0.8.0", close: { stops: { is: "check", at: HEAD } } }]);
    expect(keptLists(at(null)).releases).toEqual([{ id: 3, repositoryId: 1, version: "0.8.0", close: null }]);
    expect(told(keptLists(at("check")), at("check"))).toEqual([]);
  });

  it("is told of by neither where the dialog of its repository is open in a focused window, and is told of over another repository's or a work item's view", () => {
    const over = (release: number | undefined) => told(at(null), at("check"), { inFront: { workItem: 1, panes: new Set(), release } }).length;
    expect([over(1), over(2), over(undefined)]).toEqual([0, 1, 1]);
  });

  it("is told of in no lists of a daemon that lists no release", () => {
    expect([told(at("check"), lists({ repositories: [PROJECT] })), keptLists(lists({})).releases]).toEqual([[], undefined]);
  });
});

describe("the text of what a click opens (#1266, H2)", () => {
  it.each(["window", "work-item/12", "work-item/12/pane/345", "request/7", "release/3"])("reads %s back as what it was written from", (text) => {
    expect(opensText(readOpens(text))).toBe(text);
  });

  it("reads any other text as the window", () => {
    for (const text of ["", "window/1", "work-item/", "work-item/x", "work-item/1/pane/", "work-item/1/pane/2/3", "work-item/-1", "request/", "request/1\n", " request/1", "Request/1", "release/", "release/x", "release/1/2"]) expect(readOpens(text)).toEqual({ at: "window" });
  });
});
