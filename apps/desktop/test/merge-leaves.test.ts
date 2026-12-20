// layer: process
// The listing of a base (`src/daemon/merge-leaves.ts`, #684's H1, A1 and A3
// to A6): the order of the merges of a base's candidates that leaves the
// fewest merges git cannot make alone, with how many it leaves, which
// candidates and at which paths, and how many the order they were made in
// leaves, on a repository of real git through the tree's own test of a merge,
// and from answers a case gives where the fact is what the listing decides
// from them.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { holdsCommit } from "../src/daemon/commit-reads";
import { type ListingAsks, type ListingCandidate, listingOf } from "../src/daemon/merge-leaves";
import { type MergeTest, testMerge } from "../src/daemon/merge-tree";
import type { Cleanups } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Commits the files given, each with its text, on a branch cut from `from` and named `branch`, and gives the commit. */
function branchWith(repo: string, branch: string, from: string, files: Record<string, string>): string {
  git(repo, "checkout", "--quiet", "-b", branch, from);
  for (const [path, text] of Object.entries(files)) writeFileSync(join(repo, path), text);
  git(repo, "add", "--", ...Object.keys(files));
  git(repo, "commit", "--quiet", "-m", branch);
  return git(repo, "rev-parse", "HEAD").trim();
}

/**
 * A repository whose `main` held `x.txt`, `y.txt` and `z.txt`, with four
 * branches cut from it: `a` changes `x.txt` and `y.txt`, `b` changes `x.txt`,
 * `c` changes `y.txt`, and `d` changes `z.txt`. `main` then moved on with a
 * change of `z.txt` and a file of its own, so git can merge its tip into `a`,
 * `b` and `c`, and cannot into `d`.
 */
function leavesWorld() {
  const made = temporaryRepository();
  const { repo } = made;
  const start = branchWith(repo, "start", "main", { "x.txt": "x\n", "y.txt": "y\n", "z.txt": "z\n" });
  const a = branchWith(repo, "a", start, { "x.txt": "a\n", "y.txt": "a\n" });
  const b = branchWith(repo, "b", start, { "x.txt": "b\n" });
  const c = branchWith(repo, "c", start, { "y.txt": "c\n" });
  const d = branchWith(repo, "d", start, { "z.txt": "d\n" });
  const tip = branchWith(repo, "tip", start, { "z.txt": "tip\n", "tip.txt": "tip\n" });
  return { base: made.base, repo, a, b, c, d, tip };
}

const leaving = world(leavesWorld);

/** The acts of the tree's own git in the folder given, with each two commits the listing asked of either, in order. */
function realAsks(folder: string): { asks: ListingAsks; asked: [string, string][] } {
  const asked: [string, string][] = [];
  return {
    asked,
    asks: {
      holds: (holder, held) => {
        asked.push([holder, held]);
        return holdsCommit(folder, holder, held);
      },
      merges: (into, commit) => {
        asked.push([into, commit]);
        return testMerge(folder, into, commit);
      },
    },
  };
}

describe("the listing of a base on real git", () => {
  it("puts first the largest set of candidates of which no two conflict: of A that conflicts with B and with C, and B and C that do not, it lists B, C, A, which leaves one merge git cannot make alone, A's at the paths of its conflicts, where the order they were made in leaves two (A1)", async () => {
    const w = await leaving.copy(cleanups);
    const [a, b, c] = [{ id: 1, head: w.a }, { id: 2, head: w.b }, { id: 3, head: w.c }];
    expect(await listingOf([c, a, b], w.tip, realAsks(w.repo).asks)).toEqual({ order: [b, c, a], leaves: 1, byHand: [{ candidate: a, paths: ["x.txt", "y.txt"] }], madeOrderLeaves: 2 });
  });

  it("leaves a candidate git cannot merge the base's tip into a merge git cannot make alone in every order, at the paths in conflict with the tip, outside the first set, and tests it against each other candidate (A4)", async () => {
    const w = await leaving.copy(cleanups);
    const [a, b, c, d] = [{ id: 1, head: w.a }, { id: 2, head: w.b }, { id: 3, head: w.c }, { id: 0, head: w.d }];
    const { asks, asked } = realAsks(w.repo);
    expect(await listingOf([a, b, c, d], w.tip, asks)).toEqual({
      order: [b, c, d, a],
      leaves: 2,
      byHand: [
        { candidate: d, paths: ["z.txt"] },
        { candidate: a, paths: ["x.txt", "y.txt"] },
      ],
      madeOrderLeaves: 3,
    });
    expect(asked.filter((pair) => pair.includes(w.d))).toEqual([
      [w.d, w.tip],
      [w.d, w.tip],
      [w.d, w.a],
      [w.d, w.b],
      [w.d, w.c],
    ]);
  });
});

