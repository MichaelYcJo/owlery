// layer: logic
// What git reads a branch against where round 1's record names a commit, by
// calls of `src/daemon/chain/odd-base.ts` with git's answers given as values
// (#2055). What the standing and the chain's base make of it on a repository
// stands in `chain-odd-base.test.ts`.
import { describe, expect, it } from "vitest";
import { oddOf, readFor } from "../src/daemon/chain/odd-base";
import { whyNoBase } from "../src/daemon/chain/standing";
import type { BaseReads } from "../src/daemon/commit-reads";
import { A } from "./chain-work-item";

const ODD = "release/1.0+rc";

/** The reads of a repository that holds the commit `A`, which the name `v1` gives too, and the base branch `ODD`, which is at `A`, with every question of a name noted. The base branch is absent, or without `A`, where `given` says so. */
function repository(given: { branch?: boolean; holds?: boolean } = {}) {
  const asked: string[] = [];
  const reads: BaseReads = {
    commitNamed: (name) => {
      asked.push(name);
      return Promise.resolve(name === "v1" || A.startsWith(name) ? A : null);
    },
    baseRef: (name) => Promise.resolve(given.branch === false || name !== ODD ? null : `refs/heads/${ODD}`),
    holdsCommit: (holder, commit) => Promise.resolve(given.holds !== false && holder === ODD && commit === A),
    sharedCommit: () => Promise.reject(new Error("what git reads the branch against asks for no shared commit")),
  };
  return { reads, asked };
}

describe("the base branch a recorded commit is read as (#2055)", () => {
  it("is the first stored branch whose name no `target:` line takes, where the record names a commit, whole or cut, that the branch is or holds", async () => {
    expect([oddOf([null, "main", ODD, "release/2.0+rc"]), oddOf(["main", A, null]), oddOf([])]).toEqual([ODD, null, null]);
    const { reads } = repository();
    expect([await readFor(reads, A, [null, "main", ODD]), await readFor(reads, A.slice(0, 9), [ODD])]).toEqual([ODD, ODD]);
  });

  it("is what the record names, where that is a branch's or a tag's name or names nothing, where no base branch bears the stored name, where that branch does not hold the commit, and where each stored name fits the line, which asks git nothing", async () => {
    const { reads, asked } = repository();
    expect([await readFor(reads, "v1", [ODD]), await readFor(reads, "gone", [ODD])]).toEqual(["v1", "gone"]);
    expect(await readFor(repository({ branch: false }).reads, A, [ODD])).toBe(A);
    expect(await readFor(repository({ holds: false }).reads, A, [ODD])).toBe(A);
    asked.length = 0;
    expect([await readFor(reads, A, ["main", null]), asked]).toEqual([A, []]);
  });

  it("is the base a refusal names where the branch shares no commit with it, and not the commit the record names", async () => {
    const reads: BaseReads = { ...repository().reads, commitNamed: () => Promise.resolve(A), sharedCommit: () => Promise.resolve(null) };
    expect(await whyNoBase(reads, "head", { named: A, commit: null, reads: ODD, branch: ODD }, "Name another.")).toBe(`The branch and its base ${ODD} share no commit, so a round has no base to read the branch against. Name another.`);
  });
});
