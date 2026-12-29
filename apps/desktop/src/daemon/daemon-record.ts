// The record, one subject of the daemon: the decisions, the questions and
// the steps of a work item's record, the decisions and the steps a stage
// writes into it, its read for the lists with what the work item's records
// say of its chain and its issue, the request that read gives a work item
// that stands in none, and the times the daemon first read each
// of its blocks. A work item's records are read in its worktree, or, while a
// store of an archive that removed its folder stands, in that store's copy of
// them, where nothing is written. Where the folder is gone and no such store
// gives anything, as after a person removed it by hand, they are read from a
// commit of the work item's branch (`branch-record.ts`): at the daemon's start,
// and, for a work item that is not archived, in a pass that finds the branch at
// a commit no pass has read them at since the daemon started or last found the
// folder standing. Until such a read answers, the work item keeps
// what was last read of it. Its issue is the one it last named in the folder,
// or, after a start of the daemon, the one its branch named at that start. The
// root (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`RecordUses`).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { refusedLines } from "../shared/heavy-decision";
import type { Recorded } from "../shared/protocol-chain";
import type { Decision, DecisionKind, LeftStep, Question, Unread } from "../shared/protocol-decisions";
import type { WorkItemIssue } from "../shared/protocol-github";
import { type BranchAsked, type BranchRecord, RECORD_TEXTS, branchRecord, branchToAsk } from "./branch-record";
import { NOTHING_RECORDED } from "./chain-records";
import { cutText } from "./daemon-text";
import type { UnruledQuestionsSubject } from "./unruled-questions";
import { decisionHanded } from "./decision-handed";
import { RECORD_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { type DecisionRecord, withDecision, withStep, withoutBlock } from "./decision-record-text";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { type RecordFiles, filesOnDisk, readRecords } from "./record-files";
import { type RecordPlace, directoryFromTop, recordPlace } from "./record-source";
import type { RecordTimes } from "./record-times";
import { recordSent, timedBlocks } from "./records-sent";
import type { Held, RepositoryStore } from "./repositories";
import { takesRequest } from "./request-hold";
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

/** How long a pass waits for git to give the records a branch holds, in milliseconds, before it ends git and goes on. */
const BRANCH_READ_MS = 5_000;

/** The options of the daemon the record reads, each as `daemon.ts#DaemonOptions` states it. */
export interface RecordOptions {
  now?: () => number;
  branchReadMs?: number;
}

/** The state of the daemon the record reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface RecordUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** What was last read of each work item's record, by the work item's id, which the lists carry. */
  recordsRead: Map<number, RecordRead>;
  /** When the daemon first read each block of each work item's record. */
  times: RecordTimes;
  /** When the watch next reads each work item's pull request, by the work item's id. */
  pullRequestDue: Map<number, number>;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** What the store of an archive gives of the work item's records, from the moment the store stands, before git is asked to remove the folder, or undefined where no store of it stands (`daemon-archive.ts#ArchiveSubject.storedRecordOf`). */
  storedRecord: (workItemId: number) => StoredRecord | undefined;
  /** What a record owes the person beside what it holds, where no start of the chain comes to write it: what a commit the daemon keeps holds, and a step for each question of a stage nothing ruled on (`unruled-questions.ts`). */
  unruled: Pick<UnruledQuestionsSubject, "shown" | "shownWithoutFiles">;
}

export class RecordSubject {
  private readonly store: RepositoryStore;
  private readonly recordsRead: Map<number, RecordRead>;
  private readonly times: RecordTimes;
  private readonly pullRequestDue: RecordUses["pullRequestDue"];
  private readonly broadcastInbox: () => void;
  private readonly storedRecord: RecordUses["storedRecord"];
  private readonly unruled: RecordUses["unruled"];
  // The issue each work item last named, by its id, which stands for one whose folder is gone. It is kept apart from `recordsRead`, since a read while a folder is being removed finds the folder standing and its `issue.md` gone already.
  private readonly lastNamed = new Map<number, WorkItemIssue>();
  // The branch and its commit at which a pass last read the records of each work item whose folder is gone by hand, by the work item's id. A commit never changes, so while the branch stands there git is asked for nothing of them. A read in the folder or in a store takes the entry out.
  private readonly readAt = new Map<number, string>();
  // The branch and the directory on it that the last answered read of the branch found for each work item whose folder was gone by hand then, by the work item's id: null where the commit it read names none or more than one. A read that failed leaves the entry as it stands, and it is used while the folder is gone by hand and the branch still answers for the work item (`placeOf`).
  private readonly onBranch = new Map<number, { branch: string; directory: string | null }>();
  // What the last read of each such work item's branch threw where it failed, by the work item's id, so the log does not say it again at each pass. A read in the folder or in a store takes the entry out.
  private readonly failed = new Map<number, string>();

