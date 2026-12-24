// The batch of a request: the questions for the person of the work items one
// creation hands over, asked once before the first work item's first edit.
// The daemon and the window both read a request through `requestBatch`, so the
// hold the daemon keeps and what the window shows follow one rule.
import type { Question } from "./protocol-decisions";
import type { WorkItem } from "./protocol-work-item";

/** What the reading of a request reads of a work item: a `WorkItem` the lists carry, or what the daemon reads of one (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`). */
export interface BatchItem {
  id: number;
  archivedAt: number | null;
  questions: readonly Pick<Question, "asked" | "answer">[];
  request?: number | null;
  noBatch?: string | null;
}

/** A request's batch as `requestBatch` reads it. */
export interface RequestBatch<T extends BatchItem = WorkItem> {
  request: number;
  /** The request's work items that are not archived, in the order they were made. A work item whose chain stopped before its batch names a request of its own from that stop on (`daemon-chain-start.ts#ChainStartSubject.chainSet`), or from the next daemon's start where its daemon ended during the stage (`daemon-chain-start.ts#ChainStartSubject.leaveAtStart`), so the request it left does not list it. */
  workItems: T[];
  /** Those among them that hold no batch yet: no question asked in the batch and no `batch: none`. */
  framing: T[];
  /** How many questions of the batch stand open across them. */
  open: number;
  /** No work item is framing, and a question is open. */
  ready: boolean;
}

/** Whether a question is one of the batch's. A question a daemon of an earlier build sent says nothing of it, and is one that parks. */
export function inBatch(question: Pick<Question, "asked">): boolean {
  return question.asked === "batch";
}

/** The questions of the batch that stand open among those given, in their order. */
export function openInBatch<Q extends Pick<Question, "asked" | "answer">>(questions: readonly Q[]): Q[] {
  return questions.filter((question) => inBatch(question) && question.answer === null);
}

/** Whether a work item holds its batch: a question asked in the batch, open or answered, or the grounds of a `batch: none` block. */
export function holdsBatch(item: Pick<BatchItem, "questions" | "noBatch">): boolean {
  return item.questions.some(inBatch) || (item.noBatch ?? null) !== null;
}

/**
 * The batch of the request given, from the work items given: the work items
 * of that request, without each that is archived, in the order of their
 * ids, which is the order they were made; those among them that hold no
 * batch yet; how many
 * questions of the batch stand open across them; and whether the request is
 * ready, no work item framing and a question open. A work item that names no
 * request is of none.
 */
export function requestBatch<T extends BatchItem>(workItems: readonly T[], request: number): RequestBatch<T> {
  const members = workItems.filter((item) => (item.request ?? null) === request && item.archivedAt === null).sort((a, b) => a.id - b.id);
  const framing = members.filter((item) => !holdsBatch(item));
  const open = members.reduce((count, item) => count + openInBatch(item.questions).length, 0);
  return { request, workItems: members, framing, open, ready: framing.length === 0 && open > 0 };
}
