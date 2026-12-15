// layer: logic
// The checks of a pull request as Owlery reads them from what `gh pr view`'s
// `statusCheckRollup` gives (`src/daemon/github.ts`): each check run and
// status context, the pull request's one state, an entry it cannot read, and
// how many it keeps.
import { describe, expect, it } from "vitest";
import { failuresAfter } from "../src/daemon/check-failures";
import { CHECKS_KEPT, checksOf, inspectedIn, newestRuns } from "../src/daemon/github";

describe("the checks of a pull request, as gh pr view's statusCheckRollup gives them", () => {
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });
  const context = (name: string, state: string) => ({ __typename: "StatusContext", context: name, state, targetUrl: `https://ci.example/${name}` });

  it("reads a check run as pending until it completes, then passed for success, neutral and skipped, and failed for every other conclusion", () => {
    for (const status of ["QUEUED", "IN_PROGRESS", "WAITING", "PENDING", "REQUESTED"]) expect(checksOf([run("build", status)]).list, status).toEqual([{ name: "build", state: "pending", link: "https://github.com/owner/project/runs/build" }]);
    for (const conclusion of ["SUCCESS", "NEUTRAL", "SKIPPED"]) expect(checksOf([run("build", "COMPLETED", conclusion)]).list[0]?.state, conclusion).toBe("passed");
    for (const conclusion of ["FAILURE", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED", "STARTUP_FAILURE", "STALE", null]) expect(checksOf([run("build", "COMPLETED", conclusion)]).list[0]?.state, String(conclusion)).toBe("failed");
  });

  it("reads a status context as pending for pending and expected, passed for success, and failed for every other state, named by its context", () => {
    for (const state of ["PENDING", "EXPECTED"]) expect(checksOf([context("ci/lint", state)]).list, state).toEqual([{ name: "ci/lint", state: "pending", link: "https://ci.example/ci/lint" }]);
    expect(checksOf([context("ci/lint", "SUCCESS")]).list[0]?.state).toBe("passed");
    for (const state of ["FAILURE", "ERROR", "SOMETHING_NEW"]) expect(checksOf([context("ci/lint", state)]).list[0]?.state, state).toBe("failed");
  });

  it("gives the pull request no check for an empty list, failed where one check failed, pending where none failed and one is pending, and passed otherwise", () => {
    expect(checksOf([])).toEqual({ checks: "none", list: [], listCount: 0 });
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), context("b", "SUCCESS")]).checks).toBe("passed");
    expect(checksOf([run("a", "COMPLETED", "SUCCESS"), run("b", "IN_PROGRESS")]).checks).toBe("pending");
    expect(checksOf([run("a", "IN_PROGRESS"), context("b", "FAILURE"), run("c", "COMPLETED", "SUCCESS")]).checks).toBe("failed");
  });

  it("keeps an entry it cannot read as a failed check named by its place in the list, with no link, and reads the others", () => {
    const read = checksOf([run("build", "COMPLETED", "SUCCESS"), "a line", null, { __typename: "CheckRun", status: "COMPLETED", conclusion: "SUCCESS" }, { __typename: "StatusContext", context: "ci/x" }, { __typename: "Something", name: "x" }]);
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
    expect(checksOf([{ ...run("build", "COMPLETED", "SUCCESS"), detailsUrl: 3 }]).list).toEqual([{ name: "build", state: "passed", link: null }]);
  });

  it(`keeps ${String(CHECKS_KEPT)} checks at most and counts them all, the failed ones first and the pending ones next, each kind in the order GitHub lists them`, () => {
    expect(CHECKS_KEPT).toBe(50);
    const rollup = [...Array.from({ length: 60 }, (_, index) => run(`passed-${String(index)}`, "COMPLETED", "SUCCESS")), run("pending-1", "IN_PROGRESS"), context("failed-1", "FAILURE"), run("failed-2", "COMPLETED", "FAILURE")];
    const read = checksOf(rollup);
    expect(read.listCount).toBe(63);
    expect(read.list).toHaveLength(50);
    expect(read.list.slice(0, 4).map(({ name }) => name)).toEqual(["failed-1", "failed-2", "pending-1", "passed-0"]);
    expect(read.list.at(-1)?.name).toBe("passed-46");
  });

  // A check run as the rollup of #1326's head lists it: one `records` run of the workflow `inspection` cancelled, a later one succeeded.
  const at = (name: string, workflow: string | undefined, status: string, conclusion: string | null, startedAt: string | undefined) => ({ ...run(name, status, conclusion), workflowName: workflow, startedAt });
  const CANCELLED = at("records", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T14:16:07Z");
  const PASSED = at("records", "inspection", "COMPLETED", "SUCCESS", "2026-12-15T14:21:12Z");

  it("counts the newest run of a check a later run of its workflow replaced, whichever order GitHub lists the two in (A3)", () => {
    for (const rollup of [[CANCELLED, PASSED], [PASSED, CANCELLED]]) {
      const read = checksOf(rollup);
      expect(read.checks).toBe("passed");
      expect(read.list).toEqual([{ name: "records", state: "passed", link: "https://github.com/owner/project/runs/records" }]);
      expect(read.listCount).toBe(1);
    }
    // Where the later run is the one that failed, the check failed.
    expect(checksOf([PASSED, at("records", "inspection", "COMPLETED", "FAILURE", "2026-12-15T15:00:00Z")]).checks).toBe("failed");
    expect(checksOf([at("records", "inspection", "COMPLETED", "CANCELLED", "2026-12-15T15:00:00Z"), PASSED]).checks).toBe("failed");
  });

  it("reads a run that has not begun as newer than every run that has, and one that runs again as pending (A3)", () => {
    expect(checksOf([PASSED, at("records", "inspection", "QUEUED", null, "0001-01-01T00:00:00Z")]).checks).toBe("pending");
    expect(checksOf([PASSED, at("records", "inspection", "QUEUED", null, undefined)]).checks).toBe("pending");
    expect(checksOf([at("records", "inspection", "QUEUED", null, undefined), PASSED]).checks, "listed before the earlier run").toBe("pending");
    expect(checksOf([run("records", "COMPLETED", "CANCELLED"), run("records", "COMPLETED", "SUCCESS")]).checks, "two runs that began together, the one listed later").toBe("passed");
  });

  it("reads runs of one name by two workflows as two checks, an absent workflow name and an empty one as one value, and a status context and an entry it cannot read as they are (A3)", () => {
    expect(checksOf([at("build", "check", "COMPLETED", "FAILURE", "2026-12-15T14:00:00Z"), at("build", "package", "COMPLETED", "SUCCESS", "2026-12-15T15:00:00Z")]).checks).toBe("failed");
    expect(checksOf([at("build", undefined, "COMPLETED", "FAILURE", "2026-12-15T14:00:00Z"), at("build", "", "COMPLETED", "SUCCESS", "2026-12-15T15:00:00Z")]).checks).toBe("passed");
    expect(checksOf([context("ci/a", "FAILURE"), context("ci/a", "SUCCESS")]).list.map(({ state }) => state)).toEqual(["failed", "passed"]);
    expect(checksOf([run("a", "COMPLETED", "FAILURE"), "a line", run("a", "COMPLETED", "SUCCESS")]).list.map(({ name }) => name)).toEqual(["Check 2", "a"]);
  });

  it("keeps each entry's place in the list for the name of one it cannot read, a replaced run before it among them", () => {
    expect(newestRuns([CANCELLED, null, PASSED, 3]).map(({ place }) => place)).toEqual([2, 3, 4]);
    expect(checksOf([CANCELLED, null, PASSED]).list.map(({ name }) => name)).toEqual(["Check 2", "records"]);
  });

  it("gives no failed-check event for a run another run replaced, and one for a check whose newest run failed (A3)", () => {
    const events = (rollup: unknown[]) => failuresAfter({ head: "a".repeat(40), list: checksOf(rollup).list }, undefined, { at: 1, clock: 1, restMs: 1, tried: () => undefined }).events.map(({ name }) => name);
    expect(events([CANCELLED, PASSED])).toEqual([]);
    expect(events([PASSED, at("records", "inspection", "COMPLETED", "FAILURE", "2026-12-15T15:00:00Z")])).toEqual(["records"]);
  });

  it("reads the head as inspected only where the newest run of the check inspection concluded success, whatever an earlier run concluded (A4)", () => {
    const inspection = (conclusion: string | null, startedAt: string, status = "COMPLETED") => ({ __typename: "CheckRun", name: "inspection", workflowName: "inspection", status, conclusion, startedAt });
    const earlier = inspection("SUCCESS", "2026-12-15T14:00:00Z");
    expect(inspectedIn([earlier])).toBe(true);
    expect(inspectedIn([inspection("SUCCESS", "2026-12-15T14:00:00Z"), context("inspection", "SUCCESS")])).toBe(true);
    for (const later of [inspection("NEUTRAL", "2026-12-15T15:00:00Z"), inspection("SKIPPED", "2026-12-15T15:00:00Z"), inspection("FAILURE", "2026-12-15T15:00:00Z"), inspection(null, "2026-12-15T15:00:00Z", "IN_PROGRESS")]) {
      expect(inspectedIn([earlier, later]), String(later.conclusion)).toBe(false);
      expect(inspectedIn([later, earlier]), String(later.conclusion)).toBe(false);
    }
    expect(inspectedIn([inspection("CANCELLED", "2026-12-15T14:00:00Z"), inspection("SUCCESS", "2026-12-15T15:00:00Z")])).toBe(true);
    expect(inspectedIn([run("build", "COMPLETED", "SUCCESS")])).toBe(false);
  });
});
