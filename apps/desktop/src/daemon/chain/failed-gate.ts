// What the daemon's chain does at the gate's step and after a check of the
// work item's inspector module failed alone, from values alone: whether the
// chain hands a failure to a crafter's pass at all (`handsOver`), whether a
// run is a failure alone (`failedAlone`), whether the gate's step runs the
// check or owes the pass on its open failure record in place of the run
// (`gateAt`), after a failure alone, whether the chain writes the next
// failure record and owes the pass on it, owes the pass on the open record
// it ran again for, or stops, with the reason (`afterFailure`), and which
// rejected failure a passed run is noted under (`rejectedAt`). The order
// is unchanged at the step `gate` (`step.ts#stepOwed`): these decide what
// the daemon alone does there, as `step.ts#gateBefore` decides what it does
// before a fix pass, so the chain command a pane's session runs, which does
// not settle, hands nothing over. The failure records are read by
// `standing.ts#standingOf` (`step.ts#FailureStanding`) and written and read
// as text by `gate-failure-record.ts`. Nothing here reads a worktree, starts
// a process or says a sentence: the gate's stage holds each act and each
// sentence.
import { SKELETONS, type SkeletonName } from "../../shared/protocol-skeletons";
import type { GateEnd } from "../gate";
import type { FailureStanding, Standing } from "./step";

/** How the daemon's chain runs: whether it settles, as the daemon's chain does and the chain command of a pane does not (`step.ts#gateBefore`), and the skeleton of the work item's workflow (`skeletons.ts#skeletonOf`). */
export interface FailedRun {
  settles: boolean;
  skeleton: SkeletonName;
}

/**
 * Whether the chain hands a check's failure alone to a crafter's pass at
 * all: it settles, the route at the head takes review rounds, since only a
 * round reads the pass's fix, and the skeleton holds a stage of the kind
 * `fix-pass`, which the pass runs as. A route with no review round, the
 * skeleton `inspection-alone` and a pane's chain command hand nothing over,
 * and a failed check stops the chain there as it did before failure records
 * stood.
 */
export function handsOver(run: FailedRun, standing: Pick<Standing, "review">): boolean {
  return run.settles && standing.review !== "straight to the PR" && SKELETONS[run.skeleton].stages.some(({ stage }) => stage === "fix-pass");
}

/**
 * Whether a run of a check is a failure alone, given that it is the run the
 * gate's stage reads last: no stop ended it, and its command exited by
 * itself with a code other than 0. A command that did not start and one a
 * signal ended exit with no code (`gate.ts#GateEnd.exitCode`). A run stopped
 * at a request, at its time limit or at the daemon's close, a command that
 * did not start and a signal name no case of the work for a crafter to fix.
 */
export function failedAlone(end: Pick<GateEnd, "exitCode" | "signal" | "error">, stop: string | null): boolean {
  return stop === null && end.exitCode !== null && end.exitCode !== 0;
}

/** The newest failure record of the check named `check` among `failures`, by its number, or undefined where none stands. */
export function newestFailureOf(failures: readonly FailureStanding[], check: string): FailureStanding | undefined {
  return failures.filter((failure) => failure.check === check).reduce<FailureStanding | undefined>((newest, failure) => (newest === undefined || failure.number > newest.number ? failure : newest), undefined);
}

/** The number the next failure record is written under: one more than the highest number of `failures`, whatever their checks, and 1 where none stands. */
export function nextFailure(failures: readonly Pick<FailureStanding, "number">[]): number {
  return failures.reduce((highest, { number }) => Math.max(highest, number), 0) + 1;
}

/** Each of `cases` that one of `texts` holds as written, in the order of `cases`: the cases a failure's `fixed` close named that what a later run printed, or the notes it left, holds again. */
export function heldCases(cases: readonly string[], texts: readonly string[]): string[] {
  return cases.filter((name) => texts.some((text) => text.includes(name)));
}

/** What the gate's step does for the check it owes: the pass on that check's open failure record, in place of a run, or a run of the check. */
export type AtGate = { is: "pass"; failure: FailureStanding } | { is: "run" };

/**
 * What the gate's step does for the check named `check`: the pass on the
 * newest failure record of that check, in place of a run, where the chain
 * hands failures over (`handsOver`), the record is open, it holds at the
 * head, no passed run of the check is newer than it, and the daemon keeps
 * what the run it names printed (`kept`); otherwise a run of the check. So a
 * record whose output is gone, as after a move to another machine, owes a
 * run at the head in place of the pass (S7 of #147), and a record that no
 * longer holds owes a run too.
 */
