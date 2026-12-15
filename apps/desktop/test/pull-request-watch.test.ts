// layer: logic
// The watch of a work item's pull request, decided from what the watch's
// subject reads (`src/daemon/pull-request-watch.ts`): which work items a turn
// reads, whether a read rewrites the body for the head GitHub holds, what of
// the record the person has still to read or take before a merge, and what a
// read does with `chain/pull-request.ts#mergeOwed`'s answer and the merge it
// asked before. Each case gives the functions what the subject reads, notes
// each read a function asks for where the order is the fact, and reads what
// they answer; none starts a command. `mergeOwed`'s own arms stand in its
// cases. The cases that run the watch end to end through a daemon, and the
// order of its reads of git and `gh`, its merge, its rewrite and its store,
// stand in `chain-pull-request.test.ts`, `daemon-pull-request.test.ts` and
// `daemon-open-pull-request.test.ts`.
import { describe, expect, it } from "vitest";
import type { Inspection } from "../src/shared/protocol-chain";
import type { Decision } from "../src/shared/protocol-decisions";
import type { PullRequestCheck } from "../src/shared/protocol-github";
import { withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { type RewriteReads, type UnreadReads, type WatchReads, type WatchedItem, mergeChosen, mergeRefusedSays, mergeTurn, owesMerge, rewriteOf, unreadBeforeMerge, watchedNow, watches } from "../src/daemon/pull-request-watch";

const BRANCH = "owlery/login";
const SENT = "a".repeat(40);
const PUSHED = "c".repeat(40);
const DIRECTORY = "/worktrees/login/agentory/threads/1795925900-login";
const ITEM: WatchedItem = { id: 7, archivedAt: null, branch: BRANCH, route: null, pullRequest: { state: "open" } };
const CLEARED: Inspection = { state: "cleared", commit: "b".repeat(40), why: null };

/** What the watch reads beside the store, as the subject would read it, with each read it asks for noted in `read` as its name and the id. */
const watchReads = (read: string[], given: { chainRuns?: readonly number[]; merges?: readonly number[]; awaited?: readonly number[] } = {}): WatchReads => ({
  chainRuns: (id) => (read.push(`chainRuns ${String(id)}`), (given.chainRuns ?? []).includes(id)),
  reading: (id) => (read.push(`reading ${String(id)}`), (given.merges ?? []).includes(id) ? { route: { route: "whole", destination: "merge" } } : { route: { route: "whole", destination: "pull-request" } }),
  awaited: (id) => (read.push(`awaited ${String(id)}`), (given.awaited ?? []).includes(id)),
});

describe("which work items the watch reads", () => {
  it("takes the merge as the person's choice only where the stored route's destination is the merge", () => {
    expect([mergeChosen({ route: { destination: "merge" } }), mergeChosen({ route: { destination: "pull-request" } }), mergeChosen({ route: { destination: null } }), mergeChosen({ route: null })]).toEqual([true, false, false, false]);
  });

  it("owes a merge the person chose without reading the branch, or one the last read of the branch found the routing delegates, and none where that read found another route, none or no reading", () => {
    const read: string[] = [];
    expect(owesMerge({ id: 7, route: { destination: "merge" } }, watchReads(read))).toBe(true);
    expect(read).toEqual([]);
    expect(owesMerge({ id: 7, route: { destination: "pull-request" } }, watchReads(read, { merges: [7] }))).toBe(true);
    expect(owesMerge({ id: 7, route: null }, watchReads(read))).toBe(false);
    expect(read).toEqual(["reading 7", "reading 7"]);
    expect([owesMerge({ id: 7, route: null }, { reading: () => undefined }), owesMerge({ id: 7, route: null }, { reading: () => ({ route: null }) })]).toEqual([false, false]);
  });

  it("reads an open pull request whose work item is not archived and whose chain does not run, without asking whether it owes a merge", () => {
    const read: string[] = [];
    expect(watches(ITEM, watchReads(read))).toBe(true);
    expect(read).toEqual(["chainRuns 7"]);
  });

  it("reads no work item that is archived, before it asks whether its chain runs, and none whose chain runs, since its pull request stage stores a newer pull request", () => {
    const read: string[] = [];
    expect(watches({ ...ITEM, archivedAt: 1 }, watchReads(read))).toBe(false);
    expect(read).toEqual([]);
    expect(watches(ITEM, watchReads(read, { chainRuns: [7] }))).toBe(false);
    expect(read).toEqual(["chainRuns 7"]);
  });

  it("reads no stored pull request that is merged or closed, though the work item owes a merge", () => {
    const read: string[] = [];
    for (const state of ["merged", "closed"] as const) expect(watches({ ...ITEM, route: { destination: "merge" }, pullRequest: { state } }, watchReads(read)), state).toBe(false);
  });

  it("looks for the pull request of a work item that stores none only where it has a branch and owes a merge, and asks nothing of the branch where it has none", () => {
    const read: string[] = [];
    expect(watches({ ...ITEM, pullRequest: null }, watchReads(read, { merges: [7] }))).toBe(true);
    expect(watches({ ...ITEM, pullRequest: null }, watchReads(read))).toBe(false);
    expect(read).toEqual(["chainRuns 7", "reading 7", "chainRuns 7", "reading 7"]);
    read.length = 0;
    expect(watches({ ...ITEM, branch: null, pullRequest: null }, watchReads(read, { merges: [7] }))).toBe(false);
    expect(read).toEqual(["chainRuns 7"]);
  });

  it("reads now every work item it watches while a client is connected, and while none is only those that owe a merge or whose pull request a chain resting on the hold of the work it is built after waits for, in the order given (#917, P4)", () => {
    const held = [8, 7, 9, 10, 11].map((id) => ({ item: { ...ITEM, id, archivedAt: id === 10 ? 1 : null } }));
    const reads = watchReads([], { merges: [9, 10], awaited: [7, 10] });
    expect(watchedNow(held, true, reads).map(({ item }) => item.id)).toEqual([8, 7, 9, 11]);
    expect(watchedNow(held, false, reads).map(({ item }) => item.id)).toEqual([7, 9]);
    expect(watchedNow(held, false, watchReads([])).map(({ item }) => item.id)).toEqual([]);
    // Whether a chain waits for the pull request is asked only of a work item it watches that owes no merge, and of none while a client is connected.
    const read: string[] = [];
    watchedNow(held, true, watchReads(read, { merges: [9], awaited: [7] }));
    expect(read.filter((each) => each.startsWith("awaited"))).toEqual([]);
    watchedNow(held, false, watchReads(read, { merges: [9], awaited: [7] }));
    expect(read.filter((each) => each.startsWith("awaited"))).toEqual(["awaited 8", "awaited 7", "awaited 11"]);
  });
});

describe("whether a read of the watch rewrites the body for the head GitHub holds", () => {
  /** The reads a rewrite takes, the branch's last reading at the head the person pushed with a cleared inspection, and no failed rewrite, with each read of the directory noted in `read`. */
  const rewriteReads = (read: string[], given: Partial<Omit<RewriteReads, "directory">> & { directory?: string | null } = {}): RewriteReads => ({
    reading: "reading" in given ? given.reading : { head: PUSHED, inspection: CLEARED },
    failed: given.failed,
    now: given.now ?? 1_000,
    restMs: given.restMs ?? 200,
    directory: (branch) => (read.push(`directory ${branch}`), given.directory === undefined ? DIRECTORY : given.directory),
  });
  const read = { state: "open", head: PUSHED, pushed: SENT } as const;

  it("rewrites an open pull request at a head the person pushed that the branch's last reading holds cleared, with the branch and the directory it reads last", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(reads).toEqual([`directory ${BRANCH}`]);
  });

  it("rewrites no body of a pull request it read closed or merged at a cleared head the person pushed, and reads no directory", () => {
    const reads: string[] = [];
    for (const state of ["closed", "merged"] as const) expect(rewriteOf({ ...read, state }, BRANCH, rewriteReads(reads)), state).toBeNull();
    expect(reads).toEqual([]);
  });

  it("rewrites no body at the head the daemon sent, and none of a work item with no branch", () => {
    const reads: string[] = [];
    expect(rewriteOf({ ...read, head: SENT }, BRANCH, rewriteReads(reads, { reading: { head: SENT, inspection: CLEARED } }))).toBeNull();
    expect(rewriteOf(read, null, rewriteReads(reads))).toBeNull();
    expect(reads).toEqual([]);
  });

  it("rewrites no body where the branch's last reading is at another head, holds no inspection there or a lapsed one, or the daemon holds no reading", () => {
    const reads: string[] = [];
    const lapsed: Inspection = { state: "lapsed", commit: PUSHED, why: "A commit lapsed it." };
    for (const reading of [{ head: SENT, inspection: CLEARED }, { head: PUSHED, inspection: null }, { head: PUSHED, inspection: lapsed }, undefined]) expect(rewriteOf(read, BRANCH, rewriteReads(reads, { reading }))).toBeNull();
    expect(reads).toEqual([]);
  });

  it("tries a head whose rewrite failed again only once the rest wait has passed since the failure, and a head other than the failed one at once", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: PUSHED, at: 900 }, now: 1_099, restMs: 200 }))).toBeNull();
    expect(reads).toEqual([]);
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: PUSHED, at: 900 }, now: 1_100, restMs: 200 }))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { failed: { head: SENT, at: 900 }, now: 901, restMs: 200 }))).toEqual({ branch: BRANCH, directory: DIRECTORY });
    expect(reads).toEqual([`directory ${BRANCH}`, `directory ${BRANCH}`]);
  });

  it("rewrites no body where the worktree holds no directory of its records for the branch", () => {
    const reads: string[] = [];
    expect(rewriteOf(read, BRANCH, rewriteReads(reads, { directory: null }))).toBeNull();
    expect(reads).toEqual([`directory ${BRANCH}`]);
  });
});

