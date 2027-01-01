// layer: logic
// What the board of a milestone holds (`src/renderer/view/board.ts`, #1004 and
// #724's `frame/design.md` H7, S26 and S28): the milestones its menu lists,
// whose lanes stand in it and in which order, what each lane says, where a
// press on a node leads, and the release's own steps over the states a close
// gives a release. The words of a step are ./path-words.test.ts's and what
// happens now ./path-live.test.ts's. How the page draws it and what it asks
// for is ./board.test.ts's.
import { describe, expect, it } from "vitest";
import { boardCount, boardLanes, type BoardLists, CLOSED_ISSUE_SAYS, DIRECT_SAYS, type Lane, type LaneKnown, listsSay, milestoneGroups, newestReading, NO_WORK_ITEM_SAYS, NOTHING_YET_SAYS, type Picked, pickSays, READING_SAYS, releaseLane, workItemsOf } from "../src/renderer/view/board";
import { NO_RECORDS_SAYS } from "../src/renderer/view/path";
import type { Asked } from "../src/renderer/view/release";
import type { ListedRelease, Milestone, MilestoneReading, ReleaseClose } from "../src/shared/protocol-release";
import type { PathStep, WorkPath } from "../src/shared/protocol-path";
import type { Repository } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { closeOf, heldRelease, RELEASE_PULL_REQUEST } from "./held-release";
import { heldPath, LONG_WORK } from "./path-records";
import { LOGIN } from "./view-fixtures";

const PICKED: Picked = { repoId: 1, repo: "/work/project", number: 33, title: "release: 0.8.0" };
const issue = (number: number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}` });
const reading = (open: number[], closed: number[] = [], more: Partial<MilestoneReading> = {}): MilestoneReading => ({ open: open.map(issue), closed: closed.map(issue), cut: false, readAt: 10, ...more });
const work = (id: number, number: number | null, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work ${String(id)}`, issue: number === null ? null : issue(number), recorded: { framed: true, rounds: 1, gate: null, verdict: null }, branchHead: "a".repeat(40), ...more });
const release = (more: Partial<ListedRelease> = {}): ListedRelease => ({ ...heldRelease({ milestone: { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null } }), repo: "/work/project", ...more });
const NONE: BoardLists = { workItems: [], archived: [], releases: [] };
const plan: PathStep = { kind: "plan", record: "frame/plan.md", phases: 1 };
const pathOf = (steps: PathStep[], more: Partial<WorkPath> = {}): WorkPath => ({ head: "a", steps, earlier: [], unplaced: [], unread: [], phases: [], unverified: null, buildAfter: null, order: [], orderInWords: 0, ...more });
const knows = (read: LaneKnown["read"], state: LaneKnown["state"] = null): LaneKnown => ({ state, read, beside: { workItems: [], turn: null, now: 0 } });

/** The lanes with what the daemon answered of every path, or what `known` gives of each. */
const lanes = (read: MilestoneReading | null, lists: Partial<BoardLists>, known: (workItem: WorkItem) => LaneKnown = () => knows({ path: pathOf([plan]) })): Lane[] => boardLanes(PICKED, read, { ...NONE, ...lists }, known, () => null);
const heads = (shown: readonly Lane[]): string[] => shown.map((lane) => [lane.kind, lane.kind === "release" ? null : lane.issue, lane.title].filter((each) => each !== null).join(" "));
const laneOf = (workItem: Partial<WorkItem>, read: LaneKnown["read"]): Extract<Lane, { kind: "work" }> => lanes(reading([7]), { workItems: [work(1, 7, workItem)] }, () => knows(read))[0] as Extract<Lane, { kind: "work" }>;
const nodes = (lane: Lane): string[] => (lane.kind === "issue" ? [] : lane.nodes.map(({ mark, keyword, note }) => [mark, keyword, note].filter((each) => each !== null).join(" / ")));

