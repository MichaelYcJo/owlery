// The orchestrator's fold as the record of decisions holds it: the sentence
// the daemon records and its reading back (`foldsOf`), which the standing
// reads. `chain.ts` re-exports each name.
import type { DecisionBlock } from "../decision-record";
import { listed } from "./says";
import type { Fold } from "./step";

/** What the daemon records of the orchestrator's fold after a round, as a decision's text, which `foldsOf` reads back: the findings it folds into the frame, or none. */
export function foldDecided(round: number, findings: readonly number[]): string {
  const after = `round ${String(round)}`;
  if (findings.length === 0) return `Round ${String(round)}'s open findings change no design.`;
  return findings.length === 1 ? `Finding ${listed(findings)} of ${after} changes the design, so the framer reframes it.` : `Findings ${listed(findings)} of ${after} change the design, so the framer reframes it.`;
}

/** The numbers of a list as `listed` names them, `2`, `2 and 3` or `2, 3 and 5`, or null where the text is no such list. */
function numbersListed(text: string): number[] | null {
  const said = /^([1-9][0-9]*)$|^((?:[1-9][0-9]*, )*[1-9][0-9]*) and ([1-9][0-9]*)$/u.exec(text);
  if (said === null) return null;
  return said[1] !== undefined ? [Number(said[1])] : [...(said[2] ?? "").split(", "), said[3] ?? ""].map(Number);
}

/** The folds a record of decisions holds: each decision of the kind `fold` whose `decided:` line reads as `foldDecided` writes it, in the record's order. A fold of another sentence is none, so the gate asks the fold of its round again (`gateBefore`). */
export function foldsOf(decisions: readonly Pick<DecisionBlock, "kind" | "decided" | "grounds">[]): Fold[] {
  return decisions.flatMap(({ kind, decided, grounds }): Fold[] => {
    if (kind !== "fold") return [];
    const none = /^Round ([1-9][0-9]*)'s open findings change no design\.$/u.exec(decided);
    if (none !== null) return [{ round: Number(none[1]), findings: [], grounds }];
    const some = /^Findings? (.+) of round ([1-9][0-9]*) changes? the design, so the framer reframes it\.$/u.exec(decided);
    const findings = some === null ? null : numbersListed(some[1] ?? "");
    if (some === null || findings === null || decided !== foldDecided(Number(some[2]), findings)) return [];
    return [{ round: Number(some[2]), findings, grounds }];
  });
}
