// The draft releases of the repositories, one subject of the daemon: when the
// daemon reads each repository's drafts through the person's `gh`
// (`draft-releases.ts`), and what it holds of what it read. It reads every
// repository the daemon keeps at each client's hello and each `readLists`,
// and a repository the moment it is added, and, while at least one client is
// connected, it reads again every `DRAFTS_EVERY_MS` each repository whose
// last read that succeeded gave a permission that pushes. It reads one
// repository at a time, so the reads reach neither GitHub's limit of
// requests at once nor the person's own `gh` in a crowd, and never runs two
// reads of one repository at once: a look that comes while a repository's
// read waits for its turn takes that read, which starts after the look
// arrived, and a look that comes after a read's call has started queues one
// more read behind it, since that call may hold what GitHub gave before the
// look. It holds
// what each repository's reads gave in memory alone, and sends every client
// the lists (`broadcastInbox`) where the drafts, the failure or the
// permission of a repository changed, which the time of a read that gave the
// same does not. The root (`daemon.ts#Daemon`) builds it once, and passes it
// by name the state it reads that other subjects share and the acts of other
// subjects it calls (`DraftsUses`). It runs only in a daemon whose options
// turn it on (`DraftsOptions.draftReleases`), and a daemon given no switch
// starts no `gh` for it, at a hello, at a `readLists` or on the timer.
//
// The daemon's close ends the call of `gh` under way, starts none after it,
// stores nothing from a read it ended, and waits for the reads under way
// (`close`).
import type { WebSocket } from "ws";
import type { DraftRelease } from "../shared/protocol-github";
import type { Repository } from "../shared/protocol-repository";
import type { GitHubCli } from "./github";
import { PUSH_PERMISSIONS, readDrafts } from "./draft-releases";
import type { RepositoryStore, StoredRepository } from "./repositories";

/** How long the daemon waits between two timed reads of the drafts, where the options name no time. A read costs one point of the person's 5,000 an hour of GraphQL (`frame/design.md` of #811, G7), so a repository read every 15 minutes costs four. */
export const DRAFTS_EVERY_MS = 15 * 60_000;

/** The options of the daemon the drafts' reads read, each as `daemon.ts#DaemonOptions` states it. */
export interface DraftsOptions {
  /** Whether the daemon reads each repository's draft releases. A daemon given none reads none, and sends no `drafts` field. The daemon's entry (`main.ts`) turns it on. */
  draftReleases?: boolean;
  /** How long the daemon waits between two timed reads of the drafts, while a client is connected; `DRAFTS_EVERY_MS` of `daemon-drafts.ts` when absent. */
  draftPollMs?: number;
  /** The clock a read's time is taken from, as `daemon.ts#DaemonOptions.now` states it. */
  now?: () => number;
}

/** The state of the daemon the drafts' reads read that other subjects share, and the acts of other subjects they call, each by name. */
export interface DraftsUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repositories" | "repository">;
  /** Each client; the timed reads run while one is connected. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: "read the repository's releases") => GitHubCli;
  /** Sends every client the lists, after a repository's drafts changed. */
  broadcastInbox: () => void;
}

/** What the daemon holds of one repository's reads. `drafts` and `readAt` are those of the last read that succeeded, or null before one did, and `pushes` is whether that read gave a permission that pushes. `failure` is why the latest read failed, or null where it did not. */
interface Held {
  drafts: DraftRelease[] | null;
  readAt: number | null;
  pushes: boolean;
  failure: string | null;
}

/** Whether a read changed what a client is shown: the drafts, the failure or whether the person can push. The time of the read is not one. */
const changed = (before: Held | undefined, after: Held): boolean => before?.failure !== after.failure || before?.pushes !== after.pushes || JSON.stringify(before?.drafts ?? null) !== JSON.stringify(after.drafts);

