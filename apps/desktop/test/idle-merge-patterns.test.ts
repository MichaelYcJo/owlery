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
  const tail = (it: string): string => `If you mistyped ${it}, it does not stop Owlery from merging a work item's pull request into the branch you meant to keep. If ${it} matches a branch still to come, or a branch on GitHub that this clone has not fetched, leave it: Owlery merges no work item's pull request into that branch.`;

  it("names each pattern between quotation marks, says what a mistyped one lets through before it says to leave one for a branch the clone does not know, and says nothing of none (S14, S15)", () => {
    expect(idleMergesSay(["relase/*"])).toBe(`No branch of this clone matches this pattern of "Branches you merge" now:\n"relase/*"\n${tail("it")}`);
    expect(idleMergesSay(["relase/*", "release/2.*"])).toBe(`No branch of this clone matches these patterns of "Branches you merge" now:\n"relase/*"\n"release/2.*"\n${tail("one")}`);
    expect(idleMergesSay([])).toBeUndefined();
  });
});
