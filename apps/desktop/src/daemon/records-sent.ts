// What a client is sent of a work item's records, decided from what the
// daemon read of them: the record of its decisions, questions and steps with
// the lines the reader did not read, the issue it was picked from and what
// its records say of its chain, as the lists carry each work item
// (`daemon-record.ts#RecordRead`), and the records of its inspection sheet,
// as a `readBackRecords` is answered. The record's subject
// (`daemon-record.ts#RecordSubject`) has the files read, on disk or in a commit
// (`record-files.ts`), and asks the times store for each block's first time, and the reads' subject
// (`daemon-reads.ts#ReadsSubject.readBackRecords`) reads the sheet's records
// at the head; each hands this module what it read. This module reads no
// file and no state of the daemon.
import type { BackRecords } from "../shared/protocol-back-records";
import type { Recorded } from "../shared/protocol-chain";
import type { WorkItemIssue } from "../shared/protocol-github";
import { cutText } from "./daemon-text";
import type { RecordRead } from "./daemon-record";
import { ROUTING_FILE } from "./decision-record";
import type { DecisionRecord } from "./decision-record-text";

/** What the reader gave of a work item's record. */
export type RecordBlocks = Pick<DecisionRecord, "decisions" | "questions" | "noBatch" | "stageQuestions" | "steps" | "refusals" | "notices">;

/** A work item's record as the subject read it: what the reader gave, or why the record that stands cannot be read. */
export type RecordTaken = RecordBlocks | { cannotRead: string };

/** The record of a work item with no directory of its own, or whose directory holds no record. */
export const NO_BLOCKS: RecordBlocks = { decisions: [], questions: [], noBatch: null, stageQuestions: [], steps: [], refusals: [], notices: [] };

/** What the daemon read of a work item's records, as `recordSent` takes it. */
export interface RecordsRead {
  record: RecordTaken;
  issue: WorkItemIssue | null;
  /** Each `route` block of the routing in the work item's directory that the reader does not read (`routing-declaration.ts#routeUnread`). */
  routeUnread: readonly { line: number; why: string }[];
  /** What the work item's records say of its chain (`chain-records.ts#readChainRecords`). */
  recorded: Recorded;
  /** The daemon's clock when it first read each block, by the block's id, as the times store answered (`record-times.ts#RecordTimes.since`). */
  since: ReadonlyMap<number, number>;
}

/** The blocks of a record whose first time the times store keeps, each with its state: its decisions and its questions, and none of a record that cannot be read. */
export function timedBlocks(record: RecordTaken): { id: number; state: string }[] {
  if ("cannotRead" in record) return [];
  return [...record.decisions, ...record.questions].map(({ id, state }) => ({ id, state: state.is }));
}

/** What the records say of the chain as a client is sent it: a verdict's reason or question cut at `daemon-text.ts#STATE_TEXT_CHARS`. */
function recordedOf(recorded: Recorded): Recorded {
  const { verdict } = recorded;
  return verdict === null ? recorded : { ...recorded, verdict: { ...verdict, says: cutText(verdict.says) } };
}

/**
 * A work item's records as a client is sent them. Each decision carries
 * its state, the person's message where it is not `decided`, the commit
 * the fix pass named or the home it went to where it is `applied` or
 * `carried`, and why its reversal was not carried out where it is `returned`; each
 * question carries its answer where it has one, and says it is of the batch
 * where it is. A block the reader refuses and a fence it names as not read
 * are each an unread line with the reader's reason, in the order of their
 * line, and each `route` block of the routing the reader does not read
 * follows them with `file` naming `routing.md`. A record that cannot be
 * read is one unread line that says why, and holds no decision, no question
 * and no step. A block the times store gave no time has none.
 */
export function recordSent({ record, issue, routeUnread, recorded, since }: RecordsRead): RecordRead {
  const read = "cannotRead" in record ? { ...NO_BLOCKS, refusals: [{ line: 1, why: `the record cannot be read: ${record.cannotRead}` }] } : record;
  return {
    decisions: read.decisions.map(({ id, kind, decided, grounds, heavy, by, state }) => ({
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
      ...(state.is === "returned" ? { why: state.why } : {}),
      since: since.get(id) ?? null,
    })),
    // A question of the batch says so, and a question that parks says nothing of it, as a daemon of an earlier build sent every question.
    questions: read.questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, state }) => ({ id, asks, grounds, by, ...(asked === "batch" ? { asked, sets } : {}), options: options.map(({ label, implies }) => ({ label, implies })), default: taken, answer: state.is === "answered" ? state.answer : null, since: since.get(id) ?? null })),
    ...(read.noBatch === null ? {} : { noBatch: read.noBatch }),
    steps: read.steps.map(({ id, does, how, grounds, by, state }) => ({ id, does, how, grounds, by, state })),
    unread: [...[...read.refusals, ...read.notices].map(({ line, why }) => ({ line, why })).sort((a, b) => a.line - b.line), ...routeUnread.map(({ line, why }) => ({ line, why, file: ROUTING_FILE }))],
    issue,
    recorded: recordedOf(recorded),
  };
}

/** What the records say for the inspection sheet as a client is sent it: each string cut at `daemon-text.ts#STATE_TEXT_CHARS`. */
export function backRecordsSent(records: BackRecords): BackRecords {
  const { record, lapsedBy } = records;
  return {
    head: records.head,
    record: record === null ? null : { ...record, commit: cutText(record.commit), branch: cutText(record.branch), base: cutText(record.base), item: cutText(record.item), gate: cutText(record.gate), builtBy: record.builtBy.map(cutText), inspectedBy: cutText(record.inspectedBy), model: cutText(record.model), rules: cutText(record.rules) },
    ...(records.testRunner === undefined ? {} : { testRunner: cutText(records.testRunner) }),
    lapsedBy: lapsedBy === null ? null : { commit: lapsedBy.commit, subject: cutText(lapsedBy.subject) },
    ...(records.earlier === undefined
      ? {}
      : {
          earlier: records.earlier.map((earlier) => ({
            ...earlier,
            lapsedBy: earlier.lapsedBy === null ? null : { ...earlier.lapsedBy, subject: cutText(earlier.lapsedBy.subject) },
            ...(earlier.cameBack === undefined ? {} : { cameBack: earlier.cameBack.map((fix) => ({ ...fix, name: cutText(fix.name), answer: cutText(fix.answer) })) }),
          })),
        }),
    rounds: records.rounds.map((round) => ({
      ...round,
      findings: round.findings.map((finding) => ({
        ...finding,
        says: cutText(finding.says),
        severity: cutText(finding.severity),
        places: finding.places.map(({ path, lines }) => ({ path: cutText(path), lines: cutText(lines) })),
        close: finding.close === null ? null : { ...finding.close, home: cutText(finding.close.home), answer: cutText(finding.close.answer) },
      })),
    })),
    refusals: records.refusals,
    unreadRefusals: records.unreadRefusals,
    left: records.left.map((stage) => ({ ...stage, paths: stage.paths.map(cutText), read: cutText(stage.read) })),
  };
}