describe("what of the record the person has still to read or take before a merge", () => {
  const decision = (id: number, more: Partial<Decision> = {}): Pick<Decision, "id" | "state" | "heavy"> => ({ id, state: "decided", heavy: "A record format.", ...more });
  const given = (more: Partial<UnreadReads> = {}): UnreadReads => ({ workItemId: 7, read: { decisions: [], steps: [] }, look: null, committed: null, text: null, ...more });
  const step = { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" };

  it("counts each heavy decision that stands decided where no look is recorded, and none that is not heavy or no longer stands decided", () => {
    const decisions = [decision(1), decision(2, { heavy: null }), decision(3, { heavy: undefined }), decision(4, { state: "reversed" }), decision(5, { state: "applied" }), decision(6)];
    expect(unreadBeforeMerge(given({ read: { decisions, steps: [] } }))).toEqual({ heavy: 2, steps: 0 });
  });

  it("counts no heavy decision the person's last look holds for the work item, and each one the look holds only for another work item", () => {
    const read = { decisions: [decision(1), decision(2)], steps: [] };
    expect(unreadBeforeMerge(given({ read, look: { workItems: [{ id: 7, decisions: [{ id: 1 }] }] } }))).toEqual({ heavy: 1, steps: 0 });
    expect(unreadBeforeMerge(given({ read, look: { workItems: [{ id: 8, decisions: [{ id: 1 }, { id: 2 }] }] } }))).toEqual({ heavy: 2, steps: 0 });
  });

  it("counts each step that stands left, and none that is taken", () => {
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [{ state: "left" }, { state: "taken" }, { state: "left" }] } }))).toEqual({ heavy: 0, steps: 2 });
  });

  it("counts as left a step the worktree's record holds taken that the record at the head holds left or does not hold, and none the head holds taken too", () => {
    const left = withStep("", step);
    const taken = withStepTaken(left, 1);
    expect(unreadBeforeMerge(given({ committed: left, text: taken }))).toEqual({ heavy: 0, steps: 1 });
    expect(unreadBeforeMerge(given({ committed: null, text: taken }))).toEqual({ heavy: 0, steps: 1 });
    expect(unreadBeforeMerge(given({ committed: taken, text: taken }))).toEqual({ heavy: 0, steps: 0 });
    // The step marked taken in the worktree counts once beside the steps the daemon last read left.
    expect(unreadBeforeMerge(given({ read: { decisions: [], steps: [{ state: "taken" }, { state: "left" }] }, committed: left, text: taken }))).toEqual({ heavy: 0, steps: 2 });
  });

  it("counts no step as marked where the worktree holds no record, and nothing where the daemon read no record", () => {
    expect(unreadBeforeMerge(given({ committed: withStepTaken(withStep("", step), 1), text: null }))).toEqual({ heavy: 0, steps: 0 });
    expect(unreadBeforeMerge(given({ read: undefined }))).toEqual({ heavy: 0, steps: 0 });
  });
});

