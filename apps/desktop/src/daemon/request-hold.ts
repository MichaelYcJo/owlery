// How a request holds the chains of its work items, decided from what the
// chain's start (`daemon-chain-start.ts#ChainStartSubject`) reads: the hold's
// sentence, what a request's turn writes again or starts, who leaves a
// request at a stop and at the daemon's start, who takes one at the read of
// its record, and whether a stage that builds is owed the batch first. Each
// function takes what the subject read, and each read past its first check as
// a function it calls at the point and in the order the subject read it
// before the decisions stood here. None of
// them writes the store, starts a chain or sends a message: the subject keeps
// each read of a record (`ChainStartSubject.batchItemOf`), each start in
// turn, each write of the store, the leave at the daemon's start before
// `daemon.ts#Daemon.listen`, and their order, and the record's subject
// (`daemon-record.ts#RecordSubject`) makes the write at the read of a record.
import { type BatchItem, type RequestBatch, holdsBatch, openInBatch } from "../shared/batch";
import type { Chain } from "../shared/protocol-chain";
import type { Question } from "../shared/protocol-decisions";
import type { QuestionBlock } from "./decision-record-text";
import { joinedWithAnd } from "./daemon-text";

/** The questions of a work item's record as its request reads them: those of the record its worktree holds, or, where a person removed the folder by hand, those the daemon holds of it (`heldRecord`). */
export interface BatchRecord {
  questions: readonly Omit<QuestionBlock, "line">[];
}

/** The questions the daemon holds of a work item's record, as the lists carry them, in the form its request reads a record's in. */
export function heldRecord(questions: readonly Question[]): BatchRecord {
  return { questions: questions.map(({ id, asks, grounds, by, asked, sets, options, default: taken, answer }) => ({ id, asks, grounds, by, asked: asked ?? "park", sets: sets ?? null, options, default: taken, state: answer === null ? { is: "open" } : { is: "answered", answer } })) };
}

/** Whether a request's batch needs a word of the person's in a work item of it: the work item holds no batch, or a question of its batch stands open. */
export function needsWord(item: BatchItem): boolean {
  return !holdsBatch(item) || openInBatch(item.questions).length > 0;
}

/**
 * Why a start of a work item that holds its batch waits for its request,
 * from the batch of the other work items of its request
 * (`batch.ts#requestBatch`), or null where it stands in no
 * request: the sentence that names each of them that holds an open question
 * of its batch, "The work item waits for its request's answers: <titles>.";
 * where none does, the one that names each of them that holds no batch yet,
 * "The work item waits for its request's other work items to be framed:
 * <titles>."; and null where neither holds. A title is read only for a work
 * item the sentence names, in the order the batch lists them.
 */
export function holdSays(others: RequestBatch<BatchItem> | null, title: (id: number) => string): string | null {
  if (others === null) return null;
  const titled = (items: readonly BatchItem[]): string => joinedWithAnd(items.map(({ id }) => title(id)));
  const waiting = others.workItems.filter((item) => openInBatch(item.questions).length > 0);
  if (waiting.length > 0) return `${REQUEST_WAITS} for its request's answers: ${titled(waiting)}.`;
  return others.framing.length === 0 ? null : `${REQUEST_WAITS} for its request's other work items to be framed: ${titled(others.framing)}.`;
}

/** What the sentences of a chain that rests on its request's hold open with: `holdSays`, and what `daemon-chain-start.ts#ChainStartSubject.startRequest` writes where nothing runs in the work item for now. */
export const REQUEST_WAITS = "The work item waits";

/** What a chain that rested on its request's hold waited for, as a sentence of the past, from the sentence it rested with. A sentence that opens otherwise gives the request alone. */
export function waitedSays(says: string): string {
  return says.startsWith(REQUEST_WAITS) ? `It waited${says.slice(REQUEST_WAITS.length)}` : "It waited for its request.";
}

/** Whether a request's batch still holds its work items at the request's turn: one of them holds no batch yet, or a question of the batch stands open. */
export function turnHolds(batch: Pick<RequestBatch<BatchItem>, "framing" | "open">): boolean {
  return batch.framing.length > 0 || batch.open > 0;
}

