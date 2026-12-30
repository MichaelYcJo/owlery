// layer: logic
// Whether a daemon that is not at work stays or ends
// (`src/daemon/stay.ts`), and what the watch of the pull requests waits for
// (`src/daemon/watch-waits.ts`), from values alone (#2049, H1 and H2). The
// exit a running daemon makes of both is in `daemon-stay.test.ts`. What a
// person is told of the waits an end at the limit leaves stands here too.
import { describe, expect, it } from "vitest";
import type { HoldEnds } from "../src/daemon/release-hold";
import { LAST_READS, noticesAtLimit, STAY_LIMIT_MS, STOPPED_WAITING, type StayReads, stayOwes, type Wait } from "../src/daemon/stay";
import type { PersonHold } from "../src/shared/protocol-github";
import { type BranchFacts, type FollowedItem, type MergeJudged, type MergeLearnt, WatchWaits } from "../src/daemon/watch-waits";
import { closeOf, heldRelease } from "./held-release";
import { LOGIN, PROJECT } from "./view-fixtures";

describe("what a daemon that is not at work owes", () => {
  const WAITS: Wait[] = [{ is: "checks", workItemId: 1 }];
  const SINCE = 1_000;
  const owes = (given: Partial<StayReads>) => stayOwes({ waits: WAITS, since: SINCE, now: SINCE, readAgain: false, lastReads: 1, ...given });

  it.each([
    ["ends with nothing to wait for, at once and past the limit", { waits: [] }, { waits: [], now: SINCE + STAY_LIMIT_MS, readAgain: true }, { ends: "idle" }],
    ["stays while a wait stands, up to the limit from when it was last at work", {}, { now: SINCE + STAY_LIMIT_MS - 1 }, "stays"],
    ["reads each wait once more at the limit, however far past it the clock is", { now: SINCE + STAY_LIMIT_MS }, { now: SINCE + 3 * STAY_LIMIT_MS }, "reads"],
    ["ends at the limit where a wait still stands after that read", { now: SINCE + STAY_LIMIT_MS, readAgain: true }, { now: SINCE + 3 * STAY_LIMIT_MS, readAgain: true }, { ends: "wait limit" }],
  ] satisfies [string, Partial<StayReads>, Partial<StayReads>, ReturnType<typeof stayOwes>][])("%s", (_says, one, other, owed) => {
    expect([owes(one), owes(other)]).toEqual([owed, owed]);
  });

  it("stays for an act under way as for a check, and ends at the limit with one that has no end (S9)", () => {
    const waits: Wait[] = [{ is: "act" }];
    expect([owes({ waits }), owes({ waits, now: SINCE + STAY_LIMIT_MS }), owes({ waits, now: SINCE + STAY_LIMIT_MS, readAgain: true })]).toEqual(["stays", "reads", { ends: "wait limit" }]);
  });

  it("waits another idle wait past the limit where the last read left a wait unsettled, up to the number of such reads, and for no act (S12)", () => {
    const [unsettled, past]: [Wait[], Partial<StayReads>] = [[{ is: "act" }, { is: "build", workItemId: 2, unsettled: true }], { now: SINCE + STAY_LIMIT_MS, readAgain: true }];
    expect([1, LAST_READS - 1, LAST_READS].map((lastReads) => owes({ ...past, waits: unsettled, lastReads }))).toEqual(["stays", "stays", { ends: "wait limit" }]);
    expect(owes({ ...past, waits: unsettled, readAgain: false })).toBe("reads");
    expect(owes({ ...past, waits: [...WAITS, { is: "act" }] })).toEqual({ ends: "wait limit" });
  });

  it("waits another idle wait past the limit for a merge or a release whose last read did not judge it, and for none that read judged", () => {
    const past: Partial<StayReads> = { now: SINCE + STAY_LIMIT_MS, readAgain: true };
    for (const wait of [{ is: "merge", workItemId: 2 }, { is: "release", releaseId: 3 }] satisfies Wait[]) {
      expect([owes({ ...past, waits: [{ ...wait, unsettled: true }] }), owes({ ...past, waits: [wait] })]).toEqual(["stays", { ends: "wait limit" }]);
    }
  });

  it("holds the limit at six hours", () => {
    expect(STAY_LIMIT_MS).toBe(21_600_000);
  });
});

