// What the crafter of a plan's last phase is told of the facts the work item
// changed: the paragraph its prompt names the search of the tree with, for a
// statement elsewhere that still states the old fact. The sentences a change
// adds itself are `added-sentences.ts`'s. The module reads no file and starts
// nothing.

/** The lead of the rule of the bundle's `agents/crafter.md` that `changedFactsLine` cites. */
export const CHANGED_FACTS_RULE = "The last phase searches the tree for each fact the work changed";

/**
 * The paragraph of the last phase's prompt that names the search for the
 * facts the work item changed: the commits, what is done with a statement the
 * search finds, and the rule of the crafter's definition that says how the
 * search is made. `after` is the commit the work item's branch and its base
 * went apart at, so every phase's commits are among them and not the last
 * phase's alone. It names no fact, since which facts the commits changed is
 * the crafter's to judge.
 */
export function changedFactsLine(after: string): string {
  return `This is the plan's last phase. Once its own work is committed and before its runs, search the tree for each fact that the work item's commits after \`${after}\`, every phase's among them, changed, removed or renamed, correct each other statement of it that you may write, and name in the phase's record each search and each statement you left with why, as the rule of \`agents/crafter.md\` *${CHANGED_FACTS_RULE}* states.`;
}
