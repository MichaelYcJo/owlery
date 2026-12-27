// How far the part of a work item under review is from the ceilings of its
// chain. A work item merged in more than one pull request keeps the numbers of
// its rounds and the runs of its inspection (`merged-rounds.ts`), so the
// record of a later part opens with rounds and verdicts the part did not run.
// Each ceiling counts the part's own. It is given as a number of the whole
// record all the same, so that a sentence that names a round beside its
// ceiling names two numbers of one count. In a work item with no earlier part
// both ceilings are the chain's own.
import { earlierRound, earlierUndecided } from "../merged-rounds";
import type { Settlement, Standing } from "./step";

/** What bounds the rounds of the part under review: `earlier`, the number of the last round an earlier part of the work item ran, 0 where none did, and `ceiling`, the number of the round the part's ceiling of rounds falls on. */
export interface RoundBounds {
  earlier: number;
  ceiling: number;
}

/** The bounds of the rounds of the part whose standing is given, where a chain's ceiling of rounds is `ceiling` (`step.ts#ROUNDS_CEILING`, or the option that replaces it). It throws git's words where git cannot read what the base holds. */
export async function roundBounds(worktree: string, standing: Pick<Standing, "partHead" | "directory" | "rounds">, ceiling: number): Promise<RoundBounds> {
  const earlier = await earlierRound(worktree, standing);
  return { earlier, ceiling: earlier + ceiling };
}

/** How many `undecided` verdicts the inspection of the part whose standing is given may hold before the part's ceiling of rulings is past, an earlier part's among them, where a chain's ceiling of rulings is `ceiling` (`step.ts#UNDECIDED_CEILING`, or the option that replaces it). It throws git's words where git cannot read what the base holds. */
export async function rulingsCeiling(worktree: string, standing: Pick<Standing, "partHead" | "directory" | "verdicts">, ceiling: number): Promise<number> {
  return (await earlierUndecided(worktree, standing)) + ceiling;
}

/** Whether a settlement of the part under review stands after a round before `round`: one of a round later than `earlier`, the last round of an earlier part (`RoundBounds`), whose settlement ended that part's rounds alone. */
export function settledBefore(settlements: readonly Pick<Settlement, "round">[], round: number, earlier: number): boolean {
  return settlements.some((each) => each.round > earlier && each.round < round);
}
