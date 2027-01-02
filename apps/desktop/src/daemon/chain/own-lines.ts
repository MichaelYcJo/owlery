// The lines Owlery itself writes into a work item's record of decisions over
// the findings of a review round: what a settlement, a weighing, a fold and a
// judgment of convergence decided, and the weight of a settlement that defers.
// Each names its findings and says no more of them. A text that may be public
// keeps such a line and gives no word of a role's (`../withheld-findings.ts`),
// so what reads one back stands here beside what writes it: it takes the
// numbers of a line, has the writers write the line anew, and takes the line
// for Owlery's own where one of them gives it back to the letter. A
// sentence changed here is then known with no second change, and one an earlier
// build wrote in other words is taken for a role's.
//
// It imports the words of a sentence alone, so the settle's command, which
// runs with none of the daemon's native modules (`../settle.ts`), can ask it.
import { listed, listedWords } from "./says";
import type { Settled, Settles } from "./step";

/** A finding with the value a settlement or a weighing gave it. */
type Item = Pick<Settled, "finding" | "settles">;

/** A finding of round `round` as a record names it: `round-<N>#<n>`. */
export function named(round: number, finding: number): string {
  return `round-${String(round)}#${String(finding)}`;
}

/** What the daemon records of a settlement, as a decision's `decided:` line, which `settlement.ts#settlementsOf` reads back: the round and each finding it settled with its value. */
export function settlementDecided(round: number, settled: readonly Item[]): string {
  return `Round ${String(round)}'s open findings are settled: ${settledItems(round, settled)}.`;
}

/** What the daemon records of a weighing, as a decision's `decided:` line, which `should-weighing.ts#weighingsOf` reads back: the round and each finding it weighed with its value. No reader of a settlement takes it for one (`settlement.ts#settlementsOf`). */
export function weighingDecided(round: number, weighed: readonly Item[]): string {
  return `Round ${String(round)}'s open \`should\` findings are weighed: ${settledItems(round, weighed)}.`;
}

/** Each finding with its value, as a `decided:` line lists them, which `settlement.ts#settlementsBy` reads back. */
function settledItems(round: number, settled: readonly Item[]): string {
  return listedWords(settled.map(({ finding, settles }) => `${named(round, finding)} ${settles}`));
}

/** The `heavy:` line of a settlement's decision, naming each finding the settlement defers, or null where it defers none. A `follow-up` finding is named on no such line: what becomes of it changes nothing of the pull request, so a delegated merge waits for neither of its steps (`settlement.ts#putOffSteps`). */
export function settlementHeavy(round: number, settled: readonly Item[]): string | null {
  const deferred = settled.filter(({ settles }) => settles === "defer").map(({ finding }) => named(round, finding));
  if (deferred.length === 0) return null;
  const one = deferred.length === 1;
  return `${one ? "Finding" : "Findings"} ${listedWords(deferred)} ${one ? "stands" : "stand"} open in the merged code unless the person acts on ${one ? "it" : "them"}: neither the code nor a policy settles ${one ? "it" : "them"}.`;
}

/** What the daemon records of the orchestrator's fold after a round, as a decision's text, which `judgments.ts#foldsOf` reads back: the findings it folds into the frame, by their numbers alone, or none. */
export function foldDecided(round: number, findings: readonly number[]): string {
  const after = `round ${String(round)}`;
  if (findings.length === 0) return `Round ${String(round)}'s open findings change no design.`;
  return findings.length === 1 ? `Finding ${listed(findings)} of ${after} changes the design, so the framer reframes it.` : `Findings ${listed(findings)} of ${after} change the design, so the framer reframes it.`;
}

/** What the daemon records of the judgment of convergence, as a decision's text, which `judgments.ts#convergedOf` reads back. Owlery's own decision at a chain's third finding writes the sentence of a `no` too (`../judgment-records.ts#unconvergedRecord`). */
export function convergenceDecided(round: number, converging: boolean): string {
  return converging ? `The review rounds are converging after round ${String(round)}, so the fix pass on its record runs.` : `The review rounds are not converging after round ${String(round)}, so the orchestrator settles its open findings.`;
}

/** Each finding a line names with the value it gives it, and with `defer` where it gives none. */
function itemsIn(line: string): Item[] {
  return [...line.matchAll(/round-[1-9][0-9]*#([1-9][0-9]*)(?: (fix|reject|defer|follow-up)(?![\w-]))?/gu)].map(([, finding, settles]) => ({ finding: Number(finding), settles: (settles ?? "defer") as Settles }));
}

/**
 * The findings a `decided:` line of Owlery's own names by their numbers
 * alone, which are those a fold takes, or null where the line is not
 * Owlery's. A settlement's and a weighing's line gives none here, since it
 * and its grounds write each finding's whole name.
 */
export function ownDecided(line: string): string[] | null {
  const [, folds = "", said] = /^(.*?)\bround ([1-9][0-9]*)\b/isu.exec(line) ?? [];
  const round = Number(said);
  const items = itemsIn(line);
  if ([settlementDecided(round, items), weighingDecided(round, items), convergenceDecided(round, true), convergenceDecided(round, false)].includes(line)) return [];
  const folded = [...folds.matchAll(/[1-9][0-9]*/gu)].map(([number]) => Number(number));
  return line === foldDecided(round, folded) ? folded.map((finding) => named(round, finding)) : null;
}

/** Whether a `heavy:` line is the one Owlery writes of the findings a settlement defers. */
export function ownHeavy(line: string): boolean {
  return line === settlementHeavy(Number(/round-([1-9][0-9]*)#/u.exec(line)?.[1]), itemsIn(line));
}
