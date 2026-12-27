// What the daemon's clients were last told of why a person's hand act is held
// in each work item (`WorkItem.handHeld`), and whether it still holds. No event
// tells the daemon that a work item's folder went or came back, so its read of
// the counts asks here whether a client was told another reason than the one
// now (`daemon-reads.ts#ReadsSubject.readCommits`, #1225). A read the daemon
// refuses because the folder is gone asks here whether every client was told
// so (`daemon-reads.ts#ReadsSubject.tellGone`), since a folder that comes back
// before the next read of the counts would leave that read nothing to tell,
// and a window asks a refused read again only once a list says otherwise than
// it did at the ask. What is kept is what a list that was sent carried
// (`daemon-clients.ts`), and a work item composed for no list keeps nothing.
// It lives in memory alone: a daemon that starts tells each client at its
// hello.
import type { WorkItem } from "../shared/protocol-work-item";
import type { Held } from "./repositories";

/** A work item's id and reason, as a list carries them. */
type Listed = Pick<WorkItem, "id" | "handHeld">;

export class HeldTold {
  // The reasons told of each work item, by its id: more than one where a list that went to one client said another than the others were told.
  private readonly told = new Map<number, Set<string | null>>();

  /** `now` reads why a person's hand act is held in a work item now, or null where none is, with whether its folder stands read by `folderStands` where one is given, and from the disk otherwise. */
  constructor(private readonly now: (held: Held, folderStands?: (folder: string) => boolean) => string | null) {}

  /** Keeps what a list to every client carries, in place of all that was kept. */
  toEvery(workItems: readonly Listed[]): void {
    this.told.clear();
    this.toOne(workItems);
  }

  /** Keeps what a list to one client carries, beside what the others were told. */
  toOne(workItems: readonly Listed[]): void {
    for (const { id, handHeld = null } of workItems) this.told.set(id, (this.told.get(id) ?? new Set()).add(handHeld));
  }

  /** Whether a client was told another reason of the work item than the one now. A work item no list has carried yet is no change. */
  moved(held: Held): boolean {
    const told = this.told.get(held.item.id);
    if (told === undefined) return false;
    const now = this.now(held);
    return [...told].some((reason) => reason !== now);
  }

  /** Whether every client was told the reason that holds while the work item's folder is gone. It judges by what the lists carried and looks at no folder, so a list composed as the folder was back says no. A work item no list carries, as an archived one, has no client to tell, and is said. */
  saysGone(held: Held): boolean {
    const told = this.told.get(held.item.id);
    if (told === undefined) return true;
    const gone = this.now(held, () => false);
    return [...told].every((reason) => reason === gone);
  }
}
