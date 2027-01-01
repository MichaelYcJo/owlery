// Which writes of the daemon on GitHub are under way for each work item, and
// which work items a person is taking away, a subject of the daemon (#2218).
// The writes are the merge of the work item's pull request, by the watch or by
// a press of "Merge", the opening of one, by the chain's stage or by a press of
// "Open pull request", and the push that goes before that opening. A person
// takes a work item away with a delete, with an archive, or with the removal
// of its repository, which `release-removal.ts` holds.
//
// From the press of such an act to its answer none of these writes starts
// (`held`), also while the act waits for its turn or for a session to end. A
// caller asks for its write with `begins` in the step that starts the process
// (`write-look.ts`), which looks and notes the write at once, so no act falls
// between the two. A merge and an opening cannot be taken back, so an act
// pressed while one is under way is refused before it ends or deletes
// anything (`asked`, and `release-removal.ts#ReleaseRemovals.removal`). A push
// refuses none: a branch on the remote can be deleted there, and its act's
// answer names that branch (`asked`, `leaves`). A push that lands takes its
// commits off what a delete would lose, so the act is given the push too, and
// that alone refuses no delete (`daemon-work-items.ts#WorkItemsSubject.lossToRemove`). A note ends once what became of
// the write is stored (`over`), and each call of `gh` it waits for ends at
// `github.ts#GITHUB_LIMIT_MS`, so no act stays refused over one that hangs.
//
// An act can still be refused on a ground of its own. So a pending act is no
// reason for `daemon-work-items.ts#WorkItemsSubject.whyNoRun`, which would stop
// the work item's chain over it: the chain's stage waits for the act's answer
// instead (`settled`) and goes on where the work item stayed. The module starts
// no process and writes no store.
import type { ReleaseRemovals } from "./release-removal";
import type { Held } from "./repositories";

/** An act of a person's that takes one work item away. */
export type TakesAway = "delete" | "archive";

/** Which part of the daemon a write is of. Each has one at a time in a work item. */
export type WriteBy = "watch" | "merge press" | "stage" | "open press";

/** A push of a work item's head: the branch and the remote it goes to, and the commit the clone held that remote's branch at before the push, or null where it held none. */
export interface BegunPush {
  branch: string;
  remote: string;
  before: string | null;
}

/** A write of a work item's: the merge of its pull request, the opening of one, or the push of its head before that. */
export type ItemWrite = { is: "merge"; number: number; base: string } | { is: "open" } | ({ is: "push" } & BegunPush);

const ACTS = { removal: { done: "removed", button: "Remove" }, delete: { done: "deleted", button: "Delete" }, archive: { done: "archived", button: "Archive" } } as const;

/** What an act is refused with while a merge or an opening is under way for the work item: what Owlery does right now, that nothing was changed, and what the person does. */
export function writingSays(title: string, write: Exclude<ItemWrite, { is: "push" }>, act: keyof typeof ACTS): string {
  const does = write.is === "merge" ? `merging pull request #${String(write.number)} of "${title}" into ${write.base}` : `opening the pull request of "${title}"`;
  return `Owlery is ${does} right now, which cannot be taken back, so nothing was ${ACTS[act].done}. That takes seconds, or a few minutes at most where GitHub does not answer. Press "${ACTS[act].button}" again then.`;
}

/** What the answer of an act says of a push that had begun when the person pressed it: the branch that can stand on the remote, with no pull request. */
export function pushedSays(title: string, { branch, remote }: Pick<BegunPush, "branch" | "remote">): string {
  return `Owlery had begun to push "${title}" to the branch ${branch} on ${remote}, so that branch can stand there now. Owlery has opened no pull request for that push. Delete the branch there if you do not want it.`;
}

/** What the subject reads of the daemon, each by name. */
export interface WorkItemWritesUses {
  workItem: (id: number) => Held | undefined;
  /** Why nothing starts in the work item now, or null (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: (id: number) => string | null;
  /** The removals of a repository, which a merge and an opening exclude (`release-removal.ts`). */
  removals: Pick<ReleaseRemovals, "stands" | "write" | "ended">;
}

/** The acts asked for a work item and not answered yet, and the end of the last of them. */
interface Pending {
  acts: TakesAway[];
  ended: Promise<void>;
  end: () => void;
}