export function gateAt(check: string, standing: Pick<Standing, "failures" | "review">, run: FailedRun & { kept: boolean }): AtGate {
  const newest = newestFailureOf(standing.failures, check);
  if (!handsOver(run, standing) || newest === undefined || newest.close !== null || !newest.holds || newest.passedSince || !run.kept) return { is: "run" };
  return { is: "pass", failure: newest };
}

/**
 * The failure record a passed run of the check named `check` is noted
 * under (H4 of #147): the newest failure record of that check, where its
 * pass closed it `rejected`, it holds at the head and no passed run of the
 * check is newer than it; otherwise undefined. A run that passes there
 * passes on a tree whose failure no change of the work answered, so the
 * gate's record says so above the run's block for the inspector.
 */
export function rejectedAt(check: string, standing: Pick<Standing, "failures">): FailureStanding | undefined {
  const newest = newestFailureOf(standing.failures, check);
  return newest?.close?.verdict === "rejected" && newest.holds && !newest.passedSince ? newest : undefined;
}

/** Why the chain stops after a check failed: as it stopped before failure records stood, where no failure is handed over; a repeat of the cases the last pass named; a failure the last pass rejected; an open failure record that no longer holds at the head; or the last round at the ceiling of rounds or past it. */
export type FailedStop =
  | { is: "as before" }
  | { is: "repeat"; failure: FailureStanding; cases: string[] }
  | { is: "rejected"; failure: FailureStanding }
  | { is: "moved"; failure: FailureStanding }
  | { is: "ceiling"; round: number; ceiling: number };

/** What the chain does after a check failed: write the failure record numbered `failure` and owe the pass on it, owe the pass on the open record `failure` it ran again for and write no record, or stop with the reason. */
export type AfterFailure = { is: "hands over"; failure: number } | { is: "pass"; failure: FailureStanding } | { is: "stops"; why: FailedStop };

/**
 * What the chain does after a run of the check named `check` failed, the
 * run the gate's stage read last, whose command ended as `end` and was
 * stopped by `stop`, and printed `texts`, what the run printed and the notes
 * it left. The last round is `round`, and `ceiling` the ceiling of rounds.
 * The first of these that holds decides.
 *
 * - The chain hands nothing over (`handsOver`), or the run is no failure
 *   alone (`failedAlone`): it stops as before (S9 of #147).
 * - The newest failure record of the check stands, and no passed run of the
 *   check is newer than it:
 *   - It is closed `fixed` and `texts` hold a case its close named
 *     (`heldCases`): it stops, naming the record and each repeated case
 *     (S3).
 *   - It is closed `rejected`: it stops, naming the record (S5).
 *   - It is open and holds at the head: no record is written, and the pass
 *     on it is owed, since this run stood in for the pass's lost output and
 *     is no failure after a fix (S7).
 *   - It is open and no longer holds at the head: it stops, naming the
 *     record (S5).
 * - The last round is at the ceiling or past it: it stops, naming the
 *   ceiling (S5).
 * - Otherwise it writes the next failure record (`nextFailure`) and owes
 *   the pass on it (S1, S4).
 *
 * A failure closed `fixed` whose cases do not repeat is therefore followed
 * by a record of its own below the ceiling, and each record is followed by a
 * round, a stop or a passed run before the next can be written, so the loop
 * ends by the rounds.
 */
export function afterFailure(
  ran: { check: string; end: Pick<GateEnd, "exitCode" | "signal" | "error">; stop: string | null; texts: readonly string[] },
  standing: Pick<Standing, "failures" | "review">,
  run: FailedRun & { round: number; ceiling: number },
): AfterFailure {
  if (!handsOver(run, standing) || !failedAlone(ran.end, ran.stop)) return { is: "stops", why: { is: "as before" } };
  const newest = newestFailureOf(standing.failures, ran.check);
  if (newest !== undefined && !newest.passedSince) {
    const { close } = newest;
    if (close?.verdict === "fixed") {
      const cases = heldCases(close.cases, ran.texts);
      if (cases.length > 0) return { is: "stops", why: { is: "repeat", failure: newest, cases } };
    } else if (close?.verdict === "rejected") return { is: "stops", why: { is: "rejected", failure: newest } };
    else return newest.holds ? { is: "pass", failure: newest } : { is: "stops", why: { is: "moved", failure: newest } };
  }
  if (run.round >= run.ceiling) return { is: "stops", why: { is: "ceiling", round: run.round, ceiling: run.ceiling } };
  return { is: "hands over", failure: nextFailure(standing.failures) };
}
