// The person's word, one subject of the daemon: a reversal of a decision, an
// answer to the questions that park, a step marked taken and the batch of a
// request's answers, written into the work item's record, and the commit of
// the person's words, with the pass over the words no commit holds and its
// retries, and the turn of a worktree's commits. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`WordUses`). What it alone reads and writes stands here. What the person's
// answers decide at the message and at the write, from what the subject reads,
// stands in `word-taken.ts`, and what the commit of the words decides at its
// turn, in `word-commit.ts`.
import type { WebSocket } from "ws";
import { join, relative } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import type { BatchItem } from "../shared/batch";
import { dayOf } from "./chain/routing";
import type { RecordSubject } from "./daemon-record";
import type { RouteSubject } from "./daemon-route";
import { cutText } from "./daemon-text";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { holdsWords, type OwedWords, owedWords, readDecisionRecord, withReversal, withStepTaken } from "./decision-record-text";
import { writeRecordFile } from "./record-writer";
import { type BatchRecord, needsWord } from "./request-hold";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type CommitBounds, commitPaths, whyNoCommit } from "./worktree-stands";
import { fileAt } from "./commit-reads";
import { type WhatRuns, type WordTries, owedWaits, triedAgain, tryDue, tryHeld } from "./word-tries";
import { type Refused, batchAnswered, batchGiven, batchItemTaken, batchTaken, folderGoneSays, noCommitSays, parkAnswered, parkGiven } from "./word-taken";
import { wordCommit, wordTurn, wordTurnOpens } from "./word-commit";
import { writeFrameAnswers } from "./frame-answers";

/** How long the daemon's close waits for the acts under way in the worktrees' turns before it ends the git and the `gh` of theirs its signal reaches, where the options name no time. */
export const COMMIT_CLOSE_WAIT_MS = 3000;

/** How often the pass over the person's words that no commit holds turns while a work item owes one, where the options name no time. */
export const WORD_PASS_MS = 3000;

/** Why a person's word, a reversal, an answer or a step marked taken, is refused for a work item with no branch yet: it is committed on the work item's branch, and no routing names a directory of one. */
export const NO_BRANCH_TO_WRITE = "Nothing was written: the work item has no branch yet.";
/** Why no word is written into a work item whose folder an archive removed, whatever stands at the path. */
export const FOLDER_REMOVED_SAYS = "Nothing was written: an archive removed the work item's folder. Restore the work item first.";

/** The text a decision of `word-taken.ts` wrote over the record's, or its refusal thrown, so the record's writer writes nothing. */
function writtenOrThrown(taken: Refused | { text: string }): string {
  if ("refused" in taken) throw new Error(taken.refused);
  return taken.text;
}

/** How many words of the person's a reading of a record owes. */
function owedCount({ reversed, answered, taken }: OwedWords): number {
  return reversed.length + answered.length + taken.length;
}

