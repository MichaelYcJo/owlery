// layer: logic
// The runs of GitHub's Actions on a pull request's head (`src/daemon/head-runs.ts`,
// #918's H3): which run of the head holds a merge, from
// answers of the form the frame's probe of #1326's head printed, and the one
// call of the person's `gh` that reads them, given here as a function that
// answers the call and notes it, so no case starts a command; which runs count
// among the pull request's checks, and as what (#2128 H2); and whether a run
// of the head has still to end, which the turn of a base reads (#1903).
import { describe, expect, it } from "vitest";
import type { GhRead } from "../src/daemon/check-output";
import { headRunsOf, readHeadRuns, readRuns, readRunUnended, runChecksOf, runUnended } from "../src/daemon/head-runs";

const HEAD = "b".repeat(40);

/** A run as GitHub's REST answer gives it, `more` overriding a field. */
const run = (id: number, workflow: number, name: string, status: string, conclusion: string | null, more: Record<string, unknown> = {}) => ({ id, workflow_id: workflow, name, event: "pull_request", status, conclusion, run_attempt: 1, created_at: `2026-12-15T14:${String(10 + (id % 50))}:00Z`, run_started_at: `2026-12-15T14:${String(10 + (id % 50))}:00Z`, ...more });
const answer = (runs: unknown[], total = runs.length) => ({ total_count: total, workflow_runs: runs });

/** A `gh` that gives `text`, or throws it where it is an `Error`, and notes each call. */
function gh(text: unknown): GhRead & { calls: string[][] } {
  const calls: string[][] = [];
  const read = async (group: string, call: string, args: readonly string[]): Promise<string> => {
    calls.push([group, call, ...args]);
    if (text instanceof Error) throw text;
    return typeof text === "string" ? text : JSON.stringify(text);
  };
  return Object.assign(read as GhRead, { calls });
}

