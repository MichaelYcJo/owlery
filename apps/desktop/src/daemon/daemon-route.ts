// The route, one subject of the daemon: the person's change of a work
// item's route in its view and its commit, the models a routing names and
// the person's default model and range of each stage, and what the chain
// command asks and keeps of a route. The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`RouteUses`). It keeps no state of its
// own: the failed tries of its commits, which the pass over the person's
// words reads too, are the root's (`RouteUses.routeTries`). What the
// person's change of the route decides from what it reads stands in
// `route-change.ts`, and what a batch's answers to the route and to the
// questions of a model decide stands in `word-taken.ts`; the subject reads,
// writes, commits and answers, in the order each method's docstring gives.
import type { WebSocket } from "ws";
import { readdirSync, rmdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { StageModels, StageName } from "../shared/stage-models";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import { ROLE_STAGES } from "../shared/protocol-roles";
import type { BatchItem } from "../shared/batch";
import { dayOf } from "./chain/routing";
import type { CommitBounds } from "./bounded-git";
import type { QueueChange } from "./change-queue";
import type { RecordSubject } from "./daemon-record";
import type { WordSubject } from "./daemon-word";
import { realPathOf } from "./daemon-folders";
import { ROUTING_FILE, recordDirectories, workItemDirectories, workItemDirectory } from "./decision-record";
import type { BatchRecord } from "./request-hold";
import type { Ledger } from "./ledger";
import type { ModelOutcomes } from "./model-outcomes";
import { onOwlChain } from "./records-place";
import { recordRespelling, respelledOver } from "./machine-paths";
import { writeRecordFile } from "./record-writer";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type RouteModels, type StageModelsStore, modelRecord, stageModelsOf, stagesInForce } from "./stage-models";
import { type StageRangesStore, stageChangeOf } from "./stage-ranges";
import { stagesOpen } from "./judged-models";
import type { StageRange } from "../shared/stage-ranges";
import { declaredDirectory } from "./stages-before-build";
import type { RouteCommitted, RouteLine, RouteReply } from "./turn-socket";
import { type Workflow, stageFor } from "./workflow";
import type { WorkflowReader } from "./workflow-choice";
import { commitPaths, whyNoCommit } from "./worktree-stands";
import { worktreeHead } from "./commit-reads";
import { overCommitted, recordsLeft } from "./session-left";
import { type WordTries, triedAgain, whileCounted } from "./word-tries";
import { type RunsBeside, changeTaken, commitPlan, commitTurn, heldSays, noRouteKeptSays, paneAnswerTaken, routeOwed, takenBack } from "./route-change";
import { routingStands } from "./own-routing";
import { type ModelAnswered, modelsChosen, modelsWritten, routeRewrite } from "./word-taken";

/** The options of the daemon the route reads, each as `daemon.ts#DaemonOptions` states it. */
export interface RouteOptions {
  now?: () => number;
  wordRetryMs?: number;
  runDir?: string;
}

