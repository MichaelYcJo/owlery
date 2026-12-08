// The chain's start, one subject of the daemon: the start of a work item's
// chain, by the daemon's own code, after a creation and by a hand-over, and
// by a person's press of the way back to a cleared inspection, the resume of
// a chain that rests, the start again of a chain the daemon's end cut, the
// hold of a request's batch on the chains of its work items, why a chain
// cannot start, and the write of a chain's state. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`ChainStartUses`). What it alone reads and writes stands here.
import { execFile } from "node:child_process";
import { basename, join, relative } from "node:path";
import type { WebSocket } from "ws";
import { inspectionOffer } from "../shared/new-inspection";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Chain, ChainStage, ChainStageKind } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { type BatchItem, type RequestBatch, holdsBatch, openInBatch, requestBatch } from "../shared/batch";
import type { RoleAdapter } from "./adapters/adapter";
import { BASE_NAMED_IN_A_PANE, BASE_RECORDED, type ChainBase, recordedBase, whyNoBase, whyTookUnmerged } from "./chain/standing";
import { DAEMON_ENDED, cutStageRuns } from "./chain/store";
import { READING_SAYS, chainStoppedSays, cutNotResumedSays, notResumedSays, notRestartedSays } from "./chain/says";
import { inFolder } from "./chain/step";
import { NO_BRANCH_FOR_CHAIN } from "./daemon-chain-branch";
import { ROLE_FEATURES } from "./daemon-role-sessions";
import { joinedWithAnd } from "./daemon-text";
import type { WorkItemsSubject } from "./daemon-work-items";
import { RECORD_FILE, workItemDirectories, workItemDirectory } from "./decision-record";
import { type DecisionRecord, readDecisionRecord } from "./decision-record-text";
import type { Ledger } from "./ledger";
import { readRecordsPlace, rootOf } from "./records-place";
import { earlierRecordsSays } from "./records-migration";
import type { Held, RepositoryStore, StoredWorkItem } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type BaseReads, readsAt, uncommittedPaths, worktreeHead } from "./commit-reads";
import { newCommits } from "./branch-since-base";
import { type Stands, standsAt, whyNoCommitFrom } from "./worktree-stands";

/** Why no chain runs for a work item whose person chose the direct route, in the "New work item" form, in a Claude Code pane or in the work item's view, where no directory of the records names its branch. */
export const DIRECT_NO_CHAIN = "The work item's route makes no IADD records, so no chain runs for it.";

/** Why a press of the way back to a cleared inspection is refused for a work item whose person chose the direct route and whose branch no directory of the records names: the route keeps no records an inspection could stand in, and "Route…" in the view declares them. */
export const DIRECT_NO_INSPECTION = "The work item's route makes no IADD records, so it takes no inspection. Choose a route that makes them in \"Route…\" first, which declares the work item's records.";

/** Why no chain starts for a work item whose record holds an open question of its batch. */
export const BATCH_WAITS = "The work item waits for the answers of its batch, on the question screen.";

/** The reads of a work item's chain's base at one head (`commit-reads.ts#readsAt`), which take the commit of the stored base branch from where the worktree stands, where that read gave one. */
export function baseReads(item: Pick<StoredWorkItem, "worktree" | "baseBranch">, stands: Stands | null): BaseReads {
  const { worktree, baseBranch } = item;
  return readsAt(worktree, baseBranch === null || stands === null || stands.base === null ? undefined : { name: baseBranch, commit: stands.base });
}

/** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end, and then again after `SIGKILL`, where the options name no time (`resumeCut`). */
const CUT_WAIT_MS = 10_000;

/** How often the daemon asks whether a cut stage's process group has ended. */
const CUT_POLL_MS = 50;

/** A stage with no process id: one whose process has ended, or is another's. */
export function withoutPid(stage: ChainStage): ChainStage {
  const { pid: _pid, ...rest } = stage;
  return rest;
}

