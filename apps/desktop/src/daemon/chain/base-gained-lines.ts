// What an inspection's prompt says of the paths at which the cleared
// inspection it follows lapsed with the base: the base's content there changed
// after that inspection, and the head does not hold it. A merge can have
// dropped it, or the branch can have taken back work of another work item
// before the base gained that work (`../base-gained.ts`). At such a path the
// diff since the cleared commit can show nothing, so the prompt names the
// path and carries its diff from the state the branch and its base last
// shared.
//
// The paths are read by `../commit-reads.ts#pathsSinceCleared` and their diff
// by `../stage-records.ts#inspectionStage`, and `prompts.ts#inspectionPrompt`
// places the lines and the diff. Nothing here reads a worktree.
import { asCode } from "../../shared/code-span";

/** The paths at which the inspection a run follows lapsed with the base, and their diff from the state the branch and its base last shared to the run's target. */
export interface LapsedWithBase {
  paths: readonly string[];
  diff: string;
}

/** How a prompt opens what it says of the paths at which the inspection it follows lapsed with the base. */
export const LAPSED_WITH_BASE_LINE = "The inspection this run follows lapsed at these paths, where the base's content changed after it and your target does not hold the base's content:";

/** What opens the diff of those paths, below the diff of what changed since the cleared commit. */
export const LAPSED_WITH_BASE_DIFF = "The diff of the paths where that inspection lapsed with the base, from the state the branch and its base last shared";

/** The paragraph that names each path at which the inspection lapsed with the base, and says what stands there and where its diff does, ended by an empty line. None for no path. */
export function lapsedWithBaseLines(paths: readonly string[]): string[] {
  if (paths.length === 0) return [];
  return [
    LAPSED_WITH_BASE_LINE,
    ...paths.map((path) => `- ${asCode(path)}`),
    "The changes since the cleared commit may show nothing there. The branch may have taken back work of another work item that its base gained only later, or a merge of the base may have dropped it, so the pull request now removes work the base holds. The diff of these paths, from the state the branch and its base last shared to your target, stands below under a line of its own. Judge each as a change the pull request makes to its base.",
    "",
  ];
}
