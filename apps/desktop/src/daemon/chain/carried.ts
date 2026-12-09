// An inspector's question the orchestrator carries to the person: past the
// ceiling of rulings its ruling may be `defer`, which the daemon records as
// one decision whose `heavy:` line says that the question stands unanswered
// in the merged code unless the person acts. This module holds what the
// daemon writes of such a decision and the reading of the record of
// decisions that finds each back (`carriedOf`), which the inspections after
// it name in their prompts (`prompts.ts#inspectionPrompt`). It starts no
// process and reads no file. The ruling's record of such a decision stands
// in `judgment-records.ts#rulingRecord`, and its run in
// `daemon-chain-run.ts#ChainRunSubject.runRuling`.
import type { DecisionBlock } from "../decision-record-text";
import type { Carried } from "./step";

/** What a carried question's decision opens with, before the question as the inspector asked it. */
const CARRIED_OPENS = "The inspector's question is carried to the person: ";

/** What the daemon records of a carried question, as a decision's `decided:` line, which `carriedOf` reads back: the question as the inspector asked it. */
export function carriedDecided(question: string): string {
  return `${CARRIED_OPENS}${question}`;
}

/** The decision's `heavy:` line, which shows the question to the person before the merge and holds a merge the person delegated until they have read it. */
export function carriedHeavy(): string {
  return "The question stands unanswered in the merged code unless the person acts on it: neither the code nor a policy settles it.";
}

/**
 * The questions a record of decisions holds as carried to the person: each
 * decision of the kind `route` whose `decided:` line opens as
 * `carriedDecided` writes it, with the question that follows, in the
 * record's order. A decision of another sentence is none.
 */
export function carriedOf(decisions: readonly Pick<DecisionBlock, "id" | "kind" | "decided">[]): Carried[] {
  return decisions.flatMap(({ id, kind, decided }): Carried[] => (kind === "route" && decided.startsWith(CARRIED_OPENS) && decided.length > CARRIED_OPENS.length ? [{ id, question: decided.slice(CARRIED_OPENS.length) }] : []));
}
