// The chain's run, one subject of the daemon: the loop over the steps a work
// item's records owe, from a chain's start until it rests, and each stage it
// runs: the frame, the build, a round, a fix pass, the orchestrator's
// judgments, weighings, settlements and rulings, and the inspection. One stage's session and its
// commit stand in `daemon-chain-stage.ts`, the broad gate in
// `daemon-gate.ts`, and what each judgment writes into the record of
// decisions and its commit in `judgment-records.ts`, the act that records one in `record-judgment.ts`, and
// the search for one an earlier run left uncommitted in `judgment-left.ts`,
// and for a ruling in `chain/inspector-ruling.ts` and `daemon-ruling.ts`, which runs one. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it reads that other subjects share and the acts of
// other subjects it calls (`ChainRunUses`). What it alone reads and writes
// stands here.
import { existsSync } from "node:fs";
import { basename, join, relative } from "node:path";
import type { Chain } from "../shared/protocol-chain";
import type { CommitBounds } from "./bounded-git";
import { buildStage, fixPassStage, recordBuild, recordFixPass, recordRound, roundStage } from "./build-stages";
import { commentsRound, commentsStage, recordComments } from "./comment-stages";
import { type Ask, passFails, undecidedAsk } from "./chain/answers";
import { ORCHESTRATOR, convergenceOf, convergencePrompt, foldOf, foldPrompt, type OrchestratorRoute, routeHistory, routeJudgmentOf } from "./chain/judgments";
import { INSPECTOR } from "./chain/prompts";
import { dayOf, type RouteAnswer } from "./chain/routing";
import { ROUTING_TRAILER } from "./chain/record-names";
import { ChainStop, StageStopped, chainStoppedSays, withheldSays } from "./chain/says";
import { costed, costsPrompt } from "./chain/put-off-costs";
import { settledWhole, settlementOf, settlementOffers, settlementPrompt, settlementSplit, settlementWhy, workItemCost } from "./chain/settlement";
import { type ChainBase, baseOf, recordedBase, roundBase, standingOf } from "./chain/standing";
import { type RoundBounds, roundBounds, rulingsCeiling, settledBefore } from "./chain/part-bounds";
import { ROUNDS_CEILING, type Settled, type Standing, type Step, UNDECIDED_CEILING, type Fold, failedPass, inspectionBefore } from "./chain/step";
import { weighingOf, weighingPrompt, weighingSplit } from "./chain/should-weighing";
import { skeletonOf, stepUnder } from "./chain/skeletons";
import { OWL_CHAIN_SKELETON } from "../shared/protocol-skeletons";
import { type BaseReads, blobIdAt, fileAt, uncommittedPaths, worktreeHead } from "./commit-reads";
import { type CutActs, finishCut } from "./cut-commit";
import type { CutStageFilesSubject } from "./cut-stage-files";
import { type LeftGitActs, leftGitEnds } from "./left-git";
import { chainBranch } from "./daemon-chain-branch";
import { type Alone, fixPassAct, judgedAct, stepAct, turnOpens, turnStands, waitSays } from "./chain-turn";
import { type ChainStageSubject, OWLERY_DECIDES } from "./daemon-chain-stage";
import type { ReleasesSubject } from "./daemon-releases";
import type { PrerequisitesSubject } from "./daemon-prerequisites";
import { type ChainStartSubject, baseReads } from "./daemon-chain-start";
import type { GatePass, GateSubject } from "./daemon-gate";
import { configPathOf } from "./gate-checks";
import { failurePassRound, failurePassSays, failureStage, recordFailure } from "./gate-failure-stages";
import { handsOver } from "./chain/failed-gate";
import { runMergePass } from "./daemon-merge-pass";
import type { MachineSubject } from "./daemon-machine";
import type { PullRequestSubject } from "./daemon-pull-request";
import { type RulingActs, runOwedRuling, runRuling } from "./daemon-ruling";
import type { ReadsSubject } from "./daemon-reads";
import type { RecordSubject } from "./daemon-record";
import type { RouteSubject } from "./daemon-route";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import { RECORD_FILE, workItemDirectories, workItemDirectory } from "./decision-record";
import type { Ledger } from "./ledger";
import { INSPECTION_FILE } from "./inspection-records";
import { inspectionRowsStop } from "./memo-hold";
import { convergenceRecord, foldRecord, rulingRecord, unconvergedRecord } from "./judgment-records";
import { type JudgmentActs, closingFound, recordJudgment, recordSettlement, rulingFound } from "./record-judgment";
import type { Held, RepositoryStore } from "./repositories";
import type { Closing } from "./judgment-left";
import { roundMayResume } from "./session-resume";
import { smallChangeBoundAt } from "./small-change";
import { inspectionStage, recordVerdict } from "./stage-records";
import { type TakenBase, mergeBase } from "./take-base";
import { takenBackFolder } from "./taken-back-copies";
import { commitLeftRoute, commitRouteOwes, declaredDirectory, frameStage, recordFrame, recordNoBatch, recordRouteJudgment, reframeStage, routeStage, workItemsBeside } from "./stages-before-build";
import { standsAt, whyNoCommitFrom } from "./worktree-stands";
import { UsageHeld, pastHoldAfter } from "./usage-hold";

/** The options of the daemon the chain's run reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ChainRunOptions {
  now?: () => number;
  version?: string;
  runDir?: string;
  roundsCeiling?: number;
  undecidedCeiling?: number;
}

/** The state of the daemon the chain's run reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ChainRunUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, whose entries of a repository the judgment of a route reads, and those of the work item the settlement reads. */
  ledger: Pick<Ledger, "ofRepository" | "settled">;
  /** The work items whose chain is running, by their ids, each with the promise of its run's end. */
  chains: Map<number, Promise<void>>;
  /** The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as. */
  chainStaged: Set<number>;
  /** The chains that wait for a session of their work item, or an agent it started, to stop working, or for its worktree's setup command to end, each by the check that ends its wait. */
  idleWaits: Set<() => void>;
  /** Settled once the daemon closes. */
  closes: Promise<void>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the chain's run calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "whyNoRun" | "works">;
  route: Pick<RouteSubject, "commitForChain" | "routeModelsOf">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes" | "leftStep" | "withdrawn">;
  word: Pick<WordSubject, "inWorktree" | "commitName" | "commitWords">;
  machine: Pick<MachineSubject, "settleHold">;
  reads: Pick<ReadsSubject, "readBranchNow">;
  pullRequest: Pick<PullRequestSubject, "stage" | "scheduleWatch" | "handedFailure" | "mergedMeanwhile">;
  chainStart: Pick<ChainStartSubject, "chainSet" | "nameCopy" | "batchOwedBeforeBuild" | "batchHeld" | "startRequest">;
  /** Writes a decision into a work item's record (`daemon.ts#Daemon.decided`). */
  decided: RecordSubject["decided"];
  /** Asks the daemon whether it may exit, once nothing keeps it (`daemon-clients.ts#ClientsSubject.checkIdle`). */
  checkIdle: () => void;
  /** The bounds of every commit the daemon makes (`daemon.ts#Daemon.commitBounds`). */
  commitBounds: () => CommitBounds;
  /** The acts of the chain's stage the run calls (`daemon-chain-stage.ts#ChainStageSubject`). */
  chainStage: Pick<ChainStageSubject, "runStage" | "launchReads" | "skeletonAt" | "inspectorUnchanged" | "inspectorAccepted" | "chainCommit" | "placeOf" | "turnOf" | "pastHold">;
  /** Tells what a stage left that the daemon's end cut (`cut-stage-files.ts#CutStageFilesSubject.beforeStage`). */
  cutFiles: Pick<CutStageFilesSubject, "beforeCommits" | "beforeStage">;
  /** The release a work item belongs to, which the frame stage's prompt reads (`daemon-releases.ts#ReleasesSubject.releaseOf`). */
  releases: Pick<ReleasesSubject, "releaseOf">;
  /** Runs the broad gate of a work item's chain (`daemon-gate.ts#GateSubject.runGate`). */
  runGate: GateSubject["runGate"];
  /** What the hold of the work a build is built after owes (`daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`). */
  prerequisites: Pick<PrerequisitesSubject, "builtAfterAt">;
}

