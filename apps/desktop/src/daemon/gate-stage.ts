// What the gate's stage decides, from the values its subject read
// (`daemon-gate.ts#GateSubject`): the sentence of why a check's input was not
// read and why the base's `Test runner` was not, the stage listed while the gate waits for its turn on the machine and
// the chain's sentence with it and while the command runs, whether the head
// is read again once a waited turn comes and what the gate does once its ask
// ends, the stop kept where two arrive and the one a run reads where a stop
// came after its command's end, the stage as it ends with what its ledger
// entry names, the sentence the chain stops with after a failed run, with
// what stops the hand-over of a failure (`chain/failed-gate.ts#afterFailure`),
// and the note of a rejected failure above a passed run. The subject
// keeps every read, the turn, the command, each listing, ledger entry,
// output, record and removal of the notes file, the gate's place in its map
// from its ask on, and their order, and calls each of these where it decided
// inline before. One run's outcome is `gate-outcome.ts#gateOutcome`'s.
import { posix } from "node:path";
import { BROAD_GATE, type ChainStage, type GateRun } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { FailedStop } from "./chain/failed-gate";
import { GATE_FAILURES_FOLDER, failureFile } from "./chain/record-names";
import { GATE_STOPPED_AFTER_END, GATE_STOPPED_BEFORE_START, gateAgainSays, gateNotRunSays, gateRunningSays, gateStoppedSays, gateWaitsSays, listedWords, twiceFailedWhy, withGateInput } from "./chain/says";
import type { FailureStanding } from "./chain/step";
import { cutText } from "./daemon-text";
import type { Again } from "./gate-outcome";

/** What stopped a run of a check before it ended by itself: its time limit, a client's request or the daemon's close, with the second half of the sentence that says so. */
export interface GateStop {
  by: "limit" | "request" | "daemon";
  why: string;
}

/** How one run of a check failed, and what that run hands the second where it runs once more (`gate-outcome.ts#gateOutcome`'s `again`). */
export interface GateFailed {
  /** The whole failure: how the command ended, where it ran, and what the run left. */
  failure: string;
  /** The same without where the command ran, for the sentence of two failed runs, which says that once. */
  bare: string;
  /** Where its command ran, in the words that follow how it ended, or none (`gate-outcome.ts#gateOutcome`'s `where`). */
  where: string;
  again: Again | null;
}

/** Why the declaration of the input of the check `check` was not read, as the standing gives it (`chain/step.ts#Standing.gateInputUnread`, `#CheckStanding.inputUnread`): the broad gate's, or the check's own beyond it; none where it was read or no such check stands. */
export function gateInputUnread(standing: { gateInputUnread: string | null; beyond: readonly { name: string; inputUnread: string | null }[] }, check: string): string | null {
  return check === BROAD_GATE ? standing.gateInputUnread : (standing.beyond.find(({ name }) => name === check)?.inputUnread ?? null);
}

/** Why the base's `Test runner` did not read, as the standing gives it (`chain/step.ts#Standing.testRunnerUnread`), for a run of the broad gate, which that key alone could have taken off the machine: none for another check. */
export function runnerUnread(standing: { testRunnerUnread: string | null }, check: string): string | null {
  return check === BROAD_GATE ? standing.testRunnerUnread : null;
}

/**
 * The stage a gate lists as the chain's newest where its turn did not come at
 * once (`waits`), one that waits with no command started (`GateRun.waits`),
 * and the chain's sentence while it waits: that it waits for the machine for
 * a first run, and that it runs once more, alone, for a second run, which is
 * given the words of what earlier runs left (`earlierLeft`), each with the
 * sentence of the check's input not read (`unread`). None where the turn came
 * at once.
 */
export function gateWaiting(waits: boolean, run: { round: number; command: string; check: string; startedAt: number; earlierLeft: string | null; unread: string | null }): { stage: ChainStage; says: string } | null {
  if (!waits) return null;
  const { round, command, check, startedAt, earlierLeft, unread } = run;
  return {
    stage: { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: { command: cutText(command), check, exitCode: null, output: false, waits: true } },
    says: withGateInput(earlierLeft === null ? gateWaitsSays(check) : gateAgainSays(check, earlierLeft), unread, check),
  };
}

/** The chain's sentence while the command of the check `check` runs: that it runs for a first run, and that it runs once more, alone, for a second run, which is given the words of what earlier runs left (`earlierLeft`), each with the sentence of the check's input not read (`unread`). */
export function gateRunsSays(check: string, earlierLeft: string | null, unread: string | null): string {
  return withGateInput(earlierLeft === null ? gateRunningSays(check) : gateAgainSays(check, earlierLeft), unread, check);
}

/** Whether the head and the tree are read again before the command starts: where the gate waited for its turn, the turn came, and no stop arrived during the wait. */
export function gateRereadOwed(waited: boolean, turned: boolean, stopped: boolean): boolean {
  return waited && turned && !stopped;
}

/** Why a gate whose read of the head again refused it failed, as its stage says it, and the chain's sentence for it. */
export function gateRereadRefused(why: string, check: string): { failure: string; says: string } {
  return { failure: why.replace(/\.+$/u, ""), says: gateNotRunSays(why, check) };
}

