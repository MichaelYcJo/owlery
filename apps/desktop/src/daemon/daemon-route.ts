// The route, one subject of the daemon: the person's change of a work
// item's route in its view and its commit, the models a routing names and
// the person's default model and range of each stage, and what the chain
// command asks and keeps of a route. The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`RouteUses`). It keeps no state of its
// own: the failed tries of its commits, which the pass over the person's
// words reads too, are the root's (`RouteUses.routeTries`). What the
// person's change of the route decides from what it reads stands in
// `route-change.ts`; the subject reads, writes, commits and answers, in the
// order each method's docstring gives.
import type { WebSocket } from "ws";
import { readdirSync, rmdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type StageModels, type StageName } from "../shared/stage-models";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import { JUDGED_LABEL } from "../shared/protocol-route";
import { ROLE_STAGES } from "../shared/protocol-roles";
import type { BatchItem } from "../shared/batch";
import { type BatchRoute, dayOf, rerouted, routeChoiceOf } from "./chain/routing";
import type { WordSubject } from "./daemon-word";
import { realPathOf } from "./daemon-folders";
import { ROUTING_FILE, workItemDirectories, workItemDirectory } from "./decision-record";
import type { DecisionRecord } from "./decision-record-text";
import { chosenModels, routeRows, withModels } from "./routing-declaration";
import type { Ledger } from "./ledger";
import type { ModelOutcomes } from "./model-outcomes";
import { onOwlChain } from "./records-place";
import { writeRecordFile } from "./record-writer";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { type RouteModels, type StageModelsStore, modelFor, modelRecord, stageModelsOf, stagesInForce } from "./stage-models";
import { type StageRangesStore, stageChangeOf } from "./stage-ranges";
import { stagesOpen } from "./judged-models";
import type { StageRange } from "../shared/stage-ranges";
import { declaredDirectory } from "./stages-before-build";
import type { RouteLine, RouteReply } from "./turn-socket";
import { type Workflow, holdsStage, stageFor } from "./workflow";
import type { WorkflowReader } from "./workflow-choice";
import { type CommitBounds, commitPaths, whyNoCommit } from "./worktree-stands";
import { worktreeHead } from "./commit-reads";
import { type WordTries, triedAgain } from "./word-tries";
import { changeTaken, commitPlan, commitTurn, noRouteKeptSays, paneAnswerTaken, routeOwed } from "./route-change";

/** The options of the daemon the route reads, each as `daemon.ts#DaemonOptions` states it. */
export interface RouteOptions {
  now?: () => number;
  wordRetryMs?: number;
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
  /** The work items a try of the pass to commit their change of the route runs for, by their ids. */
  routeRunning: Set<number>;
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
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Starts again a chain that rests in the state given, `parked` where none is given. */
  resumeChain: (workItemId: number, from?: "parked" | "rested") => Promise<void>;
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: (workItemId: number) => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Whether a live pane of the work item says it is working, or a headless session of it is working. */
  works: (workItemId: number) => boolean;
  /** The stage a pane's session runs in the work item, or null. */
  paneStageOf: (item: Held["item"]) => PaneStage | null;
  /** A work item as its request's batch reads it, from the record in its worktree, with that record. */
  batchItemOf: (held: Held) => BatchItem & { record: DecisionRecord | null };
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
  inWorktree: WordSubject["inWorktree"];
}

