// The last look before a merge and the merge itself, one act in the turn of
// the work item's worktree (`frame/design.md` H1 of #705). Both merges Owlery
// asks of GitHub for a work item go through it: the watch's
// (`daemon-pull-request.ts#PullRequestSubject`) and a person's press of
// "Merge" (`daemon-merge-pull-request.ts`). Owlery's commits on the branch and
// a chain's start take the same turn, so none of them falls between the look
// and the merge, whatever git or GitHub takes to answer.
//
// The caller holds the turn of the pull request's base (`merge-turns.ts`), and
// a start that brings a branch up to its base waits for the worktree's turn
// while it holds that one. So this act asks for a worktree's turn only while
// it holds a base's, never waits for it, and nothing that holds a worktree's
// turn may ask for a base's. It holds the turn for three calls of `gh`, or two
// for a rebase, which has no message to read (`merge-message.ts`), each
// ended at `GitHubCli.limitMs`, and one read of git, ended at the limit of
// every git of the daemon's (`bounded-git.ts`). It stores nothing and says
// nothing to a person: each caller does that with the end it is given.
import { readBaseAgain } from "./base-again";
import { branchHead } from "./branch-since-base";
import type { MergeMethod } from "./chain/pull-request";
import type { WordSubject } from "./daemon-word";
import { type GitHubCli, ghCall, mergePullRequest } from "./github";
import { readMergeMessage } from "./merge-message";
import { underLook } from "./write-look";

/** The merge as its caller judged it, and what the act reads of the daemon once GitHub and git have answered. */
export interface MergeAsked<W> {
  /** Runs an act in a worktree's turn where that turn is free (`daemon-word.ts#WordSubject.inFreeWorktree`). */
  inFreeWorktree: WordSubject["inFreeWorktree"];
  /** The work item's worktree, whose turn the act takes. */
  worktree: string;
  /** The repository's folder, where git names the branch's head. */
  folder: string;
  branch: string;
  cli: GitHubCli;
  /** The pull request's address, and its base and the branch's head as the caller judged them. */
  url: string;
  base: string;
  head: string;
  method: MergeMethod;
  /** What keeps the merge back as the daemon holds it now, or null: the one place where the caller judges again what may have changed in any wait before it. The act asks it before it says that the head or the base is another, and once more in the step that starts the merge. */
  inTheWay: () => W | null;
  /** Asked after `inTheWay` in the step that starts the merge: what keeps it back, or null once the caller noted that it is under way (`work-item-writes.ts#WorkItemWrites.begins`). */
  begins: () => W | null;
}

/** How the act ended: GitHub merged the pull request; something is under way or waits in the worktree, and nothing was read; something is in the way; the branch's head is another than the one judged, or null where git gives none; the base is another; the base or the message GitHub would write was not read; or the call of `gh pr merge` did not end well. Only the first and the last asked GitHub to merge. */
export type MergeEnd<W> = { is: "merged" } | { is: "busy" } | { is: "in-the-way"; by: W } | { is: "moved"; head: string | null } | { is: "base"; why: string } | { is: "unread"; why: string } | { is: "refused"; error: unknown };

/** Reads what the merge hands to GitHub as its message, looks at the pull request's base, the branch's head and the work item once more and merges where all stand as judged, in the worktree's turn where it is free, as the module states. */
export async function askMerge<W>({ inFreeWorktree, worktree, folder, branch, cli, url, base, head, method, inTheWay, begins }: MergeAsked<W>): Promise<MergeEnd<W>> {
  const act = async (): Promise<MergeEnd<W>> => {
    const message = await readMergeMessage((group, call, args) => ghCall(cli, group, call, args), url, method);
    // `--match-head-commit` pins the head on GitHub and nothing pins the base, so the base is the last read of GitHub before the merge.
    const again = await readBaseAgain((args) => ghCall(cli, "pr", "view", args), url, base);
    // A commit Owlery did not make, such as a pane's session's, takes no turn, so the head is read as late as it can be.
    const now = await branchHead(folder, branch);
    const by = inTheWay();
    if (by !== null) return { is: "in-the-way", by };
    if (now !== head) return { is: "moved", head: now };
    if (!again.stands) return { is: again.unread === true ? "unread" : "base", why: again.why };
    if (message.is === "unread") return message;
    let end: MergeEnd<W> = { is: "merged" };
    // The call reads the environment `gh` runs with before it starts, and a person can act in that wait, so the look is asked again with nothing awaited between it and the start.
    const late = await underLook(cli, () => inTheWay() ?? begins(), (looks) => mergePullRequest(looks, url, method, head, message.message).catch((error: unknown) => void (end = { is: "refused", error })));
    return late === null ? end : { is: "in-the-way", by: late };
  };
  return (await inFreeWorktree(worktree, act)) ?? { is: "busy" };
}
