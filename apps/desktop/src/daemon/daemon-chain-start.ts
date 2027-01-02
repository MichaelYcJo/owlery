// The chain's start, one subject of the daemon: the start of a work item's
// chain, by the daemon's own code, after a creation and by a hand-over, and
// by a person's press of "New inspection", "First inspection" or "Continue
// chain", whose offer `shared/new-inspection.ts` decides, and of "Retry pull
// request", whose offer `shared/pull-request-retry.ts` decides, the resume of
// a chain that rests and the start again of a chain the daemon's end cut,
// which `chain-restart.ts` decides, the start of a chain whose hold on the
// work it is built after passed or that its usage limit no longer holds, the
// start that merges the base into a waiting branch first, the reads and the writes of the hold of a
// request's batch on the chains of its work items, which `request-hold.ts`
// decides, the reads of why a chain cannot start, which
// `chain-start-refusal.ts` decides, the one write of the refusal of a start,
// whatever asked for it, which `chain-restart.ts` decides, and the write of a chain's state. The
// root (`daemon.ts#Daemon`) builds it once, and passes it by name the state
// it reads that other subjects share and the acts of other subjects it calls
// (`ChainStartUses`). What it alone reads and writes stands here.
import { existsSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { WebSocket } from "ws";
import { inspectionOffer } from "../shared/new-inspection";
import { pullRequestRetry } from "../shared/pull-request-retry";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import { type BatchItem, type RequestBatch, holdsBatch, requestBatch } from "../shared/batch";
import type { RoleAdapter } from "./adapters/adapter";
import { type ChainBase, recordedBase, whyNoBase, whyTookUnmerged } from "./chain/standing";
import { dropsStood, whyStartStops } from "./planted-gitlinks-kept";
import { endCut, stageGroupStands } from "./cut-stage-end";
import { READING_SAYS, cutStandsSays, stageName } from "./chain/says";
import { type RefusedStart, cutEnded, cutEntry, cutStage, refusalStored, restartsFrom, withoutCutLive } from "./chain-restart";
import type { Alone } from "./chain-turn";
import { ChainRuns, type RefusalEnds, type StartRefusal, StartRefused, type StartWait, StartWaits, pressOffered, refusalEnds, whyNoStart } from "./chain-start-refusal";
import type { QueueChange } from "./change-queue";
import { type BatchRecord, batchOwed, heldAgain, heldRecord, holdSays, leavesAtStart, leavesAtStop, restingOnHold, startsAtTurn, turnHolds } from "./request-hold";
import { chainBranch } from "./daemon-chain-branch";
import type { WorkItemsSubject } from "./daemon-work-items";
import { RECORD_FILE, workItemDirectories, workItemDirectory } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import type { AccountsSubject } from "./daemon-accounts";
import type { RecordSubject } from "./daemon-record";
import { worktreePlace } from "./record-source";
import type { Ledger } from "./ledger";
import { whyNoStartOver } from "./loose-records";
import { dropsHead, whyCommitsHold } from "./session-commits-kept";
import { overCommitted } from "./session-left";
import type { CutSessionRecords } from "./cut-session-records";
import { readRecordsPlace, rootOf } from "./records-place";
import { earlierRecordsSays } from "./records-migration";
import type { Held, RepositoryStore, StoredWorkItem } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type BaseReads, readsAt, uncommittedPaths, worktreeHead } from "./commit-reads";
import { newCommits } from "./branch-since-base";
import { insideSays } from "./submodule-loose";
import { type TakenBase, handedBackSays, handedUnderWay, takeBackHanded } from "./take-base";
import { withCopyNamed } from "./chain/taken-back";
import type { TakenBack } from "./merge-take-back";
import { askedNoneSays } from "./merge-waits";
import { takenBackFolder } from "./taken-back-copies";
import { FRAME_FOLDER, PLAN_FILE, ROUTING_TRAILER } from "./chain/record-names";
import { readPhases } from "./plan-record";
import { type Stands, noCommitFrom, standsAt } from "./worktree-stands";
import { mergeChosen, withoutHold } from "./pull-request-watch";
import { restsOnLimit } from "./usage-hold";

/** The reads of a work item's chain's base at one head (`commit-reads.ts#readsAt`), which take the commit of the stored base branch from where the worktree stands, where that read gave one. */
export function baseReads(item: Pick<StoredWorkItem, "worktree" | "baseBranch">, stands: Stands | null): BaseReads {
  const { worktree, baseBranch } = item;
  return readsAt(worktree, baseBranch === null || stands === null || stands.base === null ? undefined : { name: baseBranch, commit: stands.base });
}

/** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end, and then again after `SIGKILL`, where the options name no time (`endsCutStage`). */
const CUT_WAIT_MS = 10_000;

/** Why a chain does not start for the merge of the base once the person took back the merge that was held on the base. */
export const MERGE_TAKEN_BACK = "You took the merge of the pull request back, so Owlery merges nothing into the branch for it.";

/** A stage without its process id, the mark of the Mac's start beside it and its session: one the daemon's end cut, whose process has ended or is another's. It keeps the files another program runs that it names, which no decision names yet (`run-files-kept.ts`). */
function withoutProcess(stage: ChainStage): ChainStage {
  const { pid: _pid, boot: _boot, session: _session, ...rest } = stage;
  return rest;
}

/** A stage without what it holds only while it works, its process id with the mark of the Mac's start, its session and the files another program runs that it names: one that ended. */
export function withoutLive(stage: ChainStage): ChainStage {
  const { runFiles: _runFiles, ...rest } = withoutProcess(stage);
  return rest;
}

