// layer: process
// What a Save of the branches a person merges says of the patterns that
// match no branch of the clone (`src/daemon/idle-merges.ts`, #2080), over
// the branches git lists: each case asks of a clone whose remote's branches
// it moves. The rule and the words are `idle-merge-patterns.test.ts`'s, and
// the answer of a running daemon `daemon-idle-merges.test.ts`'s.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { idleMergesSaid } from "../src/daemon/idle-merges";
import { idleMergesSay } from "../src/shared/idle-merge-patterns";
import { git, temporaryClone } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A clone whose remote `origin` holds `main` alone. */
const cloned = () => {
  const made = temporaryClone();
  cleanups.push(made.remove);
  return made;
};

describe("idleMergesSaid", () => {
  it("names a pattern whose branch GitHub holds and the clone has not fetched, says to leave one for such a branch, and names it no more once the clone holds the branch, as a remote's or as its own (S14, S16)", async () => {
    const { origin, repo } = cloned();
    git(origin, "branch", "release/1.4");
    git(repo, "branch", "hotfix/login");
    const patterns = ["~DEFAULT_BRANCH", "main", "hotfix/*", "release/*"];
    const said = await idleMergesSaid(repo, patterns);
    expect(said).toBe(idleMergesSay(["release/*"]));
    expect(said).toContain("or a branch on GitHub that this clone has not fetched, leave it");
    git(repo, "fetch", "--quiet");
    expect(await idleMergesSaid(repo, patterns)).toBeUndefined();
    git(repo, "branch", "--quiet", "-D", "hotfix/login");
    expect(await idleMergesSaid(repo, patterns)).toBe(idleMergesSay(["hotfix/*"]));
  });

  it("says why where git cannot list the branches, and names no pattern; and asks nothing of git for the default branch's pattern alone (S17)", async () => {
    const { repo } = cloned();
    rmSync(join(repo, ".git", "HEAD"));
    const said = await idleMergesSaid(repo, ["release/*"]);
    expect(said).toMatch(/^Owlery could not tell which branches the patterns of "Branches you merge" match: .*fatal: /su);
    expect(said).not.toContain("release/*");
    expect(await idleMergesSaid(repo, ["~DEFAULT_BRANCH"])).toBeUndefined();
  });
});
