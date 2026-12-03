// layer: logic
// What a new read of a work item's branch changes against what the daemon
// holds of it (`src/daemon/branch-read-change.ts`): whether how far the
// branch stands from its base branch changed, and whether nothing else
// changed, the count alone changed while the head stayed, the branch is
// gone, or the head moved. Each case gives the function what is held and
// what was read, and reads its answer; the read that keeps what the answer
// says, through a `Daemon` on git, is `daemon-reads-branches.test.ts`'s and
// `daemon-reads-build-commits.test.ts`'s.
import { describe, expect, it } from "vitest";
import { type BranchFacts, branchReadChange } from "../src/daemon/branch-read-change";

const HEAD = "1111111111111111111111111111111111111111";
const NEXT = "2222222222222222222222222222222222222222";

/** A branch's facts at `HEAD`, three commits after its base commit, one ahead of its base branch and none behind it, with what `change` gives in their place. */
function facts(change: Partial<BranchFacts> = {}): BranchFacts {
  return { head: HEAD, count: 3, distance: { ahead: 1, behind: 0 }, ...change };
}

describe("what a branch read changes", () => {
  it("changes nothing where the head, the count and the distance from the base all stayed", () => {
    expect(branchReadChange(facts(), facts())).toEqual({ distance: false, head: { kind: "same" } });
  });

  it("changes the count alone where the head stayed and the count changed, so the count is kept at once (S5, a head that stayed)", () => {
    expect(branchReadChange(facts(), facts({ count: 4 }))).toEqual({ distance: false, head: { kind: "count" } });
    expect(branchReadChange(facts({ count: null }), facts())).toEqual({ distance: false, head: { kind: "count" } });
    expect(branchReadChange(facts(), facts({ count: null }))).toEqual({ distance: false, head: { kind: "count" } });
  });

  it("gives the head that moved, whether the count changed or stayed, so the count read there is kept only with the facts read at it (S5, a head that moved)", () => {
    expect(branchReadChange(facts(), facts({ head: NEXT, count: 4 }))).toEqual({ distance: false, head: { kind: "moved", head: NEXT } });
    expect(branchReadChange(facts(), facts({ head: NEXT }))).toEqual({ distance: false, head: { kind: "moved", head: NEXT } });
  });

  it("gives the head as moved at the first read, where no head was held", () => {
    expect(branchReadChange({ head: null, count: null, distance: null }, facts())).toEqual({ distance: true, head: { kind: "moved", head: HEAD } });
  });

  it("gives a branch that is gone where a head was held and the read found none", () => {
    expect(branchReadChange(facts(), { head: null, count: null, distance: null })).toEqual({ distance: true, head: { kind: "gone" } });
    expect(branchReadChange(facts({ distance: null }), { head: null, count: null, distance: null })).toEqual({ distance: false, head: { kind: "gone" } });
  });

  it("gives no branch gone where no head was held and none was read: the count alone can change there", () => {
    expect(branchReadChange({ head: null, count: null, distance: null }, { head: null, count: null, distance: null })).toEqual({ distance: false, head: { kind: "same" } });
    expect(branchReadChange({ head: null, count: 2, distance: null }, { head: null, count: null, distance: null })).toEqual({ distance: false, head: { kind: "count" } });
  });

  it("changes the distance where the count ahead changed or the count behind changed, though the head stayed, since the base moves by itself", () => {
    expect(branchReadChange(facts(), facts({ distance: { ahead: 2, behind: 0 } }))).toEqual({ distance: true, head: { kind: "same" } });
    expect(branchReadChange(facts(), facts({ distance: { ahead: 1, behind: 1 } }))).toEqual({ distance: true, head: { kind: "same" } });
  });

  it("changes the distance where one side holds none and the other a count, and not where both hold none or the same counts", () => {
    expect(branchReadChange(facts({ distance: null }), facts()).distance).toBe(true);
    expect(branchReadChange(facts(), facts({ distance: null })).distance).toBe(true);
    expect(branchReadChange(facts({ distance: null }), facts({ distance: null })).distance).toBe(false);
    expect(branchReadChange(facts({ distance: { ahead: 1, behind: 0 } }), facts({ distance: { ahead: 1, behind: 0 } })).distance).toBe(false);
  });
});
