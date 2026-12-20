// The follow of each open release's milestone, one subject of the daemon
// (issue #1238, `frame/design.md` *Scope* item 1, S3 to S11, H1 to H3): when
// the daemon reads the issues of the milestone of each release that reads
// `open` and holds one, in a repository the daemon keeps, through the
// person's `gh` (`milestones.ts#readMilestoneIssues`), and what it holds of
// what it read. It reads each such release at each client's hello and each
// `readLists`, a release at the word of an opening that ended with it `open`
// and of a press that took issues on (`readNow`), and, while at least one client is connected, every
// `RELEASE_MILESTONES_EVERY_MS`. It reads one release at a time, and never
// runs two reads of one release at once: a look that comes while a release's
// read waits for its turn takes that read, and a look that comes after its
// call has started queues one more read behind it, since that call may hold
// what GitHub gave before the look. It writes nothing to GitHub. It holds
// what each read gave in memory alone, never in `releases.json`, and sends
// every client the lists (`broadcastInbox`) where the issues, whether the
// answer was cut, or a failure changed, which the time of a read that gave
// the same does not. A read that fails keeps the issues of the last read that
// succeeded, with the failure's sentence. A release that leaves `open`, and
// one whose repository the daemon no longer keeps, is read no more and shown
// with no reading. The root (`daemon.ts#Daemon`) builds it once, and passes
// it by name the state it reads that other subjects share and the acts of
// other subjects it calls (`ReleaseMilestonesUses`). It runs only in a daemon
// whose options turn it on (`ReleaseMilestonesOptions.releaseMilestones`),
// and a daemon given no switch starts no `gh` for it, at a hello, at a
// `readLists`, at an opening or on the timer, and shows no reading.
//
// The daemon's close ends the call of `gh` under way, starts none after it,
// holds nothing from a read it ended, and waits for the reads queued
// (`close`).
import type { WebSocket } from "ws";
import type { ListedRelease, MilestoneReading, Release } from "../shared/protocol-release";
import type { GitHubCli } from "./github";
import { readMilestoneIssues } from "./milestones";
import type { RepositoryStore } from "./repositories";

/** How long the daemon waits between two timed reads of the open releases' milestones, where the options name no time. A read of one release's milestone is one REST request of the person's 5,000 an hour (`frame/design.md` of #1238, G4), so an open release read every five minutes costs twelve an hour. */
export const RELEASE_MILESTONES_EVERY_MS = 5 * 60_000;

/** What the follow asks the person's `gh` to do, as the sentence of a `gh` that stands nowhere names it. */
export type ReleaseMilestonesDoes = "read the release's milestone";

/** The options of the daemon the follow reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ReleaseMilestonesOptions {
  /** Whether the daemon reads the issues of each open release's milestone while a client is connected (#1238, `frame/design.md` H3). A daemon given none reads none, and sends no `milestoneIssues` field and no `milestoneFailure` field. The daemon's entry (`main.ts`) turns it on. */
  releaseMilestones?: boolean;
  /** How long the daemon waits between two timed reads of the open releases' milestones, while a client is connected; `RELEASE_MILESTONES_EVERY_MS` of `daemon-release-milestones.ts` when absent. */
  releaseMilestonesPollMs?: number;
  /** The clock a read's time is taken from, as `daemon.ts#DaemonOptions.now` states it. */
  now?: () => number;
}

/** The state of the daemon the follow reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ReleaseMilestonesUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** Every release the daemon keeps (`releases.ts#ReleaseStore.releases`). */
  releases: () => readonly Release[];
  /** Each client; the timed reads run while one is connected. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: ReleaseMilestonesDoes) => GitHubCli;
  /** Sends every client the lists, after a release's reading changed. */
  broadcastInbox: () => void;
}

/** What the daemon holds of one release's reads: the last read that succeeded, or null before one did, and why the latest read failed, or null where it did not. */
interface Held {
  reading: MilestoneReading | null;
  failure: string | null;
}

/** What a client is shown of a release's reads, the time of a read left out, as text that two reads which show the same give alike. */
const shownText = (held: Held | undefined): string => JSON.stringify([held?.reading?.open, held?.reading?.closed, held?.reading?.cut, held?.failure]);

/** A release the daemon reads the milestone of: its id, its repository's folder and its milestone's number. */
interface Followed {
  id: number;
  folder: string;
  milestone: number;
}

/** The sentence of a read that failed, with no full stop at its end. */
const sentenceOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");

