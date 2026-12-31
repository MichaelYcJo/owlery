// layer: logic
// How often GitHub ran a workflow again at the heads of a pull request
// (`src/daemon/workflow-attempts.ts`, H6 of #724): which counts an answer
// about a head's workflow runs gives, which of the stored ones stand after a
// read, and how the store reads them. Every value is written here. Where the
// answers are asked for stands in `run-checks.test.ts`, and the reads of a
// daemon in `watch-workflow-attempts.test.ts`.
import { describe, expect, it } from "vitest";
import type { GhRead } from "../src/daemon/check-output";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import { readRuns } from "../src/daemon/head-runs";
import { checksRead } from "../src/daemon/pull-request-checks";
import { ATTEMPTS_KEPT, withAttempts } from "../src/daemon/workflow-attempts";
import type { PullRequest, PullRequestCheck, WorkflowAttempts } from "../src/shared/protocol-github";

const [HEAD, LATER] = ["a".repeat(40), "b".repeat(40)];

/** A run as GitHub's REST answer gives it: its id, its workflow's name, which attempt it is at, and what else the case says of it. */
const run = (id: number, name: string, attempt: unknown, more: Record<string, unknown> = {}) => ({ id, workflow_id: name.length, name, event: "pull_request", status: "completed", conclusion: "success", run_attempt: attempt, run_started_at: "2026-12-31T10:00:00Z", ...more });
/** The counts one answer of GitHub gives of `HEAD`, which lists the runs given of `total`. */
async function counts(runs: unknown[], total = runs.length): Promise<[workflow: string, count: number][]> {
  const read: GhRead = () => Promise.resolve(JSON.stringify({ total_count: total, workflow_runs: runs }));
  const { attempts } = await readRuns(read, HEAD);
  expect(attempts.every(({ head }) => head === HEAD)).toBe(true);
  return attempts.map(({ workflow, count }) => [workflow, count]);
}

describe("the counts an answer of GitHub gives (H6 of #724)", () => {
  it("are GitHub's own attempt of each workflow it ran more than once, whatever the attempts ended in, in the order of the names, and none of one that ran once", async () => {
    expect(await counts([run(1, "package", 2, { status: "in_progress", conclusion: null }), run(2, "check", 3), run(3, "docs", 1)])).toEqual([["check", 3], ["package", 2]]);
    // One cancelled and started again on GitHub is the next attempt of the same run.
    expect(await counts([run(1, "check", 2, { conclusion: "cancelled" })])).toEqual([["check", 2]]);
  });

  it("are the highest of a workflow's runs at the head and never their sum, since a new run, as after a pull request was opened again or of another one on the commit, is no attempt of an earlier", async () => {
    expect(await counts([run(9, "check", 1), run(8, "check", 1, { conclusion: "cancelled" })])).toEqual([]);
    expect(await counts([run(9, "check", 1), run(8, "check", 3), run(7, "check", 2, { event: "push" })])).toEqual([["check", 3]]);
  });

  it("are none where GitHub's list is cut at its page, where the attempt does not read, and of a run that is no check of a pull request", async () => {
    expect(await counts([run(1, "check", 3)], 101)).toEqual([]);
    for (const attempt of [undefined, null, "3", 0, -2, 2.5]) expect(await counts([run(1, "check", attempt)]), String(attempt)).toEqual([]);
    expect(await counts([run(1, "check", 3, { event: "workflow_dispatch" })])).toEqual([]);
  });
});

const build = (startedAt: string, state: PullRequestCheck["state"] = "passed"): PullRequestCheck => ({ name: "build", state, link: `https://github.com/owner/project/actions/runs/9/job/${startedAt}`, startedAt });
const [FIRST, AGAIN] = ["2026-12-31T10:00:00Z", "2026-12-31T11:00:00Z"];
const ran = (workflow: string, count: number, head = HEAD): WorkflowAttempts => ({ head, workflow, count });
/** The pull request #1 at `HEAD` as a read gives it with the checks given, or as the store holds it. */
const pull = (list: PullRequestCheck[], attempts?: WorkflowAttempts[], more: Partial<PullRequest> = {}): PullRequest => ({ number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, readAt: 1, failure: null, ...checksRead(list, list.length), ...(attempts === undefined ? {} : { attempts }), ...more });
const stands = (read: PullRequest, stored: PullRequest | null): WorkflowAttempts[] | undefined => withAttempts(read, stored).attempts;