/** What the daemon last read of the person's words in a work item's record that no commit holds: the record's text and the branch's head it asked git at, and what was owed there. */
interface OwedRead {
  text: string;
  head: string | null;
  words: OwedWords;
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
  /** The last act that was asked for in each worktree, by the worktree: the worktree's turn, whose takers `daemon.ts#Daemon.wordCommits` lists. */
  wordCommits: Map<string, Promise<void>>;
  /** The failed tries to commit each work item's change of the route in its view, by its id. */
  routeTries: ReadonlyMap<number, WordTries>;
  /** The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids. */
  routeHeld: Set<number>;
  /** How many tries to commit a work item's change of the route are queued or run, those made at the person's change and those of the pass, by the work item's id; one with none is not in it. */
  routeRunning: ReadonlyMap<number, number>;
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
  /** A work item as its request's batch reads it, with its record (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`). */
  batchItemOf: (held: Held) => BatchItem & { record: BatchRecord | null };
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** Whether a store of an archive that removed the work item's folder stands (`daemon-archive.ts#ArchiveSubject.folderRemovedOf`). */
  folderRemoved: (workItemId: number) => boolean;
  /** What a person's word is refused with while an archive of the work item is under way, from its turn to its end, or null where none is. It is asked before `folderRemoved`, since an archive's store stands before the folder is gone, and no restore runs before the archive has ended. */
  archivingSays: (workItemId: number) => string | null;
  /** Whether the work item's folder is gone with no archive's store that gives its records (`daemon-record.ts#RecordSubject.goneByHand`). It is asked after `folderRemoved`, whose refusal names the restore. */
  goneByHand: RecordSubject["goneByHand"];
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
  // The last commit that stages a work item's record, or word of the person's written, that was asked for in each worktree, by the worktree: the order a word is written in. Each such commit, and the chain's merge of the base, takes it inside the worktree's turn (`inWorktree`), so a word waits for those under way, and for no other act of the turn, such as the Changes tab's.
  private readonly recordCommits = new Map<string, Promise<void>>();
  // The pass over the owed words, which runs while a work item that is not archived owes one.
  wordTimer: NodeJS.Timeout | undefined;
  private readonly store: RepositoryStore;
  private readonly words: Map<string, Promise<void>>;
  private readonly wordCommits: Map<string, Promise<void>>;
  private readonly routeTries: ReadonlyMap<number, WordTries>;
  private readonly routeHeld: Set<number>;
  private readonly routeRunning: ReadonlyMap<number, number>;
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
  private readonly folderRemoved: WordUses["folderRemoved"];
  private readonly archivingSays: WordUses["archivingSays"];
  private readonly goneByHand: WordUses["goneByHand"];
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
    this.folderRemoved = uses.folderRemoved;
    this.archivingSays = uses.archivingSays;
    this.goneByHand = uses.goneByHand;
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
        const asked = parkGiven(message as { workItemId: unknown; answers: unknown });
        if ("refused" in asked) throw new Error(asked.refused);
        const { workItemId, given } = asked;
        // The answers are checked against the text the write is applied to, so they are held against the record as it stands at the write (`word-taken.ts#parkAnswered`).
        await this.personWrote(workItemId, (text) => writtenOrThrown(parkAnswered(text, workItemId, given)));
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
   * Why the work item's folder takes no word of the person's now, the first
   * of these that holds, or null where none does: an archive of the work item under way (`WordUses.archivingSays`), a folder
   * an archive removed, whatever stands at the path (`FOLDER_REMOVED_SAYS`),
   * and a folder that is gone by hand (`word-taken.ts#folderGoneSays`). It is
   * asked before git's reason is given, which for a folder that is gone names
   * neither the folder nor a restore.
   */
  private folderTakesNoWord(held: Held): string | null {
    const { id, worktree } = held.item;
    return this.archivingSays(id) ?? (this.folderRemoved(id) ? FOLDER_REMOVED_SAYS : this.goneByHand(held) ? folderGoneSays(worktree) : null);
  }

