// layer: logic
// The checks of a pull request's head that read as running because GitHub
// cancelled a job for want of a runner (`src/daemon/unplaced-checks.ts`,
// `frame/design.md` H1 of #1079): which jobs owe a read of their annotations,
// what the read of them makes of each answer, and the states `checksOf` gives
// within the ten minutes and past them. The rollup is cut from the one of
// #1328's head on 2026-12-15, whose jobs unit (1), unit (3) and app of the
// workflow `check` waited from 15:38:14 and were cancelled at 15:53:16.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checksOf } from "../src/daemon/pull-request-checks";
import { NOT_ACQUIRED, RERUN_WAIT_MS, annotationsOwed, readUnplaced } from "../src/daemon/unplaced-checks";
import { ownPath } from "./own-repository";

/** A check run of the rollup, a job of the workflow run `run` whose check run's id is `job`, completed at `completedAt` where one is given. */
const job = (name: string, status: string, conclusion: string | null, run: number, id: number, completedAt?: string) => ({ __typename: "CheckRun", name, status, conclusion, workflowName: run === 2 ? "inspection" : "check", startedAt: "2026-12-15T15:38:14Z", ...(completedAt === undefined ? {} : { completedAt }), detailsUrl: `https://github.com/owner/project/actions/runs/${String(run)}/job/${String(id)}` });

/** When the last check of the workflow run 1 ended, the cancellation of its jobs no runner took. */
const ENDED = "2026-12-15T15:53:16Z";
const END = Date.parse(ENDED);

/** The head's checks: in run 1 of `check`, a job that passed, two jobs no runner took and one cancelled without the annotation, and `check`, which needs them and failed; in run 2 of `inspection`, `records`, which failed. */
const ROLLUP = [
  job("typecheck", "COMPLETED", "SUCCESS", 1, 11, "2026-12-15T15:41:00Z"),
  job("unit (1)", "COMPLETED", "CANCELLED", 1, 12, ENDED),
  job("unit (3)", "COMPLETED", "CANCELLED", 1, 13, ENDED),
  job("app", "COMPLETED", "CANCELLED", 1, 14, ENDED),
  job("check", "COMPLETED", "FAILURE", 1, 15, "2026-12-15T15:53:10Z"),
  job("records", "COMPLETED", "FAILURE", 2, 21, "2026-12-15T15:40:00Z"),
];

/** No event of a workflow run read, as where no two check runs share a name. */
const NONE: ReadonlyMap<string, string> = new Map();

/** The event of the workflow run of each check run the cases list, by its id, every one a `pull_request`, as `readCheckEvents` reads them where two check runs share a name. */
const EVENTS: ReadonlyMap<string, string> = new Map([11, 12, 13, 14, 15, 16, 21, 32, 33, 35].map((id): [string, string] => [String(id), "pull_request"]));

/** The state of each check `checksOf` gives, by name, with the jobs `jobs` named as ones no runner took, read at `at`. */
const states = (rollup: readonly unknown[], jobs: readonly string[], at: number): Record<string, string> => Object.fromEntries(checksOf(rollup, EVENTS, { jobs: new Set(jobs), at }).list.map(({ name, state }) => [name, state]));