export class ChainRunSubject {
  private readonly store: ChainRunUses["store"];
  private readonly ledger: ChainRunUses["ledger"];
  private readonly chains: ChainRunUses["chains"];
  private readonly chainStaged: ChainRunUses["chainStaged"];
  private readonly idleWaits: ChainRunUses["idleWaits"];
  private readonly closes: ChainRunUses["closes"];
  private readonly isClosed: ChainRunUses["isClosed"];
  private readonly workItems: ChainRunUses["workItems"];
  private readonly route: ChainRunUses["route"];
  private readonly record: ChainRunUses["record"];
  private readonly word: ChainRunUses["word"];
  private readonly machine: ChainRunUses["machine"];
  private readonly reads: ChainRunUses["reads"];
  private readonly pullRequest: ChainRunUses["pullRequest"];
  private readonly chainStart: ChainRunUses["chainStart"];
  private readonly decided: ChainRunUses["decided"];
  private readonly checkIdle: ChainRunUses["checkIdle"];
  private readonly commitBounds: ChainRunUses["commitBounds"];
  private readonly runStage: ChainStageSubject["runStage"];
  private readonly launchReads: ChainStageSubject["launchReads"];
  private readonly skeletonAt: ChainStageSubject["skeletonAt"];
  private readonly inspectorUnchanged: ChainStageSubject["inspectorUnchanged"];
  private readonly inspectorAccepted: ChainStageSubject["inspectorAccepted"];
  private readonly chainCommit: ChainStageSubject["chainCommit"];
  private readonly placeOf: ChainStageSubject["placeOf"];
  private readonly turnOf: ChainStageSubject["turnOf"];
  private readonly pastHold: ChainStageSubject["pastHold"];
  private readonly runGate: ChainRunUses["runGate"];
  private readonly releases: ChainRunUses["releases"];
  private readonly cutFiles: ChainRunUses["cutFiles"];
  private readonly prerequisites: ChainRunUses["prerequisites"];
  // What a judgment is recorded with (`record-judgment.ts`).
  private readonly acts: JudgmentActs;
  // What a ruling is asked for and recorded with (`daemon-ruling.ts`).
  private readonly rulings: RulingActs;
  // What a git an earlier daemon left is waited for with (`left-git.ts`), and a stage's commit the daemon kept is finished with (`cut-commit.ts`).
  private readonly cutActs: CutActs & LeftGitActs;

  constructor(private readonly options: ChainRunOptions, uses: ChainRunUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.chains = uses.chains;
    this.chainStaged = uses.chainStaged;
    this.idleWaits = uses.idleWaits;
    this.closes = uses.closes;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.route = uses.route;
    this.record = uses.record;
    this.word = uses.word;
    this.machine = uses.machine;
    this.reads = uses.reads;
    this.pullRequest = uses.pullRequest;
    this.chainStart = uses.chainStart;
    this.decided = uses.decided;
    this.checkIdle = uses.checkIdle;
    this.commitBounds = uses.commitBounds;
    this.runStage = uses.chainStage.runStage.bind(uses.chainStage);
    this.launchReads = uses.chainStage.launchReads.bind(uses.chainStage);
    this.skeletonAt = uses.chainStage.skeletonAt.bind(uses.chainStage);
    this.inspectorUnchanged = uses.chainStage.inspectorUnchanged.bind(uses.chainStage);
    this.inspectorAccepted = uses.chainStage.inspectorAccepted.bind(uses.chainStage);
    this.chainCommit = uses.chainStage.chainCommit.bind(uses.chainStage);
    this.placeOf = uses.chainStage.placeOf.bind(uses.chainStage);
    this.turnOf = uses.chainStage.turnOf.bind(uses.chainStage);
    this.pastHold = uses.chainStage.pastHold;
    this.runGate = uses.runGate;
    this.releases = uses.releases;
    this.cutFiles = uses.cutFiles;
    this.prerequisites = uses.prerequisites;
    this.acts = { decided: this.decided, record: this.record, chainCommit: this.chainCommit };
    this.rulings = { runStage: this.runStage, judgment: this.acts };
    this.cutActs = { runDir: this.options.runDir, now: () => (this.options.now ?? Date.now)(), closed: this.isClosed, whyNoRun: (id) => this.workItems.whyNoRun(id), commitBounds: this.commitBounds, placeOf: this.placeOf, turnOf: this.turnOf, chainOf: (id) => this.store.workItem(id)?.item.chain, chainSet: (id, chain) => this.chainStart.chainSet(id, chain), readsRecord: (held) => this.readsRecord(held) };
  }

  /** Reads what a pass's commit says became of the person's reversals into the daemon's own copy of the record. */
  private readsRecord(held: Held): void {
    this.record.readRecord(held);
    this.record.flushTimes();
  }

