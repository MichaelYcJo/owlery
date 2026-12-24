// The person's word at the message, decided from what the word's subject
// (`daemon-word.ts#WordSubject`) and the route's
// (`daemon-route.ts#RouteSubject`) read: whether an answer to the questions
// that park and the answers of a request's batch are taken, checked against
// the record as it stands at the write, the routing a route answer rewrites,
// and the models the answers to the questions of a model choose. Each
// function takes what the subject read, and each read it takes later as a
// function it calls at the point and in the order the subject read it before
// the decisions stood here. None of them writes, commits, starts a command or
// sends a message: the subjects keep each of those acts, and their order.
import type { WordOwed } from "../shared/protocol-work-item";
import { JUDGED_LABEL } from "../shared/protocol-route";
import { type PairKey, pairKey, ROLE_STAGES } from "../shared/protocol-roles";
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type StageName } from "../shared/stage-models";
import type { StageRange } from "../shared/stage-ranges";
import { type BatchItem, type RequestBatch, requestBatch } from "../shared/batch";
import { type BatchRoute, rerouted, routeChoiceOf } from "./chain/routing";
import { cutText, joinedWithAnd } from "./daemon-text";
import { type DecisionRecord, readDecisionRecord, withAnswer } from "./decision-record-text";
import { chosenModels, routeRows, withModels } from "./routing-declaration";
import { modelFor } from "./stage-models";
import type { Stage } from "./workflow";

/** A word refused, with the sentence the client is sent. */
export interface Refused {
  refused: string;
}

/** What an `answerQuestions` of another shape is refused with. */
export const PARK_SHAPE = "an answer names a work item and gives an answer to each of its open questions";

/** What an `answerBatch` of another shape is refused with. */
export const BATCH_SHAPE = "an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch";

/** Why an `answerQuestions` does not answer a question of the batch. */
export function inBatchSays(questionId: number): string {
  return `Question ${String(questionId)} is asked in the batch, and is answered with the rest of its request on the question screen.`;
}

/** Why a word is not written where git gave a reason the worktree takes no commit (`worktree-stands.ts#whyNoCommit`). */
export function noCommitSays(why: string): string {
  return `Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`;
}

/** Why a word is not written into a work item whose folder is gone with no archive's store to restore it from, as after a person removed it by hand: its worktree stood at `worktree`. It speaks of the work item alone and asks for what was not written, since a batch refused between two of its writes keeps the answers written before. */
export function folderGoneSays(worktree: string): string {
  return `Nothing was written into the work item, since its folder ${worktree} is gone. Once its worktree stands there again on its branch, send again what was not written.`;
}

/** The message's answer to one question that parks. */
export interface ParkAnswer {
  questionId: number;
  answer: string;
}

/** The work item and the answers of an `answerQuestions`, or its refusal where the message is of another shape. */
export function parkGiven(message: { workItemId: unknown; answers: unknown }): Refused | { workItemId: number; given: ParkAnswer[] } {
  const { workItemId, answers } = message;
  const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { questionId?: unknown; answer?: unknown }) : undefined;
  if (typeof workItemId !== "number" || !given || !given.every((answer) => typeof answer.questionId === "number" && typeof answer.answer === "string")) return { refused: PARK_SHAPE };
  return { workItemId, given: given as ParkAnswer[] };
}

/**
 * The record's text with the answers to the questions that park written,
 * each trimmed and cut at the length the lists carry, or the refusal of the
 * first of these that holds against the text: no question that parks stands
 * open and none of the batch is answered, a work item that waits for no
 * answer; an answer to an open question of the batch, which its request's
 * answer takes (`inBatchSays`); an id that is no open question that parks; a
 * question answered twice; an answer empty once trimmed; and an open
 * question that parks left without an answer. The text is the one the
 * record's writer applies the change to, so the answers are held against the
 * record as it stands at the write.
 */
