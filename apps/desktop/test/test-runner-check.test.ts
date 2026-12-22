// layer: logic
// The state of the check a repository names in `Test runner` at a pull
// request's head (`src/daemon/test-runner-check.ts`), from the entries of a
// `statusCheckRollup` given as values: which entries of the name are read,
// the one state they make, the read of the workflow and the event of their
// runs through a stand-in function, and how the store reads and copies that
// state (`src/daemon/github.ts`).
import { describe, expect, it } from "vitest";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import { isTestRunnerCheck, readRunnerRuns, testRunnerCheckOf } from "../src/daemon/test-runner-check";
import type { PullRequest } from "../src/shared/protocol-github";
import { testRunnerHeldSays } from "../src/shared/test-runner-says";

const URL = "https://github.com/owner/project/pull/3";
const HEAD = "c".repeat(40);
const minute = (at: number): string => `2026-12-15T14:${String(at).padStart(2, "0")}:00Z`;

/** A job of the workflow run `run` named `suite`, whose check run's id is `job`, begun at the minute given. */
const job = (run: number, id: number, conclusion: string | null, began: number, more: Record<string, unknown> = {}) => ({ __typename: "CheckRun", name: "suite", workflowName: "CI", status: conclusion === null ? "IN_PROGRESS" : "COMPLETED", conclusion, startedAt: minute(began), completedAt: minute(began), detailsUrl: `https://github.com/owner/project/actions/runs/${String(run)}/job/${String(id)}`, ...more });
const status = (state: string, context = "suite") => ({ __typename: "StatusContext", context, state, targetUrl: "https://ci.example/suite" });
const NONE: ReadonlyMap<string, string> = new Map();
/** The workflow and the event of each check run given by its id, as `readRunnerRuns` writes a pair. */
const runsOf = (runs: Record<number, [number, string]>): ReadonlyMap<string, string> => new Map(Object.entries(runs).map(([id, pair]) => [id, JSON.stringify(pair)]));
const stateOf = (rollup: unknown[], runs = NONE, unplaced?: Parameters<typeof testRunnerCheckOf>[3]): string => testRunnerCheckOf(rollup, "suite", runs, unplaced).state;