  constructor(private readonly options: RecordOptions, uses: RecordUses) {
    this.store = uses.store;
    this.recordsRead = uses.recordsRead;
    this.times = uses.times;
    this.pullRequestDue = uses.pullRequestDue;
    this.broadcastInbox = uses.broadcastInbox;
    this.storedRecord = uses.storedRecord;
    this.unruled = uses.unruled;
  }

  /**
   * Reads the records of each archived work item at the daemon's start, since
   * no pass reads one. The archive calls it once it knows the stores
   * (`daemon-archive.ts#ArchiveSubject.recover`): read before that, a work item
   * whose folder an archive removed would be read as one that holds no record,
   * or in a folder a person made at its path, and the times of its blocks would
   * go. One whose folder is gone and that no store gives, as one whose store
   * does not read, is not read here: where its branch answered at the start it
   * was read there (`readFromBranch`), and otherwise the times of its blocks stay.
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

  /** What the daemon holds of the records of a work item whose folder is gone by hand, or undefined where the folder is not. */
  heldWithoutFolder(held: Held): RecordRead | undefined {
    return this.goneByHand(held) ? (this.recordsRead.get(held.item.id) ?? NO_RECORD) : undefined;
  }

  /** The branch asked for the records of a work item whose folder is gone by hand, or null where the folder is not and where no branch answers for it (`branch-record.ts#branchToAsk`). */
  private branchAsked(held: Held): BranchAsked | null {
    return this.goneByHand(held) ? branchToAsk(held, this.store.workItems()) : null;
  }

  /**
   * Where the work item's committed records are read, by which its facts at a
   * commit, its inspection sheet, its late reversals and the look for its pull
   * request find them (`record-source.ts#recordPlace`). For a work item whose
   * folder is gone by hand it is the directory the last answered read of its
   * branch found there, and null before a read answered, where that read found
   * none, and where no branch answers for the work item now. It asks git
   * nothing.
   */
  placeOf(held: Held): RecordPlace | null {
    return recordPlace(held, this.storedRecord(held.item.id), () => {
      const found = this.onBranch.get(held.item.id);
      return found !== undefined && this.branchAsked(held)?.branch === found.branch ? found.directory : null;
    });
  }

  /** Holds the records of a work item whose folder is gone by hand, its issue among them, from the files its branch held at the daemon's start (`start-reads.ts#readAtStart`), and the directory they stood in there (`placeOf`). Where the folder came back meanwhile, the next read of its records takes the folder's own. */
  readFromBranch({ item }: Held, files: BranchRecord): void {
    if (item.branch !== null) this.onBranch.set(item.id, { branch: item.branch, directory: files.directory });
    this.take(item.id, files, this.issueIn(files).issue);
  }

