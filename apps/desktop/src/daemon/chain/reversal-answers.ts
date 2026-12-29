// What became of each decision the person reversed, as the fix pass that got
// the reversals says it: the `reversal:` blocks of its answer, read against
// the reversals the pass got (`reversalsAnswered`), and the change they make
// of the record of decisions with the step Owlery leaves the person beside a
// reversal the pass did not carry out (`withReversalsAnswered`). Where the
// commit of that change does not stand, the second half reads what the pass
// said from the change (`reversalsSaid`), writes it again beside the person's
// own answer (`withKeptRecord`) and takes it back (`withReversalsBack`).
// Between the two stands the person's reversal, which ends the step beside a
// returned decision (`withPersonsReversal`). The
// record's states and their writes are `decision-record-text.ts`'s, and the
// words the step's grounds open with are `shared/returned-step.ts`'s.
import { commitNamed, holdsCommit } from "../commit-reads";
import { type AddedBlock, addedBlockIn, readDecisionRecord, withAddedBlocks, withApplied, withReturned, withReversal, withReversedAgain, withStep, withStepTaken, withoutAddedBlock } from "../decision-record-text";
import { REVERSAL_BLOCK, field } from "../record-blocks";
import { returnedGrounds, returnedOf, returnedStepOf } from "../../shared/returned-step";
import { blocksOf } from "./answers";
import { ChainStop, listed } from "./says";
import type { Reversal } from "./step";

/** What became of one reversal a fix pass got: taken in at a commit the branch holds, whole, not carried out, with why, or left `reversed` for the pass after this one. */
export type ReversalAnswered = { id: number } & ({ became: "applied"; commit: string } | { became: "returned"; why: string } | { became: "reversed" });

/** Why a reversal reads `returned` where the pass's answer holds no `reversal:` block for it. */
export const UNSAID = "The fix pass did not say what became of it.";

/** What a pass hands back for the reversals it got, as each refusal of a block over its decision ends. */
const RULE = "a pass hands back one `reversal:` block for each decision its prompt names as reversed, and none for another";

/** What tells what a reversal the answer is silent on becomes: whether the answer asks a question, whether a fix pass on the round's record was recorded before this one, and the ids of the reversals the pass's prompt named, or null where it named each one or nothing says which. */
export interface SilenceReads {
  asks: boolean;
  second: boolean;
  named: readonly number[] | null;
}

/**
 * What became of each of `reversals`, the reversals the records owe the pass,
 * in their order, by its answer's `reversal:` blocks and by `head`, the
 * branch's head after the pass. A block says `applied` with a commit that is
 * `head` or an ancestor of it, one from before the pass where the tree held
 * it already, or `returned` with why. A reversal with no block stays
 * `reversed` where the pass's prompt did not name it, as one the person made
 * while a pane's pass ran, which the pass did not get, and where the answer
 * asks a question on the record's first pass, since the pass after the ruling
 * gets it again; every other one is `returned`, with `UNSAID`. A form of the block repeated as it
 * stands is no block (`answers.ts#blocksRead`).
 *
 * It throws a `ChainStop` where the reader refuses such a block, where two
 * blocks name one decision, where a block names a decision the pass got no
 * reversal of, and where the branch does not hold the commit a block names.
 */
export async function reversalsAnswered(worktree: string, answer: string, reversals: readonly Pick<Reversal, "id">[], head: string, { asks, second, named }: SilenceReads): Promise<ReversalAnswered[]> {
  const got = reversals.map(({ id }) => id).filter((id) => named === null || named.includes(id));
  const said = new Map<number, ReversalAnswered>();
  for (const block of blocksOf(answer, REVERSAL_BLOCK, "its answer on a reversal")) {
    const id = Number(field(block, "reversal:")?.groups.id);
    if (said.has(id)) throw new ChainStop(`its answer says twice what became of the reversal of decision ${String(id)}: ${RULE}`);
    if (!got.includes(id)) {
      throw new ChainStop(`its answer says what became of a reversal of decision ${String(id)}, and the pass got none of that decision; it got ${got.length === 0 ? "no reversal" : `the reversal${got.length === 1 ? " of decision" : "s of decisions"} ${listed(got)}`}: ${RULE}`);
    }
    const names = field(block, "verdict:")?.groups.commit;
    if (names === undefined) {
      said.set(id, { id, became: "returned", why: field(block, "answer:")?.value ?? "" });
      continue;
    }
    const commit = await commitNamed(worktree, names);
    if (commit === null || !(await holdsCommit(worktree, head, commit))) throw new ChainStop(`its answer says that the reversal of decision ${String(id)} is \`applied ${names}\`, and the branch holds no such commit`);
    said.set(id, { id, became: "applied", commit });
  }
  const waits = (id: number): boolean => !got.includes(id) || (asks && !second);
  return reversals.map(({ id }) => said.get(id) ?? (waits(id) ? { id, became: "reversed" } : { id, became: "returned", why: UNSAID }));
}

/** The step Owlery leaves the person beside a decision a pass returned (H3), as `withStep` takes it. */
function returnedStep(id: number, decided: string, why: string): Parameters<typeof withStep>[1] {
  return {
    does: `Say what becomes of your reversal of decision ${String(id)}, which was not carried out. It decided: ${decided}`,
    how: 'Press "Reverse" on the decision and say it in other words, and the next fix pass gets it. Or press "Mark taken" on this step, and nothing more is done about the reversal.',
    grounds: returnedGrounds(id, why),
    by: "owlery",
  };
}

