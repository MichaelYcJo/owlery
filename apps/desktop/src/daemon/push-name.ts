// The branch of the remote a push of a work item's branch goes to, which the
// sending of a cleared head (`pull-request-send.ts#sendHead`) and the person's
// push from the Changes tab (`hand-push.ts#pushWorkItem`) both read before they
// push, so the commits of one work item reach one branch whichever of Owlery's
// pushes sends them (#1509). The branch is the one the local branch's upstream
// names on the remote the daemon pushes to, read from git as the look reads it
// (`pull-request-find.ts#pushedTo`), or the one that bears a name the branch
// bore before a rename in git, where `gh` lists exactly one open pull
// request of this repository with it as its head, and otherwise the branch of
// the local branch's own name. The name the upstream gives is told beside it,
// since a pull request opened from that branch may have merged, and the sending
// asks for the merged ones of both names before it opens one (#1899). A name
// the upstream still gives though the clone pruned its remote-tracking branch
// is told apart (`PushName.pruned`), since the push and the open pull requests
// pass over it, and the sending asks for its merged ones alone (#1953).
import { type GitHubCli, type Listed, openPullRequests } from "./github";
import type { PrunedName } from "./merged-of-branch";
import { type Earlier, branchRefs, pushedTo } from "./pull-request-find";
import { directoryFromTop } from "./record-source";

/** Where a push of a work item's branch goes: the branch of the remote, the one the upstream names or a name the branch bore before (`pull-request-find.ts#pushedTo`), which is the local name where neither gives another, the name a pruned upstream still gives, or null where it gives none (`pull-request-find.ts#BranchRefs.pruned`), and the open pull requests `gh` listed with the branch as their head before the push, or null where nothing was listed of that branch. */
export interface PushName {
  name: string;
  upstream: string;
  pruned: PrunedName | null;
  listed: Listed[] | null;
}

/** Git could not be read for the branch's refs, so no branch to push to can be told, and the local name would make a second branch. Its message is the second half of the sentence the sending fails with; `line` is git's first line that is not empty, or null where it printed none. */
export class UpstreamUnread extends Error {
  constructor(readonly line: string | null) {
    super(`Owlery could not read the branch's upstream, so it pushes nothing${line === null ? "" : `: ${line}`}`);
    this.name = "UpstreamUnread";
  }
}

/** `gh` could not list the open pull requests of the branch the push would go to, `upstream`. Its message is what the call threw, the second half of a sentence. */
export class UpstreamUnlisted extends Error {
  constructor(
    readonly upstream: string,
    why: string,
  ) {
    super(why);
    this.name = "UpstreamUnlisted";
  }
}

/**
 * The branch of the remote a push of the work item's branch `branch` goes to,
 * read before the push, which can write the upstream it reads. It reads the
 * branch the upstream names (`pull-request-find.ts#pushedTo`), which gives the
 * local name for an upstream of another name that stands on another remote, or
 * whose remote-tracking branch does not hold the work item's records, as a
 * branch the work item's branch was cut from, or the name the branch bore
 * before a rename in git where the remote holds it under that one. Where that
 * branch is another
 * name, it lists the open pull requests with it as their head through `gh`,
 * which `cli` gives at that call and at no other, and takes it only where
 * exactly one of them is not a fork's: a branch the person deleted on GitHub
 * may still be the upstream (#1473, round 1), and a branch with several pull
 * requests holds none that is the work item's alone. Otherwise it gives the
 * local name. It lists nothing of a name a pruned upstream gives, and tells it
 * with the work item's directory beside whichever branch it gives. It throws `UpstreamUnread` where git cannot be read for the
 * branch's refs, and `UpstreamUnlisted` where `cli` or the list throws.
 */
export async function pushName(given: { worktree: string; branch: string; baseBranch: string | null; earlier: Earlier; cli: () => GitHubCli }): Promise<PushName> {
  const { worktree, branch, baseBranch, earlier } = given;
  const directory = directoryFromTop({ worktree, branch });
  let upstream: string;
  let pruned: PrunedName | null;
  try {
    const refs = await branchRefs(worktree, [{ branch, baseBranch, directory, earlier }]);
    upstream = pushedTo(branch, refs, baseBranch);
    const name = refs.pruned.get(branch);
    pruned = name === undefined || directory === null ? null : { name, directory };
  } catch (error) {
    const line = (error instanceof Error ? error.message : String(error)).split("\n").find((each) => each.trim() !== "");
    throw new UpstreamUnread(line === undefined ? null : line.trim());
  }
  if (upstream === branch) return { name: branch, upstream, pruned, listed: null };
  let there: Listed[];
  try {
    there = await openPullRequests(given.cli(), upstream);
  } catch (error) {
    throw new UpstreamUnlisted(upstream, error instanceof Error ? error.message : String(error));
  }
  return there.filter((each) => !each.fromFork).length === 1 ? { name: upstream, upstream, pruned, listed: there } : { name: branch, upstream, pruned, listed: null };
}
