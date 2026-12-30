// The person's word, one subject of the daemon: a reversal of a decision, an
// answer to the questions that park, a step marked taken and the batch of a
// request's answers, written into the work item's record, and the commit of
// the person's words and of the branch's new name in the work item's
// `routing.md`, with the pass over what no commit holds and its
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
import type { CommitBounds } from "./bounded-git";
import type { QueueChange } from "./change-queue";
import type { RecordSubject } from "./daemon-record";
import type { RouteSubject } from "./daemon-route";
import { cutText } from "./daemon-text";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory, writeRecord } from "./decision-record";
import { holdsWords, type OwedWords, owedWords, readDecisionRecord, withStepTaken } from "./decision-record-text";
import { withPersonsReversal } from "./chain/reversal-answers";
import { writeRecordFile } from "./record-writer";
import { type BatchRecord, needsWord } from "./request-hold";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { commitPaths, whyNoCommit } from "./worktree-stands";
import { fileAt } from "./commit-reads";
import { RECORDS_LEFT_REFUSED, overCommitted, recordsLeft } from "./session-left";
import { type WhatRuns, type WordTries, owedWaits, triedAgain, tryDue, tryHeld } from "./word-tries";
import { type Refused, batchAnswered, batchGiven, batchItemTaken, batchTaken, folderGoneSays, noCommitSays, parkAnswered, parkGiven } from "./word-taken";
import { nameOwed, nameRefusedSays, nameTurn, owedCount, wordCommit, wordTurn, wordTurnOpens } from "./word-commit";
import { writeFrameAnswers } from "./frame-answers";
import { answerRefusedSays, answersMove, answersOf, notOwnSays, routingStands, type RoutingStands } from "./own-routing";
import { answersAgain, readsAsHead, writesAnswers, writesName } from "./routing-again";
import { type RefusedCommit, wordsRefused } from "./merge-waits";

/** How long the daemon's close waits for the acts under way in the worktrees' turns and for each repository's change under way before it ends the git and the `gh` of theirs its signal reaches, where the options name no time. */
export const COMMIT_CLOSE_WAIT_MS = 3000;

/** How often the pass over the person's words and the branches' new names that no commit holds turns while a work item owes one, where the options name no time. */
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

/** The text of a file of a work item's directory, or null where the work item has no directory, where no such file stands and where it cannot be read. */
function textIn(directory: string | null, file: string): string | null {
  try {
    return directory === null ? null : repositoryFileText(join(directory, file));
  } catch {
    return null;
  }
}

/** What the daemon last read of the person's words in a work item's record that no commit holds: the record's text and the branch's head it asked git at, and what was owed there. */
interface OwedRead {
  text: string;
  head: string | null;
  words: OwedWords;
}

/** What the daemon last read of the branch's name in the `routing.md` of a work item's directory: the text the worktree holds and the branch's head it asked git at, whether the name was owed there (`word-commit.ts#nameOwed`), and the file, with the head's text of it. */
interface NameRead {
  file: string;
  committed: string | null;
  text: string;
  head: string | null;
  owed: boolean;
}

/** What a work item owes a commit of: the words of the person's its record owes, none where the branch's new name alone is owed, and the text of what the commit holds (`owedTexts`), which a try that fails keeps. */
interface Owed {
  words: OwedWords;
  text: string;
}

/** The words of a work item that owes its branch's new name alone. */
const NO_WORDS: OwedWords = { reversed: [], answered: [], taken: [] };

/** The texts of the files a commit of what is owed is made for, as one: the record's where a word is owed, and null otherwise, and the routing's, whose change by somebody else holds either back until it is taken out (`routingCarried`). */
function owedTexts(record: string | null, routing: string | null): string {
  return JSON.stringify([record, routing]);
}