  /**
   * Writes a person's word, a reversal, their answers or a step marked taken, into the record of
   * a work item, through the record's writer, reads the record again for
   * the lists, and has the words the record owes committed (`tryWord`),
   * under a subject made from what is owed. It first asks git where the worktree stands
   * (`worktree-stands.ts#whyNoCommit`), and the words of one worktree are read
   * and written one after another, in the order they came, each once a commit
   * the daemon has under way in the worktree that stages the work item's
   * record, a try of `tryWord` or a stage's commit, has ended
   * (`recordCommits`, `inWorktree`), and not after an act of the worktree's
   * turn that takes no such order, such as the Changes tab's. It throws, with the
   * file as it stood and no commit, for a work item the daemon does not
   * keep, for one with no branch yet (`NO_BRANCH_TO_WRITE`), for a worktree
   * that is not on the work item's branch or has a rebase, a merge, a
   * cherry-pick, a revert or a `git am` under way, for a
   * worktree that holds no directory of the work item, for a work item whose
   * folder an archive removed, whatever stands at the path
   * (`FOLDER_REMOVED_SAYS`), for one whose folder is gone by hand
   * (`word-taken.ts#folderGoneSays`), for one an archive is under way for, whether it
   * removes the folder or keeps it (`WordUses.archivingSays`), and whatever the change or the writer throws. A word written into a worktree in the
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
      // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      // Asked after git answered, since an archive can have begun or removed the folder meanwhile, or a person removed it. The write follows in the same turn of the thread, so no archive begins between the two.
      const refused = this.folderTakesNoWord(held) ?? (why === null ? null : noCommitSays(why));
      if (refused !== null) throw new Error(refused);
      const directory = workItemDirectory(held.item.worktree, held.item.branch);
      if (directory === null) throw new Error(`Work item ${String(workItemId)} has no record of decisions.`);
      const routingFile = join(directory, ROUTING_FILE);
      // The routing is read and rewritten before the record is written, so a routing that refuses the change leaves the record as it stood too.
      const routed = routing === undefined ? null : routing(repositoryFileText(routingFile) ?? "");
      writeRecord(held.item.worktree, directory, change);
      if (routed !== null) writeRecordFile(held.item.worktree, routingFile, routed);
      this.readRecord(held);
      this.flushTimes();
      // The word is written in the order of the commits that stage the record, which a try takes too, so no try of the worktree is under way, and a try that runs after this write reads it.
      this.tryWord(held);
    };
    // The word is written in the order of the commits that stage the record, so such a commit under way, which wrote the rows of the answers its record owed before it stages the record (`frame-answers.ts#writeFrameAnswers`), has ended first and stages no answer without its row. An act of the worktree's turn that takes no such order, a push or a commit of the Changes tab among them, holds no word back.
    const written = (this.words.get(worktree) ?? Promise.resolve()).then(() => {
      const done = (this.recordCommits.get(worktree) ?? Promise.resolve()).then(write);
      this.recordCommits.set(
        worktree,
        done.then(
          () => undefined,
          () => undefined,
        ),
      );
      return done;
    });
    // The next word of the worktree waits for this one whether it was written or refused.
    this.words.set(
      worktree,
      written.catch(() => undefined),
    );
    return written;
  }

  /**
   * Answers the batch of a request at once (`ClientMessage` `answerBatch`).
   * It reads the store's work items of the request, and the record of each
   * (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`), for
   * `word-taken.ts#batchGiven` and `word-taken.ts#batchTaken`, which check the
   * message and every answer against those records. Then, for each work item
   * that takes an answer, in the order of the request's work items, it asks
   * git where the worktree stands (`worktree-stands.ts#whyNoCommit`), reads
   * what `word-taken.ts#batchItemTaken` asks, reads the routing a route
   * answer rewrites (`daemon-route.ts#RouteSubject.reroutingOf`) and the
   * models the answers to the questions of a model choose
   * (`daemon-route.ts#RouteSubject.modelsAnsweredOf`), and only after every
   * work item has passed does it write, each work item's answers through
   * `personWrote`, with its routing where one of those rewrites it. It
   * throws, with no file written, each refusal of those decisions and
   * methods, for a work item with no branch yet (`NO_BRANCH_TO_WRITE`), for an
   * answer that names a work item whose folder an archive removed
   * (`FOLDER_REMOVED_SAYS`) or that an archive is under way for
   * (`WordUses.archivingSays`), before the request is read or while git
   * answered, for a request with a work item that is not archived, whose
   * folder is gone by hand and which the batch needs a word in, as the daemon
   * holds its record (`request-hold.ts#needsWord`, `word-taken.ts#folderGoneSays`),
   * before the answers are checked, and for an answer to one whose folder went while git
   * answered, and each refusal of `personWrote` before it writes. Its checks and its writes
   * do not hold the worktrees between them, so a word another client writes
   * into one of them in that time is checked again at the write
   * (`word-taken.ts#batchAnswered`), as an archive that began in it is
   * (`personWrote`), and a refusal there leaves written the
   * work items written before it.
   */
  private async answerBatch(message: { request: unknown; answers: unknown }): Promise<void> {
    const asked = batchGiven(message);
    if ("refused" in asked) throw new Error(asked.refused);
    const { request, given } = asked;
    // The batch leaves an archived work item out until it is restored, so its own refusal of an answer to one, which one whose folder an archive kept is given, names no restore.
    for (const { workItemId } of given) {
      const archiving = this.archivingSays(workItemId);
      if (archiving !== null) throw new Error(archiving);
      if (this.folderRemoved(workItemId)) throw new Error(FOLDER_REMOVED_SAYS);
    }
    const members = this.store.workItems().filter(({ item }) => item.request === request);
    // A word the batch needs in a work item whose folder is gone by hand cannot be written, and the refusal of a request still being framed names nothing the person can do.
    for (const held of members) {
      const refused = held.item.archivedAt === null && this.goneByHand(held) && needsWord(this.batchItemOf(held)) ? this.folderTakesNoWord(held) : null;
      if (refused !== null) throw new Error(refused);
    }
    const taken = batchTaken(
      request,
      given,
      members,
      (held) => ({ ...this.batchItemOf(held), title: held.item.title }),
    );
    if ("refused" in taken) throw new Error(taken.refused);
    const { batch, said } = taken;
    const day = dayOf((this.options.now ?? Date.now)());
    const writes: { workItemId: number; change: (text: string) => string; routing?: (text: string) => string }[] = [];
    for (const { id, held, record } of batch.workItems) {
      const own = said.get(id);
      if (own === undefined) continue;
      const { worktree, branch } = held.item;
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      // An archive can have begun or removed the folder while git answered, or a person removed it, and git's reason then names none of these.
      const refused = this.folderTakesNoWord(held);
      if (refused !== null) throw new Error(refused);
      // The work item is read again where the route is answered: git answered in a later turn of the daemon's thread than the one that took the message.
      const item = batchItemTaken(id, record, own, why, { directory: () => workItemDirectory(worktree, branch), viewed: () => this.store.workItem(id)?.item, routeOwed: (viewed) => this.routeOwedOf(viewed) });
      if ("refused" in item) throw new Error(item.refused);
      const { directory, route, models } = item;
      const rerouting = route === null ? undefined : this.reroutingOf(directory, route, day);
      const routing = models.length === 0 ? rerouting : await this.modelsAnsweredOf(worktree, directory, rerouting, models);
      // The answers are held against the record as it stands at the write, as an answer to a park's are (`word-taken.ts#batchAnswered`).
      writes.push({ workItemId: id, change: (text) => writtenOrThrown(batchAnswered(text, id, request, own)), ...(routing === undefined ? {} : { routing }) });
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

  /** What the commit of the work item's owed words waits for, as the lists carry it (`WorkItem.wordOwed`), as `word-tries.ts#owedWaits` gives it for the words, and null where nothing is owed and where it is archived. */
  wordOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || !this.owesWord(item.id)) return null;
    return owedWaits("words", this.whatRuns(item), this.wordTries.get(item.id));
  }

