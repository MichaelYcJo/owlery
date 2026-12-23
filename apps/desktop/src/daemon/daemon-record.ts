// The record, one subject of the daemon: the decisions, the questions and
// the steps of a work item's record, the decisions and the steps a stage
// writes into it, its read for the lists with what the work item's records
// say of its chain and its issue, and the times the daemon first read each
// of its blocks. A work item's records are read in its worktree, or, while a
// store of an archive that removed its folder stands, in that store's copy of
// them, where nothing is written. Where the folder is gone and no such store
// gives anything, as after a person removed it by hand, the work item keeps the
// issue it last named there, or, after a start of the daemon, the one its
// branch named at that start. The root (`daemon.ts#Daemon`) builds it once, and passes it
// by name the state it reads that other subjects share and the acts of
// other subjects it calls (`RecordUses`).
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Recorded } from "../shared/protocol-chain";
import type { Decision, DecisionKind, LeftStep, Question, Unread } from "../shared/protocol-decisions";
import type { WorkItemIssue } from "../shared/protocol-github";
import { NOTHING_RECORDED, readChainRecords } from "./chain-records";
import { cutText } from "./daemon-text";
import { decisionHanded } from "./decision-handed";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { type DecisionRecord, readDecisionRecord, withDecision, withStep, withoutBlock } from "./decision-record-text";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { directoryFromTop } from "./late-reversals";
import type { RecordTimes } from "./record-times";
import { NO_BLOCKS, type RecordTaken, recordSent, timedBlocks } from "./records-sent";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { routeUnread } from "./routing-declaration";
import type { StoredRecord } from "./worktree-archive";

/** What the daemon holds of one read of a work item's record and of its records of the chain, as a client is sent it (`records-sent.ts#recordSent`). */
export interface RecordRead {
  decisions: Decision[];
  questions: Question[];
  /** The grounds of the record's `batch: none` block, which the lists carry only where it reads (`WorkItem.noBatch`). */
  noBatch?: string;
  steps: LeftStep[];
  unread: Unread[];
  issue: WorkItemIssue | null;
  recorded: Recorded;
}

/** What the daemon holds of a work item's records before it read any of them. */
export const NO_RECORD: RecordRead = { decisions: [], questions: [], steps: [], unread: [], issue: null, recorded: NOTHING_RECORDED };

/** The options of the daemon the record reads, each as `daemon.ts#DaemonOptions` states it. */
export interface RecordOptions {
  now?: () => number;
}

/** The state of the daemon the record reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface RecordUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** What was last read of each work item's record, by the work item's id, which the lists carry. */
  recordsRead: Map<number, RecordRead>;
  /** When the daemon first read each block of each work item's record. */
  times: RecordTimes;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** What the store of an archive gives of the work item's records, from the moment the store stands, before git is asked to remove the folder, or undefined where no store of it stands (`daemon-archive.ts#ArchiveSubject.storedRecordOf`). */
  storedRecord: (workItemId: number) => StoredRecord | undefined;
}

export class RecordSubject {
  private readonly store: RepositoryStore;
  private readonly recordsRead: Map<number, RecordRead>;
  private readonly times: RecordTimes;
  private readonly broadcastInbox: () => void;
  private readonly storedRecord: RecordUses["storedRecord"];
  // The issue each work item last named, by its id, which stands for one whose folder is gone. It is kept apart from `recordsRead`, since a read while a folder is being removed finds the folder standing and its `issue.md` gone already.
  private readonly lastNamed = new Map<number, WorkItemIssue>();

  constructor(private readonly options: RecordOptions, uses: RecordUses) {
    this.store = uses.store;
    this.recordsRead = uses.recordsRead;
    this.times = uses.times;
    this.broadcastInbox = uses.broadcastInbox;
    this.storedRecord = uses.storedRecord;
  }

  /**
   * Reads the records of each archived work item at the daemon's start, since
   * no pass reads one. The archive calls it once it knows the stores
   * (`daemon-archive.ts#ArchiveSubject.recover`): read before that, a work item
   * whose folder an archive removed would be read as one that holds no record,
   * or in a folder a person made at its path, and the times of its blocks would
   * go. One whose folder is gone and that no store gives, as one whose store
   * does not read, is not read, so the times of its blocks stay.
   */
  readArchived(): void {
    for (const held of this.store.workItems()) {
      const { id, archivedAt, worktree } = held.item;
      if (archivedAt !== null && (this.storedRecord(id) !== undefined || existsSync(worktree))) this.readRecord(held);
    }
    this.flushTimes();
  }

  /** Whether the work item's folder is gone and no store of an archive that removed it gives its records, as after a person removed it by hand. */
  goneByHand({ item }: Held): boolean {
    return this.storedRecord(item.id) === undefined && !existsSync(item.worktree);
  }