/** What the gate does once its ask ends: its command starts on the turn given, where a turn came (`turn`) and no stop arrived (`stopped`), and otherwise its stage fails with no command started, with why and the chain's sentence for it. */
export function gateUnstarted<T>(turn: T | null, stopped: boolean, check: string): { turn: T } | { failure: string; says: string } {
  if (turn !== null && !stopped) return { turn };
  return { failure: GATE_STOPPED_BEFORE_START, says: gateStoppedSays(check, GATE_STOPPED_BEFORE_START) };
}

/** The stage that waited, as it fails at `endedAt` with `failure` and no command run: no longer waiting, with the command and the check it would have run. */
export function gateUnstartedStage(listed: ChainStage, failure: string, endedAt: number, command: string, check: string): ChainStage {
  return { ...listed, state: "failed", failure, endedAt, gate: { command: cutText(command), check, exitCode: null, output: false } };
}

/** The stop a run keeps: the first that arrived, where one stands, and otherwise the one that arrives. */
export function stopKept(stopped: GateStop | null, arrives: GateStop): GateStop {
  return stopped ?? arrives;
}

/** The stop a run's outcome reads once the processes at its end were read: the sentence of the stop that stood when its command ended (`atEnd`), `GATE_STOPPED_AFTER_END` where a stop came only while the processes were read (`now`), so the run commits nothing and does not run once more, or null where no stop came. */
export function stopRead(atEnd: GateStop | null, now: GateStop | null): string | null {
  if (atEnd !== null) return atEnd.why;
  return now === null ? null : GATE_STOPPED_AFTER_END;
}

/** The stage `working` of the run `run` as it ends at `endedAt` with `failure`, the code its command exited with and whether its output is kept, and the state and the stop its ledger entry names. */
export function gateEnded(working: ChainStage, run: GateRun, failure: string | null, endedAt: number, exitCode: number | null, output: boolean, stopped: GateStop | null): { stage: ChainStage; state: LedgerEntry["state"]; stopped: LedgerEntry["stopped"] } {
  const state = failure === null ? "finished" : "failed";
  return { stage: { ...working, state, failure, endedAt, gate: { ...run, exitCode, output } }, state, stopped: stopped?.by ?? null };
}

/** The failure of the run the gate's stage read last, as the second half of the sentence the chain stops with: the first run's, or both runs' where a second ran after a first that failed while the machine was over its load (`second`), with what earlier runs left at the first run's end. Each run's command that failed is said to have run where it did, once at the end where both did. */
export function lastFailedWhy(first: GateFailed, second: GateFailed | null): string {
  if (second === null || first.again === null) return first.failure;
  if (second.where === "") return twiceFailedWhy(`${first.bare}${first.where},`, second.bare, first.again.left);
  return `${twiceFailedWhy(first.bare, second.bare, first.again.left)}, both${second.where}`;
}

/** A failure record by its path from the work item's directory, as a sentence names it. */
function failurePath(failure: Pick<FailureStanding, "number">): string {
  return `\`${posix.join(GATE_FAILURES_FOLDER.split("\\").join("/"), failureFile(failure.number))}\``;
}

/**
 * The sentence the chain stops with after the check `check` failed, `failed`
 * being how (`lastFailedWhy`), for the reason `chain/failed-gate.ts#afterFailure`
 * gives: as before failure records stood, the sentence alone; and otherwise
 * with what stops the hand-over after it: the cases the pass on a failure
 * closed `fixed` that what the run printed holds again, with the record; a
 * pass that rejected the newest failure, with the record; an open record that
 * no longer holds at the head; and the last round at the ceiling of rounds or
 * past it.
 */
export function gateFailedSays(check: string, failed: string, why: FailedStop): string {
  if (why.is === "as before") return gateStoppedSays(check, failed);
  if (why.is === "repeat") return gateStoppedSays(check, `${failed}, and what it printed or the notes it left hold again ${listedWords(why.cases.map((name) => `\`${name}\``))}, which the fix pass of failure ${String(why.failure.number)} named when it closed that failure fixed, at ${failurePath(why.failure)}`);
  if (why.is === "rejected") return gateStoppedSays(check, `${failed}, and the fix pass of failure ${String(why.failure.number)} rejected that failure, at ${failurePath(why.failure)}`);
  if (why.is === "moved") return gateStoppedSays(check, `${failed}, and failure ${String(why.failure.number)}, which no fix pass has closed, no longer holds at the head, at ${failurePath(why.failure)}`);
  return gateStoppedSays(check, `${failed}, and round ${String(why.round)} is at the ceiling of rounds, ${String(why.ceiling)}, or past it, so no fix pass is handed the failure`);
}

/** The note a passed run's record carries above its block where the newest failure record of its check was closed `rejected` and still holds (`chain/failed-gate.ts#rejectedAt`, H4 of #147): the record by its path from the work item's directory, and that its pass rejected the failure. */
export function rejectedNoteSays(failure: Pick<FailureStanding, "number">): string {
  return `The fix pass of failure ${String(failure.number)} of this check, ${failurePath(failure)}, rejected that failure: it made no change of the work for it. The run below passed on a tree that record still holds.`;
}