export function parkAnswered(text: string, workItemId: number, given: readonly ParkAnswer[]): Refused | { text: string } {
  const questions = readDecisionRecord(text).questions;
  const open = questions.filter((question) => question.asked === "park" && question.state.is === "open");
  const batched = given.find(({ questionId }) => questions.some((question) => question.id === questionId && question.asked === "batch" && question.state.is === "open"));
  if (open.length === 0 && batched === undefined) return { refused: `Work item ${String(workItemId)} waits for no answer.` };
  const said = new Map<number, string>();
  for (const { questionId, answer } of given) {
    if (questionId === batched?.questionId) return { refused: inBatchSays(questionId) };
    if (!open.some((question) => question.id === questionId)) return { refused: `Work item ${String(workItemId)} holds no open question ${String(questionId)}.` };
    if (said.has(questionId)) return { refused: `Question ${String(questionId)} is answered twice.` };
    said.set(questionId, cutText(answer.trim()));
    if (said.get(questionId) === "") return { refused: `Give an answer to question ${String(questionId)}.` };
  }
  const left = open.find((question) => !said.has(question.id));
  if (left) return { refused: `Question ${String(left.id)} has no answer.` };
  return { text: [...said].reduce((next, [questionId, answer]) => withAnswer(next, questionId, answer), text) };
}

/** The message's answer to one question of a request's batch. */
export interface BatchAnswer {
  workItemId: number;
  questionId: number;
  answer: string;
}

/** The request and the answers of an `answerBatch`, or its refusal where the message is of another shape (`BATCH_SHAPE`). */
export function batchGiven(message: { request: unknown; answers: unknown }): Refused | { request: number; given: BatchAnswer[] } {
  const { request, answers } = message;
  const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { workItemId?: unknown; questionId?: unknown; answer?: unknown }) : undefined;
  if (typeof request !== "number" || !given || !given.every((answer) => typeof answer.workItemId === "number" && typeof answer.questionId === "number" && typeof answer.answer === "string")) return { refused: BATCH_SHAPE };
  return { request, given: given as BatchAnswer[] };
}

/** A work item of the request as the batch reads it (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`), with the record of its worktree. */
export type BatchRead = BatchItem & { title: string; record: Pick<DecisionRecord, "questions"> | null };

/** The answers each work item of a request takes, by the work item's id and then by the question's: each trimmed and cut at the length the lists carry. */
export type BatchSaid = Map<number, Map<number, string>>;

/**
 * The answers each work item of the request takes, with the request's batch
 * read from its work items (`batch.ts#requestBatch`), or the refusal of the
 * first of these that holds: a request no work item bears, read before any
 * record is; a batch a work item of which is still being framed, named by
 * their titles; a batch that waits for no answer; an answer that names no
 * open question of the batch of a work item of the request, a question
 * answered twice, an answer empty once trimmed, and an answer to a question
 * that sets the route or a stage's model that names none of its options, in
 * the order the message gives them; and an open question of the batch left
 * without an answer, in the order of the batch's work items. `members` are
 * the work items the store holds for the request, and `batchItemOf` reads
 * one's record from its worktree.
 */
export function batchTaken<H>(request: number, given: readonly BatchAnswer[], members: readonly H[], batchItemOf: (held: H) => BatchRead): Refused | { batch: RequestBatch<BatchRead & { held: H }>; said: BatchSaid } {
  if (members.length === 0) return { refused: `no request ${String(request)}` };
  const batch = requestBatch(
    members.map((held) => ({ ...batchItemOf(held), held })),
    request,
  );
  if (batch.framing.length > 0) return { refused: `The request's batch is not ready: ${joinedWithAnd(batch.framing.map(({ title }) => title))} ${batch.framing.length === 1 ? "is" : "are"} still being framed.` };
  if (batch.open === 0) return { refused: `Request ${String(request)} waits for no answer.` };
  const said: BatchSaid = new Map();
  for (const { workItemId, questionId, answer } of given) {
    const question = batch.workItems.find(({ id }) => id === workItemId)?.record?.questions.find((each) => each.id === questionId && each.asked === "batch" && each.state.is === "open");
    if (question === undefined) return { refused: `Work item ${String(workItemId)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.` };
    const own = said.get(workItemId) ?? new Map<number, string>();
    if (own.has(questionId)) return { refused: `Question ${String(questionId)} of work item ${String(workItemId)} is answered twice.` };
    const typed = cutText(answer.trim());
    if (typed === "") return { refused: `Give an answer to question ${String(questionId)} of work item ${String(workItemId)}.` };
    if (question.sets !== null && !question.options.some(({ label }) => label === typed)) return { refused: `Question ${String(questionId)} of work item ${String(workItemId)} takes one of its options: ${joinedWithAnd(question.options.map(({ label }) => label), "or")}.` };
    own.set(questionId, typed);
    said.set(workItemId, own);
  }
  for (const { id, record } of batch.workItems) {
    const left = (record?.questions ?? []).find((question) => question.asked === "batch" && question.state.is === "open" && !said.get(id)?.has(question.id));
    if (left !== undefined) return { refused: `Question ${String(left.id)} of work item ${String(id)} has no answer.` };
  }
  return { batch, said };
}