describe("the checks that read as running for want of a runner", () => {
  it("holds GitHub's message equal to the one the command that reruns such a job matches", () => {
    const command = readFileSync(ownPath(".github/scripts/rerun-unstarted.mjs", __filename), "utf8");
    expect(command).toContain(`const NOT_ACQUIRED = ${JSON.stringify(NOT_ACQUIRED)};`);
    expect(RERUN_WAIT_MS).toBe(600_000);
  });

  it("reads a job no runner took, and each check of its workflow run that failed, as running within ten minutes of the run's last end, and the pull request's checks as pending (S1, S3)", () => {
    const read = checksOf(ROLLUP, NONE, { jobs: new Set(["12", "13"]), at: END + RERUN_WAIT_MS - 1 });
    expect(Object.fromEntries(read.list.map(({ name, state }) => [name, state]))).toEqual({ typecheck: "passed", "unit (1)": "pending", "unit (3)": "pending", app: "pending", check: "pending", records: "failed" });
    // Without `records`, the run of another workflow, nothing fails.
    expect(checksOf(ROLLUP.slice(0, 5), NONE, { jobs: new Set(["12"]), at: END }).checks).toBe("pending");
  });

  it("reads them failed, as GitHub concluded them, once ten minutes have passed since the run's last end and no rerun began (S2)", () => {
    expect(states(ROLLUP, ["12", "13"], END + RERUN_WAIT_MS)).toEqual({ typecheck: "passed", "unit (1)": "failed", "unit (3)": "failed", app: "failed", check: "failed", records: "failed" });
    expect(checksOf(ROLLUP.slice(0, 5), NONE, { jobs: new Set(["12"]), at: END + RERUN_WAIT_MS }).checks).toBe("failed");
  });

  it("reads them as running while a check of their run has not completed, however long ago another ended", () => {
    const running = [...ROLLUP.slice(1, 5), job("lint", "IN_PROGRESS", null, 1, 16)];
    expect(states(running, ["12"], END + 3 * RERUN_WAIT_MS)).toEqual({ "unit (1)": "pending", "unit (3)": "pending", app: "pending", check: "pending", lint: "pending" });
  });

  it("reads each check as GitHub lists it once a rerun of the run began, the job a rerun left carried failed (S2)", () => {
    // The rerun's jobs are newer runs of the same checks, so the ones no runner took are no longer kept.
    const rerun = [...ROLLUP.slice(0, 5), { ...job("unit (1)", "QUEUED", null, 1, 32), startedAt: undefined }, { ...job("check", "QUEUED", null, 1, 35), startedAt: undefined }, { ...job("unit (3)", "COMPLETED", "CANCELLED", 1, 33, "2026-12-15T15:53:40Z"), startedAt: "2026-12-15T15:53:40Z" }];
    expect(states(rerun, ["12", "13"], END + 60_000)).toEqual({ typecheck: "passed", "unit (1)": "pending", "unit (3)": "failed", app: "failed", check: "pending" });
  });

  it("reads a cancelled job without the annotation failed, and a check of another workflow run or with no job's address as GitHub concluded it (S4)", () => {
    expect(states(ROLLUP, [], END)).toEqual({ typecheck: "passed", "unit (1)": "failed", "unit (3)": "failed", app: "failed", check: "failed", records: "failed" });
    // A job a rerun ran, named among the jobs no runner took, holds nothing as running.
    expect(states(ROLLUP, ["15"], END)).toMatchObject({ check: "failed", "unit (1)": "failed" });
    const elsewhere = [ROLLUP[1], { ...ROLLUP[4], detailsUrl: "https://ci.example/check" }, { __typename: "StatusContext", context: "ci/lint", state: "FAILURE", targetUrl: null }];
    expect(states(elsewhere, ["12"], END)).toEqual({ "unit (1)": "pending", check: "failed", "ci/lint": "failed" });
  });

  it("owes a read of the annotations of each cancelled job whose run may still wait for a rerun, and of none past that time or of a run that gives no end", () => {
    expect(annotationsOwed(ROLLUP, END + RERUN_WAIT_MS - 1)).toEqual(["12", "13", "14"]);
    expect(annotationsOwed(ROLLUP, END + RERUN_WAIT_MS)).toEqual([]);
    expect(annotationsOwed(ROLLUP.map((entry) => ({ ...entry, completedAt: undefined })), END)).toEqual([]);
    // A check of the run that gives no end leaves the others' ends to bound it.
    expect(annotationsOwed([{ ...ROLLUP[0], completedAt: undefined }, ...ROLLUP.slice(1)], END)).toEqual(["12", "13", "14"]);
    expect(annotationsOwed([ROLLUP[0], ROLLUP[4], ROLLUP[5]], END)).toEqual([]);
    // A job with no Actions job's address is owed none.
    expect(annotationsOwed([{ ...ROLLUP[1], detailsUrl: "https://ci.example/unit" }], END)).toEqual([]);
  });

  it("reads the annotations of each job owed through one gh api of its check run in the pull request's repository, and names the jobs that hold GitHub's message (S5)", async () => {
    const calls: string[][] = [];
    const answers: Record<string, string> = {
      "12": JSON.stringify([null, { message: NOT_ACQUIRED }, { message:"Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times." }]),
      "13": JSON.stringify([{ message: "The operation was canceled." }]),
      "14": "not json",
    };
    const api = (path: string, args: readonly string[]): Promise<string> => {
      calls.push([path, ...args]);
      const answer = answers[/check-runs\/(\d+)\/annotations$/u.exec(path)?.[1] ?? ""];
      return answer === undefined ? Promise.reject(new Error("gh api exited with code 1")) : Promise.resolve(answer);
    };
    const read = await readUnplaced(api, "https://github.example/owner/project/pull/3", ROLLUP, END);
    expect([...read.jobs]).toEqual(["12"]);
    expect(read.at).toBe(END);
    expect(calls).toEqual([12, 13, 14].map((id) => [`repos/owner/project/check-runs/${String(id)}/annotations`, "--hostname", "github.example"]));
    // A call that fails names no job, and the jobs after it are still read.
    delete answers["12"];
    answers["14"] = JSON.stringify([{ message: NOT_ACQUIRED }]);
    expect([...(await readUnplaced(api, "https://github.example/owner/project/pull/3", ROLLUP, END)).jobs]).toEqual(["14"]);
    expect([...(await readUnplaced(() => Promise.resolve(JSON.stringify({ message: NOT_ACQUIRED })), "https://github.com/owner/project/pull/3", ROLLUP, END)).jobs], "no list").toEqual([]);
  });

  it("makes no call where no job is owed a read, or where the address names no repository's pull request", async () => {
    let called = 0;
    const api = (): Promise<string> => {
      called += 1;
      return Promise.resolve(JSON.stringify([{ message: NOT_ACQUIRED }]));
    };
    expect((await readUnplaced(api, "https://github.com/owner/project/pull/3", ROLLUP, END + RERUN_WAIT_MS)).jobs.size).toBe(0);
    expect((await readUnplaced(api, "https://github.com/owner/project/pull/3", [ROLLUP[0], ROLLUP[4]], END)).jobs.size).toBe(0);
    expect((await readUnplaced(api, "not an address", ROLLUP, END)).jobs.size).toBe(0);
    expect(called).toBe(0);
  });
});
