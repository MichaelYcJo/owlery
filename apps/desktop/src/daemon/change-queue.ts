// The order of the daemon's changes of folders and branches, a subject of the
// daemon (#1981): the changes of one repository run one after another, in the
// order they were asked for, and wait for no change of another repository.
// One repository's changes share its branches, its main checkout and the
// folder its worktrees stand in, `<worktrees root>/<name of its folder>`
// (`worktrees.ts`). Two repositories whose folders bear one name share that
// folder, so an order is kept for each such name, read as a disk that ignores
// case reads it. What a step holds across repositories keeps its own turn:
// the choice of a block of ports (`port-claims.ts`) and git's writes of a
// `config` (`config-turns.ts`).
//
// A step names what it changes (`Changed`) as it is queued. The daemon knows
// the repository of an id and of a main checkout it keeps at once, and asks
// git for that of any other folder. A step asked for after such a folder's
// waits for that answer, since it can be a step of the same repository, and
// for nothing else of another repository's. The root (`daemon.ts#Daemon`)
// builds the queue of the changes, and its close waits for `ended`. The
// presses that open a release or hand its issues over stand in a queue of
// their own (`daemon-releases.ts`), since each waits for a change it asks for.
import { basename } from "node:path";
import { wholeFolder } from "./creation-checks";
import type { RepositoryStore } from "./repositories";

/** What a step changes, by what names its repository: a work item's or a repository's id as a client of any build sent it, a folder inside it as a creation names one, or the folder of its main checkout as the daemon holds it. */
export type Changed = { workItem: unknown } | { repository: unknown } | { folder: unknown } | { checkout: string };

/**
 * Queues a step behind every step of its repository queued before it, and
 * gives the promise of its end. `unread` is why the repository of the folder
 * a step named could not be read, or null: such a step waits in no order, so
 * it changes nothing and says why.
 */
export type QueueChange = (changed: Changed, step: (unread: Error | null) => Promise<void>) => Promise<void>;

/** What the queue reads of the daemon. */
export interface ChangeQueueUses {
  /** The repositories and their work items, which the root holds once it has loaded them. */
  store: () => Pick<RepositoryStore, "repositories" | "repository" | "workItem">;
  /** The main checkout of the repository a folder is inside, or why there is none (`worktree-repository.ts#repositoryOf`). */
  repositoryOf: (folder: string) => Promise<string>;
  /** Whether the daemon closed: a step whose turn comes after that starts nothing. */
  isClosed: () => boolean;
}

/** Where a step waits: the order of a name (`orderOf`), or none, where the daemon holds nothing of what it names or `unread` says why its repository could not be read. */
interface Place {
  order: string | null;
  unread: Error | null;
}

/** The name of a repository's folder as a disk that ignores case compares names. The upper case reads as one more names than such a disk does, as `ß` and `ss`, and those repositories then share an order they did not need. */
function orderOf(checkout: string): string {
  return basename(checkout).normalize("NFD").toUpperCase().normalize("NFD");
}

export class ChangeQueue {
  /** The end of the last step of each order that has not ended, and of each step in no order under a key of its own. */
  private readonly orders = new Map<string | symbol, Promise<void>>();
  /** Settles once every step asked for so far stands in its order: once `first` has ended and git has answered for each folder. It never rejects. */
  private placing: Promise<void> = Promise.resolve();
  /** How many steps asked for do not stand in their order yet, a step of no repository among them until it has ended. */
  private unplaced = 0;

  constructor(private readonly uses: ChangeQueueUses) {}

  /** Runs a step of no repository before every step queued after it, as the daemon's read of the archives' stores at its start, and gives the promise of its end. One that rejects holds back nothing. */
  first(step: () => Promise<void>): Promise<void> {
    const ran = this.placing.then(() => (this.uses.isClosed() ? undefined : step()));
    this.places(ran);
    return ran;
  }

  /** Queues a step in the order of what it changes (`QueueChange`). A step that rejects holds back nothing queued after it. A step whose turn comes after the daemon's close starts nothing, and its promise resolves. A step that names a work item or a repository the store does not hold waits in no order, and refuses by its own reads. */
  readonly queue: QueueChange = (changed, step) => {
    const place = this.placeOf(changed);
    // The step's own end is wrapped, so the steps after it wait for its place and not for its end.
    const placed = this.placing.then(async () => {
      const { order, unread } = await place;
      return { end: this.inOrder(order, () => step(unread)) };
    });
    this.places(placed);
    return placed.then(({ end }) => end);
  };

  /** What settles once every step queued so far has ended, or nothing where each has (`acts.ts`). */
  underWay(): Promise<void> | undefined {
    return this.unplaced === 0 && this.orders.size === 0 ? undefined : this.ended();
  }

  /** Has every step asked for later wait until this one stands in its order. */
  private places(placed: Promise<unknown>): void {
    this.unplaced += 1;
    const stands = (): void => void (this.unplaced -= 1);
    this.placing = placed.then(stands, stands);
  }

  /** Settles once every step queued before this call has ended or, after the daemon's close, was passed over. */
  async ended(): Promise<void> {
    await this.placing;
    await Promise.all(this.orders.values());
  }

  /** Runs a step once the last one of its order has ended, or at once in no order. An order whose last step has ended is forgotten. */
  private inOrder(order: string | null, step: () => Promise<void>): Promise<void> {
    const key = order ?? Symbol("no order");
    const ran = (this.orders.get(key) ?? Promise.resolve()).then(() => (this.uses.isClosed() ? undefined : step()));
    const end = ran
      .catch(() => undefined)
      .then(() => {
        if (this.orders.get(key) === end) this.orders.delete(key);
      });
    this.orders.set(key, end);
    return ran;
  }

  /** Where a step waits, by what it changes as the store holds it now. Git is asked only for a folder that is no main checkout the store holds, and never after the daemon's close. It never rejects. */
  private placeOf(changed: Changed): Place | Promise<Place> {
    const none: Place = { order: null, unread: null };
    if ("checkout" in changed) return { order: orderOf(changed.checkout), unread: null };
    const store = this.uses.store();
    if ("folder" in changed) {
      const { folder } = changed;
      if (store.repositories().some((repository) => repository.folder === folder)) return { order: orderOf(folder as string), unread: null };
      return this.uses.isClosed() ? none : this.placeInside(folder);
    }
    const id = "workItem" in changed ? changed.workItem : changed.repository;
    if (typeof id !== "number") return none;
    const repository = "workItem" in changed ? store.workItem(id)?.repository : store.repository(id);
    return repository === undefined ? none : { order: orderOf(repository.folder), unread: null };
  }

  /** Where a step waits that names a folder whose repository git is asked for. */
  private async placeInside(folder: unknown): Promise<Place> {
    try {
      return { order: orderOf(await this.uses.repositoryOf(wholeFolder(folder))), unread: null };
    } catch (error) {
      return { order: null, unread: error instanceof Error ? error : new Error(String(error)) };
    }
  }
}
