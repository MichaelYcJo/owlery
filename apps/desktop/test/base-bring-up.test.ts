// layer: logic
// What a delegated merge held on its base's tip owes (`src/daemon/base-bring-up.ts`,
// #683's H2, A4 to A6), decided from values: the sentence the pull request
// carries where git cannot merge the base, where the test gave no answer,
// where the base is a local branch or its fetch failed, and where the clone's
// ref holds no commit the head lacks, and the merge where git can make it.
// The reads behind the values, on real git through a daemon, stand in
// `daemon-bring-up.test.ts`.
import { describe, expect, it } from "vitest";
import { type TipReads, bringUpOf, conflictSays, fetchFailedSays, localBaseSays, untestedSays } from "../src/daemon/base-bring-up";

const TIP = "The pull request's head lacks 2 commits of release/x, and GitHub runs no check again when a base moves, so Owlery merges once the head holds them.";

/** The reads of a merge held on the tip of `release/x`, a remote's branch fetched, whose ref holds a commit the head lacks and git can merge: each case changes one of them. */
const reads = (more: Partial<TipReads> = {}): TipReads => ({ base: "release/x", tipSays: TIP, local: false, fetchFailed: null, lacks: true, test: { merges: true }, ...more });

describe("what a merge held on the base's tip owes", () => {
  it("names the base and each path in conflict where git cannot merge the base alone, and says Owlery merged nothing and the merge is the person's (A4)", () => {
    expect(conflictSays("release/x", ["a.txt", "b c.txt"])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict at `a.txt`, `b c.txt`, so Owlery merged nothing and the merge of the base is yours.");
    expect(conflictSays("release/x", [])).toBe("Git cannot merge release/x into the branch alone, as it stops in conflict, so Owlery merged nothing and the merge of the base is yours.");
    expect(bringUpOf(reads({ test: { merges: false, paths: ["a.txt"] } }))).toEqual({ merges: false, held: conflictSays("release/x", ["a.txt"]) });
  });

  it("says Owlery could not test the merge, with git's line and one full stop, where git gave the test no answer (A5)", () => {
    expect(untestedSays("release/x", "fatal: refusing to merge unrelated histories.")).toBe("Owlery could not test whether git can merge release/x into the branch, so it merged nothing: fatal: refusing to merge unrelated histories.");
    expect(bringUpOf(reads({ test: { merges: null, why: "error: unknown option `write-tree'" } }))).toEqual({ merges: false, held: "Owlery could not test whether git can merge release/x into the branch, so it merged nothing: error: unknown option `write-tree'." });
  });

  it("gives the tip's sentence, then why Owlery merges nothing, where the base is a branch of the clone or its fetch failed, with git's reason (A6)", () => {
    expect(localBaseSays("release/x")).toBe("The work item's base release/x is a branch of this clone, which Owlery does not move, so Owlery merges nothing into the branch.");
    expect(fetchFailedSays("release/x", "fatal: could not read from remote repository.")).toBe("Owlery merges nothing into the branch, since its fetch of release/x failed: fatal: could not read from remote repository.");
    expect(bringUpOf(reads({ local: true, test: null }))).toEqual({ merges: false, held: `${TIP} ${localBaseSays("release/x")}` });
    expect(bringUpOf(reads({ fetchFailed: "origin did not answer in 10 seconds", test: null }))).toEqual({ merges: false, held: `${TIP} ${fetchFailedSays("release/x", "origin did not answer in 10 seconds")}` });
  });

  it("gives the tip's sentence alone where the clone's ref of the base holds no commit the head lacks, and merges nothing (A6)", () => {
    expect(bringUpOf(reads({ lacks: false, test: null }))).toEqual({ merges: false, held: TIP });
    // H2's fifth case comes before its eighth, the merge, whatever a test gave.
    expect(bringUpOf(reads({ lacks: false }))).toEqual({ merges: false, held: TIP });
  });

  it("owes the merge where git can make it, with the tip's sentence until it is made, and none where the test was not asked", () => {
    expect(bringUpOf(reads())).toEqual({ merges: true, held: TIP });
    expect(bringUpOf(reads({ test: null }))).toEqual({ merges: false, held: TIP });
  });

  it("takes the first case that holds in H2's order: the conflict, then no answer, then a local base, then a failed fetch", () => {
    const conflict = { merges: false as const, paths: ["a.txt"] };
    expect(bringUpOf(reads({ test: conflict, local: true, fetchFailed: "gone", lacks: false })).held).toBe(conflictSays("release/x", ["a.txt"]));
    expect(bringUpOf(reads({ test: { merges: null, why: "no" }, local: true, fetchFailed: "gone" })).held).toBe(untestedSays("release/x", "no"));
    expect(bringUpOf(reads({ local: true, fetchFailed: "gone", lacks: false })).held).toBe(`${TIP} ${localBaseSays("release/x")}`);
    expect(bringUpOf(reads({ fetchFailed: "gone", lacks: false }))).toEqual({ merges: false, held: `${TIP} ${fetchFailedSays("release/x", "gone")}` });
  });
});
