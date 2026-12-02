// The person's word, one subject of the daemon: a reversal of a decision, an
// answer to the questions that park, a step marked taken and the batch of a
// request's answers, written into the work item's record, and the commit of
// the person's words, with the pass over the words no commit holds and its
// retries, and the turn of a worktree's commits. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`WordUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { basename, join, relative } from "node:path";
import type { StageName } from "../shared/stage-models";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import { type BatchItem, requestBatch } from "../shared/batch";
import { ROUTING_TRAILER } from "./chain/record-names";
import { dayOf } from "./chain/routing";
import type { RecordSubject } from "./daemon-record";
import type { RouteSubject } from "./daemon-route";
import { cutText, joinedWithAnd } from "./daemon-text";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { type DecisionRecord, holdsWords, type OwedWords, owedWords, readDecisionRecord, withAnswer, withReversal, withStepTaken } from "./decision-record-text";
import { writeRecordFile } from "./record-writer";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type CommitBounds, commitPaths, whyNoCommit } from "./worktree-stands";
import { fileAt } from "./commit-reads";

/** How long the daemon's close waits for the commits under way in the worktrees before it ends each one that still runs, where the options name no time. */
export const COMMIT_CLOSE_WAIT_MS = 3000;

/** How often the pass over the person's words that no commit holds turns while a work item owes one, where the options name no time. */
export const WORD_PASS_MS = 3000;

/** How long after a failed try to commit a word of the person's the daemon tries again, where the options name no time. Each further failure doubles the wait, to `WORD_RETRY_MAX_MS` at most. */
export const WORD_RETRY_MS = 60_000;

/** The longest wait between two tries to commit a word of the person's. */
export const WORD_RETRY_MAX_MS = 60 * 60_000;

/** Why a person's word, a reversal, an answer or a step marked taken, is refused for a work item with no branch yet: it is committed on the work item's branch, and no routing names a directory of one. */
export const NO_BRANCH_TO_WRITE = "Nothing was written: the work item has no branch yet.";

/** Why an `answerQuestions` does not answer a question of the batch. */
function inBatchSays(questionId: number): string {
  return `Question ${String(questionId)} is asked in the batch, and is answered with the rest of its request on the question screen.`;
}

/** What an `answerBatch` of another shape is refused with. */
const BATCH_SHAPE = "an answer of a batch names its request, and gives the work item, the question and an answer for each open question of its batch";

/** The subject of the commit of the person's words a record owes: one reversal alone names its decision, answers alone are the answers, with the work item's routing where the commit holds it too, one step taken alone names its step, and anything else is the person's word. The routing is named, and not a route the person chose, since the commit carries it wherever it differs from HEAD (`daemon-word.ts#WordSubject.routingOwed`): after a route answer, after a person's own edit of its rows, and after a rename whose commit of the `Branch` row failed. */
function wordSubject({ reversed, answered, taken }: OwedWords, routed = false): string {
  const [only] = reversed;
  const [step] = taken;
  if (answered.length === 0 && taken.length === 0 && reversed.length === 1 && only !== undefined && !routed) return `chore: record the person's reversal of decision ${String(only)}`;
  if (reversed.length === 0 && taken.length === 0) return routed ? "chore: record the person's answers and the work item's routing" : "chore: record the person's answers";
  if (reversed.length === 0 && answered.length === 0 && taken.length === 1 && step !== undefined && !routed) return `chore: record that the person took step ${String(step)}`;
  return "chore: record the person's word";
}

/** How many words of the person's a reading of a record owes. */
function owedCount({ reversed, answered, taken }: OwedWords): number {
  return reversed.length + answered.length + taken.length;
}

/** Why a commit failed, as the second half of a sentence: the first line that is not empty of what it said, cut at `daemon-text.ts#STATE_TEXT_CHARS`, without the periods and the colon at its end. */
export function failedWhy(said: string): string {
  const line = said.split("\n").map((each) => each.trim()).find((each) => each !== "") ?? "git said nothing";
  return cutText(line).replace(/[.:]+$/u, "");
}

/** What the daemon last read of the person's words in a work item's record that no commit holds: the record's text and the branch's head it asked git at, and what was owed there. */
interface OwedRead {
  text: string;
  head: string | null;
  words: OwedWords;
}

/** The failed tries to commit a work item's owed words: how many failed one after another, what the last said, as the log holds it and as the lists carry it, when the next is due, by the daemon's clock, and the record's text and the branch's head the last one was made at. */
export interface WordTries {
  failures: number;
  said: string;
  why: string;
  due: number;
  text: string;
  head: string | null;
}