/** The pair of `shared/protocol-roles.ts#ROLE_STAGES` each kind of a chain's stage runs, the broad gate's own, or undefined for the pull request stage, which no ledger entry names: what a cut stage's entry names (`resumeCut`). */
const LEDGER_STAGES: Record<ChainStageKind, LedgerEntry["stage"] | undefined> = {
  route: { role: "orchestrator", stage: "judgment" },
  frame: { role: "framer", stage: "frame" },
  build: { role: "crafter", stage: "build" },
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  judgment: { role: "orchestrator", stage: "judgment" },
  ruling: { role: "orchestrator", stage: "judgment" },
  gate: { role: null, stage: "gate" },
  inspection: { role: "inspector", stage: "inspection" },
  "pull-request": undefined,
};

/** The options of the daemon the chain's start reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ChainStartOptions {
  roleAdapter: RoleAdapter;
  now?: () => number;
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
  /** The last commit of a person's word that was asked for in each worktree, by the worktree. */
  wordCommits: ReadonlyMap<string, Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the chain's start calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "whyNoRun" | "works" | "workItemOf">;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Runs a work item's chain from where its records stand until it rests (`daemon-chain-run.ts#ChainRunSubject.runChain`). */
  runChain: (workItemId: number, byPerson: boolean, routeOnly?: boolean) => Promise<void>;
  /** The base a work item's chain reads its branch against at the head given (`daemon-chain-run.ts#ChainRunSubject.chainBase`). */
  chainBase: (item: Held["item"], directory: string | null, head: string, reads: BaseReads) => Promise<ChainBase>;
}

export class ChainStartSubject {
  // The work items whose chain the store's load read `running`, which the daemon's end cut (`RepositoryStore#cutAtLoad`), by their ids: each goes on from its records once the root has built every subject (`resumeCuts`).
  private readonly cut: ReadonlySet<number>;
  private readonly store: ChainStartUses["store"];
  private readonly ledger: ChainStartUses["ledger"];
  private readonly chains: ChainStartUses["chains"];
  private readonly words: ChainStartUses["words"];
  private readonly wordCommits: ChainStartUses["wordCommits"];
  private readonly isClosed: ChainStartUses["isClosed"];
  private readonly workItems: ChainStartUses["workItems"];
  private readonly broadcastInbox: ChainStartUses["broadcastInbox"];
  private readonly send: ChainStartUses["send"];
  private readonly queueChange: ChainStartUses["queueChange"];
  private readonly runChain: ChainStartUses["runChain"];
  private readonly chainBase: ChainStartUses["chainBase"];

  constructor(private readonly options: ChainStartOptions, uses: ChainStartUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.chains = uses.chains;
    this.words = uses.words;
    this.wordCommits = uses.wordCommits;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.broadcastInbox = uses.broadcastInbox;
    this.send = uses.send;
    this.queueChange = uses.queueChange;
    this.runChain = uses.runChain;
    this.chainBase = uses.chainBase;
    // The leave at the daemon's start, for a chain stored `stopped` in a request that no write of `chainSet` left. A work item that is
    // not archived, whose chain reads `stopped`, whose request another work item of the store, archived or not, names, and that holds
    // no batch, read as `chainSet` reads it, takes a request of its own here, before `daemon.ts#Daemon.listen`, so no client and no chain reads it in
    // the request it left. A work item alone in its request keeps its id at every start. A work item whose chain the load read
    // `running`, which the load reads as `stopped` (`chain/store.ts#chainRead`), keeps its request: the daemon's end cut it, and
    // `resumeCut` starts it again, and leaves the request through `chainSet` where that start is refused.
    const cut = new Set(this.store.cutAtLoad());
    for (const held of this.store.workItems()) {
      const { item } = held;
      if (item.archivedAt !== null || item.chain?.state !== "stopped" || item.request === null || cut.has(item.id)) continue;
      if (!this.store.workItems().some((other) => other.item.id !== item.id && other.item.request === item.request)) continue;
      if (!holdsBatch(this.batchItemOf(held))) this.store.setWorkItem(item.id, { request: this.store.newRequest() });
    }
    this.cut = cut;
  }

  /** Whether the daemon closed (`ChainStartUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Starts again, through the queue of changes, each chain the daemon's end cut (`resumeCut`). The root calls it once it has built every subject. */
  resumeCuts(): void {
    // Each chain the daemon's end cut goes on from its records, through the queue of changes, so nothing starts after a close.
    for (const id of this.cut) void this.queueChange(() => this.resumeCut(id));
  }