  /** Whether the daemon closed (`ChainRunUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Settles once no session of the work item, and no agent that a pane's session started, works (`daemon-work-items.ts#WorkItemsSubject.works`) and its worktree's setup command no longer runs in its pane (`WorktreeSetup.state`), or the daemon closes, and calls `held` at each ask that finds the wait still held, the first ask among them: each change of a pane's state and the end of a setup end in `daemon-clients.ts#ClientsSubject.broadcastInbox`, and each change of a headless session in `daemon-role-sessions.ts#RoleSessionsSubject.headlessChanged`, and both ask every wait again. */
  private sessionsIdle(workItemId: number, held: () => void): Promise<void> {
    return new Promise<void>((resolve) => {
      const ask = (): void => {
        if (!this.closed && (this.workItems.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running")) {
          held();
          return;
        }
        this.idleWaits.delete(ask);
        resolve();
      };
      this.idleWaits.add(ask);
      void this.closes.then(ask);
      ask();
    });
  }

  /**
   * Runs a work item's chain from where its records stand until it rests.
   * What each turn does is decided in `chain-turn.ts`: whether the run ends,
   * the chain stops or waits at the top of the turn
   * (`chain-turn.ts#turnOpens`, `chain-turn.ts#waitSays`) and once the
   * route's change is committed (`chain-turn.ts#turnStands`), and what the
   * step owes, its rest, the accepted inspectors' guard, the judgment of the
   * route, the batch's write, the request's hold and start, the hold of the
   * work a build is built after, the pull request stage, the module's guard
   * before the gate or the stage
   * (`chain-turn.ts#stepAct`), and the rest after the judgment
   * (`chain-turn.ts#judgedAct`). The run
   * takes each read and each act, keeps its own state and orders them as
   * follows. At the top of each turn it reads the pull request the work item stores from GitHub, as each
   * stage does before it starts where an earlier one of its turn ran
   * (`merged-meanwhile.ts#MergedMeanwhile`), whose merge stops the chain there. It then waits, before any commit of the turn, for a git an earlier daemon
   * left that holds the worktree's index (`left-git.ts#leftGitEnds`), for as long as one commit may take. It then finishes the commit of a stage's record that the daemon's end cut or that was refused once, where the daemon kept one
   * (`cut-commit.ts#finishCut`), with no session, and reads the records again. One it cannot finish it takes back, and commits the decision that says why, before the stage runs again. It then commits the person's change of the route in
   * the work item's view that no commit holds yet (`daemon-route.ts#RouteSubject.commitForChain`), waits for a session that began to work meanwhile, and stops where the change stays uncommitted,
   * and the branch's new name that none holds yet (`daemon-word.ts#WordSubject.commitName`), whose refusal stops the chain,
   * and tells what a stage left that the daemon's end cut
   * (`cut-stage-files.ts#CutStageFilesSubject.beforeStage`),
   * then, before each stage, it reads the step the records owe under the
   * skeleton of the work item's workflow at that head
   * (`chain/skeletons.ts#stepUnder`), whose refusal stops the chain, and runs that stage, the broad gate (`daemon-gate.ts#GateSubject.runGate`), or the pass on a failure of a check it owes in its place (`runFailurePass`), and the inspection
   * (`runInspection`) among them. Where the record of decisions the head holds
   * has a stage's question with no ruling, that step is the ruling, before any
   * other (`daemon-ruling.ts#runOwedRuling`). It rests `parked` where the records hold an
   * open question, and `rested` where they owe no stage: the step `cleared`,
   * and the step `reviewed`, where the rounds hold and the route takes no
   * inspection (`chain/says.ts#reviewedSays`). Before it rests `rested` at
   * `cleared` it runs the pull request stage where that is owed
   * (`daemon-pull-request-stage.ts#PullRequestStage.runPullRequest`), and rests with that stage's sentence once it ended
   * well. These two rests, at the end of the route, alone set `Chain.atEnd`.
   * Where the records owe the step `route`, it runs the orchestrator's
   * judgment of the route (`runRoute`), or commits the one an earlier run left
   * in the worktree and starts no session for it
   * (`stages-before-build.ts#commitLeftRoute`), and goes on with the step the judged
   * rows owe. Where another commit took such a judgment to the head, the turn commits what it still owes the record of decisions
   * (`stages-before-build.ts#commitRouteOwes`) before it acts on the step, and reads the records again. It rests `parked` with `chain/judgments.ts#routeJudgedSays` where
   * the judgment's commit wrote the route question of the batch, whether or not
   * the branch holds a build, and `rested` with it where the judgment was
   * made with nothing built and the routing names no framer: where it names
   * one, as a hand-over's does, the run goes on to the frame. A run for the
   * judgment alone
   * (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`, `alone` `route`) runs that stage and rests after it, and
   * rests with `chain/says.ts#ROUTE_NOT_OWED_SAYS` where the records owe
   * another step. A run for the pull request stage alone, at a person's
   * press of "Retry pull request"
   * (`daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`, `alone`
   * `pull request`), runs that stage where the records owe the step
   * `cleared` and rests at the end of its route as above, and rests with
   * `chain/says.ts#PULL_REQUEST_NOT_OWED_SAYS` where they owe another step,
   * starting no stage. Where the records owe the step `frame`, it runs the frame
   * stage (`runFrame`) and reads the step again, and at the step `framed` it
   * rests `rested` with `chain/says.ts#framedSays`, since the routing names the
   * person's own session as the builder. Where they owe the step `build`, it
   * runs the build of that phase (`runBuild`) and reads the step again, so a
   * plan of three phases is three fresh sessions, and at the step
   * `unplanned` it rests `rested` with `chain/says.ts#unplannedSays`. Where
   * they owe the step `comments`, it runs a crafter's session on the batch of
   * the person's line comments as a stage of the kind `fix-pass` of the
   * newest round, or of round 0, and commits the record its answer's closes
   * make (`comment-stages.ts#commentsStage`, `#recordComments`), whose refusal
   * fails the stage. Before a
   * build, the pass of a batch of line comments, a round, a fix pass, the gate, the inspection or the pull
   * request stage it writes and commits the batch of a work item of a
   * request that holds none (`daemon-chain-start.ts#ChainStartSubject.batchOwedBeforeBuild`,
   * `stages-before-build.ts#recordNoBatch`), and reads the step again. Before
   * each of those steps of a work item of a request, whether or not its
   * run wrote the batch, it rests `rested` on the request's hold
   * (`Chain.waits`) with the sentence of `daemon-chain-start.ts#ChainStartSubject.batchHeld` where another work
   * item of its request holds an open question of its batch or no batch
   * yet, and otherwise goes on to the stage; each later start is refused
   * with that sentence (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`), and `daemon-chain-start.ts#ChainStartSubject.startRequest` starts it once
   * the hold lifts. The first time in a run that the hold passes, and at
   * the end of each run, it asks `daemon-chain-start.ts#ChainStartSubject.startRequest` for the request the work
   * item was in, so the request's other work items start or say what they
   * wait for now. A build then rests `rested` on the hold of the work it is
   * built after (`Chain.waits` `prerequisites`) with the sentence of
   * `daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt` where its plan
   * names work that has not merged, and that subject's turn starts it once
   * it has; a plan whose block does not read stops the chain. Where that work
   * has merged and the head does not hold it, or the base as the hold read it
   * where that work's pull request names no merge commit, the run merges the base, as the
   * hold read it, into the branch in the worktree's turn
   * (`take-base.ts#mergeBase`), whose conflict stops the chain, and reads the
   * step again at the head the merge made. A run whose start named a base to
   * take (`takes`, `daemon-chain-start.ts#ChainStartSubject.startBringUp`)
   * merges it the same way where its first step read is `cleared`, and drops it
   * at any other first step; where git stops that merge in conflict and the
   * chain hands a merge over (`chain/failed-gate.ts#handsOver`), the merge
   * stays under way and the crafter's pass on it runs
   * (`daemon-merge-pass.ts#runMergePass`), whose record's commit owes the
   * verifying round, and a pass that made no merge stops the chain, or rests
   * it where a usage limit that names its reset time held or ended the pass, but where `runMergePass` finds the branch rewritten, or a copy no stage can name. Before each step, while a session of the
   * work item, or an agent it started, works (`daemon-work-items.ts#WorkItemsSubject.works`) or its worktree's setup command runs in its
   * pane, the chain keeps `running` with `chain/says.ts#paneWorksSays`, given
   * the command where only the setup runs and said again each time the
   * wait is asked, starts nothing, and reads the records again once neither does
   * (`sessionsIdle`). The wait has no bound: a setup command that never
   * ends holds the chain until the person ends it.
   * No state of the chain says whether an inspection holds: `WorkItem.inspection`
   * does, read from the branch's head. An inspector's `withheld` verdict stops
   * the chain with its reason.
   * Before a fix pass it reads what the chain owes first, one act for each
   * turn (`chain-turn.ts#fixPassAct`, over `chain/step.ts#gateBefore`): the
   * weighing of the round's open `should` findings, the orchestrator's or
   * Owlery's own (`runWeighing`), the orchestrator's judgment of whether the
   * rounds are converging (`runConvergence`), or, where an open finding of
   * the round is at a chain's third finding, Owlery's own decision that they
   * are not, which starts no session (`recordUnconverged`); the settlement
   * of the round's open findings (`runSettlement`), after a `no`, after each
   * later round of the part once a settlement of it stands, and at the
   * ceiling of its rounds and after it, so neither a `no` nor the ceiling stops the chain; and on a
   * framed work item the orchestrator's fold of whether the round's open
   * findings change the design (`runFold`), and where it folded findings the
   * framer's reframe of the design for them (`runReframe`), each before the
   * fix pass. The questions a stage's answer asks are committed with its
   * record (`daemon-chain-stage.ts#ChainStageSubject.runStage`), so the next
   * turn reads the step `ruling`, whose session decides each or leaves it
   * to the person as a step, and the chain goes on. Whatever stops a stage, and whatever the reads between
   * two stages throw, leaves the chain `stopped` with a sentence that says
   * why, and nothing of another work item is stopped or refused, but for a
   * stage a usage limit of its account that names its reset time holds or ended (`usage-hold.ts#UsageHeld`):
   * the chain then rests `rested` on that hold (`Chain.waits` `usage`) with
   * its sentence and the time every value of it has reset (`Chain.resumesAt`),
   * and the hold's turn starts it once nothing holds it
   * (`daemon-usage-hold.ts#UsageHoldSubject`). A
   * daemon that closes ends the run at its next step and stores nothing, so
   * the chain stays stored `running`, which the next daemon reads as stopped
   * and starts again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`),
   * and a stage's commit the close cut stays kept for that start.
   * A chain that rests or stops asks for the read of its branch
   * (`daemon-reads.ts#ReadsSubject.readBranchNow`), so the inspection its stages committed reaches the window
   * without a wait of one interval.
   * `byPerson` says that a person's word started the run, which
   * `chain/step.ts#gateBefore` reads only in a run that does not settle, so
   * no step of the daemon's chain waits for it.
   */
  async runChain(workItemId: number, byPerson: boolean, alone: Alone = null, takes: TakenBase | null = null): Promise<void> {
    const rest = (state: Chain["state"], says: string, marks: Pick<Chain, "atEnd" | "waits" | "waitsFor" | "resumesAt"> = {}): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      // The chain rests in a state it was not in while it ran, from now on, at the end of its route and on its request's hold only where this rest says so: the run's start stored it with neither mark (`daemon-chain-start.ts#ChainStartSubject.beginChain`).
      if (chain) this.chainStart.chainSet(workItemId, { ...chain, state, says, since: (this.options.now ?? Date.now)(), ...marks });
    };
    // Whether the step is the first of a start a person made, and the round this run's judgment of convergence was answered yes after.
    let first = byPerson;
    let judged: number | null = null;
    // The request the work item was in when the run began: a stop before its batch gives it a request of its own (`daemon-chain-start.ts#ChainStartSubject.chainSet`), and the request it left is the one whose other work items may then start.
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    // Whether this run passed its request's hold and asked `daemon-chain-start.ts#ChainStartSubject.startRequest` for the others, which it asks once.
    let released = false;
    try {
      for (;;) {
        // GitHub is asked first, so what the turn reads of the ledger and the work item stands as it is once GitHub answered.
        await this.pullRequest.mergedMeanwhile.atTurn(workItemId);
        // The entry of a session of the work item that was stopped is waited for, so what this turn reads of the ledger, a launch's budgets among it, holds what that session used.
        await this.ledger.settled(workItemId);
        // The top of the turn decides from the daemon's close, `whyNoRun`, the sessions, the setup and the store whether the run ends, the chain stops or waits, or the turn reads on (`chain-turn.ts#turnOpens`).
        const opened = turnOpens(workItemId, { closed: () => this.closed, whyNoRun: (id) => this.workItems.whyNoRun(id), works: (id) => this.workItems.works(id), workItem: (id) => this.store.workItem(id) });
        if (opened.is === "ends") return;
        if (opened.is === "stops") throw new ChainStop(opened.says);
        this.pullRequest.mergedMeanwhile.stopsMerged(workItemId);
        if (opened.is === "waits") {
          // A session of the work item, or an agent it started, that works, or its worktree's setup command in its shell pane, changes the tree the next stage would read, so the chain waits for it, running, and then reads the records again. The line is said at each ask of the wait (`chain-turn.ts#waitSays`).
          await this.sessionsIdle(workItemId, () => {
            const says = waitSays(workItemId, { workItem: (id) => this.store.workItem(id), works: (id) => this.workItems.works(id) });
            const chain = this.store.workItem(workItemId)?.item.chain;
            if (chain && chain.says !== says) this.chainStart.chainSet(workItemId, { ...chain, says });
          });
          continue;
        }
        // The git a daemon that ended left holds the index until each program it waits for ends, and every commit below would be refused, so the turn waits for it and then opens again (`left-git.ts#leftGitEnds`).
        if (await leftGitEnds(opened.held, this.cutActs)) continue;
        // What the session of a stage that the daemon's end cut did to the records is put back and told before any commit takes it along.
        if (await this.cutFiles.beforeCommits(opened.held)) {
          first = false;
          continue;
        }
        // A stage's commit the daemon's end cut, or that was refused once, is finished before anything else of the work item is committed or read, and the records are then read again (`cut-commit.ts#finishCut`).
        if (await finishCut(opened.held, this.cutActs)) {
          first = false;
          continue;
        }
        // The person's change of the route in the work item's view is committed between two stages, before the head is read, so this turn's step follows it.
        const routed = await this.route.commitForChain(opened.held);
        if (routed.is === "stops") throw new ChainStop(routed.says);
        if (routed.is === "turns") continue;
        // Then the branch's new name no commit holds, so no stage and no pull request starts at a head whose routing names the old branch.
        const named = await this.word.commitName(workItemId);
        if (named.is === "stops") throw new ChainStop(named.says);
        if (named.is === "turns") continue;
        const stood = await turnStands(workItemId, { closed: () => this.closed, workItem: (id) => this.store.workItem(id), stands: standsAt, whyNoCommit: whyNoCommitFrom });
        if (stood.is === "ends") return;
        if (stood.is === "stops") throw new ChainStop(stood.says);
        const { held, branch, stands } = stood;
        const { worktree } = held.item;
        // A directory declared now is committed, and the commit moves the head the read above gave.
        const declared = workItemDirectories(worktree, branch).length > 0;
        const directory = await this.chainDirectory(held);
        // What a stage left that the daemon's end cut is told before the step is read, whichever step it is and whether it runs a stage or rests, and the commit moves the head.
        if (await this.cutFiles.beforeStage(held)) continue;
        const head = stands !== null && declared ? stands.head : await worktreeHead(worktree);
        // The base follows the records: round 1's record names it once it stands, and the work item's stored base before that.
        const reads = baseReads(held.item, stands);
        const base = await this.chainBase(held.item, directory, head, reads);
        const standing = await standingOf(worktree, directory, head, base.named, "worktree", [held.item.baseBranch, held.item.baseCommit]);
        if (this.closed) return;
        // The step is the one the skeleton of the work item's workflow at that head owes, read again at each step.
        const skeleton = await this.skeletonAt(worktree, directory, head);
        const read = stepUnder(skeleton, standing);
        // What a judgment at the head still owes the record comes before the act of any step, the batch's write that says no judgment was owed among them.
        if (await commitRouteOwes(this.placeOf(held.item, directory), standing, skeleton, held.item.request !== null, this.turnOf(held.item))) continue;
        // What the step owes, its rest, the accepted inspectors' guard, the judgment, the batch's write, the request's hold and start, the hold of the work a build is built after, the pull request stage or the stage, is decided from the step and the run's state, with the guard, the batch's test and the holds' reads taken as functions where the decision reaches them (`chain-turn.ts#stepAct`).
        const act = await stepAct(read, { alone, released, request: held.item.request, takes }, { accepted: () => this.inspectorAccepted(worktree, directory, standing.head, base, reads), batchOwed: () => this.chainStart.batchOwedBeforeBuild(held), batchHeld: () => this.chainStart.batchHeld(workItemId), builtAfter: () => this.prerequisites.builtAfterAt(held, standing.directory, standing.head) });
        // The daemon closed while the holds were read, which ends a call of `gh` of the hold on the work the build is built after.
        if (this.closed) return;
        // The base the start named is the first step's to take, and no later step's.
        takes = null;
        if (act.is === "rests") return rest(act.state, act.says, act.marks);
        if (act.is === "judges") {
          // A judgment an earlier run wrote and did not commit is committed in place of a new one, and a person's change of the routing no commit holds stops the chain before a session starts.
          const judged = (await commitLeftRoute(this.placeOf(held.item, directory), standing, skeleton, this.turnOf(held.item), held.item.request !== null)) ?? (await this.runRoute(held, directory, standing, base));
          // The route question the judgment's commit wrote parks the work item until the person answers it with its request; with nothing built and no framer, the chain waits for the build (`chain-turn.ts#judgedAct`).
          const after = judgedAct(judged, act.step.built, standing.planning, alone === "route");
          if (after.is === "rests") return rest(after.state, after.says, after.marks);
          first = false;
          continue;
        }
        if (act.is === "writes batch") {
          // A work item of a request whose records owed no step that writes its batch has it written now, so it holds no other work item of its request, and waits as one that holds its batch.
          await recordNoBatch(this.placeOf(held.item, directory), this.turnOf(held.item));
          first = false;
          continue;
        }
        // The hold passed, so this work item's batch was the request's last and nothing of it stands open: the request's others that rested on the hold start now, not at the end of this run.
        if (act.starts !== null) {
          released = true;
          this.chainStart.startRequest(act.starts);
        }
        // The work the build is built after has merged and the branch does not hold it, or the start named a base to take: that base is merged in, and the next turn reads the step at the head the merge made. A conflict in the merge the start named goes to the crafter's pass where the chain hands a merge over, as it hands a failed check over (`daemon-merge-pass.ts`).
        if (act.is === "takes base") {
          const hands = act.hands && handsOver({ settles: true, skeleton }, standing);
          const kept = takenBackFolder(this.options.runDir, held.item.id);
          let drafts: string[] = [];
          const onto = await this.turnOf(held.item)(async () => {
            // What the worktree holds uncommitted before the merge, as a pass the usage limit ended leaves, the crafter's prompt names (`merge-pass-stages.ts#mergeStage`).
            if (hands) drafts = await uncommittedPaths(worktree);
            return mergeBase(worktree, branch, act.base, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.commitBounds(), hands ? "leaves" : "takes back", kept);
          });
          if (onto !== null) await runMergePass(held, directory, standing, act.base, { onto, drafts }, { runStage: this.runStage, placeOf: this.placeOf, turnOf: this.turnOf, left: () => this.closed || this.store.workItem(workItemId) === undefined, kept, namesCopy: (back, before) => this.chainStart.nameCopy(workItemId, act.base.name, back, before) });
          first = false;
          continue;
        }
        // The step `cleared` owes the pull request stage where the routing sends the work to one and the stored pull request does not carry the head.
        if (act.is === "pull request") {
          const sent = await this.pullRequest.stage.runPullRequest(held, directory, standing, act.step, base);
          // A look right before its push or its opening kept the stage back, and the next turn reads what the person changed.
          if (sent === undefined) continue;
          return rest("rested", sent ?? act.says, { atEnd: true });
        }
        // No gate runs under an inspector module that does not read or that the branch changed.
        if (act.unchanged) await this.inspectorUnchanged(worktree, directory, standing.head, base);
        const { step } = act;
        if (step.is === "ruling") await runOwedRuling(this.rulings, held, directory, standing.directory, step);
        else if (step.is === "frame") await this.runFrame(held, directory, standing);
        else if (step.is === "build") await this.runBuild(held, directory, standing, step, base);
        else if (step.is === "gate") {
          // A check's open failure record owes the pass on it in place of the run, or after a run that stands in for its lost output, and a failure the gate's stage hands over owes it at the next turn (`daemon-gate.ts#GateSubject.runGate`).
          const { ceiling } = await this.boundsOf(worktree, standing);
          const pass = await this.runGate(held, directory, standing, step.round, base, step.check, { skeleton, ceiling });
          if (pass !== null) await this.runFailurePass(held, directory, standing, pass, base);
        }
        else if (step.is === "inspection") {
          const stops = await this.runInspection(held, directory, standing, step, base);
          if (stops !== null) return rest("stopped", stops);
        } else if (step.is === "round") await this.runRound(held, directory, standing, step, base);
        else if (step.is === "comments") {
          // The pass of a batch of the person's line comments runs as a fix pass of the newest round, or of round 0 (`comment-stages.ts`), and carries what the daemon keeps of each handed check's failure.
          const place = this.placeOf(held.item, directory);
          const round = commentsRound(standing);
          const { prompt, committed } = await commentsStage(place, standing, step, base, failedPass(held.item.chain?.stages ?? [], round), (check, batch) => this.pullRequest.handedFailure(held.item.id, check, batch));
          await this.runStage(held.item.id, "fix-pass", round, { role: "crafter", stage: "fix-pass" }, worktree, prompt, (answer, refused, named, left, keep) => recordComments({ ...place, left, keep }, standing, step, { committed, answer, builtBy: named?.id ?? null, refused }, this.turnOf(held.item)));
        } else {
          const stages = this.store.workItem(workItemId)?.item.chain?.stages ?? [];
          // The act the step owes before the pass, or the pass, is decided from the stored stages, the run's state and the standing (`chain-turn.ts#fixPassAct`).
          const bounds = await this.boundsOf(worktree, standing);
          const owed = fixPassAct(step, stages, bounds.ceiling, { judged, first, earlier: bounds.earlier }, standing);
          if (owed.is === "judgment") {
            // A yes is answered for this run; a no is read back from the record, which then owes the settlement. Either way the judgment's commit moved the branch's head, so the next step starts from the records as they now stand.
            if (await this.runConvergence(held, directory, standing, step.round)) judged = owed.judged;
          } else if (owed.is === "weighing") await this.runWeighing(held, directory, standing, step);
          else if (owed.is === "chained") await this.recordUnconverged(held, directory, standing, step.round);
          else if (owed.is === "settlement") await this.runSettlement(held, directory, standing, step, bounds);
          else if (owed.is === "fold") await this.runFold(held, directory, standing, step.round, step.open);
          else if (owed.is === "reframe") await this.runReframe(held, directory, standing, owed.fold);
          else if (owed.is === "stops") throw new ChainStop(owed.says);
          else await this.runFixPass(held, directory, standing, step, owed.second, base);
        }
        first = false;
      }
    } catch (error) {
      if (this.closed) return;
      // A stage the usage limit of its account holds, or that ended at it, rests the chain on that hold until every value of it has reset (`usage-hold.ts`).
      if (error instanceof UsageHeld) return rest("rested", error.message, { waits: "usage", resumesAt: error.resumesAt });
      const said = error instanceof Error ? error.message : String(error);
      rest("stopped", error instanceof StageStopped ? said : chainStoppedSays(said));
    } finally {
      this.chains.delete(workItemId);
      // A person's "Start now" lasts the run it started, and the next too where that run started no session and rested at the end of its route (`usage-hold.ts#pastHoldAfter`).
      const past = pastHoldAfter(this.pastHold.get(workItemId), { sessions: this.chainStaged.has(workItemId), atEnd: this.store.workItem(workItemId)?.item.chain?.atEnd === true });
      if (past === null) this.pastHold.delete(workItemId);
      else this.pastHold.set(workItemId, past);
      this.chainStaged.delete(workItemId);
      if (!this.closed) {
        this.machine.settleHold();
        this.checkIdle();
        this.reads.readBranchNow(workItemId);
        // The watch passes over a work item while its chain runs: its turns and stages read the stored pull request for a merge (`merged-meanwhile.ts`), and its pull request stage stores the one it sent.
        this.pullRequest.scheduleWatch();
        // Where the run rested on its batch, stopped and left its request, or ended, the request's other work items may start or wait on other words.
        if (request !== null) this.chainStart.startRequest(request);
      }
    }
  }