/** The options of the daemon the person's word reads, each as `daemon.ts#DaemonOptions` states it. */
export interface WordOptions {
  now?: () => number;
  wordPassMs?: number;
  wordRetryMs?: number;
}

/** The state of the daemon the person's word reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface WordUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The last word of a person that was taken for each worktree, by the worktree. */
  words: Map<string, Promise<void>>;
  /** The last commit of a person's word that was asked for in each worktree, by the worktree. */
  wordCommits: Map<string, Promise<void>>;
  /** The failed tries to commit each work item's change of the route in its view, by its id. */
  routeTries: ReadonlyMap<number, WordTries>;
  /** The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids. */
  routeHeld: Set<number>;
  /** The work items a try of the pass to commit their change of the route runs for, by their ids. */
  routeRunning: ReadonlySet<number>;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** What was last read of each work item's branch, by the work item's id: the head it was read at among it. */
  branches: ReadonlyMap<number, { head: string }>;
  /** Fired once the daemon's close has waited for the commits under way. */
  ending: { readonly signal: AbortSignal };
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Starts again a chain that rests in the state given, `parked` where none is given. */
  resumeChain: (workItemId: number, from?: "parked" | "rested") => Promise<void>;
  /** Starts the chains a request's batch held, once the batch no longer holds them. */
  startRequest: (request: number) => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Whether a live pane of the work item says it is working, or a headless session of it is working. */
  works: (workItemId: number) => boolean;
  /** The stage a pane's session runs in the work item, or null. */
  paneStageOf: (item: Held["item"]) => PaneStage | null;
  /** A work item as its request's batch reads it, from the record in its worktree, with that record. */
  batchItemOf: (held: Held) => BatchItem & { record: DecisionRecord | null };
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** The acts of the record the person's word calls. */
  readRecord: RecordSubject["readRecord"];
  flushTimes: RecordSubject["flushTimes"];
  /** The acts of the route the person's word calls. */
  routeOwedOf: RouteSubject["routeOwedOf"];
  reroutingOf: RouteSubject["reroutingOf"];
  modelsAnsweredOf: RouteSubject["modelsAnsweredOf"];
  routingTextOf: RouteSubject["routingTextOf"];
  tryRoute: RouteSubject["tryRoute"];
}

export class WordSubject {
  // What was last read of each work item's words of the person that no commit holds, by its id (`readOwed`). The tree is the store: this is what the last read found, and a daemon that starts reads it again.
  private readonly owed = new Map<number, OwedRead>();
  // The failed tries to commit each work item's owed words, by its id, while the words are owed.
  private readonly wordTries = new Map<number, WordTries>();
  // The work items whose owed words a turn of the pass found waiting for a session, by their ids: the first turn that finds the session ended tries them.
  private readonly wordHeld = new Set<number>();
  // The work items a try to commit their owed words is queued for and has not begun, and those it runs for, by their ids.
  private readonly wordQueued = new Set<number>();
  private readonly wordRunning = new Set<number>();
  // The pass over the owed words, which runs while a work item that is not archived owes one.
  wordTimer: NodeJS.Timeout | undefined;
  private readonly store: RepositoryStore;
  private readonly words: Map<string, Promise<void>>;
  private readonly wordCommits: Map<string, Promise<void>>;
  private readonly routeTries: ReadonlyMap<number, WordTries>;
  private readonly routeHeld: Set<number>;
  private readonly routeRunning: ReadonlySet<number>;
  private readonly chains: ReadonlyMap<number, unknown>;
  private readonly branches: ReadonlyMap<number, { head: string }>;
  private readonly ending: { readonly signal: AbortSignal };
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly queueChange: (step: () => Promise<void>) => Promise<void>;
  private readonly resumeChain: WordUses["resumeChain"];
  private readonly startRequest: (request: number) => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly works: (workItemId: number) => boolean;
  private readonly paneStageOf: WordUses["paneStageOf"];
  private readonly batchItemOf: WordUses["batchItemOf"];
  private readonly commitBounds: () => CommitBounds;
  private readonly readRecord: WordUses["readRecord"];
  private readonly flushTimes: WordUses["flushTimes"];
  private readonly routeOwedOf: WordUses["routeOwedOf"];
  private readonly reroutingOf: WordUses["reroutingOf"];
  private readonly modelsAnsweredOf: WordUses["modelsAnsweredOf"];
  private readonly routingTextOf: WordUses["routingTextOf"];
  private readonly tryRoute: WordUses["tryRoute"];