describe("what a person is told where the daemon ends at the limit", () => {
  const LISTS = { workItems: [{ ...LOGIN, id: 1, title: "First work" }, { ...LOGIN, id: 2, title: "Second work", muted: true }], repositories: [PROJECT], releases: [{ ...heldRelease({ id: 7 }), repositoryId: PROJECT.id }, { ...heldRelease({ id: 8 }), repositoryId: PROJECT.id + 1 }] };

  it("is each merge and each release that still waits, by its title and what a click opens, and no check, build or act (S10)", () => {
    const waits: Wait[] = [{ is: "checks", workItemId: 1 }, { is: "merge", workItemId: 1 }, { is: "release", releaseId: 7, unsettled: true }, { is: "build", workItemId: 1 }, { is: "act" }];
    expect(noticesAtLimit(waits, LISTS)).toEqual([
      { title: "First work", body: "Owlery stopped waiting for the merge in the background after six hours. The merge goes on once Owlery is open", opens: "work-item/1" },
      { title: "Release 0.8.0 of project", body: "Owlery stopped waiting for the release's close in the background after six hours. The close goes on once Owlery is open", opens: "release/7" },
    ]);
  });

  it("is of a release that waits for a pull request into its branch which Owlery does not merge that it waits for that one, and of no other hold the lists show as the person's, as a check GitHub does not list yet is shown too (S10)", () => {
    const held = { ...LISTS, releases: [{ ...LISTS.releases[0]!, close: closeOf({ heldForPerson: true }) }] };
    const bodies = (wait: Wait) => noticesAtLimit([wait], held).map(({ body }) => body);
    expect([bodies({ is: "release", releaseId: 7, othersOpen: true }), bodies({ is: "release", releaseId: 7 })]).toEqual([["Owlery stopped waiting for the release's close in the background after six hours. The close still waits for a pull request into its branch to merge or close"], [STOPPED_WAITING.release]]);
  });

  it("is nothing of a muted work item, nor of one, a release or a repository the lists hold no more (S18)", () => {
    expect(noticesAtLimit([{ is: "merge", workItemId: 2 }, { is: "merge", workItemId: 3 }, { is: "release", releaseId: 8 }, { is: "release", releaseId: 9 }], LISTS)).toEqual([]);
    expect(noticesAtLimit([{ is: "merge", workItemId: 1 }], LISTS).map(({ body }) => body)).toEqual([STOPPED_WAITING.merge]);
  });
});