/** What a work item of the batch that takes an answer reads once git has said where its worktree stands, each where `batchItemTaken` asks for it. */
export interface ItemReads<I> {
  /** The one directory of the worktree's records that names the work item's branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: () => string | null;
  /** The work item as the store holds it now, which git answered in a later turn of the daemon's thread than the one that took the message, or undefined where it holds none. */
  viewed: () => I | undefined;
  /** What the commit of the person's change of the route in the work item's view waits for, as the lists carry it (`daemon-route.ts#RouteSubject.routeOwedOf`). */
  routeOwed: (item: I) => WordOwed | null;
}

/** A stage's model the person answered, by the option's label. */
export interface ModelAnswered {
  stage: StageName;
  label: string;
}

/**
 * What a work item of the batch writes once git has said where its worktree
 * stands, given the record the batch read and the answers it takes: the
 * directory of its records, the answer to its question that sets the route,
 * or null where none was answered, and each answer to a question that sets a
 * stage's model, in the order of the record. It refuses with git's reason the
 * worktree takes no commit (`noCommitSays`), for a worktree that holds no
 * directory of the work item, and for an answer to the route while the
 * person's change of the route in the work item's view waits for its commit
 * (`StoredWorkItem.routeChange`), with what it waits for: the person's change
 * came first, so the batch's later answer would be committed under it, out of
 * their order.
 */
export function batchItemTaken<I extends { routeChange: unknown }>(id: number, record: Pick<DecisionRecord, "questions"> | null, own: ReadonlyMap<number, string>, why: string | null, reads: ItemReads<I>): Refused | { directory: string; route: string | null; models: ModelAnswered[] } {
  if (why !== null) return { refused: noCommitSays(why) };
  const directory = reads.directory();
  if (directory === null) return { refused: `Work item ${String(id)} has no record of decisions.` };
  const questions = record?.questions ?? [];
  const routed = questions.find((question) => question.sets === "route" && own.has(question.id));
  const viewed = reads.viewed();
  if (routed !== undefined && viewed !== undefined && viewed.routeChange !== null) return { refused: `Your change of work item ${String(id)}'s route in its view is not in routing.md yet: ${reads.routeOwed(viewed)?.why ?? "its commit is under way"}. Answer its route once Owlery has committed it.` };
  const models = questions.flatMap((question) => (question.sets !== null && question.sets !== "route" && own.has(question.id) ? [{ stage: question.sets.slice("model ".length) as StageName, label: own.get(question.id) ?? "" }] : []));
  return { directory, route: routed === undefined ? null : (own.get(routed.id) ?? ""), models };
}

/**
 * The rewrite of a work item's routing a person's answer to the route
 * question of the batch owes, `null` where it owes none, or the refusal. The
 * answer is read back to its route through the route's words of
 * `shared/protocol-route.ts#JUDGED_LABEL`, the words the route question's
 * options carry (`chain/routing.ts#routeQuestion`), and it is refused where it
 * names none of them, before the routing is read. It owes none where the
 * routing's rows hold the route the answer names, whether or not a `route`
 * block stands: the answer then takes the orchestrator's judgment as given,
 * and the block stays with it, so a judgment of the inspection alone or of
 * direct made with nothing built is made again on the built diff, and a
 * judged direct leaves the step of the person's look there. An answer that
 * names another route is the person stepping in, and the rewrite takes the
 * block out, and the `Models` row's models its `applies:` lines named
 * (`chain/routing.ts#rerouted`). The rewrite is applied once to
 * the routing read here, so a routing that refuses the route is refused with
 * the writer's reason before anything is written.
 */