  constructor(private readonly options: WordOptions, uses: WordUses) {
    this.store = uses.store;
    this.words = uses.words;
    this.wordCommits = uses.wordCommits;
    this.routeTries = uses.routeTries;
    this.routeHeld = uses.routeHeld;
    this.routeRunning = uses.routeRunning;
    this.chains = uses.chains;
    this.branches = uses.branches;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
    this.resumeChain = uses.resumeChain;
    this.startRequest = uses.startRequest;
    this.whyNoRun = uses.whyNoRun;
    this.works = uses.works;
    this.paneStageOf = uses.paneStageOf;
    this.batchItemOf = uses.batchItemOf;
    this.commitBounds = uses.commitBounds;
    this.readRecord = uses.readRecord;
    this.flushTimes = uses.flushTimes;
    this.routeOwedOf = uses.routeOwedOf;
    this.reroutingOf = uses.reroutingOf;
    this.modelsAnsweredOf = uses.modelsAnsweredOf;
    this.routingTextOf = uses.routingTextOf;
    this.tryRoute = uses.tryRoute;
  }

  /** Whether the daemon closed (`WordUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Reverses a decision of a work item's record at a client's request, its `reverseDecision`, and answers it. */
  reverseDecision(socket: WebSocket, message: Extract<ClientMessage, { type: "reverseDecision" }>): void {
    const reverse = async (): Promise<void> => {
      try {
        const { workItemId, decisionId, message: typed } = message as { workItemId: unknown; decisionId: unknown; message: unknown };
        if (typeof workItemId !== "number" || typeof decisionId !== "number" || typeof typed !== "string") throw new Error("a reversal names a work item, a decision of it and a message");
        const said = cutText(typed.trim());
        if (said === "") throw new Error("Say why the decision is reversed.");
        // The writer refuses an id the record holds no decision of and a decision that does not stand `decided`, in its own words.
        await this.personWrote(workItemId, (text) => withReversal(text, decisionId, said));
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the reversal.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // Git says where the worktree stands before the word is written, so the answer comes after this call has returned.
    void reverse();
  }

  /** Marks a step of a work item's record taken at a client's request, its `markStepTaken`, and answers it. */
  markStepTaken(socket: WebSocket, message: Extract<ClientMessage, { type: "markStepTaken" }>): void {
    const mark = async (): Promise<void> => {
      try {
        const { workItemId, stepId } = message as { workItemId: unknown; stepId: unknown };
        if (typeof workItemId !== "number" || typeof stepId !== "number") throw new Error("a mark names a work item and a step of it");
        // The writer refuses an id the record holds no step of and a step taken already, in the words the window shows.
        await this.personWrote(workItemId, (text) => withStepTaken(text, stepId));
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the mark.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // As a reversal is: the answer comes after git has said where the worktree stands.
    void mark();
  }

  /** Answers the questions of a work item's record that park, at a client's `answerQuestions`, and answers it. */
  answerQuestions(socket: WebSocket, message: Extract<ClientMessage, { type: "answerQuestions" }>): void {
    const answer = async (): Promise<void> => {
      try {
        const { workItemId, answers } = message as { workItemId: unknown; answers: unknown };
        const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { questionId?: unknown; answer?: unknown }) : undefined;
        if (typeof workItemId !== "number" || !given || !given.every((answer) => typeof answer.questionId === "number" && typeof answer.answer === "string")) throw new Error("an answer names a work item and gives an answer to each of its open questions");
        await this.personWrote(workItemId, (text) => {
          // The open questions are read from the text the write is applied to, so the answers are held against the record as it stands at the write. A question of the batch is answered with its request's (`answerBatch`), and these are the questions that park.
          const questions = readDecisionRecord(text).questions;
          const open = questions.filter((question) => question.asked === "park" && question.state.is === "open");
          const batched = given.find(({ questionId }) => questions.some((question) => question.id === questionId && question.asked === "batch" && question.state.is === "open"));
          if (open.length === 0 && batched === undefined) throw new Error(`Work item ${String(workItemId)} waits for no answer.`);
          const said = new Map<number, string>();
          for (const { questionId, answer } of given as { questionId: number; answer: string }[]) {
            if (questionId === batched?.questionId) throw new Error(inBatchSays(questionId));
            if (!open.some((question) => question.id === questionId)) throw new Error(`Work item ${String(workItemId)} holds no open question ${String(questionId)}.`);
            if (said.has(questionId)) throw new Error(`Question ${String(questionId)} is answered twice.`);
            said.set(questionId, cutText(answer.trim()));
            if (said.get(questionId) === "") throw new Error(`Give an answer to question ${String(questionId)}.`);
          }
          const left = open.find((question) => !said.has(question.id));
          if (left) throw new Error(`Question ${String(left.id)} has no answer.`);
          return [...said].reduce((next, [questionId, answer]) => withAnswer(next, questionId, answer), text);
        });
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the answers.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
        // The answers left the record with no open question, so a chain they parked runs the step it owes. Its start waits where `daemon.ts#Daemon.startChain`'s does.
        if (this.store.workItem(workItemId)?.item.chain?.state === "parked") void this.queueChange(() => this.resumeChain(workItemId));
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // As a reversal is: the answer comes after git has said where the worktree stands.
    void answer();
  }

  /** Answers the batch of a request at a client's `answerBatch`, and answers it. */
  answerBatchAtRequest(socket: WebSocket, message: Extract<ClientMessage, { type: "answerBatch" }>): void {
    const answer = async (): Promise<void> => {
      try {
        await this.answerBatch(message as { request: unknown; answers: unknown });
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the answers.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
        // The answers left the batch with no open question, so the chains it held start, with no other word (`answerBatch` refused every other request).
        this.startRequest((message as { request: number }).request);
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // As an answer to a park is: the answer comes after git has said where each worktree stands.
    void answer();
  }

  /**
   * Writes a person's word, a reversal, their answers or a step marked taken, into the record of
   * a work item, through the record's writer, reads the record again for
   * the lists, and has the words the record owes committed (`tryWord`),
   * under a subject made from what is owed. It first asks git where the worktree stands
   * (`worktree-stands.ts#whyNoCommit`), and the words of one worktree are read
   * and written one after another, in the order they came. It throws, with the
   * file as it stood and no commit, for a work item the daemon does not
   * keep, for one with no branch yet (`NO_BRANCH_TO_WRITE`), for a worktree
   * that is not on the work item's branch or has a rebase, a merge, a
   * cherry-pick, a revert or a `git am` under way, for a
   * worktree that holds no directory of the work item, and whatever the
   * change or the writer throws. A word written into a worktree in the
   * middle of a rebase would be lost where the rebase is aborted, and would
   * hold its continue as a change not staged, so it is refused before it is
   * written and the person sends it again. Where `routing` is given, the
   * work item's `routing.md` is written with what it gives of the file as it
   * stands, after the record, and a change of either that throws writes
   * neither; the commit of the words carries the routing then
   * (`commitOwed`).
   */
  private personWrote(workItemId: number, change: (text: string) => string, routing?: (text: string) => string): Promise<void> {
    const asked = this.store.workItem(workItemId);
    if (!asked) throw new Error(`no work item ${String(workItemId)}`);
    const { worktree, branch } = asked.item;
    const write = async (): Promise<void> => {
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(`Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`);
      // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      const directory = workItemDirectory(held.item.worktree, held.item.branch);
      if (directory === null) throw new Error(`Work item ${String(workItemId)} has no record of decisions.`);
      const routingFile = join(directory, ROUTING_FILE);
      // The routing is read and rewritten before the record is written, so a routing that refuses the change leaves the record as it stood too.
      const routed = routing === undefined ? null : routing(repositoryFileText(routingFile) ?? "");
      writeRecord(held.item.worktree, directory, change);
      if (routed !== null) writeRecordFile(held.item.worktree, routingFile, routed);
      this.readRecord(held);
      this.flushTimes();
      // A word written while a try is under way has a turn of its own after it.
      this.tryWord(held, true);
    };
    const written = (this.words.get(worktree) ?? Promise.resolve()).then(write);
    // The next word of the worktree waits for this one whether it was written or refused.
    this.words.set(
      worktree,
      written.catch(() => undefined),
    );
    return written;
  }

  /**
   * Answers the batch of a request at once (`ClientMessage` `answerBatch`).
   * It reads the record of every work item of the request in its worktree
   * (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`) and the request's batch from them
   * (`batch.ts#requestBatch`), checks every answer against those records, and
   * then asks git where each worktree that takes an answer stands
   * (`worktree-stands.ts#whyNoCommit`) and reads each routing an answer
   * rewrites (`chain/routing.ts#rerouted`), and only then writes, each work
   * item's answers through `personWrote` in the order of the request's work
   * items, with its routing where a question that sets the route was answered
   * with a route the routing does not hold, or with one it holds while a
   * `route` block still leaves the route to the orchestrator, and where an
   * answer to a question that sets a stage's model moves the routing's `Models`
   * row (`daemon-route.ts#RouteSubject.modelsAnsweredOf`). It throws, with no
   * file written, for a message of another shape, a request no work item bears,
   * a request whose batch is not ready, an answer that names no open
   * question of the batch of a work item of the request, a question answered
   * twice, an empty answer, an answer to a question that sets the route or
   * a stage's model that names none of its options, one to the route's that
   * names no route the batch rewrites a routing to, an answer to the route's
   * of a work item whose change of the route in its view no commit holds yet
   * (`StoredWorkItem.routeChange`), with what that commit waits for, a
   * routing whose `Models` row does not read where a model is answered, an
   * open question of the batch left without an answer, and each refusal of
   * `personWrote` before it writes. Its checks and its writes do not hold
   * the worktrees between them, so a word another client writes into one of
   * them in that time is checked again at the write, and a refusal there
   * leaves written the work items written before it.
   */
  private async answerBatch(message: { request: unknown; answers: unknown }): Promise<void> {
    const { request, answers } = message;
    const given = Array.isArray(answers) ? (answers as unknown[]).map((answer) => (typeof answer === "object" && answer !== null ? answer : {}) as { workItemId?: unknown; questionId?: unknown; answer?: unknown }) : undefined;
    if (typeof request !== "number" || !given || !given.every((answer) => typeof answer.workItemId === "number" && typeof answer.questionId === "number" && typeof answer.answer === "string")) throw new Error(BATCH_SHAPE);
    const members = this.store.workItems().filter(({ item }) => item.request === request);
    if (members.length === 0) throw new Error(`no request ${String(request)}`);
    const read = members.map((held) => ({ ...this.batchItemOf(held), held }));
    const batch = requestBatch(read, request);
    if (batch.framing.length > 0) throw new Error(`The request's batch is not ready: ${joinedWithAnd(batch.framing.map(({ held }) => held.item.title))} ${batch.framing.length === 1 ? "is" : "are"} still being framed.`);
    if (batch.open === 0) throw new Error(`Request ${String(request)} waits for no answer.`);
    const said = new Map<number, Map<number, string>>();
    for (const { workItemId, questionId, answer } of given as { workItemId: number; questionId: number; answer: string }[]) {
      const question = batch.workItems.find(({ id }) => id === workItemId)?.record?.questions.find((each) => each.id === questionId && each.asked === "batch" && each.state.is === "open");
      if (question === undefined) throw new Error(`Work item ${String(workItemId)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.`);
      const own = said.get(workItemId) ?? new Map<number, string>();
      if (own.has(questionId)) throw new Error(`Question ${String(questionId)} of work item ${String(workItemId)} is answered twice.`);
      const typed = cutText(answer.trim());
      if (typed === "") throw new Error(`Give an answer to question ${String(questionId)} of work item ${String(workItemId)}.`);
      if (question.sets !== null && !question.options.some(({ label }) => label === typed)) throw new Error(`Question ${String(questionId)} of work item ${String(workItemId)} takes one of its options: ${joinedWithAnd(question.options.map(({ label }) => label), "or")}.`);
      own.set(questionId, typed);
      said.set(workItemId, own);
    }
    for (const { id, record } of batch.workItems) {
      const left = (record?.questions ?? []).find((question) => question.asked === "batch" && question.state.is === "open" && !said.get(id)?.has(question.id));
      if (left !== undefined) throw new Error(`Question ${String(left.id)} of work item ${String(id)} has no answer.`);
    }
    const day = dayOf((this.options.now ?? Date.now)());
    const writes: { workItemId: number; change: (text: string) => string; routing?: (text: string) => string }[] = [];
    for (const { id, held, record } of batch.workItems) {
      const own = said.get(id);
      if (own === undefined) continue;
      const { worktree, branch } = held.item;
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(`Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`);
      const directory = workItemDirectory(worktree, branch);
      if (directory === null) throw new Error(`Work item ${String(id)} has no record of decisions.`);
      const routed = (record?.questions ?? []).find((question) => question.sets === "route" && own.has(question.id));
      // The person's change in the view came first, so the batch's later answer would be committed under it, out of their order.
      const viewed = this.store.workItem(id)?.item;
      if (routed !== undefined && viewed !== undefined && viewed.routeChange !== null) throw new Error(`Your change of work item ${String(id)}'s route in its view is not in routing.md yet: ${this.routeOwedOf(viewed)?.why ?? "its commit is under way"}. Answer its route once Owlery has committed it.`);
      const rerouting = routed === undefined ? undefined : this.reroutingOf(directory, own.get(routed.id) ?? "", day);
      const modelled = (record?.questions ?? []).flatMap((question) => (question.sets !== null && question.sets !== "route" && own.has(question.id) ? [{ stage: question.sets.slice("model ".length) as StageName, label: own.get(question.id) ?? "" }] : []));
      const routing = modelled.length === 0 ? rerouting : this.modelsAnsweredOf(directory, rerouting, modelled);
      const change = (text: string): string => {
        // The answers are held against the record as it stands at the write, as an answer to a park's are.
        const open = readDecisionRecord(text).questions.filter((question) => question.asked === "batch" && question.state.is === "open");
        for (const questionId of own.keys()) if (!open.some((question) => question.id === questionId)) throw new Error(`Work item ${String(id)} holds no open question ${String(questionId)} of the batch of request ${String(request)}.`);
        const left = open.find((question) => !own.has(question.id));
        if (left !== undefined) throw new Error(`Question ${String(left.id)} of work item ${String(id)} has no answer.`);
        return [...own].reduce((next, [questionId, typed]) => withAnswer(next, questionId, typed), text);
      };
      writes.push({ workItemId: id, change, ...(routing === undefined ? {} : { routing }) });
    }
    for (const { workItemId, change, routing } of writes) await this.personWrote(workItemId, change, routing);
  }

  /**
   * Reads which words of the person's the work item's record in its
   * worktree holds that the record at the worktree's HEAD does not
   * (`decision-record-text.ts#owedWords`), keeps the reading, and gives it
   * where a word is owed, or null where none is. Git is asked only where the
   * record holds a decision that stands `reversed`, a question that stands
   * `answered` or a step that stands `taken`, and, unless `fresh`, only where the record's text or
   * the branch's head, as the daemon last read it, is another than when it
   * last asked. Where nothing is owed, the failed tries of the work item
   * are forgotten. A record that cannot be read owes nothing, as a work item
   * with no directory of its own does. It arms or stops the pass over the
   * owed words (`armWordPass`).
   */
  private async readOwed(held: Held, fresh: boolean): Promise<OwedRead | null> {
    const { item } = held;
    const directory = workItemDirectory(item.worktree, item.branch);
    const text = this.recordText(held);
    let read: OwedRead | undefined;
    if (directory !== null && text !== null && holdsWords(readDecisionRecord(text))) {
      const head = this.branches.get(item.id)?.head ?? null;
      read = this.owed.get(item.id);
      if (fresh || read?.text !== text || read.head !== head) {
        const committed = await fileAt(item.worktree, "HEAD", relative(item.worktree, join(directory, RECORD_FILE)));
        read = { text, head, words: owedWords(committed, text) };
        this.owed.set(item.id, read);
      }
    } else {
      this.owed.delete(item.id);
    }
    const owes = read !== undefined && owedCount(read.words) > 0;
    if (!owes) {
      this.wordTries.delete(item.id);
      this.wordHeld.delete(item.id);
    }
    this.armWordPass();
    return owes ? (read ?? null) : null;
  }

  /**
   * Reads at the read of the records what the work item's record owes
   * (`readOwed`), which arms the pass over the owed words: a word written
   * while no daemon ran, or in a pane, is tried at the pass's next turn. It
   * answers whether `wordOwed` changed.
   */
  async readOwedAt(held: Held): Promise<boolean> {
    const { id } = held.item;
    const before = JSON.stringify(this.wordOwedOf(held.item));
    await this.readOwed(held, false);
    const now = this.store.workItem(id);
    return now !== undefined && JSON.stringify(this.wordOwedOf(now.item)) !== before;
  }

  /** Whether the daemon last read a word of the person's in the work item's record that no commit holds. */
  private owesWord(workItemId: number): boolean {
    const read = this.owed.get(workItemId);
    return read !== undefined && owedCount(read.words) > 0;
  }

  /** What the commit of the work item's owed words waits for, as the lists carry it (`WorkItem.wordOwed`): a session where its chain runs or a session of it works, the last failed try's reason where one failed, and null where nothing is owed, where it is archived, and before the first try has failed. */
  wordOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || !this.owesWord(item.id)) return null;
    if (this.chains.has(item.id)) return { waits: "session", why: "the work item's chain is running" };
    if (this.works(item.id)) return { waits: "session", why: "a session of the work item is working" };
    const tried = this.wordTries.get(item.id);
    return tried === undefined ? null : { waits: "retry", why: tried.why };
  }

  /**
   * Has the work item's owed words committed in the worktree's turn, after
   * every commit asked for there before (`commitOwed`). A try that is queued
   * and has not begun takes the place of another. One under way does too,
   * unless `again`, which a word just written gives, so its own turn comes
   * after the try that did not see it.
   */
  private tryWord({ item }: Held, again = false): void {
    const { id, worktree } = item;
    if (this.wordQueued.has(id) || (!again && this.wordRunning.has(id))) return;
    this.wordQueued.add(id);
    const attempt = async (): Promise<void> => {
      this.wordQueued.delete(id);
      // A try whose turn comes after the close's wait commits nothing.
      if (this.ending.signal.aborted) return;
      this.wordRunning.add(id);
      try {
        await this.commitOwed(id);
      } catch (error) {
        console.error(`the person's word was not committed: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        this.wordRunning.delete(id);
      }
    };
    this.wordCommits.set(worktree, (this.wordCommits.get(worktree) ?? Promise.resolve()).then(attempt));
  }

  /**
   * Commits the person's words a work item's record owes, in the
   * worktree's turn: it reads what is owed (`readOwed`), and does nothing
   * where nothing is. Where the work item's chain is running, or a live pane
   * or a headless session of it is working, it commits nothing, and the
   * words wait for a session. Otherwise it commits the record
   * (`worktree-stands.ts#commitPaths`) under the daemon's bounds, with the
   * directory's `routing.md` beside it where HEAD holds one and the
   * worktree's differs from it, as after a route the person chose in the
   * batch (`answerBatch`, `routingOwed`), with the trailer `IADD-Routing:` that names the work
   * item's directory and a subject made from what is owed (`wordSubject`). Where the commit fails, or its limit
   * ends it, the file stands written, the next try is due `wordRetryMs`
   * after the failure, twice that after the next one, and so on to
   * `WORD_RETRY_MAX_MS`, and the log says why where the reason is another
   * than the last failed try's. A commit that holds a step taken, for a work
   * item whose merge the person chose, starts its chain again where it rests
   * at the end of its route (`daemon-chain-start.ts#ChainStartSubject.resumeChain`), since the commit owes the
   * inspection again. A commit the close ended is no failure, and
   * the try ends there: the file stands written, the log says nothing, and
   * the next daemon finds the word in the tree. After any other try it reads what is owed again,
   * and every client is sent the lists where `wordOwed` changed. A work item
   * nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) is not tried. `Daemon#decided` and
   * `daemon-record.ts#RecordSubject.leftStep` write no word of the person's: the stage that calls them
   * commits the record with its own commit.
   */
  private async commitOwed(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    if (!held || held.item.archivedAt !== null || this.whyNoRun(workItemId) !== null) return;
    const before = JSON.stringify(this.wordOwedOf(held.item));
    const told = (): void => {
      const now = this.store.workItem(workItemId);
      if (!this.closed && now && JSON.stringify(this.wordOwedOf(now.item)) !== before) this.broadcastInbox();
    };
    const read = await this.readOwed(held, true);
    const { worktree, branch } = held.item;
    const directory = workItemDirectory(worktree, branch);
    // A work item with no branch yet has no directory of its own (`workItemDirectory`), so it owes no word and nothing is committed for it.
    if (read === null || directory === null || branch === null) return told();
    // A running chain is at work in the worktree between two stages too, and its next stage's commit carries the record.
    if (this.chains.has(workItemId) || this.works(workItemId)) {
      this.wordHeld.add(workItemId);
      return told();
    }
    try {
      const routing = relative(worktree, join(directory, ROUTING_FILE));
      const routed = (await this.routingOwed(worktree, directory)) ? [routing] : [];
      await commitPaths(worktree, branch, [relative(worktree, join(directory, RECORD_FILE)), ...routed], wordSubject(read.words, routed.length > 0), [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
      this.wordTries.delete(workItemId);
      // A step taken is a commit of records alone, which owes the inspection again (`chain/step.ts#stepOwed`): where the person chose the merge, a chain that rests at the end of its route runs that inspection and the pull request stage, whose push the merge then reads (`daemon-chain-start.ts#ChainStartSubject.resumeChain`).
      if (read.words.taken.length > 0 && held.item.route?.destination === "merge") void this.queueChange(() => this.resumeChain(workItemId, "rested"));
    } catch (error) {
      // The close ended it, and the next daemon finds the word in the tree.
      if (this.ending.signal.aborted) return;
      const said = error instanceof Error ? error.message : String(error);
      const tried = this.wordTries.get(workItemId);
      if (said !== tried?.said) console.error(`the person's word was not committed: ${said}`);
      const failures = (tried?.failures ?? 0) + 1;
      const wait = Math.min((this.options.wordRetryMs ?? WORD_RETRY_MS) * 2 ** (failures - 1), WORD_RETRY_MAX_MS);
      this.wordTries.set(workItemId, { failures, said, why: failedWhy(said), due: Date.now() + wait, text: read.text, head: this.branches.get(workItemId)?.head ?? null });
    }
    await this.readOwed(held, true);
    told();
  }

  /** Whether the `routing.md` of a work item's directory, as its worktree holds it, differs from the one HEAD holds. A routing HEAD does not hold, one that does not stand and one that cannot be read owe nothing: the batch rewrites a routing a commit holds, and a routing nobody committed is no word of the person's. */
  private async routingOwed(worktree: string, directory: string): Promise<boolean> {
    let text: string | null;
    try {
      text = repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      return false;
    }
    const committed = await fileAt(worktree, "HEAD", relative(worktree, join(directory, ROUTING_FILE)));
    return text !== null && committed !== null && text !== committed;
  }

  /** Arranges the pass over the owed words where a work item that is not archived owes one, or holds a change of its route in its view that no commit holds (`StoredWorkItem.routeChange`), and stops it where none does or the daemon closed. The pass holds no process open by itself. */
  armWordPass(): void {
    const owes = !this.closed && this.store.workItems().some(({ item }) => item.archivedAt === null && (this.owesWord(item.id) || item.routeChange !== null));
    if (owes && this.wordTimer === undefined) {
      this.wordTimer = setInterval(() => this.passWords(), this.options.wordPassMs ?? WORD_PASS_MS);
      this.wordTimer.unref();
    } else if (!owes && this.wordTimer !== undefined) {
      clearInterval(this.wordTimer);
      this.wordTimer = undefined;
    }
  }

  /**
   * One turn of the pass over the owed words. It runs no git itself. For
   * each work item that is not archived, owes a word and has something to
   * run in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), and whose try is neither queued nor under way, it
   * has the words tried (`tryWord`) where no chain of it runs and no
   * session of it works, and where no try has failed, the turn before found
   * them waiting for a session, the wait after the last failure is over, or
   * the record's text or the branch's head is another than at that failure.
   * Before the words of a work item, and in the same way, it has the
   * person's change of the route in its view tried (`daemon-route.ts#RouteSubject.tryRoute`) where one
   * is owed and no try of it runs, so a word written after the change is
   * committed after it: where no chain of it runs, no session of it works,
   * and no pane's stage or gate of its worktree stands (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`), and
   * where no try has failed, the last try or the turn before found it
   * waiting for one of those, the wait after the last failure is over, or
   * the routing's text or the branch's head is another than at that
   * failure. The two keep their failed tries and their waits apart.
   */
  private passWords(): void {
    if (this.closed) return;
    const now = Date.now();
    for (const held of this.store.workItems()) {
      const { id } = held.item;
      if (held.item.archivedAt !== null || this.whyNoRun(id) !== null) continue;
      if (held.item.routeChange !== null && !this.routeRunning.has(id)) {
        if (this.chains.has(id) || this.works(id) || this.paneStageOf(held.item) !== null) this.routeHeld.add(id);
        else {
          const released = this.routeHeld.delete(id);
          const tried = this.routeTries.get(id);
          if (tried === undefined || released || now >= tried.due || (this.routingTextOf(held) ?? "") !== tried.text || (this.branches.get(id)?.head ?? null) !== tried.head) this.tryRoute(held);
        }
      }
      if (!this.owesWord(id) || this.wordQueued.has(id) || this.wordRunning.has(id)) continue;
      if (this.chains.has(id) || this.works(id)) {
        this.wordHeld.add(id);
        continue;
      }
      const released = this.wordHeld.delete(id);
      const tried = this.wordTries.get(id);
      if (tried === undefined || released || now >= tried.due || this.recordText(held) !== tried.text || (this.branches.get(id)?.head ?? null) !== tried.head) this.tryWord(held);
    }
    this.armWordPass();
  }

  /** The text of the work item's record in its worktree, or null where it has no directory of its own, no record, or one that cannot be read. */
  recordText({ item }: Held): string | null {
    const directory = workItemDirectory(item.worktree, item.branch);
    try {
      return directory === null ? null : repositoryFileText(join(directory, RECORD_FILE));
    } catch {
      return null;
    }
  }

  /**
   * Runs what writes or commits in a worktree after every commit of a
   * person's word that was asked for there, and before every later one, so
   * two commits of one worktree never run git at once. It gives what the act
   * gives, and throws what it throws.
   */
  inWorktree<T>(worktree: string, act: () => Promise<T>): Promise<T> {
    const done = (this.wordCommits.get(worktree) ?? Promise.resolve()).then(act);
    this.wordCommits.set(
      worktree,
      done.then(
        () => undefined,
        () => undefined,
      ),
    );
    return done;
  }
}