describe("what the watch of the pull requests waits for", () => {
  type State = "pending" | "passed" | "failed";
  type Read = NonNullable<FollowedItem["item"]["pullRequest"]>;
  /** A pull request as a read gave it, with a check in each state given. */
  const read = (states: readonly State[], more: Partial<Read> = {}): Read => ({ checks: states.includes("failed") ? "failed" : states.includes("pending") ? "pending" : states.length === 0 ? "none" : "passed", list: states.map((state, index) => ({ name: `check ${String(index)}`, state, link: null })), head: "a", failure: null, ...more });
  /** The work items of repository 1 that store those pull requests, none of whose merges a person gave Owlery. */
  const followed = (...pullRequests: (Read | null)[]): FollowedItem[] => pullRequests.map((pullRequest, index) => ({ repository: { id: 1 }, item: { id: index + 1, route: null, chain: null, pullRequest } }));
  const noHold = () => "none" as const;
  const noBranch = () => undefined;
  const WAIT = { is: "checks", workItemId: 1 };
  const OWED = { ...WAIT, unsettled: true };

  it("is each followed pull request of which a check runs, also beside one that failed, and none whose checks ended or that has none", () => {
    expect(new WatchWaits(() => followed(read(["passed", "failed"]), read(["passed", "pending"]), read(["failed", "pending"]), read([]), null), noHold, noBranch).waits()).toEqual([{ ...WAIT, workItemId: 2 }, { ...WAIT, workItemId: 3 }]);
  });

  it("is unsettled where GitHub did not answer the last read of a check that runs", () => {
    expect(new WatchWaits(() => followed(read(["pending"], { failure: "GitHub did not answer" })), noHold, noBranch).waits()).toEqual([OWED]);
  });

  /** The watch of one pull request that stands as given, which `answers` has a read answer, giving whether the next read is soon, what is waited for then, and whether the read ended the wait. */
  const watching = (first: Read) => {
    let stored = first;
    const waits = new WatchWaits(() => followed(stored), noHold, noBranch);
    const answers = (next: Read) => {
      const soon = waits.soon(1, stored, next);
      const before = stored;
      stored = next;
      const over = waits.read(1, before, next);
      return [soon, waits.waits(), over];
    };
    return { waits, answers };
  };

  it.each([
    ["found the last check ended", read(["pending"]), read(["passed"]), false],
    ["found the last check ended beside one that failed", read(["failed", "pending"]), read(["failed", "failed"]), false],
    ["found no check of a head just sent", read([]), read([]), true],
    ["found another head with no check", read(["passed"]), read([], { head: "b" }), false],
  ] as const)("stands for one more read, which comes soon, where a read %s, and is over once that read finds nothing running either", (_says, first, next, sent) => {
    const { waits, answers } = watching(first);
    if (sent) waits.sent(1);
    expect(answers(next)).toEqual([true, [OWED], false]);
    expect(answers(next)).toEqual([false, [], true]);
    expect(answers(next)).toEqual([false, [], false]);
  });

  it("goes on where that one more read finds a check listed only once the one before it ended, as a job that needs another", () => {
    const { answers } = watching(read(["pending"]));
    expect(answers(read(["passed"]))).toEqual([true, [OWED], false]);
    expect(answers(read(["passed", "pending"]))).toEqual([true, [WAIT], false]);
    expect(answers(read(["passed", "passed"]))).toEqual([true, [OWED], false]);
  });

  it("is one whose head was sent until a read GitHub answered, and none that the watch no longer follows", () => {
    let items = followed(read([]), read([]));
    const waits = new WatchWaits(() => items, noHold, noBranch);
    waits.sent(1);
    waits.read(1, read([]), read([], { failure: "GitHub did not answer" }));
    waits.read(2, read([]), read([]));
    expect(waits.waits()).toEqual([OWED]);
    items = items.slice(1);
    expect(waits.waits()).toEqual([]);
    items = followed(read([]), read([]));
    // The read GitHub did not answer is none of the two that find no check.
    waits.read(1, read([]), read([]));
    expect(waits.waits()).toEqual([OWED]);
  });

  /** What stands of a merge on its way: the person's choice, a chain that rests, and a pull request into the base with every check passed. */
  const COMES: FollowedItem = { repository: { id: 7 }, item: { id: 1, route: { destination: "merge" }, chain: { state: "rested" }, pullRequest: read(["passed"], { base: "release/x" }) } };
  const GIVEN = { judged: true, learnt: { given: true }, read: {}, asked: false } as const;
  /** A read that ended with the merge not judged, whatever it had learnt. */
  const UNJUDGED = { judged: false, learnt: {}, read: {}, asked: false } as const;
  const MERGE = { is: "merge", workItemId: 1 };
  const MERGE_OWED = { ...MERGE, unsettled: true };
  /** The watch of a work item as given, whose merge a read found given to Owlery, with what the hold of a release's close does. */
  const merging = (item: Partial<FollowedItem["item"]> = {}, more: Partial<Read> = {}, ends: HoldEnds = "none") => {
    const asked: [number, string][] = [];
    const held: FollowedItem = { ...COMES, item: { ...COMES.item, ...item, pullRequest: { ...COMES.item.pullRequest!, ...more } } };
    const waits = new WatchWaits(() => [held], (repositoryId, base) => (asked.push([repositoryId, base]), ends), noBranch);
    waits.judged(1, GIVEN);
    return { waits, asked };
  };

  it("is a merge the last read found given to Owlery, whatever Owlery or GitHub ends that holds it, asked of the releases on the pull request's base (S3)", () => {
    const { waits, asked } = merging();
    expect([waits.waits(), asked]).toEqual([[MERGE], [[7, "release/x"]]]);
    expect(merging({ chain: null }, { base: undefined }).waits.waits()).toEqual([MERGE]);
    expect(merging({}, read(["pending"])).waits.waits()).toEqual([WAIT, MERGE]);
  });

  it.each<[string, Partial<FollowedItem["item"]>, Partial<Read>, HoldEnds]>([
    ["a hold the person ends", {}, { personHold: "draft" }, "none"],
    ["a check that failed", {}, { checks: "failed" }, "none"],
    ["a choice that no longer gives Owlery the merge", { route: { destination: "pull-request" } }, {}, "none"],
    ["a chain that was stopped", { chain: { state: "stopped" } }, {}, "none"],
    ["a chain that waits for the person's answers", { chain: { state: "parked" } }, {}, "none"],
    ["the hold of a release that does not go on without the person", {}, { releaseHold: "0.8.0" }, "stops"],
  ])("is no merge that waits for the person: %s (S4)", (_says, item, more, ends) => {
    expect(merging(item, more, ends).waits.waits()).toEqual([]);
  });

  it("is no merge that no read of this daemon found given, and none any more once a read finds it not given, as with no cleared inspection, a routing that keeps it or a review that requests changes (S4)", () => {
    const waits = new WatchWaits(() => [COMES], noHold, noBranch);
    expect(waits.waits()).toEqual([]);
    waits.judged(1, UNJUDGED);
    expect(waits.waits()).toEqual([]);
    for (const found of [{ learnt: {} }, { read: { changesHold: ["octocat"] } }]) {
      waits.judged(1, GIVEN);
      expect(waits.waits()).toEqual([MERGE]);
      waits.judged(1, { ...GIVEN, ...found });
      expect(waits.waits()).toEqual([]);
    }
  });

  it("is no merge a read found held for the person by a hold with no name of its own, but one by a check GitHub does not list yet or by a release, which others end, and one again where a hold the store names left the store with no read that judged since (S3, S4)", () => {
    const { waits } = merging();
    const after = (learnt: MergeLearnt, read: MergeJudged["read"]): unknown => (waits.judged(1, { judged: true, learnt: { given: true, ...learnt }, read: { heldForPerson: true, ...read }, asked: false }), waits.waits());
    expect([after({}, {}), after({ unlisted: true }, {}), after({}, { releaseHold: "0.8.0" }), after({}, { personHold: "draft" }), after({}, {})]).toEqual([[], [MERGE], [MERGE], [MERGE], []]);
  });

  /** What a read of the branch gives whose head holds a cleared inspection and a routing that gives Owlery the merge, but as `more` says. */
  const branch = (more: Partial<BranchFacts> = {}): BranchFacts => ({ head: "a", inspection: { state: "cleared" }, route: { destination: "merge" }, ...more });
  const [LAPSED, KEEPS] = [{ inspection: { state: "lapsed" } }, { route: { destination: "pull-request" } }] as const;

  it("is no merge a read found on its way once the branch was read since with the inspection lapsed or a routing that keeps the merge, as after a decision the person reversed, and stays one beside a branch no read found otherwise since, or that git did not say (S4, S5)", () => {
    let read: BranchFacts | undefined = branch(LAPSED);
    const waits = new WatchWaits(() => [COMES], noHold, () => read);
    // A branch read before the merge was judged, as before a commit made with no client, says nothing against that judgement.
    waits.judged(1, GIVEN);
    expect(waits.waits()).toEqual([MERGE]);
    waits.judged(1, UNJUDGED);
    expect(waits.waits()).toEqual([MERGE_OWED]);
    const since = (now: BranchFacts | undefined): unknown => ((read = now), waits.waits());
    expect([since(branch(LAPSED)), since(branch(KEEPS)), since(branch()), since(branch({ inspection: null, route: null })), since(undefined)]).toEqual([[], [], [MERGE_OWED], [MERGE_OWED], [MERGE_OWED]]);
  });

  /** The watch of a work item as given, whose merge no read found on its way, and whose branch was read as given. */
  const unread = (item: Partial<FollowedItem["item"]> = {}, more: Partial<Read> = {}, ends: HoldEnds = "none", at: BranchFacts | undefined = branch()) =>
    new WatchWaits(() => [{ ...COMES, item: { ...COMES.item, ...item, pullRequest: { ...COMES.item.pullRequest!, ...more } } }], () => ends, () => at);

  it("is a merge no read of this daemon has judged that the choice and the branch's head give Owlery, unsettled, through reads that fail, and at a head past the stored one by marks Owlery has still to push (S5)", () => {
    const waits = unread({}, { failure: "GitHub did not answer" });
    expect(waits.waits()).toEqual([MERGE_OWED]);
    waits.judged(1, UNJUDGED);
    expect(waits.waits()).toEqual([MERGE_OWED]);
    expect(unread({}, { marksUnsent: true }, "none", branch({ head: "b" })).waits()).toEqual([MERGE_OWED]);
    expect([unread({}, { personHold: "unread", heldForPerson: true }), unread({}, { releaseHold: "0.8.0" }, "goes"), unread({}, { releaseHold: "0.8.0", heldForPerson: true }, "none")].map((each) => each.waits())).toEqual([[MERGE_OWED], [MERGE_OWED], [MERGE_OWED]]);
  });

  it("is a merge whose last read found a hold of the person's, once the lists show that hold no more with no read of GitHub since, as where the folder of the worktree stands again (S5)", () => {
    let pullRequest = { ...COMES.item.pullRequest!, personHold: "folder", heldForPerson: true } as Read;
    const waits = new WatchWaits(() => [{ ...COMES, item: { ...COMES.item, pullRequest } }], noHold, () => branch());
    waits.judged(1, { ...GIVEN, learnt: {}, read: pullRequest });
    expect(waits.waits()).toEqual([]);
    pullRequest = COMES.item.pullRequest!;
    waits.judged(1, UNJUDGED);
    expect(waits.waits()).toEqual([MERGE_OWED]);
  });

  /** Each hold the lists name that only the person ends. */
  const NAMED: Record<Exclude<PersonHold, "unread">, true> = { call: true, base: true, read: true, record: true, reversal: true, step: true, into: true, draft: true, local: true, method: true, folder: true, branch: true, head: true, several: true, body: true, start: true, check: true, queue: true, commit: true, route: true };

  it.each<[string, ReturnType<typeof unread>]>([
    ["a choice that keeps it with the person", unread({ route: { destination: "pull-request" } })],
    ["no choice", unread({ route: null })],
    ["a head whose inspection lapsed", unread({}, {}, "none", branch(LAPSED))],
    ["a head that holds no inspection", unread({}, {}, "none", branch({ inspection: null }))],
    ["a head whose routing keeps the merge", unread({}, {}, "none", branch(KEEPS))],
    ["a head past the store's by more than marks", unread({}, {}, "none", branch({ head: "b" }))],
    ["marks to push over which the inspection lapsed", unread({}, { marksUnsent: true }, "none", branch({ head: "b", ...LAPSED }))],
    ["a chain that was stopped", unread({ chain: { state: "stopped" } })],
    ["a chain that waits for the person's answers", unread({ chain: { state: "parked" } })],
    ["a check that failed", unread({}, { checks: "failed" })],
    ["a review that requests changes", unread({}, { changesHold: ["octocat"] })],
    ["a draft with no hold stored", unread({}, { draft: true })],
    ["a hold of the person's with no name", unread({}, { heldForPerson: true })],
    ["the hold of a release that does not go on without the person", unread({}, { releaseHold: "0.8.0" }, "stops")],
    ...Object.keys(NAMED).map((personHold): [string, ReturnType<typeof unread>] => [`the hold ${personHold}`, unread({}, { personHold: personHold as PersonHold, heldForPerson: true })]),
  ])("is no merge that no read has judged beside %s (S4)", (_says, waits) => {
    expect(waits.waits()).toEqual([]);
  });

  it("is a merge held by a release that goes on without the person, and one whose release has let it go, which the next read makes (S3)", () => {
    expect([merging({}, { releaseHold: "0.8.0" }, "goes"), merging({}, { releaseHold: "0.8.0" }, "none")].map(({ waits }) => waits.waits())).toEqual([[MERGE], [MERGE_OWED]]);
  });

  it("is a merge as the last read that judged it left it where a later read did not, unsettled until one judges it again, also once such reads have failed for an hour (S5)", () => {
    const { waits } = merging({}, { personHold: "unread" });
    waits.judged(1, UNJUDGED);
    expect(waits.waits()).toEqual([MERGE_OWED]);
    waits.judged(1, GIVEN);
    expect(waits.waits()).toEqual([MERGE]);
    expect(merging({}, { failure: "GitHub did not answer" }).waits.waits()).toEqual([MERGE_OWED]);
  });

  it("is a merge Owlery asked of GitHub whose end no read has said, also at a daemon's first read of it (S3)", () => {
    const waits = new WatchWaits(() => [COMES], noHold, noBranch);
    waits.judged(1, { ...UNJUDGED, learnt: { given: true }, asked: true });
    expect(waits.waits()).toEqual([MERGE_OWED]);
  });

  it("is nothing of a work item that left the lists, whose id a new one can take", () => {
    const { waits } = merging();
    waits.sent(1);
    waits.read(1, read(["pending"]), read(["passed"]));
    waits.sent(1);
    waits.drop(1);
    expect(waits.waits()).toEqual([]);
  });
});
