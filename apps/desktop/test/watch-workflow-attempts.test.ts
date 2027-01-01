// layer: daemon
// How often GitHub ran a workflow again, as a running daemon stores it with a
// work item's pull request and sends it (H6 of #724, S21 and S22): over the
// watch's reads, a daemon that starts again and the read that finds the
// merge. The daemon reads through the stand-in for `gh` over real git, and
// only where the case asks for the lists. Which counts an answer gives and
// which stand is `workflow-attempts.test.ts`'s from values, and where the runs
// are asked for `run-checks.test.ts`'s. The other reads that find a merge
// stand with their own cases: `chain-merged-meanwhile.test.ts`,
// `chain-merged-by-hand.test.ts`, `archived-pull-request.test.ts` and
// `daemon-merge-pull-request.test.ts`.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { client, stageWorld, standing } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { type Check, viewWith, withPullRequest } from "./open-pull-request-world";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as built, with an open pull request whose checks run. */
const openWork = world(async () => withPullRequest(await stageWorld("built")));

/** A time between two reads of a pull request that no case reaches, so the only reads are the first and those a case asks for. */
const NO_READ = 600_000;
const [RAN, AGAIN, THIRD] = ["2026-12-31T10:00:00Z", "2026-12-31T11:00:00Z", "2026-12-31T12:00:00Z"];

/** A daemon on a copy of the world whose `gh` answers `checks` and the workflow `check` at `attempt` from the daemon's first read on, once that read was stored. */
async function followed(checks: readonly Check[], attempt: number) {
  const s = await standing(cleanups, ["Cleared work"], { world: openWork, prPollMs: NO_READ, prRestPollMs: NO_READ });
  // This daemon ends before the case has set what GitHub answers.
  await s.d.close();
  const at = head(s.workItems[0]!.worktree);
  const stored = (): PullRequest | null => (JSON.parse(readFileSync(join(s.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] }).repositories[0]!.workItems[0]!.pullRequest;
  /** What GitHub answers of the pull request: its checks, each begun at the time given, in the state given, and whether it is a draft, by which a case tells a read whose checks are as before. */
  const lists = (list: readonly Check[], began = RAN, state: "OPEN" | "MERGED" = "OPEN", isDraft = false): void => {
    const { statusCheckRollup, ...view } = JSON.parse(viewWith(at, list)) as { statusCheckRollup: object[] };
    s.gh.answer("view", { out: JSON.stringify({ ...view, state, isDraft, mergedAt: state === "MERGED" ? THIRD : null, statusCheckRollup: statusCheckRollup.map((entry) => ({ ...entry, startedAt: began })) }) });
  };
  /** What GitHub answers of the head's workflow runs: one, ended well, at the attempt given. */
  const runs = (count: number): void => s.gh.answer("runs", { out: JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status: "completed", conclusion: "success", run_attempt: count, run_started_at: RAN }] }) });
  lists(checks);
  runs(attempt);
  /** Waits until the store holds what a read gave that a case tells by `is`. */
  const holds = (is: (pullRequest: PullRequest) => boolean, says: string): Promise<true> => until(() => (is(stored()!) ? true : undefined), says, { read: stored });
  let request = 0;
  const begins = async () => {
    const begun = await s.start({ prPollMs: NO_READ, prRestPollMs: NO_READ });
    const c = await client(begun, cleanups);
    await c.message("ready");
    /** Has the daemon read the pull request again. */
    const asks = (): void => c.send({ type: "readLists", requestId: ++request });
    /** Waits until no read of the pull request is under way or due, as one is due anew once the window connected. */
    const rests = (): Promise<true> => until(() => (begun.d["parts"].pullRequest["turn"] === undefined && (begun.d["pullRequestDue"].get(1) ?? 0) > Date.now() ? true : undefined), "the watch at rest");
    return { ...begun, c, asks, rests };
  };
  const earlier = s.gh.runReads().length;
  const now = await begins();
  await now.rests();
  return { ...s, ...now, begins, at, lists, runs, stored, holds, runReads: () => s.gh.runReads().length - earlier, views: () => s.gh.calls().filter(([, call]) => call === "view").length };
}

const unit = (conclusion: Check[1]): Check[] => [["unit", conclusion]];

describe("a pull request whose workflow GitHub ran again (H6 of #724)", () => {
  it("is stored and sent with GitHub's count, keeps it in a daemon that starts again while GitHub gives no runs, says none once a check runs again, and says the new count when it passed (S21)", async () => {
    const s = await followed(unit("SUCCESS"), 3);
    const three = [{ head: s.at, workflow: "check", count: 3 }];
    expect(s.stored()?.attempts).toEqual(three);
    await s.c.until(() => (JSON.stringify(s.c.workItem(1)?.pullRequest?.attempts) === JSON.stringify(three) ? true : undefined));
    await s.d.close();
    s.gh.answer("runs", { err: "HTTP 502: Bad Gateway", exit: 1 });
    s.lists(unit("SUCCESS"), RAN, "OPEN", true);
    const failed = s.runReads();
    const again = await s.begins();
    await s.holds(({ draft }) => draft === true, "the read whose call for the runs fails");
    expect(s.stored()?.attempts).toEqual(three);
    expect(s.runReads()).toBeGreaterThan(failed);
    await again.rests();
    s.lists(unit(null), AGAIN);
    again.asks();
    await s.holds(({ checks }) => checks === "pending", "the read that finds the check running again");
    expect(s.stored()).not.toHaveProperty("attempts");
    s.lists(unit("SUCCESS"), AGAIN);
    s.runs(4);
    again.asks();
    await s.holds(({ checks }) => checks === "passed", "the read that finds the check passed");
    expect(s.stored()?.attempts).toEqual([{ head: s.at, workflow: "check", count: 4 }]);
  });

  it("is stored and sent with GitHub's count where the check failed again on its last run", async () => {
    const s = await followed(unit("FAILURE"), 3);
    const counted = [{ head: s.at, workflow: "check", count: 3 }];
    expect([s.stored()?.checks, s.stored()?.attempts]).toEqual(["failed", counted]);
    await s.c.until(() => (JSON.stringify(s.c.workItem(1)?.pullRequest?.attempts) === JSON.stringify(counted) ? true : undefined));
  });

  it.each([
    ["gives the runs", true],
    ["fails", false],
  ] as const)("is asked for once more at the read that finds the merge, where that call %s, after a rerun no read met, and no later read asks (S22)", async (_, given) => {
    const s = await followed(unit("SUCCESS"), 1);
    expect(s.stored()?.attempts).toBeUndefined();
    const reads = s.runReads();
    expect(reads).toBeGreaterThan(0);
    s.lists(unit("SUCCESS"), AGAIN, "MERGED");
    if (given) s.runs(2);
    else s.gh.answer("runs", { err: "HTTP 502: Bad Gateway", exit: 1 });
    s.asks();
    await s.holds(({ state }) => state === "merged", "the read that finds the merge");
    expect([s.stored()?.attempts, s.runReads()]).toEqual([given ? [{ head: s.at, workflow: "check", count: 2 }] : undefined, reads + 1]);
    // A daemon that starts again and a person who asks for the lists read a merged pull request no more.
    const views = s.views();
    await s.d.close();
    const again = await s.begins();
    again.asks();
    await again.c.message("done");
    expect([s.views(), s.runReads()]).toEqual([views, reads + 1]);
  });
});