describe("whether a run of the head holds the merge (H3)", () => {
  it("passes where each workflow's run is completed as success, neutral or skipped, and where the head has no run", () => {
    expect(headRunsOf(answer([run(1, 10, "check", "completed", "success"), run(2, 11, "inspection", "completed", "neutral"), run(3, 12, "docs", "completed", "skipped")]))).toEqual({ ended: true, why: null });
    expect(headRunsOf(answer([]))).toEqual({ ended: true, why: null });
  });

  it("holds while a run has not ended, each status of one that has not among them, with a sentence that names the workflow and its status", () => {
    for (const status of ["queued", "in_progress", "waiting", "pending", "requested"]) {
      expect(headRunsOf(answer([run(1, 10, "check", "completed", "success"), run(2, 11, "inspection", status, null)])), status).toEqual({ ended: false, reason: "running", why: `The workflow inspection is ${status} on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.` });
    }
  });

  it("holds a run that ended without passing, a run no runner took among them, with a sentence that names the workflow and its conclusion", () => {
    for (const conclusion of ["failure", "cancelled", "timed_out", "startup_failure", "stale", null]) {
      expect(headRunsOf(answer([run(2, 11, "inspection", "completed", conclusion)])), String(conclusion)).toMatchObject({ ended: false, reason: "failed", why: `The workflow inspection concluded ${conclusion ?? "with none"} on the pull request's head, so Owlery does not merge it until that workflow passes there.` });
    }
  });

  it("holds as the person's a run that waits for an approval, as its status or as its conclusion, before one that runs and one that failed (#2016, H1's check)", () => {
    const why = "The workflow inspection has not judged the pull request's head, since GitHub waits for an approval of it, so Owlery does not merge the pull request until it has passed there. Give that approval on GitHub, and Owlery judges the merge again.";
    for (const asked of [run(3, 12, "inspection", "completed", "action_required"), run(3, 12, "inspection", "action_required", null)]) {
      expect(headRunsOf(answer([run(1, 10, "check", "in_progress", null), run(2, 11, "docs", "completed", "failure"), asked]))).toEqual({ ended: false, reason: "failed", approval: true, why });
    }
  });

  it("reads of one workflow's runs for one event that ended the newest alone: a cancelled run another run replaced does not hold, and a rerun of an older run that is running again does", () => {
    // The shape of #1326's head: the earlier `inspection` run cancelled, the later one succeeded.
    const replaced = answer([run(49560670630, 433517485, "inspection", "completed", "success", { created_at: "2026-12-15T14:16:07Z", run_started_at: "2026-12-15T14:16:07Z" }), run(49560659189, 433517485, "inspection", "completed", "cancelled", { created_at: "2026-12-15T14:16:04Z", run_started_at: "2026-12-15T14:16:04Z" })]);
    expect(headRunsOf(replaced)).toEqual({ ended: true, why: null });
    expect(headRunsOf(answer([...replaced.workflow_runs].reverse()))).toEqual({ ended: true, why: null });
    // Where the later run is the one that failed, it holds.
    expect(headRunsOf(answer([run(2, 10, "inspection", "completed", "success", { run_started_at: "2026-12-15T14:00:00Z" }), run(3, 10, "inspection", "completed", "failure", { run_started_at: "2026-12-15T14:05:00Z" })]))).toMatchObject({ ended: false, reason: "failed" });
    // The earlier run's rerun began last, so it is the newest and it runs.
    expect(headRunsOf(answer([run(3, 10, "check", "completed", "success", { run_started_at: "2026-12-15T14:05:00Z" }), run(2, 10, "check", "in_progress", null, { run_started_at: "2026-12-15T14:09:00Z", run_attempt: 2 })]))).toMatchObject({ ended: false, reason: "running" });
    // Two runs that began together: the one created last.
    expect(headRunsOf(answer([run(4, 10, "check", "completed", "failure", { run_started_at: "2026-12-15T14:05:00Z", created_at: "2026-12-15T14:05:00Z" }), run(5, 10, "check", "completed", "success", { run_started_at: "2026-12-15T14:05:00Z", created_at: "2026-12-15T14:05:00Z" })]))).toEqual({ ended: true, why: null });
  });

  it("reads the runs of two workflows, and of one workflow for two events, each for itself", () => {
    expect(headRunsOf(answer([run(1, 10, "check", "completed", "failure"), run(2, 11, "check", "completed", "success", { created_at: "2026-12-15T15:00:00Z", run_started_at: "2026-12-15T15:00:00Z" })]))).toMatchObject({ reason: "failed" });
    expect(headRunsOf(answer([run(1, 10, "check", "completed", "failure"), run(2, 10, "check", "completed", "success", { event: "push", run_started_at: "2026-12-15T15:00:00Z" })]))).toMatchObject({ reason: "failed" });
  });

  it("names a workflow of no name by its id, and falls back to the run's creation where it records no start", () => {
    expect(headRunsOf(answer([run(1, 10, "", "queued", null)]))).toMatchObject({ why: expect.stringContaining("The workflow workflow 10 is queued") as string });
    expect(headRunsOf(answer([run(1, 10, "check", "completed", "failure", { run_started_at: null, created_at: "2026-12-15T14:00:00Z" }), run(2, 10, "check", "completed", "success", { run_started_at: null, created_at: "2026-12-15T14:30:00Z" })]))).toEqual({ ended: true, why: null });
  });

  it("holds where the answer says more runs stand than it gave, or is no list of runs, or holds a run it cannot read", () => {
    const unread = (detail: string) => ({ ended: false, reason: "unread", why: `Owlery could not read the workflow runs of the pull request's head, so it does not merge it: ${detail}.` });
    expect(headRunsOf(answer([run(1, 10, "check", "completed", "success")], 101))).toEqual(unread("GitHub lists 101 runs of the head and gave 1"));
    for (const bad of [undefined, null, "text", {}, { total_count: 1 }, { workflow_runs: [] }, { total_count: "1", workflow_runs: [] }]) expect(headRunsOf(bad), JSON.stringify(bad)).toEqual(unread("gh api printed no runs Owlery reads"));
    for (const entry of [null, "run", { ...run(1, 10, "check", "completed", "success"), id: "1" }, { ...run(1, 10, "check", "completed", "success"), workflow_id: null }, { ...run(1, 10, "check", "completed", "success"), event: 3 }, { ...run(1, 10, "check", "completed", "success"), status: undefined }]) {
      expect(headRunsOf(answer([entry])), JSON.stringify(entry)).toEqual(unread("gh api printed a run with no id, workflow, event or status"));
    }
  });
});