describe("the state of the check that runs a repository's suite", () => {
  it("reads passed where every entry of the name is a check run that completed with SUCCESS or a commit status in the state SUCCESS (acceptance row 5 of #1795)", () => {
    expect(testRunnerCheckOf([job(1, 1, "SUCCESS", 1)], "suite", NONE)).toEqual({ name: "suite", state: "passed" });
    expect(stateOf([status("SUCCESS")])).toBe("passed");
    expect(stateOf([job(1, 1, "SUCCESS", 1), status("SUCCESS"), job(1, 2, "FAILURE", 1, { name: "lint" })])).toBe("passed");
  });

  it("reads absent where no entry holds the name byte for byte (acceptance row 6 of #1795)", () => {
    for (const rollup of [[], [null, "suite", 3], ...["Suite", "suite ", "suite (1)", "ci / suite"].map((name) => [job(1, 1, "SUCCESS", 1, { name })]), [status("SUCCESS", "suites")]]) expect(stateOf(rollup), JSON.stringify(rollup)).toBe("absent");
  });

  it("reads pending where an entry is queued, in progress or expected, whatever conclusion stands beside a run that has not completed (acceptance row 7 of #1795)", () => {
    for (const waits of ["QUEUED", "IN_PROGRESS", "WAITING", "PENDING", "REQUESTED"]) expect(stateOf([job(1, 1, "SUCCESS", 1, { status: waits })]), waits).toBe("pending");
    for (const state of ["PENDING", "EXPECTED"]) expect(stateOf([status(state)]), state).toBe("pending");
  });

  it("reads a cancelled job no runner took as pending while the watch still waits for its rerun, and as failed once that wait passed, where another job of its run is the one no runner took, and where it failed itself (acceptance rows 7 and 9 of #1795)", () => {
    const at = Date.parse(minute(5));
    const taken = (jobs: string[], clock = at) => ({ jobs: new Set(jobs), at: clock });
    expect(stateOf([job(1, 1, "CANCELLED", 1)], NONE, taken(["1"]))).toBe("pending");
    expect(stateOf([job(1, 1, "CANCELLED", 1)], NONE, taken(["1"], at + 60 * 60_000))).toBe("failed");
    const other = job(1, 2, "CANCELLED", 1, { name: "unit" });
    for (const conclusion of ["CANCELLED", "FAILURE"]) expect(stateOf([job(1, 1, conclusion, 1), other], NONE, taken(["2"])), conclusion).toBe("failed");
  });

  it("reads skipped and neutral as states of their own, neutral first, and neither as a pass beside entries that passed (acceptance row 8 of #1795)", () => {
    expect(stateOf([job(1, 1, "SKIPPED", 1), job(1, 2, "SUCCESS", 1)])).toBe("skipped");
    expect(stateOf([job(1, 1, "NEUTRAL", 1), job(1, 2, "SUCCESS", 1)])).toBe("neutral");
    expect(stateOf([job(1, 1, "SKIPPED", 1), job(1, 2, "NEUTRAL", 1)])).toBe("neutral");
  });

  it("reads failed for every other conclusion and state, one it does not name, none and an entry it cannot read among them (acceptance row 9 of #1795)", () => {
    for (const conclusion of ["CANCELLED", "TIMED_OUT", "FAILURE", "ACTION_REQUIRED", "STALE", "STARTUP_FAILURE", "SOMETHING_NEW", "success", "", undefined]) expect(stateOf([job(1, 1, "SUCCESS", 1, { conclusion })]), String(conclusion)).toBe("failed");
    expect(stateOf([job(1, 1, null, 1, { status: "COMPLETED" })])).toBe("failed");
    for (const state of ["FAILURE", "ERROR", "SOMETHING_NEW", ""]) expect(stateOf([status(state)]), state).toBe("failed");
    expect(stateOf([{ __typename: "CheckRun", name: "suite", conclusion: "SUCCESS" }])).toBe("failed");
    expect(stateOf([{ __typename: "Something", name: "suite", status: "COMPLETED", conclusion: "SUCCESS" }])).toBe("failed");
  });

  it("orders the states of several entries: failed before pending before neutral before skipped before passed", () => {
    const [failed, pending, neutral, skipped, passed] = ["FAILURE", null, "NEUTRAL", "SKIPPED", "SUCCESS"].map((conclusion, index) => job(1, index + 1, conclusion, 1));
    expect(stateOf([passed, skipped, neutral, pending, failed])).toBe("failed");
    expect(stateOf([passed, skipped, neutral, pending])).toBe("pending");
  });

  it("reads only the run that began last of two runs of one workflow for one event, one that has not begun as the newest (acceptance row 10 of #1795)", () => {
    const same = runsOf({ 1: [7, "pull_request"], 2: [7, "pull_request"] });
    expect(stateOf([job(1, 1, "FAILURE", 1), job(2, 2, "SUCCESS", 2)], same)).toBe("passed");
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(2, 2, "FAILURE", 2)], same)).toBe("failed");
    expect(stateOf([job(2, 2, "SUCCESS", 2), job(1, 1, "FAILURE", 1)], same)).toBe("passed");
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(2, 2, null, 2)], same)).toBe("pending");
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(2, 2, null, 2, { status: "QUEUED", startedAt: "0001-01-01T00:00:00Z" })], same)).toBe("pending");
    // Neither of two that began together is the later one.
    expect(stateOf([job(1, 1, "FAILURE", 1), job(2, 2, "SUCCESS", 1)], same)).toBe("failed");
  });

  it("reads every run of the check where the workflow and the event of one of them were not read, so an earlier failure holds (acceptance row 10 of #1795)", () => {
    const two = [job(1, 1, "FAILURE", 1), job(2, 2, "SUCCESS", 2)];
    expect(stateOf(two)).toBe("failed");
    expect(stateOf(two, runsOf({ 1: [7, "pull_request"] }))).toBe("failed");
    expect(stateOf([...two, job(3, 3, "SUCCESS", 3)], runsOf({ 1: [7, "pull_request"], 2: [7, "pull_request"] }))).toBe("failed");
  });

  it("reads each entry two workflows report, two workflows of one name among them, each entry of two events, and a check run beside a commit status (acceptance row 11 of #1795)", () => {
    const two = [job(1, 1, "FAILURE", 1), job(2, 2, "SUCCESS", 2)];
    expect(stateOf(two, runsOf({ 1: [7, "pull_request"], 2: [8, "pull_request"] }))).toBe("failed");
    expect(stateOf(two, runsOf({ 1: [7, "push"], 2: [7, "pull_request"] }))).toBe("failed");
    expect(stateOf([job(1, 1, "SUCCESS", 1), status("PENDING")])).toBe("pending");
    // An entry whose address names no workflow run neither replaces one nor is replaced.
    const posted = (conclusion: string, began: number) => job(1, 1, conclusion, began, { detailsUrl: "https://github.com/owner/project/runs/9" });
    const read = runsOf({ 2: [7, "pull_request"], 9: [7, "pull_request"] });
    expect(stateOf([posted("FAILURE", 1), job(2, 2, "SUCCESS", 2)], read)).toBe("failed");
    expect(stateOf([job(2, 2, "FAILURE", 1), posted("SUCCESS", 2)], read)).toBe("failed");
  });

  it("reads both of two jobs of one workflow run, whichever began last, so one that failed fails the check (acceptance row 35 of #1795)", () => {
    const same = runsOf({ 1: [7, "pull_request"], 2: [7, "pull_request"], 3: [7, "pull_request"] });
    expect(stateOf([job(1, 1, "FAILURE", 1), job(1, 2, "SUCCESS", 2)], same)).toBe("failed");
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(1, 2, "FAILURE", 2)], same)).toBe("failed");
    // A later run replaces both jobs of the earlier one.
    expect(stateOf([job(1, 1, "FAILURE", 1), job(1, 2, "SUCCESS", 2), job(2, 3, "SUCCESS", 3)], same)).toBe("passed");
    // A job of the older run that began after the newer run did replaces nothing of the newer one.
    const overlap = runsOf({ 1: [7, "pull_request"], 2: [7, "pull_request"], 3: [7, "pull_request"], 4: [7, "pull_request"] });
    expect(stateOf([job(1, 1, "SUCCESS", 1), job(1, 2, "SUCCESS", 9), job(2, 3, "FAILURE", 3), job(2, 4, "SUCCESS", 6)], overlap)).toBe("failed");
  });

  it("reads the workflow's id and the event of each check run through one call where the check's entries name two workflow runs, makes none otherwise, and gives none where the call fails or a run gives no workflow or no event (acceptance row 10 of #1795)", async () => {
    const asked: (readonly string[])[] = [];
    const suite = (run: unknown, ...ids: number[]) => ({ workflowRun: run, checkRuns: { nodes: ids.map((databaseId) => ({ databaseId })) } });
    const answers = (...nodes: unknown[]) => (args: readonly string[]) => {
      asked.push(args);
      return Promise.resolve(JSON.stringify({ data: { repository: { object: { checkSuites: { nodes } } } } }));
    };
    const two = [job(1, 1, "FAILURE", 1), job(2, 2, "SUCCESS", 2)];
    const whole = answers(suite({ event: "pull_request", workflow: { databaseId: 7 } }, 1), suite({ event: "pull_request", workflow: { databaseId: 7 } }, 2), suite(null, 4), suite({ event: "push" }, 5), suite({ event: null, workflow: { databaseId: 7 } }, 6));
    for (const once of [[], [job(1, 1, "FAILURE", 1), job(1, 2, "SUCCESS", 2)], [job(1, 1, "SUCCESS", 1), status("SUCCESS")], [job(1, 1, "SUCCESS", 1), job(2, 2, "SUCCESS", 2, { name: "lint" })]]) expect((await readRunnerRuns(whole, URL, HEAD, once, "suite")).size).toBe(0);
    expect(asked).toEqual([]);
    const runs = await readRunnerRuns(whole, URL, HEAD, two, "suite");
    expect([...runs.keys()]).toEqual(["1", "2"]);
    expect(stateOf(two, runs)).toBe("passed");
    expect(asked).toHaveLength(1);
    expect(asked[0]).toContain(`oid=${HEAD}`);
    expect(asked[0]?.at(-1)).toContain("workflowRun{event workflow{databaseId}}");
    // Two workflow files of one name are two workflows.
    expect(stateOf(two, await readRunnerRuns(answers(suite({ event: "pull_request", workflow: { databaseId: 7 } }, 1), suite({ event: "pull_request", workflow: { databaseId: 8 } }, 2)), URL, HEAD, two, "suite"))).toBe("failed");
    expect((await readRunnerRuns(() => Promise.reject(new Error("HTTP 502")), URL, HEAD, two, "suite")).size).toBe(0);
    expect((await readRunnerRuns(() => Promise.resolve("not json"), URL, HEAD, two, "suite")).size).toBe(0);
  });

  it("is stored with the pull request and copied from its two fields alone, a pull request with none reads, and one whose state is no word of the six does not (#1795, H3)", () => {
    const stored: PullRequest = { number: 3, url: URL, state: "open", head: HEAD, pushed: HEAD, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
    expect(isPullRequest(stored)).toBe(true);
    expect(pullRequestOf(stored)).not.toHaveProperty("testRunner");
    for (const state of ["absent", "failed", "pending", "neutral", "skipped", "passed"] as const) {
      const read = { ...stored, testRunner: { name: "suite", state, more: 1 } };
      expect(isPullRequest(read), state).toBe(true);
      expect(pullRequestOf(read).testRunner).toEqual({ name: "suite", state });
    }
    for (const wrong of [null, "passed", {}, { name: "suite" }, { name: 3, state: "passed" }, { name: "suite", state: "none" }]) {
      expect(isTestRunnerCheck(wrong), JSON.stringify(wrong)).toBe(false);
      expect(isPullRequest({ ...stored, testRunner: wrong }), JSON.stringify(wrong)).toBe(false);
    }
  });

  it("is said in a held merge's sentence by the check's name and its state at the head (acceptance row 17 of #1795)", () => {
    const said = (["absent", "failed", "pending", "neutral", "skipped"] as const).map((state) => testRunnerHeldSays("suite", state));
    const opens = "The repository names the check suite as its `Test runner`, and Owlery merges only where that check passed on the pull request's head: ";
    expect(said).toEqual([`${opens}GitHub lists no check of that name there.`, `${opens}it failed there, or was cancelled or timed out.`, `${opens}it has not ended there.`, `${opens}it concluded neutral there, which is no pass.`, `${opens}it was skipped there, which is no pass.`]);
  });
});
