// layer: logic
// The hold a release's close puts on the merges a person gave Owlery into the
// release's branch (`src/daemon/release-hold.ts`, #1739's `frame/design.md`
// H1 to H3, A4 to A8, A6b, A11, A12, A13 and A15, and #1837's H2), each decided from releases given
// as values: whether a release holds, which release holds the merges into a
// branch, what the close leaves out meanwhile, what the held work item is
// told, and what a read of the settle moves the hold to. What the store keeps of it stands in
// `releases.test.ts`, the reads that begin and lift it in
// `daemon-release-close.test.ts` and `daemon-release-settle.test.ts`, the
// daemon's reads that leave work out in `daemon-release-left-out.test.ts`, and the
// merges it keeps back in `watch-merge.test.ts` and
// `daemon-release-hold.test.ts`.
import { describe, expect, it } from "vitest";
import { closeSays } from "../src/daemon/release-close";
import { type HeldItem, heldBack, holdSays, holds, liftsHold, mergeHold, settleHold } from "../src/daemon/release-hold";
import type { SettleStep } from "../src/daemon/release-settle";
import type { VersionOwed } from "../src/daemon/version-files";
import { type Release, type ReleaseClose, releaseMergeWords } from "../src/shared/protocol-release";

const AT = 1_797_000_000_000;
/** A close that waits and holds since `AT`, changed as the case says. */
const closeOf = (more: Partial<ReleaseClose> = {}): ReleaseClose => ({ pullRequest: null, mergeCommit: null, tagged: false, says: "waits", readAt: AT, holdsSince: AT, ...more });
/** That close as an earlier build wrote it, with no `holdsSince`. */
const { holdsSince: _since, ...EARLIER } = closeOf();
/** An `open` release of repository 1 on `release/next` that holds, changed as the case says. */
const releaseOf = (more: Partial<Release> = {}): Release => ({ id: 1, repositoryId: 1, version: "0.8.0", branch: "release/next", state: "open", openedAt: AT, close: closeOf(), ...more }) as Release;

describe("whether a release holds the merges into its branch (H1, A11, A12)", () => {
  it("holds an opening or an open release only since a number, a closing one unless its hold was lifted, one an earlier build moved to closing among them, and neither a closed release nor one of a later build's state", () => {
    const closes = { number: closeOf(), lifted: closeOf({ holdsSince: null }), earlier: EARLIER, none: null };
    const held = (state: string): string[] => Object.entries(closes).flatMap(([name, close]) => (holds({ state, close }) ? [name] : []));
    expect({ opening: held("opening"), open: held("open"), closing: held("closing"), closed: held("closed"), paused: held("paused") }).toEqual({ opening: ["number"], open: ["number"], closing: ["number", "earlier", "none"], closed: [], paused: [] });
  });
});

