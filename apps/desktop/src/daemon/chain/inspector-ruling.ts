// What marks a ruling of the orchestrator on an inspector's question in a
// work item's record of decisions: the `grounds:` line of the decision or
// the step the ruling writes opens with the number of the inspection's run
// that asked. The daemon writes the ruling before the commit that carries
// it, so a daemon that ended between the two leaves it in the worktree with
// no commit of its own. The chain's next run finds it there by that opening
// and commits it in place of asking again
// (`daemon-chain-run.ts#ChainRunSubject.runInspection`), and the standing
// reads it in the record the head holds, where a commit of something else
// carried it there (`Standing.unruled`). This module writes the opening and
// reads it back. It starts no process and reads no file.
import { readDecisionRecord } from "../decision-record-text";
import { ORCHESTRATOR } from "./judgments";

/** The `grounds:` line of a ruling on the question the inspection's run `run` asked, the verdict's place in the inspection counted from 1: the opening first, so the cut of a long text leaves it, and then the orchestrator's grounds. */
export function rulingGrounds(run: number, grounds: string): string {
  return `On the inspector's question of run ${String(run)}: ${grounds}`;
}

/**
 * Whether the text of a record of decisions holds a ruling on the question
 * the inspection's run `run` asked: a decision or a step by `orchestrator`
 * whose `grounds:` line opens as `rulingGrounds` writes it for that run. Its
 * state is not read, so one the person reversed, or a step the person took,
 * is the same ruling. A ruling an earlier build of Owlery wrote has no such
 * opening and is not found.
 */
export function holdsRuling(text: string | null, run: number): boolean {
  if (text === null) return false;
  const { decisions, steps } = readDecisionRecord(text);
  return [...decisions, ...steps].some(({ by, grounds }) => by === ORCHESTRATOR.role && grounds.startsWith(rulingGrounds(run, "")));
}