describe("the menu of milestones", () => {
  const repository = (id: number, name: string, hidden = false): Repository => ({ id, name, folder: `/work/${name}`, hidden }) as Repository;
  const TWO = [repository(1, "project"), repository(2, "tools"), repository(3, "away", true)];
  const listed = (...entries: [number, string][]): Asked<Milestone> => ({ state: "listed", cut: false, entries: entries.map(([number, title]) => ({ number, title, description: "", openIssues: 2, url: "" })) });
  const shown = (milestones: ReadonlyMap<number, Asked<Milestone>>, picked: Picked | null = null) => milestoneGroups(TWO, milestones, picked).map(({ repository: name, entries }) => [name, ...entries.map(({ value, label }) => `${value} ${label}`)]);

  it("lists the open milestones of each repository the sidebar lists under its name, and keeps the one picked where a later list leaves it out", () => {
    const milestones = new Map([[1, listed([33, "release: 0.8.0"], [34, "Goal"])], [2, listed()], [3, listed([5, "Hidden"])]]);
    expect(shown(milestones)).toEqual([["project", "1/33 release: 0.8.0 · 2 open issues", "1/34 Goal · 2 open issues"]]);
    expect(shown(new Map([[1, listed([34, "Goal"])]]), PICKED)).toEqual([["project", "1/33 release: 0.8.0", "1/34 Goal · 2 open issues"]]);
    expect(shown(new Map([[1, { state: "refused", says: "no" }]]), PICKED)).toEqual([["project", "1/33 release: 0.8.0"]]);
    // A repository hidden since keeps the one picked, and none of its others.
    expect(shown(milestones, { ...PICKED, repoId: 3, number: 5, title: "Hidden" })).toEqual([["project", "1/33 release: 0.8.0 · 2 open issues", "1/34 Goal · 2 open issues"], ["away", "3/5 Hidden"]]);
  });

  it("says that it asks until a milestone is there to pick and that none is listed once every repository answered so, and apart from that why one's could not be read", () => {
    const refused: Asked<Milestone> = { state: "refused", says: "gh is not logged in" };
    expect(pickSays(TWO, new Map())).toBe("Asking GitHub for the open milestones…");
    expect(pickSays(TWO, new Map([[1, listed([33, "x"])]]))).toBe("Pick a milestone to see its work items beside each other.");
    expect(pickSays(TWO, new Map([[1, refused], [2, listed()]]))).toBe("No open milestone is listed.");
    expect(listsSay(TWO, new Map([[1, refused], [2, listed()], [3, refused]]))).toEqual(["The milestones of project could not be read: gh is not logged in."]);
    expect(listsSay(TWO, new Map([[1, { ...listed([33, "x"]), cut: true } as Asked<Milestone>], [2, listed()]]))).toEqual(["GitHub may hold more open milestones of project than the menu lists."]);
    expect(pickSays([], new Map())).toBe("Add a repository first. The board then shows the work of one of its milestones on GitHub.");
    expect(pickSays([repository(3, "away", true)], new Map())).toBe("Every repository is hidden in the sidebar. Press “1 hidden repository” there and show one, and the board lists its open milestones.");
  });
});