export class RouteSubject {
  private readonly store: RepositoryStore;
  private readonly stageModels: StageModelsStore;
  private readonly stageRanges: StageRangesStore;
  private readonly ledger: Pick<Ledger, "ofRepository">;
  private readonly outcomes: Pick<ModelOutcomes, "ofRepository">;
  private readonly routeTries: Map<number, WordTries>;
  private readonly routeHeld: Set<number>;
  private readonly routeRunning: Set<number>;
  private readonly chains: ReadonlyMap<number, unknown>;
  private readonly branches: ReadonlyMap<number, { head: string }>;
  private readonly ending: { readonly signal: AbortSignal };
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly queueChange: (step: () => Promise<void>) => Promise<void>;
  private readonly resumeChain: RouteUses["resumeChain"];
  private readonly readBranchNow: (workItemId: number) => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly works: (workItemId: number) => boolean;
  private readonly paneStageOf: RouteUses["paneStageOf"];
  private readonly batchItemOf: RouteUses["batchItemOf"];
  private readonly mergeBase: RouteUses["mergeBase"];
  private readonly commitBounds: () => CommitBounds;
  private readonly workflowNow: () => Workflow | null;
  private readonly workflowOf: WorkflowReader;
  private readonly armWordPass: RouteUses["armWordPass"];
  private readonly inWorktree: RouteUses["inWorktree"];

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
    this.batchItemOf = uses.batchItemOf;
    this.mergeBase = uses.mergeBase;
    this.commitBounds = uses.commitBounds;
    this.workflowNow = uses.workflowNow;
    this.workflowOf = uses.workflowOf;
    this.armWordPass = uses.armWordPass;
    this.inWorktree = uses.inWorktree;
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
        await this.commitRouteChange(held, false);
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
    const stored = held.item.route;
    return { is: "route", stands: stored === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), in: stored.in ?? "form" } };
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
    const taken = changeTaken(message, {
      workItem: (id) => this.store.workItem(id),
      onOwlChain,
      directories: workItemDirectories,
      directory: workItemDirectory,
      record: (held) => this.batchItemOf(held).record,
      fileText: repositoryFileText,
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

  /**
   * Commits the person's change of the work item's route that no commit
   * holds yet (`StoredWorkItem.routeChange`), in the worktree's turn
   * (`daemon-word.ts#WordSubject.inWorktree`, `routeCommitted`), and answers whether it made a commit.
   * It is called at the message (`changeRoute`), by the pass over the owed
   * words (`tryRoute`) and, with `inChain`, by the work item's chain at the
   * top of each turn (`daemon-chain-run.ts#ChainRunSubject.runChain`). After a commit it reads the branch again
   * (`daemon-reads.ts#ReadsSubject.readBranchNow`) and sends every client the lists once that read has
   * ended, and after one made outside the chain's run it starts again a
   * chain that rests `rested` at the end of its route (`Chain.atEnd`,
   * `daemon-chain-start.ts#ChainStartSubject.resumeChain`) and whose pull request has not merged, so a route that
   * adds stages runs them, and so does an inspection the commit owes again.
   * A chain that rests before the build,
   * after a frame or while another work item of its request holds it rests
   * on: the change is no sign that what it waits for has come. It
   * arms or stops the pass, and sends every client the lists where it made
   * no commit and the work item's `routeOwed` changed, and once the read
   * after a commit has ended. It throws nothing: a
   * failure is a try that failed, which `routeOwed` says.
   */
  async commitRouteChange({ item: asked }: Held, inChain: boolean): Promise<boolean> {
    const id = asked.id;
    // Nothing is owed, so no turn of the worktree is taken, as at each turn of a chain where the person changed nothing.
    if ((this.store.workItem(id)?.item.routeChange ?? null) === null) return false;
    const before = JSON.stringify(this.routeOwedOf(asked));
    let committed = false;
    try {
      committed = await this.inWorktree(asked.worktree, () => this.routeCommitted(id, inChain));
    } catch (error) {
      console.error(`the person's change of work item ${String(id)}'s route was not committed: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.armWordPass();
    if (this.closed) return committed;
    const now = this.store.workItem(id);
    if (!committed && now !== undefined && JSON.stringify(this.routeOwedOf(now.item)) !== before) this.broadcastInbox();
    if (committed) {
      // The lists wait for the read of the branch: until it ends, the reading holds the old head's route, which they would show over the person's answer.
      this.readBranchNow(id);
      // A chain in any other state than `rested` at the end of its route, or one whose pull request merged, is left as it stands (`daemon-chain-start.ts#ChainStartSubject.resumeChain`).
      if (!inChain) void this.queueChange(() => this.resumeChain(id, "rested"));
    }
    return committed;
  }

  /**
   * The commit of `commitRouteChange`, in the worktree's turn. It reads the
   * work item from the store, and what `route-change.ts#commitTurn` asks
   * where that decision asks for it: whether the daemon's close began, why
   * nothing runs in the work item (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), and what runs in it, its chain,
   * a session of it that works (`daemon-work-items.ts#WorkItemsSubject.works`), and a pane's stage or a gate of the
   * worktree (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`). Where no change is owed it forgets the failed
   * tries; where the decision leaves the change it does nothing; where the
   * pull request merged it drops the change uncommitted, and no chain starts,
   * while a merge the watch stores while the try's commit runs leaves that
   * commit standing, and `daemon-chain-start.ts#ChainStartSubject.resumeChain` starts no chain on it; and where what
   * runs holds the change, it marks it held. Otherwise it reads the work
   * item's directory, then awaits git's reason the worktree takes no commit
   * (`worktree-stands.ts#whyNoCommit`), and only after that reads what
   * `route-change.ts#commitPlan` asks of the worktree. Where the plan fails,
   * the change waits as a failed try with the reason (`routeOwedOf`). Where
   * it writes, it writes `routing.md` and commits that file alone
   * (`worktree-stands.ts#commitPaths`) with the plan's subject and trailer,
   * under the daemon's bounds of a commit; where it declares, it declares the
   * directory (`stages-before-build.ts#declaredDirectory`); and the direct
   * route writes nothing. Where the commit fails, the close's end of it among
   * the causes, the worktree's `routing.md` is written back as it stood
   * before the write, or taken out with the directory the declaration made,
   * and with no other, so the worktree holds no routing that no commit holds;
   * the try then fails with git's reason, and the next is due after the
   * growing wait of the words' tries (`word-tries.ts#triedAgain`), kept apart from theirs, and the log says why
   * where the reason is another than the last failed try's. A commit the
   * close ended is no failed try, and the next daemon finds the change in
   * the store. Each commit clears the change (`RepositoryStore#routeWritten`),
   * which a later change, stored while this one was committed, outlives.
   */
  private async routeCommitted(id: number, inChain: boolean): Promise<boolean> {
    const turn = commitTurn(
      {
        held: this.store.workItem(id),
        closing: () => this.ending.signal.aborted,
        whyNoRun: () => this.whyNoRun(id),
        runs: (item) => ({ chain: this.chains.has(id), works: this.works(id), paneStage: this.paneStageOf(item) }),
      },
      inChain,
    );
    if (turn.is === "owed-none") {
      this.routeTries.delete(id);
      return false;
    }
    if (turn.is === "left") return false;
    if (turn.is === "dropped") {
      this.routeTries.delete(id);
      this.routeHeld.delete(id);
      this.store.routeWritten(id, turn.at);
      return false;
    }
    if (turn.is === "held") {
      this.routeHeld.add(id);
      return false;
    }
    const { held, branch, route, change } = turn;
    const { worktree } = held.item;
    const directory = workItemDirectory(worktree, branch);
    const failed = (said: string): false => {
      const tried = this.routeTries.get(id);
      if (said !== tried?.said) console.error(`the person's change of work item ${String(id)}'s route was not committed: ${said}`);
      this.routeTries.set(id, triedAgain(tried, { said, now: Date.now(), retryMs: this.options.wordRetryMs, text: this.routingTextOf(held) ?? "", head: this.branches.get(id)?.head ?? null }));
      return false;
    };
    const why = await whyNoCommit(worktree, branch);
    try {
      const plan = commitPlan({ worktree, branch, route }, change, directory, why, { fileText: repositoryFileText, directories: () => workItemDirectories(worktree, branch) });
      if (plan.is === "failed") return failed(plan.said);
      if (plan.is === "write") {
        writeRecordFile(worktree, plan.file, plan.text);
        try {
          await commitPaths(worktree, branch, [plan.path], plan.subject, [plan.trailer], this.commitBounds());
        } catch (error) {
          // The worktree holds no routing that no commit holds, so no stage meets the change before its commit.
          if (plan.before !== null) writeRecordFile(worktree, plan.file, plan.before);
          throw error;
        }
      } else if (plan.is === "declare") {
        try {
          await declaredDirectory(worktree, branch, (this.options.now ?? Date.now)(), undefined, null, this.commitBounds(), plan.answer, new Map(), plan.grounds);
        } catch (error) {
          // No directory named the branch before the declaration, so each that names it now is the declaration's, and holds its routing alone, which no commit holds.
          for (const made of workItemDirectories(worktree, branch)) {
            rmSync(join(made, ROUTING_FILE), { force: true });
            if (readdirSync(made).length === 0) rmdirSync(made);
          }
          throw error;
        }
      }
    } catch (error) {
      // The close ended it, and the next daemon finds the change in the store.
      if (this.ending.signal.aborted) return false;
      return failed(error instanceof Error ? error.message : String(error));
    }
    this.routeTries.delete(id);
    this.routeHeld.delete(id);
    this.store.routeWritten(id, change.at);
    return true;
  }

  /** What the commit of the person's change of the work item's route in its view waits for, as the lists carry it (`WorkItem.routeOwed`, `route-change.ts#routeOwed`), with what runs in the work item read only where a change is owed. */
  routeOwedOf(item: Held["item"]): WordOwed | null {
    return routeOwed(item, () => ({ chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item) }), this.routeTries.get(item.id));
  }

  /** The text of the `routing.md` of the work item's directory as its worktree holds it, or null where it has no directory of its own, no routing, or one that cannot be read. */
  routingTextOf({ item }: Held): string | null {
    const directory = workItemDirectory(item.worktree, item.branch);
    try {
      return directory === null ? null : repositoryFileText(join(directory, ROUTING_FILE));
    } catch {
      return null;
    }
  }

  /** Has the pass's try of the work item's change of the route made (`commitRouteChange`), where none runs for it: it takes the worktree's turn before a try of the record's words the same turn of the pass asks for. */
  tryRoute(held: Held): void {
    const { id } = held.item;
    if (this.routeRunning.has(id)) return;
    this.routeRunning.add(id);
    void this.commitRouteChange(held, false).finally(() => this.routeRunning.delete(id));
  }

  /**
   * The rewrite of a work item's routing the person's answers to the
   * questions of a model owe (`chain/routing.ts#modelQuestions`), after the
   * rewrite `before` the route's answer owes where it owes one. Each answer is
   * an option's label, read back to its model through `MODEL_WORDS`. The
   * routing's choice, as the route's answer leaves it, takes each answered
   * stage on the answer's model where that differs from the model the stage
   * runs on without a row, the person's default or the model of the stage in
   * the work item's workflow, read as the worktree's head holds it, inside
   * the person's range (`stage-models.ts#modelFor`), and leaves the stage out where it is that
   * model, so the row holds only what the person moved
   * (`routing-declaration.ts#withModels`). It reads the routing of the
   * directory as its worktree holds it and rewrites it once here, so a
   * routing whose `Models` row does not read throws its sentence before
   * anything is written, and so does one that declares no route, and a
   * workflow that does not read throws its refusal's sentence.
   */
  async modelsAnsweredOf(worktree: string, directory: string, before: ((text: string) => string) | undefined, answered: readonly { stage: StageName; label: string }[]): Promise<(text: string) => string> {
    const workflow = await this.workflowOf(worktree, directory, await worktreeHead(worktree));
    const chosen = answered.map(({ stage, label }) => {
      const model = MODEL_CHOICES.find((choice) => MODEL_WORDS[choice] === label);
      const pair = ROLE_STAGES.find((each) => each.stage === stage);
      if (model === undefined || pair === undefined) throw new Error(`The answer ${label} names no model a stage runs on: ${MODEL_CHOICES.map((choice) => MODEL_WORDS[choice]).join(", ")}.`);
      // A stage the work item's skeleton does not run has no model in its workflow, and a choice of one reads as before and changes no launch (`stage-models.ts#stagesInForce`).
      const fallback = modelFor(workflow === null || !holdsStage(workflow, pair) ? { model: null } : stageFor(workflow, pair), null, this.stageModels.get(stage), this.stageRanges.get(stage)).model;
      return { stage, model, kept: model === fallback };
    });
    const apply = (text: string): string => {
      const rows = routeRows(text);
      if (rows === null) throw new Error("The routing declares no route, so no model of a stage is written into it.");
      const choice = new Map(chosenModels(rows.models));
      for (const { stage, model, kept } of chosen) {
        if (kept) choice.delete(stage);
        else choice.set(stage, model);
      }
      return withModels(text, choice);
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
   * question of the batch owes, or undefined where it owes none: where the
   * routing's rows hold the route the answer names, whether or not a `route`
   * block stands. The answer then takes the orchestrator's judgment as
   * given, and the block stays with it, so a judgment of the inspection
   * alone or of direct made with nothing built is made again on the built
   * diff, and a judged direct leaves the step of the person's look there
   * (`frame/plan.md` *Alternatives considered* row 5h). An answer that names
   * another route is the person stepping in, and the rewrite takes the
   * block out, and the `Models` row's models its `applies:` lines named
   * (`chain/routing.ts#rerouted`). It reads the routing of the directory as its
   * worktree holds it and rewrites it once here, so a routing that refuses
   * the route throws before anything is written. The answer is read back to
   * its route through the route's words of
   * `shared/protocol-route.ts#JUDGED_LABEL`, the words the route question's
   * options carry (`chain/routing.ts#routeQuestion`), and it throws where the
   * answer names none of them.
   */
  reroutingOf(directory: string, label: string, day: string): ((text: string) => string) | undefined {
    const chosen = (Object.keys(JUDGED_LABEL) as BatchRoute[]).find((route) => JUDGED_LABEL[route] === label);
    if (chosen === undefined) throw new Error(`The answer ${label} names no route the batch rewrites a routing to: ${Object.values(JUDGED_LABEL).join(", ")}.`);
    const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
    const rows = routeRows(text);
    if (rows !== null && routeChoiceOf(rows).route === chosen) return undefined;
    rerouted(text, chosen, day);
    return (now) => rerouted(now, chosen, day);
  }

  /** The stages with the person's default and range of each and its model in the Owl Chain's workflow, as a client is sent them. */
  stageModelsNow(): StageModels {
    return stageModelsOf(this.stageModels, this.workflowNow(), (stage) => this.stageRanges.get(stage));
  }
}