describe("which release holds the merges into a branch (A12, A13, A15)", () => {
  const into = { repositoryId: 1, base: "release/next", closes: true };

  it("gives the version and the sentence of the repository's release on that branch that holds, and none for another repository, another branch, a release that does not hold, or a daemon whose options do not turn the close on", () => {
    const release = releaseOf();
    expect(mergeHold([release], into)).toEqual({ release: "0.8.0", says: holdSays(release) });
    expect(mergeHold([releaseOf({ repositoryId: 2 }), releaseOf({ branch: "release/v0.8.0" }), releaseOf({ state: "closed" }), releaseOf({ close: null })], into)).toBeNull();
    expect(mergeHold([release], { ...into, closes: false })).toBeNull();
    expect(mergeHold([], into)).toBeNull();
  });

  it("marks the hold as a person's where the sentence the close last kept waits for a person, or where its pull request stands and the person kept its merge, whatever that sentence says, and no other (#2017, round 3)", () => {
    const answers = (by: "person" | "owlery") => ({ releaseMerge: { by, words: releaseMergeWords(by, "main"), at: AT } }) as Release["answers"];
    const release = (by: "person" | "owlery", more: Partial<ReleaseClose> | null) => releaseOf({ state: "closing", defaultBranch: "main", answers: answers(by), close: more === null ? null : closeOf(more) });
    const marked = (each: Release): boolean | undefined => mergeHold([each], into)?.heldForPerson;
    const pullRequest = { number: 80, url: "u" };
    expect([marked(release("person", { pullRequest })), marked(release("person", { pullRequest, mergeCommit: "a".repeat(40) })), marked(release("owlery", { heldForPerson: true })), marked(release("owlery", { pullRequest, heldForPerson: true }))]).toEqual([true, true, true, true]);
    // Before its pull request opens, what the close waits for alone says who ends it.
    expect([marked(release("owlery", { pullRequest })), marked(release("person", {})), marked(release("person", null))]).toEqual([undefined, undefined, undefined]);
    // Of two that hold the branch, the first alone gives the mark.
    const second = { ...release("owlery", { heldForPerson: true }), id: 2, openedAt: AT + 1 };
    expect(mergeHold([second, release("owlery", {})], into)).toEqual({ release: "0.8.0", says: holdSays(release("owlery", {})) });
  });

  it("names the release that opened first of two that hold the branch, whatever order the store lists them in, the lower id first where two opened at once, and the other where the first holds no more", () => {
    const first = releaseOf({ id: 4, version: "0.8.0", openedAt: AT - 1 });
    const second = releaseOf({ id: 2, version: "0.9.0" });
    const third = releaseOf({ id: 3, version: "0.10.0" });
    expect(mergeHold([third, second, first], into)?.release).toBe("0.8.0");
    expect(mergeHold([third, second], into)?.release).toBe("0.9.0");
    expect(mergeHold([{ ...first, close: closeOf({ holdsSince: null }) }, third, second], into)?.release).toBe("0.9.0");
  });
});

describe("what the close leaves out while its release holds (H2, A4, A5, A6)", () => {
  const PATTERNS = ["~DEFAULT_BRANCH", "release/v*"];
  const release = releaseOf({ defaultBranch: "main" });
  /** A work item of repository 1 whose merge into the release's branch the person gave Owlery, with its pull request #`id` + 100 open, changed as the case says. */
  const entry = (id: number, more: Partial<HeldItem> = {}, repository = 1) => ({ repository: { id: repository }, item: { id, archivedAt: null, route: { destination: "merge" as const }, baseBranch: "origin/release/next", pullRequest: { number: id + 100, state: "open" }, ...more } });
  const of = (entries: ReturnType<typeof entry>[], by = release, personMerges = PATTERNS): [number[], number[]] => {
    const { workItems, pullRequests } = heldBack(by, entries, personMerges);
    return [[...workItems], [...pullRequests]];
  };

  it("leaves out each delegated work item that has not merged, with the pull request it stores, whether that one is open or closed or it stores none", () => {
    expect(of([entry(1), entry(2, { pullRequest: null }), entry(3, { pullRequest: { number: 103, state: "closed" } }), entry(4, { baseBranch: "release/next" }), entry(5, { keepsMerge: false })])).toEqual([[1, 2, 3, 4, 5], [101, 103, 104, 105]]);
  });

  it("leaves in one that merged, is archived, whose merge the person kept, in the window or in the routing its branch commits, or whose route is unanswered, of another repository, and of another base or none", () => {
    const left = [entry(1, { pullRequest: { number: 101, state: "merged" } }), entry(2, { archivedAt: AT }), entry(3, { route: { destination: "pull-request" } }), entry(4, { route: null }), entry(5, {}, 2), entry(6, { baseBranch: "origin/main" }), entry(7, { baseBranch: null }), entry(8, { keepsMerge: true })];
    for (const each of left) expect(of([each]), String(each.item.id)).toEqual([[], []]);
  });

  it("leaves out nothing where the release does not hold, or where the person merges its branch", () => {
    for (const close of [null, closeOf({ holdsSince: null }), EARLIER]) expect(of([entry(1)], { ...release, close })).toEqual([[], []]);
    expect(of([entry(1)], release, ["release/*"])).toEqual([[], []]);
    expect(of([entry(1)], { ...release, defaultBranch: "release/next" })).toEqual([[], []]);
  });
});

