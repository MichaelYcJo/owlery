// layer: logic
// The workflow runs of a pull request's head among its checks
// (`src/daemon/run-checks.ts`, #2128 H2): where they are asked for, what the
// pull request then says of its checks, what is left of GitHub's list, and the
// one call a merge's judgment and that word share; how often GitHub ran a
// workflow again, as each read gives it, and the call for that alone at a
// merge and where a check failed and none runs (H6 of #724); and the key of a
// merge GitHub took, which leaves those runs out (`src/daemon/merge-end.ts#askedAt`).
// `gh` is a function here that answers and notes its calls, so no case starts
// a command. Which runs count, and as what, stands in `head-runs.test.ts`, and
// the reads of a daemon in `watch-run-checks.test.ts`.
import { describe, expect, it } from "vitest";
import { askedAt, asksAt, LET_GO_SAYS, TOOK_SAYS } from "../src/daemon/merge-end";
import { checksRead } from "../src/daemon/pull-request-checks";
import { tookBefore } from "../src/daemon/pull-request-watch";
import { RunChecks, RunsKept } from "../src/daemon/run-checks";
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

/** The runs of one read of the work item 1, whose `gh` gives each answer in turn, the last one again, or throws it where it is an `Error`; the calls it was asked; what is kept of the answers; and `next`, another read over the same answers. */
function runs(...answers: (string | Error)[]) {
  const kept = new RunsKept();
  const calls: string[] = [];
  const next = (): RunChecks => new RunChecks(async (group, call) => {
    calls.push(`${group} ${call}`);
    const answer = answers[Math.min(calls.length, answers.length) - 1]!;
    if (answer instanceof Error) throw answer;
    return answer;
  }, kept, 1);
  return { read: next(), next, kept, calls };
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

  it("asks nothing where a check GitHub lists runs, beside one that failed or not, nor where the pull request is closed, and no run is known to have failed (A16)", async () => {
    const { read, calls } = runs(oneRun("in_progress"));
    for (const given of [listed([check("build", "pending")]), listed([check("build", "failed"), check("docs", "pending")]), listed([check("build", "failed")], { state: "closed" })]) expect(await read.among(given)).toEqual({ read: given, ofRuns: [] });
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

describe("a workflow run that failed by the last answer, beside a check GitHub lists that runs or failed (round 6's finding 3 of #2128)", () => {
  it("is asked for once a read, so one that passed when it was run again is kept no longer, and the word stays the list's", async () => {
    for (const [state, later] of [["failed", 3], ["pending", 2]] as const) {
      const { next, kept, calls } = runs(oneRun("completed", "startup_failure"), oneRun("completed", "success"));
      await next().among(listed([check("inspection")]));
      expect(kept.at(1, HEAD)).toEqual([entry("failed")]);
      const [read, beside] = [next(), listed([check("unit", state)])];
      for (const _ of [1, 2]) expect(await read.among(beside)).toEqual({ read: beside, ofRuns: [] });
      expect([kept.at(1, HEAD), calls.length]).toEqual([[], 2]);
      // It passed, so a check that runs gives no cause to ask again. One that failed has each read ask how often it ran.
      await next().among(beside);
      expect(calls).toHaveLength(later);
    }
  });

  it("is asked for beside a check that runs at that head alone and of a pull request that is not closed, and no run that goes on is", async () => {
    const [failedOne, running] = [runs(oneRun("completed", "failure")), runs(oneRun("in_progress"))];
    for (const { next } of [failedOne, running]) await next().among(listed([check("inspection")]));
    for (const more of [{ head: LATER }, { state: "closed" }] as const) await failedOne.next().among(listed([check("unit", "pending")], more));
    await running.next().among(listed([check("unit", "pending")]));
    expect([failedOne.calls.length, running.calls.length]).toEqual([1, 1]);
    // One that failed again is asked for once by a read, and again by the next.
    const again = failedOne.next();
    for (const [read, calls] of [[again, 2], [again, 2], [failedOne.next(), 3]] as const) {
      await read.among(listed([check("unit", "pending")]));
      expect(failedOne.calls).toHaveLength(calls);
    }
  });
});

describe("how often GitHub ran a workflow again, as a read gives it (H6 of #724)", () => {
  /** The answer of one run at the attempt given, and the count it gives. */
  const at = (attempt: number, status = "completed", conclusion: string | null = "success"): string => JSON.stringify({ total_count: 1, workflow_runs: [{ ...(JSON.parse(oneRun(status, conclusion)) as { workflow_runs: object[] }).workflow_runs[0], run_attempt: attempt }] });
  const ran = (count: number) => [{ head: HEAD, workflow: "check", count }];

  it("stands with the pull request wherever GitHub gave the runs in the read, a check of the list that runs or failed beside them or not", async () => {
    const green = listed([check("inspection")]);
    expect((await runs(at(3)).read.among(green)).read).toEqual({ ...green, attempts: ran(3) });
    expect((await runs(at(2, "in_progress", null)).read.among(green)).read).toMatchObject({ checks: "pending", attempts: ran(2) });
    const { next } = runs(at(2, "completed", "failure"), at(3, "in_progress", null));
    await next().among(green);
    expect((await next().among(listed([check("unit", "failed")]))).read.attempts).toEqual(ran(3));
    // The answer a merge was judged by counts too, and no answer gives none.
    const merging = runs(at(2)).read;
    await merging.forMerge(HEAD);
    expect((await merging.among(green)).read.attempts).toEqual(ran(2));
    expect((await merging.among(listed([check("unit", "pending")], { head: LATER }))).read).not.toHaveProperty("attempts");
    for (const none of [at(1), new Error("HTTP 502"), "<html>"]) expect((await runs(none).read.among(green)).read, String(none)).not.toHaveProperty("attempts");
    expect((await runs(at(3)).read.among(listed([check("build", "pending")]))).read).not.toHaveProperty("attempts");
  });

  it("is asked for once a read where a check GitHub lists failed and none runs, and leaves the checks as the list says them (round 21's finding 2 of #724)", async () => {
    const failed = listed([check("unit", "failed"), check("inspection")]);
    const { next, kept, calls } = runs(at(2, "completed", "failure"), at(3, "completed", "failure"), new Error("HTTP 502"));
    for (const [count, asked] of [[2, 1], [3, 2]] as const) {
      const read = next();
      for (const _ of [1, 2]) expect(await read.among(failed)).toEqual({ read: { ...failed, attempts: ran(count) }, ofRuns: [] });
      expect(calls).toHaveLength(asked);
    }
    // A call that fails gives no count, and what GitHub last said of the runs stands.
    expect(await next().among(failed)).toEqual({ read: failed, ofRuns: [] });
    expect(kept.at(1, HEAD)).toEqual([entry("failed")]);
  });

  it("is asked for once more where a read finds the pull request merged, unless the read asked already, and gives none where that call fails (S22)", async () => {
    const merged = listed([check("inspection")], { state: "merged" });
    for (const list of [merged, listed([check("unit", "failed")], { state: "merged" })]) {
      const { read, calls } = runs(at(2));
      for (const _ of [1, 2]) expect(await read.among(list)).toEqual({ read: { ...list, attempts: ran(2) }, ofRuns: [] });
      expect(await read.atMerge(list)).toEqual({ ...list, attempts: ran(2) });
      expect(calls).toHaveLength(1);
    }
    const own = runs(at(2));
    await own.read.forMerge(HEAD);
    expect([(await own.read.atMerge(merged)).attempts, own.calls.length]).toEqual([ran(2), 1]);
    for (const none of [new Error("HTTP 502"), "<html>"]) expect(await runs(none).read.atMerge(merged), String(none)).toEqual(merged);
    const { read, calls } = runs(at(2));
    for (const state of ["open", "closed"] as const) expect(await read.atMerge({ ...merged, state })).toEqual({ ...merged, state });
    expect(calls).toEqual([]);
  });
});

describe("the runs GitHub last gave of a head (round 5's findings 2 and 3 of #2128)", () => {
  const green = listed([check("inspection")]);

  it("stand for the checks where a later call fails or does not read, at that head alone, until GitHub answers again", async () => {
    for (const [is, state] of [[oneRun("in_progress"), "pending"], [oneRun("completed", "startup_failure"), "failed"]] as const) {
      const { next, calls } = runs(is, new Error("HTTP 502"), "<html>", new Error("HTTP 502"), oneRun("completed", "success"), new Error("HTTP 502"));
      const said = async (head = HEAD) => (await next().among({ ...green, head })).read.checks;
      expect([await said(), await said(), await said(), await said(LATER), await said(), await said()]).toEqual([state, state, state, "passed", "passed", "passed"]);
      expect(calls).toHaveLength(6);
    }
  });

  it("let no merge in: a merge whose own call fails is told so, while the checks go on from the last answer", async () => {
    for (const last of [oneRun("completed", "success"), oneRun("in_progress")]) {
      const { next, kept } = runs(last, new Error("HTTP 502"));
      await next().among(green);
      const read = next();
      expect(await read.forMerge(HEAD)).toMatchObject({ runs: { ended: false, reason: "unread" }, checks: null });
      expect((await read.among(green)).ofRuns).toEqual(kept.at(1, HEAD));
    }
  });

  it("are one answer for a work item, that of its newest head, and go once its pull request is not open, it is archived or it left the lists", async () => {
    const { read, kept } = runs(oneRun("in_progress"));
    await read.among(green);
    await read.among({ ...green, head: LATER });
    expect([kept.at(1, HEAD), kept.at(1, LATER), kept.at(2, LATER)]).toEqual([null, [entry("pending")], null]);
    const item = (more: { archivedAt?: number; pullRequest?: { state: "open" | "merged" } | null } = {}) => ({ item: { id: 1, archivedAt: null, pullRequest: { state: "open" as const }, ...more } });
    kept.keepOpen([item()]);
    expect(kept.at(1, LATER)).not.toBeNull();
    for (const held of [[item({ archivedAt: 5 })], [item({ pullRequest: { state: "merged" } })], [item({ pullRequest: null })], []]) {
      kept.note(1, { head: LATER, checks: [] });
      kept.keepOpen(held);
      expect(kept.at(1, LATER), JSON.stringify(held)).toBeNull();
    }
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