/** The state of the daemon the route reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface RouteUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The person's default model of each stage. */
  stageModels: StageModelsStore;
  /** The person's range of each stage. */
  stageRanges: StageRangesStore;
  /** The cost ledger, which says what models a repository's stages ran on. */
  ledger: Pick<Ledger, "ofRepository">;
  /** The record of the work items that cleared, which says what a model's cleared work items took. */
  outcomes: Pick<ModelOutcomes, "ofRepository">;
  /** The failed tries to commit each work item's change of the route in its view, by its id. */
  routeTries: Map<number, WordTries>;
  /** The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids. */
  routeHeld: Set<number>;
  /** How many tries to commit a work item's change of the route are queued or run, those made at the person's change and those of the pass, by the work item's id; one with none is not in it (`word-tries.ts#whileCounted`). The chain's own commit is not counted: the pass starts no try while the chain runs. */
  routeRunning: Map<number, number>;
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
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Starts again a chain that rests in the state given, `parked` where none is given. */
  resumeChain: (workItemId: number, from?: "parked" | "rested") => Promise<void>;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Whether a session of the work item is working, in a live pane or headless, or an agent that a pane's session started (`daemon-work-items.ts#WorkItemsSubject.works`). */
  works: (workItemId: number) => boolean;
  /** The stage a pane's session runs in the work item, or null. */
  paneStageOf: (item: Held["item"]) => PaneStage | null;
  /** What runs in the work item beside the session of a pane that asks for the commit of the change (`daemon-work-items.ts#WorkItemsSubject.runsBeside`). */
  runsBeside: (item: Held["item"], pane: number | null) => RunsBeside;
  /** A work item as its request's batch reads it, with its record (`daemon-chain-start.ts#ChainStartSubject.batchItemOf`). */
  batchItemOf: (held: Held) => BatchItem & { record: BatchRecord | null };
  /** Whether the work item's folder is gone with no archive's store that gives its records (`daemon-record.ts#RecordSubject.goneByHand`). */
  goneByHand: RecordSubject["goneByHand"];
  /** Refuses a merge into a base `mergesInto` refuses. */
  mergeBase: (repo: string, asked: string | null | undefined, naming: { title: string; name?: string } | null) => Promise<void>;
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** The bundle's workflow as it stands now, the Owl Chain's, or null where the daemon loads none, which the Settings dialog shows beside each stage's default, since it knows no work item. */
  workflowNow: () => Workflow | null;
  /** Reads a work item's workflow at a commit (`workflow-choice.ts#workflowReader`). */
  workflowOf: WorkflowReader;
  /** The acts of the person's word the route calls. */
  armWordPass: WordSubject["armWordPass"];
  nameWritten: WordSubject["nameWritten"];
  answersAgain: WordSubject["answersAgain"];
  inWorktree: WordSubject["inWorktree"];
}

/** Who asks for the commit of a change of the route, which says what holds it: the work item's own chain at the top of its turn, which its run does not hold; the daemon at the change and at its pass, which everything that runs holds; or the session of a pane that waits for the answer, which neither its own work nor the stage its pane told holds, but where the asker named no pane and `pane` is null, which everything that runs holds. */
type Asker = "chain" | "daemon" | { pane: number | null };

