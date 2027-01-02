// The chain's stage, one part of the chain's run: one stage of a work
// item's chain as a headless session of its role, held before it lists the
// stage where its account is near its usage limit, but for a stage of a run
// a person's "Start now" has read no hold, and told apart where the limit ended it (`usage-hold.ts`), with what it changed on
// the machine, the commit of its records in the worktree's turn, where those
// records are written, and the stop of
// the gate's step and the inspection's under an inspector module that
// does not read or that the branch changed (`inspectorUnchanged`), and the
// stop of every step under a module the base's list of accepted inspectors
// leaves out (`inspectorAccepted`). The root (`daemon.ts#Daemon`) builds it
// once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`ChainStageUses`). The loop over the steps (`daemon-chain-run.ts`) and
// the gate (`daemon-gate.ts`) call it.
import { join, relative } from "node:path";
import type { StageName } from "../shared/stage-models";
import type { ChainStage, ChainStageKind } from "../shared/protocol-chain";
import { SYSTEM_DEFAULT_ID } from "../shared/protocol-accounts";
import type { RoleStage } from "../shared/protocol-roles";
import type { SkeletonName } from "../shared/protocol-skeletons";
import { withNewestStage, withStageReplaced } from "./chain/store";
import { skeletonOf } from "./chain/skeletons";
import { ChainStop, StageStopped, runningSays, stageName, stoppedSays } from "./chain/says";
import { type StagePrompt, promptText } from "./chain/prompts";
import { answerStepsOf } from "./chain/answer-steps";
import type { LeavesStep, StageRefusals } from "./chain/answers";
import { questionsOfStage } from "./chain/stage-questions";
import type { CommitBounds } from "./bounded-git";
import { stageProcess } from "./cut-stage-end";
import { chainBranch } from "./daemon-chain-branch";
import { type ChainStartSubject, withoutLive } from "./daemon-chain-start";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { WorkItemsSubject } from "./daemon-work-items";
import { type HeadlessSession, type LaunchReads, NO_FRAME_FOLDER, type RoleSessionsSubject } from "./daemon-role-sessions";
import type { WordSubject } from "./daemon-word";
import type { MayResume } from "./session-resume";
import { RECORD_FILE, changedRecord, workItemDirectory } from "./decision-record";
import { ModelsRowRefusal } from "./routing-declaration";
import type { Held, RepositoryStore } from "./repositories";
import { grantOf } from "./role-grants";
import { routedModels } from "./stage-models";
import { type Workflow, WorkflowRefusal } from "./workflow";
import { type WorkflowReader, inspectorChoiceAt } from "./workflow-choice";
import { moduleChanged, moduleChangedSays } from "./inspector-repository";
import { acceptedRefusal } from "./accepted-inspectors";
import { BudgetReached } from "./budget-hold";
import type { ChainBase } from "./chain/standing";
import { recordRespelling } from "./machine-paths";
import { CommitKept, type InTurn, type LeftChange, type Place, commitRecords } from "./stage-commit";
import { type CommitKeeper, commitKeeper, dropKeptCommit, readKept } from "./stage-commit-kept";
import { branchHead } from "./branch-since-base";
import { type BaseReads, fileAt, worktreeHead } from "./commit-reads";
import { envAround, stageEnvEdits } from "./env-files";
import { unsignedDecision } from "./role-signing";
import { type IgnoredReads, writingStages } from "./ignored-reads";
import { dropsStood, endsStage, keepsStood, plantedNow, standsBefore } from "./planted-gitlinks-kept";
import { runFilesAfter, runFilesBefore, runFilesDecision, runFilesOfCall, withRunFiles } from "./run-files";
import { dropRunFiles, keepRunFiles } from "./run-files-kept";
import { FAILED_STAGE_SUBJECT, type FailedLeft, SESSION_FAILED, type StepsOf, afterFailure, envDecision, failedStageCommit, questionsOwed, sessionFailure, stageChange, stageEnded, stageRank, stepsOwed } from "./stage-outcome";
import { type NewStageQuestion, addedBlockIn, addedBlocks, readDecisionRecord } from "./decision-record-text";
import { repositoryFileText } from "./repository-file";
import { type GivenBack, stillOwed } from "./given-back";
import { putBackSession } from "./session-put-back";
import { HeldRecords, type HeldState, type PutBack, changedPaths, endedSays, notPutBackSays, recordsDecision, stageRecords } from "./session-record";
import { dropsHead, endsCommits, keepsHead } from "./session-commits-kept";
import { dropSessionTexts, keepSessionTexts } from "./session-texts-kept";
import { takenBackFolder } from "./taken-back-copies";
import { whyNoCommit } from "./worktree-stands";
import type { RoleAdapter } from "./adapters/adapter";
import type { AccountStore } from "./accounts";
import type { AccountsSubject } from "./daemon-accounts";
import type { MachineSubject } from "./daemon-machine";
import { type Hold, type HeldAccount, type PastHold, UsageHeld, limitEnd, limitEndFailure, limitEndSays, usageHold } from "./usage-hold";

/** Who a decision or a step Owlery writes on its own reading names as having made it, and no role: a decision of the kind `local`, from Owlery's read of the worktree or on a stage whose first answer was not committed (`cut-commit.ts`), and, from the round records, the decision that the rounds are not converging, the `follow-up` of a settlement and the weighing of a round whose `should` findings leave nothing to judge (`daemon-chain-run.ts`). */
export const OWLERY_DECIDES = "owlery";

/** The options of the daemon the chain's stage reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ChainStageOptions {
  now?: () => number;
  runDir?: string;
  roleAdapter: Pick<RoleAdapter, "features">;
}

/** The state of the daemon the chain's stage reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ChainStageUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as. */
  chainStaged: Set<number>;
  /** Settled once the daemon closes. */
  closes: Promise<void>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Reads a work item's workflow at a commit (`workflow-choice.ts#workflowReader`). */
  workflowOf: WorkflowReader;
  /** The acts of other subjects the chain's stage calls, by the name the root holds each subject under. */
  roleSessions: Pick<RoleSessionsSubject, "writableOf" | "beginHeadless">;
  word: Pick<WordSubject, "inWorktree">;
  pullRequest: Pick<PullRequestSubject, "mergedMeanwhile">;
  workItems: Pick<WorkItemsSubject, "whyNoRun">;
  chainStart: Pick<ChainStartSubject, "chainSet">;
  /** The bounds of every commit the daemon makes (`daemon.ts#Daemon.commitBounds`). */
  commitBounds: () => CommitBounds;
  /** The accounts, whose limit values the hold on a stage reads (`usage-hold.ts`). */
  accounts: Pick<AccountStore, "listed">;
  /** The account a session of a work item takes. */
  accountsSubject: Pick<AccountsSubject, "accountFor">;
  /** The share of a usage limit at which the hold holds a stage (`daemon-machine.ts#MachineSubject.usageHold`). */
  machine: Pick<MachineSubject, "usageHold">;
  /** The reads of the files git ignores around a stage whose session may write (`ignored-reads.ts#IgnoredReads`). */
  ignored: Pick<IgnoredReads, "before">;
}