describe("the runs that count among the pull request's checks (#2128 H2)", () => {
  const at = (id: number): string => `https://github.com/owner/project/actions/runs/${String(id)}`;
  /** The checks an answer of these runs counts for, each as its name and state. */
  const counted = (...runs: unknown[]): string[] | undefined => runChecksOf(answer(runs))?.map(({ name, state }) => `${name} ${state}`);

  it("counts a run that has not ended as a check that runs, each status of one that has not among them, and one that ended without passing as a check that failed, one GitHub could not start among them", () => {
    for (const status of ["queued", "in_progress", "waiting", "pending", "requested"]) expect(counted(run(1, 10, "check", status, null)), status).toEqual(["check pending"]);
    for (const conclusion of ["startup_failure", "failure", "cancelled", "timed_out", "stale", null]) expect(counted(run(1, 10, "check", "completed", conclusion)), String(conclusion)).toEqual(["check failed"]);
  });

  it("counts none that passed, and none that waits for a person's approval, as its status or as its conclusion", () => {
    expect(counted(run(1, 10, "check", "completed", "success"), run(2, 11, "docs", "completed", "neutral"), run(3, 12, "inspection", "completed", "skipped"))).toEqual([]);
    expect(counted(run(1, 10, "check", "action_required", null), run(2, 11, "docs", "completed", "action_required"))).toEqual([]);
    expect(counted()).toEqual([]);
  });

  it("counts of one workflow's runs for one event the newest alone as failed, and each that has not ended as one that runs, an older one among them (A21)", () => {
    expect(counted(run(2, 10, "check", "completed", "success"), run(1, 10, "check", "completed", "cancelled"))).toEqual([]);
    expect(counted(run(2, 10, "check", "completed", "failure"), run(1, 10, "check", "completed", "cancelled"))).toEqual(["check failed"]);
    expect(counted(run(2, 10, "check", "completed", "success"), run(1, 10, "check", "in_progress", null))).toEqual(["check pending"]);
    // Two events of one workflow are two runs that each say something.
    expect(counted(run(2, 10, "check", "completed", "success"), run(1, 10, "check", "completed", "failure", { event: "push" }))).toEqual(["check failed"]);
  });

  it("gives each the workflow's name, the run's address and the time its last attempt began, by which a run that failed twice at one address is told apart, and leaves out what GitHub does not give", () => {
    expect(runChecksOf(answer([run(7, 10, "check", "completed", "startup_failure", { html_url: at(7), run_started_at: "2026-12-15T15:00:00Z", created_at: "2026-12-15T14:00:00Z" })]))).toEqual([{ name: "check", state: "failed", link: at(7), startedAt: "2026-12-15T15:00:00Z" }]);
    expect(runChecksOf(answer([run(7, 10, "", "queued", null, { run_started_at: null })]))).toEqual([{ name: "workflow 10", state: "pending", link: null }]);
  });

  it("gives none, and says so apart from a head with no run, where the answer lists fewer runs than stand or is none Owlery reads (A15)", () => {
    for (const bad of [undefined, {}, answer([], 101), answer([null]), { total_count: 0 }]) expect(runChecksOf(bad), JSON.stringify(bad)).toBeNull();
  });
});

describe("a run GitHub leaves out of a pull request's checks (round 5's finding 1 of #2128)", () => {
  const by = (event: string, path?: string) => (status: string, conclusion: string | null) => run(9, 11, "preview", status, conclusion, { event, ...(path === undefined ? {} : { path }) });
  const passed = run(1, 10, "check", "completed", "success");

  it("counts for no check, holds no merge and is waited for by nobody, whether it runs or failed: one by hand, by GitHub's API, by a schedule, and one GitHub made itself but for code scanning", async () => {
    for (const each of [by("workflow_dispatch"), by("repository_dispatch"), by("schedule"), by("dynamic", "dynamic/agents/a-review")]) {
      for (const beside of [each("in_progress", null), each("completed", "failure"), each("completed", "cancelled")]) {
        const given = answer([beside, passed]);
        expect([runChecksOf(given), headRunsOf(given), await runUnended(gh(given), HEAD)], JSON.stringify(beside)).toEqual([[], { ended: true, why: null }, false]);
      }
      // An older one of them that failed is no run a merge asks about, and one that runs holds nothing.
      const older = answer([{ ...each("completed", "success"), id: 12 }, each("completed", "failure"), { ...each("queued", null), id: 8 }]);
      expect(await readRuns(gh(older), HEAD)).toMatchObject({ runs: { ended: true }, replaced: [] });
    }
  });

  it("is none of a pull request's event, of code scanning, of an event Owlery does not know, or of GitHub's own whose path it does not give, each of which counts and holds", () => {
    for (const each of [by("pull_request", ".github/workflows/preview.yml"), by("dynamic", "dynamic/github-code-scanning/codeql"), by("a_new_event"), by("dynamic"), by("deployment")]) {
      expect(runChecksOf(answer([each("in_progress", null), passed]))).toMatchObject([{ name: "preview", state: "pending" }]);
      expect(headRunsOf(answer([each("completed", "failure"), passed]))).toMatchObject({ ended: false, reason: "failed" });
    }
  });

  it("is counted by GitHub all the same, so an answer that leaves runs out does not read whichever they are", () => {
    expect(headRunsOf(answer([by("workflow_dispatch")("completed", "failure")], 2))).toMatchObject({ reason: "unread" });
  });
});