export class DraftsSubject {
  private readonly closing = new AbortController();
  // What each repository's reads gave, by the repository's id.
  private readonly held = new Map<number, Held>();
  // The read of each repository that is under way or waits for its turn, by the repository's id, and whether its call of gh has started.
  private readonly reading = new Map<number, { done: Promise<void>; started: boolean }>();
  // The end of the last read queued: the next read starts once it has ended, so the reads run one repository after another.
  private tail: Promise<void> = Promise.resolve();
  // The next timed read, or undefined where none is arranged.
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly options: DraftsOptions,
    private readonly uses: DraftsUses,
  ) {}

  /** Whether the daemon reads drafts at all, and whether it is still open to. */
  private get on(): boolean {
    return this.options.draftReleases === true && !this.closing.signal.aborted;
  }

  /**
   * Reads every repository the daemon keeps, as a client's hello and a
   * `readLists` ask, and arranges the timed reads where none stands. It
   * resolves once each repository's read has ended, whether it succeeded or
   * not, and at once where the daemon reads no draft. It never rejects.
   */
  look(): Promise<void> {
    if (!this.on) return Promise.resolve();
    this.arm();
    return Promise.all(this.uses.store.repositories().map((repository) => this.queue(repository.id))).then(() => undefined);
  }

  /** Reads a repository at once where a client is connected, after it was added. */
  added(repository: StoredRepository): void {
    if (!this.on || this.uses.clients.size === 0) return;
    this.arm();
    void this.queue(repository.id);
  }

  /** Forgets what was read of a repository that was removed. A read of it under way stores nothing. */
  dropped(id: number): void {
    this.held.delete(id);
  }

  /** The fields of `Repository` that carry what the daemon holds of the repository's drafts (H1 of #811): none where the daemon reads no draft or holds no reading of it. */
  shown(id: number): Pick<Repository, "drafts" | "draftsReadAt" | "draftsFailure"> {
    const held = this.options.draftReleases === true ? this.held.get(id) : undefined;
    if (held === undefined) return {};
    return { ...(held.drafts === null || held.readAt === null ? {} : { drafts: held.drafts, draftsReadAt: held.readAt }), ...(held.failure === null ? {} : { draftsFailure: held.failure }) };
  }

  /** Ends the call of `gh` under way, starts none afterwards, stops the timer, and resolves once each read queued has ended. */
  async close(): Promise<void> {
    this.closing.abort();
    clearTimeout(this.timer);
    await this.tail;
  }

  /** Arranges the next timed read, where none is arranged and a client is connected. The timer holds neither the daemon nor the Mac. */
  private arm(): void {
    if (!this.on || this.timer !== undefined || this.uses.clients.size === 0) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.tick();
    }, this.options.draftPollMs ?? DRAFTS_EVERY_MS);
    this.timer.unref();
  }

  /** The timed read: each repository whose last read that succeeded gave a permission that pushes, while a client is connected. The hello of the next client arranges the timer again where none is connected. */
  private async tick(): Promise<void> {
    if (!this.on || this.uses.clients.size === 0) return;
    const due = this.uses.store.repositories().filter((repository) => this.held.get(repository.id)?.pushes === true);
    await Promise.all(due.map((repository) => this.queue(repository.id)));
    this.arm();
  }

  /** The read of a repository, after every read queued before it. A look takes the read that waits for its turn, which starts after the look arrived, and queues one more after a read whose call has started, which may hold what GitHub gave before the look. */
  private queue(id: number): Promise<void> {
    const pending = this.reading.get(id);
    if (pending !== undefined && !pending.started) return pending.done;
    const entry = { done: Promise.resolve(), started: false };
    entry.done = this.tail
      .then(() => {
        entry.started = true;
        return this.read(id);
      })
      .catch(() => undefined)
      .then(() => {
        if (this.reading.get(id) === entry) this.reading.delete(id);
      });
    this.reading.set(id, entry);
    this.tail = entry.done;
    return entry.done;
  }

  /** Reads one repository's drafts, holds what it gave, and sends every client the lists where that changed what they show. A read the close ended, and one of a repository removed meanwhile, holds nothing. */
  private async read(id: number): Promise<void> {
    const repository = this.uses.store.repository(id);
    if (repository === undefined || !this.on) return;
    const before = this.held.get(id);
    let after: Held;
    try {
      const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), repository.folder, "read the repository's releases"), ended: this.closing.signal };
      const read = await readDrafts(cli);
      after = { drafts: read.drafts, readAt: (this.options.now ?? Date.now)(), pushes: read.permission !== null && PUSH_PERMISSIONS.includes(read.permission), failure: null };
    } catch (error) {
      // The drafts of the last read that succeeded stay, and say why the latest read failed.
      after = { drafts: before?.drafts ?? null, readAt: before?.readAt ?? null, pushes: before?.pushes ?? false, failure: (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "") };
    }
    if (!this.on || this.uses.store.repository(id) === undefined) return;
    this.held.set(id, after);
    if (changed(before, after)) this.uses.broadcastInbox();
  }
}
