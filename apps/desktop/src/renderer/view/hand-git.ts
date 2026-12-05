// A person's own git acts in the Changes tab, apart from the page that draws
// them: the act each source offers, and the words and the name of each
// staging control. Like every module of this folder, it draws nothing.
import type { DiffHunk, DiffSource } from "../../shared/protocol-diff";
import type { IndexAct } from "../../shared/protocol-hand-git";

/** The act a source offers on its files and hunks: staging on the changes not staged, unstaging on the staged changes, and none on the branch, a turn or a commit. */
export function indexActOf(source: DiffSource): IndexAct | null {
  if (source.kind === "unstaged") return "stage";
  if (source.kind === "staged") return "unstage";
  return null;
}

/** The act's verb, as a button and a name begin with it. */
const VERBS: Readonly<Record<IndexAct, string>> = { stage: "Stage", unstage: "Unstage" };

/** A staging control's words, `label`, and its name, `name`, which says what it acts on: every change of a file where `hunk` is null, and otherwise the hunk at the line it starts at on the side it is read to. */
export function indexControlSays(act: IndexAct, path: string, hunk: DiffHunk | null): { label: string; name: string } {
  const verb = VERBS[act];
  if (hunk === null) return { label: `${verb} file`, name: `${verb} every change of ${path}` };
  return { label: `${verb} hunk`, name: `${verb} the hunk at line ${String(hunk.newStart)} of ${path}` };
}