export class ReleaseMilestonesSubject {
  private readonly closing = new AbortController();
  // What each release's reads gave, by the release's id.
  private readonly held = new Map<number, Held>();
  // The read of each release that is under way or waits for its turn, by the release's id, and whether its call of gh has started.
  private readonly reading = new Map<number, { done: Promise<void>; started: boolean }>();
  // The end of the last read queued: the next read starts once it has ended, so the reads run one release after another.
  private tail: Promise<void> = Promise.resolve();
  // The next timed read, or undefined where none is arranged.
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly options: ReleaseMilestonesOptions,
    private readonly uses: ReleaseMilestonesUses,
  ) {}

  /** Whether the daemon reads the milestones at all, and whether it is still open to. */
  private get on(): boolean {
    return this.options.releaseMilestones === true && !this.closing.signal.aborted;
  }

  /** The releases the daemon reads the milestone of: each that reads `open` and holds a milestone, in a repository the daemon keeps. */
  private followed(): Followed[] {
    return this.uses.releases().flatMap(({ id, state, milestone, repositoryId }) => {
      const repository = this.uses.store.repository(repositoryId);
      return state === "open" && milestone !== null && repository !== undefined ? [{ id, folder: repository.folder, milestone: milestone.number }] : [];
    });
  }

  /** The release of that id where the daemon reads its milestone, or undefined. */
  private followedOf(id: number): Followed | undefined {
    return this.followed().find((release) => release.id === id);
  }

  /**
   * Reads the milestone of every release the daemon follows, as a client's
   * hello and a `readLists` ask, and arranges the timed reads where none
   * stands. It resolves once each release's read has ended, whether it
   * succeeded or not, and at once where the daemon reads no milestone. It
   * never rejects.
   */
  look(): Promise<void> {
    if (!this.on) return Promise.resolve();
    this.arm();
    return Promise.all(this.followed().map((release) => this.queue(release.id))).then(() => undefined);
  }

  /** Reads the milestone of the release of that id at once, in the queue of every other read, on the word of an opening that ended with the release `open` and of a press that took issues on, whatever its end (S5). It resolves once the read has ended, and at once where the daemon reads no milestone; a release it does not follow is read by no call. It never rejects. */
  readNow(id: number): Promise<void> {
    if (!this.on) return Promise.resolve();
    return this.queue(id);
  }

  /** The fields of `ListedRelease` that carry what the daemon holds of the release's milestone (H1): none where the daemon does not follow the release, as a release that left `open`, or holds no read of it that ended, as a daemon that reads no milestone. */
  shown(release: Release): Pick<ListedRelease, "milestoneIssues" | "milestoneFailure"> {
    const held = this.followedOf(release.id) === undefined ? undefined : this.held.get(release.id);
    if (held === undefined) return {};
    return { ...(held.reading === null ? {} : { milestoneIssues: held.reading }), ...(held.failure === null ? {} : { milestoneFailure: held.failure }) };
  }

  /** Ends the call of `gh` under way, starts none afterwards, and resolves once each read queued has ended. A timer that fires after it reads nothing, and holds neither the daemon nor the Mac. */
  async close(): Promise<void> {
    this.closing.abort();
    await this.tail;
  }

  /** Arranges the next timed read, where none is arranged: a look arranges it, which comes from a connected client. The timer holds neither the daemon nor the Mac. */
  private arm(): void {
    if (this.timer !== undefined) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.tick();
    }, this.options.releaseMilestonesPollMs ?? RELEASE_MILESTONES_EVERY_MS);
    this.timer.unref();
  }

  /** The timed read of every release the daemon follows, while a client is connected. The hello of the next client arranges the timer again where none is connected. */
  private async tick(): Promise<void> {
    if (!this.on || this.uses.clients.size === 0) return;
    await Promise.all(this.followed().map((release) => this.queue(release.id)));
    this.arm();
  }

  /** The read of a release, after every read queued before it. A look takes the read that waits for its turn, which starts after the look arrived, and queues one more after a read whose call has started. */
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

  /**
   * A release's read: reads its milestone's issues with one call, holds what
   * that gave, and sends every client the lists where that changed what they
   * show. A read that fails keeps the issues of the last read that succeeded
   * and says why. A read the close ended, or queued before the close and
   * started after it, which starts no call (`github-search.ts#callGh`),
   * holds nothing.
   */
  private async read(id: number): Promise<void> {
    const target = this.followedOf(id);
    if (target === undefined) return;
    const before = this.held.get(id);
    let after: Held;
    try {
      const cli: GitHubCli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), target.folder, "read the release's milestone"), ended: this.closing.signal };
      const read = await readMilestoneIssues(cli, target.milestone);
      after = { reading: { ...read, readAt: (this.options.now ?? Date.now)() }, failure: null };
    } catch (error) {
      // The issues of the last read that succeeded stay, and say why the latest read failed.
      after = { reading: before?.reading ?? null, failure: sentenceOf(error) };
    }
    if (!this.on) return;
    this.held.set(id, after);
    if (shownText(before) !== shownText(after)) this.uses.broadcastInbox();
  }
}
