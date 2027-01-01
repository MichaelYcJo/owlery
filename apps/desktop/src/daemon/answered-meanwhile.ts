// What the person did to a work item after they asked for an act on it that
// waits, and got an answer for: an archive that keeps the folder, and the
// restore of such a one. Neither waits behind an act that is under way in the
// repository, so each can be answered between the press of a delete, an
// archive that removes the folder or a removal of the repository and the
// moment that act holds the work item. The rule stands here once: such an act
// does not undo what was answered meanwhile. It asks `since` at its press and
// what that gave for each work item before it takes it away, and refuses
// where that names an act. Every other archive and restore takes the same
// order as those acts, so one that is asked for after the press is answered
// after it too.

/** What was answered: that the work item is archived, or that it is restored. */
export type Answered = "archived" | "restored";

/** The archives that keep the folder, and the restores of such a one, as the daemon answered them. */
export class AnsweredMeanwhile {
  private count = 0;
  private readonly last = new Map<number, { at: number; what: Answered }>();

  /** Notes that the person was answered that the work item is archived with its folder kept, or restored from such an archive. */
  note(workItemId: number, what: Answered): void {
    this.last.set(workItemId, { at: ++this.count, what });
  }

  /** From now on: what the person was last answered of a work item since, or null where nothing. */
  since(): (workItemId: number) => Answered | null {
    const from = this.count;
    return (workItemId) => {
      const last = this.last.get(workItemId);
      return last === undefined || last.at <= from ? null : last.what;
    };
  }

  /** Forgets the work items given, which the daemon keeps no longer. */
  drop(workItemIds: Iterable<number>): void {
    for (const id of workItemIds) this.last.delete(id);
  }
}

/** What an act that waited is refused with for what was answered meanwhile: which act it is, by its noun with what it is of, and what the refusal left. */
export function answeredSays(what: Answered, act: string, left: string): string {
  return `The work item was ${what} since you asked for ${act}, so ${left}.`;
}
