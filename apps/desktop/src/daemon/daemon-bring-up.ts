// The bring-up of a work item's branch to its base, one subject of the daemon
// (`frame/design.md` *Scope* item 3 of #683): at a read of the watch whose
// merge is owed on every other condition and held on the base's tip
// (`chain/pull-request.ts#mergeOwed`), inside that read's turn of the base
// (`merge-turns.ts`), it fetches the base through the daemon's keeper of
// fetches where the base is a remote's branch, asks whether the branch's head
// lacks the commit the clone's ref of the base then holds, and asks git
// whether that commit merges into the head with no conflict
// (`merge-tree.ts#testMerge`). What that owes, and the sentence the pull
// request carries meanwhile, is `base-bring-up.ts#bringUpOf`'s. It writes
// nothing to the branch, the worktree or the store. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the acts of
// other subjects it calls (`BringUpUses`).
import { type BringUp, bringUpOf } from "./base-bring-up";
import { commitNamed, holdsCommit } from "./commit-reads";
import { type MergeTest, testMerge } from "./merge-tree";
import type { StoredRepository, StoredWorkItem } from "./repositories";
import { fetchForHold } from "./take-base";
import { type BaseFetches, baseRef } from "./worktree-bases";

/** The acts of other subjects the bring-up calls, each by name. */
export interface BringUpUses {
  /** The daemon's keeper of the fetches of bases, through which a remote's base is fetched (`take-base.ts#fetchForHold`). */
  fetches: Pick<BaseFetches, "fetch">;
}

export class BringUpSubject {
  private readonly fetches: BringUpUses["fetches"];

  constructor(uses: BringUpUses) {
    this.fetches = uses.fetches;
  }

  /**
   * What a merge of the work item held on the base's tip owes, and the
   * sentence its pull request carries meanwhile (`base-bring-up.ts#bringUpOf`),
   * `base` as GitHub names it and `tipSays` the tip's sentence, at the
   * branch's head `head`: the work item's stored base
   * is read as `worktree-bases.ts#baseRef` reads it, a local branch is left
   * as it stands, a remote's branch is fetched, and where the head lacks the
   * commit its ref then holds, the merge of that commit into the head is
   * tested in the work item's worktree. Nothing is merged here: where git
   * can merge it, the pull request waits on the tip as before. A read of git
   * that fails gives the test no answer, with git's words.
   */
  async onTip({ repository, item }: { repository: Pick<StoredRepository, "folder">; item: Pick<StoredWorkItem, "baseBranch" | "worktree"> }, head: string, base: string, tipSays: string): Promise<BringUp> {
    const stored = item.baseBranch;
    if (stored === null) return { merges: false, held: tipSays };
    const ref = await baseRef(repository.folder, stored);
    const local = ref === `refs/heads/${stored}`;
    const fetchFailed = local ? null : ref === null ? `the clone has no branch ${stored}` : await fetchForHold(this.fetches, repository.folder, stored, ref);
    let lacks = false;
    let test: MergeTest | null = null;
    if (!local && fetchFailed === null && ref !== null) {
      try {
        const commit = await commitNamed(repository.folder, ref);
        if (commit === null) throw new Error(`git names no commit at ${stored}`);
        lacks = !(await holdsCommit(item.worktree, head, commit));
        if (lacks) test = await testMerge(item.worktree, head, commit);
      } catch (error) {
        test = { merges: null, why: error instanceof Error ? error.message : String(error) };
      }
    }
    return bringUpOf({ base, tipSays, local, fetchFailed, lacks, test });
  }
}
