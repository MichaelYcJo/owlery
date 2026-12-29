// Whether the commits that part a branch from its open pull request are marks
// of steps taken and nothing else (H1 of #2097), and what the daemon keeps of
// its tries to send them (H2). A person who marks a step taken has Owlery
// commit that mark, which leaves the inspection standing (`left-steps.ts`), so
// such a commit says nothing a party has still to read, and the merge the
// person gave Owlery waits for it on GitHub alone. The judgment reads each
// commit's own bytes, so it holds whoever made the commit, and any commit it
// does not know as one of marks is left to the person. What sends them is
// `pull-request-follow.ts#PullRequestFollow.send`.
import { holdsCommit, pathsOfCommit } from "./commit-reads";
import { RECORD_FILE } from "./decision-record";
import { type Commit, changeOf, commitsOf, pathIn } from "./left-steps";

/** Whether the commit has one parent, changes `decisions.md` of the work item's directory and no other path, and does nothing there but mark steps taken (`left-steps.ts#changeOf`, which is null for any other count of parents). */
async function ofMarks(worktree: string, directory: string, each: Commit): Promise<boolean> {
  const paths = await pathsOfCommit(worktree, each.commit);
  return paths.length === 1 && paths[0] === pathIn(directory, RECORD_FILE) && (await changeOf(worktree, directory, each)) === "marks";
}

/**
 * Whether the commit `to` holds `from`, GitHub's head of the pull request, and
 * each commit between them, of which there is one at least, is one of marks in
 * the work item's directory `directory`, from the worktree's top. It throws
 * where git does not answer, a `from` the clone does not hold among them,
 * since a push stands on the answer.
 */
export async function marksAlone(worktree: string, directory: string, from: string, to: string): Promise<boolean> {
  if (from === to || !(await holdsCommit(worktree, to, from))) return false;
  const commits = await commitsOf(worktree, to, `^${from}`);
  for (const each of commits) if (!(await ofMarks(worktree, directory, each))) return false;
  return commits.length > 0;
}

/** What the sentence of a failed send opens with, which names the commit, so a daemon that starts again knows the hold it stored as one of that commit. */
const failedOpening = (commit: string): string => `Owlery could not send the branch's commit ${commit.slice(0, 7)}, which marks steps taken, to the pull request: `;

/** Why commits of marks were not sent, `why` being the second half of a sentence, and what goes on: after the first failure Owlery's next try alone, and after a second, `persons`, the person's push beside it. */
export function sendFailedSays(commit: string, why: string, persons: boolean): string {
  return `${failedOpening(commit)}${why.replace(/\.+$/u, "")}. ${persons ? "Put that right or push the branch yourself. Owlery goes on trying, and judges the merge again once the commit is there." : "Owlery tries again by itself."}`;
}

/** A send that failed: the commit, the machine's clock then, the sentence it left, and whether one before it at the same commit had failed too, which makes the hold the person's. */
export interface FailedSend {
  commit: string;
  at: number;
  says: string;
  persons: boolean;
}

/** The failed sends of marks, by the work item's id, in memory alone. */
export class FailedSends {
  private readonly last = new Map<number, FailedSend>();

  /**
   * What stands of the sends of `commit` that failed, or undefined where none
   * did: the last of this daemon, or, before its first try, the hold of the
   * person's that the store kept from a daemon before (`stored`, its
   * sentence), whose clock is none, so the next read tries at once.
   */
  stands(workItemId: number, commit: string, stored: string | null): FailedSend | undefined {
    const last = this.last.get(workItemId);
    if (last?.commit === commit) return last;
    return stored?.startsWith(failedOpening(commit)) === true ? { commit, at: -Infinity, says: stored, persons: true } : undefined;
  }

  /** Whether a send that failed still rests at `now`, less than `restMs` after it. A clock set back ends the rest. */
  static rests({ at }: FailedSend, now: number, restMs: number): boolean {
    return at <= now && now - at < restMs;
  }

  /** Notes a send of `commit` that failed for `why`, `before` being what stood of it, and gives what stands now. */
  failed(workItemId: number, commit: string, why: string, now: number, before: FailedSend | undefined): FailedSend {
    const persons = before !== undefined;
    const failed = { commit, at: now, says: sendFailedSays(commit, why, persons), persons };
    this.last.set(workItemId, failed);
    return failed;
  }

  /** Forgets what was kept of the work item: its marks were sent, or it left the lists. */
  drop(workItemId: number): void {
    this.last.delete(workItemId);
  }
}
