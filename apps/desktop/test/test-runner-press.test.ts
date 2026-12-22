// layer: daemon
// The press of "Merge" where the work item's stored base, or the base the
// pull request merges into on GitHub, names a check in `Test runner`
// (#1795): the press reads both bases and that check's state at
// its own read of the pull request, and merges at a cleared head only where
// the check passed there (`src/daemon/daemon-merge-pull-request.ts`). Every
// daemon runs on the fake adapter, with a stand-in for `gh`, and no case
// starts an agent or a pane. What each state of the check refuses is
// `merge-offer.test.ts`'s, and what the base says `test-runner.test.ts`'s.
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";
import { repoView, viewAt } from "./chain-delegated";
import { pressing } from "./merge-pull-request-cases";
import { git } from "./repositories";
import { baseNames, suite } from "./test-runner-merge-cases";

type Pressing = Awaited<ReturnType<typeof pressing>>;
/** The calls of `gh pr merge` the stand-in noted. */
const merges = (p: Pressing): string[][] => p.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
/** What `gh pr view` answers at the head, with the check `suite` in the state given and the fields given. */
const viewed = (at: string, conclusion: string, more: Record<string, unknown> = {}) => viewAt(at, { baseRefName: "main", statusCheckRollup: [suite(conclusion)], ...more });
/** The folder of the repository's main checkout, given a worktree of it. */
const mainCheckout = (worktree: string): string => dirname(git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim());

describe("a press of Merge where the base names the check that runs the suite", () => {
  it("refuses with the check and its state, and stores that state, where the check failed at the head it reads, though the stored state passed; then merges once the check passed there, though the stored state failed (acceptance rows 18 and 19 of #1795)", async () => {
    const p = await pressing(() => ({ testRunner: { name: "suite", state: "passed" } }));
    baseNames(p.made.repo, "main", "suite");
    p.gh.answer("view", viewed(p.at, "FAILURE"));
    p.gh.answer("repo", repoView("SQUASH"));
    expect(await p.press(1)).toMatchObject({ type: "error", message: testRunnerHeldSays("suite", "failed") });
    expect(merges(p)).toEqual([]);
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.testRunner?.state === "failed" ? true : undefined));
    p.gh.answer("view", viewed(p.at, "SUCCESS"));
    p.gh.answer("merge", { held: true });
    const answer = p.press(2);
    await p.c.until(() => (merges(p).length === 1 ? true : undefined));
    p.gh.answer("view", viewed(p.at, "SUCCESS", { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", under: "cleared" });
    // The read after the merge names the check too.
    const merged = await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.state === "merged" ? (p.c.workItem(p.a.id)?.pullRequest ?? undefined) : undefined));
    expect(merged.testRunner).toEqual({ name: "suite", state: "passed" });
  });

  it("refuses with the sentence of a base it cannot read, and calls no gh, where git gives no commit for the stored base", async () => {
    const lost = "1".repeat(40);
    const p = await pressing(() => ({}), {}, { baseBranch: "gone", baseCommit: lost });
    const from = p.gh.calls().length;
    expect(await p.press(1)).toMatchObject({ type: "error", message: expect.stringMatching(/^Owlery could not read `Test runner` .* does not merge the pull request: git gives no commit for gone or 1{40}\.$/u) as string });
    expect(p.gh.calls().slice(from)).toEqual([]);
  });

  it("merges where the base stopped naming the check since the watch stored its state, and stores that state no more", async () => {
    const p = await pressing(() => ({}), {}, {}, (worktree) => baseNames(mainCheckout(worktree), "main", "suite"));
    expect(p.c.workItem(p.a.id)?.pullRequest?.testRunner).toEqual({ name: "suite", state: "absent" });
    baseNames(p.made.repo, "main", null);
    p.gh.answer("view", viewAt(p.at, { baseRefName: "main", statusCheckRollup: [] }));
    p.gh.answer("repo", repoView("SQUASH"));
    expect(await p.press(1)).toMatchObject({ type: "pullRequestMerged", under: "cleared" });
    expect(p.c.workItem(p.a.id)?.pullRequest).not.toHaveProperty("testRunner");
  });

  it("holds the merge on the check the base the pull request merges into names, by the one answer of gh that gave that base, where the work item stores another base that names none, and merges once that check passed (#1795, H1 and H2)", async () => {
    const p = await pressing(() => ({}), {}, { baseBranch: "other" }, (worktree) => git(worktree, "branch", "other", "main"));
    baseNames(p.made.repo, "main", "suite");
    git(p.made.repo, "push", "--quiet", "origin", "main");
    p.gh.answer("view", viewed(p.at, "FAILURE"));
    p.gh.answer("repo", repoView("SQUASH"));
    const from = p.gh.calls().length;
    expect(await p.press(1)).toMatchObject({ type: "error", message: testRunnerHeldSays("suite", "failed") });
    expect(p.gh.calls().slice(from).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr view"]);
    await p.c.until(() => (p.c.workItem(p.a.id)?.pullRequest?.testRunner?.state === "failed" ? true : undefined));
    p.gh.answer("view", viewed(p.at, "SUCCESS"));
    expect(await p.press(2)).toMatchObject({ type: "pullRequestMerged", under: "cleared" });
  });

  it("refuses, and says which branch to fetch, where this clone holds no copy of the base the pull request merges into (#1795, H1)", async () => {
    const p = await pressing();
    p.gh.answer("view", viewed(p.at, "SUCCESS", { baseRefName: "elsewhere" }));
    p.gh.answer("repo", repoView("SQUASH"));
    expect(await p.press(1)).toMatchObject({ type: "error", message: expect.stringMatching(/ at elsewhere, the branch the pull request merges into on GitHub, .* Fetch elsewhere from origin, and Owlery reads it there\.$/u) as string });
    expect(merges(p)).toEqual([]);
  });

  it("merges on a hotfix branch whose head holds no cleared inspection while the named check failed there, and reads no such check (acceptance row 19 of #1795)", async () => {
    const p = await pressing(() => ({}), {}, { branch: "hotfix/login" }, (worktree) => git(worktree, "branch", "-m", "hotfix/login"));
    baseNames(p.made.repo, "main", "suite");
    p.gh.answer("view", viewed(p.at, "FAILURE"));
    p.gh.answer("repo", repoView("SQUASH"));
    expect(await p.press(1)).toMatchObject({ type: "pullRequestMerged", under: "hotfix" });
    expect(merges(p)).toHaveLength(1);
    expect(p.c.workItem(p.a.id)?.pullRequest).not.toHaveProperty("testRunner");
  });
});