  /** Gives a work item whose folder is gone the issue its branch names, as the daemon's start read it (`start-reads.ts#readAtStart`), and leaves the rest of what the daemon holds of its records. Where the folder came back meanwhile, the next read of its records takes the folder's own. */
  namedByBranch({ item }: Held, issue: WorkItemIssue): void {
    this.keep(item.id, { ...(this.recordsRead.get(item.id) ?? NO_RECORD), issue });
  }

  /** The issue of a work item whose folder does not name it: the one the store of the archive that removed the folder gives, or, where the folder is gone by hand, the one it last named, null where that is none, and undefined where the folder stands and answers. */
  issueWithoutFolder(held: Held): WorkItemIssue | null | undefined {
    const stored = this.storedRecord(held.item.id);
    if (stored !== undefined) return stored.issue;
    return this.goneByHand(held) ? (this.lastNamed.get(held.item.id) ?? null) : undefined;
  }

  /** Writes a decision made for a work item in place of asking the person into its record (`daemon.ts#Daemon.decided`). */
  decided(workItemId: number, decision: { kind: DecisionKind; says: string; grounds: string; heavy?: string | null; by?: string | null }): Decision | undefined {
    const held = this.store.workItem(workItemId);
    // What is kept of the decision, and whether it is refused, is decided before the record's writer is asked (`decision-handed.ts#decisionHanded`).
    const kept = decisionHanded(decision);
    if (!held || kept === undefined) return undefined;
    const written = this.writtenRecord(held, (text) => withDecision(text, kept));
    const id = written?.decisions.at(-1)?.id;
    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.decisions.find((each) => each.id === id);
  }

  /**
   * Writes a step left for the person into the work item's record, `left`,
   * as `decided` writes a decision: each text without the white space at its
   * ends, 2000 characters of each at most, and every client sent the lists.
   * It commits nothing. It returns the step as read back from the record, or
   * nothing where the work item is not kept or holds no directory of its
   * own, where a store of an archive that removed its folder stands, whatever
   * stands at the path, where what the step does, how or why is empty, and where the
   * record's writer throws, which the log then says.
   */
  leftStep(workItemId: number, step: { does: string; how: string; grounds: string; by: string }): LeftStep | undefined {
    const held = this.store.workItem(workItemId);
    if (!held) return undefined;
    const kept = { does: cutText(step.does.trim()), how: cutText(step.how.trim()), grounds: cutText(step.grounds.trim()), by: cutText(step.by.trim()) };
    if (kept.does === "" || kept.how === "" || kept.grounds === "") return undefined;
    const written = this.writtenRecord(held, (text) => withStep(text, kept));
    const id = written?.steps.at(-1)?.id;
    if (id === undefined) return undefined;
    this.broadcastInbox();
    return this.recordsRead.get(workItemId)?.steps.find((each) => each.id === id);
  }

  /**
   * Takes out of the work item's record the decisions and steps of those ids,
   * which a stage wrote and whose commit then failed, so the stage asked
   * again writes them once (`withoutBlock`). It commits nothing, and leaves
   * every other block as it stands. A block the record no longer holds, and
   * a record that cannot be written, are logged and left.
   */
  withdrawn(workItemId: number, written: { decisions: readonly number[]; steps: readonly number[] }): void {
    const held = this.store.workItem(workItemId);
    if (!held) return;
    this.writtenRecord(held, (text) => [...written.decisions.map((id) => ["decision", id] as const), ...written.steps.map((id) => ["step", id] as const)].reduce((kept, [is, id]) => withoutBlock(kept, is, id), text));
    this.broadcastInbox();
  }

  /**
   * Applies a change to the record of a work item's directory, through the
   * record's writer, and reads the record again for the lists. It gives the
   * record as the writer read it back, or nothing where the work item's
   * worktree holds no directory of its own or the writer throws, which the
   * log then says: the file is then as it stood. While a store of an archive
   * of the work item stands it writes nothing, neither in the store's copy nor
   * in a folder a person made at the worktree's path.
   */
  private writtenRecord(held: Held, change: (text: string) => string): DecisionRecord | undefined {
    if (this.storedRecord(held.item.id) !== undefined) return undefined;
    const directory = workItemDirectory(held.item.worktree, held.item.branch);
    if (directory === null) return undefined;
    let written: DecisionRecord;
    try {
      written = writeRecord(held.item.worktree, directory, change);
    } catch (error) {
      console.error(`the record was not written: ${error instanceof Error ? error.message : String(error)}`);
      return undefined;
    }
    this.readRecord(held);
    this.flushTimes();
    return written;
  }

  /** What the reader does not read of the `route` blocks of the routing in the work item's directory (`routing-declaration.ts#routeUnread`), and nothing where no directory or no routing stands or the routing cannot be read. */
  private routeUnreadOf(directory: string | null): { line: number; why: string }[] {
    if (directory === null) return [];
    let text: string | null = null;
    try {
      text = repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      text = null;
    }
    return text === null ? [] : routeUnread(text);
  }