/** The options of the daemon the chain's start reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ChainStartOptions {
  roleAdapter: RoleAdapter;
  now?: () => number;
  runDir?: string;
  cutWaitMs?: number;
}

/** The state of the daemon the chain's start reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ChainStartUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger. */
  ledger: Ledger;
  /** The work items whose chain is running, by their ids, each with the promise of its run's end. */
  chains: Map<number, Promise<void>>;
  /** The last word of a person that was taken for each worktree, by the worktree. */
  words: ReadonlyMap<string, Promise<void>>;
  /** The last act that was asked for in each worktree, by the worktree: the worktree's turn, whose takers `daemon.ts#Daemon.wordCommits` lists, and which a chain's start takes for its checks and its entry into `chains`. */
  wordCommits: Map<string, Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the chain's start calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "whyNoRun" | "works" | "paneAgentWorks" | "workItemOf" | "paneStageOf">;
  accountsSubject: Pick<AccountsSubject, "loggedUsage">;
  /** What the daemon holds of the records of a work item whose folder is gone by hand (`daemon-record.ts#RecordSubject.heldWithoutFolder`). */
  heldWithoutFolder: RecordSubject["heldWithoutFolder"];
  /** Reads a work item's records for the lists and writes their times (`daemon-record.ts#RecordSubject.readRecord`, `#flushTimes`). */
  readsRecord: (held: Held) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Runs a work item's chain from where its records stand until it rests, merging first the base its start names (`daemon-chain-run.ts#ChainRunSubject.runChain`). */
  runChain: (workItemId: number, byPerson: boolean, alone?: Alone, takes?: TakenBase | null) => Promise<void>;
  /** The records a cut stage's session changed, which this daemon holds from its start and puts back at the chain's (`cut-session-records.ts`). */
  cutSessions: Pick<CutSessionRecords, "resume" | "putsBack" | "standsGiven">;
  /** Has the bring-up of a branch to its base forget the start it made of the work item's chain for a merge of the base (`daemon-bring-up.ts#BringUpSubject.forgetsStart`). */
  forgetsStart: (workItemId: number) => void;
  /** The base a work item's chain reads its branch against at the head given (`daemon-chain-run.ts#ChainRunSubject.chainBase`). */
  chainBase: (item: Held["item"], directory: string | null, head: string, reads: BaseReads) => Promise<ChainBase>;
}

export class ChainStartSubject {
  // The work items whose chain the store's load read `running`, which the daemon's end cut (`RepositoryStore#cutAtLoad`), by their ids: each finishes the commit of a stage's record the end cut, where one is kept, and goes on from its records once the root has built every subject (`resumeCuts`).
  private readonly cut: ReadonlySet<number>;
  // The work items that are not archived, stand in a request and had no folder at the daemon's start, by their ids: whether each leaves its request, and whether its request goes on, is judged once the start read their records from their branches (`branchesReadAtStart`).
  private readonly withoutFolder: readonly number[];
  // The requests whose turn waits in the queue of changes and has not begun (`startRequest`).
  private readonly turnsQueued = new Set<number>();
  private readonly store: ChainStartUses["store"];
  private readonly ledger: ChainStartUses["ledger"];
  private readonly chains: ChainStartUses["chains"];
  private readonly words: ChainStartUses["words"];
  private readonly wordCommits: ChainStartUses["wordCommits"];
  private readonly isClosed: ChainStartUses["isClosed"];
  private readonly workItems: ChainStartUses["workItems"];
  private readonly accountsSubject: ChainStartUses["accountsSubject"];
  private readonly heldWithoutFolder: ChainStartUses["heldWithoutFolder"];
  private readonly readsRecord: ChainStartUses["readsRecord"];
  private readonly broadcastInbox: ChainStartUses["broadcastInbox"];
  private readonly send: ChainStartUses["send"];
  private readonly queueChange: ChainStartUses["queueChange"];
  private readonly runChain: ChainStartUses["runChain"];
  private readonly cutSessions: ChainStartUses["cutSessions"];
  private readonly forgetsStart: ChainStartUses["forgetsStart"];
  private readonly chainBase: ChainStartUses["chainBase"];

  constructor(private readonly options: ChainStartOptions, uses: ChainStartUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.chains = uses.chains;
    this.words = uses.words;
    this.wordCommits = uses.wordCommits;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.accountsSubject = uses.accountsSubject;
    this.heldWithoutFolder = uses.heldWithoutFolder;
    this.readsRecord = uses.readsRecord;
    this.broadcastInbox = uses.broadcastInbox;
    this.send = uses.send;
    this.queueChange = uses.queueChange;
    this.runChain = uses.runChain;
    this.cutSessions = uses.cutSessions;
    this.forgetsStart = uses.forgetsStart;
    this.chainBase = uses.chainBase;
    // The leave at the daemon's start (`request-hold.ts#leavesAtStart`), for a chain stored `stopped` in a request that no write of
    // `chainSet` left: such a work item takes a request of its own here, before `daemon.ts#Daemon.listen`, so no client and no chain
    // reads it in the request it left. A work item whose chain the load read `running`, which the load reads as `stopped`
    // (`chain/store.ts#chainRead`), keeps its request: the daemon's end cut it, and `resumeCut` starts it again, and where
    // that start is refused leaves the request through `storeRefusal` where the chain is stored `stopped`, and keeps it where a wait
    // refused the start or another start runs the chain (`chain-restart.ts#refusalStored`). One whose folder does not stand is judged after the start's reads
    // (`branchesReadAtStart`), since nothing says yet whether it holds its batch.
    this.cut = new Set(this.store.cutAtLoad());
    const withoutFolder: number[] = [];
    for (const held of this.store.workItems()) {
      if (existsSync(held.item.worktree)) this.leaveAtStart(held);
      else if (held.item.archivedAt === null && held.item.request !== null) withoutFolder.push(held.item.id);
    }
    this.withoutFolder = withoutFolder;
  }

  /** Gives a work item a request of its own at the daemon's start where `request-hold.ts#leavesAtStart` says it leaves the one it names. */
  private leaveAtStart(held: Held): void {
    const leaves = leavesAtStart(held, {
      cut: (id) => this.cut.has(id),
      shared: ({ item }) => this.store.workItems().some((other) => other.item.id !== item.id && other.item.request === item.request),
      holds: (each) => holdsBatch(this.batchItemOf(each)),
    });
    if (leaves) this.store.setWorkItem(held.item.id, { request: this.store.newRequest() });
  }

  /**
   * Judges the work items that had no folder at the daemon's start, once the
   * start read the archives' stores and asked the branches
   * (`daemon-archive.ts#ArchiveSubject.recover`), before
   * `daemon.ts#Daemon.listen` takes a client: each leaves its request as
   * `leaveAtStart` says, one whose branch did not answer in time as one that
   * holds no batch. Then the turn of each request they were in is taken
   * (`startRequest`), and that of each request with a chain that rests on the
   * hold or is parked, since a batch that a branch has now given, or an act
   * whose turn the end of the daemon before this one cut off, may have ended
   * the wait.
   */
  branchesReadAtStart(): void {
    const items = this.withoutFolder.flatMap((id) => this.store.workItem(id) ?? []);
    const requests = new Set(items.flatMap(({ item }) => item.request ?? []));
    for (const held of items) this.leaveAtStart(held);
    for (const { item } of this.store.workItems()) if (item.archivedAt === null && item.request !== null && (item.chain?.state === "parked" || restingOnHold(item.chain) !== undefined)) requests.add(item.request);
    for (const request of requests) this.startRequest(request);
  }

