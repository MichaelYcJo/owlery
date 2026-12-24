// What marks a ruling of the orchestrator on an inspector's question in a
// work item's record of decisions: the `grounds:` line of the decision or
// the step the ruling writes opens with the number of the inspection's run
// that asked and the blob `inspection.md` had then. The daemon writes the ruling before the commit that carries
// it, so a daemon that ended between the two leaves it in the worktree with
// no commit of its own. The chain's next run finds it there by that opening
// and commits it in place of asking again
// (`daemon-chain-run.ts#ChainRunSubject.runInspection`), and the standing
// reads it in the record the head holds, where a commit of something else
// carried it there (`Standing.unruled`). This module writes the opening and
// reads it back. It starts no process and reads no file.
import { readDecisionRecord } from "../decision-record-text";
import { INSPECTION_FILE } from "../inspection-records";
import { ORCHESTRATOR } from "./judgments";

/** The question a ruling answers: the run of the inspection that asked it, the verdict's place in the inspection counted from 1, and the short id of the blob `inspection.md` had at the branch's head when it was ruled on (`commit-reads.ts#blobIdAt`). A run's number starts again once a person takes its verdict off the branch, and the text of another inspection has another id. */
export interface AskedIn {
  run: number;
  blob: string;
}

/** The `grounds:` line of a ruling on that question: the opening first, so the cut of a long text leaves it, and then the orchestrator's grounds. */
export function rulingGrounds({ run, blob }: AskedIn, grounds: string): string {
  return `On the inspector's question of run ${String(run)}, ${INSPECTION_FILE} at blob ${blob}: ${grounds}`;
}

/**
 * Whether the text of a record of decisions holds a ruling on the question
 * `asked` names: a decision or a step by `orchestrator` whose `grounds:` line
 * opens as `rulingGrounds` writes it for that run and that blob. Its
 * state is not read, so one the person reversed, or a step the person took,
 * is the same ruling. A ruling an earlier build of Owlery wrote has no such
 * opening and is not found.
 */
export function holdsRuling(text: string | null, asked: AskedIn): boolean {
  if (text === null) return false;
  const { decisions, steps } = readDecisionRecord(text);
  return [...decisions, ...steps].some(({ by, grounds }) => by === ORCHESTRATOR.role && grounds.startsWith(rulingGrounds(asked, "")));
}
