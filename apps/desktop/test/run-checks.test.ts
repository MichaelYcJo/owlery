// layer: logic
// The workflow runs of a pull request's head among its checks
// (`src/daemon/run-checks.ts`, #2128 H2): where they are asked for, what the
// pull request then says of its checks, what is left of GitHub's list, and the
// one call a merge's judgment and that word share; and the key of a merge
// GitHub took, which leaves those runs out (`src/daemon/merge-end.ts#askedAt`).
// `gh` is a function here that answers and notes its calls, so no case starts
// a command. Which runs count, and as what, stands in `head-runs.test.ts`, and
// the reads of a daemon in `watch-run-checks.test.ts`.
import { describe, expect, it } from "vitest";
import { askedAt, asksAt, LET_GO_SAYS, TOOK_SAYS } from "../src/daemon/merge-end";
import { checksRead } from "../src/daemon/pull-request-checks";
import { tookBefore } from "../src/daemon/pull-request-watch";
import { RunChecks } from "../src/daemon/run-checks";
import type { PullRequest, PullRequestCheck } from "../src/shared/protocol-github";

const [HEAD, LATER] = ["a".repeat(40), "b".repeat(40)];
const RUN_URL = "https://github.com/owner/project/actions/runs/9";
const STARTED = "2026-12-29T10:00:00Z";

const check = (name: string, state: PullRequestCheck["state"] = "passed"): PullRequestCheck => ({ name, state, link: null });
/** An open pull request at `HEAD` whose checks GitHub lists so. */
const listed = (list: PullRequestCheck[], more: Partial<PullRequest> = {}): PullRequest => ({ number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, pushed: HEAD, readAt: 1, failure: null, base: "main", draft: false, ...checksRead(list, list.length), ...more });
/** What GitHub answers of a head with one run of the workflow `check`, of the status and conclusion given. */
const oneRun = (status: string, conclusion: string | null = null): string => JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status, conclusion, run_started_at: STARTED, html_url: RUN_URL }] });
/** The entry that run is in the list. */
const entry = (state: PullRequestCheck["state"]): PullRequestCheck => ({ name: "check", state, link: RUN_URL, startedAt: STARTED });

/** The runs of one read, whose `gh` gives each answer in turn, the last one again, or throws it where it is an `Error`; and the calls it was asked. */
function runs(...answers: (string | Error)[]) {
  const calls: string[] = [];
  const read = new RunChecks(async (group, call) => {
    calls.push(`${group} ${call}`);
    const answer = answers[Math.min(calls.length, answers.length) - 1]!;
    if (answer instanceof Error) throw answer;
    return answer;
  });
  return { read, calls };
}

describe("a pull request with the workflow runs of its head among its checks (#2128 H2)", () => {
  it("says that checks run where every check GitHub lists passed, or none is listed, and a run of the head has not ended, and lists that run first and counts it (A12, A13)", async () => {
    for (const list of [[check("inspection")], []]) {
      const { read, calls } = runs(oneRun("in_progress"));
      expect(await read.among(listed(list))).toEqual({ read: listed([], { checks: "pending", list: [entry("pending"), ...list], listCount: 1 + list.length }), ofRuns: [entry("pending")] });
      expect(calls).toEqual([`api repos/{owner}/{repo}/actions/runs?head_sha=${HEAD}&per_page=100`]);
    }
  });

  it("says that a check failed where a run of the head could not start, on a list all passed and on an empty one (A18)", async () => {
    for (const list of [[check("inspection")], []]) expect((await runs(oneRun("completed", "startup_failure")).read.among(listed(list))).read).toMatchObject({ checks: "failed", list: [entry("failed"), ...list] });
  });

  it("leaves the pull request as GitHub's list gives it where no run counts, and where the call fails or its answer does not read (A15)", async () => {
    const green = listed([check("inspection")]);
    for (const answer of [oneRun("completed", "success"), oneRun("completed", "action_required"), new Error("HTTP 502"), "<html>"]) expect(await runs(answer).read.among(green), String(answer)).toEqual({ read: green, ofRuns: [] });
  });

  it("asks nothing where a check GitHub lists runs or failed, nor where the pull request is merged or closed (A16)", async () => {
    const { read, calls } = runs(oneRun("in_progress"));
    for (const given of [listed([check("build", "pending")]), listed([check("build", "failed")]), listed([check("build")], { state: "merged" }), listed([], { state: "closed" })]) expect(await read.among(given)).toEqual({ read: given, ofRuns: [] });
    expect(calls).toEqual([]);
  });

  it("counts the run where the list is cut at its longest, so the count says more than the list holds", async () => {
    const many = Array.from({ length: 60 }, (_, at) => check(`job ${String(at).padStart(2, "0")}`));
    const { read } = await runs(oneRun("queued")).read.among(listed(many));
    expect([read.checks, read.list.length, read.list[0], read.listCount]).toEqual(["pending", 50, entry("pending"), 61]);
  });

  it("asks once for a head and again for another, and asks anew for a merge, whose answer then says what the checks are too", async () => {
    const { read, calls } = runs(oneRun("in_progress"), oneRun("completed", "startup_failure"));
    const green = listed([check("inspection")]);
    await read.among(green);
    expect((await read.among(green)).read.checks).toBe("pending");
    expect(calls).toHaveLength(1);
    expect((await read.forMerge(HEAD)).runs).toMatchObject({ ended: false, reason: "failed" });
    expect((await read.among(green)).read.checks).toBe("failed");
    expect(calls).toHaveLength(2);
    await read.among({ ...green, head: LATER });
    expect(calls[2]).toContain(LATER);
  });
});

describe("the merge GitHub took, by a pull request stored with a run among its checks (#2128 A22)", () => {
  it("is known by the checks GitHub listed, whatever runs stood beside them when it was stored", async () => {
    const green = listed([check("inspection"), check("docs", "skipped")]);
    const asked = asksAt(HEAD, green);
    expect(askedAt(green)).toBe(asked);
    for (const answer of [oneRun("in_progress"), oneRun("completed", "failure")]) {
      const { read: stored } = await runs(answer).read.among(green);
      expect(askedAt(stored)).toBe(asked);
      expect(tookBefore({ ...stored, held: TOOK_SAYS }, green)).toEqual({ asked, held: TOOK_SAYS, took: true });
      expect(tookBefore({ ...stored, held: LET_GO_SAYS, personHold: "queue" }, green)).toMatchObject({ asked });
    }
  });
});