  /**
   * Reads a work item's record of decisions, questions and steps from its worktree,
   * committed or not, or from the copy an archive's store holds, as stated below,
   * and answers whether it reads otherwise than at the last
   * read. A work item with no directory of its own there, or whose
   * directory holds no record, has no decision, no question and no step. A block the
   * reader refuses and a fence it names as not read are no decision, no
   * question and no step: each is kept as an unread line with the reader's reason, and
   * nothing is decided on it. A record that stands and cannot be read is one
   * unread line that says why: a record that is a link, one that is no plain
   * file and one over `REPOSITORY_FILE_BYTES` among them, as
   * `repositoryFileText` refuses each. Each block's time is the daemon's own,
   * from the store of the times. Beside the record it reads, in the same
   * directory, what the work item's records say of its chain
   * (`chain-records.ts`), with a verdict's reason or question cut at
   * `daemon-text.ts#STATE_TEXT_CHARS`; a work item with no directory of its own says
   * nothing of it. Beside them it reads the issue the work item was picked
   * from, from `issue.md` of the directory (`issue-record.ts#readIssueRecord`):
   * a record the reader refuses, or that cannot be read, is no issue, and the
   * log says why where the read changed. After the record's unread lines it
   * names each `route` block of the work item's routing that the reader does
   * not read, as the worktree holds the routing (`routeUnreadOf`). What it
   * read is handed to `records-sent.ts#recordSent`, which gives what a client
   * is sent of it. While a store of an archive of the work item stands, the
   * directory is the store's copy, whatever stands at the folder's path, and
   * the issue is the one the store gives. A store that holds no copy says
   * nothing of the records, so the read then takes the store's issue, and
   * leaves the rest of what the daemon held, and the times of its blocks, as
   * they stood. Where the folder is gone by hand, the issue is the one the work
   * item last named, and git is not asked for it.
   */
  readRecord(held: Held): boolean {
    const { item } = held;
    const stored = this.storedRecord(item.id);
    if (stored !== undefined && stored.copy === undefined) return this.keep(item.id, { ...(this.recordsRead.get(item.id) ?? NO_RECORD), issue: stored.issue });
    const directory = stored === undefined ? workItemDirectory(item.worktree, item.branch) : (stored.copy?.folder ?? null);
    let record: RecordTaken = NO_BLOCKS;
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, RECORD_FILE));
        if (text !== null) record = readDecisionRecord(text);
      } catch (error) {
        record = { cannotRead: error instanceof Error ? error.message : String(error) };
      }
    }
    const kept = this.issueWithoutFolder(held);
    const { issue, unread: issueUnread } = kept === undefined ? this.issueIn(directory) : { issue: kept, unread: null };
    const since = this.times.since(item.id, timedBlocks(record), (this.options.now ?? Date.now)());
    const read = recordSent({ record, issue, routeUnread: this.routeUnreadOf(directory), recorded: readChainRecords(directory), since });
    const changed = this.keep(item.id, read);
    if (changed && issueUnread !== null) console.error(`the issue's record of work item ${String(item.id)} names no issue: ${issueUnread}`);
    return changed;
  }

  /** Holds what was read of a work item's records for the lists, and answers whether it is another than was held. */
  private keep(id: number, read: RecordRead): boolean {
    const before = this.recordsRead.get(id) ?? NO_RECORD;
    this.recordsRead.set(id, read);
    if (read.issue !== null) this.lastNamed.set(id, read.issue);
    return JSON.stringify(read) !== JSON.stringify(before);
  }

  /** What an archive that removes the folder writes into its store of the work item's records: the path of its directory from the worktree's top, null where no directory is the work item's, and the issue the `issue.md` there names, committed or not, null where it is missing or does not read. */
  worktreeRecord({ item }: Held): { record: string | null; issue: WorkItemIssue | null } {
    const record = directoryFromTop(item);
    return { record, issue: this.issueIn(record === null ? null : join(item.worktree, record)).issue };
  }

  /** The issue the `issue.md` of a work item's directory names, with why it names none where the file stands and its reader refuses it or it cannot be read. */
  private issueIn(directory: string | null): { issue: WorkItemIssue | null; unread: string | null } {
    if (directory === null) return { issue: null, unread: null };
    try {
      const text = repositoryFileText(join(directory, ISSUE_FILE));
      const issue = text === null ? null : readIssueRecord(text);
      return { issue, unread: text !== null && issue === null ? "its reader refuses it" : null };
    } catch (error) {
      return { issue: null, unread: error instanceof Error ? error.message : String(error) };
    }
  }

  /** Writes the times of the records where a read or a drop changed them. The store holds a change in memory before it writes it, so where the write throws the log says so, and the daemon goes on with what it holds. */
  flushTimes(): void {
    try {
      this.times.flush();
    } catch (error) {
      console.error(`the times of the records were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