describe("what a read of the watch does with the merge's answer", () => {
  const HEAD = "d".repeat(40);
  const LIST: PullRequestCheck[] = [{ name: "inspection", state: "passed", link: null }];
  const viewed = { list: LIST, listCount: 1 };
  const asked = JSON.stringify([HEAD, LIST, 1]);

  it("gives no hold where nothing was asked of Owlery, and the hold mergeOwed gives where it holds the merge", () => {
    expect(mergeTurn({ owed: false, why: null }, HEAD, viewed, undefined)).toEqual({ holds: null });
    expect(mergeTurn({ owed: false, why: "The pull request is a draft, and Owlery merges none." }, HEAD, viewed, { asked, held: null })).toEqual({ holds: "The pull request is a draft, and Owlery merges none." });
  });

  it("asks an owed merge with the method, at the head and the checks it read", () => {
    expect(mergeTurn({ owed: true, method: "rebase" }, HEAD, viewed, undefined)).toEqual({ asks: asked, method: "rebase" });
  });

  it("asks no merge again at the head and the checks it was asked at, and gives the hold it left, or none where it went through", () => {
    expect(mergeTurn({ owed: true, method: "squash" }, HEAD, viewed, { asked, held: "Owlery's merge did not go through: no." })).toEqual({ holds: "Owlery's merge did not go through: no." });
    expect(mergeTurn({ owed: true, method: "squash" }, HEAD, viewed, { asked, held: null })).toEqual({ holds: null });
  });

  it("asks the merge again once the head, a check or the count of the checks changed", () => {
    const earlier = { asked, held: "Owlery's merge did not go through: no." };
    const changed = [
      mergeTurn({ owed: true, method: "squash" }, "e".repeat(40), viewed, earlier),
      mergeTurn({ owed: true, method: "squash" }, HEAD, { list: [{ name: "inspection", state: "failed", link: null }], listCount: 1 }, earlier),
      mergeTurn({ owed: true, method: "squash" }, HEAD, { list: LIST, listCount: 2 }, earlier),
    ];
    expect(changed.map((turn) => "asks" in turn)).toEqual([true, true, true]);
  });

  it("says a merge that did not go through with gh's first line and one full stop at its end", () => {
    expect(mergeRefusedSays(new Error("gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest)"))).toBe("Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Head branch was modified. Review and try the merge again. (mergePullRequest).");
    expect(mergeRefusedSays(new Error("the merge timed out..."))).toBe("Owlery's merge did not go through: the merge timed out.");
    expect(mergeRefusedSays("no remote")).toBe("Owlery's merge did not go through: no remote.");
  });
});
