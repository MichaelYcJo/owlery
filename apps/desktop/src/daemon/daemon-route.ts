// The route, one subject of the daemon: the person's change of a work
// item's route in its view and its commit, the models a routing names and
// the person's default model and range of each stage, and what the chain
// command asks and keeps of a route. The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`RouteUses`). It keeps no state of its
// own: the failed tries of its commits, which the pass over the person's
// words reads too, are the root's (`RouteUses.routeTries`).
import type { WebSocket } from "ws";
import { readdirSync, rmdirSync, rmSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { MODEL_CHOICES, MODEL_WORDS, type ModelChoice, type StageModels, type StageName } from "../shared/stage-models";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { PaneStage, WordOwed } from "../shared/protocol-work-item";
import { JUDGED_LABEL, ROUTE_OPTIONS, isRouteChoice } from "../shared/protocol-route";
import { ROLE_STAGES } from "../shared/protocol-roles";
import type { BatchItem } from "../shared/batch";
import { type BatchRoute, changedInView, dayOf, rerouted, routeChoiceOf, viewWords } from "./chain/routing";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
import { ROUTE_CHANGE_SUBJECT, ROUTING_TRAILER } from "./chain/record-names";
import { NO_BRANCH_TO_WRITE, type WordSubject } from "./daemon-word";
import { realPathOf } from "./daemon-folders";
import { cutText } from "./daemon-text";
import { ROUTING_FILE, workItemDirectories, workItemDirectory } from "./decision-record";
import type { DecisionRecord } from "./decision-record-text";
import { type RouteRows, chosenModels, routeRows, withModels } from "./routing-declaration";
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
import { type WordTries, owedWaits, triedAgain, tryHeld } from "./word-tries";

/**
 * Whether two readings of a routing hold the same route, as the work item's
 * view tells a change that changes nothing: the same `Review`, `Inspection`
 * and `Destination` rows, the same `Merge` row where the run opens the pull
 * request, and either no `route` block in both or, in both, a block that
 * waits for the orchestrator's judgment. A judged block is never the same
 * as the one a change to a route left to the orchestrator writes, which
 * asks the judgment again. A routing that does not read holds no route.
 */
function sameRoute(before: RouteRows | null, after: RouteRows | null): boolean {
  if (before === null || after === null) return false;
  const left = (rows: RouteRows): "none" | "unjudged" | "judged" => (rows.left === null ? "none" : rows.left.judged === null ? "unjudged" : "judged");
  return before.review === after.review && before.inspection === after.inspection && before.destination === after.destination && (before.destination !== OPEN_PULL_REQUEST || before.merge === after.merge) && left(before) !== "judged" && left(before) === left(after);
}

/** Why the writer of a route's rows refused the person's change of a work item's route in its view (`chain/routing.ts#changedInView`), for the work item's directory in its worktree, with the writer's reason. */
function cannotTakeSays(worktree: string, directory: string, error: unknown): string {
  return `${relative(worktree, directory)}/${ROUTING_FILE} cannot take the change: ${(error instanceof Error ? error.message : String(error)).replace(/[.\s]+$/u, "")}.`;
}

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

  /** Stores the person's answer in a Claude Code pane as the work item's route (`daemon.ts#Daemon.routeKept`). */
  routeKept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply {
    const held = this.routedItem(line.folder);
    if ("refused" in held) return held.refused;
    const choice = { route: line.route, destination: line.destination };
    if (!isRouteChoice(choice)) return { is: "refused", why: `${JSON.stringify(choice)} names no route of a work item, so no route is kept.` };
    if (choice.destination === "merge") return { is: "refused", why: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." };
    const stored = held.item.route;
    if (stored !== null) return { is: "refused", why: `The work item's route stands: "${ROUTE_OPTIONS.find(({ value }) => value === stored.route)?.label ?? stored.route}". The person changes it with "Route…" in the work item's menu.` };
    if (!this.store.answerRoute(held.item.id, choice, "pane")) return { is: "refused", why: `${JSON.stringify(choice)} names no route of a work item, so no route is kept.` };
    this.broadcastInbox();
    return this.routeAsked(line.folder);
  }

  /**
   * Takes the person's change of a work item's route in its view
   * (`ClientMessage` `changeRoute`): it checks the change, stores the choice
   * as the work item's route with the grounds as the change no commit holds
   * yet (`RepositoryStore#setRoute`), and answers with the work item. It
   * throws, with nothing stored and no file written, the first of these that
   * holds: a message of another shape or a choice that names no route
   * (`isRouteChoice`); grounds that are empty once their ends are trimmed; a
   * work item the daemon does not keep; an archived one; one with no branch
   * yet (`NO_BRANCH_TO_WRITE`); one whose repository is not on the Owl Chain
   * (`records-place.ts#onOwlChain`); one whose stored pull request merged;
   * the direct route where a directory of the worktree's records names the
   * branch; two directories of them that name the branch, named as
   * `daemon-chain-start.ts#ChainStartSubject.whyNoChain` names them, since neither is the change's to write; a
   * record that holds an open question of the batch that sets the
   * route, which the person answers in the batch; a routing in the worktree
   * the writer refuses (`chain/routing.ts#changedInView`), with the writer's
   * reason; a choice that changes nothing, which is one whose rows, `route`
   * block and destination the routing holds already where a directory stands,
   * with the merge granted in the stored route where the choice is the merge
   * and not granted where it is not, since the merge reads the stored answer
   * alone, and the stored route where no directory stands; and a merge into a base `mergesInto`
   * refuses, read from the work item's stored base (`daemon-repositories.ts#RepositoriesSubject.mergeBase`). The
   * grounds are kept trimmed and cut at the length the lists carry.
   */
  private async changeRoute(message: { workItemId: unknown; route: unknown; grounds: unknown }): Promise<Held> {
    const { workItemId, route, grounds } = message;
    if (typeof workItemId !== "number" || !isRouteChoice(route)) throw new Error(`${JSON.stringify(route)} names no route of a work item, so the route was not changed.`);
    const said = typeof grounds === "string" ? cutText(grounds.trim()) : "";
    if (said === "") throw new Error("Say why the route changes.");
    const asked = this.store.workItem(workItemId);
    if (!asked) throw new Error(`no work item ${String(workItemId)}`);
    const { item, repository } = asked;
    if (item.archivedAt !== null) throw new Error(`Work item ${String(item.id)} is archived. Restore it to change its route.`);
    if (item.branch === null) throw new Error(NO_BRANCH_TO_WRITE);
    if (!onOwlChain(repository.folder)) throw new Error("The repository is not on the Owl Chain, so the work item has no route to change.");
    if (item.pullRequest?.state === "merged") throw new Error(`The work item's pull request #${String(item.pullRequest.number)} merged, so no step of its route is left to run.`);
    const named = workItemDirectories(item.worktree, item.branch);
    const [standing] = named;
    if (route.route === "direct" && standing !== undefined) throw new Error(`The work item's records stand in ${relative(item.worktree, standing)}, and the direct route makes none, so Owlery does not change it to the direct route.`);
    if (named.length > 1) throw new Error(`Two directories of the worktree's records name the branch ${item.branch}: ${named.map((each) => relative(item.worktree, each)).join(" and ")}. Owlery cannot tell which is the work item's, so it does not change its route.`);
    const directory = workItemDirectory(item.worktree, item.branch);
    const record = this.batchItemOf(asked).record;
    if ((record?.questions ?? []).some((question) => question.sets === "route" && question.asked === "batch" && question.state.is === "open")) throw new Error("The work item's batch asks its route. Answer it there.");
    const already = route.route === "direct" || route.destination === null ? `The work item's route is already "${ROUTE_OPTIONS.find(({ value }) => value === route.route)?.label ?? route.route}".` : `The work item's route is already ${viewWords({ route: route.route, destination: route.destination })}.`;
    if (directory !== null && route.route !== "direct" && route.destination !== null) {
      const choice = { route: route.route, destination: route.destination };
      const text = repositoryFileText(join(directory, ROUTING_FILE)) ?? "";
      let written: string;
      try {
        written = changedInView(text, choice, said, dayOf((this.options.now ?? Date.now)()));
      } catch (error) {
        throw new Error(cannotTakeSays(item.worktree, directory, error));
      }
      // The merge reads the stored answer alone, so a choice that grants or withdraws it changes something where the routing's rows say the same.
      if (sameRoute(routeRows(text), routeRows(written)) && (item.route?.destination === "merge") === (route.destination === "merge")) throw new Error(already);
    } else if (item.route !== null && item.route.route === route.route && item.route.destination === route.destination) {
      throw new Error(already);
    }
    if (route.destination === "merge") await this.mergeBase(repository.folder, item.baseBranch, null);
    // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
    const stored = this.store.setRoute(item.id, route, said);
    if (!stored) throw new Error(`no work item ${String(workItemId)}`);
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
   * The commit of `commitRouteChange`, in the worktree's turn. It does
   * nothing, and the change stays stored, where none is owed, where the
   * daemon's close began, and where nothing runs in the work item
   * (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). Where the work item's pull request merged before the try,
   * which a change stored before the merge meets, no step of the route is
   * left to run, as `changeRoute` refuses at the message: it commits nothing,
   * drops the change and starts no chain. A merge the watch stores while the
   * try's commit runs leaves that commit standing, and `daemon-chain-start.ts#ChainStartSubject.resumeChain` starts
   * no chain on it. It commits nothing, and the change waits for what runs,
   * where a session of the work item works (`daemon-work-items.ts#WorkItemsSubject.works`), where a pane's stage
   * or a gate of the worktree stands (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`), and, where `inChain`
   * is false, where the work item's chain runs. It writes nothing, and the
   * change waits as a failed try with the reason (`routeOwedOf`), where git
   * gives a reason the worktree takes no commit
   * (`worktree-stands.ts#whyNoCommit`), where the writer refuses the routing as
   * the worktree holds it, and where two directories of the worktree's records
   * name the branch, which a directory written after the change was stored
   * makes. Otherwise, where a directory names the branch, it writes
   * `routing.md` through `chain/routing.ts#changedInView` from the file as the
   * worktree holds it, so an edit of it no commit holds stays under the change,
   * and commits that file alone (`worktree-stands.ts#commitPaths`) with the
   * subject `ROUTE_CHANGE_SUBJECT` and the trailer `IADD-Routing:` that names
   * the directory, under the daemon's bounds of a commit. Where no directory
   * names the branch and the route makes records, it declares the directory
   * with the new answer, said given in the work item's view, and its
   * grounds (`stages-before-build.ts#declaredDirectory`). The direct route with
   * no directory writes nothing. Where the commit fails, the close's end of it
   * among the causes, the worktree's `routing.md` is written back as it
   * stood before the write, or taken out with the directory the declaration
   * made, and with no other, so the worktree holds no routing that no commit holds; the try
   * then fails with git's reason, and the next is due after the growing
   * wait of the words' tries (`word-tries.ts#triedAgain`), kept apart from theirs, and the log says why
   * where the reason is another than the last failed try's. A commit the
   * close ended is no failed try, and the next daemon finds the change in
   * the store. Each commit clears the change (`RepositoryStore#routeWritten`),
   * which a later change, stored while this one was committed, outlives.
   */
  private async routeCommitted(id: number, inChain: boolean): Promise<boolean> {
    const held = this.store.workItem(id);
    const change = held?.item.routeChange ?? null;
    if (!held || change === null) {
      this.routeTries.delete(id);
      return false;
    }
    if (this.ending.signal.aborted || this.whyNoRun(id) !== null) return false;
    const { item } = held;
    // A pull request that merged leaves no step of the route to run, as `changeRoute` refuses at the message: the change is dropped uncommitted, and no chain starts.
    if (item.pullRequest?.state === "merged") {
      this.routeTries.delete(id);
      this.routeHeld.delete(id);
      this.store.routeWritten(id, change.at);
      return false;
    }
    const { worktree, branch, route } = item;
    // `changeRoute` stores a route of a work item with a branch, and nothing takes either away.
    if (branch === null || route === null) return false;
    if (tryHeld("route", { chain: !inChain && this.chains.has(id), works: this.works(id), paneStage: this.paneStageOf(item) })) {
      this.routeHeld.add(id);
      return false;
    }
    const directory = workItemDirectory(worktree, branch);
    const failed = (said: string): false => {
      const tried = this.routeTries.get(id);
      if (said !== tried?.said) console.error(`the person's change of work item ${String(id)}'s route was not committed: ${said}`);
      this.routeTries.set(id, triedAgain(tried, { said, now: Date.now(), retryMs: this.options.wordRetryMs, text: this.routingTextOf(held) ?? "", head: this.branches.get(id)?.head ?? null }));
      return false;
    };
    const why = await whyNoCommit(worktree, branch);
    if (why !== null) return failed(why);
    // The direct route makes no records, so a change to it writes nothing.
    const choice = route.route !== "direct" && route.destination !== null ? { route: route.route, destination: route.destination } : null;
    try {
      if (directory !== null && choice !== null) {
        const file = join(directory, ROUTING_FILE);
        let before: string | null;
        let text: string;
        try {
          before = repositoryFileText(file);
          text = changedInView(before ?? "", choice, change.grounds, dayOf(change.at));
        } catch (error) {
          return failed(cannotTakeSays(worktree, directory, error));
        }
        writeRecordFile(worktree, file, text);
        try {
          await commitPaths(worktree, branch, [relative(worktree, file)], ROUTE_CHANGE_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds());
        } catch (error) {
          // The worktree holds no routing that no commit holds, so no stage meets the change before its commit.
          if (before !== null) writeRecordFile(worktree, file, before);
          throw error;
        }
      } else if (directory === null && choice !== null) {
        // Two directories that name the branch are no missing directory, and nothing of theirs is the declaration's to take back.
        if (workItemDirectories(worktree, branch).length > 0) return failed(`two directories of the worktree's records name the branch ${branch}`);
        try {
          await declaredDirectory(worktree, branch, (this.options.now ?? Date.now)(), undefined, null, this.commitBounds(), { ...choice, answered: dayOf(change.at), in: "view" }, new Map(), change.grounds);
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

  /**
   * What the commit of the person's change of the work item's route in its
   * view waits for, as the lists carry it (`WorkItem.routeOwed`): a session
   * where a stage of its chain runs, a session of it works, a pane's stage
   * stands or the worktree's broad gate runs or waits for its turn; the last
   * failed try's reason where one failed; and null before the first try has
   * failed, as `word-tries.ts#owedWaits` gives it for a change of the route,
   * and null where no change is owed and where it is archived.
   */
  routeOwedOf(item: Held["item"]): WordOwed | null {
    if (item.archivedAt !== null || item.routeChange === null) return null;
    return owedWaits("route", { chain: this.chains.has(item.id), works: this.works(item.id), paneStage: this.paneStageOf(item) }, this.routeTries.get(item.id));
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
