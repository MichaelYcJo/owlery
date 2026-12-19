// The bring-up of a work item's branch to its base, one subject of the daemon
// (`frame/design.md` *Scope* item 3 of #683): at a read of the watch whose
// merge is owed on every other condition and held on the base's tip
// (`chain/pull-request.ts#mergeOwed`), inside that read's turn of the base
// (`merge-turns.ts`), it fetches the base through the daemon's keeper of
// fetches where the base is a remote's branch, asks whether the branch's head
// lacks the commit the clone's ref of the base then holds, and asks git
// whether that commit merges into the head with no conflict
// (`merge-tree.ts#testMerge`). What that owes, and the sentence the pull
// request carries meanwhile, is `base-bring-up.ts#bringUpOf`'s. Where it owes
// the merge, it starts the work item's chain, whose run merges that commit
// into the branch first (`daemon-chain-start.ts#ChainStartSubject.startBringUp`),
// and it keeps in memory the head and the commit of each such start, so a
// merge that did not go through is not tried again at them. It writes
// nothing to the branch, the worktree or the store itself. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the acts of
// other subjects it calls (`BringUpUses`).
import { type BringUp, bringUpOf } from "./base-bring-up";
import { commitNamed, holdsCommit } from "./commit-reads";
import { type MergeTest, testMerge } from "./merge-tree";
import type { StoredRepository, StoredWorkItem } from "./repositories";
import { type TakenBase, fetchForHold } from "./take-base";
import { type BaseFetches, baseRef } from "./worktree-bases";

/** The acts of other subjects the bring-up calls, each by name. */
export interface BringUpUses {
  /** The daemon's keeper of the fetches of bases, through which a remote's base is fetched (`take-base.ts#fetchForHold`). */
  fetches: Pick<BaseFetches, "fetch">;
  /** Starts the work item's chain for the merge of the base at the commit given, and gives the promise of the run's end, or throws why it did not start (`daemon-chain-start.ts#ChainStartSubject.startBringUp`). */
  start: (workItemId: number, base: TakenBase) => Promise<{ ended: Promise<void> }>;
}

/** A start of the chain for a merge of the base: the branch's head and the base's commit it was made at. */
interface Tried {
  head: string;
  commit: string;
}

export class BringUpSubject {
  private readonly fetches: BringUpUses["fetches"];
  private readonly start: BringUpUses["start"];
  // The start of a chain for the merge of the base each work item had last, by its id, which the daemon keeps in memory alone: a later read at the same head and the same commit of the base finds the merge not gone through, since the merge would have moved the head, and starts nothing (`frame/design.md` H2's seventh case of #683). A person's start of the chain forgets it (`personStarted`).
  private readonly tried = new Map<number, Tried>();

  constructor(uses: BringUpUses) {
    this.fetches = uses.fetches;
    this.start = uses.start;
  }

  /**
   * What a merge of the work item held on the base's tip owes, and the
   * sentence its pull request carries meanwhile (`base-bring-up.ts#bringUpOf`),
   * `base` as GitHub names it and `tipSays` the tip's sentence, at the
   * branch's head `head`: the work item's stored base
   * is read as `worktree-bases.ts#baseRef` reads it, a local branch is left
   * as it stands, a remote's branch is fetched, and where the head lacks the
   * commit its ref then holds, the merge of that commit into the head is
   * tested in the work item's worktree. A read of git that fails gives the
   * test no answer, with git's words. Where git can merge it, the work
   * item's chain starts for the merge of that commit, under the stored name
   * of the base, and the pull request carries the tip's sentence; where the
   * start is refused, nothing is merged and it carries the start's sentence.
   * Where a start was made at the same head and the same commit and no
   * person's start of the chain came after it, nothing starts, and the pull
   * request carries the tip's sentence alone.
   */
  async onTip({ repository, item }: { repository: Pick<StoredRepository, "folder">; item: Pick<StoredWorkItem, "id" | "baseBranch" | "worktree"> }, head: string, base: string, tipSays: string): Promise<BringUp> {
    const stored = item.baseBranch;
    if (stored === null) return { merges: false, held: tipSays };
    const ref = await baseRef(repository.folder, stored);
    const local = ref === `refs/heads/${stored}`;
    const fetchFailed = local ? null : ref === null ? `the clone has no branch ${stored}` : await fetchForHold(this.fetches, repository.folder, stored, ref);
    let lacks = false;
    let test: MergeTest | null = null;
    let commit: string | null = null;
    if (!local && fetchFailed === null && ref !== null) {
      try {
        commit = await commitNamed(repository.folder, ref);
        if (commit === null) throw new Error(`git names no commit at ${stored}`);
        lacks = !(await holdsCommit(item.worktree, head, commit));
        if (lacks) test = await testMerge(item.worktree, head, commit);
      } catch (error) {
        test = { merges: null, why: error instanceof Error ? error.message : String(error) };
      }
    }
    const owed = bringUpOf({ base, tipSays, local, fetchFailed, lacks, test });
    if (!owed.merges || commit === null) return owed;
    const tried = this.tried.get(item.id);
    if (tried !== undefined && tried.head === head && tried.commit === commit) return { merges: false, held: tipSays };
    try {
      await this.start(item.id, { name: stored, commit });
    } catch (error) {
      return { merges: false, held: error instanceof Error ? error.message : String(error) };
    }
    this.tried.set(item.id, { head, commit });
    return owed;
  }

  /** Forgets the start of the chain for a merge of the base the work item had, at a person's start of its chain (`daemon-chain-start.ts#ChainStartSubject.beginChain`), so the next read tries the merge again. */
  personStarted(workItemId: number): void {
    this.tried.delete(workItemId);
  }
}