  /** Starts a work item's chain (`daemon.ts#Daemon.startChain`). */
  startChain(workItemId: number, byPerson: boolean): Promise<void> {
    return this.queueChange(async () => {
      // Nothing runs in a work item the daemon does not list, nor in an archived one, nor in one being deleted.
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      await this.beginChain(workItemId, held.item.worktree, byPerson);
      this.broadcastInbox();
    });
  }

  /**
   * Answers a client's `startInspection`, the press of the way back to a
   * cleared inspection, through the queue of changes, so two presses of one
   * work item are taken one after the other. The work item is judged as the
   * lists carry it at the press's turn (`new-inspection.ts#inspectionOffer`):
   * where it offers nothing, the press is refused with that sentence, so a
   * second press after a first that started the chain is refused because
   * the chain runs. A work item on the direct route whose branch no
   * directory of its records names is refused with `DIRECT_NO_INSPECTION`.
   * Otherwise the chain starts on the person's word (`beginChain`), and a
   * start it refuses is answered with the start's own sentence; the way back
   * is the step the records owe, with no state of its own. The client is
   * answered with `inspectionStarted` once the chain is stored `running`,
   * before every client is sent the lists that carry it, and with an `error`
   * at every refusal, with nothing started and nothing written. A press
   * whose turn comes after the daemon's close is answered with nothing.
   */
  startInspection(socket: WebSocket, message: Extract<ClientMessage, { type: "startInspection" }>): void {
    const { requestId, workItemId } = message as { requestId: number; workItemId: unknown };
    this.queueChange(async () => {
      if (typeof workItemId !== "number") throw new Error("The press names no work item.");
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      const offer = inspectionOffer(this.workItems.workItemOf(held));
      if ("refused" in offer) throw new Error(offer.refused);
      if (held.item.route?.route === "direct" && workItemDirectories(held.item.worktree, held.item.branch).length === 0) throw new Error(DIRECT_NO_INSPECTION);
      await this.beginChain(workItemId, held.item.worktree, true);
      this.send(socket, { type: "inspectionStarted", requestId, workItemId, offered: offer.offers });
      this.broadcastInbox();
    }).catch((error: unknown) => this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  /**
   * Starts a work item's chain in its worktree, where `whyNoChain` gives no
   * reason against it, and throws that reason, with nothing started, where
   * it gives one. A person's word that is being written or committed in the
   * worktree lands first, so the first round's target holds it. The chain is
   * stored `running` with the stages of the starts before this one, which
   * say what ran, and its run begins in a later turn of the daemon's thread,
   * after the caller has answered. `byPerson` says that a person's word
   * made the start. No stop of the daemon's chain waits for it: a `no` on
   * convergence and the ceiling of rounds are followed by the orchestrator's
   * settlement (`chain/step.ts#gateBefore`), and a chain a failure stopped
   * runs again from its records at any start.
   */
  private async beginChain(workItemId: number, worktree: string, byPerson: boolean, routeOnly = false): Promise<void> {
    await this.words.get(worktree);
    await this.wordCommits.get(worktree);
    const why = await this.whyNoChain(workItemId);
    if (why !== null) throw new Error(why);
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    this.store.setWorkItem(workItemId, { chain: { state: "running", says: READING_SAYS, stages: held.item.chain?.stages ?? [], since: (this.options.now ?? Date.now)() } });
    this.chains.set(workItemId, Promise.resolve().then(() => this.runChain(workItemId, byPerson, routeOnly)));
  }

  /**
   * Runs the orchestrator's judgment of the route alone, right after a
   * creation from an issue whose route the person left to the orchestrator
   * committed its records: the chain's one stage of the kind `route`
   * (`daemon-chain-run.ts#ChainRunSubject.runChain` with `routeOnly`), which rests with
   * `chain/judgments.ts#routeJudgedSays`, `parked` where its commit wrote the
   * route question of the batch, and runs no other stage, whether or not the
   * branch holds a build: a branch the person picked can hold one. Where the
   * records owe another step, as a picked branch's own routing can, it rests
   * with `chain/says.ts#ROUTE_NOT_OWED_SAYS`. It waits behind the creations, as
   * a start does. Where the start
   * is refused (`whyNoChain`) or the stage fails, the routing keeps the
   * whole Owl Chain's rows and the block with no judgment, the step stays
   * owed at the chain's next start, and the chain is `stopped` with a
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
   * start is refused (`whyNoChain`) the chain is `stopped` with a sentence
   * that says why, as `judgeRoute` stops it.
   */
  startHandedOver(workItemId: number): void {
    this.startAfterCreation(workItemId, false);
  }

  /** The start `judgeRoute` and `startHandedOver` make, through the queue of changes: `routeOnly` runs the judgment of the route alone (`daemon-chain-run.ts#ChainRunSubject.runChain`). */
  private startAfterCreation(workItemId: number, routeOnly: boolean): void {
    void this.queueChange(async () => {
      try {
        const gone = this.workItems.whyNoRun(workItemId);
        if (gone !== null) throw new Error(gone);
        const held = this.store.workItem(workItemId);
        if (!held) return;
        await this.beginChain(workItemId, held.item.worktree, false, routeOnly);
      } catch (error) {
        const chain = this.store.workItem(workItemId)?.item.chain;
        this.chainSet(workItemId, { state: "stopped", says: chainStoppedSays(error instanceof Error ? error.message : String(error)), stages: chain?.stages ?? [], since: (this.options.now ?? Date.now)() });
      }
      this.broadcastInbox();
    });
  }

  /**
   * Starts a chain that rests in the state `from` again: a parked one once
   * the person's answers left the work item's record with no open question,
   * and a `rested` one at the end of its route (`Chain.atEnd`) once a commit
   * of the person's change of its route in its view was made outside the
   * chain's run (`daemon-route.ts#RouteSubject.commitRouteChange`), or once the commit of a step the
   * person took was made for a work item whose merge the person chose
   * (`daemon-word.ts#WordSubject.commitOwed`). The
   * chain runs the step its records owe. Where nothing can start in the work
   * item, or the start is refused as any start is (`whyNoChain`), the chain
   * is `stopped` with a sentence that says why (`chain/says.ts#notResumedSays`,
   * `#notRestartedSays`), and a later start runs it. A chain that no longer
   * rests in that state, a `rested` one that rests before the end of its
   * route, and a `rested` one whose pull request merged, are left as they
   * are.
   */
  async resumeChain(workItemId: number, from: "parked" | "rested" = "parked"): Promise<void> {
    const resting = this.store.workItem(workItemId)?.item;
    // A pull request that merged leaves no step of the route to run, which a merge the watch stored while the change's commit ran meets (`daemon-route.ts#RouteSubject.routeCommitted`).
    if (resting?.chain?.state !== from || (from === "rested" && (resting.chain.atEnd !== true || resting.pullRequest?.state === "merged"))) return;
    try {
      const gone = this.workItems.whyNoRun(workItemId);
      if (gone !== null) throw new Error(gone);
      await this.beginChain(workItemId, resting.worktree, false);
      this.broadcastInbox();
    } catch (error) {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const why = error instanceof Error ? error.message : String(error);
      if (chain) this.chainSet(workItemId, { ...chain, state: "stopped", says: from === "parked" ? notResumedSays(why) : notRestartedSays(why), since: (this.options.now ?? Date.now)() });
    }
  }

  /**
   * Starts the chains a request's batch held, through the queue of changes,
   * once the batch no longer holds them: where the request's batch, read
   * from the records of its work items as their worktrees hold them
   * (`batch.ts#requestBatch`), holds no work item framing and no open
   * question, it starts each work item of the request whose chain rests on
   * the request's hold (`Chain.waits`), and each whose chain is `parked`
   * and whose record holds no open question, in the order of the request's
   * work items. A start refused as any start is (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`, `whyNoChain`)
   * leaves that chain `stopped` with `chain/says.ts#notResumedSays`, and the
   * others start. Where the batch still holds them, it starts nothing and
   * writes again the sentence of each chain that rests on the hold, as
   * `batchHeld` now gives it. A chain in any other state is left as it is,
   * so a second call starts nothing a first one started. It runs after the
   * answers of `daemon-word.ts#WordSubject.answerBatch` are written, the first time a run of a chain of
   * a work item of the request passes the request's hold (`daemon-chain-run.ts#ChainRunSubject.runChain`), and
   * at the end of each such run.
   * Nothing starts after the daemon's close (`daemon.ts#Daemon.queueChange`).
   */
  startRequest(request: number): void {
    void this.queueChange(async () => {
      const batch = requestBatch(
        this.store
          .workItems()
          .filter(({ item }) => item.request === request)
          .map((held) => this.batchItemOf(held)),
        request,
      );
      const resting = (id: number) => {
        const chain = this.store.workItem(id)?.item.chain;
        return chain?.state === "rested" && chain.waits === "request" ? chain : undefined;
      };
      if (batch.framing.length > 0 || batch.open > 0) {
        for (const { id } of batch.workItems) {
          const chain = resting(id);
          const says = chain === undefined ? null : this.batchHeld(id);
          if (chain !== undefined && says !== null && says !== chain.says) this.chainSet(id, { ...chain, says });
        }
        return;
      }
      for (const { id, record } of batch.workItems) {
        const chain = this.store.workItem(id)?.item.chain;
        const parked = chain?.state === "parked" && !(record?.questions ?? []).some((question) => question.state.is === "open");
        if (!parked && resting(id) === undefined) continue;
        try {
          const gone = this.workItems.whyNoRun(id);
          if (gone !== null) throw new Error(gone);
          const held = this.store.workItem(id);
          if (!held) continue;
          await this.beginChain(id, held.item.worktree, false);
        } catch (error) {
          const now = this.store.workItem(id)?.item.chain;
          if (now) this.chainSet(id, { state: "stopped", says: notResumedSays(error instanceof Error ? error.message : String(error)), stages: now.stages, since: (this.options.now ?? Date.now)() });
        }
      }
      this.broadcastInbox();
    });
  }

  /**
   * Starts again a chain the daemon's end cut, one the store's load read
   * `running` (`RepositoryStore#cutAtLoad`), whoever started it. Its run
   * takes the queue of changes at the daemon's start, so nothing starts after
   * the close. Where the chain's newest stage is the one the load read as
   * failed with `chain/store.ts#DAEMON_ENDED`, its process, where the stage
   * stored one and it is still the stage's own (`endCut`), is ended first;
   * where the ledger holds no entry of that stage, as after a crash, one is
   * written with `state` `failed`, `stopped` `daemon` and no usage, ending when
   * the process was ended, or when the stage started where none was; and the
   * stage keeps no process id. The chain then starts, and its run reads the
   * step owed from the records. A chain that no longer reads `stopped`, and
   * a work item nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), such as an archived one, are
   * left as they are. Where the start is refused as any start is
   * (`whyNoChain`), the chain is `stopped` with
   * `chain/says.ts#cutNotResumedSays`, and a later start runs it.
   */
  private async resumeCut(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    const chain = held?.item.chain;
    if (!held || chain?.state !== "stopped") return;
    const cut = chain.stages.at(-1);
    if (cut !== undefined && cut.state === "failed" && cut.failure === DAEMON_ENDED && cut.endedAt === null) {
      const ended = cut.pid === undefined ? false : await this.endCut(cut.pid, cut.startedAt);
      const stage = LEDGER_STAGES[cut.kind];
      const entered = this.ledger.read(workItemId, cut.startedAt).entries.some((entry) => entry.chain?.kind === cut.kind && entry.chain.round === cut.round && entry.startedAt === cut.startedAt);
      if (stage !== undefined && !entered) this.ledger.add({ workItemId, repo: held.repository.folder, branch: held.item.branch, stage, chain: { kind: cut.kind, round: cut.round }, startedAt: cut.startedAt, endedAt: ended ? (this.options.now ?? Date.now)() : cut.startedAt, state: "failed", stopped: "daemon", usage: null, account: null, model: null });
      const now = this.store.workItem(workItemId)?.item.chain;
      // The stage's process is ended or is another's, so its id is kept no longer. The write is no stop of the chain, which keeps its request.
      if (cut.pid !== undefined && now) this.store.setWorkItem(workItemId, { chain: { ...now, stages: now.stages.map((each) => (each === cut ? withoutPid(cut) : each)) } });
    }
    if (this.closed || this.workItems.whyNoRun(workItemId) !== null) return;
    try {
      await this.beginChain(workItemId, held.item.worktree, false);
    } catch (error) {
      const now = this.store.workItem(workItemId)?.item.chain;
      if (now) this.chainSet(workItemId, { ...now, state: "stopped", says: cutNotResumedSays(error instanceof Error ? error.message : String(error)), since: (this.options.now ?? Date.now)() });
    }
    this.broadcastInbox();
  }

  /**
   * Ends the process group a cut stage stored the id of, where it still
   * runs and is the stage's own (`chain/store.ts#cutStageRuns`, read from
   * `ps -o lstart=` under the C locale): `SIGTERM` to the group, a wait of
   * `cutWaitMs` for the group's end, then `SIGKILL` and the same wait. It
   * gives whether it signalled the group. A daemon that closes meanwhile
   * waits no longer.
   */
  private async endCut(pid: number, startedAt: number): Promise<boolean> {
    const printed = await new Promise<string | null>((resolve) => {
      execFile("/bin/ps", ["-o", "lstart=", "-p", String(pid)], { env: { ...process.env, LC_ALL: "C" }, encoding: "utf8" }, (error, stdout) => {
        // ps exits with 1 and prints nothing for a process that does not run; any other end is a start it could not read.
        resolve(error !== null && error.code === 1 && stdout.trim() === "" ? null : stdout);
      });
    });
    if (!cutStageRuns(printed, startedAt)) return false;
    const signal = (name: NodeJS.Signals): void => {
      try {
        // The negative id names the group the stage's process leads.
        process.kill(-pid, name);
      } catch {
        // The group is gone already.
      }
    };
    const gone = (): boolean => {
      try {
        process.kill(-pid, 0);
        return false;
      } catch (error) {
        return (error as NodeJS.ErrnoException).code === "ESRCH";
      }
    };
    const waitMs = this.options.cutWaitMs ?? CUT_WAIT_MS;
    const ends = async (): Promise<boolean> => {
      for (const until = Date.now() + waitMs; !gone(); ) {
        if (this.closed || Date.now() >= until) return false;
        await new Promise((resolve) => setTimeout(resolve, CUT_POLL_MS));
      }
      return true;
    };
    signal("SIGTERM");
    if (!(await ends())) {
      signal("SIGKILL");
      await ends();
    }
    return true;
  }

  /**
   * Why a chain cannot start for a work item something can run in
   * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), as a sentence a window shows as it is, or null where it can. The
   * first of these that holds is the reason: a chain of the work item is
   * running; a session of it is working; the person chose the direct route
   * for it, in the "New work item" form, in a Claude Code pane or in the
   * work item's view, and no directory of its worktree's
   * records names its branch (`DIRECT_NO_CHAIN`); the work item has no branch yet
   * (`NO_BRANCH_FOR_CHAIN`); the worktree cannot take a commit
   * (`worktree-stands.ts#whyNoCommit`); its records stand in the earlier form,
   * a root of it in place of the records root, the work item's own
   * directory under one, or records of that form in its directory under the
   * records root (`records-migration.ts#earlierRecordsSays`), which
   * the sentence names `migrate` for; it holds no records root; the `Broad gate`
   * key of its `config.json` holds no command, so no gate could pass and a
   * round would be spent for nothing; two directories
   * of its records name the branch; it holds a change no commit holds, or an
   * untracked file, outside the work item's directory, and anywhere where
   * the work item has no directory yet, unless the newest stage of its
   * stored chain is a build stage that did not finish, a ruling during the
   * build, a stage of kind `ruling` and round 0, which follows a build that
   * asked, or a fix pass the daemon's end cut (`chain/store.ts#DAEMON_ENDED`):
   * the next build of the phase, or the next fix pass, is given what it left as
   * its draft, and a finished build stage is refused, so the round after the
   * last phase starts on a clean tree; the branch left the base its chain
   * reads it against (`chain/standing.ts#whyNoBase`), which is the base round
   * 1's record names where one stands and the work item's stored base
   * otherwise; the branch took another work item's commit that base does
   * not hold (`chain/standing.ts#whyTookUnmerged`); the chain has no base commit; its branch holds no commit
   * after it; the adapter cannot launch a
   * role; the work item holds its batch, and its record holds an open
   * question of that batch (`BATCH_WAITS`), or another work item of its
   * request holds an open question of its own batch or holds no batch yet
   * (`batchHeld`); or its record holds an open question that parks it. A
   * work item that holds no batch yet is held by none of the batch's
   * sentences, so the judgment of its route and its frame, whose commits
   * write its batch (`stages-before-build.ts#recordRouteJudgment`,
   * `#recordFrame`), run while the rest of its request waits. It throws where
   * the record stands and cannot be read
   * (`repository-file.ts#repositoryFileText`). It writes nothing and starts
   * nothing.
   */
  private async whyNoChain(workItemId: number): Promise<string | null> {
    const held = this.store.workItem(workItemId);
    if (!held) return `no work item ${String(workItemId)}`;
    const { worktree, branch } = held.item;
    if (this.chains.has(workItemId)) return `The chain of work item ${String(workItemId)} is already running.`;
    if (this.workItems.works(workItemId)) return `A session of work item ${String(workItemId)} is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.`;
    // A routing that names the branch stands over the person's answer, as the person's step in by an edit of `routing.md`.
    if (held.item.route?.route === "direct" && workItemDirectories(worktree, branch).length === 0) return DIRECT_NO_CHAIN;
    if (branch === null) return NO_BRANCH_FOR_CHAIN;
    const stands = await standsAt(worktree, held.item.baseBranch ?? undefined);
    const why = await whyNoCommitFrom(worktree, branch, stands);
    if (why !== null) return `Owlery cannot commit a record in the worktree now: ${why}.`;
    const earlier = earlierRecordsSays(worktree, branch);
    if (earlier !== null) return earlier;
    const root = rootOf(worktree);
    if (root === null) return "The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch.";
    if ((readRecordsPlace(worktree).broadGate ?? "").trim() === "") return `${root}/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository's check there, and commit it.`;
    const directories = workItemDirectories(worktree, branch);
    if (directories.length > 1) return `Two directories of the worktree's records name the branch ${branch}: ${directories.map((directory) => relative(worktree, directory)).join(" and ")}. Owlery cannot tell which is the work item's.`;
    const [directory] = directories;
    const inside = directory === undefined ? null : relative(worktree, directory);
    const loose = (await uncommittedPaths(worktree)).filter((path) => inside === null || !inFolder(path, inside));
    // A build stage that failed left its draft, and so did a build that asked, whose ruling during the build, round 0, is then the newest stage, and a fix pass the daemon's end cut: the next build of the phase, or the next fix pass, is given those files, and the start goes on from them.
    const newest = held.item.chain?.stages.at(-1);
    const drafted = newest !== undefined && ((newest.kind === "build" && newest.state !== "finished") || (newest.kind === "ruling" && newest.round === 0) || (newest.kind === "fix-pass" && newest.failure === DAEMON_ENDED));
    if (loose.length > 0 && !drafted) return `The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.`;
    const head = stands?.head ?? (await worktreeHead(worktree));
    const reads = baseReads(held.item, stands);
    const recorded = directory === undefined ? null : await recordedBase(worktree, directory, head);
    const base = await this.chainBase(held.item, directory ?? null, head, reads);
    const left = await whyNoBase(reads, head, base, recorded === null ? BASE_NAMED_IN_A_PANE : BASE_RECORDED);
    if (left !== null) return left;
    const took = await whyTookUnmerged(worktree, head, base, directory === undefined ? null : basename(directory));
    if (took !== null) return took;
    if (base.commit === null) return "The work item records no commit its branch was cut at, so a round has no base to read the branch against.";
    const ahead = await newCommits(held.repository.folder, branch, base.commit);
    if (ahead === null) return "Git could not count the commits the branch holds after its base.";
    if (ahead === 0) return "The branch holds no commit after its base, so a round has nothing to read.";
    const lacks = ROLE_FEATURES.filter((feature) => !this.options.roleAdapter.features.includes(feature));
    if (lacks.length > 0) return `the ${this.options.roleAdapter.name} adapter cannot launch a role: it does not declare ${lacks.join(" and ")}`;
    const record = directory === undefined ? null : repositoryFileText(join(directory, RECORD_FILE));
    const read = record === null ? null : readDecisionRecord(record);
    // Only a work item that holds its batch waits for its request: one that holds none yet runs the step that writes it.
    if (read !== null && (read.noBatch !== null || read.questions.some((question) => question.asked === "batch"))) {
      if (read.questions.some((question) => question.asked === "batch" && question.state.is === "open")) return BATCH_WAITS;
      const requestWaits = this.batchHeld(workItemId);
      if (requestWaits !== null) return requestWaits;
    }
    if (read !== null && read.questions.some((question) => question.state.is === "open")) return "The work item waits for the answers to its open questions. Answer them first.";
    return null;
  }

  /**
   * A work item as `batch.ts#requestBatch` reads one, from the record of its
   * directory as its worktree holds it, committed or not, with that record.
   * The record is null where the work item has no directory of its own, its
   * directory holds no record, or the record cannot be read, and such a work
   * item holds no batch.
   */
  batchItemOf({ item }: Held): BatchItem & { record: DecisionRecord | null } {
    const directory = workItemDirectory(item.worktree, item.branch);
    let record: DecisionRecord | null = null;
    try {
      const text = directory === null ? null : repositoryFileText(join(directory, RECORD_FILE));
      record = text === null ? null : readDecisionRecord(text);
    } catch {
      record = null;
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
   * read from the other work items of its request (`batch.ts#requestBatch`)
   * and their records as their worktrees hold them: the sentence that names
   * each of them that holds an open question of its batch, "The work item
   * waits for its request's answers: <titles>."; where none does, the one
   * that names each of them that holds no batch yet, "The work item waits for
   * its request's other work items to be framed: <titles>."; and null where
   * neither holds or the work item was handed over in no request. A work item
   * archived holds no other, and one whose chain stopped before its batch
   * has taken a request of its own (`chainSet`, or the constructor's leave
   * at the start) and holds none of the
   * request it left.
   */
  batchHeld(workItemId: number): string | null {
    const batch = this.othersOfRequest(workItemId);
    if (batch === null) return null;
    const titled = (items: readonly BatchItem[]): string => joinedWithAnd(items.map(({ id }) => this.store.workItem(id)?.item.title ?? String(id)));
    const waiting = batch.workItems.filter((item) => openInBatch(item.questions).length > 0);
    if (waiting.length > 0) return `The work item waits for its request's answers: ${titled(waiting)}.`;
    return batch.framing.length === 0 ? null : `The work item waits for its request's other work items to be framed: ${titled(batch.framing)}.`;
  }

  /** The batch of the other work items of the work item's request (`batch.ts#requestBatch`), from their records as their worktrees hold them, or null where it was handed over in no request. */
  private othersOfRequest(workItemId: number): RequestBatch<BatchItem> | null {
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    if (request === null) return null;
    const members = this.store.workItems().filter(({ item }) => item.request === request && item.id !== workItemId);
    return requestBatch(members.map((held) => this.batchItemOf(held)), request);
  }

  /**
   * Whether the daemon writes a work item's batch before a stage that builds
   * the work or builds on it, a build, a round, a fix pass, the gate, the
   * inspection or the pull request stage (`stages-before-build.ts#recordNoBatch`): the work item was
   * handed over in a request, and its record, as its worktree holds it,
   * holds no batch, so its records owed none of the steps whose commits
   * write one, as after a person's edit took the routing's `route` block out
   * before the judgment, or on a picked branch whose routing holds a `route`
   * block judged before.
   */
  batchOwedBeforeBuild(held: Held): boolean {
    return held.item.request !== null && !holdsBatch(this.batchItemOf(held));
  }

  /**
   * Stores a work item's chain and sends every client the lists that carry
   * it. The store holds the chain whether or not its file was written, and
   * the log then says so. Where the chain is `stopped` and the work item, as
   * the store held it before this write, was handed over in a request and
   * holds no batch (`batch.ts#holdsBatch` of `batchItemOf`), the same write
   * gives it a request of its own (`RepositoryStore#newRequest`): it leaves
   * the request for good, so one stopped stage holds no other work item, and
   * its batch, once a later run writes one, is asked on its own. A work item
   * that holds its batch keeps its request at a stop, since its batch is
   * part of the request's answers.
   */
  chainSet(workItemId: number, chain: Chain): void {
    try {
      const held = chain.state === "stopped" ? this.store.workItem(workItemId) : undefined;
      const leaves = held !== undefined && held.item.request !== null && !holdsBatch(this.batchItemOf(held));
      if (this.store.setWorkItem(workItemId, { chain, ...(leaves ? { request: this.store.newRequest() } : {}) }) === undefined) return;
    } catch (error) {
      console.error(`the chain of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.broadcastInbox();
  }
}