/** The ids of the decisions the record of the work item's directory holds, none where no record stands, and undefined where it cannot be read. */
function decisionIds(directory: string | null): number[] | undefined {
  try {
    return directory === null ? [] : readDecisionRecord(repositoryFileText(join(directory, RECORD_FILE)) ?? "").decisions.map(({ id }) => id);
  } catch {
    return undefined;
  }
}

export class ChainStageSubject {
  /** The work items a person's "Start now" lets past the hold on the usage limit, each with why (`usage-hold.ts#PastHold`): no stage of the run the press starts reads the hold (`daemon-usage-hold.ts#UsageHoldSubject.startPastHold`), nor one of the run after it where `usage-hold.ts#pastHoldAfter` keeps the press for it at the run's end (`daemon-chain-run.ts#ChainRunSubject.runChain`). It stands in memory alone. */
  readonly pastHold = new Map<number, PastHold>();
  /** The records that commits of a work item's last session changed, each with what the branch's head is given back of it, by the work item: every commit made at the work item's place holds those the head still owes (`placeOf`). */
  private readonly givesBack = new Map<number, GivenBack[]>();
  /** The work items whose worktree stood elsewhere than on their branch as the stage's session ended (`putsBack`), until that stage is listed as ended: no commit of it is made before the chain's next start. */
  private readonly away = new Set<number>();
  private readonly store: ChainStageUses["store"];
  private readonly chainStaged: ChainStageUses["chainStaged"];
  private readonly closes: ChainStageUses["closes"];
  private readonly isClosed: ChainStageUses["isClosed"];
  private readonly workflowOf: ChainStageUses["workflowOf"];
  private readonly roleSessions: ChainStageUses["roleSessions"];
  private readonly word: ChainStageUses["word"];
  private readonly pullRequest: ChainStageUses["pullRequest"];
  private readonly workItems: ChainStageUses["workItems"];
  private readonly chainStart: ChainStageUses["chainStart"];
  private readonly commitBounds: ChainStageUses["commitBounds"];
  private readonly accounts: ChainStageUses["accounts"];
  private readonly accountsSubject: ChainStageUses["accountsSubject"];
  private readonly machine: ChainStageUses["machine"];
  private readonly ignored: ChainStageUses["ignored"];

  constructor(private readonly options: ChainStageOptions, uses: ChainStageUses) {
    this.store = uses.store;
    this.chainStaged = uses.chainStaged;
    this.closes = uses.closes;
    this.isClosed = uses.isClosed;
    this.workflowOf = uses.workflowOf;
    this.roleSessions = uses.roleSessions;
    this.word = uses.word;
    this.pullRequest = uses.pullRequest;
    this.workItems = uses.workItems;
    this.chainStart = uses.chainStart;
    this.commitBounds = uses.commitBounds;
    this.accounts = uses.accounts;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.ignored = uses.ignored;
  }

