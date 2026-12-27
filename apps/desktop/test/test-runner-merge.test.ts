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
import { dirname } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { testRunnerBodySays, testRunnerHeldSays } from "../src/shared/test-runner-says";
import { delegated, repoView, viewAt } from "./chain-delegated";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, client, stageWorld, standing } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { pressing } from "./merge-pull-request-cases";
import { branchOf, git } from "./repositories";
import { baseNames, suite } from "./test-runner-merge-cases";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const mergedWork = world(() => stageWorld("built", ["Merged work"]));
const clearedWork = world(() => stageWorld("cleared"));

const inspection = { ...suite("SUCCESS"), name: "inspection" };
/** The body the stand-in's first call of `gh pr create` or `gh pr edit` was given. */
const writtenBody = (gh: Awaited<ReturnType<typeof standing>>["gh"], by: "create" | "edit"): string => gh.bodies()[gh.calls().findIndex((call) => call[1] === by)] ?? "";

describe("a merge where the base names the check that runs the suite", () => {
  it("names the check in the body the stage opens the pull request with, stores the check's state at the stage and at each read of the watch, holds the merge with a sentence that names the check and its state while every other condition holds, and merges once the check passed (acceptance rows 6, 8, 12 and 17 of #1795)", async () => {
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
    expect(writtenBody(stood.gh, "create")).toContain(testRunnerBodySays("suite"));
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
    stood.gh.answer("view", viewAt(at, { state: "MERGED", statusCheckRollup: [inspection, suite("SUCCESS")] }));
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

  it("stores the check's state with a pull request the look finds, as one a pane's session opened, names the check in the body it writes there, and merges it at that read where the check passed (#1795, H3)", async () => {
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
    expect(writtenBody(stood.gh, "edit")).toContain(testRunnerBodySays("suite"));
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toHaveLength(1);
  });

  it("stores the state of the check that the base the pull request merges into names, at the read of a pull request the look finds and at a read of the watch, where the work item stores another base that names none (#1795, H1)", async () => {
    const item = { baseBranch: "other" };
    const found = await pressing(() => ({}), {}, { ...item, pullRequest: null }, (worktree) => git(worktree, "branch", "other", "main"));
    baseNames(found.made.repo, "main", "suite");
    git(found.made.repo, "push", "--quiet", "origin", "main");
    git(found.a.worktree, "push", "--quiet", "-u", "origin", "HEAD");
    found.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(found.a), isCrossRepository: false, body: "" }]) });
    found.gh.answer("view", viewAt(found.at, { baseRefName: "main", statusCheckRollup: [inspection, suite("FAILURE")] }));
    await found.d.close();
    // The daemon looks at its start, and the watch reads again only after a minute, so what is stored is the look's own read.
    const c = await client(await found.start({ prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    expect((await c.until(() => c.workItem(found.a.id)?.pullRequest ?? undefined)).testRunner).toEqual({ name: "suite", state: "failed" });
    const p = await pressing(() => ({}), { prPollMs: 100, prRestPollMs: 100 }, item, (worktree) => git(worktree, "branch", "other", "main"));
    const stored = () => p.c.workItem(p.a.id)?.pullRequest;
    p.gh.answer("view", viewAt(p.at, { baseRefName: "main", statusCheckRollup: [inspection, suite("FAILURE")] }));
    baseNames(p.made.repo, "main", "suite");
    git(p.made.repo, "push", "--quiet", "origin", "main");
    await p.c.until(() => (stored()?.testRunner?.state === "failed" ? true : undefined));
    expect(stored()?.testRunner).toEqual({ name: "suite", state: "failed" });
  });

  it("names, in the inspection sheet and in the body the stage, a person's press and the watch each write, the check of the base round 1's record names, where the work item stores another base that names none (#1795, H1)", async () => {
    const elsewhere = (worktree: string): void => {
      git(worktree, "branch", "other", "main");
      baseNames(dirname(git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim()), "main", "suite");
    };
    const item = { baseBranch: "other" };
    const stage = await pressing(() => ({}), {}, { ...item, pullRequest: null }, elsewhere);
    expect(await stage.c.asked({ type: "readBackRecords", requestId: 80, workItemId: stage.a.id })).toMatchObject({ type: "backRecords", records: { testRunner: "suite" } });
    expect(await stage.c.startChain(stage.a.id)).toBe("done");
    await stage.c.chain(stage.a.id, "rested");
    expect(writtenBody(stage.gh, "create")).toContain(testRunnerBodySays("suite"));
    const press = await pressing(() => ({}), {}, { ...item, pullRequest: null }, elsewhere);
    expect(await press.c.asked({ type: "openPullRequest", requestId: 81, workItemId: press.a.id })).toMatchObject({ type: "pullRequestOpened" });
    expect(writtenBody(press.gh, "create")).toContain(testRunnerBodySays("suite"));
    const watch = await pressing(() => ({ pushed: "" }), { prPollMs: 100, prRestPollMs: 100 }, item, elsewhere);
    watch.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefName: branchOf(watch.a), isCrossRepository: false, body: "" }]) });
    watch.gh.answer("view", viewAt(watch.at, { baseRefName: "main" }));
    await watch.c.until(() => (watch.c.workItem(watch.a.id)?.pullRequest?.pushed === watch.at ? true : undefined));
    expect(writtenBody(watch.gh, "edit")).toContain(testRunnerBodySays("suite"));
  });

  it("names the check in the body a person's press opens the pull request with and stores its state, and a press of Merge that reads another head stores the state it read there (#1795, H3)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }), prPollMs: 60_000, prRestPollMs: 60_000 });
    const { c, gh } = stood;
    const a = stood.workItems[0]!;
    baseNames(stood.made.repo, "main", "suite");
    const at = head(a.worktree);
    const viewed = (oid: string, conclusion: string) => viewAt(oid, { baseRefName: "main", statusCheckRollup: [inspection, suite(conclusion)] });
    gh.answer("view", viewed(at, "SUCCESS"));
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: a.id })).toMatchObject({ type: "pullRequestOpened" });
    expect(writtenBody(gh, "create")).toContain(testRunnerBodySays("suite"));
    expect((await c.until(() => c.workItem(a.id)?.pullRequest ?? undefined)).testRunner).toEqual({ name: "suite", state: "passed" });
    const other = "d".repeat(40);
    gh.answer("view", viewed(other, "FAILURE"));
    expect(await c.asked({ type: "mergePullRequest", requestId: 91, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining("on GitHub is ddddddd") as string });
    const read = await c.until(() => (c.workItem(a.id)?.pullRequest?.head === other ? (c.workItem(a.id)?.pullRequest ?? undefined) : undefined));
    expect(read.testRunner).toEqual({ name: "suite", state: "failed" });
  });
});
