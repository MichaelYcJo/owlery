// The base a work item's branch takes once the work it is built after has
// merged (#917, `frame/design.md` Scope item 7): the fetch that brings the
// clone's ref of a remote's base up before the hold reads whether it holds a
// merge commit (`fetchForHold`), asked once for a read of the hold and only
// for a commit the base does not hold (`baseHoldsRead`), and the merge of the base, as the hold read
// it, into the work item's branch in one commit of its own, which a merge in
// conflict takes back (`mergeBase`). The hold's subject
// (`daemon-prerequisites.ts#PrerequisitesSubject`) asks for the fetch, and the
// chain's run (`daemon-chain-run.ts#ChainRunSubject.runChain`) for the merge,
// in the worktree's turn. Nothing here pushes.
import { ChainStop } from "./chain/says";
import { holdsCommit, worktreeHead } from "./commit-reads";
import type { BaseFetches } from "./worktree-bases";
import { gitIn } from "./worktree-git";
import { type CommitBounds, commitRunner, underWay, whyNoCommit } from "./worktree-stands";

/** The base a branch takes: its name, as the work item stores it, and the commit its ref held when the hold read it. */
export interface TakenBase {
  name: string;
  commit: string;
}

/**
 * Brings the clone's ref of a base up to its remote before the hold reads
 * whether it holds a merge commit: a remote's branch is asked of its remote
 * through the daemon's keeper of fetches, whatever an earlier fetch gave, and
 * a local branch, which Owlery does not move, asks nothing. `ref` is the ref
 * `worktree-bases.ts#baseRef` read the name as. Gives why the ref was not
 * brought up, git's reason where the fetch failed, or null where it was, or
 * where the base is a local branch.
 */
export async function fetchForHold(fetches: Pick<BaseFetches, "fetch">, repo: string, base: string, ref: string): Promise<string | null> {
  if (ref === `refs/heads/${base}`) return null;
  try {
    return (await fetches.fetch(repo, base, { reuse: false })).failure;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

/** One read of whether a base holds merge commits: `holds` asks git, and `fetchFailed` gives why the one fetch the read asked for failed, or null where it asked none or it did not fail. */
export interface BaseHoldsRead {
  holds: (commit: string) => Promise<boolean>;
  fetchFailed: () => Promise<string | null>;
}

/**
 * One read of whether the base, at the ref `ref` the name `base` is read as,
 * holds merge commits, for one read of the hold. A commit the ref holds is
 * answered with no fetch. For the first commit it does not hold, the base is
 * fetched (`fetchForHold`), and every later one of the read waits for that one
 * fetch, and each is asked again once it ended. False where git cannot say.
 */
export function baseHoldsRead(fetches: Pick<BaseFetches, "fetch">, repo: string, base: string, ref: string): BaseHoldsRead {
  let fetched: Promise<string | null> | undefined;
  const asked = (commit: string): Promise<boolean> => holdsCommit(repo, ref, commit).catch(() => false);
  return {
    holds: async (commit) => {
      if (await asked(commit)) return true;
      fetched ??= fetchForHold(fetches, repo, base, ref);
      await fetched;
      return asked(commit);
    },
    fetchFailed: () => fetched ?? Promise.resolve(null),
  };
}

/** The subject of the commit that merges the base into a work item's branch. */
function takenSubject(base: string, branch: string): string {
  return `Merge branch '${base}' into ${branch}`;
}

/** The sentence of a merge of the base that stopped in conflict, which `mergeBase` took back. */
function conflictSays(base: string, paths: readonly string[]): string {
  return `Owlery took back its merge of \`${base}\` into the branch, which stopped in conflict at ${paths.map((path) => `\`${path}\``).join(", ")}, so the branch stands as it did before; a start of the chain tries the merge again`;
}

/**
 * Merges the base, at the commit given, into the work item's branch in one
 * commit of its own, `--no-ff`, with `takenSubject` as its first paragraph
 * and the trailers as the lines of its second, in the worktree given, which
 * stands on that branch. Git runs with the person's identity and the
 * repository's hooks, under `bounds`, as `worktree-stands.ts#commitRunner`
 * states, and nothing is pushed. Before the merge it throws the reason
 * `worktree-stands.ts#whyNoCommit` gives, with nothing merged. Where git stops
 * in conflict, the merge is taken back with `git merge --abort`, and it throws
 * a `ChainStop` with `conflictSays`, naming the paths git left unmerged; where
 * git fails otherwise, a merge under way is taken back the same way, and it
 * throws one with git's words. A merge commit that stands once git ended, as
 * one whose hook after the commit the bounds ended, is given as made, and the
 * merge git still noted as under way beside it is forgotten with
 * `git merge --quit`, since `--abort` would take the commit back.
 */
export async function mergeBase(worktree: string, branch: string, base: TakenBase, trailers: readonly [string, ...string[]], bounds: CommitBounds = {}): Promise<void> {
  const why = await whyNoCommit(worktree, branch);
  if (why !== null) throw new Error(why);
  const before = await worktreeHead(worktree);
  const merged = await commitRunner(bounds)(worktree, ["merge", "--no-ff", "--no-edit", "-m", takenSubject(base.name, branch), "-m", trailers.join("\n"), base.commit]);
  if (merged.code === 0 && merged.ended === null) return;
  const head = await worktreeHead(worktree);
  if (head !== before && (await holdsCommit(worktree, head, base.commit))) {
    // Git notes the merge as under way until its hooks after the commit end, so one ended there leaves that note beside the commit: it is forgotten, and the index and the files stay.
    if ((await underWay(worktree)) === "a merge") await gitIn(worktree, ["merge", "--quit"]);
    return;
  }
  const unmerged = (await gitIn(worktree, ["diff", "--name-only", "--diff-filter=U"])).printed;
  if ((await underWay(worktree)) === "a merge") await gitIn(worktree, ["merge", "--abort"]);
  if (unmerged.length > 0) throw new ChainStop(conflictSays(base.name, unmerged));
  throw new ChainStop(`Owlery's merge of \`${base.name}\` into the branch failed: ${merged.ended ?? (merged.said || `git merge exited with ${String(merged.code)}`)}`);
}
