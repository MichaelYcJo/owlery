// layer: daemon
// The pull request a daemon stores and its delegated merge where the work
// item's base names a check in `Test runner` (#1795, H3): the chain's pull
// request stage, a person's press that opens one and each read of the watch
// store the check's state at the head they read, the base read again each
// time, and the watch merges only once that check passed
// (`src/daemon/daemon-pull-request.ts`). Every session runs on the fake
// adapter, with a stand-in for `gh`, and no case starts an agent or a pane.
// Which state the check's entries make is `test-runner-check.test.ts`'s, the
// sentence and the arm of a hold `pull-request-owed.test.ts`'s, and what the
// base says `test-runner.test.ts`'s.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";
import { delegated, repoView, viewAt } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, client, stageWorld, standing } from "./chain-run";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const mergedWork = world(() => stageWorld("built", ["Merged work"]));
const clearedWork = world(() => stageWorld("cleared"));

/** Commits on the branch `base` of the repository, whose main checkout stands on `main`, a `config.json` that names the check given, or none for null, the other keys as they stand. */
function baseNames(repo: string, base: string, check: string | null): void {
  git(repo, "checkout", "--quiet", base);
  const { [TEST_RUNNER_KEY]: _, ...config } = JSON.parse(readFileSync(join(repo, "agentory", "config.json"), "utf8")) as Record<string, unknown>;
  write(repo, "agentory/config.json", `${JSON.stringify({ ...config, ...(check === null ? {} : { [TEST_RUNNER_KEY]: check }) }, null, 2)}\n`);
  commitAll(repo, "chore: change the check that runs the suite");
  git(repo, "checkout", "--quiet", "main");
}

/** The check run `suite` at the head, as `gh pr view` lists it beside `inspection`. */
const suite = (conclusion: string) => ({ __typename: "CheckRun", name: "suite", status: "COMPLETED", conclusion, detailsUrl: null });
const inspection = { ...suite("SUCCESS"), name: "inspection" };

describe("a merge where the base names the check that runs the suite", () => {
  it("stores the check's state at the stage and at each read of the watch, holds the merge with a sentence that names the check and its state while every other condition holds, and merges once the check passed (acceptance rows 6, 8, 12 and 17 of #1795)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    baseNames(stood.made.repo, "release/x", "suite");
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    stood.gh.answer("repo", repoView("SQUASH"));
    const stored = () => c.workItem(a.id)?.pullRequest;
    const merges = (): string[][] => stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
    // The stage's own read of the pull request, the first that stores one, gives the state too.
    const first = c.until(() => stored() ?? undefined);
    expect(await c.startChain(a.id)).toBe("done");
    expect((await first).testRunner).toEqual({ name: "suite", state: "absent" });
    await c.chain(a.id, "rested");
    const at = head(a.worktree);
    // `viewAt` lists `inspection` passed alone, so every condition of the merge but the named check holds.
    stood.gh.answer("view", viewAt(at));
    await c.until(() => (stored()?.held === testRunnerHeldSays("suite", "absent") ? true : undefined));
    expect(stored()).toMatchObject({ head: at, checks: "passed", testRunner: { name: "suite", state: "absent" } });
    stood.gh.answer("view", viewAt(at, { statusCheckRollup: [inspection, suite("SKIPPED")] }));
    await c.until(() => (stored()?.held === testRunnerHeldSays("suite", "skipped") ? true : undefined));
    expect(stored()).toMatchObject({ checks: "passed", testRunner: { name: "suite", state: "skipped" } });
    expect(merges()).toEqual([]);
    stood.gh.answer("view", viewAt(at, { statusCheckRollup: [inspection, suite("SUCCESS")] }));
    await c.until(() => (merges().length > 0 ? true : undefined));
    expect(merges()[0]?.slice(-2)).toEqual(["--match-head-commit", at]);
    await c.until(() => (stored()?.testRunner?.state === "passed" && stored()?.held === undefined ? true : undefined));
  });

  it("reads the base again at each read of the watch, so a check the base names later holds the merge, and one it no longer names is stored no more and holds nothing (acceptance rows 27 and 30 of #1795)", async () => {
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }) });
    const a = stood.workItems[0]!;
    const { d, url } = await stood.start({ prPollMs: 100, prRestPollMs: 200 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    stood.gh.answer("repo", repoView("SQUASH"));
    const stored = () => c.workItem(a.id)?.pullRequest;
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    expect(stored()).not.toHaveProperty("testRunner");
    baseNames(stood.made.repo, "release/x", "suite");
    stood.gh.answer("view", viewAt(head(a.worktree)));
    await c.until(() => (stored()?.held === testRunnerHeldSays("suite", "absent") ? true : undefined));
    baseNames(stood.made.repo, "release/x", null);
    await c.until(() => (stood.gh.calls().some(([group, call]) => group === "pr" && call === "merge") ? true : undefined));
    await c.until(() => (stored() != null && !("testRunner" in stored()!) ? true : undefined));
  });

  it("stores the check's state with a pull request the look finds, as one a pane's session opened, and merges it at that read where the check passed (#1795, H3)", async () => {
    // The chain clears with no gh on its PATH, so the daemon stores no pull request.
    const stood = await delegated(cleanups, { world: mergedWork, roleAdapter: roles({ proofer: clean }), gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const a = stood.workItems[0]!;
    baseNames(stood.made.repo, "release/x", "suite");
    const first = await client(await stood.start(), cleanups);
    await first.message("ready");
    expect(await first.startChain(a.id)).toBe("done");
    await first.chain(a.id, "stopped");
    first.socket.close();
    git(a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(a), isCrossRepository: false }]) });
    stood.gh.answer("repo", repoView("SQUASH"));
    stood.gh.answer("view", viewAt(head(a.worktree), { statusCheckRollup: [inspection, suite("SUCCESS")] }));
    // The watch reads again only after a minute, so what is stored is the look's own read.
    const { d, url } = await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
    const c = await client({ url, d }, cleanups);
    await c.message("ready");
    expect((await c.until(() => c.workItem(a.id)?.pullRequest ?? undefined)).testRunner).toEqual({ name: "suite", state: "passed" });
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toHaveLength(1);
  });

  it("stores the check's state with the pull request a person's press opens, and a press of Merge that reads another head keeps no state of the head before it (#1795, H3)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 60_000, prRestPollMs: 60_000 });
    const { c, gh } = stood;
    const a = stood.workItems[0]!;
    baseNames(stood.made.repo, "main", "suite");
    const at = head(a.worktree);
    const viewed = (oid: string) => viewAt(oid, { baseRefName: "main", statusCheckRollup: [inspection, suite("SUCCESS")] });
    gh.answer("view", viewed(at));
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: a.id })).toMatchObject({ type: "pullRequestOpened" });
    expect((await c.until(() => c.workItem(a.id)?.pullRequest ?? undefined)).testRunner).toEqual({ name: "suite", state: "passed" });
    const other = "d".repeat(40);
    gh.answer("view", viewed(other));
    expect(await c.asked({ type: "mergePullRequest", requestId: 91, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining("on GitHub is ddddddd") as string });
    const read = await c.until(() => (c.workItem(a.id)?.pullRequest?.head === other ? (c.workItem(a.id)?.pullRequest ?? undefined) : undefined));
    expect(read).not.toHaveProperty("testRunner");
  });
});
