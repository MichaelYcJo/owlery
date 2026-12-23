// What the daemon reads from git at its start before it listens: the records
// of each archived work item whose store holds no copy of them (issue #1878,
// `archived-record.ts`), and the records of each work item whose folder is gone
// and that no store gives, its issue among them (issues #1877 and #1902,
// `branch-record.ts`).
//
// The daemon's launcher waits ten seconds for it to listen, so these reads
// stand under one limit together: at the limit each git still running is
// ended, and what was not read by then is left to a later start. A
// repository's folder may stand on a drive that stopped answering, so every
// step into it is git's own process (`record-at-commit.ts`), whose answer the
// daemon waits for until the limit and no longer.
import { type EarlierRecord, type EarlierStore, UNREAD, madeRecord, standingRecord } from "./archived-record";
import { type BranchAsked, START_TEXTS, branchRecord } from "./branch-record";
import type { RecordFiles } from "./record-files";

/** How long git has for these reads together, in milliseconds: half of what the daemon's launcher waits for the daemon to answer (`main/daemon-client.ts#ensureDaemon`). */
const READ_LIMIT_MS = 5_000;
/** How many of these reads run at once over all repositories, each with one git at a time. Each repository has an equal share of these places for itself, and one place where there are more repositories than this. The places the shares leave free go to the reads left of the repository that answered last. So a repository whose git has answered nothing has no more than its share, and one whose git stops answering keeps no other from its own. */
const AT_ONCE = 16;

/** One read of a repository, which ends at the signal and never throws. */
interface RepositoryRead {
  repo: string;
  read: (signal: AbortSignal) => Promise<void>;
}

/** Runs the reads, those of one repository begun in their order, and ends once each has ended. The signal ends the reads `limitMs` after the first began, and a read begun after that is given it as it stands. */
async function inShares(reads: readonly RepositoryRead[], limitMs: number): Promise<void> {
  const signal = AbortSignal.timeout(limitMs);
  /** The reads of each repository that have not begun. */
  const queues = new Map<string, RepositoryRead[]>();
  for (const each of reads) queues.set(each.repo, [...(queues.get(each.repo) ?? []), each]);
  const share = Math.max(1, Math.floor(AT_ONCE / queues.size));
  const running = new Map<string, number>();
  const reading = new Set<Promise<void>>();
  /** The repositories that have answered, the one that answered last at the end. */
  let answered: string[] = [];
  const hasLeft = (repo: string): boolean => (queues.get(repo) ?? []).length > 0;
  const begin = (repo: string): void => {
    const next = queues.get(repo)?.shift() as RepositoryRead;
    running.set(repo, (running.get(repo) ?? 0) + 1);
    const read = next.read(signal).then(() => {
      running.set(repo, (running.get(repo) ?? 0) - 1);
      answered = [...answered.filter((each) => each !== repo), repo];
      reading.delete(read);
    });
    reading.add(read);
  };
  const fill = (): void => {
    for (const repo of queues.keys()) while (hasLeft(repo) && (running.get(repo) ?? 0) < share) begin(repo);
    // The places the shares leave free. Each read that is begun leaves its queue, so this ends.
    for (let repo = answered.findLast(hasLeft); repo !== undefined && reading.size < AT_ONCE; repo = answered.findLast(hasLeft)) begin(repo);
  };
  // A race of no reads never ends, so none is waited for where nothing is read.
  for (fill(); reading.size > 0; fill()) await Promise.race(reading);
}

/**
 * What each earlier store gives of its work item's records
 * (`archived-record.ts#madeRecord`), and the files of the work item's
 * directory at each branch's head (`branch-record.ts#branchRecord`), each in the
 * order given. A copy that stands
 * in a store is read where it stands, and git is asked nothing for it. Of one
 * repository the stores' reads begin before the branches', since a copy once
 * made asks git for nothing again, and a branch is asked at each start.
 *
 * A store gives nothing and a branch null where the read threw, and so
 * where it had not ended `limitMs` after the first of these reads began, which
 * the log then says. It never throws.
 */
export async function readAtStart(stores: readonly EarlierStore[], branches: readonly BranchAsked[], limitMs: number = READ_LIMIT_MS): Promise<{ records: EarlierRecord[]; committed: (RecordFiles | null)[] }> {
  const records = stores.map(({ store }) => standingRecord(store) ?? UNREAD);
  const committed: (RecordFiles | null)[] = branches.map(() => null);
  const cut = { records: 0, committed: 0 };
  /** A read that counts itself under `kind` where the signal cut it. */
  const counted = (repo: string, kind: keyof typeof cut, read: RepositoryRead["read"]): RepositoryRead => ({ repo, read: (signal) => read(signal).catch(() => void (cut[kind] += signal.aborted ? 1 : 0)) });
  await inShares(
    [
      ...stores.flatMap((store, at) => (records[at] === UNREAD ? [counted(store.manifest.repo, "records", async (signal) => void (records[at] = await madeRecord(store, signal)))] : [])),
      ...branches.map((asked, at) => counted(asked.repo, "committed", async (signal) => void (committed[at] = await branchRecord(asked, START_TEXTS, signal)))),
    ],
    limitMs,
  );
  if (cut.records > 0) console.error(`the records of ${String(cut.records)} archived work items were not read in ${String(limitMs)} ms, so those work items have none until a later start of the daemon reads them`);
  if (cut.committed > 0) console.error(`the records of ${String(cut.committed)} work items whose folders are gone were not read from their branches in ${String(limitMs)} ms, so those work items name no issue until a later start of the daemon reads them, and list no other record until that start or, for one that is not archived, until a pass over the work items reads them`);
  return { records, committed };
}