describe("the read of the runs through the person's gh (H3)", () => {
  it("gives a merge's judgment and the checks the runs count for from one call, and no checks where the call fails or prints no JSON (#2128 H2, A15)", async () => {
    const read = gh(answer([run(1, 10, "check", "queued", null)]));
    expect(await readRuns(read, HEAD)).toEqual({ runs: expect.objectContaining({ reason: "running" }) as unknown, checks: [expect.objectContaining({ name: "check", state: "pending" })], replaced: [], begun: [Date.parse("2026-12-15T14:11:00Z")], attempts: [] });
    expect(read.calls).toHaveLength(1);
    for (const bad of [new Error("HTTP 502"), "<html>"]) expect(await readRuns(gh(bad), HEAD), String(bad)).toEqual({ runs: expect.objectContaining({ reason: "unread" }) as unknown, checks: null, replaced: [], begun: [], attempts: [] });
  });

  it("gives a merge the older runs that did not pass, and neither the newest of a workflow, which its judgment names, nor an older that passed or still runs (#2128 H3)", async () => {
    const read = await readRuns(gh(answer([run(5, 11, "docs", "completed", "failure"), run(4, 10, "check", "completed", "success"), run(3, 10, "check", "completed", "cancelled"), run(2, 10, "check", "completed", "skipped"), run(1, 10, "check", "queued", null)])), HEAD);
    expect(read.replaced).toEqual([{ name: "check", concluded: "cancelled", byFork: false }]);
  });

  it("asks the runs of the head by its whole id, 100 to a page, and reads its answer", async () => {
    const read = gh(answer([run(1, 10, "check", "completed", "success")]));
    expect(await readHeadRuns(read, HEAD)).toEqual({ ended: true, why: null });
    expect(read.calls).toEqual([["api", `repos/{owner}/{repo}/actions/runs?head_sha=${HEAD}&per_page=100`]]);
  });

  it("holds the merge, with the call's own words in the sentence, where the call fails or prints no JSON", async () => {
    expect(await readHeadRuns(gh(new Error("gh api exited with code 1: HTTP 502")), HEAD)).toEqual({ ended: false, reason: "unread", why: "Owlery could not read the workflow runs of the pull request's head, so it does not merge it: gh api exited with code 1: HTTP 502." });
    expect(await readHeadRuns(gh("<html>"), HEAD)).toMatchObject({ ended: false, reason: "unread" });
  });
});

describe("whether a run of the head has not ended, for the turn of a base (#1903 H1)", () => {
  it("is so where any run listed has not ended, one beside a failed run and an earlier run of a workflow among them, and not where each ended, however, or none stands", async () => {
    const failed = run(1, 10, "check", "completed", "failure");
    expect(await readRunUnended(gh(answer([failed, run(2, 11, "inspection", "queued", null)])), HEAD)).toBe(true);
    expect(await readRunUnended(gh(answer([run(9, 10, "check", "completed", "success"), run(2, 10, "check", "in_progress", null)])), HEAD)).toBe(true);
    expect(await readRunUnended(gh(answer([failed, run(2, 11, "inspection", "completed", "success")])), HEAD)).toBe(false);
    const none = gh(answer([]));
    expect(await readRunUnended(none, HEAD)).toBe(false);
    expect(none.calls).toEqual([["api", `repos/{owner}/{repo}/actions/runs?head_sha=${HEAD}&per_page=100`]]);
  });

  it("counts as so where the call fails, or the answer is no list of runs or lists fewer than stand", async () => {
    for (const bad of [new Error("HTTP 502"), "<html>", {}, answer([], 101), answer([null]), { workflow_runs: [] }, { total_count: 0 }]) expect(await readRunUnended(gh(bad), HEAD), String(bad)).toBe(true);
  });

  it("says that GitHub did not answer, in place of either, where a check that stays unlisted asks it (#2016)", async () => {
    for (const bad of [new Error("HTTP 502"), "<html>", {}, answer([], 101), answer([null])]) expect(await runUnended(gh(bad), HEAD), String(bad)).toBeNull();
    expect([await runUnended(gh(answer([run(1, 10, "check", "queued", null)])), HEAD), await runUnended(gh(answer([])), HEAD)]).toEqual([true, false]);
  });
});
