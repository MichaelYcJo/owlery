// layer: logic
// What a work item's chain does with a failed check, from values alone
// (#147): the step the order owes on a branch that holds failure records
// (`src/daemon/chain/step.ts#stepOwed`), and what the daemon's chain does at
// the gate's step and after a check failed alone
// (`src/daemon/chain/failed-gate.ts`). Each case calls the functions with the
// values it is given and starts no process. The record's text stands in
// `gate-failure-record.test.ts`, and the standing's read of the records in a
// repository in `chain-standing.test.ts`.
import { describe, expect, it } from "vitest";
import { type FailureStanding, type Standing, ROUNDS_CEILING, stepOwed } from "../src/daemon/chain/step";
import { afterFailure, failedAlone, gateAt, handsOver, heldCases, newestFailureOf, nextFailure, rejectedAt } from "../src/daemon/chain/failed-gate";
import type { FailureClose } from "../src/daemon/gate-failure-record";
import { gateFailedSays } from "../src/daemon/gate-stage";
import { closedRecord, round } from "./chain-roles";
import { A, B, DIRECTORY } from "./chain-work-item";

const HEAD = "c".repeat(40);
const RAN = "e".repeat(40);

const NOTHING: Standing = { rounds: [], openQuestion: false, unruledQuestions: [], reversals: [], head: HEAD, base: "main", baseHead: null, partHead: null, changed: [], resolved: [], recordsOnly: [], count: null, directory: DIRECTORY, checks: [{ name: "broad gate", command: { config: "Broad gate" } }], beyond: [], gateCommit: null, sinceGate: [], droppedSinceGate: [], testRunner: null, testRunnerUnread: null, inspected: null, gateInputUnread: null, verdicts: [], clearedCommit: null, verdictCommit: null, sinceCleared: null, review: "through the review chain", inspection: "the inspector", left: null, planning: null, implementation: null, phases: null, framed: false, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [], unruled: false, carried: [], built: false, comments: null, batchesAfter: [], failures: [], failuresAfter: [] };

/** Failure record `number` of the check `check` at `RAN`, open, holding at the head, with no passed run newer, as the standing reads one; `over` replaces any of it. */
function failure(number: number, over: Partial<FailureStanding> = {}, check = "broad gate"): FailureStanding {
  return { number, check, head: RAN, exit: 1, path: `${DIRECTORY}/trail/gate-failures/failure-${String(number)}.md`, close: null, holds: true, passedSince: false, ...over };
}
const FIXED: FailureClose = { verdict: "fixed", commit: B, cases: ["greets with a full stop", "test/b.test.ts"], answer: null };
const REJECTED: FailureClose = { verdict: "rejected", answer: "It fails on the base too." };

/** The daemon's chain under the Owl Chain's skeleton, and the end of a command that exited by itself with code 1. */
const DAEMON = { settles: true, skeleton: "rounds-then-inspection" } as const;
const EXITED = { exitCode: 1, signal: null, error: null };
/** The run of the broad gate that failed alone, printing `printed`, and the daemon's chain after round `round` of the ceiling. */
const ran = (printed: string, notes = ""): Parameters<typeof afterFailure>[0] => ({ check: "broad gate", end: EXITED, stop: null, texts: [printed, notes] });
const at = (round: number) => ({ ...DAEMON, round, ceiling: ROUNDS_CEILING });

