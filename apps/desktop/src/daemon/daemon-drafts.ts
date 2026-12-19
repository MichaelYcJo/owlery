// The reads of the repositories' releases and of the runs at their tags, one
// subject of the daemon: when the daemon reads each repository's drafts
// (`draft-releases.ts`) and the runs at its newest tags (`tag-runs.ts`)
// through the person's `gh`, and what it holds of what it read. A
// repository's turn reads its drafts, and then, where the daemon then holds
// that the person can push to the repository, the runs at its tags, with a
// call of their own. It reads every repository the daemon keeps at each
// client's hello and each `readLists`, a repository the moment it is added,
// and a repository at the word of the press that published one of its drafts
// (`readNow`), and, while at least one client is connected, it reads again every
// `DRAFTS_EVERY_MS` each repository whose last read of the drafts that
// succeeded gave a permission that pushes. It reads one repository at a time,
// so the reads reach neither GitHub's limit of requests at once nor the
// person's own `gh` in a crowd, and never runs two turns of one repository at
// once: a look that comes while a repository's turn waits takes that turn,
// which starts after the look arrived, and a look that comes after a turn's
// first call has started queues one more turn behind it, since that call may
// hold what GitHub gave before the look. It holds what each repository's
// reads gave in memory alone, and sends every client the lists
// (`broadcastInbox`) where the drafts, the failed tags, a failure or the
// permission of a repository changed, which the time of a read that gave the
// same does not. It holds too, for each repository, each release a read that
// succeeded held as a draft and the next read that succeeded gives as
// published, with whether installed signed apps are offered it as that read
// gives it (`release-offer.ts`), the newest first, for the daemon's life, and
// sends it with the repository (`Repository.published`, H5 of #1259), so the
// window tells a publish made from the window or on GitHub once. A draft that
// goes with no published release of its tag joins nothing, and a release a
// daemon first reads as published was published before it started. The failed tags of a repository whose person cannot push are
// dropped, since GitHub shows that person no draft. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`DraftsUses`). It runs only in a daemon whose options turn it on
// (`DraftsOptions.draftReleases`), and a daemon given no switch starts no
// `gh` for it, at a hello, at a `readLists` or on the timer.
//
// The daemon's close ends the call of `gh` under way, starts none after it,
// stores nothing from a read it ended, and waits for the turns under way
// (`close`).
import type { WebSocket } from "ws";
import type { DraftRelease, FailedTag, PublishedDraft } from "../shared/protocol-github";
import type { Repository } from "../shared/protocol-repository";
import type { GitHubCli } from "./github";
import { PUSH_PERMISSIONS, type ReadDrafts, readDrafts } from "./draft-releases";
import { offerOf } from "./release-offer";
import { readFailedTags } from "./tag-runs";
import type { RepositoryStore, StoredRepository } from "./repositories";

/** How long the daemon waits between two timed reads of the drafts, where the options name no time. A read of the drafts costs one point of the person's 5,000 an hour of GraphQL (`frame/design.md` of #811, G7), and so does the read of the runs at the tags (`frame/design.md` of #1260, G8), so a repository read every 15 minutes costs eight. */
export const DRAFTS_EVERY_MS = 15 * 60_000;

/** What the drafts' reads ask the person's `gh` to do, as the sentence of a `gh` that stands nowhere names it. */
export type DraftsDoes = "read the repository's releases" | "read the runs at the repository's tags";

/** The options of the daemon the drafts' reads read, each as `daemon.ts#DaemonOptions` states it. */
export interface DraftsOptions {
  /** Whether the daemon reads each repository's draft releases and the runs at its tags. A daemon given none reads neither, and sends no `drafts` field and no `failedTags` field. The daemon's entry (`main.ts`) turns it on. */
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
  githubCli: (env: Record<string, string>, folder: string, does: DraftsDoes) => GitHubCli;
  /** Sends every client the lists, after a repository's drafts or failed tags changed. */
  broadcastInbox: () => void;
}

/** What the daemon holds of one repository's reads of the runs at its tags. `failed` and `readAt` are those of the last such read that succeeded, or null before one did, and `failure` is why the latest such read failed, or null where it did not. */
interface HeldTags {
  failed: FailedTag[] | null;
  readAt: number | null;
  failure: string | null;
}

/** What the daemon holds of one repository's reads. `drafts` and `readAt` are those of the last read of the drafts that succeeded, or null before one did, and `pushes` is whether that read gave a permission that pushes. `failure` is why the latest read of the drafts failed, or null where it did not. `published` is each release a read that succeeded held as a draft and the next read that succeeded gave as published, the newest first (`publishedSince`). `tags` is what the reads of the runs at its tags gave. */
interface Held {
  drafts: DraftRelease[] | null;
  readAt: number | null;
  pushes: boolean;
  failure: string | null;
  published: PublishedDraft[];
  tags: HeldTags;
}

/** What is held of the runs at a repository's tags before any read of them, and once the person cannot push to it. */
const NO_TAGS: HeldTags = { failed: null, readAt: null, failure: null };

/** Whether a read changed what a client is shown: the drafts, the failed tags, a failure or whether the person can push. The time of a read is not one. A read that adds a published draft takes that draft from the drafts, so the drafts tell that change too. */
const changed = (before: Held | undefined, after: Held): boolean =>
  before === undefined || before.failure !== after.failure || before.pushes !== after.pushes || JSON.stringify(before.drafts) !== JSON.stringify(after.drafts) || before.tags.failure !== after.tags.failure || JSON.stringify(before.tags.failed) !== JSON.stringify(after.tags.failed);