/** Answers a case gives: the heads that hold the base's commit, and each two commits git cannot merge, at their paths, or gives no answer for, either way round; every other test merges. */
function givenAsks(holding: string[], conflicts: [string, string, MergeTest][]): { asks: ListingAsks; asked: string[] } {
  const asked: string[] = [];
  const answer = (one: string, other: string): MergeTest => conflicts.find(([first, second]) => (first === one && second === other) || (first === other && second === one))?.[2] ?? { merges: true };
  return {
    asked,
    asks: {
      holds: (holder) => {
        asked.push(`holds ${holder}`);
        return Promise.resolve(holding.includes(holder));
      },
      merges: (into, commit) => {
        asked.push(`${into} ${commit}`);
        return Promise.resolve(answer(into, commit));
      },
    },
  };
}

describe("the listing from the answers it is given", () => {
  const candidate = (id: number): ListingCandidate => ({ id, head: `head-${String(id)}` });

  it("of two candidates that conflict lists them in the order they were made, which leaves the later one merge git cannot make alone, the same as the order they were made in (A3)", async () => {
    const [early, late] = [candidate(3), candidate(7)];
    const { asks } = givenAsks([], [["head-3", "head-7", { merges: false, paths: ["p"] }]]);
    expect(await listingOf([late, early], "tip", asks)).toEqual({ order: [early, late], leaves: 1, byHand: [{ candidate: late, paths: ["p"] }], madeOrderLeaves: 1 });
  });

  it("of several largest sets puts first the one that holds the candidate made first: of A and B that conflict and C that conflicts with neither, it lists A, C, B (A5)", async () => {
    const [a, b, c] = [candidate(1), candidate(2), candidate(3)];
    const { asks } = givenAsks([], [["head-1", "head-2", { merges: false, paths: ["p", "q"] }]]);
    expect(await listingOf([c, b, a], "tip", asks)).toEqual({ order: [a, c, b], leaves: 1, byHand: [{ candidate: b, paths: ["p", "q"] }], madeOrderLeaves: 1 });
  });

  it("names each path once, from each candidate before it in the order it conflicts with, and tests a head that holds the base's commit against the others and not against the commit", async () => {
    const [a, b, c] = [candidate(1), candidate(2), candidate(3)];
    const { asks, asked } = givenAsks(
      ["head-2"],
      [
        ["head-1", "head-3", { merges: false, paths: ["p", "q"] }],
        ["head-2", "head-3", { merges: false, paths: ["q", "r"] }],
      ],
    );
    expect(await listingOf([a, b, c], "tip", asks)).toEqual({ order: [a, b, c], leaves: 1, byHand: [{ candidate: c, paths: ["p", "q", "r"] }], madeOrderLeaves: 1 });
    expect(asked).toEqual(["holds head-1", "head-1 tip", "holds head-2", "holds head-3", "head-3 tip", "head-1 head-2", "head-1 head-3", "head-2 head-3"]);
    const all = givenAsks(
      [],
      [
        ["head-1", "head-2", { merges: false, paths: ["p"] }],
        ["head-1", "head-3", { merges: false, paths: ["q"] }],
        ["head-2", "head-3", { merges: false, paths: ["r"] }],
      ],
    );
    expect(await listingOf([a, b, c], "tip", all.asks)).toEqual({
      order: [a, b, c],
      leaves: 2,
      byHand: [
        { candidate: b, paths: ["p"] },
        { candidate: c, paths: ["q", "r"] },
      ],
      madeOrderLeaves: 2,
    });
  });

  it("counts and names the conflicts of a candidate git cannot merge the base's commit into with the others: with the candidates before it in the order, at its own paths, toward the order they were made in, and at the paths of a candidate after it (A4)", async () => {
    const [w, c] = [candidate(1), candidate(2)];
    const pair = givenAsks(
      [],
      [
        ["head-1", "tip", { merges: false, paths: ["z"] }],
        ["head-1", "head-2", { merges: false, paths: ["x"] }],
      ],
    );
    expect(await listingOf([c, w], "tip", pair.asks)).toEqual({ order: [c, w], leaves: 1, byHand: [{ candidate: w, paths: ["z", "x"] }], madeOrderLeaves: 2 });
    expect(pair.asked).toEqual(["holds head-1", "head-1 tip", "holds head-2", "head-2 tip", "head-1 head-2"]);
    const [a, b] = [candidate(2), candidate(3)];
    const after = givenAsks(
      [],
      [
        ["head-1", "tip", { merges: false, paths: ["z"] }],
        ["head-1", "head-2", { merges: false, paths: ["x"] }],
        ["head-1", "head-3", { merges: false, paths: ["q"] }],
        ["head-2", "head-3", { merges: false, paths: ["p"] }],
      ],
    );
    expect(await listingOf([w, a, b], "tip", after.asks)).toEqual({
      order: [a, w, b],
      leaves: 2,
      byHand: [
        { candidate: w, paths: ["z", "x"] },
        { candidate: b, paths: ["p", "q"] },
      ],
      madeOrderLeaves: 3,
    });
  });

  it("lists no order where a test gives no answer, with git's reason, and asks nothing after that test; nor where a read of whether a head holds the commit throws (A6)", async () => {
    const [a, b, c] = [candidate(1), candidate(2), candidate(3)];
    const { asks, asked } = givenAsks([], [["head-1", "head-2", { merges: null, why: "fatal: bad object" }]]);
    expect(await listingOf([a, b, c], "tip", asks)).toEqual({ order: null, why: "fatal: bad object" });
    expect(asked).toEqual(["holds head-1", "head-1 tip", "holds head-2", "head-2 tip", "holds head-3", "head-3 tip", "head-1 head-2"]);
    const withBase = givenAsks([], [["head-2", "tip", { merges: null, why: "fatal: bad tree" }]]);
    expect(await listingOf([a, b, c], "tip", withBase.asks)).toEqual({ order: null, why: "fatal: bad tree" });
    expect(withBase.asked).toEqual(["holds head-1", "head-1 tip", "holds head-2", "head-2 tip"]);
    const failing = givenAsks([], []);
    failing.asks.holds = () => Promise.reject(new Error("fatal: not a valid object name head-1"));
    expect(await listingOf([a, b], "tip", failing.asks)).toEqual({ order: null, why: "fatal: not a valid object name head-1" });
  });

  it("asks nothing of fewer than two candidates and leaves nothing (the listing's part of A7)", async () => {
    const { asks, asked } = givenAsks([], []);
    expect(await listingOf([candidate(1)], "tip", asks)).toEqual({ order: [candidate(1)], leaves: 0, byHand: [], madeOrderLeaves: 0 });
    expect(await listingOf([], "tip", asks)).toEqual({ order: [], leaves: 0, byHand: [], madeOrderLeaves: 0 });
    expect(asked).toEqual([]);
  });
});
