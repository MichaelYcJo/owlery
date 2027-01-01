// layer: logic
// What the daemon gathers while no window is connected, and where it goes
// (`src/daemon/daemon-notices.ts`, #1266 N3 to N12), on a clock of the cases'
// own, with lists made by the case and a program that notes what it was
// handed. The program run for real is `notice-program.test.ts`'s, and the
// daemon that builds the lists `daemon-notices-run.test.ts`'s.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NoticesSubject, type NoticesOptions } from "../src/daemon/daemon-notices";
import type { HandedNotice, Notifier, NotifierRun } from "../src/daemon/notifier";
import { STOPPED_WAITING } from "../src/daemon/stay";
import type { Notice, NoticeLists } from "../src/shared/notices";
import type { Question } from "../src/shared/protocol-decisions";
import type { PersonHold, PullRequest } from "../src/shared/protocol-github";
import type { ListedRelease, ReleaseStop } from "../src/shared/protocol-release";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { closeOf, heldRelease } from "./held-release";
import { KINDS, LOGIN, PROJECT, session } from "./view-fixtures";

const PROGRAM: Notifier = { command: ["/bin/show"], needs: "/Owlery.app/notices.js" };
const PARKS: Question = { id: 1, asks: "Which base?", grounds: "None.", by: "inspector", options: [], default: null, answer: null, since: 5 };
const HEAD = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";