/** The text of a record of decisions with what became of each reversal written into it: one that is `applied` with its commit, one that is `returned` with why and with the step it leaves the person at the record's end, and one that stays `reversed` as it stands. */
export function withReversalsAnswered(text: string, answered: readonly ReversalAnswered[]): string {
  const decided = new Map(readDecisionRecord(text).decisions.map((decision) => [decision.id, decision.decided]));
  return answered.reduce((next, each) => {
    if (each.became === "reversed") return next;
    if (each.became === "applied") return withApplied(next, each.id, each.commit);
    return withStep(withReturned(next, each.id, each.why), returnedStep(each.id, decided.get(each.id) ?? "", each.why));
  }, text);
}

/**
 * The text with the person's reversal of a decision, as a press of "Reverse"
 * writes it (`decision-record-text.ts#withReversal`), and with the step beside
 * a returned one taken in the same write where it stands `left`: the reversal
 * said again is the person's answer to that step. A decision that stood
 * `reversed` beside a step still left would read as one whose word from the
 * pass was never written (`withKeptRecord`), and a kept commit would write
 * `returned` over the person's words.
 */
export function withPersonsReversal(text: string, id: number, message: string): string {
  const reversed = withReversal(text, id, message);
  const step = returnedStepOf(readDecisionRecord(text).steps, id);
  return step?.state === "left" ? withStepTaken(reversed, step.id) : reversed;
}

// ---------------------------------------------------------------------------
// What a pass said, where the commit of its record does not stand yet.

/** What a fix pass said became of a reversal it got, as its record's commit holds it: `applied` with the commit, or `returned` with why, beside which the commit adds the step it leaves the person. */
export type ReversalSaid = Exclude<ReversalAnswered, { became: "reversed" }>;

/** What a change of the record of decisions says of each reversal: the decisions that stand `reversed` in `before` and `applied` or `returned` in `after`, in the order of the file. */
export function reversalsSaid(before: string, after: string): ReversalSaid[] {
  const reversed = new Set(readDecisionRecord(before).decisions.flatMap(({ id, state }) => (state.is === "reversed" ? [id] : [])));
  return readDecisionRecord(after).decisions.flatMap(({ id, state }): ReversalSaid[] => {
    if (!reversed.has(id)) return [];
    return state.is === "applied" ? [{ id, became: "applied", commit: state.commit }] : state.is === "returned" ? [{ id, became: "returned", why: state.why }] : [];
  });
}

/** Of the blocks a pass's commit adds to the record, the step beside the decision of that id, which the pass returned, or undefined where it left none. */
export function stepBeside(blocks: readonly AddedBlock[], id: number): AddedBlock | undefined {
  return blocks.find(({ is, text }) => is === "step" && returnedOf(readDecisionRecord(text).steps[0]?.grounds ?? "") === id);
}

/**
 * The record's text as a pass's commit leaves it: with each of the blocks it
 * adds, once (`decision-record-text.ts#withAddedBlocks`), and with what the
 * pass said written into each decision that still stands `reversed`. One the
 * pass returned stays as it stands where its step does not stand `left` in
 * the text: the person ended it, so a decision that stands `reversed` beside
 * it holds a later word of theirs, which the next pass gets. The blocks come
 * back with the ids they then bear.
 */
export function withKeptRecord(text: string, { blocks, reversals }: { blocks: readonly AddedBlock[]; reversals: readonly ReversalSaid[] }): { text: string; blocks: AddedBlock[] } {
  const added = withAddedBlocks(text, blocks);
  const written = reversals.reduce((next, said) => {
    if (!readDecisionRecord(next).decisions.some(({ id, state }) => id === said.id && state.is === "reversed")) return next;
    if (said.became === "applied") return withApplied(next, said.id, said.commit);
    const step = stepBeside(added.blocks, said.id);
    return step !== undefined && addedBlockIn(next, step) === "as added" ? withReturned(next, said.id, said.why) : next;
  }, added.text);
  return { text: written, blocks: added.blocks };
}

/**
 * The record's text without what a pass said, for a pass that runs again: each
 * decision that stands `applied` with the commit it named, or `returned`,
 * stands `reversed` again with the person's message, and the step beside a
 * returned one is gone. One whose step does not stand `left` any more holds
 * the person's answer, a "Mark taken" or a later reversal, and stands with
 * its step as they left it, and so does one that stands `carried`.
 */
export function withReversalsBack(text: string, reversals: readonly ReversalSaid[], blocks: readonly AddedBlock[]): string {
  return reversals.reduce((next, said) => {
    const state = readDecisionRecord(next).decisions.find(({ id }) => id === said.id)?.state;
    if (said.became === "applied") return state?.is === "applied" && state.commit === said.commit ? withReversedAgain(next, said.id) : next;
    const step = stepBeside(blocks, said.id);
    if (state?.is === "carried" || (step !== undefined && addedBlockIn(next, step) === "worded")) return next;
    const without = step === undefined ? next : withoutAddedBlock(next, step);
    return state?.is === "returned" ? withReversedAgain(without, said.id) : without;
  }, text);
}

/** Whether a text of the record holds an answer to each reversal the pass got: its decision stands `applied` or `returned`, or the step beside it stands, left or taken. */
export function reversalsStand(text: string, reversals: readonly ReversalSaid[], blocks: readonly AddedBlock[]): boolean {
  const { decisions } = readDecisionRecord(text);
  return reversals.every(({ id }) => {
    const step = stepBeside(blocks, id);
    return decisions.some((each) => each.id === id && (each.state.is === "applied" || each.state.is === "returned")) || (step !== undefined && addedBlockIn(text, step) !== null);
  });
}