describe("the lanes of a milestone", () => {
  it("are its work items and the issues with none, by the issue's number, the archived among them and the release's last (S26)", () => {
    const shown = lanes(reading([9, 7, 8], [5, 6]), { workItems: [work(4, 9), work(3, 7), work(2, 7), work(8, 99), work(9, 7, { repoId: 2 })], archived: [work(1, 6, { archivedAt: 5 })] });
    expect(heads(shown)).toEqual(["issue #5 Issue 5", "work #6 Work 1", "work #7 Work 2", "work #7 Work 3", "issue #8 Issue 8", "work #9 Work 4", "release release: 0.8.0"]);
    expect(shown.flatMap((lane) => (lane.kind === "issue" ? [lane.says] : []))).toEqual([CLOSED_ISSUE_SAYS, NO_WORK_ITEM_SAYS]);
    expect(shown.flatMap((lane) => (lane.kind === "work" && lane.archived ? [lane.title] : []))).toEqual(["Work 1"]);
  });

  it("hold the work items of the release Owlery opened for it too, one with no issue last, and none of an earlier release on the same branch", () => {
    const own = release({ openedAt: 1000 });
    const earlier = release({ id: 2, openedAt: 10, milestone: null, state: "closed" });
    const of = (id: number, createdAt: number, number: number | null = null): WorkItem => work(id, number, { baseBranch: "release/x", createdAt });
    const lists = { ...NONE, releases: [own, earlier], workItems: [of(1, 2000), of(2, 20), of(3, 2000, 70)] };
    expect(workItemsOf(PICKED, reading([]), lists).map(({ id }) => id)).toEqual([3, 1]);
    // With no reading, as after a refusal, they are known all the same.
    expect(workItemsOf(PICKED, null, lists).map(({ id }) => id)).toEqual([3, 1]);
  });

  it("are read from the newer of the board's own reading and the one the lists carry of the release", () => {
    const listed = release({ milestoneIssues: reading([8], [], { readAt: 20 }) });
    expect(newestReading(reading([7]), PICKED, [listed])?.open.map(({ number }) => number)).toEqual([8]);
    expect(newestReading(reading([7], [], { readAt: 30 }), PICKED, [listed])?.open.map(({ number }) => number)).toEqual([7]);
    expect(newestReading(null, PICKED, [listed])?.open.map(({ number }) => number)).toEqual([8]);
    expect(newestReading(null, PICKED, [])).toBeNull();
  });

  it("are counted by their work items, with how many of them bear the mark of a wait for the person, each in the inbox's words", () => {
    const shown = lanes(reading([7, 8, 9]), { workItems: [work(1, 7), work(2, 8)] }, ({ id }) => knows(undefined, id === 1 ? "waiting" : "working"));
    expect(boardCount(shown)).toBe("2 work items, 1 needs you");
    const states = ["waiting", "lapsed", "working", "cleared", "finished"] as const;
    const each = lanes(reading([1, 2, 3, 4, 5]), { workItems: states.map((_, at) => work(at + 1, at + 1)) }, ({ id }) => knows(undefined, states[id - 1]));
    expect(boardCount(each)).toBe("5 work items, 1 needs you, 1 inspection lapsed");
    expect(boardCount(lanes(reading([7]), { workItems: [work(1, 7)] }))).toBe("1 work item");
    // An archived work item waits for nobody, whatever state its line had.
    expect(boardCount(lanes(reading([7]), { archived: [work(1, 7, { archivedAt: 5 })] }, () => knows(undefined, "waiting")))).toBe("1 work item");
  });
});

describe("what a work item's lane says", () => {
  it("is its path in the short form with every group closed, a step leading to its record, a group to the view, and a pull request to GitHub (S26)", () => {
    const pullRequest: NonNullable<WorkItem["pullRequest"]> = { number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: "b", pushed: "b", checks: "none", list: [], listCount: 0, readAt: 10, failure: null };
    const shown = laneOf({ pullRequest }, { path: heldPath(LONG_WORK) });
    expect(shown.nodes.length).toBeLessThan(heldPath(LONG_WORK).steps.length);
    const [group] = shown.nodes.filter((node) => node.group !== null);
    expect([group?.group?.open, group?.opens]).toEqual([false, { view: 1, step: null }]);
    expect(shown.nodes[0]?.opens).toEqual({ view: 1, step: expect.objectContaining({ kind: "plan" }) as PathStep });
    expect(shown.nodes.at(-1)).toMatchObject({ keyword: "Pull request", opens: { url: pullRequest.url } });
    expect(shown.nodes.some(({ steps }) => steps[0]?.kind === "route")).toBe(false);
  });

  it("is a sentence where no step stands, each by why", () => {
    expect(laneOf({}, undefined).says).toBe(READING_SAYS);
    expect(laneOf({}, { refusal: "The branch is gone." }).says).toBe("The branch is gone.");
    expect(laneOf({}, { path: null }).says).toBe(NOTHING_YET_SAYS);
    expect(laneOf({ archivedAt: 5 }, { path: null }).says).toBe(NO_RECORDS_SAYS);
    expect(laneOf({ route: { route: "direct", destination: null } }, undefined).says).toBe(DIRECT_SAYS);
    expect(laneOf({}, { path: pathOf([plan], { unread: ["trail/gate.md"] }) })).toMatchObject({ says: null, unread: { paths: ["trail/gate.md"] } });
  });

  it("says what happens now where no record stands yet, and where the records do not read", () => {
    const chain: WorkItem["chain"] = { state: "running", says: "The chain runs.", stages: [], since: 0 };
    for (const read of [{ path: null }, { refusal: "No." }]) expect(nodes(laneOf({ chain }, read))).toEqual(["working / Between two steps"]);
    expect(nodes(laneOf({ chain, route: { route: "direct", destination: null } }, undefined))).toEqual(["working / Between two steps"]);
  });

  it("leads to the records of an archived work item, which has no view, from its steps and its groups, and to GitHub from its pull request (S26)", () => {
    const pullRequest = { number: 12, url: "https://github.com/o/r/pull/12", state: "merged", head: "b", pushed: "b", checks: "none", list: [], listCount: 0, readAt: 10, failure: null } as unknown as NonNullable<WorkItem["pullRequest"]>;
    const shown = laneOf({ archivedAt: 5, pullRequest }, { path: heldPath(LONG_WORK) }).nodes;
    expect(shown.some(({ group }) => group !== null)).toBe(true);
    expect(shown.map(({ opens }) => opens)).toEqual([...shown.slice(1).map(() => ({ records: 1 })), { url: pullRequest.url }]);
  });

  it("leads to the other work item from a wait for it", () => {
    const other = work(2, 8);
    const waits: WorkItem["chain"] = { state: "rested", says: "The build waits.", stages: [], since: 0, waits: "prerequisites", waitsFor: [{ issue: 8, workItems: [2] }] as never };
    const [lane] = lanes(reading([7]), { workItems: [work(1, 7, { chain: waits })] }, () => ({ ...knows({ path: pathOf([plan]) }), beside: { workItems: [other], turn: null, now: 0 } }));
    expect(lane?.kind === "work" && lane.nodes.at(-1)?.opens).toEqual({ view: 2, step: null });
  });
});

