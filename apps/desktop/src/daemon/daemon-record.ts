// The record, one subject of the daemon: the decisions, the questions and
// the steps of a work item's record, the decisions and the steps a stage
// writes into it, its read for the lists with what the work item's records
// say of its chain and its issue, and the times the daemon first read each
// of its blocks. The root (`daemon.ts#Daemon`) builds it once, and passes it
// by name the state it reads that other subjects share and the acts of
// other subjects it calls (`RecordUses`).
import { join } from "node:path";
import type { Recorded } from "../shared/protocol-chain";
import type { Decision, DecisionKind, LeftStep, Question, Unread } from "../shared/protocol-decisions";
import type { WorkItemIssue } from "../shared/protocol-github";
import { NOTHING_RECORDED, readChainRecords } from "./chain-records";
import { cutText } from "./daemon-text";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { type DecisionRecord, readDecisionRecord, withDecision, withStep, withoutBlock } from "./decision-record-text";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import type { RecordTimes } from "./record-times";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { routeUnread } from "./routing-declaration";

/** The kinds of a decision. */
const DECISION_KINDS: readonly DecisionKind[] = ["route", "default", "scope", "answered", "chosen", "fold", "local"];

/** What the daemon holds of one read of a work item's record and of its records of the chain, as a client is sent it. */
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

/** What the records say of the chain as a client is sent it: a verdict's reason or question cut at `daemon-text.ts#STATE_TEXT_CHARS`. */
function recordedOf(recorded: Recorded): Recorded {
  const { verdict } = recorded;
  return verdict === null ? recorded : { ...recorded, verdict: { ...verdict, says: cutText(verdict.says) } };
}

/** What a work item holds of its records where its worktree holds none. */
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
}

export class RecordSubject {
  private readonly store: RepositoryStore;
  private readonly recordsRead: Map<number, RecordRead>;
  private readonly times: RecordTimes;
  private readonly broadcastInbox: () => void;

  constructor(private readonly options: RecordOptions, uses: RecordUses) {
    this.store = uses.store;
    this.recordsRead = uses.recordsRead;
    this.times = uses.times;
    this.broadcastInbox = uses.broadcastInbox;
    // No pass reads an archived work item, so its record is read here, at the daemon's start, and at its archive.
    for (const held of this.store.workItems()) if (held.item.archivedAt !== null) this.readRecord(held);
    this.flushTimes();
  }

  /** Writes a decision made for a work item in place of asking the person into its record (`daemon.ts#Daemon.decided`). */
  decided(workItemId: number, decision: { kind: DecisionKind; says: string; grounds: string; heavy?: string | null; by?: string | null }): Decision | undefined {
    const { kind, says, grounds, heavy = null, by = null } = (typeof decision === "object" && decision !== null ? decision : {}) as { kind?: unknown; says?: unknown; grounds?: unknown; heavy?: unknown; by?: unknown };
    const held = this.store.workItem(workItemId);
    if (!held || !DECISION_KINDS.includes(kind as DecisionKind) || typeof says !== "string" || typeof grounds !== "string" || (heavy !== null && typeof heavy !== "string") || (by !== null && typeof by !== "string")) return undefined;
    const kept = { kind: kind as DecisionKind, decided: cutText(says.trim()), grounds: cutText(grounds.trim()), heavy: heavy === null ? null : cutText(heavy.trim()), by: by === null ? null : cutText(by.trim()) };
    if (kept.decided === "" || kept.grounds === "" || kept.heavy === "" || kept.by === "") return undefined;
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
   * own, where what the step does, how or why is empty, and where the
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
   * log then says: the file is then as it stood.
   */
  private writtenRecord(held: Held, change: (text: string) => string): DecisionRecord | undefined {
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

  /** What the reader does not read of the `route` blocks of the routing in the work item's directory, each with `file` naming `routing.md` (`routing-declaration.ts#routeUnread`), and nothing where no directory or no routing stands or the routing cannot be read. */
  private routeUnreadOf(directory: string | null): { line: number; why: string }[] {
    if (directory === null) return [];
    let text: string | null = null;
    try {
      text = repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      text = null;
    }
    return text === null ? [] : routeUnread(text).map(({ line, why }) => ({ line, why, file: ROUTING_FILE }));
  }

  /**
   * Reads a work item's record of decisions, questions and steps from its worktree,
   * committed or not, and answers whether it reads otherwise than at the last
   * read. A work item whose worktree holds no directory of its own, or whose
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
   * not read, as the worktree holds the routing (`routeUnreadOf`).
   */
  readRecord({ item }: Held): boolean {
    const directory = workItemDirectory(item.worktree, item.branch);
    let record: Pick<DecisionRecord, "decisions" | "questions" | "noBatch" | "steps" | "refusals" | "notices"> = { decisions: [], questions: [], noBatch: null, steps: [], refusals: [], notices: [] };
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, RECORD_FILE));
        if (text !== null) record = readDecisionRecord(text);
      } catch (error) {
        record = { ...record, refusals: [{ line: 1, why: `the record cannot be read: ${error instanceof Error ? error.message : String(error)}` }] };
      }
    }
    let issue: WorkItemIssue | null = null;
    let issueUnread: string | null = null;
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, ISSUE_FILE));
        issue = text === null ? null : readIssueRecord(text);
        if (text !== null && issue === null) issueUnread = "its reader refuses it";
      } catch (error) {
        issueUnread = error instanceof Error ? error.message : String(error);
      }
    }
    const since = this.times.since(item.id, [...record.decisions, ...record.questions].map(({ id, state }) => ({ id, state: state.is })), (this.options.now ?? Date.now)());
    const read: RecordRead = {
      decisions: record.decisions.map(({ id, kind, decided, grounds, heavy, by, state }) => ({
        id,
        kind,
        says: decided,
        grounds,
        // A decision with no weight carries no such field, as a daemon of an earlier build sent every decision.
        ...(heavy === null ? {} : { heavy }),
        by,
        state: state.is,
        reversal: state.is === "decided" ? null : state.message,
        landed: state.is === "applied" ? state.commit : state.is === "carried" ? state.home : null,
        since: since.get(id) ?? null,
      })),
      // A question of the batch says so, and a question that parks says nothing of it, as a daemon of an earlier build sent every question.
      questions: record.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, state }) => ({ id, asks, grounds, by, ...(asked === "batch" ? { asked, sets } : {}), options: options.map(({ label, implies }) => ({ label, implies })), default: taken, answer: state.is === "answered" ? state.answer : null, since: since.get(id) ?? null })),
      ...(record.noBatch === null ? {} : { noBatch: record.noBatch }),
      steps: record.steps.map(({ id, does, how, grounds, by, state }) => ({ id, does, how, grounds, by, state })),
      unread: [...[...record.refusals, ...record.notices].map(({ line, why }) => ({ line, why })).sort((a, b) => a.line - b.line), ...this.routeUnreadOf(directory)],
      issue,
      recorded: recordedOf(readChainRecords(directory)),
    };
    const before = this.recordsRead.get(item.id);
    this.recordsRead.set(item.id, read);
    const changed = JSON.stringify(read) !== JSON.stringify(before ?? NO_RECORD);
    if (changed && issueUnread !== null) console.error(`the issue's record of work item ${String(item.id)} names no issue: ${issueUnread}`);
    return changed;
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