  /** Whether the daemon closed (`ChainStartUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Holds what the daemon before this one held of each cut stage's records, and starts again, through the queue of changes, each chain the daemon's end cut (`resumeCut`). The root calls it once it has built every subject. */
  resumeCuts(): void {
    this.cutSessions.resume();
    // Each chain the daemon's end cut goes on from its records, after it finished the commit of a stage's record that the end cut, through the queue of changes, so nothing starts after a close.
    for (const id of this.cut) void this.queueChange({ workItem: id }, () => this.resumeCut(id));
  }

  /** Starts a work item's chain (`daemon.ts#Daemon.startChain`). */
  startChain(workItemId: number, byPerson: boolean): Promise<void> {
    return this.queueChange({ workItem: workItemId }, async () => {
      // Nothing runs in a work item the daemon does not list, nor in an archived one, nor in one being deleted, nor in one whose repository is being removed.
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      await this.beginChain(workItemId, held.item.worktree, byPerson);
      this.broadcastInbox();
    });
  }

  /**
   * Answers a client's `startInspection`, the press of "New inspection",
   * "First inspection" or "Continue chain", through the queue of changes, so two presses of one
   * work item are taken one after the other. The work item is judged as the
   * lists carry it at the press's turn (`new-inspection.ts#inspectionOffer`),
   * and the press is refused where `chain-start-refusal.ts#pressOffered`
   * gives a sentence: where it offers nothing, so a second press after a
   * first that started the chain is refused because the chain runs; for a
   * work item on the direct route whose branch no directory of its records
   * names; and while a pane's session runs a stage of its chain there. Otherwise the chain starts on the person's word (`beginChain`), and a
   * start it refuses is answered with the start's own sentence, but for a chain
   * that stopped and that its request alone holds: it rests on that hold
   * (`storeRefusal`), whose end starts it, as a chain the
   * person stopped while it rested there goes back to its rest. Whichever of
   * the three was offered, the chain runs the step the records owe, with no
   * state of its own. The client is
   * answered with `inspectionStarted` once the chain is stored `running` or at
   * that rest, before every client is sent the lists that carry it, and with an `error`
   * at every refusal, with nothing started and nothing written. A press
   * whose turn comes after the daemon's close is answered with nothing.
   */
  startInspection(socket: WebSocket, message: Extract<ClientMessage, { type: "startInspection" }>): void {
    const { requestId, workItemId } = message as { requestId: number; workItemId: unknown };
    this.queueChange({ workItem: workItemId }, async () => {
      if (typeof workItemId !== "number") throw new Error("The press names no work item.");
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      const offer = pressOffered(held, { offer: (pressed) => inspectionOffer(this.workItems.workItemOf(pressed)), directories: workItemDirectories, paneStage: ({ item }) => this.workItems.paneStageOf(item) });
      if ("refused" in offer) throw new Error(offer.refused);
      try {
        await this.beginChain(workItemId, held.item.worktree, true);
      } catch (error) {
        const stopped = this.store.workItem(workItemId)?.item.chain;
        const waits = error instanceof StartWaits && error.wait.waits === "request" && stopped?.state === "stopped";
        if (!waits || !this.storeRefusal(workItemId, "request", error)) throw error;
        // The press is taken here, and the start at the hold's end is Owlery's own, which passes no stop on a repository a stage planted or on a commit of its session.
        dropsStood(this.options.runDir, workItemId);
        dropsHead(this.options.runDir, workItemId);
      }
      this.send(socket, { type: "inspectionStarted", requestId, workItemId, offered: offer.offers });
      this.broadcastInbox();
    }).catch((error: unknown) => this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  /**
   * Answers a client's `startPullRequestStage`, a person's press of "Retry
   * pull request" in the work item's view, through the queue of changes, so
   * two presses of one work item are taken one after the other. The work
   * item is judged as the lists carry it at the press's turn
   * (`pull-request-retry.ts#pullRequestRetry`), and the press is refused
   * with the offer's sentence where it offers nothing, so a second press
   * after a first that started the chain is refused because the chain runs.
   * Otherwise the chain starts on the person's word for the pull request
   * stage alone (`beginChain`, `daemon-chain-run.ts#ChainRunSubject.runChain`),
   * and a start it refuses is answered with the start's own sentence. The
   * client is answered with `done` once the chain is stored `running`, before
   * every client is sent the lists that carry it, and with an `error` at
   * every refusal, with nothing started and nothing written. A press whose
   * turn comes after the daemon's close is answered with nothing.
   */
  startPullRequestStage(socket: WebSocket, message: Extract<ClientMessage, { type: "startPullRequestStage" }>): void {
    const { requestId, workItemId } = message as { requestId: number; workItemId: unknown };
    this.queueChange({ workItem: workItemId }, async () => {
      if (typeof workItemId !== "number") throw new Error("The press names no work item.");
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      const offer = pullRequestRetry(this.workItems.workItemOf(held));
      if ("refused" in offer) throw new Error(offer.refused);
      await this.beginChain(workItemId, held.item.worktree, true, "pull request");
      this.send(socket, { type: "done", requestId });
      this.broadcastInbox();
    }).catch((error: unknown) => this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  /**
   * Starts a work item's chain in its worktree, where `whyNoChain` gives no
   * reason against it, and throws that reason, with nothing started, where
   * it gives one, as a `chain-start-refusal.ts#StartWaits` where it is a wait. A person's word that is being written or committed in the
   * worktree lands first, so the first round's target holds it. The checks
   * and the chain's entry into `chains` run in the worktree's turn, which the
   * person's acts of the Changes tab, a save
   * (`daemon-hand-git.ts#HandGitSubject`) and a press that opens the pull
   * request (`daemon-open-pull-request.ts#OpenPullRequestSubject`) take too,
   * so an act whose turn comes after the start's reads the chain as running,
   * and a start asked for during a press makes its checks once the press has
   * ended. The chain is
   * stored `running` with the stages of the starts before this one, which
   * say what ran, and its run begins in a later turn of the daemon's thread,
   * after the caller has answered. `byPerson` says that a person's word
   * made the start. No stop of the daemon's chain waits for it: a `no` on
   * convergence and the ceiling of rounds are followed by the orchestrator's
   * settlement (`chain/step.ts#gateBefore`), and a chain a failure stopped
   * runs again from its records at any start: a start for one stage alone,
   * which `alone` names (`chain-turn.ts#Alone`), runs that stage where the
   * records owe it and rests with a sentence where they owe another step,
   * as a stopped pull request stage's press of "Retry pull request" does.
   * `takes` is the base the run merges into the branch at its first step
   * `cleared` (`startBringUp`). A start on a person's word has the bring-up
   * of the branch to its base forget its own (`ChainStartUses.forgetsStart`) once
   * the chain is stored `running`. Whoever made it, a start that goes through
   * ends the hold of a merge whose start only the person could let go
   * (`protocol-github.ts#PersonHold`'s `start`), so the write that stores the
   * chain drops that hold. Where no chain of the work item runs, a
   * merge the run left under way in the worktree for the crafter's pass on it
   * is read before `whyNoChain` reads the worktree (`takeBackHanded`): with
   * `takesBack`, which a start after a rest (`startResting`) and
   * the start of a chain the daemon's end cut (`resumeCut`) give, it is taken
   * back, a take-back that fails refuses the start with why, and so does one
   * whose copy the chain's newest stage cannot name (`nameCopy`); at
   * every other start, a person's press and a read of the watch among them,
   * it is left and refuses the start, since the person may have resolved it
   * (#1738). A merge a person started under way is left at each, which
   * `whyNoChain` refuses the start on. Before anything else, what a stage the
   * daemon's end cut left is ended (`endsCutStage`), and the start is refused
   * while something of it still stands, which the chain's newest stage says by
   * the process id it keeps. Before the merge is read too, a chain that
   * stopped on a repository a stage planted in the worktree starts by a
   * person's word alone, and a worktree a stage that the daemon's end cut
   * left is read for one (`planted-gitlinks-kept.ts#whyStartStops`): the
   * start is refused with the sentence that names it. So it is on a commit of
   * a stage's session that put a folder of the person's machine into a record
   * (`session-commits-kept.ts#whyCommitsHold`). What that stage's session
   * did to the records no role writes is put back next
   * (`cut-session-records.ts#CutSessionRecords.putsBack`), and where it cannot
   * be, the start is refused with why. The person's word lets go of the record
   * of a repository a stage planted once the chain is stored `running`: what
   * still stands is theirs, and the read after each stage that writes holds the
   * worktree from there. A start refused at any check leaves the record, and
   * every git it holds.
   */
  private async beginChain(workItemId: number, worktree: string, byPerson: boolean, alone: Alone = null, takes: TakenBase | null = null, takesBack = false): Promise<void> {
    await this.words.get(worktree);
    // The start reads whether the chain can start and stores it running inside the worktree's turn, so no act of the person's, such as a save, a send of line comments or a press that opens the pull request, takes the turn between the read that finds nothing running and the chain's entry into `chains`. None of `whyNoChain`'s reads waits for that turn.
    const started = (this.wordCommits.get(worktree) ?? Promise.resolve()).then(async () => {
      // One worktree does not hold two agents, and nothing is written in it beside what a cut stage left at work.
      const cut = this.chains.has(workItemId) ? undefined : this.store.workItem(workItemId);
      const stands = cut === undefined || cutStage(cut.item.chain)?.pid === undefined ? null : await this.endsCutStage(cut);
      if (stands !== null) throw new StartRefused({ says: stands, ends: "person" });
      // The take-back of a merge stages what stands, so what a cut stage planted is read before it.
      const item = this.store.workItem(workItemId)?.item;
      const planted = item === undefined || this.chains.has(workItemId) ? null : await whyStartStops(this.options.runDir, item, byPerson);
      if (planted !== null) throw new StartRefused({ says: planted, ends: "person" });
      // And so is a stop on a commit that put a folder of the person's machine into a record, before anything of the branch is pushed.
      const folders = item === undefined || this.chains.has(workItemId) ? null : await whyCommitsHold(this.options.runDir, { ...item, branch: chainBranch(item) }, byPerson);
      if (folders !== null) throw new StartRefused({ says: folders, ends: "person" });
      // What a cut stage's session left in the records is put back before anything here reads them, as one it wrote for a later stage would refuse the start.
      const unput = item === undefined || this.chains.has(workItemId) ? null : await this.cutSessions.putsBack(item);
      if (unput !== null) throw new StartRefused({ says: unput, ends: "person" });
      // A merge the hand-over of a conflict left under way for the crafter's pass, which a daemon's end during the pass leaves, and a take-back that failed, is read before the start reads the worktree, while no chain of the work item runs (#920).
      if (!this.chains.has(workItemId)) await this.takeBackHanded(workItemId, takesBack);
      // Whether a chain runs is the first thing `whyNoChain` asks, before it waits for anything, so this is what it refuses by.
      const runs = this.chains.has(workItemId);
      const why = await this.whyNoChain(workItemId);
      if (why !== null) throw "waits" in why ? new StartWaits(why) : runs ? new ChainRuns(why.says) : new StartRefused(why);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      // The person can take the merge back while the bring-up reads the base and while this start waits for the turn.
      if (takes !== null && !mergeChosen(held.item)) throw new StartRefused({ says: MERGE_TAKEN_BACK, ends: "itself" });
      // The chain would stop over a change of the route no commit holds, and the merge waits for that commit anyway. The pull request stores the sentence, which stands past that commit until the watch's next read.
      if (takes !== null && held.item.routeChange !== null) throw new StartRefused({ says: askedNoneSays("route"), ends: "itself" });
      const { chain, pullRequest } = held.item;
      this.store.setWorkItem(workItemId, { chain: { state: "running", says: READING_SAYS, stages: chain?.stages ?? [], since: (this.options.now ?? Date.now)() }, ...(pullRequest?.personHold === "start" ? { pullRequest: withoutHold(pullRequest) } : {}) });
      dropsStood(this.options.runDir, workItemId);
      dropsHead(this.options.runDir, workItemId);
      this.chains.set(workItemId, Promise.resolve().then(() => this.runChain(workItemId, byPerson, alone, takes)));
      if (byPerson) this.forgetsStart(workItemId);
    });
    // A start refused holds back nothing queued after it in the worktree.
    this.wordCommits.set(
      worktree,
      started.then(
        () => undefined,
        () => undefined,
      ),
    );
    await started;
  }

  /** Takes back the merge the chain's run left under way in the work item's worktree for the crafter's pass on it, as `take-base.ts#takeBackHanded` reads one, by the work item's branch, its stored base and its directory's routing trailer, where `takesBack` says so, and otherwise leaves it and throws why nothing starts. A copy of what was written in the merge is named on the chain's newest stage where that is a failed fix pass (`nameCopy`); where it is not, it throws the sentence that names the copy, so the start is refused, and a merge that was taken back does not hold back the next one. It throws why where the merge could not be taken back. A work item with no branch, no stored base or no directory has none. */
  private async takeBackHanded(workItemId: number, takesBack: boolean): Promise<void> {
    const item = this.store.workItem(workItemId)?.item;
    if (item === undefined || item.branch === null || item.baseBranch === null) return;
    const directory = workItemDirectory(item.worktree, item.branch);
    if (directory === null) return;
    const trailers = [`${ROUTING_TRAILER}: ${basename(directory)}`];
    if (takesBack) {
      const back = await takeBackHanded(item.worktree, item.branch, item.baseBranch, trailers, takenBackFolder(this.options.runDir, workItemId));
      if (back === null) return;
      const named = this.nameCopy(workItemId, item.baseBranch, back);
      if (back.failed !== null || (back.copies.length > 0 && !named)) throw new StartRefused({ says: handedBackSays(item.baseBranch, back), ends: "person" });
    }
    else if (await handedUnderWay(item.worktree, item.branch, item.baseBranch, trailers)) {
      // While the chain rests on the usage limit the merge is no one's to finish: its start after the rest takes it back.
      const rests = restsOnLimit(item.chain);
      throw new StartRefused({ ends: rests ? "itself" : "person", says: `A merge of ${item.baseBranch} that Owlery began stands under way in the worktree, so nothing starts. ${rests ? "Owlery takes it back once the usage limit the chain waits for lets the chain go on." : "Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again. The abort drops what the merge's files hold now, so first copy what you want to keep. Where git refuses to take it back over a file, run `git add` on each file it names first."}` });
    }
  }

  /**
   * Writes the clause that names the copy a take-back left after the failure
   * of the chain's newest stage, as `chain/taken-back.ts#withCopyNamed` decides
   * it, with `before` the newest stage before the pass that left the merge, and
   * sends every client the lists that carry it. It gives whether it wrote one.
   * The write is no stop of the chain, which keeps its state, its sentence and
   * its request.
   */
  nameCopy(workItemId: number, base: string, back: TakenBack, before?: ChainStage): boolean {
    const chain = withCopyNamed(this.store.workItem(workItemId)?.item.chain, base, back, before);
    if (chain === null) return false;
    try {
      this.store.setWorkItem(workItemId, { chain });
    } catch (error) {
      console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.broadcastInbox();
    return true;
  }

  /**
   * Runs the orchestrator's judgment of the route alone, right after a
   * creation from an issue whose route the person left to the orchestrator
   * committed its records: the chain's one stage of the kind `route`
   * (`daemon-chain-run.ts#ChainRunSubject.runChain` with `alone` `route`), which rests with
   * `chain/judgments.ts#routeJudgedSays`, `parked` where its commit wrote the
   * route question of the batch, and runs no other stage, whether or not the
   * branch holds a build: a branch the person picked can hold one. Where the
   * records owe another step, as a picked branch's own routing can, it rests
   * with `chain/says.ts#ROUTE_NOT_OWED_SAYS`. It waits behind the creations, as
   * a start does. Where the start
   * is refused (`whyNoChain`) while no chain of the work item runs, or the stage fails, the branch's routing keeps
   * the whole Owl Chain's rows and the block with no judgment, the step stays
   * owed at the chain's next start, which commits a judgment whose commit
   * failed in place of asking again, and the chain is `stopped` with a
   * sentence that says why. Nothing else of the work item is stopped.
   */
  judgeRoute(workItemId: number): void {
    this.startAfterCreation(workItemId, true);
  }

  /**
   * Starts the chain of a work item a hand-over made (`daemon-creation.ts#CreationSubject.handOver`), once the
   * creation's records are committed, with no person's word: its whole run,
   * from the step its records owe, the judgment of a route left to the
   * orchestrator and then the frame among them. It waits behind the
   * creations and for the machine's turn as any start does, and where the
   * start is refused (`whyNoChain`) while no chain of the work item runs, the chain is `stopped` with a sentence
   * that says why, as `judgeRoute` stops it.
   */
  startHandedOver(workItemId: number): void {
    this.startAfterCreation(workItemId, false);
  }

  /** The start `judgeRoute` and `startHandedOver` make, through the queue of changes: `routeOnly` runs the judgment of the route alone (`daemon-chain-run.ts#ChainRunSubject.runChain` with `alone` `route`). */
  private startAfterCreation(workItemId: number, routeOnly: boolean): void {
    void this.queueChange({ workItem: workItemId }, async () => {
      try {
        const gone = this.workItems.whyNoRun(workItemId);
        if (gone !== null) throw new Error(gone);
        const held = this.store.workItem(workItemId);
        if (!held) return;
        await this.beginChain(workItemId, held.item.worktree, false, routeOnly ? "route" : null);
      } catch (error) {
        this.storeRefusal(workItemId, "creation", error);
      }
      this.broadcastInbox();
    });
  }

  /**
   * Starts a chain that rests in the state `from` again: a parked one once
   * the person answered the questions of its record that park it outside its batch,
   * and a `rested` one at the end of its route (`Chain.atEnd`) once a commit
   * of the person's change of its route in its view was made outside the
   * chain's run (`daemon-route.ts#RouteSubject.commitRouteChange`), or once the commit of a step the
   * person took was made for a work item whose merge the person chose
   * (`daemon-word.ts#WordSubject.commitOwed`). The
   * chain runs the step its records owe. Where nothing can start in the work
   * item, or the start is refused as any start is (`whyNoChain`), the refusal
   * is stored as `storeRefusal` does: not at all where the chain runs, as where the bring-up of
   * the branch started it meanwhile (`startBringUp`), `parked` where
   * the work item's own open questions refuse the start, as where the person
   * answered one kind of them and the other stands open, at rest on the
   * request where that holds it, and otherwise `stopped`, and a later start runs it. Which chains start again is
   * `chain-restart.ts#restartsFrom`'s, and every other is left as it is.
   */
  async resumeChain(workItemId: number, from: "parked" | "rested" = "parked"): Promise<void> {
    const resting = this.store.workItem(workItemId)?.item;
    // A pull request that merged leaves no step of the route to run, which a merge the watch stored while the change's commit ran meets (`daemon-route.ts#RouteSubject.routeCommitted`).
    if (resting === undefined || !restartsFrom(resting, from)) return;
    try {
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      await this.beginChain(workItemId, resting.worktree, false);
      this.broadcastInbox();
    } catch (error) {
      this.storeRefusal(workItemId, from, error);
    }
  }

  /**
   * Starts a chain that rests on a hold the daemon reads again by a turn of
   * its own (`Chain.waits`): the hold of the work it is built after
   * (`prerequisites`), once that hold's turn read that it passes
   * (`daemon-prerequisites.ts#PrerequisitesSubject`), and the hold on its
   * account's usage limit (`usage`), once that hold's turn read that nothing
   * holds it or a person pressed "Start now"
   * (`daemon-usage-hold.ts#UsageHoldSubject`), in the step of the queue of
   * changes that asks, so it takes no step of its own. It throws,
   * with nothing started, where nothing runs in the work item
   * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), where the work
   * item's pull request merged while the chain rested, since a merged pull
   * request leaves no step of the route to run (`chain-restart.ts#restartsFrom`,
   * `route-change.ts#changeTaken`), and where the start is refused as any
   * start is (`whyNoChain`), and the asker stores or answers the refusal.
   * Before any of these, the bring-up of the branch to its base forgets the
   * start it made for a merge of the base (`ChainStartUses.forgetsStart`), so
   * a merge the usage limit held goes back to the crafter at a later read of
   * the watch, after a start that was refused too, once why it was refused is
   * gone (#1738).
   */
  async startResting(workItemId: number): Promise<void> {
    this.forgetsStart(workItemId);
    const gone = this.workItems.whyNoRun(workItemId);
    if (gone !== null) throw new Error(gone);
    const held = this.store.workItem(workItemId);
    if (!held) return;
    const merged = held.item.pullRequest;
    if (merged?.state === "merged") throw new Error(`The work item's pull request #${String(merged.number)} merged, so no step of its route is left to run.`);
    await this.beginChain(workItemId, held.item.worktree, false, null, null, true);
    this.broadcastInbox();
  }

  /**
   * Starts a work item's chain for the merge of its base into its branch, at
   * the commit `base` names, as its first act (`daemon-chain-run.ts#ChainRunSubject.runChain`
   * with `takes`), at the read of the watch whose bring-up of the branch to
   * its base owes that merge (`daemon-bring-up.ts#BringUpSubject.onTip`),
   * with no person's word. It throws, with nothing started, the sentence of
   * the first that holds: a pane of the work item runs a stage
   * (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`), whose tree a
   * merge would change under it and which the start's own reads do not see;
   * the start is refused as any start is (`whyNoChain`); and the person no
   * longer chose the merge the base is taken for, or a change of the route waits for its commit, both read last in the start's turn (`beginChain`). The watch
   * begins no read that merges for a work item already archived, though one
   * under way at the archive can still merge, and the run's first turn stops,
   * before the merge, the chain of one that was archived meanwhile, is being
   * deleted, lost its folder or is in a repository being removed
   * (`chain-turn.ts#turnOpens`). It runs in the read's turn of the base and
   * takes no step of the queue of changes, which a step that clones or sets up
   * a repository holds for minutes. It returns once the chain is stored
   * `running`, and the bring-up reads how the run ended from the stored chain (`base-bring-up.ts#turnFreed`).
   */
  async startBringUp(workItemId: number, base: TakenBase): Promise<void> {
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    if (this.workItems.paneStageOf(held.item) !== null) throw new StartRefused({ says: `A pane of work item ${String(workItemId)} runs a stage, so Owlery merges nothing into its branch until the stage ends.`, ends: "itself" });
    await this.beginChain(workItemId, held.item.worktree, false, null, base);
    this.broadcastInbox();
  }

  /**
   * What ends the refusal that `startBringUp` would meet now, or null where
   * nothing would refuse it, for a read of GitHub that failed while the hold
   * of such a refusal stands (`merge-holds.ts#endedHere`). It starts nothing
   * and takes back no merge, and asks nothing of a repository that a stage
   * planted, over which the chain stands stopped and no such hold is set. It
   * throws where git or a file gives no answer.
   */
  async bringUpRefused(workItemId: number): Promise<RefusalEnds | null> {
    const item = this.store.workItem(workItemId)?.item;
    if (item !== undefined && this.workItems.paneStageOf(item) !== null) return "itself";
    const cut = cutStage(item?.chain);
    if (cut?.pid !== undefined && stageGroupStands(cut.pid, cut.boot)) return "person";
    try {
      if (!this.chains.has(workItemId)) await this.takeBackHanded(workItemId, false);
      const why = await this.whyNoChain(workItemId);
      return why === null ? null : "waits" in why ? "itself" : why.ends;
    } catch (error) {
      if (refusalEnds(error) === "read") throw error;
      return refusalEnds(error);
    }
  }

  /**
   * Starts the chains a request's batch held, through the queue of changes,
   * once the batch no longer holds them: where the request's batch, read
   * from the records of its work items as `batchItemOf` reads them
   * (`batch.ts#requestBatch`), holds no work item framing and no open
   * question (`request-hold.ts#turnHolds`), it starts each work item of the
   * request that `request-hold.ts#startsAtTurn` gives, in the order of the
   * request's work items, one start after another. Where nothing runs in a
   * work item for now (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), as
   * while its folder is away or an archive of it is under way, or where the
   * start is refused while no worktree stands at its path
   * (`record-source.ts#worktreePlace`), as while the folder is copied back,
   * its chain rests on the hold with a sentence that says why, and a later
   * turn starts it. A start refused otherwise (`whyNoChain`) stores its
   * refusal as `storeRefusal` does. The others
   * start in each case. Where the batch still holds them, it starts nothing
   * and writes again each chain `request-hold.ts#heldAgain` gives, with the
   * hold's sentence as the batch this turn read gives it (`request-hold.ts#holdSays`). A chain in any other state is left as it is,
   * so a second call starts nothing a first one started. It runs after the
   * answers of `daemon-word.ts#WordSubject.answerBatch` are written, the first time a run of a chain of
   * a work item of the request passes the request's hold (`daemon-chain-run.ts#ChainRunSubject.runChain`),
   * at the end of each such run, once a work item of the request is archived
   * (`daemon-archive.ts#ArchiveSubject.archiveWorkItem`) or deleted (`daemon-work-items.ts#WorkItemsSubject.deleteOne`),
   * at the daemon's start (`branchesReadAtStart`), and at each pass while a chain of the request rests on the
   * hold (`daemon-reads.ts#ReadsSubject.readCommits`), which meets a folder that came back and a batch a branch gives.
   * A call while a turn of the request waits in the queue queues no other,
   * since that turn reads everything after the call.
   * Nothing starts after the daemon's close (`change-queue.ts#ChangeQueue.queue`).
   */
  startRequest(request: number): void {
    if (this.turnsQueued.has(request)) return;
    // The work items of a request are of one repository, since one hand-over makes them from one folder and a request given later is one work item's own, so its turn waits for that one's changes. A request no work item bears has nothing to start.
    const one = this.store.workItems().find(({ item }) => item.request === request);
    if (one === undefined) return;
    this.turnsQueued.add(request);
    void this.queueChange({ repository: one.repository.id }, async () => {
      // Before the first read, so a call made from here on queues a turn of its own.
      this.turnsQueued.delete(request);
      const batch = requestBatch(
        this.store
          .workItems()
          .filter(({ item }) => item.request === request)
          .map((held) => this.batchItemOf(held)),
        request,
      );
      const resting = (id: number) => restingOnHold(this.store.workItem(id)?.item.chain);
      if (turnHolds(batch)) {
        for (const { id } of batch.workItems) {
          // Each pass takes this turn while the request waits for the person, so the others are those of the batch the turn read, and it reads each record once however many chains rest.
          const again = heldAgain(resting(id), () => holdSays(requestBatch(batch.workItems.filter((other) => other.id !== id), request), (other) => this.store.workItem(other)?.item.title ?? String(other)));
          if (again !== null) this.chainSet(id, again);
        }
        return;
      }
      let started = false;
      for (const { id, record } of batch.workItems) {
        const held = this.store.workItem(id);
        if (!held || !startsAtTurn(held.item.chain, record, () => resting(id))) continue;
        const gone = this.workItems.whyNoRun(id);
        if (gone !== null) {
          this.storeRefusal(id, "request-away", gone);
          continue;
        }
        try {
          await this.beginChain(id, held.item.worktree, false);
          started = true;
        } catch (error) {
          this.storeRefusal(id, worktreePlace(held.item) === null ? "request-away" : "request", error);
        }
      }
      if (started) this.broadcastInbox();
    });
  }

  /**
   * Starts again a chain the daemon's end cut, one the store's load read
   * `running` (`RepositoryStore#cutAtLoad`), whoever started it. Its run
   * takes the queue of changes at the daemon's start, so nothing starts after
   * the close. Where the chain's newest stage is the one the load read as
   * cut (`chain-restart.ts#cutStage`), what it left is ended and entered in
   * the ledger first (`endsCutStage`), and where something of it still stands
   * the chain is stored `stopped` with the sentence that says so. Otherwise
   * the chain starts, and
   * its run finishes the commit of that stage's record where the end cut it
   * there (`cut-commit.ts#finishCut`), and reads the step owed from the records. A chain that no longer
   * reads `stopped`, and a work item nothing runs in
   * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), such as an archived
   * one, are left as they are. Where the start is refused as any start is
   * (`whyNoChain`), the refusal is stored as
   * `storeRefusal` does: not at all where the chain runs, `parked` where the work
   * item's open questions refuse the start, and at rest on the request where
   * that holds it, so the answers start it, and otherwise `stopped`, which a
   * later start runs.
   */
  private async resumeCut(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    const chain = held?.item.chain;
    if (!held || chain?.state !== "stopped") return;
    const stands = await this.endsCutStage(held);
    if (this.closed || this.workItems.whyNoRun(workItemId) !== null) return;
    try {
      if (stands !== null) throw new Error(stands);
      await this.beginChain(workItemId, held.item.worktree, false, null, null, true);
    } catch (error) {
      this.storeRefusal(workItemId, "cut", error);
    }
    this.broadcastInbox();
  }

  /**
   * Ends what the chain's newest stage left where the daemon's end cut it and
   * it still stores its process's id (`cut-stage-end.ts#endCut`), and gives
   * null once nothing of it stands, or else the sentence that says why
   * nothing starts beside it, which the log names too. The ledger entry
   * `chain-restart.ts#cutEntry` gives is written in both, with what the log of the
   * stage's session then says it used (`daemon-accounts.ts#AccountsSubject.loggedUsage`),
   * unless the daemon before this one, which may still be closing, wrote the
   * stage's entry meanwhile (`ledger.ts#Ledger.addLater`). The stage keeps its
   * process's id and its session while something of it stands, so each later
   * start asks again, and neither once nothing does
   * (`chain-restart.ts#withoutCutLive`).
   */
  private async endsCutStage(held: Held): Promise<string | null> {
    const { id: workItemId, chain, branch, createdAt } = held.item;
    const cut = cutStage(chain);
    if (cut === undefined) return null;
    const { signalled, stands } = await cutEnded(cut, (pid, startedAt) => endCut(pid, startedAt, { boot: cut.boot, waitMs: this.options.cutWaitMs ?? CUT_WAIT_MS, closed: () => this.closed }));
    const entry = await cutEntry(cut, { workItemId, repo: held.repository.folder, branch }, { entries: () => this.ledger.read(workItemId, createdAt).entries, ended: signalled, now: () => (this.options.now ?? Date.now)(), logged: ({ id, account }) => this.accountsSubject.loggedUsage(account?.id ?? null, id) });
    if (entry !== null) await this.ledger.addLater(workItemId, Promise.resolve(entry));
    if (stands !== null) {
      // A close cuts the wait for the group's end short, and the next daemon asks again.
      if (!this.closed) console.error(`the process group ${String(cut.pid)} of a stage of work item ${String(workItemId)} that the daemon's end cut still stands, so nothing starts beside it: ${stands}`);
      return cutStandsSays(stageName(cut.kind, cut.round), cut.pid ?? 0);
    }
    // The write is no stop of the chain, which keeps its request.
    const bare = withoutCutLive(this.store.workItem(workItemId)?.item.chain, cut, withoutProcess);
    if (bare !== null) this.store.setWorkItem(workItemId, { chain: bare });
    return null;
  }

  /**
   * Why a chain cannot start for a work item something can run in
   * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), as a sentence a
   * window shows as it is with what ends the refusal, or as a wait with that sentence, or null where it can, as
   * `chain-start-refusal.ts#whyNoStart` decides it from the reads this
   * subject hands it: the store, the running chains, an agent a pane's
   * session started, a working session, the
   * worktree's records, git, the adapter's features, the record, the plan, the
   * request's hold (`batchHeld`) and the kept commit (`session-left.ts#overCommitted`), each taken only where every check before
   * it passed. It throws where the record stands and cannot be read
   * (`repository-file.ts#repositoryFileText`). It writes nothing and starts
   * nothing.
   */
  private async whyNoChain(workItemId: number): Promise<StartRefusal | StartWait | null> {
    return whyNoStart(workItemId, {
      workItem: (id) => this.store.workItem(id),
      running: (id) => this.chains.has(id),
      paneAgentWorks: (id) => this.workItems.paneAgentWorks(id),
      works: (id) => this.workItems.works(id),
      directories: workItemDirectories,
      stands: standsAt,
      whyNoCommit: noCommitFrom,
      earlierRecords: earlierRecordsSays,
      root: rootOf,
      broadGate: (worktree) => readRecordsPlace(worktree).broadGate,
      uncommitted: uncommittedPaths,
      insideSays,
      head: worktreeHead,
      looseRecord: async ({ item }, directory, head, paths) => {
        const given = await this.cutSessions.standsGiven(item, paths);
        return whyNoStartOver(this.options.runDir, item, item.worktree, relative(item.worktree, directory), head, paths.filter((path) => !given.includes(path)));
      },
      baseReads: (held, stands) => baseReads(held.item, stands),
      recordedBase,
      chainBase: (held, directory, head, reads) => this.chainBase(held.item, directory, head, reads),
      whyNoBase,
      whyTookUnmerged,
      newCommits,
      adapter: this.options.roleAdapter,
      record: (directory) => {
        const text = repositoryFileText(join(directory, RECORD_FILE));
        return text === null ? null : readDecisionRecord(text);
      },
      phaseOpen: (directory, phase) => {
        try {
          return readPhases(repositoryFileText(join(directory, FRAME_FOLDER, PLAN_FILE)) ?? "").some((each) => each.phase === phase && each.open);
        } catch {
          return false;
        }
      },
      batchHeld: (id) => this.batchHeld(id),
      overCommitted: ({ item }) => overCommitted(this.options.runDir, item),
    });
  }

  /**
   * A work item as `batch.ts#requestBatch` reads one, from the record of its
   * directory as its worktree holds it, committed or not, with that record.
   * The record is null where the work item has no directory of its own, its
   * directory holds no record, or the record cannot be read, and such a work
   * item holds no batch. Where the folder is gone by hand the record is the
   * one the daemon holds, as the lists carry it (`request-hold.ts#heldRecord`),
   * so a work item whose batch is answered holds back no other of its request.
   */
  batchItemOf(held: Held): BatchItem & { record: BatchRecord | null } {
    const { item } = held;
    // The folder is asked for here first, since the constructor reads work items whose folder stands before the record's subject is built.
    const without = existsSync(item.worktree) ? undefined : this.heldWithoutFolder(held);
    let record: (BatchRecord & { noBatch: string | null }) | null = null;
    if (without !== undefined) record = { ...heldRecord(without.questions), noBatch: without.noBatch ?? null };
    else {
      const directory = workItemDirectory(item.worktree, item.branch);
      try {
        const text = directory === null ? null : repositoryFileText(join(directory, RECORD_FILE));
        record = text === null ? null : readDecisionRecord(text);
      } catch {
        record = null;
      }
    }
    return {
      id: item.id,
      archivedAt: item.archivedAt,
      request: item.request,
      noBatch: record?.noBatch ?? null,
      questions: (record?.questions ?? []).map(({ asked, state }) => ({ asked, answer: state.is === "answered" ? state.answer : null })),
      record,
    };
  }

  /**
   * Why a start of a work item that holds its batch waits for its request,
   * or null, as `request-hold.ts#holdSays` words it from the other work items
   * of its request (`othersOfRequest`) and their titles in the store. A work
   * item archived holds no other, and one whose chain stopped before its batch
   * has taken a request of its own (`chainSet`, or `leaveAtStart` at the
   * daemon's start) and holds none of the request it left.
   */
  batchHeld(workItemId: number): string | null {
    return holdSays(this.othersOfRequest(workItemId), (id) => this.store.workItem(id)?.item.title ?? String(id));
  }

  /** The batch of the other work items of the work item's request (`batch.ts#requestBatch`), from their records as `batchItemOf` reads them, or null where it stands in no request. */
  private othersOfRequest(workItemId: number): RequestBatch<BatchItem> | null {
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    if (request === null) return null;
    const members = this.store.workItems().filter(({ item }) => item.request === request && item.id !== workItemId);
    return requestBatch(members.map((held) => this.batchItemOf(held)), request);
  }

  /**
   * Whether the daemon writes a work item's batch before a stage that builds
   * the work or builds on it, a build, a round, a fix pass, the gate, the
   * inspection or the pull request stage (`stages-before-build.ts#recordNoBatch`), as
   * `request-hold.ts#batchOwed` decides it: the work item stands in a
   * request, and its record, as its worktree holds it, holds no batch, so its
   * records owed none of the steps whose commits write one, as after a
   * person's edit took the routing's `route` block out before the judgment.
   * A record whose judgment of the route stands at the head without the batch
   * it owed has it written before this is asked (`stages-before-build.ts#commitRouteOwes`).
   */
  batchOwedBeforeBuild(held: Held): boolean {
    return batchOwed(held.item, () => holdsBatch(this.batchItemOf(held)));
  }

  /**
   * Stores the refusal of a start of a work item's chain as
   * `chain-restart.ts#refusalStored` gives it, from the stored chain and
   * whether that chain runs as both stand now, and gives whether it stored
   * one. Every start whose refusal is stored, those of the holds of
   * `daemon-prerequisites.ts` and `daemon-usage-hold.ts` among them, stores it
   * here, with nothing awaited between the reads and the write, so the
   * refusal of a second start says nothing over the chain a first one runs.
   */
  storeRefusal(workItemId: number, start: RefusedStart, refused: unknown): boolean {
    const stored = refusalStored(this.store.workItem(workItemId)?.item.chain, start, refused, { runs: this.chains.has(workItemId), closed: this.closed }, () => (this.options.now ?? Date.now)());
    if (stored === null) return false;
    this.chainSet(workItemId, stored);
    return true;
  }

  /**
   * Stores a work item's chain and sends every client the lists that carry
   * it. A chain that does not run has the work item's records read once it is
   * stored, so the lists that carry its end carry what its last stage wrote: a decision,
   * a question or a step. The store holds the chain whether or not its file
   * was written, and the log then says so. Where `request-hold.ts#leavesAtStop` says the work
   * item leaves its request, from the chain and the work item as the store
   * held it before this write, with its batch read as `batch.ts#holdsBatch`
   * of `batchItemOf`, the same write gives it a request of its own
   * (`RepositoryStore#newRequest`), so one stopped stage holds no other work
   * item, and its batch, once a later run writes one, is asked on its own.
   */
  chainSet(workItemId: number, chain: Chain): void {
    try {
      const leaves = leavesAtStop(chain, { held: () => this.store.workItem(workItemId), holds: (held) => holdsBatch(this.batchItemOf(held)) });
      if (this.store.setWorkItem(workItemId, { chain, ...(leaves ? { request: this.store.newRequest() } : {}) }) === undefined) return;
    } catch (error) {
      console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    // After the write, since the step a merged work item owes the person over a question shows only where the store holds no running chain (`unruled-questions.ts`).
    const ended = chain.state === "running" ? undefined : this.store.workItem(workItemId);
    if (ended !== undefined) this.readsRecord(ended);
    this.broadcastInbox();
  }
}
