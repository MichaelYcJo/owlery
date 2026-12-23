// The words that say a cost is a guess: an amount the agent reported for a
// model it held no price for (`protocol-ledger.ts#Usage.guessed`). They stand
// in brackets right after an amount and the word that says how it is billed.
// Each surface that says a cost, or a sum of costs, reads them here and hands
// in how it words an amount, so every surface marks a guess in one way. It
// imports no other surface's words.
import type { Usage } from "./protocol-ledger";

/** The words after an amount that is a guess as a whole. */
export const GUESS_WORDS = "(a guess)";

/** The words after a mean that counts a cost that is a guess. */
export const GUESS_COUNTED_WORDS = "(a guess counted in it)";

/** The sentence that says what a guess is, which the inspection sheet, the pull request's body and the ledger's export each add once where they show one. */
export const GUESS_SAYS = "A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.";

/**
 * The words after the sum of the usages' costs: `GUESS_WORDS` where each cost
 * in it is a guess, how much of it is one where a part of them is, as
 * `($0.30 of it a guess)`, and null where none is. Each usage given reported a
 * cost: a caller leaves out one that did not, which is no part of the sum.
 * `amount` words an amount as the surface words its own, and a part it would
 * word `$0.00` reads `under $0.01`, since a part of nothing says no guess.
 */
export function guessWords(usages: readonly Usage[], amount: (usd: number) => string): string | null {
  const guessed = usages.filter((usage) => usage.guessed === true);
  if (guessed.length === 0) return null;
  if (guessed.length === usages.length) return GUESS_WORDS;
  const worded = amount(guessed.reduce((sum, { costUsd }) => sum + (costUsd ?? 0), 0));
  return `(${worded === "$0.00" ? "under $0.01" : worded} of it a guess)`;
}