describe("the order on a branch that holds failure records", () => {
  /** The gate passed at `A`, round 1 closed with nothing open, and a commit after its target changed `src/a.ts` in a small count. */
  const settled = { ...NOTHING, rounds: [round(1, closedRecord(1, `${A} against main`, {}))], changed: ["src/a.ts"], count: { paths: ["src/a.ts"], lines: 2, small: true, notices: [], why: null, bound: 50 }, gateCommit: HEAD, inspected: HEAD };

  it("owes a verifying round, whatever the count, where the head holds a failure record closed `fixed` that the last round record's target does not hold, and the gate after it, then the inspection (S2 of #147)", () => {
    const path = `${DIRECTORY}/trail/gate-failures/failure-1.md`;
    const verifying = { is: "round", round: 2, target: `${HEAD}, fixes ${A}..${HEAD}`, from: A };
    expect(stepOwed({ ...settled, failures: [failure(1, { close: FIXED })], failuresAfter: [path] })).toEqual(verifying);
    // Under `Inspection` `none` too, where a small count of records alone owes no round otherwise.
    expect(stepOwed({ ...settled, changed: [path], failuresAfter: [path], inspection: "none" })).toEqual(verifying);
    // Without it, the small fix is the inspection's.
    expect(stepOwed({ ...settled, failures: [failure(1, { close: FIXED })] })).toMatchObject({ is: "inspection", round: 1 });
  });

  it("owes the gate, and no inspection, at a head where a failure record is closed `fixed` or `rejected` and no passed run of the check holds: a close passes no check (S10 of #147)", () => {
    for (const close of [FIXED, REJECTED]) {
      expect(stepOwed({ ...settled, gateCommit: null, inspected: null, failures: [failure(1, { close })] }), close.verdict).toEqual({ is: "gate", round: 1, head: HEAD, check: "broad gate" });
      expect(stepOwed({ ...settled, sinceGate: ["src/a.ts"], failures: [failure(1, { close })] }), close.verdict).toMatchObject({ is: "gate", check: "broad gate" });
    }
  });
});

describe("whether the chain hands a failed check over", () => {
  it("hands over in the daemon's chain under a route with review rounds and a skeleton with a fix pass, and in no pane, under no route straight to the pull request and under no skeleton without a fix pass (S9 of #147)", () => {
    expect(handsOver(DAEMON, NOTHING)).toBe(true);
    expect(handsOver({ ...DAEMON, settles: false }, NOTHING)).toBe(false);
    expect(handsOver(DAEMON, { review: "straight to the PR" })).toBe(false);
    expect(handsOver({ ...DAEMON, skeleton: "inspection-alone" }, NOTHING)).toBe(false);
  });

  it("reads a run as a failure alone only where its command exited by itself with a code other than 0 and no stop ended it", () => {
    expect(failedAlone(EXITED, null)).toBe(true);
    expect(failedAlone({ ...EXITED, exitCode: 0 }, null)).toBe(false);
    expect(failedAlone(EXITED, "the command reached its time limit and was stopped")).toBe(false);
    expect(failedAlone({ exitCode: null, signal: "SIGKILL", error: null }, null)).toBe(false);
    expect(failedAlone({ exitCode: null, signal: null, error: "spawn sh ENOENT" }, null)).toBe(false);
  });
});

describe("the failure records of a check, from values", () => {
  it("names the newest record of a check by its number, whatever the order given or the other checks' records, numbers the next record after the highest of every check, and finds a case where any text holds it as written", () => {
    const failures = [failure(3, {}, "lint"), failure(2), failure(1)];
    expect(newestFailureOf(failures, "broad gate")?.number).toBe(2);
    expect(newestFailureOf(failures, "lint")?.number).toBe(3);
    expect(newestFailureOf(failures, "types")).toBeUndefined();
    expect([nextFailure(failures), nextFailure([])]).toEqual([4, 1]);
    expect(heldCases(["greets", "waves", "test/b.test.ts"], ["FAIL test/a.test.ts > greets", "The gate failed in `test/b.test.ts`."])).toEqual(["greets", "test/b.test.ts"]);
    expect(heldCases(["Greets"], ["greets"])).toEqual([]);
  });
});

