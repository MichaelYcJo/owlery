// Which writes of the daemon on GitHub are under way in each repository and
// which repositories a person is removing, a subject of the daemon (#2194):
// the two exclude each other. The
// writes of a release are those of its opening, of issues it takes on, of its
// settle and of its close. The publish of a draft release is none of them,
// since it is the person's own press (`daemon-publish-draft.ts`). A
// write of a release starts only while the daemon keeps the repository and no
// removal of it has begun, which is looked at with nothing awaited between the
// look and the start (`stands`, and `github.ts#GitHubCli.starts` for a `git`
// or a `gh` whose environment is read before it starts). A merge of the
// release's or of its settle's pull request, and the making and push of the
// tag as one write, cannot be taken back and can wait between the look and the
// start, the tag for a signature, so each is noted here from its look to its end
// (`begins`), and a removal pressed meanwhile is refused before it ends or
// deletes anything (`removal`). Each of the processes such a write waits for
// has a limit, a merge and a push that of `github.ts#GITHUB_LIMIT_MS` and a
// signature that of `bounded-git.ts#COMMIT_LIMIT_MS`, so no removal stays
// refused over one that hangs. A repository whose removal is refused on a
// ground of its own is written to again.
//
// The merge of a work item's pull request and the opening of one exclude a
// removal of the repository the same way (`write`, #2218). Which work item
// each is of, and the acts that take one work item away, stand in
// `work-item-writes.ts`.
//
// What a removal's answer says of each release it leaves stands here too
// (`leftSays`). The module starts no process and reads no store.
import { type Release, releaseMilestoneTitle, releaseTag } from "../shared/protocol-release";
import { askedBefore } from "./merge-end";

/** The write of a release that was not started, since what it was judged on stood no more. A read of a close it ends keeps nothing. */
export class ReleaseLeft extends Error {}

/** A write of a release that cannot be taken back: the merge of its pull request, the merge of its settle's, and the making and push of its tag. */
export type FinalWrite = "merge" | "settle" | "tag";

/** What the refusal of a removal says of a write under way: which release, what Owlery does with it, and what the person does. */
export function underWaySays({ version, branch, defaultBranch }: Pick<Release, "version" | "branch" | "defaultBranch">, does: FinalWrite): string {
  const says = does === "merge" ? `merging release ${version} into ${defaultBranch}` : does === "settle" ? `merging the pull request that settles release ${version} into ${branch}` : `tagging release ${version}`;
  return `Owlery is ${says} right now, which cannot be taken back, so nothing was removed. That takes seconds, or ten minutes at most where GitHub or your signing program does not answer. Press "Remove" again then.`;
}

/**
 * What a removal says of a release it leaves that has not closed, by what the
 * daemon last read of it, and what the person does to publish it or to stop
 * it. `mayMerge` says that this daemon asked GitHub for the release's merge
 * and that no read has said it is over. The stored sentence of such a merge
 * says so too of one an earlier daemon asked for
 * (`merge-end.ts#askedBefore`). It may also be of a merge of the release's
 * settle, so the answer does not say what Owlery asked. A pull request that
 * was read closed merges no more, whatever was asked before.
 */
export function leftSays({ version, branch, defaultBranch, state, close }: Pick<Release, "version" | "branch" | "defaultBranch" | "state" | "close">, mayMerge: boolean): string {
  const tag = releaseTag(version);
  const pull = close?.pullRequest ?? null;
  const merged = close?.mergeCommit ?? null;
  if (merged !== null) return `Release ${version} is merged into ${defaultBranch}, and Owlery does not tag it any more. To publish it, put the tag ${tag} on the commit ${merged} and push the tag, unless it is there already.`;
  if (pull !== null && close?.liftedBy === "release") return `Owlery does not merge or tag release ${version} any more. Its pull request #${String(pull.number)} into ${defaultBranch} was closed without a merge: ${pull.url}. To publish the release, reopen it and merge it there, and push the tag ${tag} on its merge commit.`;
  if (pull !== null && (mayMerge || askedBefore(close?.says ?? ""))) return `Owlery does not know whether GitHub merged release ${version} into ${defaultBranch}. Look at its pull request: ${pull.url}. If it is merged, publish the release by pushing the tag ${tag} on its merge commit. If it is still open, GitHub may merge it later: close it there to stop that. Owlery does not tag the release any more.`;
  if (pull !== null) return `Owlery does not merge or tag release ${version} any more. Its pull request #${String(pull.number)} into ${defaultBranch} stays on GitHub: ${pull.url}. To publish the release, merge it there and push the tag ${tag} on its merge commit.`;
  if (state === "opening") return `Owlery does not go on opening release ${version}. What it has made for it so far stays on GitHub: look there for the branch ${branch} and the milestone "${releaseMilestoneTitle(version)}".`;
  return `Owlery does not settle or close release ${version} any more. Its branch ${branch} stays on GitHub, with any pull request that is open into it. To publish the release, merge the branch into ${defaultBranch} and push the tag ${tag} on the merge commit.`;
}

export class ReleaseRemovals {
  /** How many removals of each repository are asked for and have not ended, by its id, and the end of the last of them. */
  private readonly removing = new Map<number, { asked: number; ended: Promise<void>; end: () => void }>();
  /** The refusal each write under way that cannot be taken back gives a removal, by the id of its repository. */
  private readonly writing = new Map<number, Set<{ says: string }>>();

  /** `kept` says whether the daemon keeps a repository of that id. */
  constructor(private readonly kept: (repositoryId: number) => boolean) {}

  /** Whether a write for a release or a work item of the repository may start now: the daemon keeps the repository, and no removal of it has begun. */
  stands(repositoryId: number): boolean {
    return this.kept(repositoryId) && !this.removing.has(repositoryId);
  }

  /** Notes that a write that cannot be taken back begins, and gives what ends the note, or null where none may start (`stands`). */
  begins(release: Pick<Release, "repositoryId" | "version" | "branch" | "defaultBranch">, does: FinalWrite): (() => void) | null {
    return this.write(release.repositoryId, underWaySays(release, does));
  }

  /** `begins` for any write that cannot be taken back, with the sentence a removal pressed meanwhile is refused with. */
  write(repositoryId: number, says: string): (() => void) | null {
    if (!this.stands(repositoryId)) return null;
    const write = { says };
    const writing = this.writing.get(repositoryId) ?? new Set();
    this.writing.set(repositoryId, writing.add(write));
    return () => {
      writing.delete(write);
      if (writing.size === 0 && this.writing.get(repositoryId) === writing) this.writing.delete(repositoryId);
    };
  }

  /** Begins a removal of the repository, at the press, and gives what ends it once it was carried out or refused. It throws the refusal while a write of `write` is under way. */
  removal(repositoryId: number): () => void {
    const [write] = this.writing.get(repositoryId) ?? [];
    if (write !== undefined) throw new Error(write.says);
    let end = (): void => undefined;
    const ended = new Promise<void>((resolve) => (end = resolve));
    const removing = this.removing.get(repositoryId) ?? { asked: 0, ended, end };
    removing.asked++;
    this.removing.set(repositoryId, removing);
    return () => {
      removing.asked--;
      if (removing.asked > 0) return;
      this.removing.delete(repositoryId);
      removing.end();
    };
  }

  /** The end of every removal of the repository that is asked for now, or null where none is. */
  ended(repositoryId: number): Promise<void> | null {
    return this.removing.get(repositoryId)?.ended ?? null;
  }
}