describe("the release's lane (S28)", () => {
  const steps = (more: Partial<ListedRelease>, held: string | null = null): { says: string | null; nodes: string[]; whole: string[]; opens: unknown[] } => {
    const lane = releaseLane(PICKED, [release(more)], () => held) as Extract<Lane, { kind: "release" }>;
    return { says: lane.says, nodes: nodes(lane), whole: lane.nodes.map(({ whole }) => whole), opens: lane.nodes.map(({ opens }) => opens) };
  };
  const close = (more: Partial<ReleaseClose>): ReleaseClose => closeOf({ pullRequest: null, ...more });
  const AHEAD = ["no-agent / Release pull request / not begun", "no-agent / Tag / not begun"];

  it("is of the release opened last where Owlery opened two for the milestone", () => {
    const two = [release({ id: 1, version: "0.8.0", openedAt: 10 }), release({ id: 2, version: "0.8.1", openedAt: 20 })];
    for (const releases of [two, two.toReversed()]) expect(releaseLane(PICKED, releases, () => null).title).toBe("Release 0.8.1");
  });

  it("names the milestone and guesses nothing where Owlery opened no release for it", () => {
    expect(releaseLane(PICKED, [release({ milestone: null }), release({ repositoryId: 2 })], () => null)).toEqual({ kind: "release", key: "release", title: "release: 0.8.0", says: "Owlery opened no release for this milestone, so it has no settle, pull request or tag to show.", nodes: [] });
  });

  it("holds no step begun before the close read anything, and the close's own sentence at the first step that has not ended", () => {
    expect(steps({ state: "open", close: null })).toMatchObject({ says: null, nodes: ["no-agent / Settle / not begun", ...AHEAD] });
    const says = "Waits for the settle of the release: two directories stand.";
    const waits = steps({ state: "open", close: close({ says }) });
    expect(waits).toMatchObject({ says, nodes: ["no-agent / Settle / waits", ...AHEAD] });
    expect(waits.whole[0]).toBe(`Settle: ${says}`);
  });

  it.each<[string, Partial<ReleaseClose>, string]>([
    ["only the person ends it", { stops: { is: "settle", at: "a" } }, "waiting / Settle / needs you"],
    ["the release holds its merges for the person", { heldForPerson: true, holdsSince: 5 }, "waiting / Settle / needs you"],
    ["the mark stands on work Owlery may still merge itself", { heldForPerson: true }, "no-agent / Settle / waits"],
  ])("marks a settle that waits where %s", (_, more, first) => {
    expect(steps({ state: "open", close: close({ says: "It waits.", ...more }) }).nodes[0]).toBe(first);
  });

  it("ends the settle once the pull request stands, which opens on GitHub, and the pull request once it merged", () => {
    const url = { url: RELEASE_PULL_REQUEST.url };
    expect(steps({ close: closeOf({ says: null }) })).toMatchObject({ nodes: ["finished / Settle / done", "no-agent / Release pull request / #80", "no-agent / Tag / not begun"], opens: [null, url, null] });
    expect(steps({ close: closeOf({ says: null }) }).whole[1]).toBe("Release pull request: The release's pull request #80 is open into main.");
    expect(steps({ close: closeOf({ says: "It waits for your merge.", heldForPerson: true }) }).nodes[1]).toBe("waiting / Release pull request / #80 needs you");
    expect(steps({ close: closeOf({ says: "It waits for the tag.", mergeCommit: "c".repeat(40) }) }).nodes).toEqual(["finished / Settle / done", "finished / Release pull request / #80 merged", "no-agent / Tag / waits"]);
    expect(steps({ close: closeOf({ says: null, mergeCommit: "c".repeat(40), tagged: true }) }).nodes[2]).toBe("finished / Tag / v0.8.0");
  });

  it("holds the settle open again where the close waits for it beside an open pull request, and says that something is left where the close goes on without it", () => {
    const says = "Waits for the settle of the release: 1-a stands.";
    const again = steps({ close: closeOf({ says, unsettled: "holds" }) });
    expect(again.nodes).toEqual(["no-agent / Settle / waits", "no-agent / Release pull request / #80", "no-agent / Tag / not begun"]);
    expect(again.whole.slice(0, 2)).toEqual([`Settle: ${says}`, "Release pull request: The release's pull request #80 is open into main, and waits until the release is settled again."]);
    expect(steps({ close: closeOf({ says, unsettled: "holds", stops: { is: "settle", at: "a" } }) }).nodes[0]).toBe("waiting / Settle / needs you");
    // The person's merge waits for no settle, and its sentence is the pull request's.
    const on = steps({ close: closeOf({ says: "It waits for your merge.", heldForPerson: true, unsettled: "stands" }) });
    expect([on.nodes[0], on.nodes[1], on.whole[0]]).toEqual(["no-agent / Settle / not finished", "waiting / Release pull request / #80 needs you", "Settle: Something is left to settle on release/x."]);
    for (const unsettled of ["stands", "holds"] as const) {
      const merged = steps({ close: closeOf({ says: "It waits for the tag.", mergeCommit: "c".repeat(40), unsettled }) });
      expect([merged.nodes, merged.whole[0]], unsettled).toEqual([["no-agent / Settle / not finished", "finished / Release pull request / #80 merged", "no-agent / Tag / waits"], "Settle: Something was left to settle when the release's pull request merged."]);
    }
  });

  it("has every step ended and no sentence once the release is closed", () => {
    expect(steps({ state: "closed", close: closeOf({ says: "left over", mergeCommit: "c".repeat(40), tagged: true }) })).toMatchObject({ says: null, nodes: ["finished / Settle / done", "finished / Release pull request / #80 merged", "finished / Tag / v0.8.0"] });
  });

  it("says what the disk holds back in place of the close's sentence, why an opening stopped, and that a later build keeps another state", () => {
    expect(steps({ state: "open", close: close({ says: "Owlery settles it." }) }, "Waiting for disk space.").says).toBe("Waiting for disk space.");
    expect(steps({ state: "opening", stopped: null })).toMatchObject({ says: "Owlery is opening this release.", nodes: ["no-agent / Settle / not begun", ...AHEAD] });
    expect(steps({ state: "opening", stopped: { step: "push", says: "the remote refused it" } }).says).toBe("The opening of this release stopped: the remote refused it.");
    expect(steps({ state: "paused" })).toMatchObject({ says: "A later build of Owlery keeps this release as paused, so this window does not know how far its steps are.", nodes: [] });
  });
});
