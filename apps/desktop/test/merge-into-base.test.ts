// layer: logic
// Whether Owlery merges a work item's pull request into a base, decided from
// what the repositories' subject reads (`src/daemon/merge-into-base.ts`): the
// base asked or the default base, the bases and the default branch the
// form's plan read, and the patterns of the branches the person merges. Each
// case calls the function with those values and reads whether it returns or
// the sentence it refuses with; none starts a command. The cases that run a
// merge's refusal end to end through a daemon, from a creation and from the
// work item's view, stand in `daemon-route-work-item.test.ts`.
import { describe, expect, it } from "vitest";
import { type MergePlan, mergeIntoBase } from "../src/daemon/merge-into-base";

/** A clone whose default branch is `main`, with a local `release/v1` and `feature/y`, and the remote's `origin/main` and `origin/hotfix`. */
const CLONE: MergePlan = { defaultBase: "origin/main", localBases: ["main", "release/v1", "feature/y", "origin/shadow"], remoteBases: ["origin/main", "origin/hotfix", "origin/shadow"], defaultBranch: "main" };
const DEFAULT = ["~DEFAULT_BRANCH"];

/** The sentence the merge refuses with, or null where Owlery merges. */
function refusal(asked: string | null | undefined, plan: MergePlan, patterns: readonly string[], creation = true): string | null {
  try {
    mergeIntoBase(asked, plan, patterns, creation);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("whether Owlery merges into a base", () => {
  it("merges into a base that is not the default branch and that no pattern matches, the default base where none is asked among them", () => {
    expect(refusal("feature/y", CLONE, DEFAULT)).toBeNull();
    expect(refusal("origin/hotfix", CLONE, DEFAULT)).toBeNull();
    expect(refusal("release/v1", CLONE, ["hotfix/**"])).toBeNull();
    expect(refusal(undefined, { ...CLONE, defaultBase: "feature/y" }, DEFAULT)).toBeNull();
  });

  it("refuses a base the patterns match, naming the base as asked and the patterns, read without the remote's name where the base is the remote's alone", () => {
    expect(refusal("main", CLONE, DEFAULT)).toBe(`main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
    expect(refusal("origin/main", CLONE, DEFAULT)).toBe(`origin/main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
    expect(refusal("release/v1", CLONE, ["release/*", "hotfix/**"])).toBe(`release/v1 matches the branches you merge (release/*, hotfix/**) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
    expect(refusal("origin/hotfix", CLONE, ["hotfix"])).toBe(`origin/hotfix matches the branches you merge (hotfix) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
    // A local branch whose name holds a slash keeps it whole, though a remote's branch bears the same name.
    expect(refusal("origin/shadow", CLONE, ["shadow"])).toBeNull();
    // A base neither list names is read as a local branch, whole.
    expect(refusal("team/hotfix", CLONE, ["hotfix"])).toBeNull();
    // The default base is read where none is asked.
    expect(refusal(undefined, CLONE, DEFAULT)).toBe(`origin/main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
  });

  it("refuses the default branch whatever the patterns leave out, as a local and as the remote's branch", () => {
    for (const base of ["main", "origin/main"]) expect(refusal(base, CLONE, ["release/*"]), base).toBe(`${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. Choose "Open the pull request" or another base.`);
  });

  it("refuses every base where the default branch is not known and no pattern matches it, and where the default pattern stands reads it as matching every base", () => {
    const unknown: MergePlan = { defaultBase: "main", localBases: ["main", "feature/z"], remoteBases: [], defaultBranch: null };
    expect(refusal("feature/z", unknown, ["release/*"])).toBe(`Owlery cannot tell the repository's default branch, which it never merges into, so it merges into no base. Choose "Open the pull request".`);
    expect(refusal("feature/z", unknown, DEFAULT)).toBe(`feature/z matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.`);
  });

  it("refuses a work item that would start from no branch, for a creation, and one that stores no base, for the work item's view", () => {
    const empty: MergePlan = { defaultBase: null, localBases: [], remoteBases: [], defaultBranch: null };
    expect(refusal(undefined, empty, DEFAULT)).toBe(`The work item would start from no branch, so Owlery has no base to merge its pull request into. Choose "Open the pull request" or a base.`);
    expect(refusal(null, CLONE, DEFAULT, false)).toBe(`The work item stores no base, so Owlery has no base to merge its pull request into. Choose "Open the pull request".`);
  });

  it("ends each refusal for the work item's view on the pull request alone, since the view does not change the base", () => {
    expect(refusal("main", CLONE, DEFAULT, false)).toBe(`main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request".`);
    expect(refusal("main", CLONE, ["release/*"], false)).toBe(`main is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. Choose "Open the pull request".`);
    expect(refusal("feature/y", CLONE, DEFAULT, false)).toBeNull();
  });
});
