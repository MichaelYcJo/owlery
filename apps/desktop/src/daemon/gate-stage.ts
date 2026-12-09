// What the gate's stage decides, from the values its subject read
// (`daemon-gate.ts#GateSubject`): the sentence of why a check's input was not
// read, the stage listed while the gate waits for its turn on the machine and
// the chain's sentence with it, whether the head is read again once a waited
// turn comes and what the gate does once its ask ends, the stop kept where two
// arrive, the stage as it ends with what its ledger entry names, and whether
// a second run is owed and the sentence the chain stops with. The subject
// keeps every read, the turn, the command, each listing, ledger entry,
// output, record and removal of the notes file, the gate's place in its map
// from its ask on, and their order, and calls each of these where it decided
// inline before. One run's outcome is `gate-outcome.ts#gateOutcome`'s.
import { BROAD_GATE, type ChainStage, type GateRun } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { GATE_STOPPED_BEFORE_START, gateAgainSays, gateNotRunSays, gateStoppedSays, gateWaitsSays, twiceFailedWhy, withGateInput } from "./chain/says";
import { cutText } from "./daemon-text";

/** What stopped a run of a check before it ended by itself: its time limit, a client's request or the daemon's close, with the second half of the sentence that says so. */
export interface GateStop {
  by: "limit" | "request" | "daemon";
  why: string;
}

/** How one run of a check failed, and the sentence of that run where it runs once more (`gate-outcome.ts#gateOutcome`'s `again`). */
export interface GateFailed {
  failure: string;
  again: string | null;
}

/** Why the declaration of the input of the check `check` was not read, as the standing gives it (`chain/step.ts#Standing.gateInputUnread`, `#CheckStanding.inputUnread`): the broad gate's, or the check's own beyond it; none where it was read or no such check stands. */
export function gateInputUnread(standing: { gateInputUnread: string | null; beyond: readonly { name: string; inputUnread: string | null }[] }, check: string): string | null {
  return check === BROAD_GATE ? standing.gateInputUnread : (standing.beyond.find(({ name }) => name === check)?.inputUnread ?? null);
}

/**
 * The stage a gate lists as the chain's newest where its turn did not come at
 * once (`waits`), one that waits with no command started (`GateRun.waits`),
 * and the chain's sentence while it waits: that it waits for the machine for
 * a first run, and that it runs once more, alone, for a second run, which is
 * given the sentence of the run before it (`earlier`), each with the sentence
 * of the check's input not read (`unread`). None where the turn came at once.
 */
export function gateWaiting(waits: boolean, run: { round: number; command: string; check: string; startedAt: number; earlier: string | null; unread: string | null }): { stage: ChainStage; says: string } | null {
  if (!waits) return null;
  const { round, command, check, startedAt, earlier, unread } = run;
  return {
    stage: { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: { command: cutText(command), check, exitCode: null, output: false, waits: true } },
    says: withGateInput(earlier === null ? gateWaitsSays(check) : gateAgainSays(check), unread, check),
  };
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

/** The stage `working` of the run `run` as it ends at `endedAt` with `failure`, the code its command exited with and whether its output is kept, and the state and the stop its ledger entry names. */
export function gateEnded(working: ChainStage, run: GateRun, failure: string | null, endedAt: number, exitCode: number | null, output: boolean, stopped: GateStop | null): { stage: ChainStage; state: LedgerEntry["state"]; stopped: LedgerEntry["stopped"] } {
  const state = failure === null ? "finished" : "failed";
  return { stage: { ...working, state, failure, endedAt, gate: { ...run, exitCode, output } }, state, stopped: stopped?.by ?? null };
}

/** What the gate does after a first run that failed (`first`): a second run, given the first run's sentence, where the first is owed one, and otherwise the sentence the chain stops with. */
export function gateAfterFirst(check: string, first: GateFailed): { again: string } | { stops: string } {
  return first.again === null ? { stops: gateStoppedSays(check, first.failure) } : { again: first.again };
}

/** The sentence the chain stops with after a second run (`second`, none where it passed), which names how both runs failed; none where the second passed. */
export function gateAfterSecond(check: string, first: GateFailed, second: GateFailed | null): string | null {
  return second === null ? null : gateStoppedSays(check, twiceFailedWhy(first.failure, second.failure));
}