  /** The bounds of the rounds of the part under review, by the daemon's ceiling of rounds (`chain/part-bounds.ts#roundBounds`). */
  private boundsOf(worktree: string, standing: Standing): Promise<RoundBounds> {
    return roundBounds(worktree, standing, this.options.roundsCeiling ?? ROUNDS_CEILING);
  }

  /** The work item's directory in its worktree, for a chain, made and committed with its `routing.md` where none names the branch (`stages-before-build.ts#declaredDirectory`), from the daemon's clock and in the worktree's turn, with the rows of the route the person chose in the "New work item" form, in a Claude Code pane or in the work item's view where the work item stores one, and otherwise the route the work item's skeleton writes where nobody chose one. The direct route never reaches here (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`). */
  private async chainDirectory({ item }: Held): Promise<string> {
    const { worktree } = item;
    const stored = item.route;
    const answer: RouteAnswer | null = stored === null || stored.route === "direct" || stored.destination === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), ...(stored.in === "pane" ? { in: stored.in } : {}) };
    // A routing written where nobody chose a route holds the route of the work item's skeleton, read from the key of the records root's `config.json` before any routing stands.
    const skeleton = answer === null && workItemDirectories(worktree, chainBranch(item)).length === 0 ? await this.skeletonAt(worktree, null, await worktreeHead(worktree)) : OWL_CHAIN_SKELETON;
    return declaredDirectory(worktree, chainBranch(item), (this.options.now ?? Date.now)(), (act) => this.word.inWorktree(worktree, act), null, this.commitBounds(), answer, new Map(), null, skeleton);
  }

  /**
   * The base a work item's chain reads its branch against at the head given
   * (`chain/standing.ts#baseOf`): the one round 1's record names, where the
   * head holds that record in the work item's directory, and otherwise the one
   * the work item stores, which git reads as the base branch where that
   * names a commit and as the commit the work starts from (`baseCommit`)
   * where it does not. `directory` is null for a work item with no directory yet.
   * Git is asked through `reads`, the step's reads at the head (`baseReads`).
   */
  async chainBase(item: Held["item"], directory: string | null, head: string, reads: BaseReads): Promise<ChainBase> {
    const { worktree, baseBranch, baseCommit } = item;
    const named = (baseBranch !== null && (await reads.commitNamed(baseBranch)) !== null ? baseBranch : baseCommit) ?? head;
    return baseOf(reads, head, directory === null ? null : await recordedBase(worktree, directory, head), { named: roundBase(baseBranch, baseCommit, head), commit: baseCommit, reads: named, branch: baseBranch });
  }

  /**
   * Runs the pass on a failure of a check that the gate's step owes
   * (`daemon-gate.ts#GatePass`): a crafter's session as a stage of the kind
   * `fix-pass` under the newest round's number, or round 0
   * (`gate-failure-stages.ts#failurePassRound`), whose sentence names the
   * failure and its check, handed what the failed run printed and the notes
   * it left (`gate-failure-stages.ts#failureStage`), and commits the close
   * its answer hands back (`gate-failure-stages.ts#recordFailure`), whose
   * refusal fails the stage.
   */
  private async runFailurePass(held: Held, directory: string, standing: Standing, owed: GatePass, base: ChainBase): Promise<void> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const round = failurePassRound(standing);
    const { prompt, committed } = await failureStage(place, standing, owed.failure, owed.ran, base, failedPass(item.chain?.stages ?? [], round));
    await this.runStage(item.id, "fix-pass", round, { role: "crafter", stage: "fix-pass" }, item.worktree, prompt, (answer, refused, named, left, keep) => recordFailure({ ...place, left, keep }, standing, owed.failure, { committed, answer, ran: owed.ran, builtBy: named?.id ?? null, refused }, this.turnOf(item)), failurePassSays(owed.failure));
  }

  /**
   * Runs the frame stage: a framer session, round 0, whose prompt names the
   * work item's directory, the `frame/` folder its file tools write in, the
   * issue's record where the head holds one, the draft an earlier frame
   * stage left, and the other work items of the repository with the work
   * item's base branch (`stages-before-build.ts#frameStage`,
   * `stages-before-build.ts#workItemsBeside`, which the run hands the
   * store's work items, the directory's read and git's read of a file), and
   * the release the work item belongs to where it has not closed (`daemon-releases.ts#ReleasesSubject.releaseOf`), as the daemon keeps it at this stage, whose order, issues and the description of a milestone it took as it stood the prompt
   * carries and whose version's move it names where the work item's issue makes it. Once the session has ended, the daemon reads the three files of the
   * frame and commits them (`stages-before-build.ts#recordFrame`), and where
   * one check does not hold it commits nothing and the stage fails with a
   * sentence that says which, the files left as the draft of the next stage, whose prompt names that sentence.
   */
  private async runFrame({ item, repository }: Held, directory: string, standing: Standing): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await frameStage(place, standing, await workItemsBeside(item, repository.folder, { workItems: () => this.store.workItems(), directory: workItemDirectory, fileAt }), item.title, this.releases.releaseOf(repository.id, item), failedPass(item.chain?.stages ?? [], 0, "frame"));
    const skeleton = await this.skeletonAt(item.worktree, directory, standing.head);
    await this.runStage(item.id, "frame", 0, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left, keep) => recordFrame({ ...place, left, keep }, standing, refused, this.turnOf(item), null, skeleton, item.request !== null));
  }

  /**
   * Runs the build of one phase: a fresh crafter session, its round the
   * phase, whose prompt names the phase, the frame, the decisions, the
   * earlier phase records, the draft an earlier stage of the phase left and
   * the heavy runs its change owes, read against the chain's base
   * (`build-stages.ts#buildStage`). The crafter commits the phase's code
   * and tests and writes its record, and once the session has ended the
   * daemon fills the phase's Status cell and commits the records with the
   * trailer `AICD-Built-By:` and the id the session named
   * (`build-stages.ts#recordBuild`). Where one check does not hold it
   * commits nothing and the stage fails with a sentence that says which,
   * what the stage left staying as the next build's draft. A stage that asks
   * and leaves no phase record has its questions committed alone and leaves
   * the phase owed. The person's words no commit holds are committed first, and
   * again once the prompt is built, whose reads of git take time: where
   * `daemon-word.ts#WordSubject.commitWords` says the turn is read again, no
   * session starts, and the next turn builds at the head it finds.
   */
  private async runBuild({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "build" }>, base: ChainBase): Promise<void> {
    if (await this.word.commitWords(item.id)) return;
    const place = this.placeOf(item, directory);
    const prompt = await buildStage(place, standing, step, base);
    if (await this.word.commitWords(item.id, true)) return;
    await this.runStage(item.id, "build", step.phase, { role: "crafter", stage: "build" }, item.worktree, prompt, (answer, refused, named, left, keep) => recordBuild({ ...place, left, keep }, standing, step, { answer, builtBy: named?.id ?? null, refused }, this.turnOf(item)));
  }

  /**
   * Runs a review round: a proofer session, a new one for round 1, and for a
   * later round the session of the round before where going on with it costs
   * less (`session-resume.ts`), whose prompt carries the round's target, the paths the reviewed commits changed and their diff,
   * and the runs of lines each merge among them dropped, with its message
   * (`chain/prompts.ts#roundPrompt`, `build-stages.ts#roundStage`). Its answer is its round record: the
   * daemon takes it from the answer (`chain/answers.ts#roundRecordOf`), writes
   * it unchanged to `trail/rounds/round-<N>.md` and commits it, where the
   * worktree's head is still the round's target and the worktree holds no
   * change outside the work item's directory. Where one of those does not hold,
   * no record is written and the stage fails with a sentence that says which.
   * An `asks:` block above the record that the reader refuses fails
   * the stage as well.
   */
  private async runRound({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "round" }>, base: ChainBase): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await roundStage(place, standing, step, base);
    await this.runStage(item.id, "round", step.round, { role: "proofer", stage: "round" }, item.worktree, prompt, (answer, refused, _named, left, keep) => recordRound({ ...place, left, keep }, standing, step, answer, refused, this.turnOf(item)), undefined, roundMayResume(step, standing, prompt));
  }

  /**
   * Runs a fix pass: a crafter session whose prompt names the round record,
   * its open findings, the decisions the person reversed, the heavy runs
   * the pass owes, read as a build's are, and the sentence the newest pass
   * on the record failed with, read from the chain's stored stages
   * (`chain/step.ts#failedPass`) (`chain/prompts.ts#fixPassPrompt`,
   * `build-stages.ts#fixPassStage`). The crafter commits its fixes and hands
   * back a `closes:` block for each finding it answers, and the daemon then
   * places each in the record as it was committed before the pass and
   * commits it (`build-stages.ts#recordFixPass`), where the worktree's head
   * descends from the head the chain read before the pass, the record in the
   * worktree is the committed one, the answer closes each finding once and
   * only one the record holds open, the reader refuses no line, each `fixed <commit>`
   * names a commit the branch's head holds and the round's target does not,
   * which changed a path its finding's `location:` or its close block's names,
   * the worktree holds no change outside the work item's directory, and the
   * work item's closing memo reads and no row of it stops the commit, or none stands
   * (`stage-commit.ts#memoStops`). Where one does not hold, nothing is committed. The record's commit
   * carries what the answer's `reversal:` block says became of each decision the
   * prompt gave as reversed (`chain/reversal-answers.ts#reversalsAnswered`), and
   * an answer whose blocks on them do not hold is refused as one whose closes do
   * not. It carries the trailer `AICD-Built-By:`
   * with the id the crafter's session named, where it named one that a
   * verdict block can name (`record-blocks.ts#isSessionId`): a later inspection
   * reads the sessions that built the work from that trailer. A pass that leaves a finding open and
   * asks nothing fails after the record's commit, and so does a second pass
   * on one record (`second`) that leaves one open, whatever it asks
   * (`chain/answers.ts#passFails`).
   */
  private async runFixPass(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, second: boolean, base: ChainBase): Promise<void> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const { prompt, committed } = await fixPassStage(place, standing, step, base, failedPass(item.chain?.stages ?? [], step.round));
    await this.runStage(item.id, "fix-pass", step.round, { role: "crafter", stage: "fix-pass" }, item.worktree, prompt, async (answer, refused, named, left, keep) => {
      // What became of the reversals is read into the daemon's own copy of the record once it is written.
      const written = (): void => this.readsRecord(held);
      const failing = (open: readonly number[], asks: readonly Ask[]): string | null => passFails(open, asks, second);
      const { asks, open } = await recordFixPass({ ...place, left, keep }, standing, step, { committed, answer, builtBy: named?.id ?? null, second, refused, written, fails: failing }, this.turnOf(item));
      const fails = failing(open, asks);
      if (fails !== null) throw new ChainStop(fails);
    });
  }

  /**
   * Asks the orchestrator to judge a route the person left to it
   * (`stages-before-build.ts#routeStage`), as a stage of the kind `route` after
   * round 0, with the costs of the repository's earlier work items from the
   * ledger (`chain/judgments.ts#routeHistory`), and the stages' models in force,
   * each stage's in the work item's workflow as the worktree's head holds it,
   * with the stages open to its choice and the record of the models they ran on (`daemon-route.ts#RouteSubject.routeModelsOf`).
   * A workflow that does not read stops the stage before its prompt is
   * written, as the stage's launch would (`daemon-chain-stage.ts#ChainStageSubject.launchReads`). Its answer's one `route:` block is the
   * judgment (`chain/judgments.ts#routeJudgmentOf`), read against the stages
   * the prompt listed as open, which the daemon writes
   * into the routing, with the step of the person's look in the record for a
   * judgment of direct on a built branch, and commits in the worktree's turn
   * (`stages-before-build.ts#recordRouteJudgment`), and it gives the route
   * chosen and whether that commit wrote the route question of the batch.
   * An answer that names another route, or holds no such block or more than
   * one, fails the stage, and the routing stays as it was.
   */
  private async runRoute(held: Held, directory: string, standing: Standing, base: ChainBase): Promise<{ route: OrchestratorRoute["route"]; asked: boolean }> {
    const { item, repository } = held;
    const history = routeHistory(this.ledger.ofRepository(repository.folder), repository.folder, item.id);
    const { workflow } = await this.launchReads(item.worktree, directory, ORCHESTRATOR.stage);
    // Read once, so the prompt and the commit agree on whether the judgment owes a batch.
    const requested = item.request !== null;
    const prompt = await routeStage(this.placeOf(item, directory), standing, base, history, this.route.routeModelsOf(repository.folder, workflow), skeletonOf(workflow), requested);
    return this.runStage(item.id, "route", 0, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      // The stages the prompt listed, with their ranges, decide what each choice comes to, whatever the person changed in Settings since.
      const judged = routeJudgmentOf(answer, skeletonOf(workflow), prompt.open);
      const asked = await recordRouteJudgment({ ...this.placeOf(item, directory), left }, standing, skeletonOf(workflow), judged, (this.options.now ?? Date.now)(), refused, this.turnOf(item), requested);
      return { route: judged.route, asked };
    });
  }

  /**
   * Asks the orchestrator whether the rounds are converging, after a round
   * of 2 or later that left a finding open
   * (`chain/judgments.ts#convergencePrompt`). Its answer's one `converging:`
   * block is the judgment: the daemon records it as a decision of the kind
   * `route` made by `orchestrator` and commits the record of decisions, as
   * `judgment-records.ts#convergenceRecord` gives them (`record-judgment.ts#recordJudgment`),
   * and gives whether the answer was yes. A `no` stops nothing: the record
   * then owes the settlement of the round (`runSettlement`). An answer that
   * holds no such block, or more than one, fails the stage, and nothing is
   * recorded.
   */
  private async runConvergence({ item }: Held, directory: string, standing: Standing, round: number): Promise<boolean> {
    const record = join(directory, RECORD_FILE);
    const prompt = convergencePrompt({ round, worktree: item.worktree, directory: standing.directory, rounds: standing.rounds.map((each) => each.round), decisions: existsSync(record) });
    return this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const judged = convergenceOf(answer);
      await recordJudgment(this.acts, item, directory, convergenceRecord(directory, round, judged), { refused, left });
      return judged.converging;
    });
  }

  /**
   * Records Owlery's own decision that the rounds are not converging after a
   * round, where an open finding of it is at a chain's third finding
   * (`Standing.atThird`), and commits the record of decisions, as
   * `judgment-records.ts#unconvergedRecord` gives them (`record-judgment.ts#recordJudgment`):
   * the sentence the orchestrator's `no` writes, so the gate reads it back
   * as that `no` and owes the settlement, made by `owlery`, with each such
   * chain as its grounds. It starts no session and lists no stage. Where
   * the commit fails the decision stays in the record, so the next start
   * reads it there, writes no second one and owes the settlement.
   */
  private async recordUnconverged({ item }: Held, directory: string, standing: Standing, round: number): Promise<void> {
    await recordJudgment(this.acts, item, directory, unconvergedRecord(directory, round, standing.atThird));
  }

  /**
   * Weighs a round's open `should` findings, which the fix pass fixes and
   * which are put off to the person, before that pass and before the judgment
   * of convergence. It asks the orchestrator
   * (`chain/should-weighing.ts#weighingPrompt`, `#weighingOf`), and records
   * the answer with the ones Owlery decides itself (`#weighingSplit`) as
   * `record-judgment.ts#recordSettlement` does. Where Owlery decides each, the
   * weighing is made by `owlery`: no session starts where it gives each to the
   * fix pass, and one is asked the cost of each it puts off (`runCosts`). Where the record holds the weighing of
   * those findings from an earlier run (`record-judgment.ts#closingFound`),
   * none is asked or made, and that one is recorded. An answer the reader refuses
   * fails the stage, a `judgment` of the round, and nothing is recorded.
   */
  private async runWeighing(held: Held, directory: string, standing: Standing, { round, open }: Extract<Step, { is: "fix-pass" }>): Promise<void> {
    const { item } = held;
    const inspects = standing.inspection !== "none";
    const { owlery, asked, others } = weighingSplit(standing.rounds.find((each) => each.round === round)?.findings ?? [], open, standing.directory, inspects);
    const left = await closingFound(item.worktree, directory, standing, { what: "weighing", round, findings: [...asked, ...owlery.map(({ finding }) => finding)], admits: () => true });
    if (left !== null) return recordSettlement(this.acts, item, directory, standing, { what: "weighing", round, ...left }, {});
    if (asked.length === 0 && owlery.some(({ settles }) => settles === "follow-up")) return this.runCosts(held, directory, standing, "weighing", round, owlery);
    if (asked.length === 0) return recordSettlement(this.acts, item, directory, standing, { what: "weighing", round, settled: owlery, by: OWLERY_DECIDES }, {});
    const bound = await smallChangeBoundAt(item.worktree, standing.head, configPathOf(standing.directory));
    const prompt = weighingPrompt({ round, worktree: item.worktree, directory: standing.directory, rounds: standing.rounds.map((each) => each.round), asked, others, taken: owlery.map(({ finding }) => finding), inspects, bound, decisions: existsSync(join(directory, RECORD_FILE)) });
    await this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, (answer, refused, _named, left) => recordSettlement(this.acts, item, directory, standing, { what: "weighing", round, settled: settledWhole(weighingOf(answer, asked), owlery), by: ORCHESTRATOR.role }, { refused, left }));
  }

  /**
   * Asks the orchestrator what each finding Owlery put off itself costs a
   * person, `putOff`, where nothing else of the round is left to judge
   * (`chain/put-off-costs.ts#costsPrompt`), and records Owlery's settlement or
   * weighing, `what`, with the costs its answer says
   * (`chain/put-off-costs.ts#costed`), as made by `owlery`. A cost the
   * answer does not say, or says so that Owlery cannot read it, files an issue
   * for the finding and fails nothing, and a session that failed by itself is
   * read as one that said none (`runStage`, `silent`). One that a person, its
   * time limit or its budget stopped, or that ended at the usage limit, ends
   * the stage as it ends any other. The
   * stage is stored as a `judgment` of the round.
   */
  private async runCosts({ item }: Held, directory: string, standing: Standing, what: Closing, round: number, putOff: readonly Settled[]): Promise<void> {
    const prompt = costsPrompt({ round, worktree: item.worktree, directory: standing.directory, putOff: putOff.map(({ finding }) => finding), settles: what === "settlement", decisions: existsSync(join(directory, RECORD_FILE)) });
    await this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, (answer, refused, _named, left) => recordSettlement(this.acts, item, directory, standing, { what, round, settled: costed(answer, putOff), by: OWLERY_DECIDES }, { refused, left }), undefined, null, true);
  }

  /**
   * Settles the open findings of a round before the fix pass on its record.
   * Owlery settles each open `should` `follow-up` itself, and asks the
   * orchestrator to settle each other open finding, as
   * `chain/settlement.ts#settlementSplit` splits them, in a prompt
   * (`chain/settlement.ts#settlementPrompt`) with
   * the values `chain/settlement.ts#settlementOffers` gives for why it is
   * asked, each chain at its third finding where Owlery decided that the
   * rounds are not converging, and what the work item's stages have cost so
   * far by the ledger (`chain/settlement.ts#workItemCost`). Its answer's
   * `settles:` blocks are its part of the settlement
   * (`chain/settlement.ts#settlementOf`) and what each `should` costs
   * (`chain/put-off-costs.ts#costed`), and the daemon records the whole
   * in the order of the findings (`chain/settlement.ts#settledWhole`,
   * `record-judgment.ts#recordSettlement`), as made by `orchestrator`. Where the round leaves
   * no finding open but a `should`, the orchestrator is asked the cost of each
   * alone, and the settlement is made by `owlery` (`runCosts`). Where the record holds
   * the settlement of those findings from an earlier run
   * (`record-judgment.ts#closingFound`), none is asked or made, and that one
   * is recorded. An answer the reader
   * refuses, and a record that cannot take the close blocks, which the
   * daemon finds before it writes the decision, fail the stage, and nothing
   * is recorded. The orchestrator's stage is stored as a `judgment` of the
   * round.
   */
  private async runSettlement(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, { earlier, ceiling }: RoundBounds): Promise<void> {
    const { item, repository } = held;
    const findings = standing.rounds.find(({ round }) => round === step.round)?.findings ?? [];
    const { followUp, owlery, asked, alone } = settlementSplit(findings, step.open);
    const why = settlementWhy(step.round, ceiling, settledBefore(standing.settlements, step.round, earlier));
    const left = await closingFound(item.worktree, directory, standing, { what: "settlement", round: step.round, findings: step.open, admits: ({ finding, settles }) => (followUp.includes(finding) ? settles === "follow-up" : settlementOffers(why).includes(settles)) });
    if (left !== null) return recordSettlement(this.acts, item, directory, standing, { what: "settlement", round: step.round, ...left }, {});
    if (alone) return this.runCosts(held, directory, standing, "settlement", step.round, owlery);
    const cost = workItemCost(this.ledger.ofRepository(repository.folder), repository.folder, item.id);
    const prompt = settlementPrompt({ round: step.round, worktree: item.worktree, directory: standing.directory, rounds: standing.rounds.map((each) => each.round), open: asked, followUp, chains: standing.atThird, why, ceiling, cost, decisions: existsSync(join(directory, RECORD_FILE)) });
    await this.runStage(item.id, "judgment", step.round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const settled = settledWhole(settlementOf(answer, asked, settlementOffers(why), followUp), costed(answer, owlery));
      await recordSettlement(this.acts, item, directory, standing, { what: "settlement", round: step.round, settled, by: ORCHESTRATOR.role }, { refused, left });
    });
  }

  /**
   * Asks the orchestrator whether the open findings of a round change the
   * design, before the fix pass on its record, on a work item whose routing
   * names a framer and whose head holds the design
   * (`chain/judgments.ts#foldPrompt`), which names each open finding with
   * the kind the round's record at the head gives it. Its answer's one `fold:` block is the
   * fold (`chain/judgments.ts#foldOf`): the daemon records it as a decision of
   * the kind `fold` made by `orchestrator`, in the sentence the gate reads
   * back (`chain/judgments.ts#foldsOf`), and commits the record of
   * decisions, as `judgment-records.ts#foldRecord` gives them
   * (`record-judgment.ts#recordJudgment`). An answer that holds no such block, or more than
   * one, or that folds a finding the round does not leave open, fails the
   * stage, and nothing is recorded. The stage is stored as a `judgment` of
   * the round.
   */
  private async runFold({ item }: Held, directory: string, standing: Standing, round: number, open: readonly number[]): Promise<void> {
    const record = join(directory, RECORD_FILE);
    const recorded = standing.rounds.find((each) => each.round === round)?.findings ?? [];
    const prompt = foldPrompt({ round, worktree: item.worktree, directory: standing.directory, open, findings: recorded, decisions: existsSync(record) });
    await this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const folded = foldOf(answer, open);
      await recordJudgment(this.acts, item, directory, foldRecord(directory, round, folded), { refused, left });
    });
  }

  /**
   * Runs the reframe after a round: a framer session listed as a frame
   * stage of that round, whose prompt names the findings the fold folded and
   * its grounds (`stages-before-build.ts#reframeStage`). Once the session has
   * ended, the daemon reads the frame's three files and commits them
   * (`stages-before-build.ts#recordFrame`) only where the design holds the
   * `Reframed` line of that round under its mark, and where a check does not
   * hold it commits nothing and the stage fails with a sentence that says
   * which, the files left as the draft of the next reframe, whose prompt names that sentence.
   */
  private async runReframe({ item }: Held, directory: string, standing: Standing, fold: Fold): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await reframeStage(place, standing, fold, failedPass(item.chain?.stages ?? [], fold.round, "frame"));
    const skeleton = await this.skeletonAt(item.worktree, directory, standing.head);
    await this.runStage(item.id, "frame", fold.round, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left, keep) => recordFrame({ ...place, left, keep }, standing, refused, this.turnOf(item), fold.round, skeleton, item.request !== null));
  }

  /**
   * Runs the inspection: an inspector session, a new one for a first
   * inspection, and for a later one the session of the newest where going on
   * with it costs less and no round read the branch since
   * (`session-resume.ts`), in
   * the work item's worktree, launched from the inspector module the work
   * item's workflow names, and started by no step where that module does
   * not read or the branch changed it (`daemon-chain-stage.ts#ChainStageSubject.inspectorUnchanged`),
   * nor, with the ruling below, where the memo the head holds has an open row
   * the inspection cannot clear (`memo-hold.ts#inspectionRowsStop`),
   * whose prompt names its run, the `target:`
   * line its verdict carries, `<inspected commit> against <base>`, `<base>`
   * the base's name with the commit it named (`chain/step.ts#Standing.inspected`,
   * `inspection-records.ts#baseWord`), the records
   * to read, what no round read and the gate's notes where each stands
   * (`stage-records.ts#inspectionStage`), and the paths the branch changed
   * with their diff (`chain/prompts.ts#inspectionPrompt`): since the commit the newest verdict
   * block clears, where it clears and is an ancestor of the inspected commit,
   * where that inspection lapsed, and otherwise since the branch left its base.
   * A session that goes on from the newest inspection is handed what changed
   * since the commit that one read, whatever its verdict.
   * Its answer is its run's section of the inspection. The daemon takes the
   * section from the answer (`inspection-records.ts#sectionOf`), puts its own
   * lines into the section's verdict block, appends the section to
   * `inspection.md` as the head holds the file
   * (`inspection-records.ts#inspectionText`) and commits it, with the
   * rows of the calls the inspector's rule refused, and with the work item's
   * record of decisions where a word of the person's changed it during the
   * inspection, which leaves the inspection owed again, where each of these holds:
   * the answer's first line that opens a run's section is this run's
   * heading, the reader refuses no line of the section, it holds one
   * verdict block, whose `target:` line is the prompt's and which holds
   * none of the daemon's lines; the session named its id and a model; the
   * daemon was given its version; one session or more is named as having
   * built the work, and the inspecting session is none of them; and the
   * worktree's head is the one the step was read at, so each check the step
   * found to hold still holds there, with no change outside the work item's directory. Where
   * one does not hold, nothing is written, and the stage fails with a
   * sentence that says which.
   *
   * The sessions that built the work are `the session` where the
   * `Implementation` row of the `routing.md` the head holds reads so, then
   * the id of each build stage's and each fix pass's session, read from the trailer
   * `AICD-Built-By:`, from `IADD-Built-By:` of a commit written under the
   * method's earlier name, and from `Seal-Built-By:` of a commit written before
   * the rename to IADD, of the commits on the inspected commit's own line that
   * neither the work item's base commit nor the base the branch left holds,
   * so of none of the base's commits, whether a merge,
   * a fast-forward or a rebase put it on the branch.
   *
   * The verdict decides what follows. `cleared`: nothing here, and the order
   * then reads the step `cleared`. `withheld`: it gives the chain's sentence
   * of the reason (`chain/says.ts#withheldSays`), which stops the chain.
   * `undecided`: the question is a stage's question, and the next turn of the
   * loop reads that the newest verdict is owed its ruling
   * (`chain/step.ts#inspectionBefore`), which runs before another inspection,
   * so a chain cut between the verdict and its ruling comes to the ruling at
   * its next start. Where the worktree's record of decisions holds the ruling,
   * which a daemon that ended before its commit, or a commit that failed, leaves
   * (`record-judgment.ts#rulingFound`), it is committed as it stands and no
   * session starts; otherwise the orchestrator is asked (`daemon-ruling.ts#runRuling`). Once the inspection holds more `undecided`
   * verdicts than the ceiling of rulings, the ruling may also carry the
   * question to the person, and each inspection after it is offered
   * `cleared` and `withheld` alone, with each carried question named in its
   * prompt: a verdict of `undecided` there fails the stage, and nothing is
   * written (`stage-records.ts#recordVerdict`). It gives null for every
   * verdict but `withheld`.
   */
  private async runInspection(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "inspection" }>, base: ChainBase): Promise<string | null> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const stops = await inspectionRowsStop({ worktree: item.worktree, directory, head: standing.head });
    if (stops !== null) throw new ChainStop(stops);
    const at = inspectionBefore(standing, await rulingsCeiling(item.worktree, standing, this.options.undecidedCeiling ?? UNDECIDED_CEILING), { settles: true });
    if (at.is === "ruling") {
      const asked = { run: at.run, blob: await blobIdAt(item.worktree, standing.head, join(standing.directory, INSPECTION_FILE)) };
      if (rulingFound(directory, asked)) await recordJudgment(this.acts, item, directory, rulingRecord(directory, "inspection", step.round, [], []));
      else await runRuling(this.rulings, held, directory, standing.directory, "inspection", step.round, [undecidedAsk(at.run, at.question)], { ...asked, defers: at.defers });
      return null;
    }
    await this.inspectorUnchanged(item.worktree, directory, standing.head, base);
    const { prompt, target, mayResume } = await inspectionStage(place, standing, step, base, at.carried);
    const verdict = await this.runStage(item.id, "inspection", step.round, INSPECTOR, item.worktree, prompt, async (answer, refused, named, left, keep) => {
      const version = this.options.version;
      if (version === undefined) throw new ChainStop("this daemon was given no version of Owlery, and a verdict names the version of the rules it was inspected under");
      return recordVerdict({ ...place, left, keep }, standing, step, base, { answer, target, inspectedBy: named?.id ?? null, model: named?.model ?? null, version, refused, offersUndecided: at.carried === null }, this.turnOf(item));
    }, undefined, mayResume);
    return verdict.is === "withheld" ? withheldSays(verdict.says ?? "") : null;
  }
}
