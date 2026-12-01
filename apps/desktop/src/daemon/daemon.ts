import { timingSafeEqual } from "node:crypto";
import type { AddressInfo } from "node:net";
import { isAbsolute, join, relative } from "node:path";
import { WebSocketServer, type WebSocket } from "ws";
import { type Changes, type ClientMessage, type CommitInfo, type CommitMark, type Decision, type DecisionKind, type HeadlessInfo, type PaneKind, type PaneKindInfo, type Repository, type RoleStage, type Inspection, type TakenWork, type BackRecords, type ServerMessage, type SessionInfo, SYSTEM_DEFAULT_ID, UNAUTHORIZED, type WorkItem, type WorkItemRoute } from "../shared/protocol";
import type { RoleAdapter } from "./adapters/adapter";
import { workItemDirectory } from "./decision-record";
import { GATE_OUTPUT_CHARS } from "./gate";
import type { HoldAwake, WakeDisplay } from "./keep-awake";
import { StageModelsStore } from "./stage-models";
import { type Workflow, loadWorkflow } from "./workflow";
import { LastLook } from "./last-look";
import { type RouteLine, type RouteReply, type StageLine, type TurnGiver } from "./turn-socket";
import type { MachineReader } from "./machine";
import { MachineSubject } from "./daemon-machine";
import { type Handlers, dispatch, handlerTable } from "./daemon-handlers";
import { AccountStore } from "./accounts";
import { AccountsSubject } from "./daemon-accounts";
import { type PaneCommand, type PaneStart, PanesSubject, type Session } from "./daemon-panes";
import { type HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import { type RecordRead, RecordSubject } from "./daemon-record";
import { COMMIT_CLOSE_WAIT_MS, WordSubject, type WordTries } from "./daemon-word";
import { RouteSubject } from "./daemon-route";
import { RepositoriesSubject } from "./daemon-repositories";
import { WorkItemsSubject } from "./daemon-work-items";
import { CreationSubject } from "./daemon-creation";
import { ReadsSubject } from "./daemon-reads";
import { PullRequestSubject } from "./daemon-pull-request";
import { ChainStartSubject } from "./daemon-chain-start";
import { ChainStageSubject } from "./daemon-chain-stage";
import { ChainRunSubject } from "./daemon-chain-run";
import { GateSubject } from "./daemon-gate";
import { cutText } from "./daemon-text";
import { Ledger } from "./ledger";
import { RecordTimes } from "./record-times";
import { type Held, RepositoryStore, setAsideNotice } from "./repositories";
import type { Verdict } from "./inspection-records";
import { noBackRecords, backRecords } from "./inspection-sheet-records";
import { workItemInspection } from "./inspection-state";
import type { StopCounts } from "./stop-record";
import { BaseFetches, blobAt, branchHead, type CommitBounds, commitNamed, whyNoCommit, worktreeHead } from "./worktrees";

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
  // The chain's stage: one stage of a chain as a headless session of its role, the commit of its records, where they are written, and the listing a crafter's stage runs.
  private readonly chainStage: ChainStageSubject;
  // The gate: the broad gate's stage, its turn on the machine, its stop, and what its command printed.
  private readonly gate: GateSubject;
  // The chain's run: the loop over the steps a work item's records owe until its chain rests, and each stage it runs.
  private readonly chainRun: ChainRunSubject;
  // The handler of each kind of message a subject answers. A kind the table holds no handler of falls to `handle`.
  private readonly handlers: Handlers;
  private readonly stageModels: StageModelsStore;
  // The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as.
  private readonly chainStaged = new Set<number>();
  // The chains that wait for a session of their work item to stop working, or for its worktree's setup command to end, before their next stage (`daemon-chain-run.ts#ChainRunSubject.sessionsIdle`), each by the check that ends its wait or says its line again.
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
      runChain: (workItemId, byPerson, routeOnly) => this.chainRun.runChain(workItemId, byPerson, routeOnly),
      chainBase: (item, directory, head, reads) => this.chainRun.chainBase(item, directory, head, reads),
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
      dropGateOutput: (workItemId) => this.gate.dropGateOutput(workItemId),
      stopGate: (workItemId, by, why) => this.gate.stopGate(workItemId, by, why),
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
      dropGateOutput: (workItemId) => this.gate.dropGateOutput(workItemId),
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
    this.chainStage = new ChainStageSubject(options, {
      store: this.store,
      chainStaged: this.chainStaged,
      closes: this.closes,
      ending: this.ending,
      isClosed: () => this.closed,
      route: this.route,
      roleSessions: this.roleSessions,
      word: this.word,
      pullRequest: this.pullRequest,
      chainStart: this.chainStart,
      commitBounds: () => this.commitBounds(),
    });
    this.gate = new GateSubject(options, {
      store: this.store,
      ledger: this.ledger,
      isClosed: () => this.closed,
      machine: this.machine,
      pullRequest: this.pullRequest,
      workItems: this.workItems,
      chainStart: this.chainStart,
      send: (socket, message) => this.send(socket, message),
      placeOf: (item, directory) => this.chainStage.placeOf(item, directory),
      turnOf: (item) => this.chainStage.turnOf(item),
    });
    this.chainRun = new ChainRunSubject(options, {
      store: this.store,
      ledger: this.ledger,
      chains: this.chains,
      chainStaged: this.chainStaged,
      idleWaits: this.idleWaits,
      closes: this.closes,
      isClosed: () => this.closed,
      workItems: this.workItems,
      route: this.route,
      record: this.record,
      word: this.word,
      machine: this.machine,
      reads: this.reads,
      pullRequest: this.pullRequest,
      chainStart: this.chainStart,
      decided: (workItemId, decision) => this.record.decided(workItemId, decision),
      checkIdle: () => this.checkIdle(),
      commitBounds: () => this.commitBounds(),
      runStage: (workItemId, kind, round, role, worktree, prompt, after) => this.chainStage.runStage(workItemId, kind, round, role, worktree, prompt, after),
      chainCommit: (item, directory, files, subject, stage) => this.chainStage.chainCommit(item, directory, files, subject, stage),
      placeOf: (item, directory) => this.chainStage.placeOf(item, directory),
      turnOf: (item) => this.chainStage.turnOf(item),
      listing: () => this.chainStage.listing(),
      runGate: (held, directory, standing, round, base) => this.gate.runGate(held, directory, standing, round, base),
    });
    this.handlers = handlerTable({ machine: this.machine, accounts: this.accountsSubject, panes: this.panes, roleSessions: this.roleSessions, word: this.word, route: this.route, repositories: this.repositories, workItems: this.workItems, creation: this.creation, gate: this.gate });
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
    for (const id of this.gate.gates.keys()) {
      const stopping = this.gate.stopGate(id, "daemon", "the daemon closed");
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
   * a session: a stage of a chain starts its own (`daemon-chain-stage.ts#ChainStageSubject.runStage`), and the cases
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