export function routeRewrite(label: string, routing: () => string, day: string): Refused | { rewrite: ((text: string) => string) | null } {
  const chosen = (Object.keys(JUDGED_LABEL) as BatchRoute[]).find((route) => JUDGED_LABEL[route] === label);
  if (chosen === undefined) return { refused: `The answer ${label} names no route the batch rewrites a routing to: ${Object.values(JUDGED_LABEL).join(", ")}.` };
  const text = routing();
  const rows = routeRows(text);
  if (rows !== null && routeChoiceOf(rows).route === chosen) return { rewrite: null };
  try {
    rerouted(text, chosen, day);
  } catch (error) {
    return { refused: error instanceof Error ? error.message : String(error) };
  }
  return { rewrite: (now) => rerouted(now, chosen, day) };
}

/** A stage the answers choose a model of, and whether that model is the one the stage runs on without a row. */
export interface ModelChosen {
  stage: StageName;
  model: ModelChoice;
  kept: boolean;
}

/**
 * The models the answers to the questions of a model choose, in the order
 * given, or the refusal of the first answer that names no model a stage runs
 * on: each answer is an option's label, read back to its model through
 * `MODEL_WORDS`. A stage is `kept` where its model is the one it runs on
 * without a row, the person's default or the model of the stage in the work
 * item's workflow, inside the person's range (`stage-models.ts#modelFor`). A
 * stage the workflow does not run has no model in it, and its choice reads as
 * before and changes no launch (`stage-models.ts#stagesInForce`). The
 * person's default and range of a stage are read only for an answer that
 * names a model.
 */
export function modelsChosen(answered: readonly ModelAnswered[], workflow: { readonly stages: Readonly<Partial<Record<PairKey, Pick<Stage, "model">>>> } | null, defaults: (stage: StageName) => ModelChoice | null, ranges: (stage: StageName) => StageRange | null): Refused | { chosen: ModelChosen[] } {
  const chosen: ModelChosen[] = [];
  for (const { stage, label } of answered) {
    const model = MODEL_CHOICES.find((choice) => MODEL_WORDS[choice] === label);
    const pair = ROLE_STAGES.find((each) => each.stage === stage);
    if (model === undefined || pair === undefined) return { refused: `The answer ${label} names no model a stage runs on: ${MODEL_CHOICES.map((choice) => MODEL_WORDS[choice]).join(", ")}.` };
    const inWorkflow = workflow?.stages[pairKey(pair)]?.model ?? null;
    chosen.push({ stage, model, kept: model === modelFor({ model: inWorkflow }, null, defaults(stage), ranges(stage)).model });
  }
  return { chosen };
}

/**
 * The routing's text with its `Models` row written from the models chosen
 * (`routing-declaration.ts#withModels`): each stage `kept` left out and each
 * other on its model, beside the stages the row names already, so the row
 * holds only what the person moved. It is refused where the routing declares
 * no route, and with the reason of a `Models` row that does not read
 * (`routing-declaration.ts#chosenModels`).
 */
export function modelsWritten(text: string, chosen: readonly ModelChosen[]): Refused | { text: string } {
  const rows = routeRows(text);
  if (rows === null) return { refused: "The routing declares no route, so no model of a stage is written into it." };
  try {
    const choice = new Map(chosenModels(rows.models));
    for (const { stage, model, kept } of chosen) {
      if (kept) choice.delete(stage);
      else choice.set(stage, model);
    }
    return { text: withModels(text, choice) };
  } catch (error) {
    return { refused: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * The record's text with a work item's answers of the batch written, or the
 * refusal of the first of these that holds against the text: an answer to a
 * question that is no open question of the batch, which an answer written
 * since the message makes, and an open question of the batch left without an
 * answer, which one asked since makes. The text is the one the record's
 * writer applies the change to, so the answers are held against the record as
 * it stands at the write, as an answer to a park's are (`parkAnswered`).
 */
export function batchAnswered(text: string, id: number, request: number, own: ReadonlyMap<number, string>): Refused | { text: string } {
  const open = readDecisionRecord(text).questions.filter((question) => question.asked === "batch" && question.state.is === "open");
  for (const questionId of own.keys()) if (!open.some((question) => question.id === questionId)) return { refused: `Work item ${String(id)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.` };
  const left = open.find((question) => !own.has(question.id));
  if (left !== undefined) return { refused: `Question ${String(left.id)} of work item ${String(id)} has no answer.` };
  return { text: [...own].reduce((next, [questionId, typed]) => withAnswer(next, questionId, typed), text) };
}