describe("the counts a pull request holds after a read (H6 of #724)", () => {
  it("are the highest of what GitHub gave in the read and what stands, of each workflow", () => {
    const stored = pull([build(FIRST)], [ran("check", 2), ran("docs", 4)]);
    expect(stands(pull([build(AGAIN)], [ran("check", 3), ran("docs", 2), ran("package", 2)]), stored)).toEqual([ran("check", 3), ran("docs", 4), ran("package", 2)]);
    expect(stands(pull([build(FIRST)], [ran("check", 2)]), null)).toEqual([ran("check", 2)]);
  });

  it("stand where GitHub gave none in the read and no check began at the head since, whatever the state of one", () => {
    const stored = pull([build(FIRST, "pending")], [ran("check", 2)]);
    for (const read of [pull([build(FIRST, "pending")]), pull([build(FIRST, "failed")]), pull([build(FIRST)], undefined, { state: "merged" }), pull([])]) expect(stands(read, stored), read.state).toEqual([ran("check", 2)]);
  });

  it("go where a check began at the head since and GitHub gave none, since it may be one more attempt, and the field goes with the last", () => {
    const stored = pull([build(FIRST)], [ran("check", 2)]);
    // A later run has an address and a start of its own, and each alone tells it.
    for (const later of [build(AGAIN, "failed"), { ...build(FIRST, "pending"), startedAt: AGAIN }, { ...build(FIRST), link: null }, { ...build(FIRST), name: "lint" }]) expect(withAttempts(pull([build(FIRST), later]), stored), JSON.stringify(later)).not.toHaveProperty("attempts");
  });

  it("of an earlier head stand beside those of a new one, which begins with none, and those of a head that came back wait for an answer", () => {
    const stored = pull([build(FIRST)], [ran("check", 2)]);
    const moved = withAttempts(pull([build(AGAIN)], undefined, { head: LATER }), stored);
    expect(moved.attempts).toEqual([ran("check", 2)]);
    const both = withAttempts(pull([build(AGAIN)], [ran("check", 5, LATER)], { head: LATER }), moved);
    expect(both.attempts).toEqual([ran("check", 2), ran("check", 5, LATER)]);
    expect(stands(pull([build(FIRST)]), both)).toEqual([ran("check", 5, LATER)]);
    // An empty list says of no check when it began, and the read before was of another head.
    expect(stands(pull([]), both)).toEqual([ran("check", 5, LATER)]);
    expect(stands(pull([build(FIRST)], [ran("check", 2)]), both)).toEqual([ran("check", 5, LATER), ran("check", 2)]);
  });

  it("of another pull request count for nothing", () => {
    expect(stands(pull([build(FIRST)]), pull([build(FIRST)], [ran("check", 2)], { url: "https://github.com/owner/project/pull/2" }))).toBeUndefined();
  });

  it(`are ${String(ATTEMPTS_KEPT)} at most: the heads read the longest ago go whole, and the newest never`, () => {
    const of = (head: string, count: number): WorkflowAttempts[] => Array.from({ length: count }, (_, at) => ran(`w${String(at).padStart(2, "0")}`, 2, head));
    const stored = pull([build(FIRST)], [...of("1".repeat(40), 8), ...of("2".repeat(40), 8)]);
    expect(stands(pull([build(FIRST)], of(HEAD, 5)), stored)).toEqual([...of("2".repeat(40), 8), ...of(HEAD, 5)]);
    expect(stands(pull([build(FIRST)], of(HEAD, 4)), stored)).toHaveLength(ATTEMPTS_KEPT);
    expect(stands(pull([build(FIRST)], of(HEAD, 25)), stored)).toEqual(of(HEAD, ATTEMPTS_KEPT));
  });
});

describe("the counts as the store reads them (H6 of #724)", () => {
  it("leave out each that does not read alone, keep the pull request whatever stands there, and leave one an earlier build stored as it was", () => {
    const earlier = pull([build(FIRST)]);
    expect(pullRequestOf(earlier)).toEqual(earlier);
    expect(pullRequestOf(earlier)).not.toHaveProperty("attempts");
    const bad: unknown[] = [null, "check", { head: HEAD, workflow: "check" }, { ...ran("check", 2), head: 5 }, { ...ran("check", 2), workflow: null }, { ...ran("check", 2), count: "2" }, { ...ran("check", 2), count: 1 }, { ...ran("check", 2), count: 2.5 }];
    const written = { ...earlier, attempts: [...bad, { ...ran("docs", 3), extra: 1 }] };
    expect(isPullRequest(written)).toBe(true);
    expect(pullRequestOf(written as PullRequest)).toEqual({ ...earlier, attempts: [ran("docs", 3)] });
    for (const attempts of [bad, [], null, "3", {}]) {
      const value: unknown = { ...earlier, attempts };
      expect(isPullRequest(value)).toBe(true);
      expect(pullRequestOf(value as PullRequest), JSON.stringify(attempts)).toEqual(earlier);
    }
  });
});
