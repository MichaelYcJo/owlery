// layer: logic
// Which patterns of the branches a person merges match no branch of the
// clone now, and what the person reads of them
// (`src/shared/idle-merge-patterns.ts`, #2080). Which name a pattern matches
// stands in `protocol.test.ts`, the branches git lists for a Save in
// `idle-merges.test.ts`, the answer of a running daemon in
// `daemon-idle-merges.test.ts`, and the settings that show both in
// `menu-dialogs.test.ts`.
import { describe, expect, it } from "vitest";
import { idleMergePatterns, idleMergesSay } from "../src/shared/idle-merge-patterns";

const CLONE = { localBases: ["main", "release/1.4"], remoteBases: ["origin/main", "origin/hotfix/login", "team/qa"], defaultBranch: "main" };

describe("idleMergePatterns", () => {
  it("gives each pattern that matches no branch, in the order the person wrote them (S14, S15)", () => {
    expect(idleMergePatterns(["relase/*", "main", "release/2.*", "release/*"], CLONE)).toEqual(["relase/*", "release/2.*"]);
  });

  it("matches a local branch by its name and a remote's branch by its name without the remote, and by no other part of it (S16)", () => {
    expect(idleMergePatterns(["release/1.4", "hotfix/*", "qa", "**/login"], CLONE)).toEqual([]);
    expect(idleMergePatterns(["origin/hotfix/*", "origin/**", "login", "team/qa"], CLONE)).toEqual(["origin/hotfix/*", "origin/**", "login", "team/qa"]);
  });

  it("never gives the pattern of the default branch, whether the clone names that branch or not and where it holds none (S16)", () => {
    for (const branches of [CLONE, { ...CLONE, defaultBranch: null }, { localBases: [], remoteBases: [], defaultBranch: null }, { ...CLONE, defaultBranch: "trunk" }]) expect(idleMergePatterns(["~DEFAULT_BRANCH"], branches)).toEqual([]);
  });
});

describe("idleMergesSay", () => {
  const TAIL = "Such a pattern can stay for a branch still to come, or for one on GitHub that this clone has not fetched. It keeps Owlery from merging a work item's pull request into each branch it matches, from the moment that branch stands. If you meant a branch whose name it does not match, it does not keep Owlery from merging there.";

  it("names each pattern between quotation marks, and says that it can stay for a branch the clone does not know, that it holds each branch it matches once that stands, and what it does not hold; and says nothing of none (S14, S15)", () => {
    expect(idleMergesSay(["relase/*"])).toBe(`No branch of this clone matches this pattern of "Branches you merge" now:\n"relase/*"\n${TAIL}`);
    expect(idleMergesSay(["relase/*", "release/2.*"])).toBe(`No branch of this clone matches these patterns of "Branches you merge" now:\n"relase/*"\n"release/2.*"\n${TAIL}`);
    expect(idleMergesSay([])).toBeUndefined();
  });
});