  /** Whether the daemon closed (`ChainStageUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /**
   * What `read` gives of a worktree's `.env` files for a stage's mark
   * (`env-files.ts#envAround`, `#stageEnvEdits`), or null where git could
   * not say, which the log then says: a stage is then marked with no edit.
   */
  private async envFiles<T>(worktree: string, read: () => Promise<T>): Promise<T | null> {
    try {
      return await read();
    } catch (error) {
      console.error(`the .env files of ${worktree} were not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** Makes one commit of a chain in a work item's worktree (`stage-commit.ts#commitRecords`), after every commit that was asked for there before it. */
  chainCommit(item: Held["item"], directory: string, files: readonly [string, ...string[]], subject: string, stage: { write?: () => void; refused?: StageRefusals; trailers?: readonly string[]; left?: LeftChange | null } = {}): Promise<void> {
    const { left = null, ...rest } = stage;
    return commitRecords({ ...this.placeOf(item, directory), left }, files, subject, rest, this.turnOf(item));
  }

  /** Where a work item's records are written, as the module of a stage's records takes it. */
  placeOf(item: Held["item"], directory: string): Place {
    return { worktree: item.worktree, branch: chainBranch(item), directory, bounds: this.commitBounds(), back: () => this.givesBack.get(item.id) ?? [], away: () => this.away.has(item.id) };
  }

  /** The turn of a work item's worktree, which a record's commit takes: after every commit or act that was asked for there, and in the order of the commits that stage the work item's record, which a person's word is written in (`daemon-word.ts#WordSubject.inWorktree`). The chain's merge of the base takes it too. */
  turnOf(item: Held["item"]): InTurn {
    return (act) => this.word.inWorktree(item.worktree, act, true);
  }

  /**
   * Runs one stage of a chain: a headless session launched as the role, in
   * the work item's worktree, listed with the chain as its newest stage,
   * the chain saying `says` while it works, `chain/says.ts#runningSays` where
   * the caller gives no sentence of its own.
   * When the session is no longer working, the stage's run is stopped and
   * its process has exited before anything else of the chain happens in the
   * worktree. `after` is then given a finished session's answer without the
   * blocks that hand over what the stage met outside its work item, the
   * calls its role's rule refused, the id and the model the session
   * named as its own, or null where it named none, and the change of the
   * record of decisions the stage's commit carries (`stage-commit.ts#Place.left`),
   * or null where none is owed: a step `left` for each action that leaves
   * the machine its answer prepared, by the
   * role, one for each finding it met outside its work item and one for each
   * block of it that Owlery did not read and that may ask or leave something
   * (`chain/answer-steps.ts#answerStepsOf`), by the role too, each question a build, a round or a fix pass asked
   * (`chain/stage-questions.ts#questionsOfStage`), and, for a role whose grant writes, up to three decisions of the kind `local`,
   * each by `owlery`: one with the `heavy:` line `chain/says.ts#ENV_HEAVY`, where a
   * `.env` file of the worktree, tracked, untracked or ignored, was made,
   * changed or removed between the session's start and its end, or a commit
   * the session made adds or changes one, that the base's `Committed env
   * files` does not name or that git ignores (`env-files.ts#stageEnvEdits`);
   * one with the `heavy:` line `run-files.ts#RUN_HEAVY`, where a file that
   * another program runs differs between the read before the session and the
   * one after it, or where one of the two reads failed, which it then says
   * (`run-files.ts#runFilesDecision`); and one, once for a work item, where
   * the stage left a commit with no signature on the branch while git's
   * settings sign commits there (`role-signing.ts#unsignedDecision`), and for every role
   * one more, where the session left a record that no role writes at the
   * stage otherwise than Owlery holds it (`session-record.ts#recordsDecision`); and what keeps the stage's commit in the run folder until it stands
   * (`stage-commit-kept.ts#commitKeeper`), which a stage whose commit the
   * chain's next run can finish hands to it (`stage-commit.ts#Place.keep`). It
   * takes and commits what the stage left, and what it gives is what this
   * gives. An answer whose `leaves:` or `asks:` block the reader refuses fails the stage,
   * as `after` throwing does. The stage is `finished` where it
   * did, and `failed`, with why, where the session failed or was stopped or
   * `after` threw; a failed stage throws a `StageStopped` with the chain's
   * sentence, and its refused calls are counted on the stage and written to
   * no record. The steps and the questions of a failed stage's answer and the decisions of
   * the kind `local` it owes that no commit of `after` took in are recorded in
   * a commit of the record of decisions alone, before the stage is listed as
   * failed (`recordFailed`), since the stage that runs again may give neither
   * and the next stage's reads before it already hold the edits. Where those
   * steps come to stand in no record, the failure says so. Where the reader
   * refuses a block, the others are kept, but for a question beside a refused
   * `asks:` block. A session that ended other than
   * finished leaves no step and no question. A block of a finding is none of these: one
   * Owlery cannot read is kept as a step and fails nothing. Each of these is decided from what the stage read
   * (`stage-outcome.ts`), and the stage is listed under the bound on a
   * chain's stages (`chain/store.ts#withNewestStage`). The
   * reads before the session of both kinds of file are kept in the run folder
   * from the session's begin until the decisions are written
   * (`run-files-kept.ts`), so what a stage that the daemon's end cut left is
   * told from them before the chain's next stage (`cut-stage-files.ts`). A
   * daemon that closed meanwhile throws too, and stores nothing. Before
   * anything else it reads the work item's pull request again where an
   * earlier stage of the chain's turn ran, and throws a `ChainStop`, listing
   * no stage and starting no session, where the stored pull request merged
   * (`merged-meanwhile.ts#MergedMeanwhile`), or where by then the daemon
   * closed or nothing can run in the work item, as one that was archived. A role that writes the frame, where the worktree holds no
   * directory for the branch, starts no session: it throws a `ChainStop`
   * with `NO_FRAME_FOLDER`, and the chain lists no stage. Where the work
   * item's `Models` row or its workflow does not read, it starts no session
   * and throws a `StageStopped` with the refusal's sentence (`launchReads`),
   * so the chain stops on it. Then, before it lists the stage, it reads the
   * hold on the usage limit of the account the session would run under
   * (`usageHoldOf`): where a value holds, it lists no stage,
   * starts no session and throws a `UsageHeld` with the chain's sentence
   * and the time every such value has reset, so the chain rests on it. No
   * stage of a run a person's "Start now" lets past it reads the hold
   * (`pastHold`). Last, the session's launch reads the budgets:
   * where the work item has nothing left of its budget, it starts no session
   * and lists no stage, and throws a `StageStopped` whose sentence names the
   * stage, the work item's budget and what the work item spent
   * (`budget-hold.ts#launchHold`); a stage that reaches its cap fails as any
   * stopped session does, with the clause the session ended with
   * (`daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless`).
   * Where the session ended other than finished, no person, no time limit
   * and no budget stopped it (`HeadlessInfo.stopped`), and the account it ran under then
   * keeps a value that names the limit reached and arrived at or after the
   * stage's start (`usage-hold.ts#limitEnd`), the stage ended at the usage
   * limit: it is `failed` with `reached: "usage"` and the clause that names
   * the account and its reset as its failure, and it throws a `UsageHeld`
   * until that value's reset time, or a `StageStopped` where the agent named
   * none, each with the sentence `usage-hold.ts#limitEndSays` gives. A
   * session a person, its time limit or its budget stopped leaves the stage a failure
   * whatever the account's values say, so the chain stops and no reset
   * starts again what the stop ended. `mayResume` is what a stage that may go
   * on from an earlier session is started with, and null for each other
   * stage: whether it does is decided as its session begins and as it starts
   * (`daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless`), and a
   * session that goes on and fails fails the stage as any other does. A stage
   * is `silent` where its answer may say nothing and the chain goes on
   * without it: a session of it that failed by itself then fails no stage,
   * and `after` is given an empty answer. One that a person, its time limit or
   * its budget stopped, or that ended at the usage limit, ends as in any other
   * stage.
   *
   * Each record of the work item's directory that no role writes at the stage
   * (`session-record.ts#stageRecords`, less each path in conflict that a pass
   * on a merge resolves, `merges.paths`) is read in the turn the session's process
   * is started in, after any wait for the machine, and again once it has
   * ended, however it ended. What differs and is no write of Owlery's is put
   * back in the worktree's turn before anything of the stage is read or
   * committed (`session-record.ts#HeldRecords`), with its text kept beside the
   * work item's other copies. What a commit of the session's changed in such a
   * record is read at the head it left, against the head it started on
   * (`session-commits.ts#committedEdits`), and the next commit of the stage
   * gives the head the record back, that of a failed stage among them, also
   * one the usage limit ended. That commit stays kept where git refuses it,
   * so the chain's next start makes it before it reads the head. Where a
   * record could not be put back, or git could not say what the session
   * committed, the stage fails with why, commits nothing and stops the chain, over any hold on the
   * usage limit. A daemon that closed puts nothing back: it leaves the texts it
   * held and the session's heads in the run folder (`session-texts-kept.ts`), and
   * the next daemon puts back from them (`cut-session-records.ts`).
   *
   * A role whose grant writes can leave a repository in the worktree that git
   * runs a program in once it enters it. So what stands there is read before
   * the session and, as the first act after it, once more
   * (`planted-gitlinks-kept.ts`). Where the second read names one, the stage
   * ends as it would have, but for its commit, or the one of what it asked
   * where it failed (`recordFailed`), which is kept and not made,
   * since its `git add` can enter the repository, and it throws a
   * `StageStopped` with the sentence that names it, over any hold on the usage
   * limit: only the person starts the chain again.
   *
   * A role whose commands commit can put a folder of the person's machine into
   * a record past the filter its git is given (`session-commits.ts`). So its
   * commits are read once it ended, and where one did, the stage ends and
   * commits as it would have, and it throws a `StageStopped` with the sentence
   * that names the commit, over any hold on the usage limit too
   * (`session-commits-kept.ts`).
   */
  async runStage<T>(workItemId: number, kind: ChainStageKind, round: number, role: RoleStage, worktree: string, prompt: StagePrompt, after: (answer: string, refused: StageRefusals, named: HeadlessSession["named"], left: LeftChange | null, keep: CommitKeeper) => Promise<T>, says: string = runningSays(kind, round), mayResume: MayResume | null = null, silent = false, merges: { paths: readonly string[]; drafts: readonly string[] } | null = null): Promise<T> {
    await this.pullRequest.mergedMeanwhile.atTurn(workItemId, "stage");
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.workItems.whyNoRun(workItemId);
    if (gone !== null) throw new ChainStop(gone);
    this.pullRequest.mergedMeanwhile.stopsMerged(workItemId);
    const directory = workItemDirectory(worktree, this.store.workItem(workItemId)?.item.branch ?? null);
    // Whether the role's commands write the repository's git folder, and so commit.
    const commits = grantOf(role).commands === "worktree";
    const read = await this.launchReads(worktree, directory, role.stage);
    const held = this.store.workItem(workItemId);
    const before = held?.item.chain;
    if (!held || !before) throw new ChainStop("the daemon no longer keeps the work item");
    const writable = this.roleSessions.writableOf(role, worktree, held.item.branch);
    if (writable === null) throw new ChainStop(NO_FRAME_FOLDER);
    // A role whose grant writes may edit a `.env` file, and commit it: its files and its head are read before the session and after it.
    const envBefore = grantOf(role).writes === "nowhere" ? null : await this.envFiles(worktree, () => envAround(worktree));
    const runOf = { id: workItemId, createdAt: held.item.createdAt, worktree: held.item.worktree };
    // It may edit a file that another program runs too, so those are read the same way. What an earlier stage that the daemon's end cut left was told before this one (`cut-stage-files.ts`).
    const runBefore = grantOf(role).writes === "nowhere" ? null : await runFilesBefore(worktree);
    const readsBefore = runBefore === null ? null : { files: "unread" in runBefore ? null : runBefore, env: envBefore, stood: decisionIds(directory) };
    // What stands inside the worktree as a repository before the session is the person's or the setup's, and the read after the session is held against it.
    const stood = grantOf(role).writes === "nowhere" ? null : await standsBefore(worktree);
    // Which files git ignores the stage changes is told by the record of the next check, which loads them as they stand.
    const ignored = grantOf(role).writes === "nowhere" ? null : await this.ignored.before(runOf, writingStages(before.stages));
    // The hold on the usage limit of the account the session would run under is read before the stage is listed and its session begins, so a held stage lists nothing and starts nothing. The launch reads the budgets after it (`beginHeadless`), so a work item at its budget that is held rests, and stops on its budget at the launch after the reset.
    // A run that "Start now" lets past it is read past it (`pastHold`).
    const hold = this.pastHold.has(workItemId) ? null : this.usageHoldOf(held);
    if (hold !== null) throw new UsageHeld(hold.says, hold.resumesAt);
    // A chain's first stage waits for the machine after a stage of a chain that already ran one in its run.
    const rank = stageRank(this.chainStaged.has(workItemId));
    this.chainStaged.add(workItemId);
    // The stage as the chain lists it. Where the session waited for the machine, its start replaces the stage with one whose `startedAt` is the start's.
    let working!: ChainStage;
    // Once the session's process has started, the stage holds its id, and once the session has named itself, its session, which the next daemon reads where this one ends before the stage does (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
    const holds = (live: Pick<ChainStage, "pid" | "boot"> | Pick<ChainStage, "session"> | Pick<ChainStage, "runFiles">): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const was = working;
      if (!chain?.stages.includes(was)) return;
      working = { ...was, ...live };
      if (working.runFiles?.length === 0) delete working.runFiles;
      this.chainStart.chainSet(workItemId, { ...chain, stages: withStageReplaced(chain.stages, was, working) });
    };
    const holdsPid = (run: { pid?: number } | undefined): void => {
      if (run?.pid !== undefined) holds(stageProcess(run.pid));
    };
    // The records no role writes at this stage, whatever its grant: what differs in them once the session ended, and is no write of Owlery's, is put back.
    const recordsList = directory === null ? null : stageRecords(worktree, directory, kind, round, merges?.paths);
    // The texts are kept in the run folder as they are held, for the next daemon where this one ends first (`cut-session-records.ts`).
    let endedAtHead: string | null = null;
    const keepsTexts = (state: HeldState | null): void => void keepSessionTexts(this.options.runDir, runOf, working, state === null || recordsList === null ? null : { ...state, records: recordsList, from: session.head, ended: endedAtHead, settled: [], drafts: merges === null ? null : [...merges.drafts] });
    const records = recordsList === null ? null : new HeldRecords(worktree, recordsList, keepsTexts);
    // The files each allowed call names, by the request's id, until the agent says that the call failed.
    const called = new Map<string, readonly string[]>();
    const names = (): void => {
      const named = withRunFiles([], [...called.values()].flat());
      if (named.join("\0") !== (working.runFiles ?? []).join("\0")) holds({ runFiles: named });
    };
    let session: HeadlessSession;
    try {
      if (stood !== null) keepsStood(this.options.runDir, runOf, stood);
      session = this.roleSessions.beginHeadless(held, { shown: prompt.shown, given: promptText(prompt) }, role, { kind, round }, worktree, writable, null, rank, read, (info) => {
        const chain = this.store.workItem(workItemId)?.item.chain;
        const was = working;
        working = { ...was, startedAt: info.startedAt };
        if (chain) this.chainStart.chainSet(workItemId, { ...chain, stages: withStageReplaced(chain.stages, was, working) });
        keepsTexts(null);
        void session.started.then(holdsPid);
      }, mayResume);
    } catch (error) {
      if (stood !== null) dropsStood(this.options.runDir, workItemId);
      // A work item with nothing left of its budget begins no session, and the chain stops with the clause that names the budget, listing no stage.
      if (error instanceof BudgetReached) throw new StageStopped(stoppedSays(kind, round, error.message));
      throw error;
    }
    working = { kind, round, state: "working", failure: null, startedAt: session.info.startedAt, endedAt: null, headlessId: session.info.id, refusals: 0, gate: null };
    this.chainStart.chainSet(workItemId, { ...before, says, stages: withNewestStage(before.stages, working) });
    // The adapter starts after this turn, so the reads are kept before anything of the session writes.
    if (readsBefore !== null) keepRunFiles(this.options.runDir, runOf, readsBefore);
    ignored?.begins(stageName(kind, round));
    keepsTexts(null);
    // A daemon that closed keeps the reads: what it leaves of the stage may be written nowhere, and the next daemon tells it from them.
    const readsNamed = (): void => {
      if (!this.closed) dropRunFiles(this.options.runDir, workItemId);
    };
    // A session that waits for the machine has not started, so what the person writes by hand meanwhile is read as theirs.
    session.starts = () => {
      records?.hold();
      // The head is read by now, and what the session commits after it is read once it ended.
      if (commits) keepsHead(this.options.runDir, runOf, session.head);
    };
    // A file that another program runs is named on the working stage before the daemon answers the call that writes it, so a window shows it before the file stands. The adapter starts after this turn, so no call comes before this stands.
    session.allowsWrite = (id, path) => {
      called.set(id, runFilesOfCall(path, worktree));
      names();
    };
    // A call that failed wrote nothing the agent knows of, so its name goes where no other call gave it. What stands at the stage's end is read from the worktree all the same.
    session.callFailed = (id) => {
      if (called.delete(id)) names();
    };
    void session.started.then(holdsPid);
    void session.naming.then((id) => holds({ session: { id, account: session.account } }));
    await Promise.race([session.ended, this.closes]);
    // The stage's process is ended before the next stage starts, and before the daemon reads or commits what the stage left.
    await (await session.started)?.stop();
    // A commit made from here on is no agent's, so a daemon that ends before it wrote down what the stage left keeps the head it left (`cut-stage-files.ts`).
    const endedOn = await worktreeHead(worktree).catch(() => null);
    // The session's commits are read on the work item's own branch, which the worktree may have left meanwhile.
    const tip = await branchHead(worktree, chainBranch(this.store.workItem(workItemId)?.item ?? held.item));
    if (readsBefore !== null) keepRunFiles(this.options.runDir, runOf, readsBefore, endedOn);
    endedAtHead = tip ?? endedOn;
    records?.keep();
    // A worktree that stands on another commit than the branch holds that commit's records, which do not say what the session changed.
    if (this.closed && endedOn !== null && endedOn === tip) records?.closes();
    if (this.closed) records?.release();
    if (this.closed) throw new ChainStop("the daemon closed");
    // Before Owlery reads or commits anything of the stage, and in the order the person's words are written in, so a press meanwhile is held with the records or comes after.
    const putBack = records === null || recordsList === null ? null : await this.putsBack(held.item, recordsList.directory, records, { from: session.head, to: tip ?? endedOn, on: endedOn }, merges);
    if (this.closed) throw new ChainStop("the daemon closed");
    // Stored before anything else of the stage, so a daemon that ends from here on leaves the next start the records to look at (`session-left.ts`).
    if (putBack !== null && (putBack.elsewhere || putBack.refused !== null)) {
      const [chain, was] = [this.store.workItem(workItemId)?.item.chain, working];
      working = { ...was, recordsLeft: true };
      if (chain) this.chainStart.chainSet(workItemId, { ...chain, stages: withStageReplaced(chain.stages, was, working) });
    }
    // The first act in the worktree, before any git that could enter a repository the session planted there. A daemon that closed leaves the record, and the next one's start of the chain reads against it.
    const planted = stood === null ? null : await plantedNow(worktree);
    if (this.closed) throw new ChainStop("the daemon closed");
    const plantedStop = stood === null ? null : endsStage(this.options.runDir, runOf, stageName(kind, round), planted);
    // The commits of the session are read before anything of the stage is committed, and the records they changed are written as the head holds them. Neither git of it enters a repository inside the worktree.
    const ofCommits = { ...runOf, branch: chainBranch(this.store.workItem(workItemId)?.item ?? held.item), baseBranch: held.item.baseBranch };
    const stage = stageName(kind, round);
    const from = session.head;
    // A branch that stands where the session found it holds no commit to read, and waits for no turn.
    const unmoved = from !== null && (tip ?? endedOn) === from;
    if (commits && unmoved) dropsHead(this.options.runDir, workItemId);
    const foldersStop = !commits || from === null || unmoved ? null : await this.turnOf(held.item)(() => endsCommits(this.options.runDir, ofCommits, `${stage.slice(0, 1).toLowerCase()}${stage.slice(1)}`, from, () => this.closed));
    if (this.closed) throw new ChainStop("the daemon closed");
    // What only the person's word goes on from, whatever the stage came to.
    const personStop = [plantedStop, foldersStop].filter((each) => each !== null).join(" ");
    let left: { gave: T } | undefined;
    // Whether the stage's commit alone waits for the person, over what was planted.
    let waits = false;
    const envEdited = envBefore === null ? null : await this.envFiles(worktree, async () => stageEnvEdits(worktree, envBefore, await envAround(worktree), held.item.baseBranch));
    const runRead = runBefore === null ? null : await runFilesAfter(worktree, runBefore);
    // A daemon that closed leaves the read before the session, and the next one reads against it.
    await ignored?.ends();
    // What git signs of the session's commits is read from the same start. Those of an earlier stage that the daemon's end cut were told before this one (`cut-stage-files.ts`). Neither git of the read enters a repository inside the worktree, so it runs over one the session left too (`role-signing.ts`).
    const start = runBefore !== null && "head" in runBefore ? runBefore.head : (envBefore?.head ?? null);
    const unsigned = await unsignedDecision(worktree, start, directory, OWLERY_DECIDES);
    if (this.closed) throw new ChainStop("the daemon closed");
    // The edits are read whether or not the stage finished: the next stage's reads before it already hold them.
    const locals = [envDecision(envEdited, kind, round, OWLERY_DECIDES), runFilesDecision(runRead, kind, round, OWLERY_DECIDES), unsigned, putBack === null || recordsList === null ? null : recordsDecision(putBack, recordsList.directory, this.options.runDir, endedSays(stageName(kind, round)), OWLERY_DECIDES)].filter((each) => each !== null);
    if (locals.length === 0) readsNamed();
    // Whether the stage's own commit took the decisions in: `after` may throw after that commit.
    let marked = false;
    let failure = sessionFailure(session.info.state, session.info.error);
    // The questions and the steps of the stage's answer that a commit of its own owes the record where the stage fails.
    let asks: NewStageQuestion[] = [];
    let steps: LeavesStep[] = [];
    const of: StepsOf = { role: role.role, stage: stageName(kind, round) };
    const endedAt = (this.options.now ?? Date.now)();
    // A session that ended other than finished, and that no person, no time limit and no budget stopped, where the account it ran under now keeps a value that names the limit reached and arrived at or after the stage's start, ended at that account's usage limit, which is no failure of its work.
    // A stop by a person, by the session's time limit or by its budget stays a failure: the stop is the person's word, the daemon's own bound or the spend the person allowed, and the account's values, kept per account, may be another session's.
    const account = failure === null || session.info.stopped !== null ? undefined : this.heldAccount(session.info.accountId ?? SYSTEM_DEFAULT_ID);
    const reached = account === undefined ? null : limitEnd(account.limits, working.startedAt, this.handsLimits);
    const limited = reached === null || account === undefined ? null : { name: account.name, value: reached };
    if (limited !== null) failure = limitEndFailure(limited.name, limited.value, endedAt);
    // A session of a `silent` stage that failed by itself is read as one that said nothing. One that a person, its time limit or its budget stopped, or that ended at the usage limit, is not.
    const unsaid = silent && failure !== null && limited === null && session.info.stopped === null;
    if (unsaid) failure = null;
    // A record that still stands as the session left it goes into no commit, so the stage ends here, and the chain rests on no limit whose reset would start it over that text.
    const unput = putBack === null || recordsList === null ? null : notPutBackSays(putBack, recordsList.directory, this.options.runDir);
    if (unput !== null) failure = failure === null ? unput : `${failure}; ${unput}`;
    if (failure === null) {
      try {
        // Each text of the stage comes out of its answer, so what the chain holds and what a commit gives are in one spelling.
        const answer = answerStepsOf(unsaid ? "" : recordRespelling(worktree)(session.info.answer), role.role);
        ({ steps } = answer);
        try {
          asks = questionsOfStage(kind, round, answer.rest);
        } catch (error) {
          throw answer.refused === null ? error : new ChainStop(`${answer.refused.message}; ${afterFailure(error)}`);
        }
        if (answer.refused !== null) throw answer.refused;
        const change = stageChange(steps, asks, of, locals, () => {
          marked = true;
        });
        const keep = commitKeeper(this.options.runDir, workItemId, { kind, round, startedAt: working.startedAt, refusals: session.refusals.length }, () => this.closed);
        left = { gave: await after(answer.rest, { kind, round, role: role.role, calls: session.refusals }, session.named, change, keep) };
      } catch (error) {
        if (this.closed) throw error;
        failure = afterFailure(error);
        waits = error instanceof CommitKept;
        // The kept commit holds them, and the chain's next start makes it.
        if (error instanceof CommitKept) [asks, steps] = [[], []];
      }
      // The stage's commit holds the decisions, or what is kept of a refused one does.
      if (marked) readsNamed();
    }
    // Nothing of the session was put back, so the stage ends here whatever it came to, and says what the chain's next start reads (`cut-commit.ts#finishCut`).
    if (putBack?.elsewhere === true) {
      const away = `the worktree was not on the branch ${chainBranch(this.store.workItem(workItemId)?.item ?? held.item)} when the stage ended, so Owlery put no record back: read the work item's records once the worktree is back on that branch, before you start the chain again`;
      [failure, left] = [failure === null ? away : `${failure}; ${away}`, undefined];
    }
    if (left === undefined) {
      // A stage that failed may have committed nothing of its own, so what it left for the person, what it asked and what it changed on the machine is recorded in a commit of its own, before the stage is listed as failed: a daemon that ends meanwhile leaves the commit kept.
      const keep = commitKeeper(this.options.runDir, workItemId, { kind, round, startedAt: working.startedAt, refusals: session.refusals.length }, () => this.closed);
      const recorded = unput !== null ? { marks: false, lost: false } : await this.recordFailed(held.item, { left: { steps, asks, locals }, of, wrote: grantOf(role).writes !== "nowhere", marked, waits, directory, stops: failure ?? SESSION_FAILED, keep: limited === null || this.givesBack.has(workItemId) || this.away.has(workItemId) ? keep : null });
      if (recorded.marks) readsNamed();
      // A daemon that closed during that commit stores nothing of the stage, since the next one refuses a start over what a pass listed as failed left, and reads from the kept commit what the stage came to.
      if (this.closed) throw new ChainStop("the daemon closed");
      if (recorded.lost) failure = `${failure ?? SESSION_FAILED}; the steps its answer left for the person stand in no record, so read them in the session's answer`;
    }
    // Kept past its commit, one would take back the same change where the person makes it again. One that no commit holds and no kept commit names waits for the next commit of the work item.
    if ((await this.owedBack(held.item)).length === 0 || readKept(this.options.runDir, workItemId).is === "kept") this.givesBack.delete(workItemId);
    this.away.delete(workItemId);
    const listed = working;
    const ended = stageEnded(withoutLive(listed), failure, endedAt, session.refusals.length, limited === null ? undefined : "usage");
    const chain = this.store.workItem(workItemId)?.item.chain;
    if (chain) this.chainStart.chainSet(workItemId, { ...chain, stages: withStageReplaced(chain.stages, listed, ended) });
    // Listed as ended, the stage is no cut one, and what it left stands told or kept.
    dropSessionTexts(this.options.runDir, workItemId);
    if (left === undefined) {
      if (personStop !== "") throw new StageStopped(waits && plantedStop !== null ? personStop : `${personStop} ${stoppedSays(kind, round, failure ?? SESSION_FAILED)}`);
      // A stage that ended at the usage limit rests the chain until the limit resets, and stops it where the agent named no reset time.
      if (limited !== null && unput === null) {
        const says = limitEndSays(kind, round, limited.name, limited.value, endedAt);
        if (limited.value.resetsAt === null) throw new StageStopped(says);
        throw new UsageHeld(says, limited.value.resetsAt);
      }
      throw new StageStopped(stoppedSays(kind, round, failure ?? SESSION_FAILED));
    }
    if (personStop !== "") throw new StageStopped(personStop);
    return left.gave;
  }

  /**
   * Puts back what a stage's session changed in the records no role writes at
   * the stage, in the worktree's turn (`session-put-back.ts#putBackSession`),
   * where what its commits between the two heads changed is what the next
   * commit gives back (`givesBack`). Where the worktree stands elsewhere than
   * on the work item's branch, what the session committed on it waits for the
   * commit the chain's next start makes (`away`). It gives null where the session changed none and the
   * worktree stands on the branch, and it throws nothing.
   */
  private async putsBack(item: Held["item"], directory: string, records: HeldRecords, heads: { from: string | null; to: string | null; on: string | null }, merges: { drafts: readonly string[] } | null): Promise<PutBack | null> {
    this.givesBack.delete(item.id);
    this.away.delete(item.id);
    const [differs, moved] = [records.differ(), records.started && (heads.from === null || heads.from !== heads.to || heads.on !== heads.to)];
    if (!differs && !moved) return null;
    return this.turnOf(item)(async () => {
      const branch = chainBranch(this.store.workItem(item.id)?.item ?? item);
      const back = await putBackSession({ worktree: item.worktree, branch, directory, records, from: heads.from, to: heads.to, merges, copies: takenBackFolder(this.options.runDir, item.id) }, moved);
      if (back.elsewhere) this.away.add(item.id);
      if (back.refused === null && back.commits.length > 0) this.givesBack.set(item.id, back.commits.map(({ gives }) => gives));
      return changedPaths(back).length === 0 && back.refused === null && !back.elsewhere ? null : back;
    });
  }

  /** What the head of a work item's branch still owes of `givesBack`, all of it where git cannot say. */
  private async owedBack(item: Held["item"]): Promise<GivenBack[]> {
    const gives = this.givesBack.get(item.id) ?? [];
    return stillOwed(item.worktree, gives, `refs/heads/${chainBranch(item)}`).catch(() => gives);
  }

  /**
   * Records in the work item's record of decisions what a failed stage left
   * for the person, asked and changed on the machine that no commit holds
   * (`stage-outcome.ts#failedStageCommit`). `marks` says whether it owed a
   * decision of the kind `local`, which then stands in the record or in what
   * is kept of its commit, and `lost` whether a step of its answer stands in
   * neither, as where the record cannot be written and no commit is kept. Where the
   * stage's session may write, `wrote`, the commit takes the folders of the
   * person's machine out of the records the head holds (`StageRecords.swept`). The commit is kept in the run folder until it
   * stands, as a stage's own is (`stage-commit-kept.ts`), so the chain's next
   * start makes one the daemon's end cut and then stops with the stage's
   * failure, `stops`. That of a stage that ended at the usage limit is not
   * (`keep` is null): the chain rests on the limit, and the next start would
   * stop it. A commit git refuses is logged and kept no longer:
   * what it holds stands written in the record, for the next commit of it. It
   * stays kept, for the chain's next start to make and go on from, where the
   * worktree can take no commit, as with a merge under way, whose take-back
   * takes what is written with it, and where the record does not hold all of
   * it, as where a repository the stage planted holds the commit back and
   * nothing is written. So does one that gives the head back a record the
   * stage's session changed in a commit of its own (`givesBack`), since the
   * chain's next start would otherwise read that change at the head, and it is
   * kept for a stage the usage limit ended too: the next start makes it and
   * goes on, since the stage is listed with the sentence it stops with. Such a
   * commit is made where the stage owes the record nothing else. It throws
   * nothing.
   */
  private async recordFailed(item: Held["item"], stage: { left: FailedLeft; of: StepsOf; wrote: boolean; marked: boolean; waits: boolean; directory: string | null; stops: string; keep: CommitKeeper | null }): Promise<{ marks: boolean; lost: boolean }> {
    const { directory, left } = stage;
    if (directory === null) return { marks: false, lost: left.steps.length > 0 };
    const { worktree } = item;
    const record = relative(worktree, join(directory, RECORD_FILE)).split("\\").join("/");
    // A head git does not read is taken to hold none: a step or a question the record holds already is not written again.
    const committed = left.steps.length === 0 && left.asks.length === 0 ? null : await worktreeHead(worktree).then((head) => fileAt(worktree, head, record)).catch(() => null);
    const steps = stepsOwed(committed ?? "", left.steps);
    // A commit of the stage that is kept gives them back itself.
    const back = stage.waits ? [] : await this.owedBack(item);
    const own = failedStageCommit({ steps, asks: questionsOwed(committed ?? "", left.asks), locals: left.locals }, stage.of, stage.marked, directory) ?? (back.length === 0 ? null : { files: [join(directory, RECORD_FILE)] as [string], subject: FAILED_STAGE_SUBJECT, marks: false, left: (text: string) => text });
    if (own === null) return { marks: false, lost: false };
    let kept = false;
    try {
      const place = this.placeOf(item, directory);
      await this.turnOf(item)(async () => {
        const { before, after } = changedRecord(directory, own.left);
        try {
          await commitRecords({ ...place, left: own.left, ...(stage.keep === null ? {} : { keep: stage.keep }) }, own.files, own.subject, { stops: stage.stops, ...(stage.wrote ? { swept: true } : {}) });
        } catch (error) {
          const written = (): boolean => {
            const text = repositoryFileText(join(directory, RECORD_FILE)) ?? "";
            return addedBlocks(before ?? "", after).every((block) => addedBlockIn(text, block) !== null);
          };
          if (error instanceof CommitKept && back.length === 0 && (await whyNoCommit(worktree, place.branch)) === null && !this.closed && written()) dropKeptCommit(this.options.runDir, item.id);
          throw error;
        }
      });
    } catch (error) {
      kept = error instanceof CommitKept;
      console.error(`what a failed stage of work item ${String(item.id)} left for the person, asked or changed on the machine was not committed to its record: ${error instanceof Error ? error.message : String(error)}`);
    }
    return { marks: own.marks, lost: !kept && steps.length > 0 && !this.holdsSteps(directory, steps) };
  }

  /** Whether the worktree's record of decisions holds each of the steps, `left`. One that cannot be read holds none. */
  private holdsSteps(directory: string, steps: readonly LeavesStep[]): boolean {
    try {
      return stepsOwed(repositoryFileText(join(directory, RECORD_FILE)) ?? "", steps).length === 0;
    } catch {
      return false;
    }
  }

  /**
   * What holds a stage of the work item's chain on the usage limit
   * (`usage-hold.ts#usageHold`), or null where nothing does: the values of
   * the account a stage's session would run under, as
   * `daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless` resolves it,
   * under the person's share (`daemon-machine.ts#MachineSubject.usageHold`)
   * and at the daemon's clock. Through an adapter that declares no accounts a
   * session runs under none, and its values are kept as System default's. The
   * hold's turn reads it too (`daemon-usage-hold.ts#UsageHoldSubject`).
   */
  usageHoldOf({ item, repository }: Held): Hold | null {
    const accountId = this.options.roleAdapter.features.includes("accounts") ? this.accountsSubject.accountFor(null, item, repository) : SYSTEM_DEFAULT_ID;
    return usageHold(this.heldAccount(accountId), this.handsLimits, this.machine.usageHold(), (this.options.now ?? Date.now)());
  }

  /** What the hold on the usage limit reads of the account `id`, System default among them (`usage-hold.ts#HeldAccount`), or nothing where the daemon keeps no account of it. */
  private heldAccount(id: number): HeldAccount | undefined {
    return this.accounts.listed().find((account) => account.id === id);
  }

  /** Whether the role adapter hands over limit values, without which nothing holds a stage and no stage ends at the usage limit. */
  private get handsLimits(): boolean {
    return this.options.roleAdapter.features.includes("limits");
  }

  /**
   * What a stage's launch reads of the work item at `directory` of the
   * worktree, both as the worktree's head holds them: the work item's choice
   * of a model for `stage` from its `Models` row (`stage-models.ts#routedModels`),
   * none where it has no directory, and its workflow (`workflow-choice.ts#workItemWorkflow`),
   * which the key alone chooses where it has none. A row that does not read
   * and a workflow that does not read each throw a `StageStopped` with the
   * refusal's sentence, which names the file and the key, or the row, so no
   * session starts on a model or a workflow nobody chose. The chain's run
   * reads the workflow here too where a prompt names the stages' models
   * (`daemon-chain-run.ts#ChainRunSubject.runRoute`).
   */
  async launchReads(worktree: string, directory: string | null, stage: StageName): Promise<LaunchReads> {
    try {
      const head = await worktreeHead(worktree);
      const routed = (await routedModels(worktree, directory, head)).get(stage) ?? null;
      return { routed, workflow: await this.workflowOf(worktree, directory, head) };
    } catch (error) {
      if (error instanceof ModelsRowRefusal || error instanceof WorkflowRefusal) throw new StageStopped(error.message);
      throw error;
    }
  }

  /**
   * The skeleton of the workflow the work item at `directory` of the
   * worktree runs at the commit `head`, the one its standing was read at
   * (`chain/skeletons.ts#skeletonOf`), which the chain's run reads the step of
   * at each step. A `directory` that is null holds no routing yet, and the
   * key of the records root's `config.json` alone chooses the workflow
   * (`workflow-choice.ts#workItemWorkflow`). A workflow that does not read throws a `StageStopped` with
   * the refusal's sentence, as `launchReads` throws it, so no step is owed
   * under a skeleton nobody chose.
   */
  async skeletonAt(worktree: string, directory: string | null, head: string): Promise<SkeletonName> {
    try {
      return skeletonOf(await this.workflowOf(worktree, directory, head));
    } catch (error) {
      if (error instanceof WorkflowRefusal) throw new StageStopped(error.message);
      throw error;
    }
  }

  /**
   * Stops the gate's step and the inspection's before the command or
   * the session starts, as the chain command's `gate`, `owed` and `inspect`
   * do (`chain-command-here.ts#inspectorHere`): it reads the work item's
   * workflow at `head`, the commit the step was read at, and throws a
   * `StageStopped` with the refusal's sentence where the workflow or the
   * inspector module it names does not read, and with
   * `inspector-repository.ts#moduleChangedSays` where the branch changed that
   * module's file or a file of its folder since the commit `head` last shared
   * with the base the chain reads (`inspector-repository.ts#moduleChanged`).
   * A daemon given no bundle reads no workflow, and stops nothing here.
   */
  async inspectorUnchanged(worktree: string, directory: string | null, head: string, base: ChainBase): Promise<void> {
    let workflow: Workflow | null;
    try {
      workflow = await this.workflowOf(worktree, directory, head);
    } catch (error) {
      if (error instanceof WorkflowRefusal) throw new StageStopped(error.message);
      throw error;
    }
    if (workflow === null) return;
    const changed = await moduleChanged(worktree, workflow.inspector, head, base.reads);
    if (changed.length > 0) throw new StageStopped(moduleChangedSays(workflow.inspector, changed));
  }

  /**
   * Stops a step of the chain before any session or command starts, as the
   * chain command's subcommands do (`chain-command-here.ts#acceptedHere`),
   * where the list of accepted inspectors the base holds leaves out the
   * work item's inspector module, or does not read
   * (`accepted-inspectors.ts#acceptedRefusal`): it reads the list at the
   * name git reads the base at, `base.reads`, and the module the work item's
   * workflow names at `head`, the commit the step was read at
   * (`workflow-choice.ts#inspectorChoiceAt`), asking git for the base's
   * commit through `reads`, the step's reads at the head
   * (`daemon-chain-start.ts#baseReads`), and throws a `StageStopped`
   * with the refusal's sentence, or with the choice's where a list reads
   * and the choice does not.
   */
  async inspectorAccepted(worktree: string, directory: string | null, head: string, base: ChainBase, reads: BaseReads): Promise<void> {
    let refused: string | null;
    try {
      refused = await acceptedRefusal(worktree, base.reads, (name) => reads.commitNamed(name), async () => (await inspectorChoiceAt(worktree, directory, head)).inspector);
    } catch (error) {
      if (error instanceof WorkflowRefusal) throw new StageStopped(error.message);
      throw error;
    }
    if (refused !== null) throw new StageStopped(refused);
  }
}
