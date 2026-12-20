// Which release a work item belongs to (issue #1672, `frame/design.md` H3).
// The releases of a repository follow each other on one branch, so the base
// branch alone does not tell them apart: a work item belongs to the release
// of its repository on its base branch that opened last at or before the
// work item was made. The hand-over of an opening
// (`daemon-releases.ts#ReleasesSubject`), the release a frame stage's prompt
// is given (`daemon-releases.ts#ReleasesSubject.releaseOf`) and the close
// (`daemon-release-close.ts`) each read it here. It reads the releases the
// daemon keeps and the work item as the store keeps it, and nothing else.
import { type Release, ofRelease } from "../shared/protocol-release";
import type { StoredWorkItem } from "./repositories";

/** A work item as the rule reads it: its base branch, or null where it has none, and the daemon's clock at its creation, in milliseconds. */
export type MemberWorkItem = Pick<StoredWorkItem, "baseBranch" | "createdAt">;

/** Whether the release `one` opened after `other`: at a later clock reading, or at the same one with the higher id. */
function openedAfter(one: Release, other: Release): boolean {
  return one.openedAt > other.openedAt || (one.openedAt === other.openedAt && one.id > other.id);
}

/**
 * The release a work item of the repository `repositoryId` belongs to, or
 * null where it belongs to none (H3): of the releases of that repository
 * whose branch its base branch, read without a remote's name, is
 * (`protocol-release.ts#ofRelease`), and that opened at or before the work
 * item was made, the one that opened last, the higher id first where two
 * opened at one clock reading. A work item with no base branch, or made
 * before every such release opened, belongs to none, and a work item belongs
 * to one release at most.
 */
export function releaseOfWorkItem(releases: readonly Release[], repositoryId: number, item: MemberWorkItem): Release | null {
  let found: Release | null = null;
  for (const release of releases) {
    if (release.repositoryId !== repositoryId || release.openedAt > item.createdAt || !ofRelease(item.baseBranch, release.branch)) continue;
    if (found === null || openedAfter(release, found)) found = release;
  }
  return found;
}

/** The entries of `workItems` that belong to `release`, by `releaseOfWorkItem` over `releases`, in their order. */
export function membersOf<T extends { repository: { id: number }; item: MemberWorkItem }>(release: Release, releases: readonly Release[], workItems: readonly T[]): T[] {
  return workItems.filter(({ repository, item }) => releaseOfWorkItem(releases, repository.id, item)?.id === release.id);
}