export class WorkItemWrites {
  /** What a person asked for and was not answered yet, by the work item's id. */
  private readonly pending = new Map<number, Pending>();
  /** The writes under way, by the work item's id and by whose each is, with what ends the note a removal of the repository reads. */
  private readonly writing = new Map<number, Map<WriteBy, { write: ItemWrite; end: () => void }>>();

  constructor(private readonly uses: WorkItemWritesUses) {}

  /** Why no write of the work item's pull request starts now, or null where one may: nothing starts in the work item, or a person asked for its delete, its archive or the removal of its repository and was not answered yet. */
  held(id: number): string | null {
    const gone = this.uses.whyNoRun(id);
    if (gone !== null) return gone;
    const act = this.pending.get(id)?.acts[0];
    if (act !== undefined) return `work item ${String(id)} is being ${ACTS[act].done}`;
    const repositoryId = this.uses.workItem(id)?.repository.id;
    return repositoryId !== undefined && this.uses.removals.stands(repositoryId) ? null : `the repository of work item ${String(id)} is being removed`;
  }

  /** Notes a write of the work item that starts in this step, in the place of the one `by` had before it, and gives null; or gives why it may not start (`held`), with nothing noted. */
  begins(id: number, by: WriteBy, write: ItemWrite): string | null {
    const why = this.held(id);
    if (why !== null) return why;
    const { repository, item } = this.uses.workItem(id) as Held;
    this.over(id, by);
    const end = write.is === "push" ? null : this.uses.removals.write(repository.id, writingSays(item.title, write, "removal"));
    const notes = this.writing.get(id) ?? new Map<WriteBy, { write: ItemWrite; end: () => void }>();
    this.writing.set(id, notes.set(by, { write, end: end ?? (() => undefined) }));
    return null;
  }

  /** Ends the note of the write `by` had of the work item, once what became of it is stored, or does nothing where it had none. */
  over(id: number, by: WriteBy): void {
    const notes = this.writing.get(id);
    notes?.get(by)?.end();
    notes?.delete(by);
    if (notes?.size === 0) this.writing.delete(id);
  }

  /** Notes, at its press, an act that takes the work item away, and gives what ends the note once the person was answered, what that answer adds of a push that had begun, or null, and that push (`pushOf`). It throws the refusal while a merge or an opening is under way. */
  asked(id: number, act: TakesAway): { ends: () => void; pushed: string | null; push: BegunPush | null } {
    const title = this.uses.workItem(id)?.item.title ?? "";
    for (const { write } of this.writing.get(id)?.values() ?? []) if (write.is !== "push") throw new Error(writingSays(title, write, act));
    let end = (): void => undefined;
    const ended = new Promise<void>((resolve) => (end = resolve));
    const pending = this.pending.get(id) ?? { acts: [], ended, end };
    pending.acts.push(act);
    this.pending.set(id, pending);
    const ends = (): void => {
      pending.acts.splice(pending.acts.indexOf(act), 1);
      if (pending.acts.length > 0) return;
      this.pending.delete(id);
      pending.end();
    };
    return { ends, pushed: this.pushed(id), push: this.pushOf(id) };
  }

  /** What the answer of a removal of the repository, pressed now, says of each of its work items whose push had begun, a sentence each. */
  leaves(repositoryId: number): string[] {
    return [...this.writing.keys()].flatMap((id) => (this.uses.workItem(id)?.repository.id === repositoryId ? (this.pushed(id) ?? []) : []));
  }

  /** The push of the work item's head that had begun, and that no opening followed yet, as an act pressed now finds it: the first where the stage and a press each had one, or null. */
  pushOf(id: number): BegunPush | null {
    for (const { write } of this.writing.get(id)?.values() ?? []) if (write.is === "push") return write;
    return null;
  }

  /** Resolves once no delete, no archive and no removal of its repository stands unanswered for the work item, at once where none does. */
  async settled(id: number): Promise<void> {
    const repositoryId = this.uses.workItem(id)?.repository.id;
    for (;;) {
      const waits = this.pending.get(id)?.ended ?? (repositoryId === undefined ? null : this.uses.removals.ended(repositoryId));
      if (waits === null) return;
      await waits;
    }
  }

  /** What an act pressed now says of a push that had begun, or null: no push had, or the work item has an open pull request, whose branch it went to. */
  private pushed(id: number): string | null {
    const item = this.uses.workItem(id)?.item;
    if (item === undefined || item.pullRequest?.state === "open") return null;
    const push = this.pushOf(id);
    return push === null ? null : pushedSays(item.title, push);
  }
}