describe("the record a passed run is noted under", () => {
  it("names the check's newest record where its pass rejected it, it holds at the head and no passed run is newer, and none otherwise (S8 of #147)", () => {
    const rejected = failure(2, { close: REJECTED });
    expect(rejectedAt("broad gate", { failures: [failure(1, { close: FIXED }), rejected, failure(3, { close: FIXED }, "lint")] })).toEqual(rejected);
    expect(rejectedAt("broad gate", { failures: [failure(1, { close: REJECTED }), failure(2, { close: FIXED })] })).toBeUndefined();
    expect(rejectedAt("broad gate", { failures: [failure(2)] })).toBeUndefined();
    expect(rejectedAt("broad gate", { failures: [failure(2, { close: REJECTED, holds: false })] })).toBeUndefined();
    expect(rejectedAt("broad gate", { failures: [failure(2, { close: REJECTED, passedSince: true })] })).toBeUndefined();
    expect(rejectedAt("lint", { failures: [rejected] })).toBeUndefined();
  });
});

describe("what the gate's step does for the check it owes", () => {
  const kept = { ...DAEMON, kept: true };

  it("owes the pass on the check's open record that holds at the head, in place of a run, where the daemon keeps what its run printed (S1 of #147)", () => {
    expect(gateAt("broad gate", { ...NOTHING, failures: [failure(1, { close: FIXED }), failure(2)] }, kept)).toEqual({ is: "pass", failure: failure(2) });
  });

  it("owes a run where the output is gone, the record no longer holds, a passed run is newer, the newest record is closed, none stands for the check, or the chain hands nothing over (S7 and S9 of #147)", () => {
    const open = { ...NOTHING, failures: [failure(1)] };
    expect(gateAt("broad gate", open, { ...kept, kept: false })).toEqual({ is: "run" });
    expect(gateAt("broad gate", { ...NOTHING, failures: [failure(1, { holds: false })] }, kept)).toEqual({ is: "run" });
    expect(gateAt("broad gate", { ...NOTHING, failures: [failure(1, { passedSince: true })] }, kept)).toEqual({ is: "run" });
    expect(gateAt("broad gate", { ...NOTHING, failures: [failure(1), failure(2, { close: REJECTED })] }, kept)).toEqual({ is: "run" });
    expect(gateAt("lint", open, kept)).toEqual({ is: "run" });
    expect(gateAt("broad gate", open, { ...kept, settles: false })).toEqual({ is: "run" });
    expect(gateAt("broad gate", { ...open, review: "straight to the PR" }, kept)).toEqual({ is: "run" });
  });
});

