// The blocks an earlier run of a work item's chain wrote into the work item's
// record of decisions for a round's settlement or for the weighing of its
// open `should` findings, found in the record's text. The daemon writes the
// decision, the step that files an issue for each finding put off and the step
// that keeps those that cost a convenience before the commit that carries
// them, so a daemon that ended before that commit, and a commit that failed,
// leave what was written uncommitted, or on the branch's head by another
// commit, with the round's record not closed there. The chain's next run then
// goes on from it in place of asking again
// (`record-judgment.ts#recordSettlement`).
//
// The module gives ids and values. It reads no file, runs no git and writes
// nothing.
import type { DecisionBlock } from "./decision-record-text";
import { oneLine, readDecisionRecord } from "./decision-record-text";
import { cutText } from "./daemon-text";
import { ORCHESTRATOR } from "./chain/judgments";
import { settlementHeavy } from "./chain/own-lines";
import { settlementOpens, settlementsOf } from "./chain/settlement";
import { weighingsOf } from "./chain/should-weighing";
import type { Settled } from "./chain/step";
import { OWLERY_DECIDES } from "./daemon-chain-stage";

/** The two judgments that close findings of a round's record. */
export type Closing = "settlement" | "weighing";

/** The judgment the chain would ask now: which of the two, the round, the short id of the blob the round's record has at the branch's head (`commit-reads.ts#blobIdAt`), the findings it names, and whether it could settle a finding with a value. */
export interface ClosingOwed {
  what: Closing;
  round: number;
  blob: string;
  findings: readonly number[];
  admits: (settled: Pick<Settled, "finding" | "settles">) => boolean;
}

/** A settlement or a weighing found in a record: the id of its decision, who made it, and each finding's value with its grounds, and the cost of one put off, as the decision's `grounds:` line holds them. */
export interface ClosingLeft {
  id: number;
  by: string;
  settled: Settled[];
}

/**
 * The settlement or the weighing `owed` names, where the record's text holds
 * it, and otherwise null. A decision is taken for it where each of these
 * holds, and the last such decision counts:
 *
 * - its sentence is the one the daemon writes for that judgment, and names
 *   that round and those findings, each once and no other;
 * - its grounds open with that round and that blob, so it was made on the
 *   record the head holds now, and not on another round of the same number
 *   whose commit a person took off the branch. A judgment an earlier build
 *   left has no such opening and is not taken;
 * - its `by:` line names the orchestrator or Owlery, which a decision a
 *   person wrote into the file with another name, or with none, does not;
 * - each finding holds grounds and a value the judgment could give it, and
 *   the `heavy:` line is the one the daemon writes for those values, none
 *   where no finding is deferred, so
 *   a sentence a person rewrote to a value the judgment does not offer, or to
 *   or from `defer`, is not taken.
 *
 * The decision's state is not read: one the person reversed is the same
 * decision. Nor is it told from one the branch's head holds. A value a
 * person rewrote by hand to another the judgment offers, neither of them
 * `defer`, reads as the judgment's own.
 */
export function closingLeft(text: string | null, owed: ClosingOwed): ClosingLeft | null {
  if (text === null) return null;
  const { decisions } = readDecisionRecord(text);
  const read = (owed.what === "weighing" ? weighingsOf : settlementsOf)(decisions);
  const found = read.flatMap(({ id, round, settled }): ClosingLeft[] => {
    const block = decisions.find((decision) => decision.id === id);
    const by = block?.by ?? null;
    if (block === undefined || by === null || round !== owed.round || !block.grounds.startsWith(settlementOpens(round, owed.blob)) || !wrote(block, round, settled) || !settled.every(owed.admits)) return [];
    if (settled.length !== owed.findings.length || !owed.findings.every((finding) => settled.some((each) => each.finding === finding))) return [];
    return [{ id, by, settled }];
  });
  return found.at(-1) ?? null;
}

/** Whether the lines beside the decision's sentence are ones the daemon writes with it: its maker, grounds for each finding, and the `heavy:` line that names each deferred one, or none where none is deferred. */
function wrote({ by, heavy }: Pick<DecisionBlock, "by" | "heavy">, round: number, settled: readonly Settled[]): boolean {
  const names = settlementHeavy(round, settled);
  return (by === ORCHESTRATOR.role || by === OWLERY_DECIDES) && settled.every(({ grounds }) => grounds !== "") && heavy === (names === null ? null : oneLine(cutText(names)));
}

/** The id of the last step by Owlery whose `does:` and `how:` lines are the ones it writes for `step`, taken by the person or left, or null where the record's text holds none. The step that files a round's follow-up issues and the one that keeps the others each name the round and each finding in the first, and each finding's heading in the second (`chain/settlement.ts#putOffSteps`), so neither another round's step nor one for other findings of the same numbers is taken for it. The second names the branch too, so a step written before the branch was renamed is found only where `decision` is given, the id of the judgment's decision the record holds: where no step has both lines, the first step with the first line below that decision, and above the next decision of the kind `route` by the orchestrator or Owlery, is taken for its own. A step written for an earlier decision after this one is not told apart there: where both stood without a step, it is taken for this one's. */
export function stepLeft(text: string | null, step: { does: string; how: string }, decision: number | null = null): number | null {
  const [does, how] = [step.does, step.how].map((line) => oneLine(cutText(line.trim())));
  if (text === null) return null;
  const { decisions, steps } = readDecisionRecord(text);
  const same = steps.filter((each) => each.by === OWLERY_DECIDES && each.does === does);
  const both = same.findLast((each) => each.how === how);
  if (both !== undefined || decision === null) return both?.id ?? null;
  const next = decisions.find(({ id, kind, by }) => id > decision && kind === "route" && (by === ORCHESTRATOR.role || by === OWLERY_DECIDES))?.id ?? Infinity;
  return same.find(({ id }) => id > decision && id < next)?.id ?? null;
}
