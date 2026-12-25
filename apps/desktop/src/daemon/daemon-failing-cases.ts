// The reads of the cases that fail on this machine (#1587), one subject of
// the daemon: when the daemon reads each repository's kept records of the
// suite's failed runs (`kept-runs.ts`), and what it holds of the cases they
// name (`failing-cases.ts`). It reads every repository the daemon keeps at
// each client's hello and each `readLists`, and a repository the moment it
// is added while a client is connected. While at least one client is
// connected, it lists each repository's kept folder again every
// `KEPT_RUNS_EVERY_MS`, and reads the records again where a record was
// written or removed since its last read, so a record written while a
// window is open reaches the window without a `readLists`. With no client
// connected it reads nothing. A gate's suite asks the daemon nothing
// (`docs/testing.md` *The runs of a work item*), so the record is the one
// sign of a failed gate that every launch of the gate leaves. The reads of
// one repository run one after another. It holds what it read in memory
// alone, and sends every client the lists (`broadcastInbox`) where a
// repository's cases changed. The root (`daemon.ts#Daemon`) builds it once,
// and passes it by name the state it reads that other subjects share and
// the acts of other subjects it calls (`FailingCasesUses`). It runs only in a
// daemon whose options turn it on (`FailingCasesOptions.failingCases`), and
// a daemon given no switch reads no record and sends no `failingCases`
// field.
//
// The daemon's close stops the timer, stores nothing from a read under way,
// and waits for the reads under way (`close`).
import { readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { WebSocket } from "ws";
import type { FailingCase, Repository } from "../shared/protocol-repository";
import { failingCasesOf } from "./failing-cases";
import { keptFolderOf, readKeptRuns, RECORD_NAME } from "./kept-runs";
import type { RepositoryStore, StoredRepository } from "./repositories";

/** How long the daemon waits between two listings of the kept folders while a client is connected, where the options name no time. A listing reads the folder's names and each record's size and time, and starts no process. */
export const KEPT_RUNS_EVERY_MS = 5_000;

/** The options of the daemon the reads of the failing cases read, each as `daemon.ts#DaemonOptions` states it. */
export interface FailingCasesOptions {
  /** Whether the daemon reads each repository's kept records of the suite's failed runs. A daemon given none reads none, and sends no `failingCases` field. The daemon's entry (`main.ts`) turns it on. */
  failingCases?: boolean;
  /** How long the daemon waits between two listings of the kept folders, while a client is connected; `KEPT_RUNS_EVERY_MS` of `daemon-failing-cases.ts` when absent. */
  keptRunsPollMs?: number;
  /** The person's home: the folder written `~` in a failing case's message, and the one whose credential places a role session's commands read nothing of (`credential-places.ts`); the home folder of the daemon's user when absent. */
  homeFolder?: string;
}

/** The state of the daemon the reads of the failing cases read that other subjects share, and the acts of other subjects they call, each by name. */
export interface FailingCasesUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repositories" | "repository">;
  /** Each client; the timed listings run while one is connected. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** Sends every client the lists, after a repository's cases changed. */
  broadcastInbox: () => void;
}

/** What the daemon holds of one repository's last read: its kept folder, or null where git named no shared git folder, the folder's listing at that read, and the cases it gave. */
interface Held {
  kept: string | null;
  listing: string;
  cases: FailingCase[];
}

/** The listing of a kept folder: each record's name, size and time of its last change, sorted by name; empty where the folder does not stand. A record written, grown or removed since a listing changes it. */
async function listingOf(kept: string | null): Promise<string> {
  if (kept === null) return "";
  let names: string[];
  try {
    names = (await readdir(kept)).filter((name) => RECORD_NAME.test(name)).sort();
  } catch {
    return "";
  }
  const lines = await Promise.all(
    names.map(async (name) => {
      try {
        const { size, mtimeMs } = await stat(join(kept, name));
        return `${name} ${size} ${mtimeMs}`;
      } catch {
        return `${name} gone`;
      }
    }),
  );
  return lines.join("\n");
}

