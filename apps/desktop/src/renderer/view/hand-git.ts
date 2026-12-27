// A person's own git acts in the Changes tab, apart from the page that draws
// them: the act each source offers, the words and the name of each staging
// control, and what the commit bar says of a commit, a push and an inspection
// a commit lapsed. Like every module of this folder, it draws nothing.
import type { Inspection } from "../../shared/protocol-chain";
import type { DiffFileEntry, DiffHunk, DiffSource } from "../../shared/protocol-diff";
import type { PullRequest } from "../../shared/protocol-github";
import type { IndexAct } from "../../shared/protocol-hand-git";
import { shortCommit } from "./words";

/** The act a source offers on its files and hunks: staging on the changes not staged, unstaging on the staged changes, and none on the branch, a turn or a commit, nor on `file` where it is a submodule whose commit did not move, since git stages a submodule's commit alone. */
export function indexActOf(source: DiffSource, file?: Pick<DiffFileEntry, "submodule">): IndexAct | null {
  if (file?.submodule !== undefined) return null;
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

/** The commit bar's words: the field's name and what it asks for, and each button's label and what it does, to a pointer and to a screen reader. */
export const COMMIT_BAR = {
  field: { name: "Commit message", asks: "Message" },
  commit: { label: "Commit", name: "Commit what is staged, with this message (⌘↩)" },
  push: { label: "Push", name: "Push the branch to the remote its pull request would come from" },
} as const;

/** What the bar says once a commit stands: the commit, in short. */
export function committedSays(commit: string): string {
  return `Committed ${shortCommit(commit)}.`;
}

/**
 * What the bar says once a push ended well: what was pushed where, or that
 * the remote's branch held it already. Where the work item's inspection is
 * lapsed and its pull request is open, it also says that the pull request's
 * check `inspection` fails at the pushed head until a new inspection clears
 * it, since that check reads the inspection at the head the pull request
 * holds.
 */
export function pushedSays(pushed: { remote: string; branch: string; commit: string; upToDate: boolean }, workItem: { inspection?: Inspection | null; pullRequest: Pick<PullRequest, "number" | "state"> | null }): string {
  const short = shortCommit(pushed.commit);
  const said = pushed.upToDate ? `${pushed.branch} on ${pushed.remote} is up to date at ${short}.` : `Pushed ${short} to ${pushed.branch} on ${pushed.remote}.`;
  if (workItem.inspection?.state !== "lapsed" || workItem.pullRequest?.state !== "open") return said;
  return `${said} The check \`inspection\` of pull request #${String(workItem.pullRequest.number)} fails at ${short} until a new inspection clears it.`;
}

/** What the place of the way back says while the work item's inspection is lapsed, or null while it is not: which cleared commit's inspection lapsed. It names no commit that lapsed it, since the base can lapse one with no commit after it. */
export function wayBackSays(inspection: Inspection | null | undefined): string | null {
  if (inspection?.state !== "lapsed") return null;
  return `The inspection that cleared ${shortCommit(inspection.commit)} lapsed.`;
}
