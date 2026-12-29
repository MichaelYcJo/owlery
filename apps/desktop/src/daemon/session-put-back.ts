// The put-back of what a stage's session changed in the records no role writes
// at the stage (#2037): in the worktree, in the index, and, for what the
// session's commits changed, what Owlery's next commit gives the branch's head
// back (`session-commits.ts`). The daemon's chain takes it once a stage's
// session has ended (`daemon-chain-stage.ts#ChainStageSubject.runStage`), and
// the next daemon takes it of a stage that the daemon's end cut
// (`cut-session-records.ts`). It makes no commit and keeps nothing.
import { stagedChanges, writesIndex } from "./given-back";
import { committedEdits } from "./session-commits";
import { type HeldRecords, type PutBack, changedPaths } from "./session-record";
import { standsAt, underWay } from "./worktree-stands";

/** What the put-back is taken of: the worktree, the branch its commits are made on, the work item's directory as the records name it, the texts Owlery holds, the head the session started on and the one it left, null where git named none, the drafts of a pass on a merge of the base, the records that a commit made after the session had ended changed, and the folder the copies go to (`taken-back-copies.ts#takenBackFolder`). */
export interface PutBackOf {
  worktree: string;
  branch: string;
  directory: string;
  records: HeldRecords;
  from: string | null;
  to: string | null;
  merges: { drafts: readonly string[] } | null;
  settled?: readonly string[];
  copies: string | null;
}

/**
 * Puts back what differs, in the worktree's turn, which the caller holds, and
 * gives what it found. The worktree gets Owlery's text of each record
 * (`session-record.ts#HeldRecords.putBack`), and what the commits between the
 * two heads changed is given as `commits`. A change of such a record that the
 * session staged leaves the index too, but for one while a merge is under way,
 * whose index is the merge's. Where the worktree stands elsewhere than on the
 * branch, as after a person switched it or in the middle of a rebase, nothing is
 * written into the worktree or the index (`PutBack.elsewhere`). `moved` says
 * whether the session may have committed anything. It throws nothing.
 */
export async function putBackSession({ worktree, branch, directory, records, from, to, merges, settled = [], copies }: PutBackOf, moved: boolean): Promise<PutBack> {
  // A git that cannot say where the worktree stands holds nothing back.
  const stands = async (): Promise<boolean> => {
    const at = await standsAt(worktree);
    return at === null || at.full === `refs/heads/${branch}`;
  };
  const back: PutBack = { commits: [], ...(records.isLooked || records.differ() ? await records.putBack(copies, stands) : { edits: [], copy: null, refused: null, elsewhere: !(await stands()) }) };
  try {
    if (moved) {
      if (from === null || to === null) throw new Error("git named no commit at the worktree's head");
      back.commits = (await committedEdits(worktree, directory, records, from, to, merges)).map((edit) => (back.elsewhere ? { ...edit, loose: false } : edit));
    }
    back.settled = back.commits.map(({ path }) => path).filter((path) => settled.includes(path));
    const changed = changedPaths(back);
    // A person who left the branch since the files were put back carries what the session staged, so it goes from the index wherever the worktree stands, but from none that is in use.
    const staged = changed.length === 0 || back.elsewhere ? [] : (await stagedChanges(worktree, directory)).filter(({ path }) => changed.includes(path)).map(({ path, was }) => ({ path, entry: was }));
    if (staged.length > 0 && (await underWay(worktree)) === null) await writesIndex(worktree, staged);
  } catch (error) {
    const why = `Owlery could not read what the session committed and staged there: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`;
    back.refused = back.refused === null ? why : `${back.refused}; ${why}`;
  }
  return back;
}
