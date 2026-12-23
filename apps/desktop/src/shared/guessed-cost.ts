// The words that say a cost is a guess: an amount the agent reported for a
// model it held no price for (`protocol-ledger.ts#Usage.guessed`). They stand
// in brackets right after an amount and the word that says how it is billed.
// Each surface that says a cost, or a sum of costs, reads them here and hands
// in how it words an amount, so every surface marks a guess in one way. It
// imports no other surface's words.
import type { Usage } from "./protocol-ledger";

/** The words after an amount that is a guess as a whole. */
export const GUESS_WORDS = "(a guess)";

/** The sentence that says what a guess is, which a surface that shows one adds once. */
export const GUESS_SAYS = "A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.";

/**
 * The words after the sum of the usages' costs: `GUESS_WORDS` where each cost
 * in it is a guess, how much of it is one where a part of them is, as
 * `($0.30 of it a guess)`, and null where none is. A usage with no cost is no
 * part of a sum and is not read. `amount` words an amount as the surface
 * words its own.
 */
export function guessWords(usages: readonly Usage[], amount: (usd: number) => string): string | null {
  const costed = usages.filter(({ costUsd }) => costUsd !== null);
  const guessed = costed.filter((usage) => usage.guessed === true);
  if (guessed.length === 0) return null;
  if (guessed.length === costed.length) return GUESS_WORDS;
  return `(${amount(guessed.reduce((sum, { costUsd }) => sum + (costUsd ?? 0), 0))} of it a guess)`;
}
