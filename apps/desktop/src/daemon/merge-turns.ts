// The daemon's merges into one base go one at a time (`frame/design.md` H5 of
// #918). A merge the daemon asks of GitHub into a base, the watch's
// (`daemon-pull-request.ts#PullRequestSubject`) or a person's press of "Merge"
// (`daemon-merge-pull-request.ts`), takes a turn of that base and asks nothing
// of GitHub before every turn taken before it has ended, so the next merge
// reads the base's tip (`base-tip.ts`) after the merge before it, gone through
// or not. Where the merges of several work items into one base are owed in one
// turn of the watch, the watch takes their turns in `mergeOrder`, so the work
// item the daemon made first goes first. Each holder ends its own turn.
//
// A merge a person gave Owlery whose end no read has said (`merge-end.ts`)
// may still move the base's tip after its turn, so it holds every other such
// merge into its base until a read of its pull request answers (#1641's M5).
// A holder of a later turn makes that read itself, so the wait does not stand
// on the watch following that pull request, and where GitHub never answers for
// it, the wait ends once its work item is archived or deleted, or its pull
// request is stored merged or closed. The holds are in memory alone, and
// a person's press takes a turn and reads none. It calls nothing but the read
// it is given, stores nothing and reads no clock.

/** A turn of merges into one base: `ready` settles once every turn taken before it into that base has ended, and `end` ends it, once or more. */
export interface MergeTurn {
  /** The base the turn is of, as GitHub names it. */
  base: string;
  ready: Promise<void>;
  end: () => void;
}

/** A merge a person gave Owlery that Owlery asked for and whose end no read has said: the address of its pull request; `of`, what it merges, as a sentence names it; and, for a work item's, whether the store still shows the pull request as one that may be open, of a work item that is not archived. */
export interface UnreadMerge {
  url: string;
  of: string;
  stands?: () => boolean;
}

/** Why a merge into `base` waits for the end of the one given, in one sentence, with what ends the wait. */
export function unreadSays(base: string, { of, stands }: UnreadMerge): string {
  return `Owlery has not read what became of its merge of ${of} into ${base}, so it asks no other merge into ${base} until GitHub answers for that pull request${stands === undefined ? "" : " or that work item is archived"}.`;
}

/** The turns of the merges into each base of each repository, in the order they were taken. */
export class MergeTurns {
  // The end of the newest turn taken into each base, by the repository's folder and the base: the next turn starts once it settles.
  private readonly newest = new Map<string, Promise<void>>();
  // The merge into each base whose end no read has said, by the same key: one at most, since it holds each other delegated merge into that base.
  private readonly unread = new Map<string, UnreadMerge>();

  /** Takes the next turn of merges into `base` of the repository whose folder is `repository`, behind every turn of that base taken before it and not yet ended. */
  take(repository: string, base: string): MergeTurn {
    const key = JSON.stringify([repository, base]);
    const ready = this.newest.get(key) ?? Promise.resolve();
    let end = (): void => undefined;
    const ended = new Promise<void>((resolve) => {
      end = resolve;
    });
    const settles = ready.then(() => ended);
    this.newest.set(key, settles);
    void settles.then(() => {
      if (this.newest.get(key) === settles) this.newest.delete(key);
    });
    return { base, ready, end };
  }

  /** Holds the merges into `base` for one whose end the read after its call did not say, from within that merge's turn. */
  leaveUnread(repository: string, base: string, merge: UnreadMerge): void {
    this.unread.set(JSON.stringify([repository, base]), merge);
  }

  /** Notes that a read of the pull request answered, which ends the hold its merge left, and gives the base that hold was on, or null where it left none. */
  answered(url: string): string | null {
    for (const [key, merge] of this.unread) {
      if (merge.url !== url) continue;
      this.unread.delete(key);
      return (JSON.parse(key) as [string, string])[1];
    }
    return null;
  }

  /** The merge that holds the merges into `base`, or null, asked in a turn of that base before the turn reads the base's tip: where one does, `read` first reads its pull request, and an answer ends the hold, and so does a store that no longer shows it (`UnreadMerge.stands`). */
  async unreadInto(repository: string, base: string, read: (url: string) => Promise<unknown>): Promise<UnreadMerge | null> {
    const merge = this.unread.get(JSON.stringify([repository, base]));
    if (merge === undefined) return null;
    const stands = await read(merge.url).then(
      () => false,
      () => merge.stands?.() ?? true,
    );
    if (!stands) this.answered(merge.url);
    return stands ? merge : null;
  }
}

/** The work items whose merges are owed at once, each with its work item's id, in the order they take their turns: the lowest id, which the daemon made first, first. */
export function mergeOrder<T>(items: readonly T[], id: (item: T) => number): T[] {
  return [...items].sort((one, other) => id(one) - id(other));
}