/** The releases `drafts`, the drafts of the read that succeeded before, that `read` gives as published, in `read`'s order, the newest first, each with its title and its offer as `read` gives them (`release-offer.ts#offerOf`). A draft `read` does not give, deleted or older than the releases read, is none of them. */
function publishedSince(drafts: readonly DraftRelease[] | null, read: ReadDrafts): PublishedDraft[] {
  if (drafts === null) return [];
  const held = new Set(drafts.map((draft) => draft.tag));
  return read.releases.filter((mark) => !mark.draft && held.has(mark.tag)).map((mark) => ({ tag: mark.tag, title: mark.name, offer: offerOf(read.nameWithOwner, mark) }));
}

/** The sentence of a read that failed, with no full stop at its end. */
const sentenceOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");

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

  /** Reads a repository at once, in the queue of every other read, on the word of the press that published one of its drafts (`daemon-publish-draft.ts`), so the row goes once GitHub reads the release as published. It resolves once the read has ended, and at once where the daemon reads no draft or keeps no such repository. It never rejects. */
  readNow(id: number): Promise<void> {
    if (!this.on || this.uses.store.repository(id) === undefined) return Promise.resolve();
    return this.queue(id);
  }

  /** Forgets what was read of a repository that was removed. A read of it under way stores nothing. */
  dropped(id: number): void {
    this.held.delete(id);
  }

  /** The fields of `Repository` that carry what the daemon holds of the repository's drafts (H1 of #811), of the drafts it read as published since (H5 of #1259) and of the runs at its tags (H1 of #1260): none where the daemon reads no draft or holds no reading of them, and no `published` where it read none published. */
  shown(id: number): Pick<Repository, "drafts" | "draftsReadAt" | "draftsFailure" | "published" | "failedTags" | "failedTagsReadAt" | "failedTagsFailure"> {
    const held = this.options.draftReleases === true ? this.held.get(id) : undefined;
    if (held === undefined) return {};
    const { tags } = held;
    return {
      ...(held.drafts === null || held.readAt === null ? {} : { drafts: held.drafts, draftsReadAt: held.readAt }),
      ...(held.failure === null ? {} : { draftsFailure: held.failure }),
      ...(held.published.length === 0 ? {} : { published: held.published }),
      ...(tags.failed === null || tags.readAt === null ? {} : { failedTags: tags.failed, failedTagsReadAt: tags.readAt }),
      ...(tags.failure === null ? {} : { failedTagsFailure: tags.failure }),
    };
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

  /** The person's `gh` in a repository's folder, whose call the daemon's close ends. */
  private async cli(folder: string, does: DraftsDoes): Promise<GitHubCli> {
    return { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, does), ended: this.closing.signal };
  }

  /** Whether a read of a repository that has ended may hold what it gave: not after the close, nor for a repository removed meanwhile. */
  private keeps(id: number): boolean {
    return this.on && this.uses.store.repository(id) !== undefined;
  }

  /**
   * A repository's turn: reads its drafts, holds what that gave, and sends
   * every client the lists where that changed what they show; then, where
   * the daemon then holds that the person can push to it, reads the runs at
   * its tags and does the same with what that gave. The failed tags of a
   * repository whose person cannot push are dropped. A read the close ended,
   * and one of a repository removed meanwhile, holds nothing.
   */
  private async read(id: number): Promise<void> {
    const repository = this.uses.store.repository(id);
    if (repository === undefined || !this.on) return;
    const now = this.options.now ?? Date.now;
    const before = this.held.get(id);
    let after: Held;
    try {
      const read = await readDrafts(await this.cli(repository.folder, "read the repository's releases"));
      const pushes = read.permission !== null && PUSH_PERMISSIONS.includes(read.permission);
      after = { drafts: read.drafts, readAt: now(), pushes, failure: null, published: [...publishedSince(before?.drafts ?? null, read), ...(before?.published ?? [])], tags: pushes ? (before?.tags ?? NO_TAGS) : NO_TAGS };
    } catch (error) {
      // The drafts of the last read that succeeded stay, and say why the latest read failed.
      after = { drafts: before?.drafts ?? null, readAt: before?.readAt ?? null, pushes: before?.pushes ?? false, failure: sentenceOf(error), published: before?.published ?? [], tags: before?.tags ?? NO_TAGS };
    }
    if (!this.keeps(id)) return;
    this.held.set(id, after);
    if (changed(before, after)) this.uses.broadcastInbox();
    if (!after.pushes) return;
    let tags: HeldTags;
    try {
      tags = { failed: await readFailedTags(await this.cli(repository.folder, "read the runs at the repository's tags")), readAt: now(), failure: null };
    } catch (error) {
      // The failed tags of the last read that succeeded stay, and say why the latest read failed.
      tags = { ...after.tags, failure: sentenceOf(error) };
    }
    const held = this.held.get(id);
    if (!this.keeps(id) || held === undefined) return;
    const next = { ...held, tags };
    this.held.set(id, next);
    if (changed(held, next)) this.uses.broadcastInbox();
  }
}
