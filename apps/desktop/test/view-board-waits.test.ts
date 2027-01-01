// layer: logic
// Who waits for whom on the board of a milestone (#1004, #724's
// `frame/design.md` S29 and S30): the waits `src/renderer/view/board-waits.ts`
// reads from the plans and the chains, what `src/renderer/view/board.ts` says
// of them in the two lanes, and where `src/renderer/view/board-arrows.ts`
// places the arrows. The reading of a plan is ./path-plan.test.ts's, and how
// the page draws the arrows ./board.test.ts's.
import { describe, expect, it } from "vitest";
import { boardLanes, type BoardLists, type Lane, type LaneKnown, type Picked } from "../src/renderer/view/board";
import { arrowLines } from "../src/renderer/view/board-arrows";
import type { Chain } from "../src/shared/protocol-chain";
import type { WorkPath } from "../src/shared/protocol-path";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { heldRelease } from "./held-release";
import { LOGIN } from "./view-fixtures";

const PICKED: Picked = { repoId: 1, repo: "/work/project", number: 33, title: "release: 0.8.0" };
/** The release Owlery opened for the milestone, whose work items without an issue are on the board too. */
const OWN = { ...heldRelease({ openedAt: 0, milestone: { number: 33, title: "release: 0.8.0", url: "https://github.com/owner/project/milestone/33", made: true, description: null } }), repo: "/work/project" };
const issue = (number: number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}` });
/** A work item whose id is its issue's number too. */
const work = (id: number, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, title: `Work ${String(id)}`, issue: issue(id), baseBranch: "main", branchHead: "a".repeat(40), ...more });
const plan = (more: Partial<WorkPath> = {}): WorkPath => ({ head: "a", steps: [{ kind: "plan", record: "frame/plan.md", phases: 1 }], earlier: [], unplaced: [], unread: [], phases: [{ name: "1", state: "open" }], unverified: null, buildAfter: null, order: [], orderInWords: 0, ...more }) as WorkPath;
const pull = (state: "open" | "merged" | "closed"): { pullRequest: PullRequest } => ({ pullRequest: { number: 40, url: "https://github.com/owner/project/pull/40", state, head: "b", pushed: "b", checks: "none", list: [], listCount: 0, readAt: 10, failure: null } as PullRequest });
const chain = (state: Chain["state"], more: Partial<Chain> = {}): { chain: Chain } => ({ chain: { state, says: "The chain.", stages: [], since: 0, ...more } });
const stage = (kind: string, state = "finished") => ({ kind, round: 1, state, failure: null, startedAt: 0, endedAt: null, headlessId: null }) as unknown as Chain["stages"][number];
const rests = (...waitsFor: unknown[]): { chain: Chain } => chain("rested", { waits: "prerequisites", ...(waitsFor.length === 0 ? {} : { waitsFor: waitsFor as NonNullable<Chain["waitsFor"]> }) });

/** The lanes of the work items given, each with its plan, beside the issues that have none. `closed` names the issues that are closed on GitHub, those of a work item among them. */
const lanes = (items: readonly [WorkItem, Partial<WorkPath>?][], open: number[] = [], closed: number[] = [], lists: Partial<BoardLists> = {}): Lane[] => {
  const workItems = items.map(([workItem]) => workItem);
  const live = workItems.filter(({ archivedAt }) => archivedAt === null);
  const known = (workItem: WorkItem): LaneKnown => ({ state: null, read: { path: plan(items.find(([each]) => each.id === workItem.id)?.[1]) }, beside: { workItems: live, turn: null, now: 0 } });
  const all = { workItems: live, archived: workItems.filter(({ archivedAt }) => archivedAt !== null), releases: [], ...lists };
  return boardLanes(PICKED, { open: [...open, ...workItems.map(({ id }) => id).filter((id) => !closed.includes(id))].map(issue), closed: closed.map(issue), cut: false, readAt: 1 }, all, known, () => null);
};
/** Each arrow of the lanes, as `from > to` and what waits. */
const arrows = (shown: readonly Lane[]): string[] => shown.flatMap((lane) => (lane.kind === "release" ? [] : lane.arrows.map(({ to, of }) => `${lane.key} > ${to} ${of}`)));
const tied = (shown: readonly Lane[], key: string) => shown.find((lane) => lane.key === key) as Exclude<Lane, { kind: "release" }>;
/** The words of a lane's last nodes, which say what it waits for. */
const wordsIn = (shown: readonly Lane[], key: string): string[] => (tied(shown, key) as Extract<Lane, { kind: "work" }>).nodes.filter(({ steps }) => steps.length === 0).map(({ keyword, note }) => `${keyword} ${String(note)}`);
const waitsIn = (lane: Lane): (string | null)[] => (lane.kind === "issue" ? [] : lane.nodes.filter(({ keyword }) => keyword === "Waits for").map(({ note }) => note));

describe("a wait between two lanes (S29)", () => {
  it("is an arrow from the work a build is built after to that build, with the words at both ends, until that work merged", () => {
    const shown = lanes([[work(1)], [work(2), { buildAfter: [1] }]]);
    expect(arrows(shown)).toEqual(["work 1 > work 2 build"]);
    expect([tied(shown, "work 1").words, tied(shown, "work 2").words]).toEqual([[], ["after it merges"]]);
    expect([tied(shown, "work 1").waited, tied(shown, "work 2").waited]).toEqual([{ says: "waited for by 1", whole: "“Work 2” waits for this work.", stopped: false }, null]);
    expect((tied(shown, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)).toMatchObject({ mark: "no-agent", keyword: "Waits for", note: "“Work 1”", whole: "The plan has this work built after “Work 1” (#1).", opens: { view: 1, step: null } });
    const merged = lanes([[work(1, pull("merged"))], [work(2), { buildAfter: [1] }]]);
    expect([arrows(merged), waitsIn(tied(merged, "work 2")), tied(merged, "work 1").waited]).toEqual([[], [], null]);
  });

  it("is an arrow between two merges from either of the two plans, which says that Owlery holds nothing back for it", () => {
    for (const shown of [lanes([[work(1)], [work(2), { order: [{ issue: 1, first: "it" }] }]]), lanes([[work(1), { order: [{ issue: 2, first: "this" }] }], [work(2)]]), lanes([[work(1), { order: [{ issue: 2, first: "this" }] }], [work(2), { order: [{ issue: 1, first: "it" }] }]])]) {
      expect(arrows(shown)).toEqual(["work 1 > work 2 merge"]);
      expect([tied(shown, "work 1").words, tied(shown, "work 2").words, tied(shown, "work 1").waited?.says]).toEqual([["merges first"], [], "waited for by 1"]);
      expect((tied(shown, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)).toMatchObject({ note: "the merge of “Work 1”", whole: "By the plans, “Work 1” (#1) merges before this work. Owlery holds nothing back for that.", opens: { view: 1, step: null } });
    }
  });

  it("names work with no issue by its title alone", () => {
    const shown = lanes([[work(1, { issue: null, baseBranch: "release/x" }), { order: [{ issue: 2, first: "this" }] }], [work(2, { baseBranch: "release/x" })]], [], [], { releases: [OWN] });
    expect((tied(shown, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)?.whole).toBe("By the plans, “Work 1” merges before this work. Owlery holds nothing back for that.");
  });

  it("is a build's alone where the plan says both of one pair, and names how many more where several are first", () => {
    expect(arrows(lanes([[work(1)], [work(2), { buildAfter: [1], order: [{ issue: 1, first: "it" }] }]]))).toEqual(["work 1 > work 2 build"]);
    const two = lanes([[work(1)], [work(2)], [work(3), { order: [{ issue: 1, first: "it" }, { issue: 2, first: "it" }] }]]);
    expect(waitsIn(tied(two, "work 3"))).toEqual(["the merge of “Work 1” and 1 more"]);
    expect((tied(two, "work 3") as Extract<Lane, { kind: "work" }>).nodes.at(-1)?.whole).toBe("By the plans, “Work 1” (#1) and “Work 2” (#2) merge before this work. Owlery holds nothing back for that.");
  });

  it("is what the daemon says once the chain rests on it, in the node the strip has, and the plan's only until the build began", () => {
    const held = lanes([[work(1)], [work(2)], [work(3, rests({ issue: 2, workItems: [2] })), { buildAfter: [1, 2] }]]);
    expect([arrows(held), waitsIn(tied(held, "work 3"))]).toEqual([["work 2 > work 3 build"], ["“Work 2”"]]);
    // An earlier build's daemon names no issue, so the plan does.
    expect(arrows(lanes([[work(1)], [work(3, rests()), { buildAfter: [1] }]]))).toEqual(["work 1 > work 3 build"]);
    const after = (more: Partial<WorkItem>, path: Partial<WorkPath> = {}): string[] => arrows(lanes([[work(1)], [work(2, more), { buildAfter: [1], ...path }]]));
    expect(after(chain("running", { stages: [stage("route"), stage("frame", "working")] }))).toHaveLength(1);
    expect(after(chain("running", { stages: [stage("frame"), stage("build", "working")] }))).toEqual([]);
    expect(after({ paneStage: { kind: "round", round: 1, since: 0 } })).toEqual([]);
    expect(after({}, { phases: [{ name: "1", state: "built" }] as unknown as WorkPath["phases"] })).toEqual([]);
  });

  it("is none of a work item that merged or was archived, and none for work on another branch or done by several work items", () => {
    const first = { buildAfter: [1], order: [{ issue: 1, first: "it" as const }] };
    for (const more of [pull("merged"), { archivedAt: 5 }]) expect(arrows(lanes([[work(1)], [work(2, more), first]]))).toEqual([]);
    expect(arrows(lanes([[work(1, { baseBranch: "main" })], [work(2, { baseBranch: "release/x" }), first]]))).toEqual([]);
    expect(arrows(lanes([[work(1)], [work(5, { issue: issue(1) })], [work(2), first]]))).toEqual([]);
    expect(arrows(lanes([[work(1)], [work(5, { issue: issue(1), ...pull("merged") })], [work(2), first]]))).toEqual([]);
  });

  it("starts at an open issue nobody started on, and ends at none, and an archived work item holds a build and no merge", () => {
    const shown = lanes([[work(2), { buildAfter: [8] }]], [8], [9]);
    expect([arrows(shown), tied(shown, "issue 8").waited?.says, waitsIn(tied(shown, "work 2"))]).toEqual([["issue 8 > work 2 build"], "waited for by 1", ["#8"]]);
    expect((tied(shown, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)).toMatchObject({ whole: "The plan has this work built after “Issue 8” (#8).", opens: { url: issue(8).url } });
    expect(arrows(lanes([[work(2), { buildAfter: [9], order: [{ issue: 8, first: "this" }, { issue: 70, first: "it" }] }]], [8], [9]))).toEqual([]);
    // The daemon can hold a build for a closed issue whose work it finds nowhere.
    const held = lanes([[work(2, rests({ issue: 9, person: true })), { buildAfter: [9] }]], [], [9]);
    expect([arrows(held), tied(held, "issue 9").waited?.says]).toEqual([["issue 9 > work 2 build"], "waited for by 1"]);
    const archived = lanes([[work(1, { archivedAt: 5 })], [work(2), { buildAfter: [1] }], [work(3), { order: [{ issue: 1, first: "it" }] }]]);
    expect(arrows(archived)).toEqual(["work 1 > work 2 build"]);
    // It has no view, so the wait names its issue, as it does for work nobody started on, and a press opens that issue.
    expect((tied(archived, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)).toMatchObject({ note: "#1", whole: "The plan has this work built after “Work 1” (#1).", opens: { url: issue(1).url } });
    // One archived for another branch is not the work the build waits for, and neither is one of two.
    expect(arrows(lanes([[work(1, { archivedAt: 5, baseBranch: "release/x" })], [work(2), { buildAfter: [1] }]]))).toEqual([]);
    expect(arrows(lanes([[work(1, { archivedAt: 5 })], [work(5, { issue: issue(1), archivedAt: 6 })], [work(2), { buildAfter: [1] }]]))).toEqual([]);
  });

  it("is none for work whose issue is closed on GitHub, whatever its work item here came to, unless the daemon says that it still holds the build", () => {
    const first = { buildAfter: [1], order: [{ issue: 1, first: "it" as const }] };
    for (const more of [{}, pull("open"), pull("closed"), { archivedAt: 5 }, { archivedAt: 5, ...pull("open") }]) {
      const shown = lanes([[work(1, more)], [work(2), first]], [], [1]);
      expect([arrows(shown), wordsIn(shown, "work 2"), tied(shown, "work 1").waited]).toEqual([[], [], null]);
    }
    const held = lanes([[work(1, { archivedAt: 5, ...pull("open") })], [work(2, rests({ issue: 1 })), first]], [], [1]);
    expect([arrows(held), wordsIn(held, "work 2")]).toEqual([["work 1 > work 2 build"], ["Waits for #1"]]);
  });

  it("is none for an order of two merges where either issue is closed on GitHub, whichever plan states it, and is still that of a build whose own issue is closed", () => {
    for (const closed of [[1], [2]]) for (const plans of [[{ order: [{ issue: 2, first: "this" as const }] }, {}], [{}, { order: [{ issue: 1, first: "it" as const }] }]]) expect(arrows(lanes([[work(1), plans[0]], [work(2), plans[1]]], [], closed)), JSON.stringify([closed, plans])).toEqual([]);
    expect(arrows(lanes([[work(1)], [work(2), { buildAfter: [1] }]], [], [2]))).toEqual(["work 1 > work 2 build"]);
  });

  it("leads from the one the daemon says goes on, where several work items were made from the issue", () => {
    const held = lanes([[work(1)], [work(5, { issue: issue(1) })], [work(2, rests({ issue: 1, workItems: [5] })), { buildAfter: [1] }]]);
    expect([arrows(held), wordsIn(held, "work 2")]).toEqual([["work 5 > work 2 build"], ["Waits for “Work 5”"]]);
  });

  it("is in the words of the lane whose plan names it, by the issue's number, where no one lane stands for the work", () => {
    const two = [work(1), work(5, { issue: issue(1) })];
    const elsewhere = (more: Partial<WorkItem> = {}): WorkItem => work(1, { baseBranch: "release/x", ...more });
    const words = (of: Partial<WorkPath>, more: Partial<WorkItem>, ...others: WorkItem[]): string[] => wordsIn(lanes([...others.map((each): [WorkItem] => [each]), [work(2, more), of]]), "work 2");
    const build = { buildAfter: [1] };
    for (const others of [two, two.map((each) => ({ ...each, archivedAt: 5 })), [elsewhere()], [elsewhere(pull("merged"))], []]) expect(words(build, {}, ...others)).toEqual(["Builds after #1"]);
    expect(words(build, {}, work(1, pull("merged")))).toEqual([]);
    // An order of two merges is said where the board holds open work that is still to merge.
    const merge = { order: [{ issue: 1, first: "it" as const }] };
    for (const others of [two, [elsewhere()]]) expect(words(merge, {}, ...others)).toEqual(["Waits for the merge of #1"]);
    for (const others of [[work(1, { archivedAt: 5 })], [elsewhere(pull("merged"))], [], [work(3)]]) expect(words(merge, {}, ...others)).toEqual([]);
    expect(words({ order: [{ issue: 1, first: "this" }] }, {}, ...two)).toEqual([]);
    expect(words(merge, {}, work(1, pull("merged")), work(5, { issue: issue(1) })), "one of two merged").toEqual([]);
    expect(wordsIn(lanes([...two.map((each): [WorkItem] => [each]), [work(2), build], [work(3)]]), "work 3"), "the lane of another work item").toEqual([]);
    // One that the plan names for both is said as a build's, until the build began, and one the daemon names is said as the daemon's alone.
    expect(words({ ...build, ...merge }, {}, ...two)).toEqual(["Builds after #1"]);
    expect(words({ ...build, ...merge }, chain("running", { stages: [stage("build", "working")] }), ...two)).toEqual(["Building phase 1", "Waits for the merge of #1"]);
    expect(words({ ...build, ...merge }, rests({ issue: 1 }), ...two)).toEqual(["Waits for #1"]);
    // An archived work item waits for nothing.
    expect(words({ ...build, ...merge }, { archivedAt: 5 }, ...two)).toEqual([]);
  });

  it("names an order of two merges once where the plan of one of several work items of the issue states it too", () => {
    const shown = lanes([[work(1), { order: [{ issue: 2, first: "this" }] }], [work(5, { issue: issue(1) })], [work(2), { order: [{ issue: 1, first: "it" }] }]]);
    expect([arrows(shown), wordsIn(shown, "work 2")]).toEqual([["work 1 > work 2 merge"], ["Waits for the merge of “Work 1”"]]);
    // The build of one of them that the plan names is another wait, and so is an order with other work.
    const other = lanes([[work(1), { order: [{ issue: 2, first: "this" }] }], [work(5, { issue: issue(1) })], [work(3)], [work(6, { issue: issue(3) })], [work(2), { buildAfter: [1], order: [{ issue: 3, first: "it" }] }]]);
    expect(wordsIn(other, "work 2")).toEqual(["Waits for the merge of “Work 1”", "Builds after #1", "Waits for the merge of #3"]);
    // An arrow from that work item to another lane says nothing in this one.
    const elsewhere = lanes([[work(1), { order: [{ issue: 4, first: "this" }] }], [work(5, { issue: issue(1) })], [work(4)], [work(2), { order: [{ issue: 1, first: "it" }] }]]);
    expect(wordsIn(elsewhere, "work 2")).toEqual(["Waits for the merge of #1"]);
  });

  it("opens the issue on GitHub at a press where it names one by its number and the board knows its address, and else the view of the lane's own work item", () => {
    const two: [WorkItem][] = [[work(1)], [work(5, { issue: issue(1) })]];
    const opens = (more: Partial<WorkItem>, of: Partial<WorkPath> = {}, others: [WorkItem][] = two): unknown[] => (tied(lanes([...others, [work(2, more), of]], [], [9]), "work 2") as Extract<Lane, { kind: "work" }>).nodes.filter(({ steps }) => steps.length === 0).map((each) => each.opens);
    const [one, own] = [{ url: issue(1).url }, { view: 2, step: null }];
    expect(opens(rests({ issue: 1 }))).toEqual([one]);
    expect(opens({}, { buildAfter: [1, 70] })).toEqual([one]);
    expect(opens(rests({ issue: 70 }, { issue: 9, person: true }))).toEqual([{ url: issue(9).url }]);
    expect(opens(rests({ issue: 70 }))).toEqual([own]);
    expect(opens(rests({ issue: 1, workItems: [5] }))).toEqual([{ view: 5, step: null }]);
    const ring = two.map(([each]): [WorkItem] => [{ ...each, ring: [1, 2] }]);
    expect(opens({ ring: [2, 1] }, {}, ring)).toEqual([one]);
    expect(opens({ ring: [2, 1] }, {}, ring.slice(1))).toEqual([{ view: 5, step: null }]);
    // The milestone holds neither issue, and the work items of its release give the address.
    const [first, then] = [work(1, { archivedAt: 5, baseBranch: "release/x" }), work(2, { baseBranch: "release/x" })];
    const known = ({ id }: WorkItem): LaneKnown => ({ state: null, read: { path: plan(id === 2 ? { buildAfter: [1] } : {}) }, beside: { workItems: [then], turn: null, now: 0 } });
    const away = boardLanes(PICKED, { open: [], closed: [], cut: false, readAt: 1 }, { workItems: [then], archived: [first], releases: [OWN] }, known, () => null);
    expect((tied(away, "work 2") as Extract<Lane, { kind: "work" }>).nodes.at(-1)).toMatchObject({ note: "#1", opens: one });
  });

  it("says in a sentence what the plan has and why no lane is named", () => {
    const nodes = (tied(lanes([[work(1, { baseBranch: "release/x" })], [work(3, { baseBranch: "release/x" })], [work(2), { buildAfter: [70, 71], order: [{ issue: 1, first: "it" }, { issue: 3, first: "it" }] }]]), "work 2") as Extract<Lane, { kind: "work" }>).nodes.slice(-2);
    expect(nodes).toMatchObject([
      { mark: "no-agent", keyword: "Builds after", note: "#70 and 1 more", whole: "The plan has this work built after #70 and #71. On the branch this work merges into, the board has no lane for that work, or more than one.", opens: { view: 2, step: null } },
      { mark: "no-agent", keyword: "Waits for", note: "the merge of #1 and 1 more", whole: "The plan has #1 and #3 merge before this work. On the branch this work merges into, the board has no lane for that work, or more than one. Owlery holds nothing back for that order.", opens: { url: issue(1).url } },
    ]);
  });

  it("says how many orders of an open plan no arrow stands for", () => {
    const says = (count: number, more: Partial<WorkItem> = {}) => (tied(lanes([[work(1, more), { orderInWords: count }]]), "work 1") as Extract<Lane, { kind: "work" }>).ordersNotRead;
    expect([says(0), says(1)?.says, says(2, pull("merged"))]).toEqual([null, "1 merge order not read", null]);
    expect(says(2)).toEqual({ says: "2 merge orders not read", whole: "The plan states 2 merge orders in a form Owlery does not read, or in two rows that disagree, so no arrow stands for them. Read them in the plan, under “Overlap with the release”." });
  });
});

describe("lanes that wait for each other", () => {
  const on = (ring: number[], more: Partial<WorkItem> = {}): Partial<WorkItem> => ({ ring, recorded: { framed: true, rounds: 0, gate: null, verdict: null }, ...more });
  const after = (...buildAfter: number[]): Partial<WorkPath> => ({ buildAfter });

  it("name the wait in the ring's own node alone, before the daemon holds the build and after, and by the plan again once the ring ended", () => {
    const words = (...[first, second]: [Partial<WorkItem>, Partial<WorkItem>]): string[][] => {
      const shown = lanes([[work(1, first), { ...after(2), order: [{ issue: 2, first: "it" }] }], [work(2, second), after(1)]]);
      expect(arrows(shown)).toEqual(["work 1 > work 2 build", "work 2 > work 1 build"]);
      return [wordsIn(shown, "work 1"), wordsIn(shown, "work 2")];
    };
    const ring = [["Waits for “Work 2”, which waits for this"], ["Waits for “Work 1”, which waits for this"]];
    expect(words(on([1, 2]), on([2, 1]))).toEqual(ring);
    expect(words(on([1, 2], rests({ issue: 2 })), on([2, 1], rests({ issue: 1 })))).toEqual(ring);
    expect(words({}, {})).toEqual([["Waits for “Work 2”"], ["Waits for “Work 1”"]]);
  });

  it("still name what a lane waits for beside its ring, and are each counted once by the lane they wait for", () => {
    const shown = lanes([[work(1, on([1, 2, 3])), after(2, 3, 4, 70)], [work(2, on([2, 3, 1])), after(3)], [work(3, on([3, 1, 2])), after(1)], [work(4)]]);
    expect(wordsIn(shown, "work 1")).toEqual(["Waits for “Work 2”, which waits for this through other work", "Waits for “Work 3” and 1 more", "Builds after #70"]);
    expect(wordsIn(shown, "work 3")).toEqual(["Waits for “Work 1”, which waits for this through other work"]);
    expect(["work 1", "work 4"].map((key) => tied(shown, key).waited?.whole)).toEqual(["“Work 3” and “Work 2” wait for this work, directly or through others.", "“Work 1”, “Work 3” and “Work 2” wait for this work, directly or through others."]);
  });

  it("name an issue with two work items on the ring by its number once, whichever plan names the wait", () => {
    const shown = lanes([[work(1, on([1, 2])), after(2)], [work(5, on([1, 2], { issue: issue(1) })), { ...after(2), order: [{ issue: 2, first: "this" }] }], [work(2, on([2, 1])), { ...after(1), order: [{ issue: 1, first: "it" }] }]]);
    expect(["work 1", "work 5", "work 2"].map((key) => wordsIn(shown, key))).toEqual([["Waits for “Work 2”, which waits for this"], ["Waits for “Work 2”, which waits for this"], ["Waits for #1, which waits for this"]]);
    expect(arrows(shown)).toEqual(["work 5 > work 2 merge", "work 2 > work 1 build", "work 2 > work 5 build"]);
  });

  it("name the wait by the daemon's answer while the lane's steps are still read and no node of the ring stands", () => {
    const [first, second] = [work(1, on([1, 2], rests({ issue: 2 }))), work(2, on([2, 1]))];
    const known = (): LaneKnown => ({ state: null, read: undefined, beside: { workItems: [first, second], turn: null, now: 0 } });
    const shown = boardLanes(PICKED, { open: [1, 2].map(issue), closed: [], cut: false, readAt: 1 }, { workItems: [first, second], archived: [], releases: [] }, known, () => null);
    expect(wordsIn(shown, "work 1")).toEqual(["Waits for “Work 2”"]);
  });
});

describe("a work item that stopped (S30)", () => {
  /** What the first of three says: the second waits for it, and the third for the second, and where `both` for the first too. */
  const behind = (more: Partial<WorkItem>, both = false) => tied(lanes([[work(1, more)], [work(2), { buildAfter: [1] }], [work(3), { order: [{ issue: 2, first: "it" }, ...(both ? [{ issue: 1, first: "it" as const }] : [])] }]]), "work 1").waited;

  it("says how many wait for it, directly or through another, each once, and why it stands", () => {
    expect(behind(chain("stopped"))).toEqual({ says: "2 wait for it", whole: "This work stopped. “Work 2” and “Work 3” wait for this work, directly or through others.", stopped: true });
    expect(behind(chain("stopped"), true)?.says).toBe("2 wait for it");
    expect(behind(pull("closed"))).toMatchObject({ whole: expect.stringMatching(/^Its pull request was closed without a merge\. /u) as string, stopped: true });
    expect(behind(chain("parked"))).toMatchObject({ says: "waited for by 2", stopped: false });
    expect(tied(lanes([[work(1, chain("stopped"))], [work(2), { buildAfter: [1] }]]), "work 1").waited?.says).toBe("1 waits for it");
  });

  it("counts no work item as waiting for itself where the plans go round, and has an arrow each way", () => {
    const round = lanes([[work(1), { buildAfter: [2] }], [work(2), { buildAfter: [1] }]]);
    expect([tied(round, "work 1").waited?.says, tied(round, "work 2").waited?.says]).toEqual(["waited for by 1", "waited for by 1"]);
    expect(arrows(round)).toEqual(["work 1 > work 2 build", "work 2 > work 1 build"]);
  });
});

describe("the lines of the arrows", () => {
  const from = (key: string, ...to: string[]) => ({ key, arrows: to.map((each) => ({ to: each.slice(1), of: each.startsWith("m") ? ("merge" as const) : ("build" as const) })) });

  it("join the arrows that leave a lane with one kind of wait, and stand the nearer to the lanes the shorter they are", () => {
    expect(arrowLines([from("a", "bd", "bb"), from("b", "mc"), from("c"), from("d")])).toEqual({ columns: 2, lines: [{ from: 1, to: [2], of: "merge", column: 0 }, { from: 0, to: [1, 3], of: "build", column: 1 }] });
  });

  it("share a column where they pass no lane in common, and stand apart where they meet in one", () => {
    const columns = (...given: ReturnType<typeof from>[]): number[] => arrowLines(given).lines.map(({ column }) => column);
    expect(columns(from("a", "bb"), from("b"), from("c", "bd"), from("d"))).toEqual([0, 0]);
    expect(columns(from("a", "bb"), from("b", "bc"), from("c"))).toEqual([0, 1]);
    expect(columns(from("a", "bb", "mb"), from("b"))).toEqual([0, 1]);
    expect(columns(from("a", "bb"), from("b", "ba"))).toEqual([0, 1]);
    // The shorter line is placed first, also where it stands under the longer one.
    expect(columns(from("a", "bc"), from("b"), from("c"), from("d", "be"), from("e"))).toEqual([0, 0]);
    expect(columns(from("a", "bc"), from("b"), from("c", "bd"), from("d"))).toEqual([0, 1]);
  });

  it("lead to no lane that does not stand there, and up as well as down", () => {
    expect(arrowLines([from("a"), from("b", "ba", "bz")])).toEqual({ columns: 1, lines: [{ from: 1, to: [0], of: "build", column: 0 }] });
    expect(arrowLines([from("a", "bz")])).toEqual({ columns: 0, lines: [] });
  });
});
