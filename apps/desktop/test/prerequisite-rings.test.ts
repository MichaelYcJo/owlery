// layer: logic
// The rings of work items that wait for each other (#1004, #724's
// `frame/design.md` H8): which work items stand on one
// (`src/daemon/prerequisite-rings.ts`), what the daemon holds that the judgment
// is given (`src/daemon/daemon-rings.ts`), and the notification that names a
// ring once (`src/shared/rings.ts`), each from values alone. The plans read
// from git by a running daemon, and the rings across its starts, are
// `daemon-rings.test.ts`'s, and the node a path draws is `path-live.test.ts`'s.
import { describe, expect, it } from "vitest";
import { RingsSubject, type RingsUses, stillWaited } from "../src/daemon/daemon-rings";
import { type RingItem, ringsOf } from "../src/daemon/prerequisite-rings";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { ringNotifications, ringsIn } from "../src/shared/rings";
import { LOGIN } from "./view-fixtures";

/** A work item of the issue ten times its id, whose plan names the issues given. */
const item = (id: number, waitsFor: number[], more: Partial<RingItem> = {}): RingItem => ({ id, repoId: 1, issue: id * 10, baseBranch: "main", archived: false, merged: false, waitsFor, ...more });
const rings = (...items: RingItem[]): Record<string, number[]> => Object.fromEntries(ringsOf(items));

describe("the ring a work item stands on (#1004)", () => {
  it("is the issues from its own to the one built after it, for two and for three, whichever it is entered by", () => {
    expect(rings(item(1, [20]), item(2, [10]))).toEqual({ 1: [10, 20], 2: [20, 10] });
    expect(rings(item(1, [20]), item(2, [30]), item(3, [10]))).toEqual({ 1: [10, 20, 30], 2: [20, 30, 10], 3: [30, 10, 20] });
  });

  it("is the one straight back where the work it waits for waits for it and for other work of a ring too, whichever issue is lower", () => {
    expect(rings(item(1, [20]), item(2, [10, 30]), item(3, [10]))).toEqual({ 1: [10, 20], 2: [20, 10], 3: [30, 10, 20] });
    expect(rings(item(3, [20]), item(2, [10, 30]), item(1, [30]))).toEqual({ 3: [30, 20], 2: [20, 10, 30], 1: [10, 30, 20] });
    // Of two rings it stands on, the lower issue's is the one named, in whichever order the plan names them.
    for (const named of [[20, 30], [30, 20]]) expect(rings(item(1, named), item(2, [10]), item(3, [10]))[1]).toEqual([10, 20]);
  });

  it("is none for a work item that waits for a ring and is waited for by nobody on it, for a wait in one direction, and for an issue Owlery holds no work item of", () => {
    expect(rings(item(1, [20]), item(2, [10]), item(3, [10]))).toEqual({ 1: [10, 20], 2: [20, 10] });
    expect(rings(item(1, [20]), item(2, []))).toEqual({});
    expect(rings(item(1, [20]), item(2, [70]))).toEqual({});
  });

  it.each<[string, RingItem[]]>([
    ["merged", [item(2, [10], { merged: true })]],
    ["merged and is archived since, beside another of its issue that waits", [item(2, [10], { merged: true, archived: true }), item(3, [10], { issue: 20 })]],
    ["was archived with no merge", [item(2, [10], { archived: true })]],
    ["no longer names the other", [item(2, [])]],
    ["stands in another repository", [item(2, [10], { repoId: 2 })]],
    ["goes to another base", [item(2, [10], { baseBranch: "release/next" })]],
    ["has another work item of its issue that can start", [item(2, [10]), item(3, [], { issue: 20 })]],
    ["has another work item of its issue that waits for an issue outside alone", [item(2, [10]), item(3, [70], { issue: 20 })]],
  ])("is none where the other work item %s", (_how, others) => {
    expect(rings(item(1, [20]), item(2, [10]))).not.toEqual({});
    expect(rings(item(1, [20]), ...others)).toEqual({});
  });

  it("takes a base with its remote's name for the same base, and two work items of one issue that both wait as on one ring, where an archived one of that issue neither stands on it nor ends it", () => {
    expect(rings(item(1, [20], { baseBranch: "origin/main" }), item(2, [10]))).toEqual({ 1: [10, 20], 2: [20, 10] });
    expect(rings(item(1, [20]), item(2, [10]), item(3, [10], { issue: 20 }))).toEqual({ 1: [10, 20], 2: [20, 10], 3: [20, 10] });
    expect(rings(item(1, [20]), item(2, [10]), item(3, [10], { issue: 20, archived: true }))).toEqual({ 1: [10, 20], 2: [20, 10] });
  });
});

