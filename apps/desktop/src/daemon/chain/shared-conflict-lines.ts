// What a round's and an inspection's prompt say of the paths at which the
// commits a branch and its base last shared conflict with each other. Such a
// branch and its base share more than one newest commit, and git's merge of
// those commits is what the branch's changes are read from
// (`../shared-state.ts`). At a path of these that merge says nothing of what
// the two shared, so the path stands among the changed ones whether or not
// the branch wrote there, and a reader who took the diff there for the
// branch's own change would take git's conflict marks for text of the
// repository.
//
// The paths are read by `../commit-reads.ts#sinceFork`, and
// `prompts.ts#roundPrompt` and `prompts.ts#inspectionPrompt` place the lines.
// Nothing here reads a worktree.
import { asCode } from "../../shared/code-span";

/** How a prompt opens what it says of the paths at which the shared commits conflict. */
export const SHARED_CONFLICT_LINE = "The branch and its base last shared more than one commit, and those commits conflict with each other at these paths:";

/** The paragraph that names each of `conflicts` as a path at which the shared commits conflict, and says how the path is read, ended by an empty line. None for no path. */
export function sharedConflictLines(conflicts: readonly string[]): string[] {
  if (conflicts.length === 0) return [];
  return [
    SHARED_CONFLICT_LINE,
    ...conflicts.map((path) => `- ${asCode(path)}`),
    "What the branch changed since it left its base is read from git's own merge of those commits, which at such a path holds git's conflict marks, or one side whole. So each counts among the changed paths whether or not the branch wrote there, and a diff from that merge can show the marks as removed lines, or no change at all. Read the file as the branch holds it, and against its base.",
    "",
  ];
}