describe("what a held work item is told (H3, A7, A8)", () => {
  it("names the release, the tag it waits for, where the window says what the close waits for, and both ways past the hold, and repeats nothing of the close's own sentence", () => {
    const says = 'Release 0.8.0 is closing, so Owlery holds this merge until the release\'s tag v0.8.0 stands; the row of release 0.8.0 in the dialog "Open a release" says what its close waits for. To go ahead sooner, merge this pull request yourself, by "Merge" or on GitHub, or, while the release\'s own pull request is open, or that of a settle its close still waits for, close that one without a merge, which stops the close.';
    expect(holdSays(releaseOf())).toBe(says);
    // A close that failed, waits for a person or was opened by an earlier build says the same.
    for (const close of [closeOf({ says: "Owlery could not read the close of release 0.8.0" }), closeOf({ pullRequest: { number: 80, url: "u" } }), null]) expect(holdSays(releaseOf({ state: "closing", close }))).toBe(says);
  });

  it("says that the tag does not stand on the merge of the release's pull request yet, which holds where the tag is missing and where it stands on another commit, names the person's own merge, and does not offer to close a pull request that has merged", () => {
    const says = holdSays(releaseOf({ state: "closing", close: closeOf({ pullRequest: { number: 80, url: "u" }, mergeCommit: "a".repeat(40), says: closeSays.tagElsewhere("v0.8.0", "on the remote origin", "b".repeat(40), "a".repeat(40)) }) }));
    expect(says).toBe('Release 0.8.0 is closing: its pull request has merged, and its tag v0.8.0 does not stand on that merge yet, so Owlery holds this merge until it does; the row of release 0.8.0 in the dialog "Open a release" says what its close waits for. To go ahead sooner, merge this pull request yourself, by "Merge" or on GitHub.');
  });
});

describe("what a read of the release's settle moves the hold to (H1, A6)", () => {
  const NONE: VersionOwed = { is: "holds" };
  const MOVES: VersionOwed = { is: "moves", moves: [] };
  const REFUSED: VersionOwed = { is: "refused", says: "VERSION does not read" };
  const say: SettleStep = { does: "say", says: "waits" };
  const open = { number: 91, url: "u", state: "open" as const };

  it("begins it where the read owes the tip a settle: one that starts, has a settler judge the tip, merges its pull request, or waits for the person's merge of it", () => {
    expect([settleHold(null, NONE, { does: "start" }), settleHold(null, NONE, { does: "judge" }), settleHold(open, NONE, { does: "merge", found: open }), settleHold(open, NONE, say)]).toEqual(["begins", "begins", "begins", "begins"]);
  });

  it("lifts it where the settle's pull request for the tip was closed without a merge, whatever the settle then does", () => {
    for (const step of [say, { does: "nothing" }, { does: "start" }] as SettleStep[]) expect(settleHold({ state: "closed" }, NONE, step), step.does).toBe("lifts");
    expect(settleHold({ state: "closed" }, REFUSED, say)).toBe("lifts");
  });

  it("changes nothing where the settle waits for another pull request, for a directory or a version a person mends, or has merged", () => {
    expect([settleHold(null, NONE, { does: "nothing" }), settleHold(open, NONE, { does: "nothing" }), settleHold(null, NONE, say), settleHold(open, REFUSED, say), settleHold({ state: "merged" }, NONE, { does: "nothing" })]).toEqual([null, null, null, null, null]);
  });

  it("lets the settle's closed pull request lift the hold where the tip holds a directory with no reason beside it or owes a move of the version, which that settle would bring (A6, #1837's A13)", () => {
    const [removed, kept] = [{ why: null }, { why: "its decisions.md cannot be read" }];
    expect([liftsHold({ unsettled: [removed], version: NONE }), liftsHold({ unsettled: [kept, removed], version: REFUSED }), liftsHold({ unsettled: [], version: MOVES }), liftsHold({ unsettled: [kept], version: MOVES })]).toEqual([true, true, true, true]);
  });

  it("lets it lift nothing where the tip holds no directory, or only ones with a reason, as a record git cannot read has, and the version holds, is named nowhere or cannot be read (A6b, #1837's A10, A11, A13)", () => {
    const kept = { why: "its decisions.md cannot be read" };
    for (const version of [NONE, { is: "none" }, REFUSED] as VersionOwed[]) expect([liftsHold({ unsettled: [], version }), liftsHold({ unsettled: [kept], version })], version.is).toEqual([false, false]);
  });
});
