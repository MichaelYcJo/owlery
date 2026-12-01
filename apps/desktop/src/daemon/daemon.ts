import { timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { dirname, isAbsolute, join, relative } from "node:path";
import { WebSocketServer, type WebSocket } from "ws";
import { type ModelChoice } from "../shared/stage-models";
import { type Chain, type ChainStage, type ChainStageKind, type Changes, type ClientMessage, type CommitInfo, type CommitMark, type Decision, type DecisionKind, type GateRun, type HeadlessInfo, type LedgerEntry, type PaneKind, type PaneKindInfo, type Repository, type RoleStage, type Inspection, type TakenWork, type BackRecords, type ServerMessage, type SessionInfo, SYSTEM_DEFAULT_ID, UNAUTHORIZED, type WorkItem, type WorkItemRoute } from "../shared/protocol";
import type { RoleAdapter } from "./adapters/adapter";
import {
  type Ask,
  type ChainBase,
  CHAIN_STAGES_KEPT,
  ChainStop,
  GATE_AGAIN_SAYS,
  GATE_STOPPED_BEFORE_START,
  GATE_WAITS_SAYS,
  ORCHESTRATOR,
  PARKED_SAYS,
  ROUTE_NOT_OWED_SAYS,
  ROUNDS_CEILING,
  INSPECTOR,
  INSPECTION_RULING_SUBJECT,
  UNDECIDED_CEILING,
  type StagePrompt,
  type StageRefusals,
  StageStopped,
  type Standing,
  type Step,
  baseOf,
  ceilingSays,
  chainStoppedSays,
  ENV_HEAVY,
  envDecided,
  envEdits,
  stageName,
  convergenceDecided,
  convergenceOf,
  convergencePrompt,
  type Fold,
  foldDecided,
  foldOf,
  foldPrompt,
  earlierRunSays,
  endedWith,
  gateBefore,
  gateNotRunSays,
  withGateInput,
  leftOpen,
  leftOpenAgain,
  notConvergingSays,
  passedBefore,
  heavyUnreadSays,
  leftStepsOf,
  undecidedCeilingSays,
  promptText,
  recordedBase,
  roundBase,
  rulingPrompt,
  rulingsOf,
  runningSays,
  clearedSays,
  dayOf,
  type OrchestratorRoute,
  routeHistory,
  routeJudgedSays,
  routeJudgmentOf,
  reviewedSays,
  DESIGN_FILE,
  FRAME_FOLDER,
  framedSays,
  paneWorksSays,
  unplannedSays,
  type RouteAnswer,
  standingOf,
  stepOwed,
  stoppedSays,
  twiceFailedWhy,
  undecidedAsk,
  withheldSays,
} from "./chain";
import { RECORD_FILE, ROUTING_FILE, withDecision, withStep, workItemDirectories, workItemDirectory, ModelsRowRefusal } from "./decision-record";
import { GATE_LIMIT_MS, GATE_OUTPUT_CHARS, GATE_OUTPUT_FOLDER, type GateProcess, outputCut, runListing, startGate } from "./gate";
import type { HoldAwake, WakeDisplay } from "./keep-awake";
import { StageModelsStore } from "./stage-models";
import { type Workflow, loadWorkflow } from "./workflow";
import { LastLook } from "./last-look";
import { watchMemory } from "./heavy-runs";
import { BROAD_GATE_NAME } from "./machine-turns";
import { type GivenTurn, type RouteLine, type RouteReply, type StageLine, type TurnGiver } from "./turn-socket";
import type { QueueRank } from "./agent-queue";
import type { MachineReader } from "./machine";
import { MachineSubject } from "./daemon-machine";
import { type Handlers, dispatch, handlerTable } from "./daemon-handlers";
import { AccountStore } from "./accounts";
import { AccountsSubject } from "./daemon-accounts";
import { type PaneCommand, type PaneStart, PanesSubject, type Session } from "./daemon-panes";
import { type HeadlessSession, NO_FRAME_FOLDER, RoleSessionsSubject } from "./daemon-role-sessions";
import { type RecordRead, RecordSubject } from "./daemon-record";
import { COMMIT_CLOSE_WAIT_MS, WordSubject, type WordTries } from "./daemon-word";
import { RouteSubject } from "./daemon-route";
import { RepositoriesSubject } from "./daemon-repositories";
import { WorkItemsSubject } from "./daemon-work-items";
import { CreationSubject } from "./daemon-creation";
import { ReadsSubject } from "./daemon-reads";
import { PullRequestSubject } from "./daemon-pull-request";
import { chainBranch } from "./daemon-chain-branch";
import { ChainStartSubject, baseReads, withoutPid } from "./daemon-chain-start";
import { cutText } from "./daemon-text";
import { Ledger } from "./ledger";
import { RecordTimes } from "./record-times";
import { type Held, RepositoryStore, setAsideNotice } from "./repositories";
import { type InTurn, type Lists, type Place, type RecordChange, buildStage, commitRecords, declaredDirectory, fixPassStage, frameStage, gateOwed, recordBuild, recordFixPass, recordFrame, recordGate, recordNoBatch, recordRound, recordRouteJudgment, recordVerdict, reframeStage, roundStage, routeStage, inspectionStage } from "./stage-records";
import { grantOf } from "./role-grants";
import type { Verdict } from "./inspection-records";
import { noBackRecords, backRecords } from "./inspection-sheet-records";
import { workItemInspection } from "./inspection-state";
import type { StopCounts } from "./stop-record";
import { writeWholeFile } from "./whole-file";
import { BaseFetches, type BaseReads, blobAt, branchHead, type CommitBounds, commitNamed, fileAt, ignoredEnvFiles, standsAt, whyNoCommit, whyNoCommitFrom, worktreeHead } from "./worktrees";

/** Who a decision of the kind `local` names as having made it: Owlery's own read of the worktree, and no role's. */
const OWLERY_DECIDES = "owlery";

/** The grounds of a decision of the kind `local`. */
const ENV_GROUNDS = "Owlery read the hash of each ignored `.env` file of the worktree before the stage and after it.";

/** What the records say for the inspection sheet as a client is sent it: each string cut at `daemon-text.ts#STATE_TEXT_CHARS`. */
function backRecordsOf(records: BackRecords): BackRecords {
  const { record, lapsedBy } = records;
  return {
    head: records.head,
    record: record === null ? null : { ...record, commit: cutText(record.commit), branch: cutText(record.branch), base: cutText(record.base), item: cutText(record.item), gate: cutText(record.gate), builtBy: record.builtBy.map(cutText), inspectedBy: cutText(record.inspectedBy), model: cutText(record.model), rules: cutText(record.rules) },
    lapsedBy: lapsedBy === null ? null : { commit: lapsedBy.commit, subject: cutText(lapsedBy.subject) },
    rounds: records.rounds.map((round) => ({
      ...round,
      findings: round.findings.map((finding) => ({
        ...finding,
        says: cutText(finding.says),
        severity: cutText(finding.severity),
        places: finding.places.map(({ path, lines }) => ({ path: cutText(path), lines: cutText(lines) })),
        close: finding.close === null ? null : { ...finding.close, home: cutText(finding.close.home), answer: cutText(finding.close.answer) },
      })),
    })),
    refusals: records.refusals,
    unreadRefusals: records.unreadRefusals,
    left: records.left.map((stage) => ({ ...stage, paths: stage.paths.map(cutText), read: cutText(stage.read) })),
  };
}

/** The commit a work item's records are read at for its inspection sheet: its branch's head, or its worktree's `HEAD` for a work item with no branch yet. It throws the sentence that names the head it cannot read. */
async function recordsHead({ item, repository }: Held): Promise<string> {
  // A work item with no branch yet is read at its worktree's `HEAD`, and no routing names its directory, so it holds no records of an inspection.
  const head = item.branch === null ? await worktreeHead(item.worktree).catch(() => null) : await branchHead(repository.folder, item.branch);
  if (head === null) throw new Error(item.branch === null ? `Owlery cannot read the head of the worktree ${item.worktree}.` : `Owlery cannot read the head of the branch ${item.branch}.`);
  return head;
}

/** Whether a client's path names a place inside a work item's directory: a path from the directory with no empty start, so not from the disk's top, and no `..` part. */
function insideDirectory(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !isAbsolute(path) && !path.split(/[\\/]/u).includes("..");
}

export interface DaemonOptions {
  token: string;
  /** The kinds of pane a client may open, as `ready` offers them. */
  paneKinds: readonly PaneKindInfo[];
  /** The command of a new pane of that kind, given the pane's id and what its start holds. */
  commandFor: (kind: PaneKind, id: number, start: PaneStart) => PaneCommand;
  /** The command of a setup pane, given the command a repository's `.worktreesetup` holds and the pane's id; `setupPaneCommand` of the daemon's environment when absent. */
  setupCommandFor?: (command: string, id: number) => PaneCommand;
  /** The adapter every headless session is started through. */
  roleAdapter: RoleAdapter;
  /** Where the repositories and their work items are kept, in `repositories.json`, the accounts, in `accounts.json`, the last look, in `last-look.json`, the choice of when to keep the Mac awake, in `keep-awake.json`, the person's default model of each stage, in `stage-models.json`, the caps a person set on the machine, in `limits.json`, the times the daemon first read each block of a work item's record at, in `record-times.json`, the cost ledger, in `ledger.jsonl`, what each work item's newest broad gate printed, in `gate-output/`, and what each heavy command took, in `heavy-runs.jsonl`, and the scratch folder of each headless session whose commands write in one, in `scratch/`; without it the first nine are in memory alone, no heavy command's run is kept, and each scratch folder is made under the system's temporary folder. */
  runDir?: string;
  /** The load average of the last minute, read at each call, or null where none is read. A daemon given none reads no load, and reads no broad gate's run as over the machine's load by its load. */
  load?: () => number | null;
  /** The machine's cores, which a load is compared with. A daemon given none reads no run as over the machine's load by its load, and a second run waits for no load. */
  cores?: number;
  /** How long a second run of a broad gate waits, at most, for the load to come to the cores or under, and how often it reads the load meanwhile; `CALM_WAIT_MS` and `LOAD_EVERY_MS` of `machine-turns.ts` when absent. */
  calm?: { waitMs: number; pollMs: number };
  /** How often the daemon reads the load while a heavy command holds or waits for a turn; `LOAD_EVERY_MS` when absent. */
  loadEveryMs?: number;
  /** How the daemon holds the Mac awake. A daemon given none holds nothing, sends no `keepAwake` and takes no choice. */
  holdAwake?: HoldAwake;
  /** The role bundle whose workflow names each stage's model, read at each launch and at each `ready`. A daemon given none reads no workflow: it launches a stage with no default with no model, so the adapter reads its stage's, and names no stage's workflow model to a client. */
  bundleDir?: string;
  /** How the daemon turns the display on at a heavy command's start, under every choice but `never`. A daemon given none wakes nothing. */
  wakeDisplay?: WakeDisplay;
  /** How the daemon reads the machine it runs on. A daemon given none keeps no cap, sends no `machine` and takes no `setCaps`. */
  machine?: MachineReader;
  /** The version of Owlery this daemon is, which the workflow a setup of the records place writes fetches the check at, and which a verdict block names as the version of the rules. A daemon given none plans and sets up no records place, and writes no verdict. */
  version?: string;
  /** Where worktrees are made; `worktreesRoot` of the daemon's environment when absent. */
  worktreesRoot?: string;
  /** The source of randomness a work item nobody named is named from; `Math.random` when absent. */
  random?: () => number;
  /** The clock a work item's `createdAt`, a headless session's `startedAt`, a look's `at`, a session's `stateSince` and the time a fetch of a base ended at are read from. */
  now?: () => number;
  /** How long one fetch of a base may take before the daemon ends it; `BASE_FETCH_MS` when absent. */
  baseFetchMs?: number;
  /** How long the result of a fetch of a remote's branch serves a creation from that branch, read from `now`; `BASE_FRESH_MS` when absent. */
  baseFreshMs?: number;
  /** How long the daemon waits between two reads of the work items' new commits, apart from the read each hello starts. */
  commitPollMs?: number;
  /** How long each commit the daemon makes may run before it is ended; `COMMIT_LIMIT_MS` of `worktrees.ts` when absent. */
  commitLimitMs?: number;
  /** How long the daemon's close waits for the commits under way before it ends them; `COMMIT_CLOSE_WAIT_MS` when absent. */
  commitCloseWaitMs?: number;
  /** How often the pass over the person's words that no commit holds turns; `WORD_PASS_MS` of `daemon-word.ts` when absent. */
  wordPassMs?: number;
  /** How long after the first failed try to commit a word of the person's the daemon tries again; `WORD_RETRY_MS` of `daemon-word.ts` when absent. */
  wordRetryMs?: number;
  /** How long a hello's answer waits for the read of the work items' new commits. It stays under the second the app gives a daemon to answer (`answers` of src/main/daemon-client.ts). */
  readyWaitMs?: number;
  /** How long the answer to a `readLists` waits, from the start of the reads it asked for, for the reads of the open pull requests; 5 seconds when absent. A pull request read later reaches every client in the watch's own inbox. */
  listsWaitMs?: number;
  /** How long a pane of a kind that reports state may send no event after its start before it is listed as waiting; 10 seconds when absent. */
  silentStartMs?: number;
  /** How long the watch of a working pane's session log waits for a log that does not stand yet; `SESSION_LOG_WAIT_MS` of `session-log.ts` when absent. */
  sessionLogWaitMs?: number;
  /** How long the daemon waits for the processes of the panes it ended to exit, and for the headless runs it stopped to end, before it refuses what ended them where a pane's has not; 3 seconds when absent. */
  endWaitMs?: number;
  /** How long a headless session may work, from its start, before the daemon stops it; `HEADLESS_LIMIT_MS` of `daemon-role-sessions.ts` when absent. A session that waits for the machine runs no limit until it starts. */
  headlessLimitMs?: number;
  /** How often the daemon reads the resident memory of the agents while one lives, where it was given a reader of the machine; `MEASURE_MS` of `daemon-machine.ts` when absent. */
  measureMs?: number;
  /** How long a refresh of an account's usage may run, from its start, before the daemon stops it; `REFRESH_LIMIT_MS` of `daemon-accounts.ts` when absent. */
  refreshLimitMs?: number;
  /** How many of the headless sessions that ended the daemon keeps, apart from the ones still working; `HEADLESS_KEPT` of `daemon-role-sessions.ts` when absent. */
  keptHeadless?: number;
  /** The round a chain stops at where it leaves a finding open, whatever the orchestrator would answer; `ROUNDS_CEILING` of `chain.ts` when absent. */
  roundsCeiling?: number;
  /** For how many `undecided` verdicts of one inspection the daemon asks the orchestrator for a ruling before the next one stops the chain with no ruling asked; `UNDECIDED_CEILING` of `chain.ts` when absent. */
  undecidedCeiling?: number;
  /** How long a broad gate's command may run, from its start, before the daemon ends it; `GATE_LIMIT_MS` of `gate.ts` when absent. */
  gateLimitMs?: number;
  /** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end before it sends `SIGKILL` (`daemon-chain-start.ts#ChainStartSubject.resumeCut`); `CUT_WAIT_MS` of `daemon-chain-start.ts` when absent. */
  cutWaitMs?: number;
  /** The environment a broad gate's command runs with. When absent, it is a pane's without the variables that say a terminal stands and without the variables of the pane the daemon was started from (`hooks.ts#PANE_VARIABLES`), with the `PATH` the person's interactive login shell prints, which the daemon asks that shell for once (`gate.ts#gateEnvironment`). */
  gateEnv?: Record<string, string>;
  /** How many of the last characters a broad gate's command printed the daemon keeps; `GATE_OUTPUT_CHARS` of `gate.ts` when absent. */
  gateOutputChars?: number;
  /** The command and the first arguments the person's `gh` is started with. When absent, it is the `gh` the `PATH` of the broad gate's environment holds, which is the person's login shell's where `gateEnv` is absent. */
  gh?: readonly [string, ...string[]];
  /** How long one call of `gh`, and the push of a branch, may run before the daemon ends it; `GITHUB_LIMIT_MS` of `github.ts` when absent. */
  githubLimitMs?: number;
  /** How long the watch waits between two reads of an open pull request while its checks run, or while GitHub's head is not the commit the stage pushed; `PR_POLL_MS` of `github.ts` when absent. */
  prPollMs?: number;
  /** How long the watch waits between two reads of any other open pull request, and after a read that failed; `PR_REST_POLL_MS` of `github.ts` when absent. */
  prRestPollMs?: number;
  /** How long a client has to present the token. */
  helloTimeoutMs?: number;
  /** How long the daemon waits, with no session alive, no headless session working, no chain running and no client connected, before it asks to exit. */
  idleExitMs?: number;
  onIdle?: () => void;
}

/** A broad gate that asked for its turn on the machine: its process once the command started, what ends its ask before then, the wait for its time limit, and what stopped it before it ended by itself, once something did, with the second half of the sentence that says so. */
interface RunningGate {
  process: GateProcess | undefined;
  asking: AbortController;
  limit: NodeJS.Timeout | undefined;
  stopped: { by: "limit" | "request" | "daemon"; why: string } | null;
}

/**
 * Owns the terminal sessions and their output, and the headless sessions and
 * their answers, and outlives the window. A
 * client reaches it over WebSocket on the loopback address and is refused
 * unless its first message carries the token.
 */
export class Daemon {
  private readonly sessions = new Map<number, Session>();
  // Each client, with the sessions whose output it receives: the ones it opened or attached and has not detached since.
  private readonly clients = new Map<WebSocket, Set<number>>();
  // The clients that said hello and were not yet sent `ready`. Nothing is sent to one before its `ready`, which carries the lists whole.
  private readonly greeting = new Set<WebSocket>();
  private server: WebSocketServer | undefined;
  // The headless sessions, by an id counted apart from the panes'. They live in memory alone.
  private readonly headless = new Map<number, HeadlessSession>();
  private idleTimer: NodeJS.Timeout | undefined;
  private readonly store: RepositoryStore;
  // The logins of the person's agent and the default one.
  private readonly accounts: AccountStore;
  // The accounts: their adds and sign-ins, their removal, the default one and their names, the read of their logins, the config folders a launch under one is given, and the refresh of their usage.
  private readonly accountsSubject: AccountsSubject<Session>;
  private readonly lastLook: LastLook;
  // The machine: its caps, the measures of the agents' memory and of the worktrees, the turns of the heavy commands, its reading, and the hold that keeps the Mac awake.
  private readonly machine: MachineSubject;
  // The panes: a pane's start and its process, the change of a running pane's account, the setup of a new worktree in a pane, the session log of a pane's agent, and the events and the state of that agent.
  private readonly panes: PanesSubject;
  // The role sessions: a headless session's start, its time limit and its stop, its scratch folder and what it may write, the queue for a place under the cap on agents, and its entry of the ledger.
  private readonly roleSessions: RoleSessionsSubject;
  // The record: the decisions, the questions and the steps of a work item's record, its read for the lists, and the times of its blocks.
  private readonly record: RecordSubject;
  // The person's word: a reversal, an answer, a step marked taken and the batch of a request's answers, and the commit of the person's words with its pass and its retries.
  private readonly word: WordSubject;
  // The route: the person's change of a work item's route in its view and its commit, the models a routing names and the person's default of each stage, and what the chain command asks and keeps of a route.
  private readonly route: RouteSubject;
  // The repositories: adding, setting and removing one, its groups, its records place, and a repository as the lists carry it.
  private readonly repositories: RepositoriesSubject;
  // The work items: what a person sets on one, its rename, archive, restore and deletion, the end of its sessions, why nothing runs in it, the stage a pane told of it, and a work item as the lists carry it.
  private readonly workItems: WorkItemsSubject;
  // The creation of a work item, from issues and by hand-over among it, its plan, the fetch of its base, and the reads of the issues it picks from.
  private readonly creation: CreationSubject;
  // The reads from outside: the read from git of each work item's new commits and of its branch, with its record, and the branch such a read gives a work item with no branch yet.
  private readonly reads: ReadsSubject;
  // The pull request: the chain's stage that opens it, the watch that reads it again from GitHub, and the merge Owlery makes, with the environment and the person's `gh` these run with.
  private readonly pullRequest: PullRequestSubject;
  // The chain's start: the start of a work item's chain, after a creation and by a hand-over among it, the resume of a chain that rests, the start again of a chain the daemon's end cut, the hold of a request's batch, why a chain cannot start, and the write of a chain's state.
  private readonly chainStart: ChainStartSubject;
  // The handler of each kind of message a subject answers. A kind the table holds no handler of falls to `handle`.
  private readonly handlers: Handlers;
  private readonly stageModels: StageModelsStore;
  // The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as.
  private readonly chainStaged = new Set<number>();
  // The chains that wait for a session of their work item to stop working, or for its worktree's setup command to end, before their next stage (`sessionsIdle`), each by the check that ends its wait or says its line again.
  private readonly idleWaits = new Set<() => void>();
  // When the daemon first read each block of each work item's record in its state. The record holds no clock.
  private readonly times: RecordTimes;
  // The cost ledger: one entry for each headless session that ended and for each run of a broad gate that ended. Between two reads it holds in memory only the entries whose append failed.
  private readonly ledger: Ledger;
  // What was last read of each work item's record of decisions, questions and steps, by the work item's id, as a client is sent it. The record is the store: this is what the last read found, and nothing is written from it.
  private readonly recordsRead = new Map<number, RecordRead>();
  // The fetches of the bases work items start from: a form's and a creation's of one branch are one fetch.
  private readonly fetches: BaseFetches;
  // What takes or gives up a folder or a branch runs one after another: a creation, which takes a folder and checks out the branch a person picked, or makes the local branch of a remote's branch they picked, a rename that renames or makes a branch, the branch a read gives a work item with no branch yet (`daemon-reads.ts#ReadsSubject.branchUp`), and a delete. So two creations of one title never pick the same folder, two creations never check out one branch, a rename never takes the name of the branch a creation makes, a rename and a read never both make a work item's branch, and a creation never checks out a branch a delete is removing. A repository's removal runs among them, so no creation adds a work item to the repository while the removal waits for its sessions to end. A plan and a read of a loss change nothing and do not wait behind them. Each step is queued through `queueChange`, and the close waits for the queue's tail.
  private changing: Promise<void> = Promise.resolve();
  // The new commits last read for each work item, by its id; the list itself does not store them.
  private readonly commitCounts = new Map<number, number | null>();
  // How far each work item's branch was last read to be from its base branch, by the work item's id: the commits it holds that the base does not, and the commits the base holds that it does not.
  private readonly aheadCounts = new Map<number, { ahead: number; behind: number } | null>();
  // The last commit of a person's word that was asked for in each worktree, by the worktree: it ends once every one before it has, so two commits of one worktree never run git at once.
  private readonly wordCommits = new Map<string, Promise<void>>();
  // The last word of a person that was taken for each worktree, by the worktree: it ends once git has said where the worktree stands and the word is written or refused, after every one before it, so the words of one worktree are written in the order they came.
  private readonly words = new Map<string, Promise<void>>();
  // Fired once the daemon's close has waited for the commits under way: every commit the daemon makes takes it, so one still running is ended, and one whose turn comes later starts nothing.
  private readonly ending = new AbortController();
  // The failed tries to commit each work item's change of the route in its view (`StoredWorkItem.routeChange`), by its id, kept apart from the words' tries: `text` is the routing as the worktree held it at the failure, or the empty text where it held none.
  private readonly routeTries = new Map<number, WordTries>();
  // The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids: the first turn of the pass that finds that ended tries it.
  private readonly routeHeld = new Set<number>();
  // The work items a try of the pass to commit their change of the route runs for, by their ids.
  private readonly routeRunning = new Set<number>();
  // What was last read of each work item's branch, by the work item's id: the head it was read at, and the commits, the changes, the inspection, the commits the records there name (`daemon-reads.ts#ReadsSubject.marksOf`), the route read there (`inspection-state.ts#routeAt`) and the work the head took from another work item's branch (`daemon-reads.ts#ReadsSubject.tookOf`).
  private readonly branches = new Map<number, { head: string; commits: CommitInfo[] | null; changes: Changes | null; inspection: Inspection | null; marks: CommitMark[]; route: WorkItemRoute | null; reviewed: string | null; took: TakenWork | null }>();
  // The work items whose branch is being renamed, by their ids. What a read of the commits finds under the old name meanwhile is dropped.
  private readonly renaming = new Set<number>();
  // The work items an archive is ending the sessions of, by their ids. Each is archived once the wait for its panes is over, so no pane and no headless session starts in one meanwhile.
  private readonly archiving = new Set<number>();
  // The work items a delete is under way for, by their ids, from its first read of the loss until it has removed them or was refused: one delete's, or every work item of a repository whose removal deletes them. No pane and no headless session starts in one meanwhile, in a folder git is about to remove, and no archive ends its sessions beside the delete.
  private readonly deleting = new Set<number>();
  // What the adapter last said a person should know of its agent, or null where it said nothing or has not answered yet.
  private agentNotice: string | null = null;
  // How many times the adapter was asked for its notice. The answer of the last ask is the one kept.
  private noticeAsks = 0;
  // What the store did with a `repositories.json` it could not read at the daemon's start, as the sentence a person reads, or null where it read its file or found none. It does not change while the daemon runs.
  private readonly storeNotice: string | null;
  // The work items whose chain is running, by their ids, each with the promise of its run's end. A chain is here from its start until it rests, between two stages too, when no session of it works.
  private readonly chains = new Map<number, Promise<void>>();
  // The broad gates that asked for their turn on the machine and have not ended, by their work items' ids: those that wait and those whose command runs. A work item's chain runs one stage at a time, so it holds one at most.
  private readonly gates = new Map<number, RunningGate>();
  // What each work item's newest broad gate printed, by the work item's id, where the daemon was given no run folder to keep it in.
  private readonly gateOutputs = new Map<number, string>();
  // Settled once the daemon closes, so a chain that waits for a stage's session waits no longer.
  private closing: () => void = () => {};
  private readonly closes = new Promise<void>((resolve) => {
    this.closing = resolve;
  });
  // The reads of one work item's branch under way that a chain's end asked for (`daemon-reads.ts#ReadsSubject.readBranchNow`), which the close waits for.
  private readonly branchReads = new Set<Promise<void>>();
  // When the watch next reads each work item's open pull request, by the work item's id, on the system's clock. A pull request with no time here is read at the watch's next turn.
  private readonly pullRequestDue = new Map<number, number>();
  // How many times `readOutside` made every watched pull request due at once. A read that began before the latest of them leaves its pull request due.
  private pullRequestAsks = 0;
  // What waits on the watch: each settles once the turn that starts after it was added has ended, which is the turn that reads what `readOutside` made due.
  private readonly turnWaits: (() => void)[] = [];
  private closed = false;

  /** The read of the counts under way (`daemon-reads.ts#ReadsSubject.readingCommits`), as the reads hold it at each read. */
  private get readingCommits(): Promise<void> | undefined {
    return this.reads.readingCommits;
  }

  constructor(private readonly options: DaemonOptions) {
    this.store = new RepositoryStore(options.runDir, options.now);
    const setAside = this.store.setAside();
    this.storeNotice = setAside === null ? null : setAsideNotice(setAside);
    this.accounts = new AccountStore(options.runDir);
    this.accountsSubject = new AccountsSubject<Session>(options, {
      store: this.store,
      accounts: this.accounts,
      sessions: this.sessions,
      headless: this.headless,
      clients: this.clients,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcast: (message) => this.broadcast(message),
      broadcastInbox: () => this.broadcastInbox(),
      startSession: (socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn) => this.panes.startSession(socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn),
      closePane: (session) => this.panes.closePane(session),
    });
    // The chain's start reads and writes the ledger, so the ledger is built first. Its constructor reads nothing.
    this.ledger = new Ledger(options.runDir);
    // The chain's start, as it is built, gives each work item whose chain is stored `stopped` before its batch a request of its own, at the place of the daemon's start where the root gave it.
    this.chainStart = new ChainStartSubject(options, {
      store: this.store,
      ledger: this.ledger,
      chains: this.chains,
      words: this.words,
      wordCommits: this.wordCommits,
      isClosed: () => this.closed,
      workItems: { whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId), works: (workItemId) => this.workItems.works(workItemId) },
      broadcastInbox: () => this.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      runChain: (workItemId, byPerson, routeOnly) => this.runChain(workItemId, byPerson, routeOnly),
      chainBase: (item, directory, head, reads) => this.chainBase(item, directory, head, reads),
    });
    this.lastLook = new LastLook(options.runDir);
    this.fetches = new BaseFetches({ waitMs: options.baseFetchMs, freshMs: options.baseFreshMs, now: options.now });
    this.stageModels = new StageModelsStore(options.runDir);
    this.machine = new MachineSubject(options, {
      store: this.store,
      sessions: this.sessions,
      headless: this.headless,
      chains: this.chains,
      ending: this.ending,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcast: (message) => this.broadcast(message),
      broadcastInbox: () => this.broadcastInbox(),
      queueNow: () => this.roleSessions.queueNow(),
      drainQueue: () => this.roleSessions.drainQueue(),
      sessionList: () => this.sessionList(),
      headlessList: () => this.headlessList(),
      worktreeNamed: (folder) => this.workItems.worktreeNamed(folder),
    });
    this.times = new RecordTimes(options.runDir);
    this.panes = new PanesSubject(options, {
      store: this.store,
      accounts: this.accounts,
      sessions: this.sessions,
      clients: this.clients,
      recordsRead: this.recordsRead,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcast: (message) => this.broadcast(message),
      broadcastInbox: () => this.broadcastInbox(),
      sendOutput: (id, data) => this.sendOutput(id, data),
      checkIdle: () => this.checkIdle(),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      queueChange: (step) => this.queueChange(step),
      dropStageOf: (paneId) => this.workItems.dropStageOf(paneId),
    });
    this.roleSessions = new RoleSessionsSubject(options, {
      store: this.store,
      accounts: this.accounts,
      headless: this.headless,
      ledger: this.ledger,
      stageModels: this.stageModels,
      idleWaits: this.idleWaits,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcast: (message) => this.broadcast(message),
      checkIdle: () => this.checkIdle(),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      workflowNow: () => this.workflowNow(),
    });
    this.record = new RecordSubject(options, {
      store: this.store,
      recordsRead: this.recordsRead,
      times: this.times,
      broadcastInbox: () => this.broadcastInbox(),
    });
    this.route = new RouteSubject(options, {
      store: this.store,
      stageModels: this.stageModels,
      ledger: this.ledger,
      routeTries: this.routeTries,
      routeHeld: this.routeHeld,
      routeRunning: this.routeRunning,
      chains: this.chains,
      branches: this.branches,
      ending: this.ending,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcast: (message) => this.broadcast(message),
      broadcastInbox: () => this.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      resumeChain: (workItemId, from) => this.chainStart.resumeChain(workItemId, from),
      readBranchNow: (workItemId) => this.reads.readBranchNow(workItemId),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      works: (workItemId) => this.workItems.works(workItemId),
      paneStageOf: (item) => this.workItems.paneStageOf(item),
      batchItemOf: (held) => this.chainStart.batchItemOf(held),
      mergeBase: (repo, asked, naming) => this.repositories.mergeBase(repo, asked, naming),
      commitBounds: () => this.commitBounds(),
      workflowNow: () => this.workflowNow(),
      armWordPass: () => this.word.armWordPass(),
      inWorktree: (worktree, act) => this.word.inWorktree(worktree, act),
    });
    this.word = new WordSubject(options, {
      store: this.store,
      words: this.words,
      wordCommits: this.wordCommits,
      routeTries: this.routeTries,
      routeHeld: this.routeHeld,
      routeRunning: this.routeRunning,
      chains: this.chains,
      branches: this.branches,
      ending: this.ending,
      isClosed: () => this.closed,
      send: (socket, message) => this.send(socket, message),
      broadcastInbox: () => this.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      resumeChain: (workItemId, from) => this.chainStart.resumeChain(workItemId, from),
      startRequest: (request) => this.chainStart.startRequest(request),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      works: (workItemId) => this.workItems.works(workItemId),
      paneStageOf: (item) => this.workItems.paneStageOf(item),
      batchItemOf: (held) => this.chainStart.batchItemOf(held),
      commitBounds: () => this.commitBounds(),
      readRecord: (held) => this.record.readRecord(held),
      flushTimes: () => this.record.flushTimes(),
      routeOwedOf: (item) => this.route.routeOwedOf(item),
      reroutingOf: (directory, label, day) => this.route.reroutingOf(directory, label, day),
      modelsAnsweredOf: (directory, before, answered) => this.route.modelsAnsweredOf(directory, before, answered),
      routingTextOf: (held) => this.route.routingTextOf(held),
      tryRoute: (held) => this.route.tryRoute(held),
    });
    this.workItems = new WorkItemsSubject(options, {
      store: this.store,
      sessions: this.sessions,
      headless: this.headless,
      archiving: this.archiving,
      deleting: this.deleting,
      renaming: this.renaming,
      commitCounts: this.commitCounts,
      aheadCounts: this.aheadCounts,
      branches: this.branches,
      recordsRead: this.recordsRead,
      times: this.times,
      chains: this.chains,
      wordCommits: this.wordCommits,
      isClosed: () => this.closed,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      roleSessions: this.roleSessions,
      record: this.record,
      word: this.word,
      route: this.route,
      send: (socket, message) => this.send(socket, message),
      broadcastInbox: () => this.broadcastInbox(),
      checkIdle: () => this.checkIdle(),
      queueChange: (step) => this.queueChange(step),
      readBranchNow: (workItemId) => this.reads.readBranchNow(workItemId),
      dropGateOutput: (workItemId) => this.dropGateOutput(workItemId),
      stopGate: (workItemId, by, why) => this.stopGate(workItemId, by, why),
      commitBounds: () => this.commitBounds(),
    });
    this.repositories = new RepositoriesSubject(options, {
      store: this.store,
      branches: this.branches,
      archiving: this.archiving,
      deleting: this.deleting,
      accountsSubject: this.accountsSubject,
      send: (socket, message) => this.send(socket, message),
      broadcastInbox: () => this.broadcastInbox(),
      checkIdle: () => this.checkIdle(),
      queueChange: (step) => this.queueChange(step),
      endSessions: (workItemIds, told, why, late) => this.workItems.endSessions(workItemIds, told, why, late),
      dropWorkItems: (ids) => this.workItems.dropWorkItems(ids),
      archivingSays: (id) => this.workItems.archivingSays(id),
      runningTold: (workItemIds, told) => this.workItems.runningTold(workItemIds, told),
      deleteOne: (id, stamp, force, told) => this.workItems.deleteOne(id, stamp, force, told),
    });
    this.creation = new CreationSubject(options, {
      store: this.store,
      times: this.times,
      commitCounts: this.commitCounts,
      aheadCounts: this.aheadCounts,
      branches: this.branches,
      fetches: this.fetches,
      ending: this.ending,
      machine: this.machine,
      panes: this.panes,
      record: this.record,
      send: (socket, message) => this.send(socket, message),
      broadcastInbox: () => this.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      readBranch: (held) => this.reads.readBranch(held),
      dropGateOutput: (workItemId) => this.dropGateOutput(workItemId),
      commandEnvironment: () => this.pullRequest.commandEnvironment(),
      githubCli: (env, worktree, does) => this.pullRequest.githubCli(env, worktree, does),
      commitBounds: () => this.commitBounds(),
      judgeRoute: (workItemId) => this.chainStart.judgeRoute(workItemId),
      startHandedOver: (workItemId) => this.chainStart.startHandedOver(workItemId),
      chosenBase: (repo) => this.repositories.chosenBase(repo),
      mergeBase: (repo, asked, naming) => this.repositories.mergeBase(repo, asked, naming),
      personMergesOf: (folder) => this.repositories.personMergesOf(folder),
      readRecords: (repository) => this.repositories.readRecords(repository),
      workItemOf: (held) => this.workItems.workItemOf(held),
    });
    this.reads = new ReadsSubject(options, {
      store: this.store,
      clients: this.clients,
      renaming: this.renaming,
      commitCounts: this.commitCounts,
      aheadCounts: this.aheadCounts,
      branches: this.branches,
      branchReads: this.branchReads,
      isClosed: () => this.closed,
      record: this.record,
      repositories: this.repositories,
      word: this.word,
      broadcastInbox: () => this.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
    });
    this.pullRequest = new PullRequestSubject(options, {
      store: this.store,
      ledger: this.ledger,
      lastLook: this.lastLook,
      recordsRead: this.recordsRead,
      chains: this.chains,
      branches: this.branches,
      clients: this.clients,
      pullRequestDue: this.pullRequestDue,
      turnWaits: this.turnWaits,
      pullRequestAsksNow: () => this.pullRequestAsks,
      ending: this.ending,
      isClosed: () => this.closed,
      workItems: this.workItems,
      word: this.word,
      repositories: this.repositories,
      broadcastInbox: () => this.broadcastInbox(),
      chainSet: (workItemId, chain) => this.chainStart.chainSet(workItemId, chain),
      inspectionOf: (item, head) => this.reads.inspectionOf(item, head),
    });
    this.handlers = handlerTable({ machine: this.machine, accounts: this.accountsSubject, panes: this.panes, roleSessions: this.roleSessions, word: this.word, route: this.route, repositories: this.repositories, workItems: this.workItems, creation: this.creation });
    this.chainStart.resumeCuts();
  }

  listen(port: number): Promise<number> {
    const server = new WebSocketServer({ host: "127.0.0.1", port });
    this.server = server;
    server.on("connection", (socket) => this.accept(socket));
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("listening", () => {
        // A daemon whose choice is `always` holds from its start.
        this.machine.settleHold();
        this.checkIdle();
        // Read in the background: the adapter may take seconds to find its agent, and no client waits for it.
        void this.readAgentNotice();
        // No pane outlives a daemon, so a folder whose first sign-in had not ended when the last one stopped is decided now.
        for (const { id } of this.accounts.adding()) void this.accountsSubject.endAdd(id);
        // A merge the person delegated is read whether or not a client ever connects.
        this.pullRequest.scheduleWatch();
        resolve((server.address() as AddressInfo).port);
      });
    });
  }

  address(): string | undefined {
    return (this.server?.address() as AddressInfo | undefined)?.address;
  }

  /**
   * Delivers an agent's event for a pane to every client, as a neutral event,
   * and keeps the state it leaves the pane's session in, with the time the
   * state began and what the event that began it said, the questions it asks
   * the person among it. An event that asks a question leaves the session
   * waiting. An event that leaves the state as it was changes none of them.
   * Any event ends the pane's silent start, an event the daemon maps to no
   * neutral one among them. An event that leaves the session working starts
   * the watch of the session log its `transcript_path` names, where no watch
   * of that log reads, and every other ends the watch.
   */
  agentEvent(paneId: number, hookName: string, payload: Record<string, unknown>): void {
    this.panes.agentEvent(paneId, hookName, payload);
  }

  /**
   * Writes a decision made for a work item in place of asking the person into
   * the work item's record, as a block that stands `decided`, and sends every
   * client the lists, in which the work item holds it. The daemon's own code
   * calls it, as it calls `agentEvent`: no client's message records a
   * decision. It returns the decision as read back from the record, with its
   * id and the daemon's time. It holds nothing: it changes no session and no
   * other work item, starts and stops nothing, and commits nothing. What was
   * decided, its grounds and who decided are written without the white space
   * at their ends, 2000 characters of each at most, and so is why the
   * decision is costly to undo, its `heavy:` line, where one is given. It
   * returns nothing, writes nothing and sends nothing for a work item the
   * daemon does not keep, one whose worktree holds no directory of its own,
   * a kind that is none of `DecisionKind`, what was decided or grounds that
   * are empty or no text, a weight or who decided that is empty or no text,
   * and where the record's writer throws, which the log then says.
   */
  decided(workItemId: number, decision: { kind: DecisionKind; says: string; grounds: string; heavy?: string | null; by?: string | null }): Decision | undefined {
    return this.record.decided(workItemId, decision);
  }

  /**
   * The hashes of the ignored `.env` files of a worktree
   * (`worktrees.ts#ignoredEnvFiles`), or null where git could not list them,
   * which the log then says: a stage is then marked with no edit.
   */
  private async envFiles(worktree: string): Promise<Map<string, string> | null> {
    try {
      return await ignoredEnvFiles(worktree);
    } catch (error) {
      console.error(`the ignored .env files of ${worktree} were not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /**
   * Closes the daemon: it ends its timers, its panes, its headless runs,
   * its broad gates and its clients, and resolves once each of those has
   * ended and so has every git and `gh` it started in the background: the
   * reads of the commits and of a branch, the watch's turn under way, whose
   * calls of `gh` it ends (`github.ts#runProcess`), the fetches of a base,
   * which it ends (`worktrees.ts#BaseFetches`), the steps of the queue that
   * takes a folder or a branch (`queueChange`), a creation's read of its
   * issue among them (`daemon-creation.ts#CreationSubject.pickedIssue`), and the measures of a worktree, whose
   * `du` it ends (`machine.ts#MachineReader`). A turn of the watch, a fetch,
   * a step of the queue or a measure whose turn comes after the close starts
   * nothing. It waits `commitCloseWaitMs` for the person's words being
   * written and for the commits under way in the worktrees, then ends each
   * commit that still runs (`commitBounds`), the watch's calls of `gh`, a
   * creation's read of its issue and a measure's `du`, with a commit's
   * files left written, and waits for each to end. A creation's checkout
   * takes no signal, so a `post-checkout` hook of the repository runs to its
   * own end before the close resolves. A commit whose turn comes
   * after that starts nothing, and a word it left is found in the tree by
   * the next daemon. A pane's process is the person's: the close signals it
   * and does not wait for it. A second close resolves as the first does.
   */
  async close(): Promise<void> {
    this.closed = true;
    this.closing();
    clearTimeout(this.reads.commitTimer);
    clearInterval(this.word.wordTimer);
    clearTimeout(this.pullRequest.watchTimer);
    clearTimeout(this.idleTimer);
    this.machine.endTimers();
    this.roleSessions.queued.clear();
    for (const session of this.sessions.values()) {
      clearTimeout(session.silentStart);
      this.panes.endLog(session);
      if (session.info.alive) session.terminal.kill();
    }
    // A run whose adapter is still starting is stopped once it has started, and the close does not wait for it.
    const stops: Promise<void>[] = [];
    for (const session of this.headless.values()) {
      clearTimeout(session.limit);
      // The close changes no session's state, and a session still working is entered as the daemon's stop, before its run's end can say anything else.
      if (session.info.state === "working") this.roleSessions.enter(session, "failed", "daemon");
      if (session.run) stops.push(session.run.stop());
    }
    stops.push(...this.accountsSubject.stopRefreshes());
    // A broad gate's command is ended as a stage's session is: its chain's run waits for the command's process, and the close waits for that run.
    for (const id of this.gates.keys()) {
      const stopping = this.stopGate(id, "daemon", "the daemon closed");
      if (stopping !== undefined) stops.push(stopping);
    }
    // The fetches under way are ended now, and the close waits for their git to exit.
    const fetched = this.fetches.close();
    this.machine.releaseHold();
    for (const client of this.clients.keys()) client.terminate();
    // A person's word whose worktree git is still reading is waited for, and then its commit and every other under way, so the close leaves no git at work in a worktree.
    const words = Promise.all(this.words.values()).then(() => Promise.all(this.wordCommits.values()));
    // A commit that does not end within the wait is ended, with its files left written, and a commit whose turn comes after it starts nothing.
    let waitTimer: NodeJS.Timeout | undefined;
    await Promise.race([words, new Promise<void>((resolve) => (waitTimer = setTimeout(resolve, this.options.commitCloseWaitMs ?? COMMIT_CLOSE_WAIT_MS)))]);
    clearTimeout(waitTimer);
    this.ending.abort();
    // A chain's run ends at its next step once the daemon has closed, and its stored chain stays `running`, which the next daemon reads as stopped and starts again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
    // A read of git under way, of the commits or of one branch, and the watch's turn, whose calls of gh the signal ended, are waited for too, so the close leaves no git and no gh at work; what a read throws is the next read's to say.
    const reads = [this.readingCommits, ...this.branchReads, this.pullRequest.watching].map((read) => read?.catch(() => undefined));
    await Promise.all([new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve())), ...stops, words, ...this.chains.values(), ...reads, fetched]);
    // Then the last step of the queue and the last measure: one queued after the close starts nothing, so each that runs was queued before them.
    await this.changing;
    await this.machine.measured();
  }

  /**
   * Queues a step on `this.changing`, behind every step queued before it,
   * and gives the promise of its end. A step that rejects holds back nothing
   * queued after it. A step whose turn comes after the daemon's close starts
   * nothing, and its promise resolves.
   */
  private queueChange(step: () => Promise<void>): Promise<void> {
    const queued = this.changing.then(() => (this.closed ? undefined : step()));
    this.changing = queued.catch(() => undefined);
    return queued;
  }

  private accept(socket: WebSocket): void {
    let authorized = false;
    // What the client sent between its hello and its `ready`, in the order it arrived.
    const early: ClientMessage[] = [];
    const helloTimer = setTimeout(() => socket.close(UNAUTHORIZED, "unauthorized"), this.options.helloTimeoutMs ?? 2000);
    socket.on("message", (raw) => {
      let message: ClientMessage;
      try {
        message = JSON.parse(String(raw)) as ClientMessage;
      } catch {
        socket.close(UNAUTHORIZED, "unauthorized");
        return;
      }
      if (!authorized) {
        clearTimeout(helloTimer);
        if (message.type !== "hello" || !this.tokenMatches(message.token)) {
          socket.close(UNAUTHORIZED, "unauthorized");
          return;
        }
        authorized = true;
        this.clients.set(socket, new Set());
        this.greeting.add(socket);
        this.checkIdle();
        void this.greet(socket, early, this.readOutside().commits);
        return;
      }
      if (this.greeting.has(socket)) early.push(message);
      else dispatch(this.handlers, socket, message, (socket, message) => this.handle(socket, message));
    });
    socket.on("close", () => {
      clearTimeout(helloTimer);
      this.clients.delete(socket);
      this.greeting.delete(socket);
      this.checkIdle();
    });
    socket.on("error", () => socket.terminate());
  }

  /**
   * Reads again what the daemon holds from outside: the one list a client's
   * hello and a `readLists` both read, so a press reads what a window that
   * connects reads. It reads the adapter's notice where one stands, makes
   * every watched pull request due now, and reads git (`daemon-reads.ts#ReadsSubject.readCommitsNow`). It
   * gives that read of git, and what settles once the watch's turn that
   * reads those pull requests has ended, at once where the watch reads none.
   */
  private readOutside(): { commits: Promise<void>; pullRequests: Promise<void> } {
    // A notice that stands is read again as a window connects and at a `readLists`, so it goes once the person did what it asks. The daemon outlives the app for days, and a notice read once would stay.
    if (this.agentNotice !== null) void this.readAgentNotice();
    // Each open pull request is read again at a hello and at a `readLists`, which is when a person looks.
    this.pullRequestDue.clear();
    this.pullRequestAsks++;
    const pullRequests = new Promise<void>((resolve) => this.turnWaits.push(resolve));
    this.pullRequest.scheduleWatch();
    return { commits: this.reads.readCommitsNow(), pullRequests };
  }

  /**
   * Answers a hello. The counts of new commits are read from git first
   * (`commits`, which `readOutside` started), so `ready` carries the commits
   * that landed while no client was connected and a daemon that just started
   * sends counts. Where the read takes longer than the wait, `ready` carries
   * the counts the daemon holds and the read's result follows in an inbox.
   * What the client sent meanwhile is handled after its `ready`.
   */
  private async greet(socket: WebSocket, early: ClientMessage[], commits: Promise<void>): Promise<void> {
    let waitTimer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((resolve) => {
      waitTimer = setTimeout(resolve, this.options.readyWaitMs ?? 500);
    });
    await Promise.race([commits, waited]);
    clearTimeout(waitTimer);
    // The client left, or the daemon closed, while the counts were read.
    if (!this.greeting.delete(socket)) return;
    // A client that connects reads the load and the free disk as they are now.
    this.machine.readMachineNow();
    const machine = this.machine.machineNow();
    this.send(socket, { type: "ready", ...this.lists(), paneKinds: [...this.options.paneKinds], headless: this.headlessList(), lastLook: this.lastLook.get(), ...(this.options.holdAwake ? { keepAwake: this.machine.keepAwakeNow() } : {}), agentNotice: this.agentNotice, ...(this.storeNotice === null ? {} : { storeNotice: this.storeNotice }), ...this.accountsSubject.accountsMessage(), ...(machine ? { machine } : {}), stageModels: this.route.stageModelsNow(), answersUnknown: true });
    for (const message of early) dispatch(this.handlers, socket, message, (socket, message) => this.handle(socket, message));
  }

  /**
   * Answers a `readLists`: reads again what a hello reads (`readOutside`),
   * once the read of git under way has ended, since that read began before
   * the message arrived. Once git has been read and the watch's reads of the
   * pull requests have ended, or `listsWaitMs` has passed since they were
   * asked for, the client that asked is sent the four lists in an `inbox`,
   * whether or not anything changed, and then `done`. Where a read throws, it
   * is sent an `error` with the read's sentence and no `inbox`. A client that
   * left meanwhile is sent nothing.
   */
  private async answerReadLists(socket: WebSocket, requestId: number): Promise<void> {
    let waitTimer: NodeJS.Timeout | undefined;
    try {
      // What a read under way throws is not this request's to say: the read that follows reads the same, and says why.
      await this.readingCommits?.catch(() => undefined);
      const { commits, pullRequests } = this.readOutside();
      const waited = new Promise<void>((resolve) => {
        waitTimer = setTimeout(resolve, this.options.listsWaitMs ?? 5000);
      });
      await Promise.all([commits, Promise.race([pullRequests, waited])]);
    } catch (error) {
      if (!this.closed && this.clients.has(socket)) this.send(socket, { type: "error", requestId, message: `The work items were not read again: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.` });
      return;
    } finally {
      clearTimeout(waitTimer);
    }
    if (this.closed || !this.clients.has(socket)) return;
    this.send(socket, { type: "inbox", ...this.lists() });
    this.send(socket, { type: "done", requestId });
  }

  private handle(socket: WebSocket, message: ClientMessage): void {
    switch (message.type) {
      case "stopGate": {
        const { workItemId } = message as { workItemId: unknown };
        if (typeof workItemId !== "number" || !this.gates.has(workItemId)) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `No broad gate of work item ${String(workItemId)} is running.` });
          return;
        }
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the stopped chain.
        this.send(socket, { type: "done", requestId: message.requestId });
        void this.stopGate(workItemId, "request", "the command was stopped at a request before it ended");
        return;
      }
      case "readGateOutput": {
        const held = this.store.workItem(message.workItemId);
        if (!held) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `no work item ${String(message.workItemId)}` });
          return;
        }
        const text = this.gateOutput(held.item.id);
        if (text === null) {
          this.send(socket, { type: "error", requestId: message.requestId, message: `Owlery keeps no output of a broad gate of work item ${String(held.item.id)}.` });
          return;
        }
        this.send(socket, { type: "gateOutput", requestId: message.requestId, workItemId: held.item.id, text, cut: outputCut(text, this.options.gateOutputChars ?? GATE_OUTPUT_CHARS) });
        return;
      }
      case "readBackRecords": {
        const answer = async (): Promise<void> => {
          try {
            const held = this.store.workItem(message.workItemId);
            if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
            const { item } = held;
            const head = await recordsHead(held);
            const directory = workItemDirectory(item.worktree, item.branch);
            // The inspection the records are read with is the one the head holds, read again, so the commit that lapsed it is named for that head.
            const records = directory === null ? noBackRecords(head) : await backRecords(item.worktree, directory, head, await workItemInspection(item, head));
            this.send(socket, { type: "backRecords", requestId: message.requestId, workItemId: item.id, records: backRecordsOf(records) });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void answer();
        return;
      }
      case "readRecordFile": {
        const answer = async (): Promise<void> => {
          try {
            const held = this.store.workItem(message.workItemId);
            if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
            const { item } = held;
            // The path is a client's, so it is read as whatever arrived.
            const path: unknown = message.path;
            if (!insideDirectory(path)) throw new Error(`Owlery reads a record only inside the work item's directory, and \`${String(path)}\` is not inside it.`);
            const directory = workItemDirectory(item.worktree, item.branch);
            if (directory === null) throw new Error(`The worktree of work item ${String(item.id)} holds no directory of its own, so it holds no record.`);
            const head = await recordsHead(held);
            // A read whose head git named after the daemon's close reads no record's text, and the close ended the client it would answer.
            if (this.closed) return;
            const text = await blobAt(item.worktree, head, join(relative(item.worktree, directory), path));
            if (text === null) throw new Error(`The head \`${head.slice(0, 7)}\` holds no file at \`${path}\` in the work item's directory.`);
            const chars = this.options.gateOutputChars ?? GATE_OUTPUT_CHARS;
            this.send(socket, { type: "recordFile", requestId: message.requestId, workItemId: item.id, path, text: text.slice(0, chars), cut: text.length > chars });
          } catch (error) {
            this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
          }
        };
        void answer();
        return;
      }
      case "looked": {
        // No client is told: the look reaches a client in its `ready`, and an inbox sent here would redraw every window as one loses focus.
        try {
          this.lastLook.record((this.options.now ?? Date.now)(), this.sessionList(), this.workItemList());
        } catch (error) {
          // The message has no answer to carry an error, and the look is held in memory whether or not it was written.
          console.error(`the last look was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        return;
      }
      case "readLists":
        void this.answerReadLists(socket, message.requestId);
        return;
      default: {
        // A window of a later build sends requests this daemon does not know. It is refused at once, through the path every refusal takes, so nothing in the window waits for it, and `unknown` lets the window say that a restart of the daemon brings the request in. A message of such a type with no numeric `requestId` names nothing to answer, and is dropped.
        const { type, requestId } = message as { type?: unknown; requestId?: unknown };
        if (typeof requestId === "number") this.send(socket, { type: "error", requestId, unknown: true, message: `This daemon does not know the request "${String(type)}".` });
        return;
      }
    }
  }

  private tokenMatches(token: unknown): boolean {
    if (typeof token !== "string") return false;
    const given = Buffer.from(token);
    const expected = Buffer.from(this.options.token);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  private sessionList(): SessionInfo[] {
    return [...this.sessions.values()].map((s) => s.info);
  }

  private headlessList(): HeadlessInfo[] {
    return [...this.headless.values()].map((s) => s.info);
  }

  /** What the line of the daemon's stop counts (./stop-record): the panes alive, and the agents working, a pane alive whose state is `working` and a headless session that is. A stop reads it before it closes the daemon, which ends the panes. */
  stopCounts(): StopCounts {
    const panes = [...this.sessions.values()].filter((session) => session.info.alive);
    const headless = [...this.headless.values()].filter((session) => session.info.state === "working");
    return { panesAlive: panes.length, agentsWorking: panes.filter((session) => session.info.state === "working").length + headless.length };
  }

  /** The work items that are not archived, as an `inbox` and a look list them. */
  private workItemList(): WorkItem[] {
    return this.store.workItems().filter(({ item }) => item.archivedAt === null).map((held) => this.workItems.workItemOf(held));
  }

  /** The four lists a `ready` and an `inbox` carry: the sessions, every repository, the work items that are not archived, and the archived ones. */
  private lists(): { sessions: SessionInfo[]; repositories: Repository[]; workItems: WorkItem[]; archived: WorkItem[] } {
    return {
      sessions: this.sessionList(),
      repositories: this.store.repositories().map((repository) => this.repositories.repositoryOf(repository)),
      workItems: this.workItemList(),
      archived: this.store.workItems().filter(({ item }) => item.archivedAt !== null).map((held) => this.workItems.workItemOf(held)),
    };
  }

  /**
   * What gives turns to the commands that ask on the turn socket
   * (`turn-socket.ts`), and to the daemon's own broad gate: the keeper's
   * giver, which asks the keeper with the folder named as the work item
   * whose worktree it is names it. git names a worktree's top by its real
   * path, and the daemon names a work item's worktree as it was given,
   * which may run through a link, so the work item finds the wait of its
   * worktree (`daemon-work-items.ts#WorkItemsSubject.workItemOf`) whichever name the command asked with.
   */
  turnGiver(): TurnGiver {
    return this.machine.turnGiver();
  }

  /**
   * Takes a line the chain command told on the turn socket
   * (`turn-socket.ts#StageLine`), for the work item that is not archived
   * whose worktree the folder is, by its real path, and does nothing for a
   * folder that is no such work item's. A `stage` line is held only where its
   * pane is listed, alive, in that work item, and not ended by the daemon at
   * an archive or a removal (`daemon-work-items.ts#WorkItemsSubject.endSessions`, which drops the stage a pane it
   * ends told), and replaces the stage held
   * before, keeping that one's time where the kind and the round are the
   * same. A `stage-ended` line drops the work item's stage, whichever pane
   * told it, and reads the work item's records again first, so the lists do
   * not carry a reading older than the record just committed. Every client
   * is sent the lists where anything changed.
   */
  stageTold(line: StageLine): void {
    this.workItems.stageTold(line);
  }

  /** The route the work item whose worktree the folder is stores, as the chain command's `choose-route` and `start` ask it on the turn socket (`turn-socket.ts#RouteLine`): the person's answer with the day it was given on the person's clock and where it was given, null where it stores none, or a refusal where the folder is no work item's worktree. */
  routeAsked(folder: string): RouteReply {
    return this.route.routeAsked(folder);
  }

  /**
   * Stores the person's answer in a Claude Code pane as the route of the
   * work item whose worktree the line's folder is, with the daemon's clock
   * and `in` `pane` (`RepositoryStore#answerRoute`), for every route, the
   * direct one among them, sends every client the lists, so the work item's
   * route stands there before any routing does, and answers with the route
   * kept. It refuses, with a sentence and with nothing stored, a folder that
   * is no work item's worktree, a choice that names no route
   * (`isRouteChoice`), the merge, which only the person's answer in Owlery's
   * window grants, in the form or in the work item's view, and a work item
   * that already stores a route, which the person changes in the view.
   */
  routeKept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply {
    return this.route.routeKept(line);
  }

  /** The bounds of every commit the daemon makes: the limit its options name, and the signal its close fires. */
  private commitBounds(): CommitBounds {
    return { limitMs: this.options.commitLimitMs, ended: this.ending.signal };
  }

  /**
   * Starts a headless session of `role` that answers `prompt` in a work
   * item's worktree, outside any chain, and resolves with a copy of the
   * session as every client is first told of it. No client message starts
   * a session: a stage of a chain starts its own (`runStage`), and the cases
   * hold the daemon and call this, as they call `startChain`. It rejects with a sentence,
   * and starts nothing, for a work item nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), an
   * empty prompt, an account the daemon keeps none under, an adapter
   * that cannot launch a role, a role that writes the frame where the
   * worktree holds no directory for the branch (`NO_FRAME_FOLDER`), and a
   * work item whose `Models` row does not read, with the row's sentence
   * (`daemon-route.ts#RouteSubject.routedModel`). `accountId` is the session's own account, as
   * `daemon-accounts.ts#AccountsSubject.accountSetting` reads it; without it the session takes the account
   * `accountFor` gives. Where the cap on agents is reached the session waits
   * at the queue's last rank, behind every stage of a chain that runs.
   */
  startRoleSession(workItemId: number, prompt: string, role: RoleStage, accountId?: number | null): Promise<HeadlessInfo> {
    return this.roleSessions.startRoleSession(workItemId, prompt, role, accountId);
  }

  /**
   * Starts a work item's chain, and resolves once it has started and every
   * client was sent the lists that carry it. No client message starts a
   * chain: the daemon's own code calls this. It rejects with a sentence that
   * says why, with nothing started and nothing written, for a work item
   * nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) and where `daemon-chain-start.ts#ChainStartSubject.whyNoChain` gives a reason. A
   * chain commits in the worktree and finds its records by the branch's
   * name, so its start waits behind the creations, the renames of a branch
   * and the deletes, and the chain itself does not hold them back.
   * `byPerson` says that a person's word made the start (`daemon-chain-start.ts#ChainStartSubject.beginChain`). A
   * start whose turn comes after the daemon's close starts nothing
   * (`queueChange`).
   */
  startChain(workItemId: number, byPerson: boolean): Promise<void> {
    return this.chainStart.startChain(workItemId, byPerson);
  }

  /** Starts the chains a request's batch held, once the batch no longer holds them (`daemon-chain-start.ts#ChainStartSubject.startRequest`). The root's own code calls the subject's; a case holds the daemon and calls this. */
  private startRequest(request: number): void {
    this.chainStart.startRequest(request);
  }

  /** Settles once no session of the work item works (`daemon-work-items.ts#WorkItemsSubject.works`) and its worktree's setup command no longer runs in its pane (`WorktreeSetup.state`), or the daemon closes, and calls `held` at each ask that finds the wait still held, the first ask among them: each change of a pane's state and the end of a setup end in `broadcastInbox`, and each change of a headless session in `daemon-role-sessions.ts#RoleSessionsSubject.headlessChanged`, and both ask every wait again. */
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
   * Runs a work item's chain from where its records stand until it rests:
   * at the top of each turn it commits the person's change of the route in
   * the work item's view that no commit holds yet (`daemon-route.ts#RouteSubject.commitRouteChange`),
   * then, before each stage, it reads the step the records owe
   * (`chain.ts#stepOwed`) and runs that stage, the broad gate (`runGate`) and the inspection
   * (`runInspection`) among them. It rests `parked` where the records hold an
   * open question, and `rested` where they owe no stage: the step `cleared`,
   * and the step `reviewed`, where the rounds hold and the route takes no
   * inspection (`chain.ts#reviewedSays`). Before it rests `rested` at
   * `cleared` it runs the pull request stage where that is owed
   * (`daemon-pull-request.ts#PullRequestSubject.runPullRequest`), and rests with that stage's sentence once it ended
   * well. These two rests, at the end of the route, alone set `Chain.atEnd`.
   * Where the records owe the step `route`, it runs the orchestrator's
   * judgment of the route (`runRoute`) and goes on with the step the judged
   * rows owe. It rests `parked` with `chain.ts#routeJudgedSays` where the
   * judgment's commit wrote the route question of the batch, whether or not
   * the branch holds a build, and `rested` with it where the judgment was
   * made with nothing built and the routing names no framer: where it names
   * one, as a hand-over's does, the run goes on to the frame. A run for the
   * judgment alone
   * (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`, `routeOnly`) runs that stage and rests after it, and
   * rests with `chain.ts#ROUTE_NOT_OWED_SAYS` where the records owe another
   * step. Where the records owe the step `frame`, it runs the frame stage
   * (`runFrame`) and reads the step again, and at the step `framed` it rests
   * `rested` with `chain.ts#framedSays`, since the routing names the
   * person's own session as the builder. Where they owe the step `build`, it
   * runs the build of that phase (`runBuild`) and reads the step again, so a
   * plan of three phases is three fresh sessions, and at the step
   * `unplanned` it rests `rested` with `chain.ts#unplannedSays`. Before a
   * build, a round, a fix pass, the gate, the inspection or the pull
   * request stage it writes and commits the batch of a work item of a
   * request that holds none (`daemon-chain-start.ts#ChainStartSubject.batchOwedBeforeBuild`,
   * `stage-records.ts#recordNoBatch`), and reads the step again. Before
   * each of those steps of a work item of a request, whether or not its
   * run wrote the batch, it rests `rested` on the request's hold
   * (`Chain.waits`) with the sentence of `daemon-chain-start.ts#ChainStartSubject.batchHeld` where another work
   * item of its request holds an open question of its batch or no batch
   * yet, and otherwise goes on to the stage; each later start is refused
   * with that sentence (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`), and `daemon-chain-start.ts#ChainStartSubject.startRequest` starts it once
   * the hold lifts. The first time in a run that the hold passes, and at
   * the end of each run, it asks `daemon-chain-start.ts#ChainStartSubject.startRequest` for the request the work
   * item was in, so the request's other work items start or say what they
   * wait for now. Before each step, while a session of the
   * work item works (`daemon-work-items.ts#WorkItemsSubject.works`) or its worktree's setup command runs in its
   * pane, the chain keeps `running` with `chain.ts#paneWorksSays`, given
   * the command where only the setup runs and said again each time the
   * wait is asked, starts nothing, and reads the records again once neither does
   * (`sessionsIdle`). The wait has no bound: a setup command that never
   * ends holds the chain until the person ends it.
   * No state of the chain says whether an inspection holds: `WorkItem.inspection`
   * does, read from the branch's head. An inspector's `withheld` verdict stops
   * the chain with its reason.
   * Before a fix pass it reads what the chain owes first
   * (`chain.ts#gateBefore`): the orchestrator's judgment of whether the
   * rounds are converging, whose `no` stops the chain; on a framed work item
   * the orchestrator's fold of whether the round's open findings change the
   * design (`runFold`), and where it folded findings the framer's reframe
   * of the design for them (`runReframe`), each before the fix pass; or a
   * stop at the ceiling of its rounds. A stage whose answer asks questions is followed
   * by the orchestrator's judgment on them, which decides each or leaves it
   * to the person as a step, and the chain goes on. Whatever stops a stage, and whatever the reads between
   * two stages throw, leaves the chain `stopped` with a sentence that says
   * why, and nothing of another work item is stopped or refused. A
   * daemon that closes ends the run at its next step and stores nothing, so
   * the chain stays stored `running`, which the next daemon reads as stopped
   * and starts again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
   * A chain that rests or stops asks for the read of its branch
   * (`daemon-reads.ts#ReadsSubject.readBranchNow`), so the inspection its stages committed reaches the window
   * without a wait of one interval.
   * `byPerson` says that a person's word started the run.
   */
  private async runChain(workItemId: number, byPerson: boolean, routeOnly = false): Promise<void> {
    const rest = (state: Chain["state"], says: string, marks: Pick<Chain, "atEnd" | "waits"> = {}): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      // The chain rests in a state it was not in while it ran, from now on, at the end of its route and on its request's hold only where this rest says so: the run's start stored it with neither mark (`daemon-chain-start.ts#ChainStartSubject.beginChain`).
      if (chain) this.chainStart.chainSet(workItemId, { ...chain, state, says, since: (this.options.now ?? Date.now)(), ...marks });
    };
    const ceiling = this.options.roundsCeiling ?? ROUNDS_CEILING;
    // Whether the step is the first of a start a person made, and the round this run's judgment of convergence was answered yes after.
    let first = byPerson;
    let judged: number | null = null;
    // The request the work item was in when the run began: a stop before its batch gives it a request of its own (`daemon-chain-start.ts#ChainStartSubject.chainSet`), and the request it left is the one whose other work items may then start.
    const request = this.store.workItem(workItemId)?.item.request ?? null;
    // Whether this run passed its request's hold and asked `daemon-chain-start.ts#ChainStartSubject.startRequest` for the others, which it asks once.
    let released = false;
    try {
      for (;;) {
        if (this.closed) return;
        // No stage starts where no pane and no headless session would: the work item was archived, is being deleted or lost its folder since the last stage.
        const gone = this.workItems.whyNoRun(workItemId);
        if (gone !== null) throw new ChainStop(gone);
        // A session of the work item that works, or its worktree's setup command in its shell pane, changes the tree the next stage would read, so the chain waits for it, running, and then reads the records again.
        if (this.workItems.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running") {
          // The line is said at each ask of the wait, so it follows whichever still holds the chain. Where the setup alone holds it, the line names the command, since a person who handed the work over opened no pane, and the wait lasts as long as the command runs.
          await this.sessionsIdle(workItemId, () => {
            const setup = this.store.workItem(workItemId)?.item.setup;
            const says = paneWorksSays(this.workItems.works(workItemId) ? null : (setup?.command ?? null));
            const chain = this.store.workItem(workItemId)?.item.chain;
            if (chain && chain.says !== says) this.chainStart.chainSet(workItemId, { ...chain, says });
          });
          continue;
        }
        const owed = this.store.workItem(workItemId);
        if (!owed) return;
        // The person's change of the route in the work item's view is committed between two stages, before the head is read, so this turn's step follows it.
        await this.route.commitRouteChange(owed, true);
        if (this.closed) return;
        const held = this.store.workItem(workItemId);
        if (!held) return;
        const { worktree } = held.item;
        const branch = chainBranch(held.item);
        const stands = await standsAt(worktree, held.item.baseBranch ?? undefined);
        const why = await whyNoCommitFrom(worktree, branch, stands);
        if (why !== null) throw new ChainStop(why);
        // A directory declared now is committed, and the commit moves the head the read above gave.
        const declared = workItemDirectories(worktree, branch).length > 0;
        const directory = await this.chainDirectory(held);
        const head = stands !== null && declared ? stands.head : await worktreeHead(worktree);
        // The base follows the records: round 1's record names it once it stands, and the work item's stored base before that.
        const base = await this.chainBase(held.item, directory, head, baseReads(held.item, stands));
        const standing = await standingOf(worktree, directory, head, base.named, "worktree");
        if (this.closed) return;
        const step = stepOwed(standing);
        if (step.is === "parked") return rest("parked", PARKED_SAYS);
        // A run for the judgment of the route alone runs no other stage: a picked branch's own routing, or an edit of it, can leave the records owing another step.
        if (routeOnly && step.is !== "route") return rest("rested", ROUTE_NOT_OWED_SAYS);
        if (step.is === "route") {
          const judged = await this.runRoute(held, directory, standing, base);
          // The route question the judgment's commit wrote parks the work item until the person answers it with its request.
          if (judged.asked) return rest("parked", routeJudgedSays(judged.route, step.built, true));
          // With nothing built, a round or a gate would read records alone, so the chain waits for the build, unless the routing names a framer, whose frame comes first and then the build.
          if (routeOnly || (!step.built && standing.planning !== "framer")) return rest("rested", routeJudgedSays(judged.route, step.built, false));
          first = false;
          continue;
        }
        if (step.is === "build" || step.is === "round" || step.is === "fix-pass" || step.is === "gate" || step.is === "inspection" || step.is === "cleared") {
          // A work item of a request whose records owed no step that writes its batch has it written now, so it holds no other work item of its request, and waits as one that holds its batch.
          if (this.chainStart.batchOwedBeforeBuild(held)) {
            await recordNoBatch(this.placeOf(held.item, directory), this.turnOf(held.item));
            first = false;
            continue;
          }
          // Nothing of a request is built while another work item of it holds an open question of its batch or no batch yet: the chain rests on the hold, and the batch's answer starts it (`daemon-chain-start.ts#ChainStartSubject.startRequest`).
          const waits = this.chainStart.batchHeld(workItemId);
          if (waits !== null) return rest("rested", waits, { waits: "request" });
          // The hold passed, so this work item's batch was the request's last and nothing of it stands open: the request's others that rested on the hold start now, not at the end of this run.
          if (!released && held.item.request !== null) {
            released = true;
            this.chainStart.startRequest(held.item.request);
          }
        }
        // The step `cleared` owes the pull request stage where the routing sends the work to one and the stored pull request does not carry the head.
        if (step.is === "cleared") return rest("rested", (await this.pullRequest.runPullRequest(held, directory, standing, step, base)) ?? clearedSays(step.round, step.at), { atEnd: true });
        if (step.is === "reviewed") return rest("rested", reviewedSays(step.round), { atEnd: true });
        // The routing names the person's own session as the builder, so the chain rests once the frame is committed.
        if (step.is === "framed") return rest("rested", framedSays());
        if (step.is === "unplanned") return rest("rested", unplannedSays());
        if (step.is === "frame") await this.runFrame(held, directory, standing);
        else if (step.is === "build") {
          const asks = await this.runBuild(held, directory, standing, step, base);
          if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "build", step.phase, "crafter", asks);
        }
        else if (step.is === "gate") await this.runGate(held, directory, standing, step.round, base);
        else if (step.is === "inspection") {
          const stops = await this.runInspection(held, directory, standing, step, base);
          if (stops !== null) return rest("stopped", stops);
        } else if (step.is === "round") {
          const asks = await this.runRound(held, directory, standing, step, base);
          if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "round", step.round, "proofer", asks);
        } else {
          const stages = this.store.workItem(workItemId)?.item.chain?.stages ?? [];
          const gate = gateBefore(step, stages, ceiling, { judged: judged === step.round, first }, standing);
          if (gate === "ceiling") return rest("stopped", ceilingSays(step.round, ceiling));
          if (gate === "judgment") {
            if (!(await this.runConvergence(held, directory, standing, step.round))) return rest("stopped", notConvergingSays(step.round));
            // The judgment's commit moved the branch's head, so the fix pass starts from the records as they now stand.
            judged = step.round;
          } else if (gate === "fold") await this.runFold(held, directory, standing, step.round, step.open);
          else if (gate === "reframe") {
            // The gate owes the reframe only where the record holds a fold of the round that folded findings.
            const fold = standing.folds.find((each) => each.round === step.round);
            if (fold === undefined) throw new ChainStop(`the record of decisions holds no fold of round ${String(step.round)} to reframe for`);
            await this.runReframe(held, directory, standing, fold);
          } else {
            const asks = await this.runFixPass(held, directory, standing, step, passedBefore(stages, step.round), base);
            if (asks.length > 0) await this.runRuling(held, directory, standing.directory, "fix-pass", step.round, "crafter", asks);
          }
        }
        first = false;
      }
    } catch (error) {
      if (this.closed) return;
      const said = error instanceof Error ? error.message : String(error);
      rest("stopped", error instanceof StageStopped ? said : chainStoppedSays(said));
    } finally {
      this.chains.delete(workItemId);
      this.chainStaged.delete(workItemId);
      if (!this.closed) {
        this.machine.settleHold();
        this.checkIdle();
        this.reads.readBranchNow(workItemId);
        // The watch passes over a work item while its chain runs.
        this.pullRequest.scheduleWatch();
        // Where the run rested on its batch, stopped and left its request, or ended, the request's other work items may start or wait on other words.
        if (request !== null) this.chainStart.startRequest(request);
      }
    }
  }

  /** The work item's directory in its worktree, for a chain, made and committed with its `routing.md` where none names the branch (`stage-records.ts#declaredDirectory`), from the daemon's clock and in the worktree's turn, with the rows of the route the person chose in the "New work item" form, in a Claude Code pane or in the work item's view where the work item stores one. The direct route never reaches here (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`). */
  private chainDirectory({ item }: Held): Promise<string> {
    const { worktree } = item;
    const stored = item.route;
    const answer: RouteAnswer | null = stored === null || stored.route === "direct" || stored.destination === null ? null : { route: stored.route, destination: stored.destination, answered: dayOf(stored.answeredAt), ...(stored.in === "pane" ? { in: stored.in } : {}) };
    return declaredDirectory(worktree, chainBranch(item), (this.options.now ?? Date.now)(), (act) => this.word.inWorktree(worktree, act), null, this.commitBounds(), answer);
  }

  /** Makes one commit of a chain in a work item's worktree (`stage-records.ts#commitRecords`), after every commit that was asked for there before it. */
  private chainCommit(item: Held["item"], directory: string, files: readonly [string, ...string[]], subject: string, stage: { write?: () => void; refused?: StageRefusals; trailers?: readonly string[]; left?: RecordChange | null } = {}): Promise<void> {
    const { left = null, ...rest } = stage;
    return commitRecords({ ...this.placeOf(item, directory), left }, files, subject, rest, this.turnOf(item));
  }

  /** Where a work item's records are written, as the module of a stage's records takes it. */
  private placeOf(item: Held["item"], directory: string): Place {
    return { worktree: item.worktree, branch: chainBranch(item), directory, bounds: this.commitBounds() };
  }

  /** The turn of a work item's worktree, which a record's commit takes: after every commit of a person's word that was asked for there (`daemon-word.ts#WordSubject.inWorktree`). */
  private turnOf(item: Held["item"]): InTurn {
    return (act) => this.word.inWorktree(item.worktree, act);
  }

  /**
   * The base a work item's chain reads its branch against at the head given
   * (`chain.ts#baseOf`): the one round 1's record names, where the head
   * holds that record in the work item's directory, and otherwise the one
   * the work item stores, which git reads as the base branch where that
   * names a commit and as the commit the work starts from (`baseCommit`)
   * where it does not. `directory` is null for a work item with no directory yet.
   * Git is asked through `reads`, the step's reads at the head (`baseReads`).
   */
  private async chainBase(item: Held["item"], directory: string | null, head: string, reads: BaseReads): Promise<ChainBase> {
    const { worktree, baseBranch, baseCommit } = item;
    const named = (baseBranch !== null && (await reads.commitNamed(baseBranch)) !== null ? baseBranch : baseCommit) ?? head;
    return baseOf(reads, head, directory === null ? null : await recordedBase(worktree, directory, head), { named: roundBase(baseBranch, baseCommit, head), commit: baseCommit, reads: named, branch: baseBranch });
  }

  /**
   * Runs one stage of a chain: a headless session launched as the role, in
   * the work item's worktree, listed with the chain as its newest stage.
   * When the session is no longer working, the stage's run is stopped and
   * its process has exited before anything else of the chain happens in the
   * worktree. `after` is then given a finished session's answer, the
   * calls its role's rule refused, the id and the model the session
   * named as its own, or null where it named none, and the change of the
   * record of decisions the stage's commit carries (`stage-records.ts#Place.left`),
   * or null where none is owed: a step `left` for each action that leaves
   * the machine its answer prepared (`chain.ts#leftStepsOf`), by the role,
   * and, for a role whose grant writes, a decision of the kind `local`, by
   * `owlery`, with the `heavy:` line `chain.ts#ENV_HEAVY`, where an ignored
   * `.env` file of the worktree was made, changed or removed between the
   * session's start and its end (`worktrees.ts#ignoredEnvFiles`). It takes
   * and commits what the stage left, and what it gives is what this gives.
   * An answer whose `leaves:` block the reader refuses fails the stage, as
   * `after` throwing does. The stage is `finished` where it
   * did, and `failed`, with why, where the session failed or was stopped or
   * `after` threw; a failed stage throws a `StageStopped` with the chain's
   * sentence, and its refused calls are counted on the stage and written to
   * no record. A failed stage's edit of an ignored `.env` file that no
   * commit of `after` took in is recorded as the same decision in a commit
   * of the record of decisions alone, before the throw, since the next
   * stage's hash before it already holds the edit; a commit that fails is
   * logged. A stage the daemon's end cut leaves its edit unmarked: its
   * hashes end with the daemon. A daemon that closed meanwhile throws too, and stores
   * nothing. A role that writes the frame, where the worktree holds no
   * directory for the branch, starts no session: it throws a `ChainStop`
   * with `NO_FRAME_FOLDER`, and the chain lists no stage. Where the work
   * item's `Models` row does not read, it starts no session and throws a
   * `StageStopped` with the row's sentence (`daemon-route.ts#RouteSubject.routedModel`), so the chain
   * stops on it.
   */
  private async runStage<T>(workItemId: number, kind: ChainStageKind, round: number, role: RoleStage, worktree: string, prompt: StagePrompt, after: (answer: string, refused: StageRefusals, named: HeadlessSession["named"], left: RecordChange | null) => Promise<T>): Promise<T> {
    const directory = workItemDirectory(worktree, this.store.workItem(workItemId)?.item.branch ?? null);
    let routed: ModelChoice | null = null;
    try {
      routed = directory === null ? null : await this.route.routedModel(worktree, directory, role.stage);
    } catch (error) {
      if (error instanceof ModelsRowRefusal) throw new StageStopped(error.message);
      throw error;
    }
    const held = this.store.workItem(workItemId);
    const before = held?.item.chain;
    if (!held || !before) throw new ChainStop("the daemon no longer keeps the work item");
    const writable = this.roleSessions.writableOf(role, worktree, held.item.branch);
    if (writable === null) throw new ChainStop(NO_FRAME_FOLDER);
    // A role whose grant writes may edit an ignored `.env` file, which no commit carries: its files are read before the session and after it.
    const envBefore = grantOf(role).writes === "nowhere" ? null : await this.envFiles(worktree);
    // A chain's first stage waits for the machine after a stage of a chain that already ran one in its run.
    const rank: QueueRank = this.chainStaged.has(workItemId) ? "running-chain" : "first-stage";
    this.chainStaged.add(workItemId);
    // The stage as the chain lists it. Where the session waited for the machine, its start replaces the stage with one whose `startedAt` is the start's.
    let working!: ChainStage;
    // Once the session's process has started, the stage holds its id, which the next daemon reads where this one ends before the stage does (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
    const holdsPid = (run: { pid?: number } | undefined): void => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const was = working;
      if (run?.pid === undefined || !chain?.stages.includes(was)) return;
      working = { ...was, pid: run.pid };
      this.chainStart.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === was ? working : stage)) });
    };
    const session = this.roleSessions.beginHeadless(held, { shown: prompt.shown, given: promptText(prompt) }, role, { kind, round }, worktree, writable, null, rank, routed, (info) => {
      const chain = this.store.workItem(workItemId)?.item.chain;
      const was = working;
      working = { ...was, startedAt: info.startedAt };
      if (chain) this.chainStart.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === was ? working : stage)) });
      void session.started.then(holdsPid);
    });
    working = { kind, round, state: "working", failure: null, startedAt: session.info.startedAt, endedAt: null, headlessId: session.info.id, refusals: 0, gate: null };
    this.chainStart.chainSet(workItemId, { ...before, says: runningSays(kind, round), stages: [...before.stages, working].slice(-CHAIN_STAGES_KEPT) });
    void session.started.then(holdsPid);
    await Promise.race([session.ended, this.closes]);
    // The stage's process is ended before the next stage starts, and before the daemon reads or commits what the stage left.
    await (await session.started)?.stop();
    if (this.closed) throw new ChainStop("the daemon closed");
    let failure: string | null = null;
    let left: { gave: T } | undefined;
    const envAfter = envBefore === null ? null : await this.envFiles(worktree);
    if (this.closed) throw new ChainStop("the daemon closed");
    // The edits of ignored `.env` files are read whether or not the stage finished: the next stage's hash before it already holds them.
    const edits = envBefore === null || envAfter === null ? [] : envEdits(envBefore, envAfter);
    const local = edits.length === 0 ? null : { kind: "local" as const, decided: envDecided(stageName(kind, round), edits), grounds: ENV_GROUNDS, heavy: ENV_HEAVY, by: OWLERY_DECIDES };
    // Whether the stage's own commit took the decision in: `after` may throw after that commit.
    let marked = false;
    if (session.info.state !== "finished") failure = session.info.error ?? "the session failed";
    else {
      try {
        const steps = leftStepsOf(session.info.answer);
        const change: RecordChange | null =
          steps.length === 0 && local === null
            ? null
            : (text) => {
                const stepped = steps.reduce((written, step) => withStep(written, { ...step, by: role.role }), text);
                if (local === null) return stepped;
                marked = true;
                return withDecision(stepped, local);
              };
        left = { gave: await after(session.info.answer, { kind, round, role: role.role, calls: session.refusals }, session.named, change) };
      } catch (error) {
        if (this.closed) throw error;
        failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
      }
    }
    const listed = working;
    const ended: ChainStage = { ...withoutPid(listed), state: failure === null ? "finished" : "failed", failure, endedAt: (this.options.now ?? Date.now)(), refusals: session.refusals.length };
    const chain = this.store.workItem(workItemId)?.item.chain;
    if (chain) this.chainStart.chainSet(workItemId, { ...chain, stages: chain.stages.map((stage) => (stage === listed ? ended : stage)) });
    if (left === undefined) {
      // A stage that failed commits nothing of its own, so its edit of an ignored `.env` is recorded in a commit of its own, which `chain.ts#isRecordSubject` reads as Owlery's.
      if (local !== null && !marked && directory !== null) {
        await this.chainCommit(held.item, directory, [join(directory, RECORD_FILE)], "chore: record what a failed stage changed on the machine", { left: (text) => withDecision(text, local) }).catch((error: unknown) => {
          console.error(`the edit of an ignored file by a failed stage of work item ${String(workItemId)} was not recorded: ${error instanceof Error ? error.message : String(error)}`);
        });
      }
      throw new StageStopped(stoppedSays(kind, round, failure ?? "the session failed"));
    }
    return left.gave;
  }

  /**
   * Runs the frame stage: a framer session, round 0, whose prompt names the
   * work item's directory, the `frame/` folder its file tools write in, the
   * issue's record where the head holds one, the draft an earlier frame
   * stage left, and the other work items of the repository with the work
   * item's base branch (`stage-records.ts#frameStage`, `framesBeside`).
   * Once the session has ended, the daemon reads the three files of the
   * frame and commits them (`stage-records.ts#recordFrame`), and where one
   * check does not hold it commits nothing and the stage fails with a
   * sentence that says which, the files left as the next stage's draft.
   */
  private async runFrame({ item, repository }: Held, directory: string, standing: Standing): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await frameStage(place, standing, await this.framesBeside(item, repository.folder), item.title);
    await this.runStage(item.id, "frame", 0, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left) => recordFrame({ ...place, left }, standing, refused, this.turnOf(item)));
  }

  /**
   * Runs the build of one phase: a fresh crafter session, its round the
   * phase, whose prompt names the phase, the frame, the decisions, the
   * earlier phase records, the draft an earlier stage of the phase left and
   * the heavy runs its change owes, read against the chain's base with the
   * daemon's runner of the repository's listing (`listing`,
   * `stage-records.ts#buildStage`). The crafter commits the phase's code
   * and tests and writes its record, and once the session has ended the
   * daemon fills the phase's Status cell and commits the records with the
   * trailer `IADD-Built-By:` and the id the session named
   * (`stage-records.ts#recordBuild`). Where one check does not hold it
   * commits nothing and the stage fails with a sentence that says which,
   * what the stage left staying as the next build's draft. It gives the
   * questions the answer asks, which a stage that left no phase record
   * leaves the phase owed for.
   */
  private async runBuild({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "build" }>, base: ChainBase): Promise<Ask[]> {
    const place = this.placeOf(item, directory);
    const prompt = await buildStage(place, standing, step, base, this.listing());
    const { asks } = await this.runStage(item.id, "build", step.phase, { role: "crafter", stage: "build" }, item.worktree, prompt, (answer, refused, named, left) => recordBuild({ ...place, left }, standing, step, { answer, builtBy: named?.id ?? null, refused }, this.turnOf(item)));
    return asks;
  }

  /**
   * The other work items of the repository `repo` whose base branch is the
   * work item's, for the frame stage's prompt, each with a branch, in the
   * store's order: its branch, the folder of its directory from its
   * worktree's top where its branch's head holds that directory's
   * `routing.md`, and whether that head holds the directory's
   * `frame/design.md`. A work item with no base branch has none beside it,
   * and an archived one is none.
   */
  private async framesBeside(item: Held["item"], repo: string): Promise<{ branch: string; directory: string | null; framed: boolean }[]> {
    if (item.baseBranch === null) return [];
    const beside: { branch: string; directory: string | null; framed: boolean }[] = [];
    for (const other of this.store.workItems()) {
      const { branch } = other.item;
      if (other.item.id === item.id || other.repository.folder !== repo || other.item.archivedAt !== null || other.item.baseBranch !== item.baseBranch || branch === null) continue;
      const found = workItemDirectory(other.item.worktree, branch);
      const folder = found === null ? null : relative(other.item.worktree, found);
      const held = folder !== null && (await fileAt(item.worktree, branch, `${folder}/${ROUTING_FILE}`)) !== null;
      beside.push({ branch, directory: held ? folder : null, framed: held && (await fileAt(item.worktree, branch, `${folder}/${FRAME_FOLDER}/${DESIGN_FILE}`)) !== null });
    }
    return beside;
  }

  /**
   * Runs a review round: a fresh proofer session whose prompt carries the
   * round's target, the paths the reviewed commits changed and their diff
   * (`chain.ts#roundPrompt`). Its answer is its round record: the daemon
   * takes it from the answer (`chain.ts#roundRecordOf`), writes it unchanged
   * to `trail/rounds/round-<N>.md` and commits it, where the worktree's head
   * is still the round's target and the worktree holds no change outside the
   * work item's directory. Where one of those does not hold, no record is
   * written and the stage fails with a sentence that says which. It gives
   * the questions the answer asks above its record (`chain.ts#asksOf`), and
   * an `asks:` block the reader refuses fails the stage as well.
   */
  private async runRound({ item }: Held, directory: string, standing: Standing, step: Extract<Step, { is: "round" }>, base: ChainBase): Promise<Ask[]> {
    const place = this.placeOf(item, directory);
    const prompt = await roundStage(place, standing, step, base);
    return this.runStage(item.id, "round", step.round, { role: "proofer", stage: "round" }, item.worktree, prompt, (answer, refused, _named, left) => recordRound({ ...place, left }, standing, step, answer, refused, this.turnOf(item)));
  }

  /**
   * Runs a fix pass: a crafter session whose prompt names the round record,
   * its open findings, the decisions the person reversed and the heavy runs
   * the pass owes, read as a build's are (`chain.ts#fixPassPrompt`,
   * `stage-records.ts#fixPassStage`). The crafter commits its fixes and appends
   * the close blocks, and the daemon then reads the record in the worktree
   * and commits it, where it differs from the one committed before the pass
   * by close blocks alone, the reader refuses no line, each `fixed <commit>`
   * names a commit the branch's head holds and the round's target does not,
   * which changed a path its finding's `location:` or its close block's names,
   * and the worktree holds no change outside the work item's directory.
   * Where one does not hold, nothing is committed. The record's commit
   * carries each decision the prompt gave as reversed, written `applied`
   * with the branch's head after the pass, and the trailer `IADD-Built-By:`
   * with the id the crafter's session named, where it named one that a
   * verdict block can name (`record-blocks.ts#isSessionId`): a later inspection
   * reads the sessions that built the work from that trailer. It gives the
   * questions the answer asks (`chain.ts#asksOf`). A pass that leaves a finding open and
   * asks nothing fails after the record's commit, and so does a second pass
   * on one record (`second`) that leaves one open, whatever it asks.
   */
  private async runFixPass(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "fix-pass" }>, second: boolean, base: ChainBase): Promise<Ask[]> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const { prompt, committed } = await fixPassStage(place, standing, step, base, this.listing());
    return this.runStage(item.id, "fix-pass", step.round, { role: "crafter", stage: "fix-pass" }, item.worktree, prompt, async (answer, refused, named, left) => {
      // The reversals the pass took in are read into the daemon's own copy of the record once they are written.
      const applied = (): void => {
        this.record.readRecord(held);
        this.record.flushTimes();
      };
      const { asks, open } = await recordFixPass({ ...place, left }, standing, step, { committed, answer, builtBy: named?.id ?? null, refused, applied }, this.turnOf(item));
      if (open.length > 0 && second) throw new ChainStop(leftOpenAgain(open));
      if (open.length > 0 && asks.length === 0) throw new ChainStop(leftOpen(open));
      return asks;
    });
  }

  /**
   * Asks the orchestrator to judge a route the person left to it
   * (`stage-records.ts#routeStage`), as a stage of the kind `route` after
   * round 0, with the costs of the repository's earlier work items from the
   * ledger (`chain.ts#routeHistory`), and the stages' models in force with
   * the record of the models they ran on (`daemon-route.ts#RouteSubject.routeModelsOf`). Its answer's one `route:` block is the
   * judgment (`chain.ts#routeJudgmentOf`), which the daemon writes into the
   * routing, with the step of the person's look in the record for a
   * judgment of direct on a built branch, and commits in the worktree's turn
   * (`stage-records.ts#recordRouteJudgment`), and it gives the route chosen
   * and whether that commit wrote the route question of the batch.
   * An answer that names another route, or holds no such block or more than
   * one, fails the stage, and the routing stays as it was.
   */
  private async runRoute(held: Held, directory: string, standing: Standing, base: ChainBase): Promise<{ route: OrchestratorRoute["route"]; asked: boolean }> {
    const { item, repository } = held;
    const history = routeHistory(this.ledger.ofRepository(repository.folder), repository.folder, item.id);
    const prompt = await routeStage(this.placeOf(item, directory), standing, base, history, this.route.routeModelsOf(repository.folder));
    return this.runStage(item.id, "route", 0, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const judged = routeJudgmentOf(answer);
      const asked = await recordRouteJudgment({ ...this.placeOf(item, directory), left }, standing, judged, (this.options.now ?? Date.now)(), refused, this.turnOf(item));
      return { route: judged.route, asked };
    });
  }

  /**
   * Asks the orchestrator whether the rounds are converging, after a round
   * of 2 or later that left a finding open (`chain.ts#convergencePrompt`).
   * Its answer's one `converging:` block is the judgment: the daemon
   * records it as a decision of the kind `route` made by `orchestrator`
   * (`Daemon#decided`), commits the record of decisions, and gives whether
   * the answer was yes. An answer that holds no such block, or more than
   * one, fails the stage, and nothing is recorded.
   */
  private async runConvergence({ item }: Held, directory: string, standing: Standing, round: number): Promise<boolean> {
    const record = join(directory, RECORD_FILE);
    const prompt = convergencePrompt({ round, worktree: item.worktree, directory: standing.directory, rounds: standing.rounds.map((each) => each.round), decisions: existsSync(record) });
    return this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const { converging, grounds } = convergenceOf(answer);
      if (this.decided(item.id, { kind: "route", says: convergenceDecided(round, converging), grounds, by: ORCHESTRATOR.role }) === undefined) throw new ChainStop("its judgment was not written into the work item's record of decisions");
      await this.chainCommit(item, directory, [record], `chore: record the orchestrator's judgment after round ${String(round)}`, { refused, left });
      return converging;
    });
  }

  /**
   * Asks the orchestrator whether the open findings of a round change the
   * design, before the fix pass on its record, on a work item whose routing
   * names a framer and whose head holds the design (`chain.ts#foldPrompt`).
   * Its answer's one `fold:` block is the fold (`chain.ts#foldOf`): the
   * daemon records it as a decision of the kind `fold` made by
   * `orchestrator`, in the sentence `chain.ts#foldDecided` gives, which the
   * gate reads back (`chain.ts#foldsOf`), and commits the record of
   * decisions. An answer that holds no such block, or more than one, or
   * that folds a finding the round does not leave open, fails the stage, and
   * nothing is recorded. The stage is stored as a `judgment` of the round.
   */
  private async runFold({ item }: Held, directory: string, standing: Standing, round: number, open: readonly number[]): Promise<void> {
    const record = join(directory, RECORD_FILE);
    const prompt = foldPrompt({ round, worktree: item.worktree, directory: standing.directory, open, decisions: existsSync(record) });
    await this.runStage(item.id, "judgment", round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const { findings, grounds } = foldOf(answer, open);
      if (this.decided(item.id, { kind: "fold", says: foldDecided(round, findings), grounds, by: ORCHESTRATOR.role }) === undefined) throw new ChainStop("its fold was not written into the work item's record of decisions");
      await this.chainCommit(item, directory, [record], `chore: record the orchestrator's judgment after round ${String(round)}`, { refused, left });
    });
  }

  /**
   * Runs the reframe after a round: a framer session listed as a frame
   * stage of that round, whose prompt names the findings the fold folded and
   * its grounds (`stage-records.ts#reframeStage`). Once the session has
   * ended, the daemon reads the frame's three files and commits them
   * (`stage-records.ts#recordFrame`) only where the design holds the
   * `Reframed` line of that round under its mark, and where a check does not
   * hold it commits nothing and the stage fails with a sentence that says
   * which, the files left as the next reframe's draft.
   */
  private async runReframe({ item }: Held, directory: string, standing: Standing, fold: Fold): Promise<void> {
    const place = this.placeOf(item, directory);
    const prompt = await reframeStage(place, standing, fold);
    await this.runStage(item.id, "frame", fold.round, { role: "framer", stage: "frame" }, item.worktree, prompt, (_answer, refused, _named, left) => recordFrame({ ...place, left }, standing, refused, this.turnOf(item), fold.round));
  }

  /**
   * Asks the orchestrator to rule on the questions a stage's answer asked
   * (`chain.ts#rulingPrompt`), after that stage's record is committed. Its
   * answer holds one `rules:` block for each question: the daemon records
   * each decision with `Daemon#decided`, as made by `orchestrator`, with its
   * `heavy:` line where the ruling holds one, and each step with
   * `daemon-record.ts#RecordSubject.leftStep`, `left` for the person, and commits the record
   * of decisions, with the subject given, and the subject of a judgment
   * after the round, or during the build of the phase, where none is. No
   * ruling stops the chain: it goes on to the step its records owe. For
   * a build's questions `round` is the phase, and the stage is listed at
   * round 0, since no round has run. The question of an inspector's `undecided`
   * verdict is ruled on here as a round's and a fix pass's are. An answer that does not rule on each question once fails
   * the stage, and nothing is recorded. The stage is stored as a `ruling`,
   * so `chain.ts#gateBefore` reads a stored `judgment` as the orchestrator's
   * judgment of convergence or fold after the round alone.
   */
  private async runRuling({ item }: Held, directory: string, inside: string, asked: "build" | "round" | "fix-pass" | "inspection", round: number, by: "proofer" | "crafter" | "inspector", asks: Ask[], subject = asked === "build" ? `chore: record the orchestrator's judgment during the build of phase ${String(round)}` : `chore: record the orchestrator's judgment after round ${String(round)}`): Promise<void> {
    const record = join(directory, RECORD_FILE);
    const prompt = rulingPrompt({ round, worktree: item.worktree, directory: inside, by, asked, asks, decisions: existsSync(record) });
    // A build's ruling is listed at round 0, since no round has run: its round is the phase its prompt names.
    await this.runStage(item.id, "ruling", asked === "build" ? 0 : round, ORCHESTRATOR, item.worktree, prompt, async (answer, refused, _named, left) => {
      const rulings = rulingsOf(answer, asks.length);
      const unwritten = new ChainStop("its rulings were not written into the work item's record of decisions");
      for (const ruling of rulings) {
        const written =
          ruling.is === "step"
            ? this.record.leftStep(item.id, { does: ruling.does, how: ruling.how, grounds: ruling.grounds, by: ORCHESTRATOR.role })
            : this.decided(item.id, { kind: ruling.is, says: ruling.decided, grounds: ruling.grounds, heavy: ruling.heavy, by: ORCHESTRATOR.role });
        if (written === undefined) throw unwritten;
      }
      await this.chainCommit(item, directory, [record], subject, { refused, left });
    });
  }

  /**
   * Runs the inspection: a fresh inspector session that resumes no
   * conversation, in
   * the work item's worktree, whose prompt names its run, the `target:`
   * line its verdict carries, `<inspected commit> against <base>`
   * (`chain.ts#Standing.inspected`), the records
   * to read, and the paths the branch changed with their diff
   * (`chain.ts#inspectionPrompt`): since the commit the newest verdict block
   * clears, where it clears and is an ancestor of the inspected commit, which a
   * later commit lapsed, and otherwise since the branch left its base. Its
   * answer is its run's section of the inspection. The daemon takes the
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
   * worktree's head is the one the step was read at, so the gate still
   * holds there, with no change outside the work item's directory. Where
   * one does not hold, nothing is written, and the stage fails with a
   * sentence that says which.
   *
   * The sessions that built the work are `the session` where the
   * `Implementation` row of the `routing.md` the head holds reads so, then
   * the id of each build stage's and each fix pass's session, read from the trailer
   * `IADD-Built-By:`, and from `Seal-Built-By:` of a commit written before
   * the rename, of the commits on the inspected commit's own line that
   * neither the work item's base commit nor the base the branch left holds,
   * so of none of the base's commits, whether a merge,
   * a fast-forward or a rebase put it on the branch.
   *
   * The verdict decides what follows. `cleared`: nothing here, and the order
   * then reads the step `cleared`. `withheld`: it gives the chain's sentence
   * of the reason (`chain.ts#withheldSays`), which stops the chain.
   * `undecided`: the question is a stage's question, and the orchestrator is
   * asked for a ruling on it (`runRuling`), for the first verdicts of the
   * inspection that read `undecided`, as many as the ceiling; a later one
   * gives the sentence `chain.ts#undecidedCeilingSays`, which stops the
   * chain as the ceiling of rounds does, and no question is written. It
   * gives null for every other verdict.
   */
  private async runInspection(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "inspection" }>, base: ChainBase): Promise<string | null> {
    const { item } = held;
    const place = this.placeOf(item, directory);
    const { prompt, target } = await inspectionStage(place, standing, step, base);
    // Whether this run's `undecided` verdict is one the orchestrator rules on, or one past the ceiling.
    const ceiling = this.options.undecidedCeiling ?? UNDECIDED_CEILING;
    const ruled = standing.verdicts.filter((verdict) => verdict.is === "undecided").length < ceiling;
    const verdict = await this.runStage(item.id, "inspection", step.round, INSPECTOR, item.worktree, prompt, async (answer, refused, named, left) => {
      const version = this.options.version;
      if (version === undefined) throw new ChainStop("this daemon was given no version of Owlery, and a verdict names the version of the rules it was inspected under");
      return recordVerdict({ ...place, left }, standing, step, base, { answer, target, inspectedBy: named?.id ?? null, model: named?.model ?? null, version, refused }, this.turnOf(item));
    });
    if (verdict.is === "withheld") return withheldSays(verdict.says ?? "");
    if (verdict.is !== "undecided") return null;
    if (!ruled) return undecidedCeilingSays(ceiling);
    await this.runRuling(held, directory, standing.directory, "inspection", step.round, "inspector", [undecidedAsk(step.run, verdict.says ?? "")], INSPECTION_RULING_SUBJECT);
    return null;
  }

  /**
   * Runs the broad gate of a work item's chain: the command the `Broad
   * gate` key of the records root's `config.json` holds in the worktree,
   * handed whole to `/bin/sh -c` there with no terminal (`gate.ts#startGate`),
   * listed with the chain as its newest stage. It is no session, so it
   * starts through no adapter and answers no permission request.
   *
   * Before the command starts, the worktree's head is the one the order was
   * read at and the worktree holds no change outside the work item's
   * directory, so the command the daemon then reads is the one the head
   * commit holds and the tree it runs on is that commit's. Where one of
   * those does not hold, where the key holds no command and where the work
   * item records no base commit, nothing starts and the chain stops with a
   * sentence that says so.
   *
   * The gate then asks for its turn on the machine (`machine-turns.ts`), in
   * the place of a broad gate, and its command starts once the turn is
   * given. Where the turn does not come at once, the gate is listed with the
   * chain as its newest stage, one that waits (`GateRun.waits`), the chain's
   * sentence says so, and once the turn comes the head and the tree are read
   * as above again, so the command still runs on the commit the order was
   * read at. A stop that arrives before the command starts ends the ask,
   * starts no command and enters no run in the ledger, and the stage fails.
   * The turn ends once the command's process has exited, and the run's line
   * is kept in the runs' file (`heavy-runs.ts`), with the peak memory of
   * the command's process and its descendants.
   *
   * A run whose command exited with a code other than 0, or was ended by a
   * signal the daemon did not send, while the machine was over its load
   * (`machine-turns.ts#overLoad`: another heavy command held a turn during
   * any part of it, or the load the daemon read at its start was above the
   * cores) runs once more, as a stage of its own. That second run asks to
   * run alone, so it waits until no other heavy command runs and, for
   * `CALM_WAIT_MS` at most, until the load is at the cores or under, and the
   * chain's sentence says so while it waits. Where it passes, its record
   * carries the sentence of the earlier run above its run block
   * (`chain.ts#earlierRunSays`); where it fails, whatever the load, the
   * chain's sentence names both runs (`chain.ts#twiceFailedWhy`).
   *
   * Only the exit of the daemon's own process counts. Where the command
   * exits with 0, and the head and the tree then stand as they stood, the
   * daemon appends one run block, `run: <head> against <base commit>`, to
   * `trail/gate.md` as the head holds the file (`inspection-records.ts#gateText`)
   * and commits it. Every other end fails the stage and commits nothing: an
   * exit with another code, a signal, the time limit, a `stopGate`, an end
   * of the work item's sessions, a head that moved, and a change the
   * command left outside the work item's directory. What an earlier run of
   * the work item printed is removed before the command starts, and what
   * this one printed is kept once it has ended, whichever of those ends it
   * was. The run has one entry in the ledger, with no usage. A failed stage
   * throws a `StageStopped` with the chain's sentence. A daemon that closed
   * meanwhile has ended the command: it enters the run as stopped by the
   * daemon, keeps nothing the command printed and stores nothing of the
   * chain, so the stage stays stored as working with no output.
   */
  private async runGate(held: Held, directory: string, standing: Standing, round: number, base: ChainBase): Promise<void> {
    const first = await this.gateRun(held, directory, standing, round, base, null);
    if (first === null) return;
    if (first.again === null) throw new StageStopped(stoppedSays("gate", round, first.failure));
    const second = await this.gateRun(held, directory, standing, round, base, first.again);
    if (second !== null) throw new StageStopped(stoppedSays("gate", round, twiceFailedWhy(first.failure, second.failure)));
  }

  /**
   * One run of the broad gate, as `runGate` states it, listed as a stage of
   * its own with an entry of its own in the ledger and a line of its own in
   * the runs' file. It gives null where the run passed and was recorded, and
   * otherwise why it failed, with the sentence of the earlier run where it is
   * a first run whose command ended with a code or a signal while the machine
   * was over its load, so it runs once more. A second run, given that
   * sentence, asks to run alone, and its record carries the sentence.
   */
  private async gateRun(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, earlier: string | null): Promise<{ failure: string; again: string | null } | null> {
    const { item, repository } = held;
    const { worktree } = item;
    const now = this.options.now ?? Date.now;
    const place = this.placeOf(item, directory);
    let owed: { command: string; head: string; base: string };
    try {
      owed = await gateOwed(place, standing, base);
    } catch (error) {
      throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error)));
    }
    const env = await this.pullRequest.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted or lost its folder while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.workItems.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    // The gate is held from its ask on, so a stop that arrives while it waits for its turn finds it and ends the ask.
    const gate: RunningGate = { process: undefined, asking: new AbortController(), limit: undefined, stopped: null };
    this.gates.set(item.id, gate);
    let turn: GivenTurn | null = null;
    try {
      const asked = this.machine.turnGiver().ask({ folder: worktree, name: BROAD_GATE_NAME, place: "gate", alone: earlier !== null, gone: gate.asking.signal });
      const listed: ChainStage | undefined = asked.waits ? { kind: "gate", round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: { command: cutText(owed.command), exitCode: null, output: false, waits: true } } : undefined;
      if (listed !== undefined) this.chainStart.chainSet(item.id, { ...before, says: withGateInput(earlier === null ? GATE_WAITS_SAYS : GATE_AGAIN_SAYS, standing.gateInputUnread), stages: [...before.stages, listed].slice(-CHAIN_STAGES_KEPT) });
      /** Fails the stage that waited, which no command ran for, with why. */
      const unstarted = (failure: string): void => {
        const chain = this.store.workItem(item.id)?.item.chain;
        if (chain && listed !== undefined) this.chainStart.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === listed ? { ...listed, state: "failed", failure, endedAt: now(), gate: { command: cutText(owed.command), exitCode: null, output: false } } : stage)) });
      };
      // Read through a call, since a stop sets it while the gate waits.
      const stopped = (): boolean => gate.stopped !== null;
      turn = await asked.turn;
      if (listed !== undefined && turn !== null && !stopped()) {
        try {
          owed = await gateOwed(place, standing, base);
        } catch (error) {
          const why = error instanceof Error ? error.message : String(error);
          if (this.closed) throw new ChainStop("the daemon closed");
          unstarted(why.replace(/\.+$/u, ""));
          throw new StageStopped(gateNotRunSays(why));
        }
      }
      if (this.closed) throw new ChainStop("the daemon closed");
      if (turn === null || stopped()) {
        unstarted(GATE_STOPPED_BEFORE_START);
        throw new StageStopped(stoppedSays("gate", round, GATE_STOPPED_BEFORE_START));
      }
      const { command } = owed;
      const listing = this.store.workItem(item.id)?.item.chain;
      if (!listing) throw new ChainStop("the daemon no longer keeps the work item");
      this.dropGateOutput(item.id);
      const startedAt = now();
      const started = startGate({ command, cwd: worktree, env, outputChars: this.options.gateOutputChars });
      const memory = watchMemory(started.pid);
      gate.process = started;
      gate.limit = setTimeout(() => void this.stopGate(item.id, "limit", "the command reached its time limit and was stopped"), this.options.gateLimitMs ?? GATE_LIMIT_MS);
      const run: GateRun = { command: cutText(command), exitCode: null, output: false };
      // The stage holds the id of the shell that leads the command's process group, which the next daemon reads where this one ends before the command does (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
      const working: ChainStage = { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: run, ...(started.pid === undefined ? {} : { pid: started.pid }) };
      // The stage that waited becomes the one that runs, and a gate whose turn came at once is listed as it starts.
      this.chainStart.chainSet(item.id, { ...listing, says: withGateInput(runningSays("gate", round), standing.gateInputUnread), stages: listed === undefined ? [...listing.stages, working].slice(-CHAIN_STAGES_KEPT) : listing.stages.map((stage) => (stage === listed ? working : stage)) });
      // The command's process has exited before anything else of the chain happens in the worktree.
      const end = await started.ended;
      const ran = this.machine.turnGiver().ran(asked, turn, { exitCode: end.exitCode, peakMemory: memory.stop() });
      clearTimeout(gate.limit);
      this.gates.delete(item.id);
      const endedAt = now();
      const enter = (state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): void => this.ledger.add({ workItemId: item.id, repo: repository.folder, branch: item.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round }, startedAt, endedAt, state, stopped, usage: null, account: null, model: null, head: owed.head, session: null, given: null });
      if (this.closed) {
        enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      const output = this.keepGateOutput(item.id, end.output);
      let failure: string | null = null;
      // A first run that ended with a code or a signal while the machine was over its load runs once more, named by this sentence.
      const ended = earlier === null && ran.over ? endedWith(end, gate.stopped !== null) : null;
      const again = ended === null ? null : earlierRunSays({ commit: owed.head, ended, load: turn.load, cores: this.options.cores ?? null, beside: ran.beside });
      // A command that was stopped did not pass, whatever it exited with: one that takes the signal can exit with 0.
      if (gate.stopped !== null) failure = gate.stopped.why;
      else if (end.error !== null) failure = `the command did not start: ${end.error}`;
      else if (end.signal !== null) failure = `the signal ${end.signal} ended the command`;
      else if (end.exitCode !== 0) failure = `the command exited with code ${String(end.exitCode)}`;
      else {
        try {
          await recordGate(place, { head: owed.head, base: owed.base, earlier }, this.turnOf(item));
        } catch (error) {
          if (this.closed) throw error;
          failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
        }
      }
      const done: ChainStage = { ...withoutPid(working), state: failure === null ? "finished" : "failed", failure, endedAt, gate: { ...run, exitCode: end.exitCode, output } };
      enter(done.state === "finished" ? "finished" : "failed", gate.stopped?.by ?? null);
      const chain = this.store.workItem(item.id)?.item.chain;
      if (chain) this.chainStart.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? done : stage)) });
      return failure === null ? null : { failure, again };
    } finally {
      turn?.end();
      if (this.gates.get(item.id) === gate) this.gates.delete(item.id);
    }
  }

  /**
   * What a crafter's stage runs the command of `Tests reading paths` with
   * (`stage-records.ts#Lists`): the command in the worktree, with the
   * environment a broad gate's command runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`), and
   * no turn on the machine. Nothing starts once the daemon has closed: the
   * stage then fails with the daemon's close. A close during the listing
   * ends it through the close's end of the commands it started
   * (`gate.ts#runListing`), which the close waits for through the chain's
   * run, and the stage then fails with the close too, so no session starts
   * after it (`close`).
   */
  private listing(): Lists {
    return async (command, paths, worktree) => {
      const env = await this.pullRequest.commandEnvironment();
      if (this.closed) throw new ChainStop("the daemon closed");
      const listed = await runListing({ command, paths, cwd: worktree, env, ended: this.ending.signal });
      if (this.closed) throw new ChainStop("the daemon closed");
      return listed;
    };
  }

  /**
   * Ends the command of the broad gate that runs for a work item: it
   * signals the command's process group and kills it where the command has
   * not exited after the wait (`gate.ts#startGate`). The gate's stage then
   * fails with `why`, the first one given where two stops arrive, and its
   * entry of the ledger says what stopped it. A gate whose command has not
   * started yet, as one that waits for its turn on the machine, has its ask
   * ended, and its stage fails with `GATE_STOPPED_BEFORE_START`. It gives
   * the promise of the command's end, at once where no command started, and
   * nothing where no gate of the work item asked for its turn.
   */
  private stopGate(workItemId: number, by: "limit" | "request" | "daemon", why: string): Promise<void> | undefined {
    const gate = this.gates.get(workItemId);
    if (gate === undefined) return undefined;
    gate.stopped ??= { by, why };
    if (gate.process === undefined) {
      gate.asking.abort();
      return Promise.resolve();
    }
    return gate.process.stop();
  }

  /** The file of the run folder that holds what a work item's newest broad gate printed, or nothing for a daemon given no run folder. */
  private gateOutputFile(workItemId: number): string | undefined {
    return this.options.runDir === undefined ? undefined : join(this.options.runDir, GATE_OUTPUT_FOLDER, `${String(workItemId)}.txt`);
  }

  /**
   * Keeps what a work item's broad gate printed, and gives whether a text
   * is kept: in its file of the run folder, readable by the user alone and
   * written whole, so a reader after the daemon's end finds it, and in
   * memory for a daemon given no run folder. A command that printed nothing
   * leaves nothing kept. A write that fails is logged, and nothing is kept.
   */
  private keepGateOutput(workItemId: number, text: string): boolean {
    if (text === "") return false;
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) {
      this.gateOutputs.set(workItemId, text);
      return true;
    }
    try {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeWholeFile(file, text);
      return true;
    } catch (error) {
      console.error(`the output of the broad gate of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  /** Removes what is kept of a work item's broad gate: before its next run starts, and where the work item leaves the lists or its id is given to a new one. */
  private dropGateOutput(workItemId: number): void {
    this.gateOutputs.delete(workItemId);
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return;
    try {
      rmSync(file, { force: true });
    } catch (error) {
      console.error(`the output of the broad gate of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What is kept of a work item's newest broad gate, or null where nothing is. */
  private gateOutput(workItemId: number): string | null {
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return this.gateOutputs.get(workItemId) ?? null;
    try {
      return readFileSync(file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the output of the broad gate of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** Sends every client the whole of the four lists, after one of them changed. */
  private broadcastInbox(): void {
    this.broadcast({ type: "inbox", ...this.lists() });
    // Every change of a pane's `alive` or `state` ends here.
    this.machine.settleHold();
    this.machine.agentsCounted();
    for (const ask of [...this.idleWaits]) ask();
  }

  /** The bundle's workflow as it stands, or null where the daemon was given no bundle or the loader refuses its files, which a launch then says (`adapters/claude.ts`). */
  private workflowNow(): Workflow | null {
    if (this.options.bundleDir === undefined) return null;
    try {
      return loadWorkflow(this.options.bundleDir);
    } catch {
      return null;
    }
  }

  /**
   * Asks the adapter what a person should know of its agent, and tells every
   * client where the answer differs from the one the daemon holds. A client
   * that has not been sent its `ready` yet reads the answer there. Where the
   * adapter was asked again meanwhile, this answer is dropped: the later
   * ask's is the newer reading. The notice waits on the adapter's lookup,
   * which finds System default's folder, so where that changed where
   * System default keeps its conversations, every client is sent the
   * accounts again.
   */
  private async readAgentNotice(): Promise<void> {
    const ask = ++this.noticeAsks;
    const before = this.accountsSubject.conversationsOf(SYSTEM_DEFAULT_ID);
    const notice = await this.options.roleAdapter.notice();
    // A window told no place for System default before the lookup answered is told it now.
    if (this.accountsSubject.conversationsOf(SYSTEM_DEFAULT_ID) !== before) this.accountsSubject.broadcastAccounts();
    if (ask !== this.noticeAsks || notice === this.agentNotice) return;
    this.agentNotice = notice;
    this.broadcast({ type: "agentNotice", notice });
  }

  private send(socket: WebSocket, message: ServerMessage): void {
    socket.send(JSON.stringify(message));
  }

  private broadcast(message: ServerMessage): void {
    const text = JSON.stringify(message);
    for (const client of this.clients.keys()) if (!this.greeting.has(client)) client.send(text);
  }

  private sendOutput(id: number, data: string): void {
    const text = JSON.stringify({ type: "output", id, data } satisfies ServerMessage);
    for (const [client, sessions] of this.clients) if (sessions.has(id)) client.send(text);
  }

  private checkIdle(): void {
    clearTimeout(this.idleTimer);
    // A running chain keeps the daemon between two stages too, when no session of it works.
    const busy = this.clients.size > 0 || [...this.sessions.values()].some((s) => s.info.alive) || [...this.headless.values()].some((s) => s.info.state === "working") || this.chains.size > 0;
    if (busy || !this.options.onIdle) return;
    this.idleTimer = setTimeout(() => this.options.onIdle?.(), this.options.idleExitMs ?? 60_000);
  }
}