describe("what the chain does after a check failed", () => {
  it("hands a failure alone over below the ceiling where no record of the check stands, under the next number of every check's records (S1 of #147)", () => {
    expect(afterFailure(ran("FAIL greets"), NOTHING, at(1))).toEqual({ is: "hands over", failure: 1 });
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, failures: [failure(1, { close: REJECTED }, "lint")] }, at(ROUNDS_CEILING - 1))).toEqual({ is: "hands over", failure: 2 });
  });

  it("stops, naming the record and each case that repeats, where the newest record is closed `fixed`, no passed run is newer and what the run printed or its notes hold a case it named; a chain started again at the same head stops the same way (S3 of #147)", () => {
    const fixed = { ...NOTHING, failures: [failure(1, { close: FIXED })] };
    const repeat = { is: "stops", why: { is: "repeat", failure: failure(1, { close: FIXED }), cases: ["greets with a full stop"] } };
    expect(afterFailure(ran("FAIL test/a.test.ts > greets with a full stop"), fixed, at(2))).toEqual(repeat);
    expect(afterFailure(ran("FAIL test/a.test.ts > greets with a full stop"), fixed, at(2))).toEqual(repeat);
    expect(afterFailure(ran("1 failed", "The gate failed in `test/b.test.ts`."), fixed, at(2))).toEqual({ is: "stops", why: { is: "repeat", failure: failure(1, { close: FIXED }), cases: ["test/b.test.ts"] } });
    // The repeat is told before the ceiling, so the sentence names the cases at the ceiling too.
    expect(afterFailure(ran("FAIL greets with a full stop"), fixed, at(ROUNDS_CEILING))).toMatchObject({ is: "stops", why: { is: "repeat" } });
  });

  it("writes the next record where other cases fail after a fix below the ceiling, and where a passed run is newer than the record, whatever it repeats (S4 of #147)", () => {
    const fixed = { ...NOTHING, failures: [failure(1, { close: FIXED })] };
    expect(afterFailure(ran("FAIL test/c.test.ts > waves"), fixed, at(2))).toEqual({ is: "hands over", failure: 2 });
    expect(afterFailure(ran("FAIL greets with a full stop"), { ...NOTHING, failures: [failure(1, { close: FIXED, passedSince: true })] }, at(2))).toEqual({ is: "hands over", failure: 2 });
  });

  it("stops at the ceiling of rounds, at a record the pass rejected and at an open record that no longer holds, each with its reason, and writes no record (S5 of #147)", () => {
    expect(afterFailure(ran("FAIL greets"), NOTHING, at(ROUNDS_CEILING))).toEqual({ is: "stops", why: { is: "ceiling", round: ROUNDS_CEILING, ceiling: ROUNDS_CEILING } });
    expect(afterFailure(ran("FAIL waves"), { ...NOTHING, failures: [failure(1, { close: FIXED })] }, at(ROUNDS_CEILING + 1))).toMatchObject({ is: "stops", why: { is: "ceiling", round: ROUNDS_CEILING + 1 } });
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, failures: [failure(1, { close: REJECTED })] }, at(2))).toEqual({ is: "stops", why: { is: "rejected", failure: failure(1, { close: REJECTED }) } });
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, failures: [failure(1, { holds: false })] }, at(2))).toEqual({ is: "stops", why: { is: "moved", failure: failure(1, { holds: false }) } });
    // A passed run newer than a rejected record answers it, and the failure is handed over again.
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, failures: [failure(1, { close: REJECTED, passedSince: true })] }, at(2))).toEqual({ is: "hands over", failure: 2 });
  });

  it("hands a failure over in a later part's rounds past the number of the ceiling, and stops at the part's own, naming it by the round it falls on (S16 of #2010)", () => {
    const later = (round: number) => ({ ...at(round), ceiling: 4 + ROUNDS_CEILING });
    expect(afterFailure(ran("FAIL greets"), NOTHING, later(9))).toEqual({ is: "hands over", failure: 1 });
    const stopped = afterFailure(ran("FAIL greets"), NOTHING, later(10));
    expect(stopped).toEqual({ is: "stops", why: { is: "ceiling", round: 10, ceiling: 10 } });
    if (stopped.is === "stops") expect(gateFailedSays("broad gate", "the command exited with code 1", stopped.why)).toBe("The broad gate failed: the command exited with code 1, and round 10 is at the ceiling of rounds, 10, or past it, so no fix pass is handed the failure.");
  });

  it("owes the pass on the open record that holds at the head after the run that stood in for its lost output, and writes no second record (S7 of #147)", () => {
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, failures: [failure(1)] }, at(2))).toEqual({ is: "pass", failure: failure(1) });
  });

  it("stops as before where the chain hands nothing over or the run is no failure alone (S9 of #147)", () => {
    const before = { is: "stops", why: { is: "as before" } };
    expect(afterFailure(ran("FAIL greets"), NOTHING, { ...at(1), settles: false })).toEqual(before);
    expect(afterFailure(ran("FAIL greets"), { ...NOTHING, review: "straight to the PR" }, at(0))).toEqual(before);
    expect(afterFailure(ran("FAIL greets"), NOTHING, { ...at(1), skeleton: "inspection-alone" })).toEqual(before);
    expect(afterFailure({ ...ran("FAIL greets"), stop: "the command reached its time limit and was stopped" }, NOTHING, at(1))).toEqual(before);
    expect(afterFailure({ ...ran(""), end: { exitCode: null, signal: "SIGTERM", error: null } }, { ...NOTHING, failures: [failure(1)] }, at(1))).toEqual(before);
  });
});