const stage = (kind: ChainStage["kind"]): ChainStage => ({ kind, round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
const chain = (more: Partial<Chain>): Chain => ({ state: "rested", says: "", since: 1, stages: [stage("frame")], ...more });

describe("what the rings are read from (#1004)", () => {
  it("is the issues the hold of the build still waits for, all of them before it, and none once the build began", () => {
    expect(stillWaited([20, 30], null)).toEqual([20, 30]);
    expect(stillWaited([20, 30], chain({}))).toEqual([20, 30]);
    expect(stillWaited([20, 30], chain({ waits: "prerequisites", waitsFor: [{ issue: 30, says: "" }] }))).toEqual([30]);
    expect(stillWaited([20, 30], chain({ waits: "prerequisites" }))).toEqual([20, 30]);
    expect(stillWaited([20, 30], chain({ stages: [stage("frame"), stage("build"), stage("judgment")] }))).toEqual([]);
  });

  /** The work items the daemon holds, two where no other count is given, each of the issue ten times its id, and what it holds of them. `told` is the rings its store holds as told, and `moved` the repositories whose hold it had read again. */
  const held = (told: Record<number, readonly number[]> = {}, count = 2) => {
    const items = Array.from({ length: count }, (_, at) => at + 1).map((id) => ({ id, branch: `w-${String(id)}`, repo: 1, baseBranch: "main", archivedAt: null, chain: null as Chain | null, pullRequest: null as { state: string } | null, ...(told[id] === undefined ? {} : { ringTold: told[id] }) }));
    const branches = new Map<number, { buildAfter: number[] | null; roles: { implementation: string } | null }>();
    const recordsRead = new Map<number, { issue: { number: number } | null }>();
    const gone = new Set<number>();
    const moved: number[] = [];
    const uses = { store: { workItems: () => items.map((each) => ({ item: each, repository: { id: each.repo } })) }, branches, recordsRead, branchFollow: { isGone: ({ id }: { id: number }) => gone.has(id) }, moved: (repositoryId: number) => void moved.push(repositoryId) };
    const subject = new RingsSubject(uses as unknown as RingsUses);
    const read = (id: number, buildAfter: number[] | null, issue: number | null = id * 10, implementation: string | null = null) => (branches.set(id, { buildAfter, roles: implementation === null ? null : { implementation } }), recordsRead.set(id, { issue: issue === null ? null : { number: issue } }));
    return { now: () => Object.fromEntries(subject.now()), items: subject.items.bind(subject), set: (id: number, fields: Partial<(typeof items)[number]>) => void Object.assign(items[id - 1] ?? {}, fields), read, unread: (id: number) => branches.delete(id), gone, moved };
  };

  it("names a ring once both plans were read, keeps it over a read git failed, and ends it where the branch is gone", () => {
    const s = held();
    s.read(1, [20]);
    expect(s.now()).toEqual({});
    s.read(2, [10]);
    expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    s.read(2, null);
    expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    s.unread(2);
    expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    s.gone.add(2);
    expect(s.now()).toEqual({});
  });

  it("names none once the chain of one started its build, its pull request merged, or its routing gives the build to the session, and one again under a routing that names a crafter", () => {
    const both = { 1: [10, 20], 2: [20, 10] };
    const s = held();
    s.read(1, [20]);
    s.read(2, [10]);
    for (const [ends, goesOn] of [
      [{ chain: chain({ state: "running", stages: [stage("frame"), stage("build")] }) }, { chain: null }],
      [{ pullRequest: { state: "merged" } }, { pullRequest: { state: "open" } }],
    ]) {
      expect(s.now()).toEqual(both);
      s.set(2, ends ?? {});
      expect(s.now()).toEqual({});
      s.set(2, goesOn ?? {});
    }
    expect(s.now()).toEqual(both);
    s.read(2, [10], 20, "the session");
    expect(s.now()).toEqual({});
    s.read(2, [10], 20, "crafter");
    expect(s.now()).toEqual(both);
  });

  it.each<[string, Record<number, number[]>]>([
    ["two rings", { 1: [20, 30], 2: [10], 3: [10] }],
    ["a ring of three one of whose plans names the work before it too", { 1: [20], 2: [10, 30], 3: [10] }],
    ["several rings whose plans name more than one of them, in no order of their issues", { 1: [40, 30], 2: [30], 3: [50, 10], 4: [50, 30, 20], 5: [10] }],
  ])("keeps each ring of work items on %s over a start and over a read git failed, whichever branches are not read", (_rings, plans) => {
    const ids = Object.keys(plans).map(Number);
    const before = held({}, ids.length);
    for (const id of ids) before.read(id, plans[id] ?? []);
    const all = before.now();
    expect(Object.keys(all)).toEqual(ids.map(String));
    for (let unread = 1; unread < 1 << ids.length; unread += 1) {
      const gone = ids.filter((id) => (unread & (1 << (id - 1))) !== 0);
      const started = held(all, ids.length);
      for (const id of ids) if (!gone.includes(id)) started.read(id, plans[id] ?? []);
      expect(started.now(), `not read: ${gone.join(", ")}`).toEqual(all);
      for (const id of ids) started.read(id, plans[id] ?? []);
      expect(started.now()).toEqual(all);
      for (const id of gone) started.read(id, null);
      expect(started.now(), `failed: ${gone.join(", ")}`).toEqual(all);
    }
  });

  it.each([["in another repository", { repo: 2 }], ["on another base", { baseBranch: "release/next" }]])("gives a work item whose branch is not read no wait of a ring of the same issues %s", (_where, place) => {
    const s = held({}, 5);
    s.read(1, [20]);
    s.read(2, [30]);
    s.read(3, [10]);
    for (const [id, issue, after] of [[4, 10, 20], [5, 20, 10]] as const) {
      s.set(id, place);
      s.read(id, [after], issue);
    }
    const all = s.now();
    expect([all[2], all[5]]).toEqual([[20, 30, 10], [20, 10]]);
    s.unread(2);
    expect(s.now()).toEqual(all);
  });

  it("has the hold of the repository read again where a ring came, went or changed, and not where the lists hold the same rings, and gives the hold each work item as the rings are judged by it, its own waiting for the issues given", () => {
    const s = held();
    s.read(1, [20]);
    s.now();
    expect(s.moved).toEqual([]);
    s.read(2, [10]);
    s.now();
    s.now();
    expect(s.moved).toEqual([1]);
    s.read(2, []);
    s.now();
    expect(s.moved).toEqual([1, 1]);
    const waits = (items: readonly RingItem[]) => items.map(({ waitsFor }) => waitsFor);
    expect(waits(s.items())).toEqual([[20], []]);
    expect(waits(s.items({ id: 2, named: [70] }))).toEqual([[20], [70]]);
  });

  it("holds the ring told before a start until a branch read since says otherwise, and takes no plan that names its own issue", () => {
    const s = held({ 1: [10, 20], 2: [20, 10] });
    expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    s.read(1, [20]);
    expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    // Git gave neither the plan nor the record, which then names no issue, and then the plan alone.
    for (const plan of [null, [10]]) {
      s.read(2, plan, null);
      expect(s.now()).toEqual({ 1: [10, 20], 2: [20, 10] });
    }
    s.read(2, []);
    expect(s.now()).toEqual({});
    s.read(2, [10, 20]);
    expect(s.now()).toEqual({});
  });
});

/** A work item of the lists on the ring given, whose issue is the ring's first. */
const listed = (id: number, ring: number[] | undefined, more: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, id, baseBranch: "main", title: `Work ${String(id)}`, ...(ring === undefined ? {} : { ring }), ...more });
const A = listed(1, [10, 20]);
const B = listed(2, [20, 10]);
const NONE = new Map<number, number[]>();
const EACH_OTHER = "These work items wait for each other, and none starts while they do: “Work 1” and “Work 2”";

describe("the notification of a ring (#1004)", () => {
  it("is one for the ring, names every work item on it, and is given again for no list that holds the ring, once more where it ended and was made anew", () => {
    const first = ringNotifications(NONE, [A, B]);
    expect(first).toEqual([{ workItemId: 1, title: "Work 1 and 1 more", body: EACH_OTHER, ring: [1, 2] }]);
    expect(ringNotifications(ringsIn([A, B]), [A, B])).toEqual([]);
    expect(ringNotifications(ringsIn([A, listed(2, undefined)]), [A, B])).toEqual([]);
    expect(ringNotifications(ringsIn([listed(1, undefined), listed(2, undefined)]), [A, B])).toEqual(first);
  });

  it("is another one where an issue joins the ring, none where a further work item of an issue on it joins or leaves, and one for each of two rings", () => {
    const three = [listed(1, [10, 20, 30]), listed(2, [20, 30, 10]), listed(3, [30, 10, 20])];
    expect(ringNotifications(ringsIn([A, B]), three).map(({ body }) => body)).toEqual(["These work items wait for each other, and none starts while they do: “Work 1”, “Work 2” and “Work 3”"]);
    const beside = [A, B, listed(3, [20, 10])];
    expect([ringNotifications(ringsIn([A, B]), beside), ringNotifications(ringsIn(beside), [A, B])]).toEqual([[], []]);
    // The same issues in another repository, and on another base, are other rings.
    const elsewhere = [listed(3, [10, 20], { repoId: 9 }), listed(4, [20, 10], { repoId: 9 })];
    const onBase = [listed(5, [10, 20], { baseBranch: "release/x" }), listed(6, [20, 10], { baseBranch: "release/x" })];
    expect(ringNotifications(NONE, [A, B, ...elsewhere, ...onBase]).map(({ ring }) => ring)).toEqual([[1, 2], [3, 4], [5, 6]]);
  });

  it("names the work items of its own ring where an issue has others on another, and the one both rings go through where the first is built after two", () => {
    const named = (...workItems: WorkItem[]) => ringNotifications(NONE, workItems).map(({ ring }) => ring);
    expect(named(A, B, listed(3, [10, 30]), listed(4, [30, 10]))).toEqual([[1, 2], [3, 4]]);
    expect(named(A, B, listed(3, [30, 10]))).toEqual([[1, 2], [3, 1]]);
  });

  it("opens the first work item that is not muted, and is none where each is", () => {
    const muted = { muted: true };
    expect(ringNotifications(NONE, [{ ...A, ...muted }, B])).toEqual([{ workItemId: 2, title: "Work 2 and 1 more", body: EACH_OTHER, ring: [1, 2] }]);
    expect(ringNotifications(NONE, [{ ...A, ...muted }, { ...B, ...muted }])).toEqual([]);
  });
});