/** The text of the file, or null where none stands or it cannot be read. */
function textOrNone(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

export class RouteSubject {
  private readonly store: RepositoryStore;
  private readonly stageModels: StageModelsStore;
  private readonly stageRanges: StageRangesStore;
  private readonly ledger: Pick<Ledger, "ofRepository">;
  private readonly outcomes: Pick<ModelOutcomes, "ofRepository">;
  private readonly routeTries: Map<number, WordTries>;
  private readonly routeHeld: Set<number>;
  private readonly routeRunning: Map<number, number>;
  private readonly chains: ReadonlyMap<number, unknown>;
  private readonly branches: ReadonlyMap<number, { head: string }>;
  private readonly ending: { readonly signal: AbortSignal };
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly queueChange: QueueChange;
  private readonly resumeChain: RouteUses["resumeChain"];
  private readonly readBranchNow: (workItemId: number) => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly works: (workItemId: number) => boolean;
  private readonly paneStageOf: RouteUses["paneStageOf"];
  private readonly runsBeside: RouteUses["runsBeside"];
  private readonly batchItemOf: RouteUses["batchItemOf"];
  private readonly goneByHand: RouteUses["goneByHand"];
  private readonly mergeBase: RouteUses["mergeBase"];
  private readonly commitBounds: () => CommitBounds;
  private readonly workflowNow: () => Workflow | null;
  private readonly workflowOf: WorkflowReader;
  private readonly armWordPass: RouteUses["armWordPass"];
  private readonly inWorktree: RouteUses["inWorktree"];
  private readonly nameWritten: RouteUses["nameWritten"];
  private readonly answersAgain: RouteUses["answersAgain"];

  constructor(private readonly options: RouteOptions, uses: RouteUses) {
    this.store = uses.store;
    this.stageModels = uses.stageModels;
    this.stageRanges = uses.stageRanges;
    this.ledger = uses.ledger;
    this.outcomes = uses.outcomes;
    this.routeTries = uses.routeTries;
    this.routeHeld = uses.routeHeld;
    this.routeRunning = uses.routeRunning;
    this.chains = uses.chains;
    this.branches = uses.branches;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
    this.resumeChain = uses.resumeChain;
    this.readBranchNow = uses.readBranchNow;
    this.whyNoRun = uses.whyNoRun;
    this.works = uses.works;
    this.paneStageOf = uses.paneStageOf;
    this.runsBeside = uses.runsBeside;
    this.batchItemOf = uses.batchItemOf;
    this.goneByHand = uses.goneByHand;
    this.mergeBase = uses.mergeBase;
    this.commitBounds = uses.commitBounds;
    this.workflowNow = uses.workflowNow;
    this.workflowOf = uses.workflowOf;
    this.armWordPass = uses.armWordPass;
    this.inWorktree = uses.inWorktree;
    this.nameWritten = uses.nameWritten;
    this.answersAgain = uses.answersAgain;
  }

  /** Whether the daemon closed (`RouteUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Takes the person's change of a work item's route in its view at a client's `changeRoute`, answers it, and commits the change. */
  changeRouteAtRequest(socket: WebSocket, message: Extract<ClientMessage, { type: "changeRoute" }>): void {
    const change = async (): Promise<void> => {
      try {
        const held = await this.changeRoute(message as { workItemId: unknown; route: unknown; grounds: unknown });
        // The answer first, so the client that asked knows its change was taken when the inbox carries it.
        this.send(socket, { type: "done", requestId: message.requestId });
        this.broadcastInbox();
        await this.countedTry(held);
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // As an answer to the batch is: the answer comes after git has said where the worktree stands.
    void change();
  }

  /** Sets the person's default model and range of a stage at a client's `setStageModel` (`stage-ranges.ts#stageChangeOf`), answers it, and sends every client the stages' models. */
  setStageModel(socket: WebSocket, message: Extract<ClientMessage, { type: "setStageModel" }>): void {
    // Every value is read before any is taken, so a refusal changes nothing.
    const workflow = this.workflowNow();
    const change = stageChangeOf(message, (stage) => this.stageRanges.get(stage), (stage) => {
      const pair = ROLE_STAGES.find((each) => each.stage === stage);
      return workflow === null || pair === undefined ? null : stageFor(workflow, pair).model;
    });
    if ("refused" in change) {
      this.send(socket, { type: "error", requestId: message.requestId, message: change.refused });
      return;
    }
    for (const [what, write] of [
      ["the default model", () => this.stageModels.set(change.stage, change.model)],
      ["the range", () => this.stageRanges.set(change.stage, change.range)],
    ] as const) {
      try {
        write();
      } catch (error) {
        // The value is held in memory whether or not it was written, so the request is carried out.
        console.error(`${what} of a stage was not written: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    this.send(socket, { type: "done", requestId: message.requestId });
    this.broadcast({ type: "stageModels", stageModels: this.stageModelsNow() });
  }

  /** The work item that is not archived whose worktree the folder is, by its real path, or a refusal that names the folder. */
  private routedItem(folder: string): Held | { refused: RouteReply } {
    const real = realPathOf(folder);
    const held = this.store.workItems().find(({ item }) => item.archivedAt === null && realPathOf(item.worktree) === real);
    return held ?? { refused: { is: "refused", why: `${folder} is the worktree of no work item Owlery keeps, so no route is kept for it.` } };
  }

  /** The route the work item whose worktree the folder is stores, as the chain command asks it (`daemon.ts#Daemon.routeAsked`). */
  routeAsked(folder: string): RouteReply {
    const held = this.routedItem(folder);
    if ("refused" in held) return held.refused;
    const { route: stored, routeChange } = held.item;
    return { is: "route", stands: stored === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), in: stored.in ?? "form" }, ...(routeChange === null ? {} : { waits: true }) };
  }

  /**
   * Commits the change of the route that waits, at the ask of the session of
   * a pane between two steps of its chain (`daemon.ts#Daemon.routeCommits`),
   * and answers once the try has ended: what it committed, what holds the
   * commit (`route-change.ts#heldSays`), or that none waits any more, as
   * where another try committed it while this one waited for the worktree's
   * turn. A failed try before it puts this one off by no wait, since the
   * session has nothing else to go on with.
   */
  async routeCommits({ folder, pane }: Extract<RouteLine, { is: "commit-route" }>): Promise<RouteReply> {
    const held = this.routedItem(folder);
    if ("refused" in held) return held.refused;
    const { id } = held.item;
    const committed = await whileCounted(this.routeRunning, id, () => this.commitRouteChange(held, { pane }));
    if (committed !== null) return committed;
    const item = this.store.workItem(id)?.item;
    if (item === undefined || item.routeChange === null) return { is: "route-stands" };
    if (item.route === null) return { is: "refused", why: "the work item stores no route." };
    const why = heldSays(this.whyNoRun(id), { ...this.runsBeside(item, pane), recordsLeft: recordsLeft(item) }, item.routeChange.refused ?? null);
    return { is: "route-held", route: item.route.route, destination: item.route.destination, why };
  }

  /** Stores the person's answer in a Claude Code pane as the work item's route (`daemon.ts#Daemon.routeKept`), where `route-change.ts#paneAnswerTaken` keeps it, given the route the store holds. */
  routeKept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply {
    const held = this.routedItem(line.folder);
    if ("refused" in held) return held.refused;
    const taken = paneAnswerTaken(held.item.route, line);
    if ("refused" in taken) return { is: "refused", why: taken.refused };
    if (!this.store.answerRoute(held.item.id, taken.choice, "pane")) return { is: "refused", why: noRouteKeptSays(taken.choice) };
    this.broadcastInbox();
    return this.routeAsked(line.folder);
  }

  /**
   * Takes the person's change of a work item's route in its view
   * (`ClientMessage` `changeRoute`): it reads what
   * `route-change.ts#changeTaken` asks, each read where that decision asks
   * for it, and throws the refusal the decision gives, with nothing stored
   * and no file written. Where the choice is the merge, it then refuses a
   * merge into a base `mergesInto` refuses, read from the work item's stored
   * base (`daemon-repositories.ts#RepositoriesSubject.mergeBase`), with
   * nothing stored either. Otherwise it stores the choice as the work item's
   * route with the grounds as the change no commit holds yet
   * (`RepositoryStore#setRoute`), and answers with the work item.
   */
  private async changeRoute(message: { workItemId: unknown; route: unknown; grounds: unknown }): Promise<Held> {
    const again = await this.answersWait(message.workItemId);
    const taken = changeTaken(message, {
      workItem: (id) => this.store.workItem(id),
      goneByHand: (held) => this.goneByHand(held),
      onOwlChain,
      directories: workItemDirectories,
      directory: workItemDirectory,
      record: (held) => this.batchItemOf(held).record,
      // Held against the route an answer chose, also once the whole file was taken back, since the commit is made over it.
      fileText: (file) => again ?? repositoryFileText(file),
      now: this.options.now ?? Date.now,
    });
    if ("refused" in taken) throw new Error(taken.refused);
    const { held: { item, repository }, route, said } = taken;
    if (route.destination === "merge") await this.mergeBase(repository.folder, item.baseBranch, null);
    // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
    const stored = this.store.setRoute(item.id, route, said);
    if (!stored) throw new Error(`no work item ${String(item.id)}`);
    return stored;
  }

  /** The routing of the work item with the answers that are still owed there (`daemon-word.ts#WordSubject.answersAgain`), or null where none is or git does not read it. */
  private async answersWait(workItemId: unknown): Promise<string | null> {
    const item = typeof workItemId === "number" ? this.store.workItem(workItemId)?.item : undefined;
    // A change that waits is the later word, so the file is held as it stands.
    if (item === undefined || item.routeChange !== null) return null;
    try {
      const directory = workItemDirectory(item.worktree, item.branch);
      return directory === null ? null : await this.answersAgain(item.id, item.worktree, directory, await routingStands(item.worktree, directory, false));
    } catch {
      return null;
    }
  }

  /**
   * Commits the person's change of the work item's route that no commit
   * holds yet (`StoredWorkItem.routeChange`), in the worktree's turn
   * (`daemon-word.ts#WordSubject.inWorktree`, `routeCommitted`), and answers with what it committed, or null.
   * It is called at the message (`changeRoute`), by the pass over the owed
   * words (`tryRoute`), for the work item's chain at the top of each turn
   * (`commitForChain`), and for the session of a pane between two steps of
   * its chain (`routeCommits`), as `asker` says. After a commit it reads the branch again
   * (`daemon-reads.ts#ReadsSubject.readBranchNow`) and sends every client the lists once that read has
   * ended, and after one the daemon made by itself outside the chain's run it starts again a
   * chain that rests `rested` at the end of its route (`Chain.atEnd`,
   * `daemon-chain-start.ts#ChainStartSubject.resumeChain`) and whose pull request has not merged, so a route that
   * adds stages runs them, and so does an inspection the commit owes again.
   * A chain that rests before the build,
   * after a frame or while another work item of its request holds it rests
   * on: the change is no sign that what it waits for has come. After one a
   * pane's session asked for, no chain starts again, since that session runs
   * the steps the new route owes. It
   * arms or stops the pass, and sends every client the lists where it made
   * no commit and the work item's `routeOwed` changed, and once the read
   * after a commit has ended. It throws nothing: a
   * failure is a try that failed, which `routeOwed` says.
   */
  async commitRouteChange({ item: asked }: Held, asker: Asker): Promise<RouteCommitted | null> {
    const id = asked.id;
    // Nothing is owed, so no turn of the worktree is taken, as at each turn of a chain where the person changed nothing.
    if ((this.store.workItem(id)?.item.routeChange ?? null) === null) return null;
    const before = JSON.stringify(this.routeOwedOf(asked));
    let committed: RouteCommitted | null = null;
    try {
      committed = await this.inWorktree(asked.worktree, () => this.routeCommitted(id, asker));
    } catch (error) {
      console.error(`the person's change of work item ${String(id)}'s route was not committed: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.armWordPass();
    if (this.closed) return committed;
    const now = this.store.workItem(id);
    if (committed === null && now !== undefined && JSON.stringify(this.routeOwedOf(now.item)) !== before) this.broadcastInbox();
    if (committed !== null) {
      // The lists wait for the read of the branch: until it ends, the reading holds the old head's route, which they would show over the person's answer.
      this.readBranchNow(id);
      // A chain in any other state than `rested` at the end of its route, or one whose pull request merged, is left as it stands (`daemon-chain-start.ts#ChainStartSubject.resumeChain`).
      if (asker === "daemon") void this.queueChange({ workItem: id }, () => this.resumeChain(id, "rested"));
    }
    return committed;
  }

  /**
   * Commits the person's change of the route for the work item's chain, at the
   * top of its turn (`daemon-chain-run.ts#ChainRunSubject.runChain`), and
   * answers whether the chain goes on, reads its turn again, or stops, with
   * the sentence, so no step is read at the route the head holds while a
   * change waits. The turn is read again where a session works, where a later
   * change was stored while this one was committed, and where the top of the
   * turn ends the run. The chain stops too once it took a change to the direct
   * route, which runs no chain and can come while the first turn reads.
   */
  async commitForChain(held: Held): Promise<{ is: "goes on" | "turns" } | { is: "stops"; says: string }> {
    const waited = (this.store.workItem(held.item.id)?.item.routeChange ?? null) !== null;
    const committed = await this.commitRouteChange(held, "chain");
    const item = this.store.workItem(held.item.id)?.item;
    if (item === undefined || item.routeChange === null) return waited && item?.route?.route === "direct" ? { is: "stops", says: "you changed the work item's route to the direct one, which runs no chain" } : { is: "goes on" };
    if (committed !== null || this.closed || this.works(item.id) || this.whyNoRun(item.id) !== null || item.pullRequest?.state === "merged") return { is: "turns" };
    const waits = routeOwed(item, () => ({ chain: false, works: false, paneStage: this.paneStageOf(item), recordsLeft: recordsLeft(item) }));
    const why = (waits?.why ?? "Owlery could not read the worktree").replace(/\.+$/u, "");
    return { is: "stops", says: `your change of the work item's route was not committed: ${why}. Start the chain again once nothing holds the change` };
  }

  /**
   * The commit of `commitRouteChange`, in the worktree's turn. It reads the
   * work item from the store, and what `route-change.ts#commitTurn` asks
   * where that decision asks for it: whether the daemon's close began, why
   * nothing runs in the work item (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), and what runs in it, its chain,
   * a session of it, or an agent it started, that works (`daemon-work-items.ts#WorkItemsSubject.works`), and a pane's stage or a gate of the
   * worktree (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`), or, where a pane's session asks, what runs
   * beside it (`daemon-work-items.ts#WorkItemsSubject.runsBeside`). Where no change is owed it forgets the failed
   * tries; where the decision leaves the change it does nothing; where the
   * pull request merged it drops the change uncommitted, and no chain starts,
   * while a merge the watch stores while the try's commit runs leaves that
   * commit standing, and `daemon-chain-start.ts#ChainStartSubject.resumeChain` starts no chain on it; and where what
   * runs holds the change, it marks it held. Otherwise it reads the work
   * item's directory, then awaits git's reason the worktree takes no commit
   * (`worktree-stands.ts#whyNoCommit`) and what the directory's `routing.md`
   * holds beside the head's (`own-routing.ts#routingStands`), and only after
   * that reads what `route-change.ts#commitPlan` asks of the worktree. Once git has
   * answered it asks `commitTurn` again, since a session can have begun to work,
   * the pull request can have merged or the folder can have gone meanwhile:
   * where the change is no longer due, nothing is written and no try has
   * failed, and the next turn does what that decision says. Where nothing starts in the work item any more
   * once the commit failed, the change stays with no failed try. Where the plan fails,
   * the change waits as a failed try with the reason (`routeOwedOf`). Where
   * it writes, it writes `routing.md` and commits that file alone
   * (`worktree-stands.ts#commitPaths`) with the plan's subject and trailer,
   * under the daemon's bounds of a commit; where it declares, it declares the
   * directory (`stages-before-build.ts#declaredDirectory`); and the direct
   * route writes nothing. Where the commit fails, the close's end of it among
   * the causes, the change alone is taken back out of the worktree's
   * `routing.md`, with a branch's new name a rename wrote there meanwhile kept,
   * and a file edited otherwise than in its white space meanwhile left as it stands
   * (`route-change.ts#takenBack`), or the file is taken out with the directory
   * the declaration made, and with no other. So the worktree holds no change
   * of the route that no commit holds but in a file edited meanwhile, over
   * which the next tries wait until the edit is committed or taken out;
   * the try then fails with git's reason, and the next is due after the
   * growing wait of the words' tries (`word-tries.ts#triedAgain`), kept apart from theirs, the store keeps
   * the reason with the change (`RepositoryStore#routeRefused`), and the log says why
   * where the reason is another than the last failed try's. A commit the
   * close ended is no failed try, and the next daemon finds the change in
   * the store. Each commit clears the change (`RepositoryStore#routeWritten`),
   * which a later change, stored while this one was committed, outlives. It
   * gives the change it committed, with the commit read in the same turn,
   * or null where it committed none.
   */
  private async routeCommitted(id: number, asker: Asker): Promise<RouteCommitted | null> {
    const turnNow = () =>
      commitTurn(
        {
          held: this.store.workItem(id),
          closing: () => this.ending.signal.aborted,
          whyNoRun: () => this.whyNoRun(id),
          runs: (item) => ({ ...(typeof asker === "object" ? this.runsBeside(item, asker.pane) : { chain: this.chains.has(id), works: this.works(id), paneStage: this.paneStageOf(item) }), recordsLeft: recordsLeft(item) }),
        },
        asker === "chain",
      );
    const turn = turnNow();
    if (turn.is === "owed-none") {
      this.routeTries.delete(id);
      return null;
    }
    if (turn.is === "left") return null;
    if (turn.is === "dropped") {
      this.routeTries.delete(id);
      this.routeHeld.delete(id);
      this.store.routeWritten(id, turn.at);
      return null;
    }
    if (turn.is === "held") {
      this.routeHeld.add(id);
      return null;
    }
    const { held, branch, route, change } = turn;
    const { worktree } = held.item;
    let commit: string | null = null;
    let directory = workItemDirectory(worktree, branch);
    const failed = (said: string): null => {
      const tried = this.routeTries.get(id);
      if (said !== tried?.said) console.error(`the person's change of work item ${String(id)}'s route was not committed: ${said}`);
      const tries = triedAgain(tried, { said, now: Date.now(), retryMs: this.options.wordRetryMs, text: this.routingTextOf(this.store.workItem(id) ?? held) ?? "", head: this.branches.get(id)?.head ?? null });
      this.routeTries.set(id, tries);
      this.store.routeRefused(id, change.at, tries.why);
      return null;
    };
    const why = (await whyNoCommit(worktree, branch)) ?? (await overCommitted(this.options.runDir, held.item));
    try {
      // A branch's new name that went with the file is written there first: without it no directory names the branch, and the change would declare another one.
      if (directory === null && why === null) {
        await this.nameWritten(held);
        directory = workItemDirectory(worktree, branch);
      }
      const stands = directory === null || why !== null ? ({ is: "none" } as const) : await routingStands(worktree, directory, true);
      // The folder can have gone while git answered, and the change then waits for it as at a turn that begins without it.
      if (this.whyNoRun(id) !== null) return null;
      const again = directory === null ? null : await this.answersAgain(id, worktree, directory, stands);
      // Nothing is awaited from here to the write, so what git was asked over is judged again as it stands now.
      if (turnNow().is !== "due") return null;
      const plan = commitPlan({ worktree, branch, route }, change, directory, why, stands, again, { fileText: repositoryFileText, directories: () => workItemDirectories(worktree, branch) });
      if (plan.is === "failed") return failed(plan.said);
      if (plan.is === "write") {
        // The commit would write the person's grounds by the same rule, and the take-back reads the file against this text.
        const text = respelledOver(plan.text, plan.before, recordRespelling(worktree));
        writeRecordFile(worktree, plan.file, text);
        try {
          await commitPaths(worktree, branch, [plan.path], plan.subject, [plan.trailer], this.commitBounds());
        } catch (error) {
          // The change leaves the file again, so no stage meets it before its commit.
          const back = plan.before === null ? null : takenBack(plan.before, text, textOrNone(plan.file));
          if (back !== null) writeRecordFile(worktree, plan.file, back);
          throw error;
        }
      } else if (plan.is === "declare") {
        const stood = new Set(recordDirectories(worktree));
        try {
          await declaredDirectory(worktree, branch, (this.options.now ?? Date.now)(), undefined, null, this.commitBounds(), plan.answer, new Map(), plan.grounds);
        } catch (error) {
          // No directory named the branch before the declaration, so each that names it now is the declaration's, and holds its routing alone, which no commit holds. A rename of the branch meanwhile wrote the new name into it, and stored that name in the same turn of the thread. A directory that named that name before the declaration is another's.
          const now = this.store.workItem(id)?.item.branch ?? branch;
          const renamed = now === branch ? [] : workItemDirectories(worktree, now).filter((directory) => !stood.has(directory));
          for (const made of [...workItemDirectories(worktree, branch), ...renamed]) {
            rmSync(join(made, ROUTING_FILE), { force: true });
            if (readdirSync(made).length === 0) rmdirSync(made);
          }
          throw error;
        }
      }
      if (plan.is !== "none") commit = await worktreeHead(worktree);
    } catch (error) {
      // The close ended it, and the next daemon finds the change in the store.
      if (this.ending.signal.aborted) return null;
      // The folder went under the commit, so no reason of git's or of the write back says what the change waits for.
      if (this.whyNoRun(id) !== null) return null;
      return failed(error instanceof Error ? error.message : String(error));
    }
    this.routeTries.delete(id);
    this.routeHeld.delete(id);
    this.store.routeWritten(id, change.at);
    return { is: "route-committed", route: route.route, destination: route.destination, grounds: change.grounds, commit };
  }

  /** What the commit of the person's change of the work item's route in its view waits for, as the lists carry it (`WorkItem.routeOwed`, `route-change.ts#routeOwed`), with what runs in the work item read only where a change is owed. */
  routeOwedOf(item: Held["item"]): WordOwed | null {
    return routeOwed(item, () => ({ chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item), recordsLeft: recordsLeft(item) }));
  }

  /** The text of the `routing.md` of the work item's directory as its worktree holds it, or null where it has no directory of its own, no routing, or one that cannot be read. */
  routingTextOf({ item }: Held): string | null {
    const directory = workItemDirectory(item.worktree, item.branch);
    return directory === null ? null : textOrNone(join(directory, ROUTING_FILE));
  }

  /** Has the pass's try of the work item's change of the route made (`countedTry`), which the pass asks for only where none is queued or runs for it (`daemon-word.ts#WordSubject.passWords`): it takes the worktree's turn before a try of the record's words the same turn of the pass asks for. */
  tryRoute(held: Held): void {
    void this.countedTry(held);
  }

  /** One try of a work item's change of the route outside its chain (`commitRouteChange`), counted in `routeRunning` until it has ended, so the pass starts none beside it. */
  private countedTry(held: Held): Promise<unknown> {
    return whileCounted(this.routeRunning, held.item.id, () => this.commitRouteChange(held, "daemon"));
  }

  /**
   * The rewrite of a work item's routing the person's answers to the
   * questions of a model owe (`chain/routing.ts#modelQuestions`), after the
   * rewrite `before` the route's answer owes where it owes one. It reads the
   * work item's workflow as the worktree's head holds it, then the models the
   * answers choose (`word-taken.ts#modelsChosen`), reading the person's
   * default and range of each stage an answer names, and throws the refusal
   * of an answer that names no model. It reads the routing of the directory
   * as its worktree holds it and rewrites it once here
   * (`word-taken.ts#modelsWritten`), so a routing whose `Models` row does not
   * read throws its sentence before anything is written, and so does one
   * that declares no route, and a workflow that does not read throws its
   * refusal's sentence.
   */
  async modelsAnsweredOf(worktree: string, directory: string, before: ((text: string) => string) | undefined, answered: readonly ModelAnswered[]): Promise<(text: string) => string> {
    const workflow = await this.workflowOf(worktree, directory, await worktreeHead(worktree));
    const models = modelsChosen(answered, workflow, (stage) => this.stageModels.get(stage), (stage) => this.stageRanges.get(stage));
    if ("refused" in models) throw new Error(models.refused);
    const apply = (text: string): string => {
      const written = modelsWritten(text, models.chosen);
      if ("refused" in written) throw new Error(written.refused);
      return written.text;
    };
    const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
    apply(before === undefined ? text : before(text));
    return (now) => apply(before === undefined ? now : before(now));
  }

  /** The stages' models in force without a work item's `Models` row, from the person's defaults and ranges and the work item's `workflow`, the stages open to the judgment's choice of a model, and the record of the models the stages of the repository whose main checkout is `repo` ran on, from the ledger and the record of the work items that cleared, as the judgment of a route is given them (`stages-before-build.ts#routeStage`). */
  routeModelsOf(repo: string, workflow: Workflow | null): RouteModels {
    const ranges = (stage: StageName): StageRange | null => this.stageRanges.get(stage);
    return { stages: stagesInForce(workflow, new Map(), (stage) => this.stageModels.get(stage), ranges), open: stagesOpen(ranges, workflow), ...modelRecord(this.ledger.ofRepository(repo), this.outcomes.ofRepository(repo)) };
  }

  /**
   * The rewrite of a work item's routing a person's answer to the route
   * question of the batch owes, or undefined where it owes none, as
   * `word-taken.ts#routeRewrite` decides it from the routing of the directory
   * as its worktree holds it, read only for an answer that names a route. It
   * throws that decision's refusal, so a routing that refuses the route
   * throws before anything is written.
   */
  reroutingOf(directory: string, label: string, day: string): ((text: string) => string) | undefined {
    const owed = routeRewrite(label, () => repositoryFileText(join(directory, ROUTING_FILE)) ?? "", day);
    if ("refused" in owed) throw new Error(owed.refused);
    return owed.rewrite ?? undefined;
  }

  /** The stages with the person's default and range of each and its model in the Owl Chain's workflow, as a client is sent them. */
  stageModelsNow(): StageModels {
    return stageModelsOf(this.stageModels, this.workflowNow(), (stage) => this.stageRanges.get(stage));
  }
}