const idle = (id: number, fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work item ${String(id)}`, ...fields });
/** A release of `PROJECT` whose close stopped, or waits for nobody. */
const release = (stops: ReleaseStop | null, id = 7): ListedRelease => ({ ...heldRelease({ id, close: closeOf(stops === null ? {} : { stops, heldForPerson: true }) }), repo: PROJECT.folder });
const parked = (id: number, fields: Partial<WorkItem> = {}): WorkItem => idle(id, { questions: [PARKS], ...fields });
const lists = (workItems: WorkItem[], fields: Partial<NoticeLists> = {}): NoticeLists => ({ sessions: [], workItems, archived: [], repositories: [], ...fields });
const waits = (id: number) => ({ title: `Work item ${String(id)}`, body: "Waiting for your answer", opens: `work-item/${String(id)}` });

/** The subject, past the daemon's first read and with lists of three work items in which nothing happened, unless `fresh`. `told` is what the store keeps of the holds of merges told, and `rings` of the rings told. `handed` is what the program was handed at each run, and `answer` ends the oldest run with why. */
function subject({ window = false, fresh = false, told = new Map(), rings = new Map(), ...options }: Partial<NoticesOptions> & { window?: boolean; fresh?: boolean; told?: Map<number, string>; rings?: Map<number, readonly number[]> } = {}) {
  const state = { window };
  const handed: (readonly HandedNotice[])[] = [];
  const answers: ((why: string | null) => void)[] = [];
  const ended: number[] = [];
  const logged: string[] = [];
  const run = (_program: Notifier, notices: readonly HandedNotice[]): NotifierRun => {
    const at = handed.push(notices) - 1;
    return { ended: new Promise((resolve) => answers.push(resolve)), end: () => void ended.push(at) };
  };
  const notices = new NoticesSubject({ paneKinds: KINDS, runDir: "/run", notifier: PROGRAM, ...options }, { windowStands: () => state.window, run, log: (line) => void logged.push(line), mergesTold: () => told, keepTold: (id, hold) => void told.set(id, hold), ringsTold: () => rings, keepRing: (id, ring) => void (ring === null ? rings.delete(id) : rings.set(id, ring)) });
  if (!fresh) {
    notices.begins();
    notices.take(lists([1, 2, 3, 4, 5].map((id) => idle(id))));
  }
  /** What each run was handed, without the identifiers. */
  const said = () => handed.map((run) => run.map(({ title, body }) => ({ title, body })));
  return { notices, state, handed, said, ended, logged, answer: async (why: string | null) => (answers.shift()?.(why), await vi.advanceTimersByTimeAsync(0)) };
}

/** The five work items, those named parked with a question. */
const withParked = (...ids: number[]): NoticeLists => lists([1, 2, 3, 4, 5].map((id) => (ids.includes(id) ? parked(id) : idle(id))));

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("what happens while no window is connected (#1266)", () => {
  it("is handed on once, 5 s after the first of it, with an identifier that names the run folder and what a click opens", () => {
    const s = subject();
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(3_000);
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(1_999);
    expect(s.handed).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(s.said()).toEqual([[1, 2].map((id) => ({ title: `Work item ${String(id)}`, body: "Waiting for your answer" }))]);
    // The first 12 digits of `printf /run | shasum -a 256`.
    expect(s.handed[0]!.map(({ id }) => id.replace(/[0-9a-f-]{36}/u, "<unique>"))).toEqual(["owlery:b3d46fe883f3:<unique>:work-item/1", "owlery:b3d46fe883f3:<unique>:work-item/2"]);
    expect(new Set(s.handed[0]!.map(({ id }) => id.split(":")[2])).size).toBe(2);
    // The same lists again tell of nothing more.
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(600_000);
    expect(s.handed).toHaveLength(1);
  });

  it("goes again 60 s after the last hand at the soonest, with all that came meanwhile", () => {
    const s = subject();
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(5_000);
    vi.advanceTimersByTime(10_000);
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(40_000);
    s.notices.take(withParked(1, 2, 3));
    vi.advanceTimersByTime(9_999);
    expect(s.handed).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(s.said()[1]?.map(({ title }) => title)).toEqual(["Work item 2", "Work item 3"]);
    // Long after the last hand, the gathering alone is waited for.
    vi.advanceTimersByTime(300_000);
    s.notices.take(withParked(1, 2, 3, 4));
    vi.advanceTimersByTime(5_000);
    expect(s.handed).toHaveLength(3);
  });

  it("is timed from its own first notice alone, whatever else was gathered before it", () => {
    const s = subject();
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(3_000);
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(1_000);
    s.notices.take(withParked(1, 2, 3));
    vi.advanceTimersByTime(1_000);
    s.notices.take(withParked(1, 2, 3, 4));
    vi.advanceTimersByTime(59_999);
    expect(s.handed).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(s.handed).toHaveLength(2);
    // What a window took leaves no hand of its own for what comes once that window left.
    const left = subject();
    left.notices.take(withParked(1));
    vi.advanceTimersByTime(3_000);
    left.notices.forWindow();
    left.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(4_999);
    expect(left.handed).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(left.handed).toHaveLength(1);
  });

  it("goes, where one work item's four checks failed at once, as one notification that is titled by it, names the first and opens it", () => {
    const s = subject();
    const failing = (id: number, ...names: string[]): WorkItem => idle(id, { pullRequest: { number: id, url: `https://github.com/o/r/pull/${String(id)}`, state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [], listCount: 0, readAt: 10, failure: null, failedChecks: names.map((name) => ({ name, head: HEAD, since: 10, link: null, output: "none" as const })) } });
    s.notices.take(lists([failing(1, "lint", "types", "unit", "app"), parked(2), idle(3), idle(4), idle(5)]));
    vi.advanceTimersByTime(5_000);
    expect(s.said()).toEqual([[{ title: "Work item 2", body: "Waiting for your answer" }, { title: "Work item 1", body: "Check failed: lint, and 3 more" }]]);
    expect(s.handed[0]!.map(({ id }) => id.split(":")[3])).toEqual(["work-item/2", "work-item/1"]);
  });

  it("keeps the pane a click opens where all that happened in a work item happened in that pane, and opens its view otherwise, and leaves what tells of no single work item alone", () => {
    const both = [1, 2].map((workItemId) => session(6 + workItemId, { workItemId, state: "waiting" }));
    const s = subject();
    s.notices.take(lists(withParked().workItems.slice(), { sessions: both }));
    s.notices.take(lists(withParked().workItems.slice(), { sessions: both.map((pane) => ({ ...pane, state: "finished" as const })) }));
    // Work item 2 is parked beside its pane's two states, and the session of no work item is a subject of its own.
    s.notices.take(lists(withParked(2).workItems.slice(), { sessions: [...both.map((pane) => ({ ...pane, state: "finished" as const })), session(9, { workItemId: null, state: "finished" })] }));
    vi.advanceTimersByTime(5_000);
    expect(s.handed[0]!.map(({ title, body, id }) => [title, body, id.split(":")[3]])).toEqual([
      ["Work item 1", "Needs you, and 1 more", "work-item/1/pane/7"],
      ["Work item 2", "Needs you, and 2 more", "work-item/2"],
      ["Claude Code", "Finished", "window"],
    ]);
  });

  it("goes as it is where up to three things happened, two of them in one work item, and leaves a request of several work items and each session of no work item a notification of its own where more did", () => {
    const pane = (id: number, workItemId: number | null) => session(id, { workItemId, state: "finished" });
    const plain = withParked().workItems.slice();
    const said = (...now: Parameters<typeof lists>): string[][] => {
      const s = subject();
      s.notices.take(lists(plain.map((workItem) => (workItem.id < 3 ? { ...workItem, request: 7 } : workItem))));
      s.notices.take(lists(...now));
      vi.advanceTimersByTime(5_000);
      return s.said()[0]!.map(({ title, body }) => [title, body]);
    };
    expect(said(plain, { sessions: [pane(6, 1), pane(7, 1), pane(8, 2)] })).toEqual([["Work item 1", "Finished"], ["Work item 1", "Finished"], ["Work item 2", "Finished"]]);
    expect(said(plain, { sessions: [pane(6, 1), pane(7, 1), pane(8, null), pane(9, null)] })).toEqual([["Work item 1", "Finished, and 1 more"], ["Claude Code", "Finished"], ["Claude Code", "Finished"]]);
    const asked = plain.map((workItem) => (workItem.id < 3 ? { ...workItem, request: 7, questions: [{ ...PARKS, asked: "batch" as const }] } : workItem));
    expect(said(asked, { sessions: [pane(6, 1), pane(7, 1), pane(8, 1)] })).toEqual([["Work item 1", "Finished, and 2 more"], ["Work item 1 and 1 more", "Waiting for answers"]]);
  });

  it("goes as three notifications where three things happened, and as one that counts them and opens the window where more than three work items or other subjects have something", () => {
    const three = subject();
    three.notices.take(withParked(1, 2, 3));
    vi.advanceTimersByTime(5_000);
    expect(three.handed[0]).toHaveLength(3);
    const more = subject();
    more.notices.take(withParked(1, 2, 3));
    // A session of work item 1, one of no work item, and a published draft: the count of the work items holds neither of the last two and work item 1 once.
    const now = lists(withParked(1, 2, 3).workItems.slice(), { sessions: [session(7, { workItemId: 1, state: "waiting" }), session(8, { workItemId: null, state: "finished" })], repositories: [{ ...PROJECT, published: [{ tag: "v1", title: "One", offer: "offered" }] }] });
    more.notices.take(now);
    vi.advanceTimersByTime(5_000);
    expect(more.said()).toEqual([[{ title: "Owlery", body: "6 things happened in 3 work items" }]]);
    expect(more.handed[0]![0]!.id).toMatch(/:window$/u);
  });

  it("counts the work items of a request whose batch is ready", () => {
    const s = subject({ fresh: true });
    s.notices.begins();
    const asked = (id: number, request: number, ready: boolean) => idle(id, { request, ...(ready ? { questions: [{ ...PARKS, asked: "batch" as const }] } : {}) });
    s.notices.take(lists([asked(1, 7, false), asked(2, 7, false), ...[3, 4, 5].map((id) => asked(id, id + 10, false))]));
    s.notices.take(lists([asked(1, 7, true), asked(2, 7, true), ...[3, 4, 5].map((id) => asked(id, id + 10, true))]));
    vi.advanceTimersByTime(5_000);
    expect(s.said()).toEqual([[{ title: "Owlery", body: "4 things happened in 5 work items" }]]);
  });

  it("goes in the `ready` of a window that connects while it gathers, and is then handed to nobody else", () => {
    const s = subject();
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(4_000);
    expect(s.notices.forWindow()).toEqual({ notices: [waits(1)] });
    s.state.window = true;
    // The window's page tells what comes now, and tells it before it leaves.
    s.notices.take(withParked(1, 2));
    s.state.window = false;
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(600_000);
    expect(s.handed).toEqual([]);
    expect(s.notices.forWindow()).toEqual({});
    // More than three go to the window as the one that counts them.
    s.notices.take(lists([1, 2, 3, 4, 5].map((id) => idle(id))));
    s.notices.take(withParked(1, 2, 3, 4));
    expect(s.notices.forWindow()).toEqual({ notices: [{ title: "Owlery", body: "4 things happened in 4 work items", opens: "window" }] });
  });

  it("is told of none that the daemon found before its first whole read ended, however much changed while it did not run", () => {
    const s = subject({ fresh: true });
    s.notices.take(lists([1, 2, 3, 4, 5].map((id) => idle(id))));
    s.notices.take(withParked(1, 2, 3, 4));
    s.notices.begins();
    s.notices.take(withParked(1, 2, 3, 4));
    vi.advanceTimersByTime(600_000);
    expect(s.handed).toEqual([]);
    expect(s.notices.forWindow()).toEqual({});
    s.notices.take(withParked(1, 2, 3, 4, 5));
    vi.advanceTimersByTime(5_000);
    expect(s.said()).toEqual([[{ title: "Work item 5", body: "Waiting for your answer" }]]);
  });

  it("is told where a window was sent the lists and left before the first whole read ended, since no window raises it any more", () => {
    const s = subject({ fresh: true, window: true });
    s.notices.take(lists([1, 2, 3, 4, 5].map((id) => idle(id))));
    expect(s.notices.forWindow()).toEqual({});
    // While it stands, the window raises what the read finds.
    s.notices.take(withParked(1));
    s.state.window = false;
    s.notices.take(withParked(1, 2));
    vi.advanceTimersByTime(5_000);
    expect(s.said()).toEqual([[{ title: "Work item 2", body: "Waiting for your answer" }]]);
  });

  it("holds no notice of a muted work item, nor of an archived one", () => {
    const s = subject();
    s.notices.take(lists([parked(1, { muted: true }), idle(2)], { archived: [parked(3, { archivedAt: 5 })] }));
    vi.advanceTimersByTime(5_000);
    expect(s.handed).toEqual([]);
  });

  it("reads a pane's change though the daemon changes the pane's facts in place", () => {
    const s = subject();
    const pane = session(7, { state: "working" });
    s.notices.take(lists([idle(1)], { sessions: [pane] }));
    pane.state = "waiting";
    s.notices.take(lists([idle(1)], { sessions: [pane] }));
    vi.advanceTimersByTime(5_000);
    expect(s.said()).toEqual([[{ title: "Work item 1", body: "Needs you" }]]);
  });

  describe("the end of a way back, which reads as ended again once GitHub lists the new head's checks (N5)", () => {
    const back = (why: string, commit = HEAD): NoticeLists => lists([idle(1, { inspection: { state: "cleared", commit, why: null }, cameBack: { events: [{ kind: "check", name: "records", batch: 1, close: "fixed" }], cleared: commit }, pullRequest: { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: commit, pushed: commit, checks: "pending", list: [], listCount: 0, readAt: 10, failure: null }, state: { is: why === "checks" ? "working" : "cleared", why, since: null } })]);
    const CLEARED_AGAIN = "Inspection cleared again after check records came back";

    it("is told by the daemon once, and named to the window that connects", () => {
      const s = subject();
      s.notices.take(back("checks"));
      s.notices.take(back("cleared"));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[{ title: "Work item 1", body: CLEARED_AGAIN }]]);
      s.notices.take(back("checks"));
      s.notices.take(back("cleared"));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toHaveLength(1);
      expect(s.notices.forWindow()).toEqual({ wayBacksTold: [{ workItemId: 1, commit: HEAD }] });
      // A work item that is gone is named no more.
      s.notices.take(lists([idle(2)]));
      expect(s.notices.forWindow()).toEqual({});
    });

    it("is told by the daemon not at all where a window told it, and again at another cleared commit", () => {
      const s = subject();
      s.state.window = true;
      s.notices.take(back("checks"));
      s.notices.take(back("cleared"));
      s.state.window = false;
      s.notices.take(back("checks"));
      s.notices.take(back("cleared"));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toEqual([]);
      s.notices.take(back("checks", "1".repeat(40)));
      s.notices.take(back("cleared", "1".repeat(40)));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[{ title: "Work item 1", body: CLEARED_AGAIN }]]);
    });
  });

  describe("a merge the person gave Owlery that is left to them, whose hold a read takes away while a check runs and a later one sets again (#1641)", () => {
    const REFUSED = "Owlery's merge did not go through: no.";
    const URL = "https://github.com/o/r/pull/12";
    const left = (hold: "call" | "base" | null, fields: Partial<WorkItem> = {}): NoticeLists =>
      lists([idle(1, { pullRequest: { number: 12, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: hold === null ? "pending" : "passed", list: [], listCount: 0, readAt: 10, failure: null, ...(hold === null ? {} : { personHold: hold, held: REFUSED }) }, ...fields })]);
    const CALL = { title: "Work item 1", body: "GitHub did not merge the pull request" };
    const BASE = { title: "Work item 1", body: "The merge of the base is yours" };
    const NAMED = { mergesLeftTold: [{ workItemId: 1, refusal: JSON.stringify([URL, HEAD, "call", REFUSED]) }] };

    it("is told by the daemon once and named to the window that connects, and a second one of another kind is told too", () => {
      const s = subject();
      s.notices.take(left(null));
      s.notices.take(left("call"));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[CALL]]);
      expect(s.handed[0]![0]!.id).toMatch(/:work-item\/1$/u);
      s.notices.take(left(null));
      expect(s.notices.forWindow()).toEqual(NAMED);
      s.notices.take(left("call"));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toHaveLength(1);
      s.notices.take(left("base"));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[CALL], [BASE]]);
      // A work item that is gone is named no more.
      s.notices.take(lists([idle(2)]));
      expect(s.notices.forWindow()).toEqual({});
    });

    it("is told by the daemon not at all where a window told it and then left, and a second one of another kind is", () => {
      const s = subject();
      s.notices.take(left(null));
      s.state.window = true;
      s.notices.take(left("call"));
      s.notices.take(left(null));
      s.state.window = false;
      s.notices.take(left("call"));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toEqual([]);
      s.notices.take(left("base"));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[BASE]]);
    });

    it("goes in the `ready` of a window that connects while it gathers, which names it as told", () => {
      const s = subject();
      s.notices.take(left(null));
      s.notices.take(left("call"));
      expect(s.notices.forWindow()).toEqual({ notices: [{ ...CALL, opens: "work-item/1" }], ...NAMED });
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toEqual([]);
    });

    it("is told of none for a muted work item", () => {
      const s = subject();
      s.notices.take(left(null, { muted: true }));
      s.notices.take(left("call", { muted: true }));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toEqual([]);
      expect(s.notices.forWindow()).toEqual(NAMED);
    });
  });

  describe("a release whose close stopped for the person (#2016, S16 and S18)", () => {
    const at = (stops: ReleaseStop | null, workItems: WorkItem[] = withParked().workItems.slice()): NoticeLists => lists(workItems, { repositories: [PROJECT], releases: [release(stops)] });
    const [SETTLE, NEXT] = [{ is: "settle", at: HEAD }, { is: "settle", at: "1".repeat(40) }] as const;
    const TOLD = { title: "Release 0.8.0 of project", body: "The settle waits for you" };
    const names = ({ is, at: place }: ReleaseStop) => ({ releaseStopsTold: [{ releaseId: 7, stop: JSON.stringify([is, place]) }] });

    it("is told by the daemon once, though the stop goes and comes again, once more at another, and named to the window that connects, until the release is gone", () => {
      const s = subject();
      s.notices.take(at(null));
      s.notices.take(at(SETTLE));
      vi.advanceTimersByTime(5_000);
      expect([s.said(), s.handed[0]![0]!.id.split(":")[3]]).toEqual([[[TOLD]], "release/7"]);
      s.notices.take(at(null));
      s.notices.take(at(SETTLE));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toHaveLength(1);
      expect(s.notices.forWindow()).toEqual(names(SETTLE));
      s.notices.take(at(NEXT));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[TOLD], [TOLD]]);
      s.notices.take(lists([]));
      expect(s.notices.forWindow()).toEqual({});
    });

    it("goes in the `ready` of a window that connects while it gathers, and is told by the daemon not at all where a window was sent it", () => {
      const s = subject();
      s.notices.take(at(null));
      s.notices.take(at(SETTLE));
      expect(s.notices.forWindow()).toEqual({ notices: [{ ...TOLD, opens: "release/7" }], ...names(SETTLE) });
      s.state.window = true;
      s.notices.take(at(NEXT));
      s.state.window = false;
      s.notices.take(at(null));
      s.notices.take(at(NEXT));
      vi.advanceTimersByTime(600_000);
      expect(s.handed).toEqual([]);
    });

    it("stands alone among more notices than go apart, and is counted with them, in no work item", () => {
      const s = subject();
      s.notices.take(at(null));
      const failing = (id: number): WorkItem => idle(id, { questions: [PARKS], chain: { state: "stopped", says: "", since: 5, stages: [] } });
      s.notices.take(at(SETTLE, [failing(1), failing(2), ...[3, 4, 5].map((id) => idle(id))]));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[{ title: "Work item 1", body: "Waiting for your answer, and 1 more" }, { title: "Work item 2", body: "Waiting for your answer, and 1 more" }, TOLD]]);
      s.notices.take(at(NEXT, withParked(3, 4, 5).workItems.slice()));
      vi.advanceTimersByTime(600_000);
      expect(s.said()[1]).toEqual([{ title: "Owlery", body: "4 things happened in 3 work items" }]);
    });
  });

  it("is handed on at once where the daemon ends by itself, which waits for the program, and is dropped at its close, which ends the program", async () => {
    const s = subject();
    expect(s.notices.handOnNow()).toBeUndefined();
    s.notices.take(withParked(1));
    const shown = s.notices.handOnNow();
    expect(s.said()).toEqual([[{ title: "Work item 1", body: "Waiting for your answer" }]]);
    let over = false;
    void shown!.then(() => (over = true));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(over).toBe(false);
    await s.answer(null);
    expect(over).toBe(true);
    // The wait between two hands does not hold what the daemon hands on as it ends.
    s.notices.take(withParked(1, 2));
    void s.notices.handOnNow();
    expect(s.handed).toHaveLength(2);
    s.notices.take(withParked(1, 2, 3));
    s.notices.close();
    expect(s.ended).toEqual([1]);
    s.notices.take(withParked(1, 2, 3, 4));
    await vi.advanceTimersByTimeAsync(600_000);
    expect(s.handed).toHaveLength(2);
    // The run the close ended is no failure to say.
    await s.answer("1 of 1: its program ended with no answer (SIGKILL)");
    expect(s.logged).toEqual([]);
  });

  it("goes with the merges and releases the daemon stops waiting for as it ends at the limit of its waits, counted with them where more than three go (#2049, S10 and S20)", () => {
    const [one, two, three] = [1, 2, 3].map((id) => ({ title: `Work item ${String(id)}`, body: STOPPED_WAITING.merge, opens: `work-item/${String(id)}` })) as [Notice, Notice, Notice];
    const closes: Notice = { title: "Release 0.8.0 of project", body: STOPPED_WAITING.release, opens: "release/7" };
    const said = (parks: number[], ...notices: Notice[]): string[][] => {
      const s = subject();
      s.notices.take(withParked(...parks));
      s.notices.stopsWaiting(notices);
      expect(s.handed).toEqual([]);
      void s.notices.handOnNow();
      vi.advanceTimersByTime(600_000);
      expect(s.handed.length).toBeLessThanOrEqual(1);
      expect(s.logged).toEqual([]);
      return (s.handed[0] ?? []).map(({ title, body, id }) => [title, body, id.split(":")[3]!]);
    };
    expect(said([4], one, closes)).toEqual([["Work item 4", "Waiting for your answer", "work-item/4"], [one.title, one.body, one.opens], [closes.title, closes.body, closes.opens]]);
    expect(said([], one, two, three, closes)).toEqual([["Owlery", "Owlery stopped waiting for 3 merges and 1 release in the background after six hours. Open Owlery to go on", "window"]]);
    // A group of one work item's notices says first what the daemon stopped waiting for.
    expect(said([1, 2], one, two)).toEqual([one, two].map(({ title, body, opens }) => [title, `${body}, and 1 more`, opens]));
    const counted = (parks: number[], ...notices: Notice[]): string => said(parks, ...notices)[0]![1]!;
    const others = (count: number): Notice[] => Array.from({ length: count }, (_, at) => ({ ...closes, opens: `release/${String(at + 1)}` }));
    expect([counted([1, 2, 3], closes), counted([2, 3, 4], one), counted([4], one, two, three), counted([4, 5], ...others(2)), counted([], ...others(4))]).toEqual([
      "Owlery stopped waiting for 1 release in the background after six hours, and 3 other things happened. Open Owlery to go on",
      "Owlery stopped waiting for 1 merge in the background after six hours, and 3 other things happened. Open Owlery to go on",
      "Owlery stopped waiting for 3 merges in the background after six hours, and 1 other thing happened. Open Owlery to go on",
      "Owlery stopped waiting for 2 releases in the background after six hours, and 2 other things happened. Open Owlery to go on",
      "Owlery stopped waiting for 4 releases in the background after six hours. Open Owlery to go on",
    ]);
    expect(said([])).toEqual([]);
  });

  it("is said on one line of the log where the program did not show it, and not tried again", async () => {
    const s = subject();
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(5_000);
    await s.answer("1 of 1: macOS refused it");
    expect(s.logged).toEqual(["notifications not shown, 1 of 1: macOS refused it"]);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(s.handed).toHaveLength(1);
    s.notices.take(withParked(1, 2));
    await vi.advanceTimersByTimeAsync(5_000);
    await s.answer(null);
    expect(s.logged).toHaveLength(1);
  });

  it("starts nothing in a daemon that was given no program, and is dropped where no window took it in that time", () => {
    const s = subject({ notifier: undefined });
    s.notices.take(withParked(1));
    vi.advanceTimersByTime(5_000);
    expect(s.handed).toEqual([]);
    expect(s.notices.forWindow()).toEqual({});
    s.notices.take(withParked(1, 2));
    expect(s.notices.forWindow()).toEqual({ notices: [waits(2)] });
    s.notices.stopsWaiting([]);
    expect(s.logged).toEqual([]);
    // What the daemon stops waiting for as it ends is told by nobody else, so the log says it was not shown (#2049, S19).
    s.notices.stopsWaiting([waits(1), waits(2)]);
    expect([s.logged, s.notices.handOnNow(), s.handed]).toEqual([["notifications not shown, the daemon was given no program that shows them"], undefined, []]);
  });
});

