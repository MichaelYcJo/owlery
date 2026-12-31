// The outcome of one run of a repository's broad gate: from how its command
// ended and the stop that ended it, which failure the run has, and whether a
// first run that ended while the machine was over its load runs once more,
// with the sentences that run again carries.
// The daemon's chain judges it for the stage it runs (`daemon-gate.ts`) and
// a pane's chain command for the gate it runs (`chain-command-stages.ts`),
// and both call this module, which starts no process, reads no file and
// holds no state: each caller keeps what it does with the outcome, and hands
// it the ending of what earlier runs left, which this module asks for before
// it gives a run once more.
import type { GateEnd } from "./gate";
import { earlierRunSays, endedWith } from "./chain/says";
import { FAILED_IN_WORKTREE } from "./gate-where";

/** The sentence of the stop that the time limit of a run's command gives. */
export const GATE_LIMIT_SAYS = "the command reached its time limit and was stopped";

/** What one run's command, its stop and the machine at its end give. */
export interface GateOutcomeInput {
  /** How the command ended. */
  end: Pick<GateEnd, "exitCode" | "signal" | "error">;
  /** The sentence of the stop that ended the run, or null where no stop did, asked again once `earlierLeft` has answered, since a stop can come meanwhile. A command that was stopped did not pass, whatever it exited with: one that takes the signal can exit with 0. */
  stop: () => string | null;
  /** Whether this is the first run of the gate, which alone runs once more. */
  first: boolean;
  /** Whether the machine was over its load during the run, as the turn on the machine reads it, or false where no daemon gave one. */
  over: boolean;
  /** The commit the run's command ran on. */
  commit: string;
  /** The load the daemon read at the run's start, or null where it read none. */
  load: number | null;
  /** The cores of the machine, or null where none were read. */
  cores: number | null;
  /** How many other heavy commands held a turn during the run. */
  beside: number;
  /** Ends what earlier runs left where it may be ended (`leftover-ends.ts#EndedReading.endEarlier`), and gives the words of it (`gate-leftovers.ts#earlierLeftWords`), asked for only where the run is to run once more. */
  earlierLeft: () => Promise<string>;
}

/** What a first run that runs once more hands the second: the sentence of the earlier run above the second's run block (`chain/says.ts#earlierRunSays`), and the words of what earlier runs left, which that sentence, the chain's sentence of the run again and the sentence of two failed runs carry (`left`). */
export interface Again {
  says: string;
  left: string;
}

/** The outcome of one run: why its command failed it, or null where the command did not fail it, `where` the command ran, as `ranWhere` gives it, and what this run hands a second where a first run that ended with a code or a signal while the machine was over its load runs once more, or null. A run a stop reached while what earlier runs left was ended has the stop's failure and runs no more. */
export async function gateOutcome(input: GateOutcomeInput): Promise<{ failure: string | null; where: string; again: Again | null }> {
  const { end } = input;
  const stop = input.stop();
  const ended = input.first && input.over ? endedWith(end, stop !== null) : null;
  if (ended === null) return { failure: failureOf(end, stop), where: ranWhere(end, stop), again: null };
  const left = await input.earlierLeft();
  const stopped = input.stop();
  if (stopped !== null) return { failure: stopped, where: ranWhere(end, stopped), again: null };
  return { failure: failureOf(end, stop), where: ranWhere(end, stop), again: { says: earlierRunSays({ commit: input.commit, ended, load: input.load, cores: input.cores, beside: input.beside, left }), left } };
}

/**
 * The words that say where the command ran, which follow the sentence of how
 * it ended (`gate-stage.ts#lastFailedWhy`), or none where the command is not what failed. They stand where it
 * exited with a code other than 0, a signal Owlery did not send ended it or
 * it reached its time limit: what it loaded can be why. A command that did
 * not start, one a person, the daemon's close or a signal to the chain
 * command stopped, and a run that passed get none.
 */
function ranWhere(end: Pick<GateEnd, "exitCode" | "signal" | "error">, stop: string | null): string {
  if (stop !== null) return stop === GATE_LIMIT_SAYS ? FAILED_IN_WORKTREE : "";
  return end.error === null && (end.signal !== null || end.exitCode !== 0) ? FAILED_IN_WORKTREE : "";
}

/** The failure sentence of how a command ended: the stop's own first, then a start that failed, a signal and an exit code other than 0, or null where it exited with 0 and no stop ended it. */
function failureOf(end: Pick<GateEnd, "exitCode" | "signal" | "error">, stop: string | null): string | null {
  if (stop !== null) return stop;
  if (end.error !== null) return `the command did not start: ${end.error}`;
  if (end.signal !== null) return `the signal ${end.signal} ended the command`;
  if (end.exitCode !== 0) return `the command exited with code ${String(end.exitCode)}`;
  return null;
}