/** The options of the daemon the person's word reads, each as `daemon.ts#DaemonOptions` states it. */
export interface WordOptions {
  now?: () => number;
  wordPassMs?: number;
  wordRetryMs?: number;
  runDir?: string;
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
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Starts again a chain that rests in the state given, `parked` where none is given. */
  resumeChain: (workItemId: number, from?: "parked" | "rested") => Promise<void>;
  /** Has the watch read the work item's pull request once a step the person took is committed (`daemon-pull-request.ts#PullRequestSubject.marksCommitted`). */
  marksCommitted: (workItemId: number) => Promise<void>;
  /** Has the work item's branch read once a reversal of the person's is committed (`daemon-reads.ts#ReadsSubject.readBranchNow`). */
  readBranchNow: (workItemId: number) => void;
  /** Starts the chains a request's batch held, once the batch no longer holds them. */
  startRequest: (request: number) => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Whether a session of the work item is working, in a live pane or headless, or an agent that a pane's session started (`daemon-work-items.ts#WorkItemsSubject.works`). */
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
  /** The record's text with what it owes a merged work item's person, which a word of theirs is written into (`unruled-questions.ts#UnruledQuestionsSubject.owed`). */
  owed: (workItemId: number, text: string) => string;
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
  // What was last read of the branch's name in each work item's `routing.md`, by its id (`readOwed`). The tree is the store of it too.
  private readonly names = new Map<number, NameRead>();
  // The failed tries to commit what each work item owes, its words and its branch's new name, by its id, while one of them is owed.
  private readonly wordTries = new Map<number, WordTries>();
  // The work items whose owed words or name a turn of the pass found waiting for a session, by their ids: the first turn that finds the session ended tries it.
  private readonly wordHeld = new Set<number>();
  // The work items a try to commit what they owe is queued for and has not begun, and those it runs for, by their ids.
  private readonly wordQueued = new Set<number>();
  private readonly wordRunning = new Set<number>();
  // The last commit that stages a work item's record, or word of the person's written, that was asked for in each worktree, by the worktree: the order a word is written in. Each such commit, and the chain's merge of the base, takes it inside the worktree's turn (`inWorktree`), so a word waits for those under way, and for no other act of the turn, such as the Changes tab's.
  private readonly recordCommits = new Map<string, Promise<void>>();
  // The pass over what is owed, which runs while a work item that is not archived owes a word or its branch's new name.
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
  private readonly queueChange: QueueChange;
  private readonly resumeChain: WordUses["resumeChain"];
  private readonly marksCommitted: WordUses["marksCommitted"];
  private readonly readBranchNow: WordUses["readBranchNow"];
  private readonly startRequest: (request: number) => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly works: (workItemId: number) => boolean;
  private readonly paneStageOf: WordUses["paneStageOf"];
  private readonly batchItemOf: WordUses["batchItemOf"];
  private readonly commitBounds: () => CommitBounds;
  private readonly folderRemoved: WordUses["folderRemoved"];
  private readonly archivingSays: WordUses["archivingSays"];
  private readonly goneByHand: WordUses["goneByHand"];
  private readonly withOwed: WordUses["owed"];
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
    this.marksCommitted = uses.marksCommitted;
    this.readBranchNow = uses.readBranchNow;
    this.startRequest = uses.startRequest;
    this.whyNoRun = uses.whyNoRun;
    this.works = uses.works;
    this.paneStageOf = uses.paneStageOf;
    this.batchItemOf = uses.batchItemOf;
    this.commitBounds = uses.commitBounds;
    this.folderRemoved = uses.folderRemoved;
    this.archivingSays = uses.archivingSays;
    this.goneByHand = uses.goneByHand;
    this.withOwed = uses.owed;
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
        // The writer refuses an id the record holds no decision of and a decision a person cannot reverse (`shared/returned-step.ts#reversible`), in its own words, and ends the step beside a returned one in the same write.
        await this.personWrote(workItemId, (text) => withPersonsReversal(text, decisionId, said));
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
        // The answers left the record with no open question outside its batch, so a chain they parked runs the step it owes, stays parked where its batch still asks, or rests where its request still holds it. Its start waits where `daemon.ts#Daemon.startChain`'s does.
        if (this.store.workItem(workItemId)?.item.chain?.state === "parked") void this.queueChange({ workItem: workItemId }, () => this.resumeChain(workItemId));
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
   * a folder that is gone by hand (`word-taken.ts#folderGoneSays`), and records
   * that the chain's next start has to look at first (`session-left.ts#recordsLeft`). It is
   * asked before git's reason is given, which for a folder that is gone names
   * neither the folder nor a restore.
   */
  private folderTakesNoWord(held: Held): string | null {
    const { id, worktree } = held.item;
    return this.archivingSays(id) ?? (this.folderRemoved(id) ? FOLDER_REMOVED_SAYS : this.goneByHand(held) ? folderGoneSays(worktree) : recordsLeft(held.item) ? RECORDS_LEFT_REFUSED : null);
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
   * (`word-taken.ts#folderGoneSays`), for one whose records may hold what the
   * session of the chain's last stage wrote (`session-left.ts`), which the
   * chain's next start ends, for one an
   * archive is under way for, whether it
   * removes the folder or keeps it (`WordUses.archivingSays`), and whatever the change or the writer throws. A word written into a worktree in the
   * middle of a rebase would be lost where the rebase is aborted, and would
   * hold its continue as a change not staged, so it is refused before it is
   * written and the person sends it again. Where `routing` is given, the
   * work item's `routing.md` is written with what it gives of the file as it
   * stands, after the record, and a change of either that throws writes
   * neither; the commit of the words carries the routing then
   * (`commitOwed`). The change is given the record with what it owes a merged
   * work item's person (`WordUses.owed`), so a word on a block the window
   * shows, and no write holds yet, finds it.
   */
  personWrote(workItemId: number, change: (text: string) => string, routing?: (text: string) => string): Promise<void> {
    const asked = this.store.workItem(workItemId);
    if (!asked) throw new Error(`no work item ${String(workItemId)}`);
    const { worktree, branch } = asked.item;
    const write = async (): Promise<void> => {
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      const why = await whyNoCommit(worktree, branch);
      const over = why === null ? await overCommitted(this.options.runDir, asked.item) : null;
      // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      // Asked after git answered, since an archive can have begun or removed the folder meanwhile, or a person removed it. The write follows in the same turn of the thread, so no archive begins between the two.
      const refused = this.folderTakesNoWord(held) ?? (why !== null ? noCommitSays(why) : over === null ? null : `Nothing was written: ${over}. Send it again after that start.`);
      if (refused !== null) throw new Error(refused);
      const directory = workItemDirectory(held.item.worktree, held.item.branch);
      if (directory === null) throw new Error(`Work item ${String(workItemId)} has no record of decisions.`);
      const routingFile = join(directory, ROUTING_FILE);
      // The routing is read and rewritten before the record is written, so a routing that refuses the change leaves the record as it stood too.
      const routed = routing === undefined ? null : routing(repositoryFileText(routingFile) ?? "");
      writeRecord(held.item.worktree, directory, (text) => change(this.withOwed(workItemId, text)));
      if (routing !== undefined && routed !== null) writeRecordFile(held.item.worktree, routingFile, routed, (text) => routing(text ?? ""));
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
   * (`daemon-route.ts#RouteSubject.modelsAnsweredOf`), and whether the file
   * they change holds a change Owlery did not write
   * (`own-routing.ts#routingStands`), and only after every
   * work item has passed does it write, each work item's answers through
   * `personWrote`, with its routing where one of those rewrites it. It
   * throws, with no file written, each refusal of those decisions and
   * methods, for an answer that changes such a file
   * (`own-routing.ts#answerRefusedSays`), for a work item with no branch yet (`NO_BRANCH_TO_WRITE`), for an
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
      if (route !== null || models.length > 0) {
        // An answer that changes the routing is written over no change of somebody else's there, since its commit would wait for that change with the record beside it.
        const stands = await routingStands(worktree, directory, this.viewed(id));
        if (stands.is === "other" && ((routing !== undefined && routing(stands.text) !== stands.text) || answersMove(stands.head, stands.text, { route, models }))) throw new Error(answerRefusedSays(worktree, directory));
      }
      // The answers are held against the record as it stands at the write, as an answer to a park's are (`word-taken.ts#batchAnswered`).
      writes.push({ workItemId: id, change: (text) => writtenOrThrown(batchAnswered(text, id, request, own)), ...(routing === undefined ? {} : { routing }) });
    }
    for (const { workItemId, change, routing } of writes) await this.personWrote(workItemId, change, routing);
  }

  /**
   * Reads which words of the person's the work item's record in its
   * worktree holds that the record at the worktree's HEAD does not
   * (`decision-record-text.ts#owedWords`), and whether the `routing.md` HEAD
   * holds names another branch than the work item's
   * (`word-commit.ts#nameOwed`), keeps both readings, and gives what is owed,
   * or null where neither is. Git is asked for the routing where the
   * worktree holds one the daemon can read, and, unless `fresh`, only where
   * its text or the branch's head is another than when it last asked. Git is
   * asked for the record only where the
   * record holds a decision that stands `reversed`, a question that stands
   * `answered` or a step that stands `taken`, and, unless `fresh`, only where the record's text or
   * the branch's head, as the daemon last read it, is another than when it
   * last asked. Where nothing is owed, the failed tries of the work item
   * are forgotten. A file that cannot be read owes nothing, as a work item
   * with no directory of its own does. It arms or stops the pass over what
   * is owed (`armWordPass`).
   */
  private async readOwed(held: Held, fresh: boolean): Promise<Owed | null> {
    const { id, worktree, branch } = held.item;
    // Both files are read with the branch in one turn of the daemon's thread, so a rename that writes the routing while git answers is met by the next read, at another text.
    const directory = workItemDirectory(worktree, branch);
    const text = textIn(directory, RECORD_FILE);
    const routing = textIn(directory, ROUTING_FILE);
    const head = this.branches.get(id)?.head ?? null;
    const committed = (file: string): Promise<string | null> => fileAt(worktree, "HEAD", relative(worktree, join(directory ?? worktree, file)));
    let read: OwedRead | undefined;
    if (text !== null && holdsWords(readDecisionRecord(text))) {
      read = this.owed.get(id);
      if (fresh || read?.text !== text || read.head !== head) {
        read = { text, head, words: owedWords(await committed(RECORD_FILE), text) };
        this.owed.set(id, read);
      }
    } else {
      this.owed.delete(id);
    }
    let name: NameRead | undefined;
    if (routing !== null) {
      name = this.names.get(id);
      if (fresh || name?.text !== routing || name.head !== head) {
        const atHead = await committed(ROUTING_FILE);
        name = { file: join(directory ?? worktree, ROUTING_FILE), committed: atHead, text: routing, head, owed: nameOwed(atHead, branch) };
        this.names.set(id, name);
      }
    } else if (this.nameTakenOut(held.item) === null) {
      this.names.delete(id);
    }
    const words = read !== undefined && owedCount(read.words) > 0 ? read : null;
    const named = name?.owed === true ? name : null;
    if (words === null && named === null && !this.owesName(id)) {
      this.wordTries.delete(id);
      this.wordHeld.delete(id);
    }
    this.armWordPass();
    return words === null && named === null ? null : { words: words?.words ?? NO_WORDS, text: owedTexts(words?.text ?? null, routing) };
  }

  /**
   * Reads at the read of the records what the work item owes
   * (`readOwed`), which arms the pass over it: a word written, or a branch's
   * new name left, while no daemon ran, or in a pane, is tried at the pass's next turn. It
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

  /** Whether the daemon last read that the `routing.md` HEAD holds names another branch than the work item's. */
  private owesName(workItemId: number): boolean {
    return this.names.get(workItemId)?.owed === true;
  }

  /** What was read of the file that a commit of the branch's new name waited for, where the file reads as the head's again, so that no directory names the branch, or null (`routing-again.ts`). */
  private nameTakenOut({ id, worktree, branch }: Held["item"]): NameRead | null {
    const read = this.names.get(id);
    return read?.owed === true && workItemDirectory(worktree, branch) === null && readsAsHead(read.file, read.committed) ? read : null;
  }

  /** Writes the branch's new name into that file again, where the worktree takes a commit. It throws why it does not, and does nothing where nobody took the name out. */
  async nameWritten({ item }: Held): Promise<void> {
    if (this.nameTakenOut(item) === null) return;
    const { worktree, branch } = item;
    const why = branch === null ? null : await whyNoCommit(worktree, branch);
    if (why !== null) throw new Error(why);
    // The file and the name are read again once git has answered.
    const read = this.nameTakenOut(item);
    if (read !== null && item.branch !== null) writesName(worktree, read.file, item.branch);
  }

  /** Whether the `routing.md` HEAD holds names another branch than the work item's, as after a rename, whose commit Owlery makes itself. Where git refuses that commit, the lists say so (`refusedOf`). */
  async nameWaits(held: Held): Promise<boolean> {
    await this.readOwed(held, false);
    return this.owesName(held.item.id);
  }

  /** The commit of what the work item owes where its last try was refused and the merge waits for it (`merge-waits.ts#wordsRefused`), and null otherwise. Where the stored hold is one on the record, the merge waits for every mark and reversal that waits for a commit now, also for one no read of GitHub has counted since the person wrote it. */
  refusedOf(item: Held["item"]): RefusedCommit | null {
    const owed = this.wordOwedOf(item);
    const words = this.owed.get(item.id)?.words ?? NO_WORDS;
    return owed?.waits === "retry" ? wordsRefused(owed.why, this.owesName(item.id) ? item.branch : null, words, item.pullRequest?.recordHold === undefined ? undefined : { reversed: words.reversed.length, marked: words.taken.length }) : null;
  }

  /** Whether a mark of a step or a reversal of the person's, as the daemon last read the work item's record, is in no commit, so a merge on GitHub would go out without it. */
  markWaits(workItemId: number): boolean {
    const { reversed, taken } = this.owed.get(workItemId)?.words ?? NO_WORDS;
    return reversed.length + taken.length > 0;
  }

  /** Whether the work item owes a commit: of a word of the person's, or of its branch's new name. */
  private owes(workItemId: number): boolean {
    return this.owesWord(workItemId) || this.owesName(workItemId);
  }

  /** What the commit of what the work item owes waits for, as the lists carry it (`WorkItem.wordOwed`), as `word-tries.ts#owedWaits` gives it for the words, with `of` where the branch's new name alone is owed, and null where nothing is owed and where it is archived. */
  wordOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || !this.owes(item.id)) return null;
    const waits = owedWaits("words", this.whatRuns(item), this.wordTries.get(item.id));
    return waits === null || this.owesWord(item.id) ? waits : { ...waits, of: "branch" };
  }

  /** What runs in the work item, as a try of its owed commit weighs it (`word-tries.ts#WhatRuns`): its chain, a working session of it or an agent it started, and a pane's stage or a gate of its worktree. */
  private whatRuns(item: Held["item"]): WhatRuns {
    return { chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item), recordsLeft: recordsLeft(item) };
  }

  /**
   * Has what the work item owes, the person's words and the branch's new
   * name, committed in the worktree's turn, after
   * every commit asked for there before, and in the order of the commits
   * that stage the record (`commitOwed`, `inWorktree`). A try that is queued
   * takes the place of another, since it reads what is owed at its turn. One
   * under way does not: a rename writes the new name in no order of the
   * worktree's, so such a try may have read the routing before it, and the
   * rename's own runs after it.
   */
  tryWord({ item }: Held): void {
    const { id, worktree } = item;
    if (this.wordQueued.has(id)) return;
    this.wordQueued.add(id);
    const attempt = async (): Promise<void> => {
      this.wordQueued.delete(id);
      // A try whose turn comes after the close's wait commits nothing.
      if (this.ending.signal.aborted) return;
      this.wordRunning.add(id);
      try {
        await this.commitOwed(id);
      } catch (error) {
        console.error(`what work item ${String(id)} owes was not committed: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        this.wordRunning.delete(id);
      }
    };
    // The attempt throws nothing, so nothing waits on what it gives.
    void this.inWorktree(worktree, attempt, true);
  }

  /**
   * Commits the branch's new name for the work item's chain, at the top of its
   * turn (`daemon-chain-run.ts#ChainRunSubject.runChain`): the directory's
   * `routing.md` alone, as `commitOwed` commits a name with no word beside it,
   * in the worktree's turn (`byChain`). A word of the person's that waits too
   * is left to `commitWords`, where the turn runs a build, and to the next
   * stage's commit. The name is read before the turn is asked for, so
   * a chain with none waits for no act of the worktree, and read again in the
   * turn. It answers whether the chain goes on, reads its turn again, since a
   * session of the work item, or an agent it started, works by then, or stops, with the sentence.
   */
  async commitName(workItemId: number): Promise<{ is: "goes on" | "turns" } | { is: "stops"; says: string }> {
    const asked = this.store.workItem(workItemId);
    if (asked !== undefined) await this.readOwed(asked, true);
    if (asked === undefined || !this.owesName(workItemId)) return { is: "goes on" };
    const turn = await this.byChain(asked, "the renamed branch's routing", () => this.owesName(workItemId), () => NO_WORDS);
    if (turn.is === "refused") return { is: "stops", says: nameRefusedSays(asked.item.worktree, turn.directory, turn.why) };
    return { is: turn.is === "turns" ? "turns" : "goes on" };
  }

  /**
   * Commits the person's words the work item's record owes for its chain,
   * before the session of a build
   * (`daemon-chain-run.ts#ChainRunSubject.runBuild`), as `commitOwed` commits
   * them where no chain runs, in the worktree's turn (`byChain`), and answers
   * whether the chain reads its turn again: the words are committed, by this
   * call or since it read them, so the head the turn read is another, or a
   * session of the work item, or an agent it started, works by then. It
   * answers no where no word is owed, and where one still is, as where the
   * commit failed: the build goes on then, and the commit of its record carries the
   * words, as it carries one written after this read. A record that holds no
   * word asks git nothing. `again` is the second ask of one build: a commit
   * that failed at the first is not tried over the same text and the same
   * head the daemon read before its wait is over (`word-tries.ts#tryDue`).
   */
  async commitWords(workItemId: number, again = false): Promise<boolean> {
    const asked = this.store.workItem(workItemId);
    if (asked === undefined || !holdsWords(readDecisionRecord(this.recordText(asked) ?? ""))) return false;
    const owed = await this.readOwed(asked, true);
    if (owed === null || !this.owesWord(workItemId)) return false;
    if (again && !tryDue(this.wordTries.get(workItemId), { now: Date.now(), released: false, text: owed.text, head: this.branches.get(workItemId)?.head ?? null })) return false;
    const turn = await this.byChain(asked, "the person's word", () => this.owesWord(workItemId), ({ words }) => words);
    // Words that still read as owed after their commit, as where git cannot read the head's record, would have the chain ask for good.
    return turn.is === "turns" || (turn.is === "goes on" && !this.owesWord(workItemId));
  }

  /**
   * Makes a commit of what the work item owes for its running chain, in the
   * worktree's turn, where it is still owed there: what is owed is read again,
   * `owes` says whether this commit is, and `words` gives the words it
   * carries. It gives `refused`, with why and the work item's directory, where
   * the commit failed, `turns` where a session of the work item, or an agent
   * it started, works by then (`word-commit.ts#nameTurn`), and `goes on`
   * otherwise. A commit that fails counts as a failed try, whose wait the pass
   * goes on from, and a commit the close ended counts as none.
   */
  private byChain({ item }: Held, what: string, owes: () => boolean, words: (owed: Owed) => OwedWords): Promise<{ is: "goes on" | "turns" } | { is: "refused"; why: string; directory: string }> {
    return this.inWorktree(item.worktree, async () => {
      const held = this.ending.signal.aborted ? null : wordTurnOpens(this.store.workItem(item.id), () => this.whyNoRun(item.id));
      if (held === null) return { is: "goes on" };
      const { worktree, branch } = held.item;
      const told = this.toldWhereChanged(held);
      const owed = await this.readOwed(held, true);
      const turn = nameTurn(owes(), branch, workItemDirectory(worktree, branch), () => this.whatRuns(held.item));
      if (owed === null || turn.is !== "due") return { is: turn.is === "turns" ? "turns" : "goes on" };
      const refused = await this.counted(item.id, owed.text, what, () => this.commitWhatIsOwed(item.id, worktree, turn, words(owed)));
      if (this.ending.signal.aborted) return { is: "goes on" };
      await this.readOwed(held, true);
      told();
      return refused === null ? { is: "goes on" } : { is: "refused", why: refused, directory: turn.directory };
    }, true);
  }

  /** Commits the words given, with the routing (`routingCarried`) and the rows of the framer's answers they owe, or the branch's new name alone where no word is given (`word-commit.ts#wordCommit`), under the daemon's bounds. It throws why the commit failed. */
  private async commitWhatIsOwed(id: number, worktree: string, at: { directory: string; branch: string }, words: OwedWords): Promise<void> {
    const worded = owedCount(words) > 0;
    // The rows of the framer's answers the record owes are written first, so the commit holds both files where the frame's holds no other change (`frame-answers.ts#writeFrameAnswers`). A record that owes no word owes no such answer.
    const framed = worded && await writeFrameAnswers(worktree, at.directory, (this.options.now ?? Date.now)());
    const commit = wordCommit(worktree, at.directory, words, await this.routingCarried(id, worktree, at, words), framed);
    await commitPaths(worktree, at.branch, commit.paths, commit.subject, [commit.trailer], this.commitBounds());
  }

  /** Runs a commit of what a work item owes, `what`, over the text given, and keeps its failed tries: none after a commit, and one more after a failure, which the log says where its reason is another than the last one's. It gives why the commit failed, or null where it did not or the close ended it, which is no failure. */
  private async counted(workItemId: number, text: string, what: string, commit: () => Promise<void>): Promise<string | null> {
    try {
      await commit();
      this.wordTries.delete(workItemId);
      return null;
    } catch (error) {
      // The close ended it, and the next daemon finds what is owed in the tree.
      if (this.ending.signal.aborted) return null;
      const said = error instanceof Error ? error.message : String(error);
      const tried = this.wordTries.get(workItemId);
      if (said !== tried?.said) console.error(`${what} was not committed: ${said}`);
      const tries = triedAgain(tried, { said, now: Date.now(), retryMs: this.options.wordRetryMs, text, head: this.branches.get(workItemId)?.head ?? null });
      this.wordTries.set(workItemId, tries);
      return tries.why;
    }
  }

  /** Reads what the lists say the work item owes, and gives the act that sends every client the lists where they say another by then. */
  private toldWhereChanged({ item }: Held): () => void {
    const before = JSON.stringify(this.wordOwedOf(item));
    return () => {
      const now = this.store.workItem(item.id);
      if (!this.closed && now && JSON.stringify(this.wordOwedOf(now.item)) !== before) this.broadcastInbox();
    };
  }

  /**
   * Commits the person's words a work item's record owes, and its branch's
   * new name, in the worktree's turn: it reads what is owed (`readOwed`), and
   * does nothing where nothing is. Where the work item's chain is running, or a live pane
   * or a headless session of it, or an agent it started, is working, it commits nothing, and what is
   * owed waits (`word-commit.ts#wordTurnOpens`,
   * `word-commit.ts#wordTurn`): a running chain commits the name itself at the
   * top of its next turn (`commitName`) and the words before the session of a
   * build (`commitWords`), and each stage's commit carries the record. Where
   * the name alone is owed, it commits the
   * directory's `routing.md` alone. Otherwise it commits the record
   * (`worktree-stands.ts#commitPaths`) under the daemon's bounds, with the
   * directory's `routing.md` beside it where HEAD holds one and the
   * worktree's differs from it by Owlery's own changes alone, as after a
   * route the person chose in the batch (`answerBatch`, `routingCarried`),
   * and the frame's `questions.md` beside that where the record owes an
   * answer to a framer's question of the batch, whose row it first writes
   * (`frame-answers.ts#writeFrameAnswers`), and the file then differs from
   * HEAD's by such rows alone, with the trailer `AICD-Routing:` that names the work
   * item's directory and a subject made from what is owed
   * (`word-commit.ts#wordCommit`, `word-commit.ts#wordSubject`). Where the commit fails, or its limit
   * ends it, the file stands written, the next try is due `wordRetryMs`
   * after the failure, twice that after the next one, and so on to
   * `word-tries.ts#WORD_RETRY_MAX_MS` (`word-tries.ts#triedAgain`), and the log says why where the reason is another
   * than the last failed try's. A commit that holds a step taken, for a work
   * item whose merge the person chose, starts its chain again where it rests
   * at the end of its route (`daemon-chain-start.ts#ChainStartSubject.resumeChain`), since the pull request does
   * not hold that commit yet, and the commit owes the inspection first where it holds more than
   * marks (`left-steps.ts`). Where no chain starts, the watch reads the pull request at once and
   * sends a commit of marks itself (`daemon-pull-request.ts#PullRequestSubject.marksCommitted`). A commit the close ended is no failure, and
   * the try ends there: the file stands written, the log says nothing, and
   * the next daemon finds what is owed in the tree. After any other try it reads what is owed again,
   * and every client is sent the lists where `wordOwed` changed. A work item
   * nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) is not tried. `Daemon#decided` and
   * `daemon-record.ts#RecordSubject.leftStep` write no word of the person's: the stage that calls them
   * commits the record with its own commit.
   */
  private async commitOwed(workItemId: number): Promise<void> {
    const held = wordTurnOpens(this.store.workItem(workItemId), () => this.whyNoRun(workItemId));
    if (held === null) return;
    const told = this.toldWhereChanged(held);
    const tried = this.wordTries.get(workItemId);
    if (this.nameTakenOut(held.item) !== null && !tryHeld("words", this.whatRuns(held.item)) && (await this.counted(workItemId, owedTexts(null, null), "the renamed branch's routing", () => this.nameWritten(held))) !== null) return told();
    // The name written is no commit yet, and the commit asks what the last try was refused over (`answersAgain`).
    if (tried !== undefined) this.wordTries.set(workItemId, tried);
    const read = await this.readOwed(held, true);
    const { worktree, branch } = held.item;
    // A work item with no branch yet has no directory of its own (`workItemDirectory`), so it owes no word and nothing is committed for it. A running chain is at work in the worktree between two stages too: it commits the name at its next turn (`commitName`) and the words before a build (`commitWords`), and each stage's commit carries the record.
    const turn = wordTurn(read, branch, workItemDirectory(worktree, branch), () => this.whatRuns(held.item));
    if (turn.is === "none") return told();
    if (turn.is === "held") {
      this.wordHeld.add(workItemId);
      return told();
    }
    const { read: owed } = turn;
    const refused = await this.counted(workItemId, owed.text, owedCount(owed.words) > 0 ? "the person's word" : "the renamed branch's routing", () => this.commitWhatIsOwed(workItemId, worktree, turn, owed.words));
    if (this.ending.signal.aborted) return;
    // A step taken is a commit GitHub does not hold yet, which the merge the person chose waits for. A chain that rests at the end of its route runs again, for the inspection first where the commit holds more than marks (`left-steps.ts`), and its pull request stage sends the commit (`daemon-chain-start.ts#ChainStartSubject.resumeChain`). Where no chain starts, as after a pane's chain or one that stopped, the watch sends it at the read asked for here, where it holds marks alone.
    if (refused === null && owed.words.taken.length > 0 && held.item.route?.destination === "merge") {
      void this.queueChange({ workItem: workItemId }, () => this.resumeChain(workItemId, "rested"))
        .then(() => this.marksCommitted(workItemId))
        .catch((error: unknown) => console.error(`the pull request of work item ${String(workItemId)} was not asked for: ${error instanceof Error ? error.message : String(error)}`));
    }
    // The commit of a reversal lapses the inspection, and nobody reads the branch by itself while no client is connected.
    if (refused === null && owed.words.reversed.length > 0) this.readBranchNow(workItemId);
    await this.readOwed(held, true);
    told();
  }

  /**
   * Whether the commit of the words given takes the `routing.md` of the work
   * item's directory: where it differs from the one HEAD holds by Owlery's
   * own changes alone (`own-routing.ts#routingStands`). A routing HEAD does
   * not hold is taken by no word's commit, since nobody committed it. Where
   * the file holds a change Owlery did not write, a word that changed nothing
   * there is committed without it. The branch's new name, which no word is
   * given for, and an answer whose route or model only the worktree's file
   * holds (`own-routing.ts#answersMove`) wait instead: it throws why, which
   * counts as a commit that failed (`counted`). Where the whole file was
   * taken back while such an answer waited over that change, its route and its
   * models are written there again first (`answersAgain`).
   */
  private async routingCarried(id: number, worktree: string, { directory, branch }: { directory: string; branch: string }, words: OwedWords): Promise<boolean> {
    const stands = await routingStands(worktree, directory, this.viewed(id));
    const again = await this.answersAgain(id, worktree, directory, stands);
    // A worktree that takes no commit is written into no more than a word is (`personWrote`), and the commit says why.
    if (again !== null && (await whyNoCommit(worktree, branch)) === null && !this.viewed(id)) return writesAnswers(worktree, directory, stands, again);
    if (stands.is !== "other") return stands.is === "own";
    if (owedCount(words) === 0 || answersMove(stands.head, stands.text, answersOf(textIn(directory, RECORD_FILE), words.answered))) throw new Error(notOwnSays(worktree, directory));
    return false;
  }

  /** The routing with the route and the models of the person's answers that no commit holds written there again, where somebody took them out with the change the last try waited over, or null (`routing-again.ts#answersAgain`). */
  answersAgain(id: number, worktree: string, directory: string, stands: RoutingStands): Promise<string | null> {
    const day = dayOf((this.options.now ?? Date.now)());
    return answersAgain(worktree, directory, stands, this.wordTries.get(id), async ({ route, models }) => {
      const rerouting = route === null ? undefined : this.reroutingOf(directory, route, day);
      return models.length === 0 ? rerouting : this.modelsAnsweredOf(worktree, directory, rerouting, models);
    });
  }

  /** Whether the store holds a change of the work item's route in its view that no commit holds, without which no line of such a change in `routing.md` is Owlery's (`own-routing.ts#ownRouting`). */
  private viewed(id: number): boolean {
    return (this.store.workItem(id)?.item.routeChange ?? null) !== null;
  }

  /** Arranges the pass over what is owed where a work item that is not archived owes a word or its branch's new name, or holds a change of its route in its view that no commit holds (`StoredWorkItem.routeChange`), and stops it where none does or the daemon closed. The pass holds no process open by itself. */
  armWordPass(): void {
    const owes = !this.closed && this.store.workItems().some(({ item }) => item.archivedAt === null && (this.owes(item.id) || item.routeChange !== null));
    if (owes && this.wordTimer === undefined) {
      this.wordTimer = setInterval(() => this.passWords(), this.options.wordPassMs ?? WORD_PASS_MS);
      this.wordTimer.unref();
    } else if (!owes && this.wordTimer !== undefined) {
      clearInterval(this.wordTimer);
      this.wordTimer = undefined;
    }
  }

  /**
   * One turn of the pass over what is owed. It runs no git itself. For
   * each work item that is not archived, owes a word or its branch's new
   * name, and has something to
   * run in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), and whose try is neither queued nor under way, it
   * has the commit tried (`tryWord`) where no chain of it runs and no
   * session of it, nor an agent it started, works, and where no try has failed, the turn before found
   * it waiting for a session, the wait after the last failure is over, or
   * the text of what is owed (`owedTexts`) or the branch's head is another than at that failure
   * (`word-tries.ts#tryHeld`, `word-tries.ts#tryDue`). Before what a work item owes, and in the same way, it has the
   * person's change of the route in its view tried (`daemon-route.ts#RouteSubject.tryRoute`) where one
   * is owed and no try of it is queued or runs, the one made at the change
   * among them, so a word written after the change is committed after it: where no chain of it runs, no session of it, nor an agent it started, works,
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
      if (!this.owes(id) || this.wordQueued.has(id) || this.wordRunning.has(id)) continue;
      if (tryHeld("words", this.whatRuns(held.item))) {
        this.wordHeld.add(id);
        continue;
      }
      const released = this.wordHeld.delete(id);
      if (tryDue(this.wordTries.get(id), { now, released, text: owedTexts(this.owesWord(id) ? this.recordText(held) : null, this.routingTextOf(held)), head: this.branches.get(id)?.head ?? null })) this.tryWord(held);
    }
    this.armWordPass();
  }

  /** The text of the work item's record in its worktree, or null where it has no directory of its own, no record, or one that cannot be read. */
  recordText({ item }: Held): string | null {
    return textIn(workItemDirectory(item.worktree, item.branch), RECORD_FILE);
  }

  /**
   * Runs what writes or commits in a worktree in the worktree's turn, after
   * every commit or act that was asked for there, and before every later one,
   * so two commits of one worktree never run git at once. Where
   * `stagesRecord`, as for a try of `tryWord`, what a cut stage left
   * (`cut-stage-files.ts`), a carry in the worktree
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

  /**
   * Runs an act in the worktree's turn as `inWorktree` does where nothing is
   * under way or waits in that turn, and gives what the act gives; where
   * something is, it runs nothing and gives null without waiting for it. The
   * turn is free where the promise of its last act has settled, whoever
   * queued it there (`daemon.ts#Daemon.wordCommits`): a settled one answers
   * before the next pass of the event loop, and one asked for meanwhile
   * stands in its place in the map.
   */
  async inFreeWorktree<T>(worktree: string, act: () => Promise<T>, stagesRecord = false): Promise<T | null> {
    const last = this.wordCommits.get(worktree);
    const ended = last === undefined || (await Promise.race([last.then(() => true), new Promise<false>((resolve) => setImmediate(resolve, false))]));
    if (!ended || this.wordCommits.get(worktree) !== last) return null;
    return this.inWorktree(worktree, act, stagesRecord);
  }
}