  /**
   * Reads the records of a work item whose folder is gone by hand at `head`,
   * the commit a pass found its branch `branch` at, within
   * `RecordOptions.branchReadMs`, and answers whether they read otherwise than
   * what was held. It asks git nothing where a pass read them at that commit of
   * that branch already, where the folder is not gone by hand, where the work
   * item is archived and where no branch answers for it.
   * What was held stays, with the times of its blocks, where the commit does
   * not say (`branch-record.ts#branchRecord`), and where git failed or had not
   * answered in that time. The log says why, and not again while the folder
   * stays gone and the next reads fail for the same reason, and the next pass
   * tries again. A read that was answered gives the directory it found, or that it found none, to `placeOf`. The issue stays the one the work item last named.
   */
  async readAtHead({ item: { id } }: Held, { branch, head }: { branch: string; head: string }): Promise<boolean> {
    /** The branch to ask as the store and the disk stand now, or null where it is another by now, as after a delete, an archive, a rename or the folder's return. */
    const asked = (): BranchAsked | null => {
      const held = this.store.workItem(id);
      const found = held === undefined || held.item.archivedAt !== null ? null : this.branchAsked(held);
      return found?.branch === branch ? found : null;
    };
    const at = `${head} ${branch}`;
    const before = asked();
    if (before === null || this.readAt.get(id) === at) return false;
    let files: BranchRecord | null;
    try {
      files = await branchRecord(before, RECORD_TEXTS, AbortSignal.timeout(this.options.branchReadMs ?? BRANCH_READ_MS), head);
    } catch (error) {
      const said = error instanceof Error ? error.message : String(error);
      if (this.failed.get(id) !== said) console.error(`the records of work item ${String(id)}, whose folder is gone, were not read from its branch: ${said}`);
      this.failed.set(id, said);
      return false;
    }
    if (asked() === null) return false;
    this.readAt.set(id, at);
    this.onBranch.set(id, { branch, directory: files?.directory ?? null });
    if (files === null) return false;
    const changed = this.take(id, files, this.lastNamed.get(id) ?? null);
    this.flushTimes();
    return changed;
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
   * which a judgment wrote before a step of it that was not written
   * (`record-judgment.ts#recordJudgment`), so the judgment asked again writes
   * them once (`withoutBlock`). It commits nothing, and leaves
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
   * not read, as the directory holds the routing (`record-files.ts#readRecords`). What it
   * read is handed to `records-sent.ts#recordSent`, which gives what a client
   * is sent of it. While a store of an archive of the work item stands, the
   * directory is the store's copy, whatever stands at the folder's path, and
   * the issue is the one the store gives. A store that holds no copy says
   * nothing of the records, so the read then takes the store's issue, and
   * leaves the rest of what the daemon held, and the times of its blocks, as
   * they stood. Where the folder is gone by hand, it reads nothing: what the
   * daemon held and the times of its blocks stay as they stood, with the issue
   * the work item last named, until its branch answers (`readAtHead`). What the
   * record owes the person stands beside what it holds, in every one of these
   * reads (`RecordUses.unruled`), and is written by none.
   */
  readRecord(held: Held): boolean {
    const { item } = held;
    if (this.goneByHand(held)) return this.keep(item.id, { ...this.heldWithOwed(held), issue: this.lastNamed.get(item.id) ?? null });
    this.readAt.delete(item.id);
    this.failed.delete(item.id);
    const stored = this.storedRecord(item.id);
    if (stored !== undefined && stored.copy === undefined) return this.keep(item.id, { ...this.heldWithOwed(held), issue: stored.issue });
    const directory = stored === undefined ? workItemDirectory(item.worktree, item.branch) : (stored.copy?.folder ?? null);
    const files = filesOnDisk(directory);
    const { issue, unread: issueUnread } = stored === undefined ? this.issueIn(files) : { issue: stored.issue, unread: null };
    const changed = this.take(item.id, files, issue);
    if (changed && issueUnread !== null) console.error(`the issue's record of work item ${String(item.id)} names no issue: ${issueUnread}`);
    return changed;
  }

  /** Holds what the files of a work item's directory say, with that issue, and answers whether it is another than was held. Each block takes its time from the store of the times. */
  private take(id: number, files: RecordFiles, issue: WorkItemIssue | null): boolean {
    const { record: read, routeUnread, recorded } = readRecords(files);
    const held = this.store.workItem(id);
    const record = (held === undefined ? null : this.unruled.shown(held, read, files, recorded.verdict?.is === "undecided")) ?? read;
    const since = this.times.since(id, timedBlocks(record), (this.options.now ?? Date.now)());
    return this.keep(id, recordSent({ record, issue, routeUnread, recorded, since }));
  }

  /** What the daemon holds of the records of a work item no file of which is read now, with what its record owes the person as it was last read. */
  private heldWithOwed(held: Held): RecordRead {
    const { id } = held.item;
    const kept = this.recordsRead.get(id) ?? NO_RECORD;
    const record = this.unruled.shownWithoutFiles(held);
    if (record === null) return kept;
    const since = this.times.since(id, timedBlocks(record), (this.options.now ?? Date.now)());
    const { decisions, questions, steps } = recordSent({ record, issue: null, routeUnread: [], recorded: kept.recorded, since });
    return { ...kept, decisions, questions, steps };
  }

  /** Holds what was read of a work item's records for the lists, with the request that reading gives the work item (`givesRequest`), so no list carries an open question of the batch without the request that takes its answer, and answers whether the lists read otherwise than before. */
  private keep(id: number, read: RecordRead): boolean {
    const before = this.recordsRead.get(id) ?? NO_RECORD;
    this.recordsRead.set(id, read);
    if (read.issue !== null) this.lastNamed.set(id, read.issue);
    this.judgeAgain(id, before, read);
    return this.givesRequest(id, read) || JSON.stringify(read) !== JSON.stringify(before);
  }

  /**
   * Makes the work item's pull request due now where the stored one holds its
   * merge on the record (`PullRequest.recordHold`) and the
   * read finds another heavy decision that stands or another refusal than the
   * last did, so the merge is judged again at once, as at a person's read
   * (`daemon-clients.ts#ClientsSubject.decisionsRead`). A refusal is told by its
   * reason, since a block written above it moves its line. Where the hold is on what the
   * head holds and the worktree does not show, any change of the work item's
   * records may end it, and makes the pull request due. Any other write of
   * the record asks nothing of GitHub. The caller's send of the lists arranges
   * the watch's next turn.
   */
  private judgeAgain(id: number, before: RecordRead, read: RecordRead): void {
    const pullRequest = this.store.workItem(id)?.item.pullRequest;
    if (pullRequest?.recordHold === undefined) return;
    const holding = ({ decisions, unread }: RecordRead): string => JSON.stringify([decisions.flatMap(({ id: decision, state, says, heavy }) => (state === "decided" && typeof heavy === "string" ? [[decision, says, heavy]] : [])), refusedLines(unread).map(({ why }) => why)]);
    const changed = pullRequest.recordHold.apart === undefined ? holding(before) !== holding(read) : JSON.stringify(before) !== JSON.stringify(read);
    if (changed) this.pullRequestDue.set(id, Date.now());
  }

  /** Makes the work item's pull request due now where the stored one holds its merge on the record, or says that marks wait to be sent (`PullRequest.marksUnsent`), once its branch stands at another head: a commit, the person's or Owlery's own of a word of theirs, may end such a hold and change no record in the worktree, and one after the marks may be no mark. */
  judgeAtHead(id: number): void {
    const pullRequest = this.store.workItem(id)?.item.pullRequest;
    if (pullRequest?.recordHold !== undefined || pullRequest?.marksUnsent === true) this.pullRequestDue.set(id, Date.now());
  }

  /** Gives the work item a request of its own where `request-hold.ts#takesRequest` says that what was read of its record owes it one, and answers whether it did. The store holds the request whether or not its file was written, and the log then says so. */
  private givesRequest(id: number, { questions }: RecordRead): boolean {
    const held = this.store.workItem(id);
    if (held === undefined || !takesRequest(held.item, questions)) return false;
    try {
      this.store.setWorkItem(id, { request: this.store.newRequest() });
    } catch (error) {
      console.error(`the request of work item ${String(id)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    return true;
  }

  /** What an archive that removes the folder writes into its store of the work item's records: the path of its directory from the worktree's top, null where no directory is the work item's, and the issue the `issue.md` there names, committed or not, null where it is missing or does not read. */
  worktreeRecord({ item }: Held): { record: string | null; issue: WorkItemIssue | null } {
    const record = directoryFromTop(item);
    return { record, issue: this.issueIn(filesOnDisk(record === null ? null : join(item.worktree, record))).issue };
  }

  /** The issue the `issue.md` of a work item's directory names, with why it names none where the file stands and its reader refuses it or it cannot be read. */
  private issueIn(files: RecordFiles): { issue: WorkItemIssue | null; unread: string | null } {
    try {
      const text = files.text(ISSUE_FILE);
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