/** The chain where it rests on its request's hold (`Chain.waits`), and undefined where it does not. */
export function restingOnHold(chain: Chain | null | undefined): Chain | undefined {
  return chain?.state === "rested" && chain.waits === "request" ? chain : undefined;
}

/** The chain a request's turn writes again while the batch holds it: a chain that rests on the hold, with the hold's sentence as it stands now, where that sentence is one and differs from the one it holds; and null otherwise. The sentence is read only for a chain that rests on the hold. */
export function heldAgain(resting: Chain | undefined, says: () => string | null): Chain | null {
  const now = resting === undefined ? null : says();
  return resting !== undefined && now !== null && now !== resting.says ? { ...resting, says: now } : null;
}

/** Whether a request's turn starts a work item's chain once its batch no longer holds it: a chain `parked` whose record holds no open question, or one that rests on the hold. Whether it rests on the hold is read only for a chain that is not so parked. */
export function startsAtTurn(chain: Chain | null | undefined, record: BatchRecord | null | undefined, resting: () => Chain | undefined): boolean {
  const parked = chain?.state === "parked" && !(record?.questions ?? []).some((question) => question.state.is === "open");
  return parked || resting() !== undefined;
}

/** A work item as the leave of a request reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface RequestItem {
  id: number;
  archivedAt: number | null;
  chain: Pick<Chain, "state"> | null;
  request: number | null;
}

/**
 * Whether the write of a chain gives its work item a request of its own
 * (`ChainStartSubject.chainSet`): the chain is `stopped`, and the work item,
 * as the store holds it before the write, stands in a request and
 * holds no batch, so it leaves the request for good. A work item that holds
 * its batch keeps its request at a stop, since its batch is part of the
 * request's answers. The work item is read only for a chain that stops, and
 * its batch only where it names a request.
 */
export function leavesAtStop<H extends { item: Pick<RequestItem, "request"> }>(chain: Pick<Chain, "state">, reads: { held: () => H | undefined; holds: (held: H) => boolean }): boolean {
  const held = chain.state === "stopped" ? reads.held() : undefined;
  return held !== undefined && held.item.request !== null && !reads.holds(held);
}

/**
 * Whether the daemon's start gives a work item a request of its own, for a
 * chain stored `stopped` in a request that no write of
 * `ChainStartSubject.chainSet` left: a work item that is not archived, whose
 * chain reads `stopped`, whose request another work item of the store,
 * archived or not, names, and that holds no batch. A work item alone in its
 * request keeps its id, and so does one whose chain the store's load read
 * `running` (`RepositoryStore#cutAtLoad`): the daemon's end cut it, and its
 * start again leaves the request where it is refused and the chain is stored
 * `stopped` (`chain-restart.ts#restartStopped`). Whether another names
 * the request is read only for a work item that passes the first checks, and
 * its batch only where another does.
 */
export function leavesAtStart<H extends { item: RequestItem }>(held: H, reads: { cut: (id: number) => boolean; shared: (held: H) => boolean; holds: (held: H) => boolean }): boolean {
  const { item } = held;
  if (item.archivedAt !== null || item.chain?.state !== "stopped" || item.request === null || reads.cut(item.id)) return false;
  if (!reads.shared(held)) return false;
  return !reads.holds(held);
}

/**
 * Whether the read of a work item's record gives the work item a request of
 * its own (`daemon-record.ts#RecordSubject`): it is not archived, it stands in
 * no request, and the record holds an open question of the batch. Such a
 * question is answered through a request alone, and no hand-over gave this
 * work item one, as where the branch a person picked carries the question or
 * a pane's chain command wrote it.
 */
export function takesRequest(item: Pick<RequestItem, "archivedAt" | "request">, questions: BatchItem["questions"]): boolean {
  return item.archivedAt === null && item.request === null && openInBatch(questions).length > 0;
}

/** Whether the daemon writes a work item's batch before a stage that builds the work or builds on it: the work item stands in a request, and holds no batch. Its batch is read only where it names a request. */
export function batchOwed(item: Pick<RequestItem, "request">, holds: () => boolean): boolean {
  return item.request !== null && !holds();
}
