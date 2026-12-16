// The daemon's merges into one base go one at a time (`frame/design.md` H5 of
// #918). A merge the daemon asks of GitHub into a base, the watch's
// (`daemon-pull-request.ts#PullRequestSubject`) or a person's press of "Merge"
// (`daemon-merge-pull-request.ts`), takes a turn of that base and asks nothing
// of GitHub before every turn taken before it has ended, so the next merge
// reads the base's tip (`base-tip.ts`) after the merge before it, gone through
// or not. Where the merges of several work items into one base are owed in one
// turn of the watch, the watch takes their turns in `mergeOrder`, so the work
// item the daemon made first goes first. It calls nothing, stores nothing and
// reads no clock: each holder ends its own turn.

/** A turn of merges into one base: `ready` settles once every turn taken before it into that base has ended, and `end` ends it, once or more. */
export interface MergeTurn {
  /** The base the turn is of, as GitHub names it. */
  base: string;
  ready: Promise<void>;
  end: () => void;
}

/** The turns of the merges into each base of each repository, in the order they were taken. */
export class MergeTurns {
  // The end of the newest turn taken into each base, by the repository's folder and the base: the next turn starts once it settles.
  private readonly newest = new Map<string, Promise<void>>();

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
}

/** The work items whose merges are owed at once, each with its work item's id, in the order they take their turns: the lowest id, which the daemon made first, first. */
export function mergeOrder<T>(items: readonly T[], id: (item: T) => number): T[] {
  return [...items].sort((one, other) => id(one) - id(other));
}
