// layer: logic
// The checks of a pull request as Owlery reads them from what `gh pr view`'s
// `statusCheckRollup` gives (`src/daemon/pull-request-checks.ts`): each check run and
// status context, the pull request's one state, an entry it cannot read, and
// how many it keeps; the verdict of the check `inspection`, its commit status
// before its newest run, whether the head is inspected, and how the store
// reads that verdict.
import { describe, expect, it } from "vitest";
import { failuresAfter } from "../src/daemon/check-failures";
import { isPullRequest, pullRequestOf } from "../src/daemon/github";
import { CHECKS_KEPT, checksOf, inspectedIn, inspectionCheckIn, isInspectionCheck, newestRuns } from "../src/daemon/pull-request-checks";
import type { InspectionCheck, PullRequest } from "../src/shared/protocol-github";

describe("the checks of a pull request, as gh pr view's statusCheckRollup gives them", () => {
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });
  /** A status context as `gh pr view` prints it, with no `description` (`frame/design.md` G13 of #1640). */
  const context = (name: string, state: string) => ({ __typename: "StatusContext", context: name, state, targetUrl: `https://ci.example/${name}` });
  /** The status context `name` as `github.ts#viewPullRequestUpdated` hands it on once it has read the description from the head's statuses, which it does for the status `inspection` that reads `SUCCESS` alone (cases in `pull-request.test.ts`). */
  const described = (name: string, state: string, description: string | null) => ({ ...context(name, state), description });
  /** No event of a workflow run read, as where no two check runs share a name and `viewPullRequest` reads none. */
  const NONE: ReadonlyMap<string, string> = new Map();

  it("reads a check run as pending until it completes, then passed for success, neutral for neutral (#1383, S2), skipped for skipped (#1375), and failed for every other conclusion", () => {
    for (const status of ["QUEUED", "IN_PROGRESS", "WAITING", "PENDING", "REQUESTED"]) expect(checksOf([run("build", status)], NONE).list, status).toEqual([{ name: "build", state: "pending", link: "https://github.com/owner/project/runs/build" }]);
    expect(checksOf([run("build", "COMPLETED", "SUCCESS")], NONE).list[0]?.state).toBe("passed");
    expect(checksOf([run("build", "COMPLETED", "NEUTRAL")], NONE).list).toEqual([{ name: "build", state: "neutral", link: "https://github.com/owner/project/runs/build" }]);
    expect(checksOf([run("build", "COMPLETED", "SKIPPED")], NONE).list).toEqual([{ name: "build", state: "skipped", link: "https://github.com/owner/project/runs/build" }]);
    // A run that has not completed is pending whatever its conclusion says.
    expect(checksOf([run("build", "IN_PROGRESS", "SKIPPED")], NONE).list[0]?.state).toBe("pending");
    for (const conclusion of ["FAILURE", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED", "STARTUP_FAILURE", "STALE", null]) expect(checksOf([run("build", "COMPLETED", conclusion)], NONE).list[0]?.state, String(conclusion)).toBe("failed");
  });

  it("names the workflow of a check run that ended as one that waits for an approval, or none where it is of no workflow, and marks no other (#2016, H1's check)", () => {
    const asked = (more: Record<string, unknown>) => checksOf([{ ...run("build", "COMPLETED", "ACTION_REQUIRED"), ...more }], NONE).list[0];
    expect(asked({ workflowName: "check" })).toEqual({ name: "build", state: "failed", link: "https://github.com/owner/project/runs/build", approval: "check" });
    for (const workflowName of ["", undefined]) expect(asked({ workflowName })?.approval).toBe("");
    for (const more of [{ conclusion: "FAILURE" }, { status: "IN_PROGRESS" }]) expect(asked({ workflowName: "check", ...more })).not.toHaveProperty("approval");
  });

  it("reads a status context as pending for pending and expected, passed for success, and failed for every other state, named by its context", () => {
    for (const state of ["PENDING", "EXPECTED"]) expect(checksOf([context("ci/lint", state)], NONE).list, state).toEqual([{ name: "ci/lint", state: "pending", link: "https://ci.example/ci/lint" }]);
    expect(checksOf([context("ci/lint", "SUCCESS")], NONE).list[0]?.state).toBe("passed");
    for (const state of ["FAILURE", "ERROR", "SOMETHING_NEW"]) expect(checksOf([context("ci/lint", state)], NONE).list[0]?.state, state).toBe("failed");
  });

  it("gives the pull request no check for an empty list, failed where one check failed, pending where none failed and one is pending, and passed otherwise", () => {
    expect(checksOf([], NONE)).toEqual({ checks: "none", list: [], listCount: 0 });
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), context("b", "SUCCESS")], NONE).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), run("b", "IN_PROGRESS")], NONE).checks).toBe("pending");
    expect(checksOf([run("a", "IN_PROGRESS"), context("b", "FAILURE"), run("c", "COMPLETED", "SUCCESS")], NONE).checks).toBe("failed");
  });

  it("counts a skipped check with the passed ones in the pull request's one result, and below a pending or a failed one (#1375, S3)", () => {
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), run("b", "COMPLETED", "SKIPPED")], NONE).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "SKIPPED"), run("b", "COMPLETED", "SKIPPED")], NONE).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "SKIPPED"), run("b", "IN_PROGRESS")], NONE).checks).toBe("pending");
    expect(checksOf([run("a", "COMPLETED", "SKIPPED"), run("b", "COMPLETED", "FAILURE")], NONE).checks).toBe("failed");
  });

  it("counts a neutral check with the passed ones in the pull request's one result, and below a pending or a failed one (#1383, S3)", () => {
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), run("b", "COMPLETED", "NEUTRAL")], NONE).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "NEUTRAL"), run("b", "COMPLETED", "NEUTRAL")], NONE).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "NEUTRAL"), run("b", "IN_PROGRESS")], NONE).checks).toBe("pending");
    expect(checksOf([run("a", "COMPLETED", "NEUTRAL"), run("b", "COMPLETED", "FAILURE")], NONE).checks).toBe("failed");
    // The head of a pull request whose inspection concluded NEUTRAL is not inspected, whatever the result reads.
    expect(inspectedIn([run("inspection", "COMPLETED", "NEUTRAL")])).toBe(false);
  });

  it("keeps an entry it cannot read as a failed check named by its place in the list, with no link, and reads the others", () => {
    const read = checksOf([run("build", "COMPLETED", "SUCCESS"), "a line", null, { __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" }, { __typename: "StatusContext", context: "ci/x" }, { __typename: "Something", name: "x" }], NONE);
    expect(read.list).toEqual([
      { name: "Check 2", state: "failed", link: null },
      { name: "Check 3", state: "failed", link: null },
      { name: "Check 4", state: "failed", link: null },
      { name: "Check 5", state: "failed", link: null },
      { name: "Check 6", state: "failed", link: null },
      { name: "build", state: "passed", link: "https://github.com/owner/project/runs/build" },
    ]);
    expect(read.checks).toBe("failed");
    // A link that is not text is none.
    expect(checksOf([{ ...run("build", "COMPLETED", "SUCCESS"), detailsUrl: 3 }], NONE).list).toEqual([{ name: "build", state: "passed", link: null }]);
  });

  it("gives a check run and a status context the start gh prints as its startedAt, as printed, the zero date of a run that has not begun among them, and none to an entry that gives none as text or that it cannot read (#1475 S2)", () => {
    const start = "2026-12-18T03:00:46Z";
    expect(checksOf([{ ...run("build", "COMPLETED", "FAILURE"), startedAt: start }, { ...context("ci/lint", "FAILURE"), startedAt: start }, { ...run("queued", "QUEUED"), startedAt: "0001-01-01T00:00:00Z" }], NONE).list).toEqual([
      { name: "build", state: "failed", link: "https://github.com/owner/project/runs/build", startedAt: start },
      { name: "ci/lint", state: "failed", link: "https://ci.example/ci/lint", startedAt: start },
      { name: "queued", state: "pending", link: "https://github.com/owner/project/runs/queued", startedAt: "0001-01-01T00:00:00Z" },
    ]);
    for (const entry of [run("build", "COMPLETED", "FAILURE"), { ...run("build", "COMPLETED", "FAILURE"), startedAt: 5 }, { ...context("ci/lint", "FAILURE"), startedAt: null }, { __typename: "StatusContext", startedAt: start }]) expect(checksOf([entry], NONE).list[0], JSON.stringify(entry)).not.toHaveProperty("startedAt");
  });

  it(`keeps ${String(CHECKS_KEPT)} checks at most and counts them all, the failed ones first and the pending ones next, each kind in the order GitHub lists them`, () => {
    expect(CHECKS_KEPT).toBe(50);
    const rollup = [...Array.from({ length: 60 }, (_, index) => run(`passed-${String(index)}`, "COMPLETED", "SUCCESS")), run("pending-1", "IN_PROGRESS"), context("failed-1", "FAILURE"), run("failed-2", "COMPLETED", "FAILURE")];
    const read = checksOf(rollup, NONE);
    expect(read.listCount).toBe(63);
    expect(read.list).toHaveLength(50);
    expect(read.list.slice(0, 4).map(({ name }) => name)).toEqual(["failed-1", "failed-2", "pending-1", "passed-0"]);
    expect(read.list.at(-1)?.name).toBe("passed-46");
  });

  it("keeps the failed checks first, then the pending, the skipped and the passed ones past the limit, and counts all of them (#1375, S4)", () => {
    const rollup = [...Array.from({ length: 30 }, (_, index) => run(`passed-${String(index)}`, "COMPLETED", "SUCCESS")), ...Array.from({ length: 30 }, (_, index) => run(`skipped-${String(index)}`, "COMPLETED", "SKIPPED")), run("pending-1", "QUEUED"), run("failed-1", "COMPLETED", "FAILURE")];
    const read = checksOf(rollup, NONE);
    expect(read.listCount).toBe(62);
    expect(read.list.slice(0, 3).map(({ name }) => name)).toEqual(["failed-1", "pending-1", "skipped-0"]);
    expect(read.list.filter(({ state }) => state === "skipped")).toHaveLength(30);
    expect(read.list.filter(({ state }) => state === "passed")).toHaveLength(18);
    expect(read.list[32]?.name).toBe("passed-0");
  });

  it("keeps the failed checks first, then the pending, the neutral, the skipped and the passed ones past the limit, and counts all of them (#1383, S4)", () => {
    const rollup = [...Array.from({ length: 30 }, (_, index) => run(`passed-${String(index)}`, "COMPLETED", "SUCCESS")), ...Array.from({ length: 30 }, (_, index) => run(`skipped-${String(index)}`, "COMPLETED", "SKIPPED")), run("neutral-1", "COMPLETED", "NEUTRAL"), run("pending-1", "QUEUED"), run("failed-1", "COMPLETED", "FAILURE")];
    const read = checksOf(rollup, NONE);
    expect(read.listCount).toBe(63);
    expect(read.list.slice(0, 4).map(({ name }) => name)).toEqual(["failed-1", "pending-1", "neutral-1", "skipped-0"]);
    expect(read.list.filter(({ state }) => state === "skipped")).toHaveLength(30);
    expect(read.list.filter(({ state }) => state === "passed")).toHaveLength(17);
  });

  // A check run as the rollup of #1326's head lists it, an Actions job whose address ends in the id of its check run, `job`: one `records` run of the workflow `inspection` cancelled, a later one succeeded.
  const at = (name: string, workflow: string | undefined, status: string, conclusion: string | null, startedAt: string | undefined, job: number) => ({ ...run(name, status, conclusion), workflowName: workflow, startedAt, detailsUrl: `https://github.com/owner/project/actions/runs/7${String(job)}/job/${String(job)}` });
  const CANCELLED = at("records", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T14:16:07Z", 1);
  const PASSED = at("records", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:21:12Z", 2);
  /** The event of the workflow run of each check run the cases list, by the check run's id, as `viewPullRequest` reads them: every run is of a `pull_request` but the one of id 20, of a `push`. */
  const EVENTS: ReadonlyMap<string, string> = new Map([...Array.from({ length: 19 }, (_, index): [string, string] => [String(index + 1), "pull_request"]), ["20", "push"]]);

  it("counts the newest run of a check a later run of its workflow replaced, whichever order GitHub lists the two in (A3)", () => {
    for (const rollup of [[CANCELLED, PASSED], [PASSED, CANCELLED]]) {
      const read = checksOf(rollup, EVENTS);
      expect(read.checks).toBe("passed");
      expect(read.list).toEqual([{ name: "records", state: "passed", link: PASSED.detailsUrl, startedAt: PASSED.startedAt }]);
      expect(read.listCount).toBe(1);
    }
    // Where the later run is the one that failed, the check failed.
    expect(checksOf([PASSED, at("records", "inspection", "COMPLETED", "FAILURE", "2026-12-15T15:00:00Z", 3)], EVENTS).checks).toBe("failed");
    expect(checksOf([at("records", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T15:00:00Z", 3), PASSED], EVENTS).checks).toBe("failed");
  });

  it("reads a run that has not begun as newer than every run that has, and one that runs again as pending (A3)", () => {
    expect(checksOf([PASSED, at("records", "inspection", "QUEUED", null, "0001-01-01T00:00:00Z", 3)], EVENTS).checks).toBe("pending");
    expect(checksOf([PASSED, at("records", "inspection", "QUEUED", null, undefined, 3)], EVENTS).checks).toBe("pending");
    expect(checksOf([at("records", "inspection", "QUEUED", null, undefined, 3), PASSED], EVENTS).checks, "listed before the earlier run").toBe("pending");
    expect(checksOf([at("records", "inspection", "COMPLETED", "CANCELLED", undefined, 3), at("records", "inspection", "COMPLETED", "SUCCESS", undefined, 4)], EVENTS).checks, "two runs that began together, the one listed later").toBe("passed");
  });

  it("reads runs of one name by two workflows as two checks, an absent workflow name and an empty one as one value, and a status context and an entry it cannot read as they are (A3)", () => {
    expect(checksOf([at("build", "check", "COMPLETED", "FAILURE", "2026-12-15T14:00:00Z", 1), at("build", "package", "COMPLETED", "SUCCESS", "2026-12-15T15:00:00Z", 2)], EVENTS).checks).toBe("failed");
    expect(checksOf([at("build", undefined, "COMPLETED", "FAILURE", "2026-12-15T14:00:00Z", 1), at("build", "", "COMPLETED", "SUCCESS", "2026-12-15T15:00:00Z", 2)], EVENTS).checks).toBe("passed");
    expect(checksOf([context("ci/a", "FAILURE"), context("ci/a", "SUCCESS")], EVENTS).list.map(({ state }) => state)).toEqual(["failed", "passed"]);
    expect(checksOf([at("a", "inspection", "COMPLETED", "FAILURE", undefined, 1), "a line", at("a", "inspection", "COMPLETED", "SUCCESS", undefined, 2)], EVENTS).list.map(({ name }) => name)).toEqual(["Check 2", "a"]);
  });

  it("reads a failed run and a later passing run of one check whose workflow runs differ in event as two checks, so the checks read failed and the failed run is one event (A3)", () => {
    // A workflow that runs for `push` and for `pull_request` puts both runs on the head: the `push` run failed, the `pull_request` run passed three seconds later.
    const rollup = [at("test", "CI", "COMPLETED", "FAILURE", "2026-12-16T10:00:00Z", 20), at("test", "CI", "COMPLETED", "SUCCESS", "2026-12-16T10:00:03Z", 1)];
    const read = checksOf(rollup, EVENTS);
    expect([read.checks, read.listCount]).toEqual(["failed", 2]);
    expect(failuresAfter({ head: "a".repeat(40), list: read.list }, undefined, { at: 1, clock: 1, restMs: 1, tried: () => undefined }).events.map(({ name, link }) => [name, link])).toEqual([["test", rollup[0]?.detailsUrl]]);
  });

  it("drops no run of a check where the event of one of its runs is not read, a run whose address names no check run among them", () => {
    const unread = new Map([...EVENTS].filter(([id]) => id !== "1"));
    expect([checksOf([CANCELLED, PASSED], unread).checks, checksOf([CANCELLED, PASSED], unread).listCount]).toEqual(["failed", 2]);
    expect(checksOf([CANCELLED, PASSED], NONE).listCount).toBe(2);
    expect(checksOf([{ ...CANCELLED, detailsUrl: "https://ci.example/records" }, PASSED], EVENTS).listCount).toBe(2);
    // A check whose runs are all read is still read by its newest run beside it.
    expect(checksOf([CANCELLED, PASSED, at("build", "check", "COMPLETED", "FAILURE", "2026-12-15T14:00:00Z", 3), at("build", "check", "COMPLETED", "SUCCESS", "2026-12-15T15:00:00Z", 4)], unread).list.map(({ name, state }) => `${name} ${state}`)).toEqual(["records failed", "records passed", "build passed"]);
  });

  it("keeps each entry's place in the list for the name of one it cannot read, a replaced run before it among them", () => {
    expect(newestRuns([CANCELLED, null, PASSED, 3], EVENTS).map(({ place }) => place)).toEqual([2, 3, 4]);
    expect(checksOf([CANCELLED, null, PASSED], EVENTS).list.map(({ name }) => name)).toEqual(["Check 2", "records"]);
  });

  it("gives no failed-check event for a run another run replaced, and one for a check whose newest run failed (A3)", () => {
    const events = (rollup: unknown[]) => failuresAfter({ head: "a".repeat(40), list: checksOf(rollup, EVENTS).list }, undefined, { at: 1, clock: 1, restMs: 1, tried: () => undefined }).events.map(({ name }) => name);
    expect(events([CANCELLED, PASSED])).toEqual([]);
    expect(events([PASSED, at("records", "inspection", "COMPLETED", "FAILURE", "2026-12-15T15:00:00Z", 3)])).toEqual(["records"]);
  });

  // The check `inspection` as its workflow posts it, whose address is the check run's own, ending in its id, filed under the suite of the workflow `workflowName`.
  const inspection = (conclusion: string | null, startedAt: string | undefined, job: number, status = "COMPLETED", workflowName = "inspection") => ({ __typename: "CheckRun", name: "inspection", workflowName, status, conclusion, startedAt, detailsUrl: `https://github.com/owner/project/runs/${String(job)}` });
  const earlier = inspection("SUCCESS", "2026-12-15T14:00:00Z", 1);

  it("reads the head as inspected only where the newest run of the check inspection concluded success, whatever an earlier run concluded (A4)", () => {
    expect(inspectedIn([earlier])).toBe(true);
    expect(inspectedIn([inspection("SUCCESS", "2026-12-15T14:00:00Z", 1), context("inspection", "SUCCESS")])).toBe(true);
    for (const later of [inspection("NEUTRAL", "2026-12-15T15:00:00Z", 2), inspection("SKIPPED", "2026-12-15T15:00:00Z", 2), inspection("FAILURE", "2026-12-15T15:00:00Z", 2), inspection(null, "2026-12-15T15:00:00Z", 2, "IN_PROGRESS"), inspection("SUCCESS", "2026-12-15T15:00:00Z", 2, "IN_PROGRESS")]) {
      expect(inspectedIn([earlier, later]), `${later.status} ${String(later.conclusion)}`).toBe(false);
      expect(inspectedIn([later, earlier]), `${later.status} ${String(later.conclusion)}`).toBe(false);
    }
    expect(inspectedIn([inspection("CANCELLED", "2026-12-15T14:00:00Z", 1), inspection("SUCCESS", "2026-12-15T15:00:00Z", 2)])).toBe(true);
    expect(inspectedIn([run("build", "COMPLETED", "SUCCESS")])).toBe(false);
  });

  it("reads the newest post of inspection by its name alone, whichever workflow's suite GitHub filed each post under (A4)", () => {
    for (const later of ["NEUTRAL", "SKIPPED"]) expect(inspectedIn([inspection("SUCCESS", "2026-12-15T14:00:00Z", 1, "COMPLETED", "check"), inspection(later, "2026-12-15T15:00:00Z", 2)]), `${later}, two workflows`).toBe(false);
    expect(inspectedIn([inspection("NEUTRAL", "2026-12-15T14:00:00Z", 2, "COMPLETED", "check"), inspection("SUCCESS", "2026-12-15T15:00:00Z", 1)]), "a later SUCCESS").toBe(true);
  });

  it("reads a run of inspection that has not begun as newer than every run that has, and of two that began together the one listed later (A4)", () => {
    expect(inspectedIn([earlier, inspection(null, undefined, 2, "QUEUED")]), "no start").toBe(false);
    expect(inspectedIn([inspection(null, "0001-01-01T00:00:00Z", 2, "QUEUED"), earlier]), "the zero date").toBe(false);
    expect(inspectedIn([inspection("NEUTRAL", "2026-12-15T14:00:00Z", 2), earlier]), "SUCCESS listed later").toBe(true);
    expect(inspectedIn([earlier, inspection("NEUTRAL", "2026-12-15T14:00:00Z", 2)]), "NEUTRAL listed later").toBe(false);
  });

  it("reads a status context inspection as inspected at success alone, beside any run of the check, and passes over an entry it cannot read (A4)", () => {
    expect(inspectedIn([context("inspection", "SUCCESS")])).toBe(true);
    for (const state of ["PENDING", "FAILURE"]) expect(inspectedIn([context("inspection", state)]), state).toBe(false);
    expect(inspectedIn([context("ci/inspection", "SUCCESS")])).toBe(false);
    expect(inspectedIn([earlier, inspection("NEUTRAL", "2026-12-15T15:00:00Z", 2), context("inspection", "SUCCESS")])).toBe(true);
    expect(inspectedIn(["a line", null, 3, earlier])).toBe(true);
  });

  it("gives the newest run of inspection by its name alone with its state and its address, the one the delegated merge reads, so it reads passed exactly where the head reads inspected (#1387 S5, H1)", () => {
    const failedLater = inspection("FAILURE", "2026-12-15T15:00:00Z", 2);
    // Two posts filed under two workflow names: the later one decides, whichever GitHub lists first.
    expect(inspectionCheckIn([inspection("FAILURE", "2026-12-15T14:00:00Z", 1, "COMPLETED", "check"), inspection("SUCCESS", "2026-12-15T15:00:00Z", 2)])).toEqual({ state: "passed", link: "https://github.com/owner/project/runs/2" });
    expect(inspectionCheckIn([failedLater, inspection("SUCCESS", "2026-12-15T14:00:00Z", 1, "COMPLETED", "check")])).toEqual({ state: "failed", link: "https://github.com/owner/project/runs/2" });
    for (const [later, state] of [[inspection(null, "2026-12-15T15:00:00Z", 2, "IN_PROGRESS"), "pending"], [inspection("NEUTRAL", "2026-12-15T15:00:00Z", 2), "neutral"], [inspection("SKIPPED", "2026-12-15T15:00:00Z", 2), "skipped"], [inspection("CANCELLED", "2026-12-15T15:00:00Z", 2), "failed"]] as const) expect(inspectionCheckIn([earlier, later]), state).toEqual({ state, link: "https://github.com/owner/project/runs/2" });
    // A status context of the name is read at its own address, as a check's row reads it, beside any run of the name (H3 of #1640).
    expect(inspectionCheckIn([failedLater, context("inspection", "SUCCESS")])).toEqual({ state: "passed", link: "https://ci.example/inspection" });
    expect(inspectionCheckIn([context("inspection", "FAILURE"), run("build", "COMPLETED", "SUCCESS")])).toEqual({ state: "failed", link: "https://ci.example/inspection" });
    expect(inspectionCheckIn([context("inspection", "PENDING"), failedLater])).toEqual({ state: "pending", link: "https://ci.example/inspection" });
    // A run with no address has none, and a rollup with no run or context of the name gives nothing.
    expect(inspectionCheckIn([{ ...failedLater, detailsUrl: null }])).toEqual({ state: "failed", link: null });
    expect(inspectionCheckIn([run("build", "COMPLETED", "FAILURE"), context("ci/inspection", "FAILURE"), "a line"])).toBeUndefined();
    // Whatever the rollup, the newest run reads passed exactly where the head reads inspected.
    const rollups = [[earlier], [earlier, failedLater], [failedLater, earlier], [context("inspection", "SUCCESS")], [context("inspection", "FAILURE")], [failedLater, context("inspection", "SUCCESS")], [earlier, context("inspection", "FAILURE")], [earlier, described("inspection", "SUCCESS", "Draft: judged when it is ready")], [run("build", "COMPLETED", "SUCCESS")], [inspection(null, undefined, 2, "QUEUED"), earlier]];
    for (const rollup of rollups) expect(inspectionCheckIn(rollup)?.state === "passed", JSON.stringify(rollup)).toBe(inspectedIn(rollup));
  });

  it("reads the status inspection that reads success with the title of a result that judged nothing as neutral: its row says so, the line counts it with the neutral checks, and the head is not inspected (A4 of #1640)", () => {
    // Each title the check posts a result that judged nothing under is read so through `viewPullRequest` by `pull-request-checks-titles.test.ts`; a draft's stands for them here, on the entry as the view completes it.
    const draft = "Draft: judged when it is ready";
    const read = checksOf([described("inspection", "SUCCESS", draft), run("build", "COMPLETED", "SUCCESS")], NONE);
    expect(read.list.map(({ name, state }) => `${name} ${state}`)).toEqual(["inspection neutral", "build passed"]);
    expect(read.checks).toBe("passed");
    expect(inspectionCheckIn([described("inspection", "SUCCESS", draft)])).toEqual({ state: "neutral", link: "https://ci.example/inspection" });
    expect(inspectedIn([described("inspection", "SUCCESS", draft)])).toBe(false);
    // Another context's status keeps the state it reads, whatever its description says, and so does a status of the name that failed.
    expect(checksOf([described("ci/lint", "SUCCESS", draft)], NONE).list[0]?.state).toBe("passed");
    expect(checksOf([described("inspection", "FAILURE", draft)], NONE).list[0]?.state).toBe("failed");
    // A title that judged something, a result that declares no work item among them, passes.
    for (const title of ["Cleared at 4293fbd", "Not judged: no work item is declared", "Draft", null]) {
      expect(inspectionCheckIn([described("inspection", "SUCCESS", title)])?.state, String(title)).toBe("passed");
      expect(inspectedIn([described("inspection", "SUCCESS", title)]), String(title)).toBe(true);
    }
  });

  it("reads the status inspection as the verdict where a check run of that name stands at the same head too, whatever the run reads, and drops that run from the checks (A7 of #1640)", () => {
    const status = (state: string) => (state === "SUCCESS" ? described("inspection", state, "Cleared at 4293fbd") : context("inspection", state));
    for (const rollup of [[earlier, status("FAILURE")], [status("FAILURE"), earlier]]) {
      expect(inspectionCheckIn(rollup)).toEqual({ state: "failed", link: "https://ci.example/inspection" });
      expect(inspectedIn(rollup)).toBe(false);
    }
    const failedRun = inspection("FAILURE", "2026-12-15T15:00:00Z", 2);
    for (const rollup of [[failedRun, status("SUCCESS")], [status("SUCCESS"), failedRun]]) {
      expect(inspectedIn(rollup)).toBe(true);
      const read = checksOf([...rollup, run("build", "COMPLETED", "SUCCESS")], NONE);
      expect([read.checks, read.listCount, read.list.map(({ name, link }) => `${name} ${String(link)}`)]).toEqual(["passed", 2, ["inspection https://ci.example/inspection", "build https://github.com/owner/project/runs/build"]]);
      expect(failuresAfter({ head: "a".repeat(40), list: read.list }, undefined, { at: 1, clock: 1, restMs: 1, tried: () => undefined }).events).toEqual([]);
    }
    expect(inspectedIn([earlier, status("SUCCESS"), inspection("FAILURE", "2026-12-15T15:00:00Z", 2)])).toBe(true);
    // Where no status of the name stands, the runs of the check are kept as before.
    expect(checksOf([failedRun, context("ci/inspection", "SUCCESS")], NONE).list.map(({ name }) => name)).toEqual(["inspection", "ci/inspection"]);
  });

  it("reads and copies the newest run of inspection a store holds, and refuses one whose state or address is of another kind (#1387 H1, S8)", () => {
    const pullRequest: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: "a".repeat(40), pushed: "a".repeat(40), checks: "failed", list: [], listCount: 0, readAt: 9, failure: null, inspectionCheck: { state: "failed", link: "https://github.com/owner/project/runs/2" } };
    expect(isPullRequest(pullRequest)).toBe(true);
    expect(pullRequestOf({ ...pullRequest, inspectionCheck: { state: "failed", link: "https://github.com/owner/project/runs/2", extra: 1 } as InspectionCheck })).toEqual(pullRequest);
    const { inspectionCheck: _, ...earlier } = pullRequest;
    expect(isPullRequest(earlier)).toBe(true);
    expect(pullRequestOf(earlier)).not.toHaveProperty("inspectionCheck");
    expect(isInspectionCheck({ state: "passed", link: null })).toBe(true);
    for (const wrong of [null, "failed", { state: "lapsed", link: null }, { state: "failed" }, { state: "failed", link: 2 }]) {
      expect(isInspectionCheck(wrong), JSON.stringify(wrong)).toBe(false);
      expect(isPullRequest({ ...pullRequest, inspectionCheck: wrong }), JSON.stringify(wrong)).toBe(false);
    }
  });
});