  /** What runs in the work item, as a try of its owed commit weighs it (`word-tries.ts#WhatRuns`): its chain, a working session of it, and a pane's stage or a gate of its worktree. */
  private whatRuns(item: Held["item"]): WhatRuns {
    return { chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item) };
  }

  /**
   * Has the work item's owed words committed in the worktree's turn, after
   * every commit asked for there before, and in the order of the commits
   * that stage the record (`commitOwed`, `inWorktree`). A try that is queued
   * or under way takes the place of another. A word is written in that
   * order (`personWrote`), so a try under way ended before its write, and a
   * try queued then runs after it and reads it.
   */
  private tryWord({ item }: Held): void {
    const { id, worktree } = item;
    if (this.wordQueued.has(id) || this.wordRunning.has(id)) return;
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
    // The attempt throws nothing, so nothing waits on what it gives.
    void this.inWorktree(worktree, attempt, true);
  }

  /**
   * Commits the person's words a work item's record owes, in the
   * worktree's turn: it reads what is owed (`readOwed`), and does nothing
   * where nothing is. Where the work item's chain is running, or a live pane
   * or a headless session of it is working, it commits nothing, and the
   * words wait for a session (`word-commit.ts#wordTurnOpens`,
   * `word-commit.ts#wordTurn`). Otherwise it commits the record
   * (`worktree-stands.ts#commitPaths`) under the daemon's bounds, with the
   * directory's `routing.md` beside it where HEAD holds one and the
   * worktree's differs from it, as after a route the person chose in the
   * batch (`answerBatch`, `routingOwed`), and the frame's `questions.md`
   * beside that where the record owes an answer to a framer's question of the
   * batch, whose row it first writes (`frame-answers.ts#writeFrameAnswers`)
   * and the worktree's file differs from HEAD's, with the trailer `AICD-Routing:` that names the work
   * item's directory and a subject made from what is owed
   * (`word-commit.ts#wordCommit`, `word-commit.ts#wordSubject`). Where the commit fails, or its limit
   * ends it, the file stands written, the next try is due `wordRetryMs`
   * after the failure, twice that after the next one, and so on to
   * `word-tries.ts#WORD_RETRY_MAX_MS` (`word-tries.ts#triedAgain`), and the log says why where the reason is another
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
    const held = wordTurnOpens(this.store.workItem(workItemId), () => this.whyNoRun(workItemId));
    if (held === null) return;
    const before = JSON.stringify(this.wordOwedOf(held.item));
    const told = (): void => {
      const now = this.store.workItem(workItemId);
      if (!this.closed && now && JSON.stringify(this.wordOwedOf(now.item)) !== before) this.broadcastInbox();
    };
    const read = await this.readOwed(held, true);
    const { worktree, branch } = held.item;
    // A work item with no branch yet has no directory of its own (`workItemDirectory`), so it owes no word and nothing is committed for it. A running chain is at work in the worktree between two stages too, and its next stage's commit carries the record.
    const turn = wordTurn(read, branch, workItemDirectory(worktree, branch), () => this.whatRuns(held.item));
    if (turn.is === "none") return told();
    if (turn.is === "held") {
      this.wordHeld.add(workItemId);
      return told();
    }
    const { read: owed, directory } = turn;
    try {
      // The rows of the framer's answers the record owes are written first, so the commit holds both files (`frame-answers.ts#writeFrameAnswers`).
      const framed = await writeFrameAnswers(worktree, directory, (this.options.now ?? Date.now)());
      const commit = wordCommit(worktree, directory, owed.words, await this.routingOwed(worktree, directory), framed);
      await commitPaths(worktree, turn.branch, commit.paths, commit.subject, [commit.trailer], this.commitBounds());
      this.wordTries.delete(workItemId);
      // A step taken is a commit of records alone, which owes the inspection again (`chain/step.ts#stepOwed`): where the person chose the merge, a chain that rests at the end of its route runs that inspection and the pull request stage, whose push the merge then reads (`daemon-chain-start.ts#ChainStartSubject.resumeChain`).
      if (owed.words.taken.length > 0 && held.item.route?.destination === "merge") void this.queueChange(() => this.resumeChain(workItemId, "rested"));
    } catch (error) {
      // The close ended it, and the next daemon finds the word in the tree.
      if (this.ending.signal.aborted) return;
      const said = error instanceof Error ? error.message : String(error);
      const tried = this.wordTries.get(workItemId);
      if (said !== tried?.said) console.error(`the person's word was not committed: ${said}`);
      this.wordTries.set(workItemId, triedAgain(tried, { said, now: Date.now(), retryMs: this.options.wordRetryMs, text: owed.text, head: this.branches.get(workItemId)?.head ?? null }));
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
   * the record's text or the branch's head is another than at that failure
   * (`word-tries.ts#tryHeld`, `word-tries.ts#tryDue`). Before the words of a work item, and in the same way, it has the
   * person's change of the route in its view tried (`daemon-route.ts#RouteSubject.tryRoute`) where one
   * is owed and no try of it is queued or runs, the one made at the change
   * among them, so a word written after the change is committed after it: where no chain of it runs, no session of it works,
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
        if (tryHeld("route", this.whatRuns(held.item))) this.routeHeld.add(id);
        else {
          const released = this.routeHeld.delete(id);
          if (tryDue(this.routeTries.get(id), { now, released, text: this.routingTextOf(held) ?? "", head: this.branches.get(id)?.head ?? null })) this.tryRoute(held);
        }
      }
      if (!this.owesWord(id) || this.wordQueued.has(id) || this.wordRunning.has(id)) continue;
      if (tryHeld("words", this.whatRuns(held.item))) {
        this.wordHeld.add(id);
        continue;
      }
      const released = this.wordHeld.delete(id);
      if (tryDue(this.wordTries.get(id), { now, released, text: this.recordText(held), head: this.branches.get(id)?.head ?? null })) this.tryWord(held);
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
   * Runs what writes or commits in a worktree in the worktree's turn, after
   * every commit or act that was asked for there, and before every later one,
   * so two commits of one worktree never run git at once. Where
   * `stagesRecord`, as for a try of `tryWord`, a carry in the worktree
   * (`carry-place.ts#CarryPlaces.turn`) and every act of the chain's
   * turn (`daemon-chain-stage.ts#ChainStageSubject.turnOf`), a stage's commit
   * and the merge of the base among them, the act also takes, inside that
   * turn, the order of the commits that stage the record (`recordCommits`),
   * which a person's word is written in (`personWrote`), so such a commit
   * stages no word written after it read the record. It gives what the act
   * gives, and throws what it throws.
   */
  inWorktree<T>(worktree: string, act: () => Promise<T>, stagesRecord = false): Promise<T> {
    const queued = <U>(turns: Map<string, Promise<void>>, run: () => Promise<U>): Promise<U> => {
      const done = (turns.get(worktree) ?? Promise.resolve()).then(run);
      turns.set(
        worktree,
        done.then(
          () => undefined,
          () => undefined,
        ),
      );
      return done;
    };
    return queued(this.wordCommits, stagesRecord ? () => queued(this.recordCommits, act) : act);
  }
}