export class FailingCasesSubject {
  private closed = false;
  // What each repository's last read gave, by the repository's id.
  private readonly held = new Map<number, Held>();
  // The end of the last read queued of each repository, by its id: the next read of a repository starts once it has ended.
  private readonly reading = new Map<number, Promise<void>>();
  // The next timed listing, or undefined where none is arranged.
  private timer: NodeJS.Timeout | undefined;

  constructor(
    private readonly options: FailingCasesOptions,
    private readonly uses: FailingCasesUses,
  ) {}

  /** Whether the daemon reads the kept records at all, and whether it is still open to. */
  private get on(): boolean {
    return this.options.failingCases === true && !this.closed;
  }

  /** Reads every repository the daemon keeps, as a client's hello and a `readLists` ask, and arranges the timed listings where none stands. It resolves once each read has ended, and never rejects. */
  look(): Promise<void> {
    if (!this.on) return Promise.resolve();
    this.arm();
    return Promise.all(this.uses.store.repositories().map((repository) => this.queue(repository.id, true))).then(() => undefined);
  }

  /** Reads a repository at once after a client's `addRepository` added it, so a client is connected. */
  added(repository: StoredRepository): void {
    if (!this.on) return;
    this.arm();
    void this.queue(repository.id, true);
  }

  /** Forgets what was read of a repository that was removed. A read of it under way stores nothing. */
  dropped(id: number): void {
    this.held.delete(id);
  }

  /** The field of `Repository` that carries the repository's failing cases (H2 of #1587): none where the daemon reads no record or has not read the repository's yet. */
  shown(id: number): Pick<Repository, "failingCases"> {
    const held = this.held.get(id);
    return held === undefined ? {} : { failingCases: held.cases };
  }

  /** Stops the timer, stores nothing from a read under way, and resolves once each read queued has ended. */
  async close(): Promise<void> {
    this.closed = true;
    clearTimeout(this.timer);
    this.timer = undefined;
    await Promise.all(this.reading.values());
  }

  /** Arranges the next timed listing, where none is arranged. Each caller runs while the reads are on and a client is connected: a hello, a `readLists`, a client's adding, and a timed listing that found one. The timer holds neither the daemon nor the Mac. */
  private arm(): void {
    if (this.timer !== undefined) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.tick();
    }, this.options.keptRunsPollMs ?? KEPT_RUNS_EVERY_MS);
    this.timer.unref();
  }

  /** The timed listing of each repository, while a client is connected. The hello of the next client arranges the timer again where none is connected. */
  private async tick(): Promise<void> {
    if (!this.on || this.uses.clients.size === 0) return;
    await Promise.all(this.uses.store.repositories().map((repository) => this.queue(repository.id, false)));
    this.arm();
  }

  /** The read of a repository, after the reads of it queued before. `whole` names its kept folder through git again and reads its records whatever the listing; a timed read lists the folder it named last and reads the records only where the listing changed. */
  private queue(id: number, whole: boolean): Promise<void> {
    const done = (this.reading.get(id) ?? Promise.resolve())
      .then(() => this.read(id, whole))
      .catch(() => undefined)
      .then(() => {
        if (this.reading.get(id) === done) this.reading.delete(id);
      });
    this.reading.set(id, done);
    return done;
  }

  /** Whether a read that has ended may hold what it gave: not after the close, nor for a repository removed meanwhile. */
  private keeps(id: number): boolean {
    return this.on && this.uses.store.repository(id) !== undefined;
  }

  /** A repository's read: names its kept folder, lists it, reads its records where that is owed, holds the cases they give, and sends every client the lists where those changed. */
  private async read(id: number, whole: boolean): Promise<void> {
    const repository = this.uses.store.repository(id);
    if (repository === undefined || !this.on) return;
    const before = this.held.get(id);
    const kept = whole || before === undefined ? await keptFolderOf(repository.folder) : before.kept;
    const listing = await listingOf(kept);
    if (!whole && before !== undefined && listing === before.listing) return;
    const cases = kept === null ? [] : failingCasesOf(await readKeptRuns(kept), this.options.homeFolder ?? homedir());
    if (!this.keeps(id)) return;
    this.held.set(id, { kept, listing, cases });
    if (before === undefined || JSON.stringify(before.cases) !== JSON.stringify(cases)) this.uses.broadcastInbox();
  }
}