describe("a hold of a merge told once, over a daemon that starts again (#2016, S3)", () => {
  const STEP = { id: 3, does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter", state: "left" as const, since: null };
  const DECISION = { id: 4, kind: "local", says: "A file.", grounds: "None.", by: "crafter", state: "decided", heavy: "It is costly.", read: false, since: null } as unknown as WorkItem["decisions"][number];
  /** What each hold of the person's is judged by beside its sentence. A hold of a later build has no row here, and the table then does not build. */
  const HOLDS: Record<PersonHold, { pull?: Partial<PullRequest>; item?: Partial<WorkItem> }> = {
    call: {}, base: {}, read: { item: { decisions: [DECISION] } }, record: { item: { unread: [{ line: 3, why: "No line." }] } }, reversal: { item: { decisions: [{ ...DECISION, heavy: null, state: "reversed" }] } }, step: { item: { steps: [STEP] } }, into: {}, draft: {}, local: {}, method: {}, folder: {}, branch: {}, head: {}, several: {}, body: {}, start: {}, check: {}, queue: {}, route: {},
    commit: { pull: { refusedCommit: "step 3" } }, unread: { pull: { unreadSince: 5 } },
  };
  const PULL: PullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "passed", list: [], listCount: 0, readAt: 10, failure: null };

  it.each(Object.keys(HOLDS) as PersonHold[])("tells nobody again of the hold %s where the lists of the next daemon hold it only once its own reads found it, and tells of it at another pull request", (personHold) => {
    const { pull, item } = HOLDS[personHold];
    const at = (more: Partial<PullRequest> = {}): NoticeLists => lists([idle(1, { ...item, pullRequest: { ...PULL, personHold, held: "The hold.", ...pull, ...more } })]);
    const none = lists([idle(1, { ...item, pullRequest: { ...PULL, held: "No inspection is cleared." } })]);
    const told = new Map<number, string>();
    const over = (...each: NoticeLists[]): number => {
      const s = subject({ fresh: true, told });
      s.notices.take(none);
      s.notices.begins();
      for (const next of each) s.notices.take(next);
      vi.advanceTimersByTime(5_000);
      return s.said().flat().length;
    };
    // The store holds what a daemon told, and the one after it starts from that.
    expect([over(at()), over(at()), over(none, at()), over(at({ url: "https://github.com/o/r/pull/13" }))]).toEqual([1, 0, 0, 1]);
  });

  describe("in the store only once it was told", () => {
    const HELD = lists([idle(1, { pullRequest: { ...PULL, personHold: "commit", held: "The hold.", refusedCommit: "branch owlery/new" } })]);
    const NONE = lists([idle(1, { pullRequest: { ...PULL, held: "No inspection is cleared." } })]);
    const KEY = JSON.stringify([PULL.url, null, "commit", "branch owlery/new"]);
    /** A daemon with no window on what the store holds as told, whose first lists hold no hold. */
    const next = (told: Map<number, string>, window = false) => {
      const s = subject({ fresh: true, told, window });
      s.notices.take(NONE);
      return s;
    };

    it("is told by the next daemon where this one closed while its notice waited, and by none after its notice went", () => {
      const told = new Map<number, string>();
      const closes = next(told);
      closes.notices.begins();
      closes.notices.take(HELD);
      closes.notices.close();
      expect([...told]).toEqual([]);
      const tells = next(told);
      tells.notices.begins();
      tells.notices.take(HELD);
      expect([...told]).toEqual([]);
      vi.advanceTimersByTime(5_000);
      expect([tells.handed.length, ...told]).toEqual([1, [1, KEY]]);
    });

    it("is told by the next daemon where this one found it with no window before its first whole read ended, though another notice of the work item went since", () => {
      const told = new Map<number, string>();
      const early = next(told);
      early.notices.take(HELD);
      early.notices.begins();
      early.notices.take({ ...HELD, workItems: HELD.workItems.map((workItem) => ({ ...workItem, questions: [PARKS] })) });
      vi.advanceTimersByTime(5_000);
      expect([early.said(), [...told]]).toEqual([[[{ title: "Work item 1", body: "Waiting for your answer" }]], []]);
      const tells = next(told);
      tells.notices.begins();
      tells.notices.take(HELD);
      vi.advanceTimersByTime(5_000);
      expect(tells.said()).toEqual([[{ title: "Work item 1", body: "A commit the merge waits for was refused" }]]);
    });

    it("is told by no later daemon where a window was sent it, or connected after it was found", () => {
      const [sent, connected] = [new Map<number, string>(), new Map<number, string>()];
      next(sent, true).notices.take(HELD);
      const s = next(connected);
      s.notices.take(HELD);
      s.notices.forWindow();
      expect([[...sent], [...connected]]).toEqual([[[1, KEY]], [[1, KEY]]]);
    });
  });

  describe("the ring of work items that wait for each other (#1004)", () => {
    const TOLD = { title: "Work item 1 and 1 more", body: "These work items wait for each other, and none starts while they do: “Work item 1” and “Work item 2”" };
    const on = (id: number, ring: number[]): WorkItem => idle(id, { baseBranch: "main", issue: { number: ring[0]!, title: "", url: "" }, ring });
    const RING = lists([on(1, [7, 8]), on(2, [8, 7]), idle(3)]);
    const NO_RING = lists([idle(1), idle(2), idle(3)]);
    /** A daemon that starts on the rings told the store holds, before it took any lists. */
    const next = (rings: Map<number, readonly number[]>, window = false) => subject({ rings, window, fresh: true });

    it("is told once by the daemon that finds it in its first lists, before its first whole read ended, and by no later one while it stands", () => {
      const rings = new Map<number, readonly number[]>();
      const s = next(rings);
      s.notices.take(RING);
      expect([...rings]).toEqual([]);
      vi.advanceTimersByTime(5_000);
      s.notices.begins();
      s.notices.take(RING);
      vi.advanceTimersByTime(60_000);
      expect([s.said(), [...rings]]).toEqual([[[TOLD]], [[1, [7, 8]], [2, [8, 7]]]]);
      const later = next(rings);
      later.notices.take(RING);
      vi.advanceTimersByTime(60_000);
      expect(later.handed).toEqual([]);
    });

    it("is told again once it ended and was made anew, by the same daemon and by a later one that finds it anew", () => {
      const rings = new Map<number, readonly number[]>([[1, [7, 8]], [2, [8, 7]]]);
      const s = next(rings);
      for (const each of [RING, NO_RING]) s.notices.take(each);
      expect([...rings]).toEqual([]);
      s.notices.take(RING);
      vi.advanceTimersByTime(5_000);
      s.notices.take(NO_RING);
      const later = next(rings);
      later.notices.take(RING);
      vi.advanceTimersByTime(5_000);
      expect([s.said(), later.said()]).toEqual([[[TOLD]], [[TOLD]]]);
    });

    it("goes to the window that connects first where it was found before the lists the window is sent, and is told by the daemon no more where a window was sent it", () => {
      const [found, sent] = [new Map<number, readonly number[]>(), new Map<number, readonly number[]>()];
      const s = next(found);
      s.notices.take(RING);
      expect(s.notices.forWindow().notices).toEqual([{ ...TOLD, opens: "work-item/1" }]);
      next(sent, true).notices.take(RING);
      expect([found, sent].map((rings) => [...rings.keys()])).toEqual([[1, 2], [1, 2]]);
      vi.advanceTimersByTime(60_000);
      expect(s.handed).toEqual([]);
    });

    it("is told by the next daemon where this one closed before its notice went", () => {
      const rings = new Map<number, readonly number[]>();
      const s = next(rings);
      s.notices.take(RING);
      s.notices.close();
      const later = next(rings);
      later.notices.take(RING);
      vi.advanceTimersByTime(5_000);
      expect([s.said(), later.said()]).toEqual([[], [[TOLD]]]);
    });

    it("counts the work items it names where more than three notices go as one", () => {
      const s = subject();
      s.notices.take(lists([on(1, [7, 8]), on(2, [8, 7]), parked(3), parked(4), parked(5)]));
      vi.advanceTimersByTime(5_000);
      expect(s.said()).toEqual([[{ title: "Owlery", body: "4 things happened in 5 work items" }]]);
    });
  });

  it("takes the lists and tells of the hold where the store cannot be written, and says so in the log", () => {
    const told = Object.assign(new Map<number, string>(), { set: () => { throw new Error("no space left on device"); } });
    const s = subject({ told });
    s.notices.take(lists([idle(1, { pullRequest: { ...PULL, personHold: "draft", held: "The hold." } })]));
    vi.advanceTimersByTime(5_000);
    expect(s.said().flat()).toEqual([{ title: "Work item 1", body: "The pull request is a draft, so its merge waits for you" }]);
    expect(s.logged).toEqual(["what you were told of merges and of work items that wait for each other was not written: no space left on device"]);
  });
});
