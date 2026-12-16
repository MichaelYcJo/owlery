import type { AddressInfo } from "node:net";
import { WebSocketServer, type WebSocket } from "ws";
import type { WorkItemPorts } from "../shared/protocol-work-item";
import type { Decision, DecisionKind } from "../shared/protocol-decisions";
import type { HeadlessInfo, PaneKind, PaneKindInfo } from "../shared/protocol-sessions";
import type { RoleStage } from "../shared/protocol-roles";
import type { RoleAdapter } from "./adapters/adapter";
import type { HoldAwake, WakeDisplay } from "./keep-awake";
import { StageModelsStore } from "./stage-models";
import { StageRangesStore } from "./stage-ranges";
import { bundleWorkflow, workflowReader } from "./workflow-choice";
import { LastLook } from "./last-look";
import { type RouteLine, type RouteReply, type StageLine, type TurnGiver } from "./turn-socket";
import type { MachineReader } from "./machine";
import { MachineSubject } from "./daemon-machine";
import { type Handlers, handlerTable } from "./daemon-handlers";
import { AccountStore } from "./accounts";
import { AccountsSubject } from "./daemon-accounts";
import { type PaneCommand, type PaneStart, PanesSubject, type Session } from "./daemon-panes";
import { ResumeSubject } from "./daemon-resume";
import { ConversationsSubject } from "./daemon-conversations";
import { PaneRecords } from "./pane-records";
import { type HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import { type RecordRead, RecordSubject } from "./daemon-record";
import { COMMIT_CLOSE_WAIT_MS, WordSubject } from "./daemon-word";
import type { WordTries } from "./word-tries";
import { RouteSubject } from "./daemon-route";
import { RepositoriesSubject } from "./daemon-repositories";
import { AdoptionsSubject } from "./daemon-adoptions";
import { SharedGitHubSubject } from "./daemon-shared-github";
import { DraftsSubject, type DraftsOptions } from "./daemon-drafts";
import { type BranchReading, WorkItemsSubject } from "./daemon-work-items";
import { ArchiveSubject } from "./daemon-archive";
import { CreationSubject } from "./daemon-creation";
import { ReadyKeeper } from "./ready-worktree";
import { ReleasesSubject } from "./daemon-releases";
import { ReleaseCloseSubject, type ReleaseCloseOptions } from "./daemon-release-close";
import { ReadsSubject } from "./daemon-reads";
import { DiffsSubject } from "./daemon-diffs";
import { LineCommentsSubject } from "./daemon-line-comments";
import { LineCommentStore } from "./line-comments";
import { HandGitSubject } from "./daemon-hand-git";
import { TurnBounds } from "./turn-bounds";
import { snapshotFolder, snapshotWorktree } from "./worktree-snapshot";
import { PullRequestSubject } from "./daemon-pull-request";
import { MergePullRequestSubject } from "./daemon-merge-pull-request";
import { OpenPullRequestSubject } from "./daemon-open-pull-request";
import { ChainStartSubject } from "./daemon-chain-start";
import { ChainStageSubject } from "./daemon-chain-stage";
import { ChainRunSubject } from "./daemon-chain-run";
import { PrerequisitesSubject } from "./daemon-prerequisites";
import { GateSubject } from "./daemon-gate";
import { ClientsSubject } from "./daemon-clients";
import { Ledger } from "./ledger";
import { ModelOutcomes } from "./model-outcomes";
import { RecordTimes } from "./record-times";
import { RepositoryStore } from "./repositories";
import type { StopCounts } from "./stop-record";
import { BaseFetches } from "./worktree-bases";
import { SourceReads } from "./source-reads";
import type { CommitBounds } from "./worktree-stands";
import type { PortsOptions } from "./worktree-ports";
export interface DaemonOptions extends DraftsOptions, ReleaseCloseOptions {
  token: string;
  /** The kinds of pane a client may open, as `ready` offers them. */
  paneKinds: readonly PaneKindInfo[];
  /** The command of a new pane of that kind, given the pane's id and what its start holds. */
  commandFor: (kind: PaneKind, id: number, start: PaneStart) => PaneCommand;
  /** The command of a setup pane, given the command a repository's `.worktreesetup` holds, the pane's id and the ports its work item holds; `setupPaneCommand` of the daemon's environment when absent. */
  setupCommandFor?: (command: string, id: number, ports: WorkItemPorts | null) => PaneCommand;
  /** The pool a work item's ports are chosen from and the probe of one port (`worktree-ports.ts#PortsOptions`); `PORT_POOL` and `portRefused` when absent. */
  ports?: PortsOptions;
  /** The adapter every headless session is started through. */
  roleAdapter: RoleAdapter;
  /** Where the repositories and their work items are kept, in `repositories.json`, the accounts, in `accounts.json`, the last look, in `last-look.json`, the choice of when to keep the Mac awake, in `keep-awake.json`, the person's default model of each stage, in `stage-models.json`, the person's range of each stage, in `stage-ranges.json`, the caps a person set on the machine, in `limits.json`, the times the daemon first read each block of a work item's record at, in `record-times.json`, each work item's pending line comments, in `line-comments.json`, the pane records, in `panes.json` (`pane-records.ts`), the cost ledger, in `ledger.jsonl`, the releases the daemon opened with the person's answers and the close of each, in `releases.json` (`releases.ts`), each work item that cleared with the model it ran under, in `model-outcomes.jsonl`, the measures of the agents' resident memory, in `agent-memory.json`, which repositories keep a ready worktree and the one each holds, in `ready-worktrees.json`, what each work item's newest gate printed, with what the failed run its newest failure record names printed and the notes it left, in `gate-output/`, the text of what GitHub gave of each check failed at a work item's pull request's head, in `check-output/`, and what each heavy command took, in `heavy-runs.jsonl`, the scratch folder of each headless session whose commands write in one, in `scratch/`, the index file of each snapshot of a pane's turn while it is written, in `snapshots/`, and the store of each work item whose folder an archive removed, in `archives/`; without it what the stores named up to `check-output/` keep is in memory alone, no heavy command's run is kept, each scratch folder and each snapshot's index file is made under the system's temporary folder, and no archive removes a folder. */
  runDir?: string;
  /** The load average of the last minute, read at each call, or null where none is read. A daemon given none reads no load, and reads no check's run as over the machine's load by its load. */
  load?: () => number | null;
  /** The machine's cores, which a load is compared with. A daemon given none reads no run as over the machine's load by its load. */
  cores?: number;
  /** How often the daemon reads the load while a heavy command holds or waits for a turn; `LOAD_EVERY_MS` when absent. */
  loadEveryMs?: number;
  /** How the daemon holds the Mac awake. A daemon given none holds nothing, sends no `keepAwake` and takes no choice. */
  holdAwake?: HoldAwake;
  /** The role bundle, which holds the Owl Chain's workflow and the definitions and documents every workflow names. Each stage is launched from the work item's workflow, read at each launch at the worktree's head (`workflow-choice.ts#workItemWorkflow`), and `ready` names each stage's model in the Owl Chain's. A daemon given none reads no workflow: it launches a stage with no default with no model and with no stage, so the adapter reads its stage's, and names no stage's workflow model to a client. */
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
  /** How long one snapshot of a worktree may take, from the moment it is asked for, before it fails and the daemon ends its git; `SNAPSHOT_BOUND_MS` when absent. */
  snapshotBoundMs?: number;
  /** How long the result of a fetch of a remote's branch serves a creation from that branch, read from `now`; `BASE_FRESH_MS` when absent. */
  baseFreshMs?: number;
  /** How long the daemon waits between two reads of the work items' new commits, apart from the read each hello starts. */
  commitPollMs?: number;
  /** How long each commit the daemon makes may run before it is ended; `COMMIT_LIMIT_MS` of `worktree-stands.ts` when absent. */
  commitLimitMs?: number;
  /** How long the daemon's close waits for the commits under way before it ends them; `COMMIT_CLOSE_WAIT_MS` when absent. */
  commitCloseWaitMs?: number;
  /** How often the pass over the person's words that no commit holds turns; `WORD_PASS_MS` of `daemon-word.ts` when absent. */
  wordPassMs?: number;
  /** How long after the first failed try to commit a word of the person's the daemon tries again; `word-tries.ts#WORD_RETRY_MS` when absent. */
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
  /** The round at which a chain's rounds end: each open `should` is settled `follow-up` by the daemon, the round's other open findings are settled with every value offered, and those of each later round with `defer` alone, whatever the chains of findings or the orchestrator would answer of convergence; `ROUNDS_CEILING` of `chain/step.ts` when absent. */
  roundsCeiling?: number;
  /** For how many `undecided` verdicts of one inspection the daemon asks the orchestrator for a ruling of the kinds of a stage's questions: the ruling on the next one may also carry its question to the person, and each inspection after it offers `cleared` and `withheld` alone (`chain/step.ts#inspectionBefore`); `UNDECIDED_CEILING` of `chain/step.ts` when absent. */
  undecidedCeiling?: number;
  /** How long a broad gate's command may run, from its start, before the daemon ends it; `GATE_LIMIT_MS` of `gate.ts` when absent. */
  gateLimitMs?: number;
  /** How long the daemon waits, after `SIGTERM`, for the process group of a stage the daemon before it cut to end before it sends `SIGKILL` (`daemon-chain-start.ts#ChainStartSubject.resumeCut`); `CUT_WAIT_MS` of `daemon-chain-start.ts` when absent. */
  cutWaitMs?: number;
  /** The environment a broad gate's command runs with. When absent, it is a pane's without the variables that say a terminal stands and without the variables and the ports of the pane the daemon was started from (`hooks.ts#withoutPaneVariables`), with the `PATH` the person's interactive login shell prints, which the daemon asks that shell for once (`gate.ts#gateEnvironment`). */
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
  private server: WebSocketServer | undefined;
  // The headless sessions, by an id counted apart from the panes'. They live in memory alone.
  private readonly headless = new Map<number, HeadlessSession>();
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
  // The resume: the pane records that outlive the daemon, the ended panes listed again from them, and the start of an ended pane's agent again on its conversation.
  private readonly resume: ResumeSubject;
  // The conversations of a repository: the list of the conversations the agent's CLI keeps for its folders, and the bring-in of one into a work item.
  private readonly conversations: ConversationsSubject;
  // The role sessions: a headless session's start, its time limit and its stop, its scratch folder and what it may write, the queue for a place under the cap on agents, and its entry of the ledger.
  private readonly roleSessions: RoleSessionsSubject;
  // The record: the decisions, the questions and the steps of a work item's record, its read for the lists, and the times of its blocks.
  private readonly record: RecordSubject;
  // The person's word: a reversal, an answer, a step marked taken and the batch of a request's answers, and the commit of the person's words with its pass and its retries.
  private readonly word: WordSubject;
  // The route: the person's change of a work item's route in its view and its commit, the models a routing names and the person's default and range of each stage, and what the chain command asks and keeps of a route.
  private readonly route: RouteSubject;
  // The repositories: adding, setting and removing one, its groups, its records place, and a repository as the lists carry it.
  private readonly repositories: RepositoriesSubject;
  // The shared workflows and inspector modules of a repository: the listing of a source, the repository's own files and its copies with each one's state, and the plan and the commit of an adoption or an update.
  private readonly adoptions: AdoptionsSubject;
  // The calls of GitHub the dialog of a repository's shared workflows asks for: the search by the mark, the count of a source's copies, and the read and the setting of the mark, which the close ends and waits for.
  private readonly sharedGitHub: SharedGitHubSubject;
  // The draft releases of the repositories: when the daemon reads each one's through the person's `gh`, and what it holds of what it read.
  private readonly drafts: DraftsSubject;
  // The work items: what a person sets on one, its rename and deletion, the end of its sessions, why nothing runs in it, the stage a pane told of it, and a work item as the lists carry it.
  private readonly workItems: WorkItemsSubject;
  // The archive and the restore: the plan and the act of an archive that removes a work item's folder and keeps its work in a store of the run folder, the archive that keeps the folder, the plan and the act of a restore, and the stores the daemon finds at its start.
  private readonly archive: ArchiveSubject;
  // The creation of a work item, from issues and by hand-over among it, its plan, the fetch of its base, and the reads of the issues it picks from.
  private readonly creation: CreationSubject;
  // The ready worktrees: the switch of each repository, the worktree made ahead with its setup run at the machine's last place, its refresh, and the ones it finds again at the daemon's start.
  private readonly ready: ReadyKeeper;
  // The releases: the dialog that opens one from a milestone's issues, its opening's steps, and the releases the lists carry, kept in `releases.json` of the run folder; and each release's close, its pull request into the default branch, its merge where the person gave it and its tag.
  private readonly releases: ReleasesSubject;
  private readonly releaseClose: ReleaseCloseSubject;
  // The reads from outside: the read from git of each work item's new commits and of its branch, with its record, the branch such a read gives a work item with no branch yet, and the records a client reads at a work item's head for its inspection sheet.
  private readonly reads: ReadsSubject;
  // The diffs: a client's reads of a work item's Changes tab, a source's files, one file's hunks and a file as a commit holds it.
  private readonly diffs: DiffsSubject;
  // The line comments: a work item's pending comments, kept in `line-comments.json` of the run folder, and the send that commits them as one batch.
  private readonly comments: LineCommentStore;
  private readonly lineComments: LineCommentsSubject;
  // The person's own git acts in the Changes tab: a file or a hunk staged or unstaged, in the worktree's turn of the commits of a person's words (`wordCommits`), which the close waits for.
  private readonly handGit: HandGitSubject;
  // The bounds of the panes' turns, from each prompt to the turn's end, and each work item's last turn, which the diffs read.
  private readonly turns: TurnBounds;
  // The pull request: the chain's stage that opens it, the watch that reads it again from GitHub, and the merge Owlery makes, with the environment and the person's `gh` these run with.
  private readonly pullRequest: PullRequestSubject;
  // The press of "Merge" in a work item's view: the person's own merge of its pull request.
  private readonly mergePullRequest: MergePullRequestSubject;
  // A person's press that opens a work item's pull request (`daemon-open-pull-request.ts`).
  private readonly openPullRequest: OpenPullRequestSubject;
  // The chain's start: the start of a work item's chain, after a creation and by a hand-over among it, the resume of a chain that rests, the start again of a chain the daemon's end cut, the hold of a request's batch, why a chain cannot start, and the write of a chain's state.
  private readonly chainStart: ChainStartSubject;
  // The chain's stage: one stage of a chain as a headless session of its role, the commit of its records, where they are written, and the listing a crafter's stage runs.
  private readonly chainStage: ChainStageSubject;
  // The gate: the gate's stage, which runs one check of the inspector module, its turn on the machine, its stop, and what its command printed.
  private readonly gate: GateSubject;
  // The chain's run: the loop over the steps a work item's records owe until its chain rests, and each stage it runs.
  private readonly chainRun: ChainRunSubject;
  // The hold of a build on the work it is built after: its read at the step `build`, its turn at each write of the store, and the pull requests the watch reads for it.
  private readonly prerequisites: PrerequisitesSubject;
  // The handler of each kind of message a client sends after its hello.
  private readonly handlers: Handlers;
  // The clients' connection: a client's hello, the greeting and the lists it sends, the read again of what the daemon holds from outside, the person's last look, the adapter's notice, the send to one client and to every client, and the idle exit.
  private readonly clientsSubject: ClientsSubject;
  private readonly stageModels: StageModelsStore;
  private readonly stageRanges: StageRangesStore;
  // The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as.
  private readonly chainStaged = new Set<number>();
  // The chains that wait for a session of their work item to stop working, or for its worktree's setup command to end, before their next stage (`daemon-chain-run.ts#ChainRunSubject.sessionsIdle`), each by the check that ends its wait or says its line again.
  private readonly idleWaits = new Set<() => void>();
  // When the daemon first read each block of each work item's record in its state. The record holds no clock.
  private readonly times: RecordTimes;
  // The cost ledger: one entry for each headless session that ended and for each run of a check that ended. Between two reads it holds in memory only the entries whose append failed.
  private readonly ledger: Ledger;
  // The work items that cleared, one line for each commit an inspection cleared at, in the run folder beside the ledger, which the routing's recommendation of a model reads.
  private readonly outcomes: ModelOutcomes;
  // What was last read of each work item's record of decisions, questions and steps, by the work item's id, as a client is sent it. The record is the store: this is what the last read found, and nothing is written from it.
  private readonly recordsRead = new Map<number, RecordRead>();
  // The fetches of the bases work items start from: a form's and a creation's of one branch are one fetch.
  private readonly fetches: BaseFetches;
  // The reads of a shared workflow's source and of a checkout's commit for the adoptions, which the close ends and waits for.
  private readonly sources = new SourceReads();
  // What takes or gives up a folder or a branch runs one after another: a creation, which takes a folder and checks out the branch a person picked, or makes the local branch of a remote's branch they picked, a rename that renames or makes a branch, the branch a read gives a work item with no branch yet (`daemon-reads.ts#ReadsSubject.branchUp`), an archive that removes a work item's folder, a restore that puts one back, the daemon's read of the archives' stores at its start (`daemon-archive.ts#ArchiveSubject`), and a delete. So two creations of one title never pick the same folder, two creations never check out one branch, a rename never takes the name of the branch a creation makes, a rename and a read never both make a work item's branch, a creation never checks out a branch a delete is removing nor takes the folder an archive removed and keeps for its restore, and two restores of one work item restore it once. A repository's removal runs among them, so no creation adds a work item to the repository while the removal waits for its sessions to end. A plan and a read of a loss change nothing and do not wait behind them. Each step is queued through `queueChange`, and the close waits for the queue's tail.
  private changing: Promise<void> = Promise.resolve();
  // The new commits last read for each work item, by its id; the list itself does not store them.
  private readonly commitCounts = new Map<number, number | null>();
  // How far each work item's branch was last read to be from its base branch, by the work item's id: the commits it holds that the base does not, and the commits the base holds that it does not.
  private readonly aheadCounts = new Map<number, { ahead: number; behind: number } | null>();
  // The last commit of a person's word, act of the person's or chain's start that was asked for in each worktree, by the worktree: it ends once every one before it has, so two commits of one worktree never run git at once, and an act after a start reads its chain as running.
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
  // What was last read of each work item's branch, by the work item's id: the head it was read at, and the commits, the changes, the inspection, the commits the records there name (`daemon-reads.ts#ReadsSubject.marksOf`), the route and who plans and who builds read there (`inspection-state.ts#routeAt`), the work the head took from another work item's branch (`daemon-reads.ts#ReadsSubject.tookOf`), how many of its commits are not the records' alone (`daemon-reads.ts#ReadsSubject.builtOf`), and the base's hotfix prefix (`hotfix-prefix.ts#basePrefix`).
  private readonly branches = new Map<number, BranchReading>();
  // The work items whose branch is being renamed, by their ids. What a read of the commits finds under the old name meanwhile is dropped.
  private readonly renaming = new Set<number>();
  // The work items an archive is under way for, by their ids. Each is archived once the wait for its panes is over, and for an archive that removes the folder once the folder is removed, so no pane and no headless session starts in one meanwhile.
  private readonly archiving = new Set<number>();
  // The work items a delete is under way for, by their ids, from its first read of the loss until it has removed them or was refused: one delete's, or every work item of a repository whose removal deletes them. No pane and no headless session starts in one meanwhile, in a folder git is about to remove, and no archive ends its sessions beside the delete.
  private readonly deleting = new Set<number>();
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
  // What waits on the watch: each settles once the turn that starts after it was added has ended, which is the turn that reads what `daemon-clients.ts#ClientsSubject.readOutside` made due.
  private readonly turnWaits: (() => void)[] = [];
  private closed = false;

  /** The read of the counts under way (`daemon-reads.ts#ReadsSubject.readingCommits`), as the reads hold it at each read. */
  private get readingCommits(): Promise<void> | undefined {
    return this.reads.readingCommits;
  }

  constructor(private readonly options: DaemonOptions) {
    // The one reader of a work item's workflow the parts that launch a stage and that say its model share.
    const workflowOf = workflowReader(options.bundleDir);
    this.store = new RepositoryStore(options.runDir, options.now);
    this.accounts = new AccountStore(options.runDir);
    this.accountsSubject = new AccountsSubject<Session>(options, {
      store: this.store,
      accounts: this.accounts,
      sessions: this.sessions,
      headless: this.headless,
      clients: this.clients,
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcast: (message) => this.clientsSubject.broadcast(message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      startSession: (socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn) => this.panes.startSession(socket, pane, cwd, workItemId, continueLatest, own, commandOf, signsIn),
      closePane: (session) => this.panes.closePane(session),
    });
    // The chain's start reads and writes the ledger, so the ledger is built first. Its constructor reads nothing.
    this.ledger = new Ledger(options.runDir);
    this.outcomes = new ModelOutcomes(options.runDir);
    // The chain's start, as it is built, gives each work item whose chain is stored `stopped` before its batch a request of its own, at the place of the daemon's start where the root gave it.
    this.chainStart = new ChainStartSubject(options, {
      store: this.store,
      ledger: this.ledger,
      chains: this.chains,
      words: this.words,
      wordCommits: this.wordCommits,
      isClosed: () => this.closed,
      workItems: { whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId), works: (workItemId) => this.workItems.works(workItemId), workItemOf: (held) => this.workItems.workItemOf(held) },
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      send: (socket, message) => this.clientsSubject.send(socket, message),
      queueChange: (step) => this.queueChange(step),
      runChain: (workItemId, byPerson, routeOnly) => this.chainRun.runChain(workItemId, byPerson, routeOnly),
      chainBase: (item, directory, head, reads) => this.chainRun.chainBase(item, directory, head, reads),
    });
    this.lastLook = new LastLook(options.runDir);
    this.fetches = new BaseFetches({ waitMs: options.baseFetchMs, freshMs: options.baseFreshMs, now: options.now, fetched: (repo) => void this.ready.refresh(repo) });
    this.stageModels = new StageModelsStore(options.runDir);
    this.stageRanges = new StageRangesStore(options.runDir);
    this.comments = new LineCommentStore(options.runDir, options.now);
    this.machine = new MachineSubject(options, {
      store: this.store,
      sessions: this.sessions,
      headless: this.headless,
      chains: this.chains,
      ending: this.ending,
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcast: (message) => this.clientsSubject.broadcast(message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      queueNow: () => this.roleSessions.queueNow(),
      drainQueue: () => this.roleSessions.drainQueue(),
      sessionList: () => this.clientsSubject.sessionList(),
      headlessList: () => this.clientsSubject.headlessList(),
      worktreeNamed: (folder) => this.workItems.worktreeNamed(folder),
      readyWorktrees: () => this.ready.readyWorktrees(),
      leftWorktrees: () => this.ready.leftWorktrees(),
    });
    this.ready = new ReadyKeeper(options, { store: this.store, turnGiver: () => this.machine.turnGiver(), planDisk: (repo) => this.machine.planDisk(repo), measureFolder: (folder, keep) => this.machine.measureFolder(folder, keep), worktreesCounted: () => this.machine.worktreesCounted(), chosenBase: (repo) => this.repositories.chosenBase(repo), queueChange: (step) => this.queueChange(step), broadcastInbox: () => this.clientsSubject.broadcastInbox() });
    this.times = new RecordTimes(options.runDir);
    this.turns = new TurnBounds({ snapshot: (worktree, ended) => snapshotWorktree(worktree, snapshotFolder(options.runDir), ended), boundMs: options.snapshotBoundMs, nameOf: (id) => this.panes.paneName(id), now: options.now });
    this.panes = new PanesSubject(options, {
      store: this.store,
      accounts: this.accounts,
      sessions: this.sessions,
      clients: this.clients,
      recordsRead: this.recordsRead,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcast: (message) => this.clientsSubject.broadcast(message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      sendOutput: (id, data) => this.clientsSubject.sendOutput(id, data),
      checkIdle: () => this.clientsSubject.checkIdle(),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      queueChange: (step) => this.queueChange(step),
      dropStageOf: (paneId) => this.workItems.dropStageOf(paneId),
      turns: this.turns,
      resume: { note: (session, endedAt) => this.resume.note(session, endedAt), forget: (session) => this.resume.forget(session), firstEvent: (session) => this.resume.firstEvent(session) },
    });
    this.resume = new ResumeSubject(options, {
      records: new PaneRecords(options.runDir, options.now),
      store: this.store,
      accounts: this.accounts,
      sessions: this.sessions,
      accountsSubject: this.accountsSubject,
      panes: this.panes,
      isClosed: () => this.closed,
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
    });
    this.conversations = new ConversationsSubject(options, {
      store: this.store,
      accounts: this.accounts,
      ledger: this.ledger,
      sessions: this.sessions,
      accountsSubject: this.accountsSubject,
      panes: this.panes,
      resume: this.resume,
      isClosed: () => this.closed,
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
    });
    this.roleSessions = new RoleSessionsSubject(options, {
      store: this.store,
      accounts: this.accounts,
      headless: this.headless,
      ledger: this.ledger,
      stageModels: this.stageModels,
      stageRanges: this.stageRanges,
      idleWaits: this.idleWaits,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcast: (message) => this.clientsSubject.broadcast(message),
      checkIdle: () => this.clientsSubject.checkIdle(),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      workflowOf,
    });
    this.record = new RecordSubject(options, { store: this.store, recordsRead: this.recordsRead, times: this.times, broadcastInbox: () => this.clientsSubject.broadcastInbox() });
    this.route = new RouteSubject(options, {
      store: this.store,
      stageModels: this.stageModels,
      stageRanges: this.stageRanges,
      ledger: this.ledger,
      outcomes: this.outcomes,
      routeTries: this.routeTries,
      routeHeld: this.routeHeld,
      routeRunning: this.routeRunning,
      chains: this.chains,
      branches: this.branches,
      ending: this.ending,
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcast: (message) => this.clientsSubject.broadcast(message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      resumeChain: (workItemId, from) => this.chainStart.resumeChain(workItemId, from),
      readBranchNow: (workItemId) => this.reads.readBranchNow(workItemId),
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      works: (workItemId) => this.workItems.works(workItemId),
      paneStageOf: (item) => this.workItems.paneStageOf(item),
      batchItemOf: (held) => this.chainStart.batchItemOf(held),
      mergeBase: (repo, asked, naming) => this.repositories.mergeBase(repo, asked, naming),
      commitBounds: () => this.commitBounds(),
      workflowNow: () => bundleWorkflow(options.bundleDir),
      workflowOf,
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
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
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
      modelsAnsweredOf: (worktree, directory, before, answered) => this.route.modelsAnsweredOf(worktree, directory, before, answered),
      routingTextOf: (held) => this.route.routingTextOf(held),
      tryRoute: (held) => this.route.tryRoute(held),
    });
    this.workItems = new WorkItemsSubject(options, {
      store: this.store,
      ledger: this.ledger,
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
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      checkIdle: () => this.clientsSubject.checkIdle(),
      queueChange: (step) => this.queueChange(step),
      readBranchNow: (workItemId) => this.reads.readBranchNow(workItemId),
      dropKept: (workItemId) => (this.gate.dropGateOutput(workItemId), this.pullRequest.dropTexts(workItemId)),
      comments: this.comments,
      stopGate: (workItemId, by, why) => this.gate.stopGate(workItemId, by, why),
      commitBounds: () => this.commitBounds(),
      dropPaneRecords: (ids) => this.resume.dropWorkItems(ids),
      folderRemovedOf: (workItemId) => this.archive.folderRemovedOf(workItemId),
      storedWorkOf: (workItemId) => this.archive.storedWorkOf(workItemId),
      removeStoreOf: (workItemId) => this.archive.removeStoreOf(workItemId),
    });
    this.archive = new ArchiveSubject(options, {
      store: this.store,
      archiving: this.archiving,
      deleting: this.deleting,
      chains: this.chains,
      sessions: this.sessions,
      workItems: this.workItems,
      panes: this.panes,
      record: this.record,
      turns: this.turns,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      readBranchNow: (workItemId) => this.reads.readBranchNow(workItemId),
      readyPorts: () => this.ready.readyPorts(),
    });
    this.drafts = new DraftsSubject(options, { store: this.store, clients: this.clients, commandEnvironment: () => this.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => this.pullRequest.githubCli(env, folder, does), broadcastInbox: () => this.clientsSubject.broadcastInbox() });
    this.repositories = new RepositoriesSubject(options, {
      drafts: this.drafts,
      store: this.store,
      branches: this.branches,
      archiving: this.archiving,
      deleting: this.deleting,
      accountsSubject: this.accountsSubject,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      checkIdle: () => this.clientsSubject.checkIdle(),
      queueChange: (step) => this.queueChange(step),
      endSessions: (workItemIds, told, why, late) => this.workItems.endSessions(workItemIds, told, why, late),
      dropWorkItems: (ids) => this.workItems.dropWorkItems(ids),
      archivingSays: (id) => this.workItems.archivingSays(id),
      runningTold: (workItemIds, told) => this.workItems.runningTold(workItemIds, told),
      deleteOne: (id, stamp, force, told) => this.workItems.deleteOne(id, stamp, force, told),
      ready: this.ready,
    });
    this.adoptions = new AdoptionsSubject(options, { store: this.store, reads: this.sources, send: (socket, message) => this.clientsSubject.send(socket, message), queueChange: (step) => this.queueChange(step) });
    this.sharedGitHub = new SharedGitHubSubject(options, { store: this.store, reads: this.sources, send: (socket, message) => this.clientsSubject.send(socket, message), commandEnvironment: () => this.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => this.pullRequest.githubCli(env, folder, does) });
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
      ready: this.ready,
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      readBranch: (held) => this.reads.readBranch(held),
      dropKept: (workItemId) => (this.gate.dropGateOutput(workItemId), this.pullRequest.dropTexts(workItemId)),
      dropPaneRecords: (ids) => this.resume.dropWorkItems(ids),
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
      takenPath: (folder) => this.archive.holdsPath(folder),
      folderRemoved: (workItemId) => this.archive.folderRemovedOf(workItemId) !== null,
    });
    this.releases = new ReleasesSubject(options, { store: this.store, send: (socket, message) => this.clientsSubject.send(socket, message), broadcastInbox: () => this.clientsSubject.broadcastInbox(), commandEnvironment: () => this.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => this.pullRequest.githubCli(env, folder, does), personMergesOf: (folder) => this.repositories.personMergesOf(folder), handOverFrom: (socket, given) => this.creation.handOverFrom(socket, given) });
    this.reads = new ReadsSubject(options, {
      store: this.store,
      clients: this.clients,
      renaming: this.renaming,
      commitCounts: this.commitCounts,
      aheadCounts: this.aheadCounts,
      branches: this.branches,
      branchReads: this.branchReads,
      ledger: this.ledger,
      outcomes: this.outcomes,
      isClosed: () => this.closed,
      record: this.record,
      repositories: this.repositories,
      word: this.word,
      workItems: { heldMoved: (held) => this.workItems.heldMoved(held) },
      send: (socket, message) => this.clientsSubject.send(socket, message),
      broadcastInbox: () => this.clientsSubject.broadcastInbox(),
      queueChange: (step) => this.queueChange(step),
      workflowOf,
    });
    this.diffs = new DiffsSubject({ store: this.store, turns: this.turns, isClosed: () => this.closed, send: (socket, message) => this.clientsSubject.send(socket, message) });
    this.lineComments = new LineCommentsSubject({ store: this.store, comments: this.comments, chains: this.chains, diffs: this.diffs, workflowOf, now: options.now ?? Date.now, isClosed: () => this.closed, send: (socket, message) => this.clientsSubject.send(socket, message), broadcastInbox: () => this.clientsSubject.broadcastInbox(), broadcast: (message) => this.clientsSubject.broadcast(message), whyNoRun: (id) => this.workItems.whyNoRun(id), works: (id) => this.workItems.works(id), paneStageOf: (item) => this.workItems.paneStageOf(item), inWorktree: (worktree, act) => this.word.inWorktree(worktree, act), startChain: (id, byPerson) => this.startChain(id, byPerson), readBranchNow: (id) => this.reads.readBranchNow(id), commitBounds: () => this.commitBounds(), commentText: (id, event) => this.pullRequest.commentText(id, event) });
    this.handGit = new HandGitSubject({
      store: this.store,
      turns: this.wordCommits,
      whyNoRun: (workItemId) => this.workItems.whyNoRun(workItemId),
      whatRuns: (item) => this.workItems.whatRuns(item),
      commitBounds: () => this.commitBounds(),
      commandEnvironment: () => this.pullRequest.commandEnvironment(),
      isClosed: () => this.closed,
      send: (socket, message) => this.clientsSubject.send(socket, message),
    });
    this.pullRequest = new PullRequestSubject(options, {
      store: this.store,
      ledger: this.ledger,
      lastLook: this.lastLook,
      recordsRead: this.recordsRead,
      chains: this.chains,
      branches: this.branches,
      pullRequestDue: this.pullRequestDue,
      turnWaits: this.turnWaits,
      pullRequestAsksNow: () => this.clientsSubject.pullRequestAsks,
      ending: this.ending,
      isClosed: () => this.closed,
      workItems: this.workItems,
      word: this.word,
      repositories: this.repositories,
      broadcastInbox: () => this.clientsSubject.broadcastInbox(), broadcast: (message) => this.clientsSubject.broadcast(message),
      chainSet: (workItemId, chain) => this.chainStart.chainSet(workItemId, chain),
      inspectionOf: (item, head) => this.reads.inspectionOf(item, head),
    });
    this.releaseClose = new ReleaseCloseSubject(options, { store: this.store, releases: this.releases.releases, commandEnvironment: () => this.pullRequest.commandEnvironment(), githubCli: (env, folder, does) => this.pullRequest.githubCli(env, folder, does), mergeTurns: this.pullRequest.mergeTurns, broadcastInbox: () => this.clientsSubject.broadcastInbox() });
    this.mergePullRequest = new MergePullRequestSubject(options, { store: this.store, chains: this.chains, branches: this.branches, workItems: this.workItems, inspectionOf: (item, head) => this.reads.inspectionOf(item, head), commandEnvironment: () => this.pullRequest.commandEnvironment(), githubCli: (env, worktree, does) => this.pullRequest.githubCli(env, worktree, does), send: (socket, message) => this.clientsSubject.send(socket, message), broadcastInbox: () => this.clientsSubject.broadcastInbox(), mergeTurns: this.pullRequest.mergeTurns });
    this.openPullRequest = new OpenPullRequestSubject(options, { store: this.store, ledger: this.ledger, chains: this.chains, branches: this.branches, pullRequestDue: this.pullRequestDue, ending: this.ending, isClosed: () => this.closed, workItems: this.workItems, pullRequest: this.pullRequest, inspectionOf: (item, head) => this.reads.inspectionOf(item, head), send: (socket, message) => this.clientsSubject.send(socket, message), broadcastInbox: () => this.clientsSubject.broadcastInbox() });
    this.chainStage = new ChainStageSubject(options, {
      store: this.store,
      chainStaged: this.chainStaged,
      closes: this.closes,
      ending: this.ending,
      isClosed: () => this.closed,
      workflowOf,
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
      send: (socket, message) => this.clientsSubject.send(socket, message),
      placeOf: (item, directory) => this.chainStage.placeOf(item, directory),
      turnOf: (item) => this.chainStage.turnOf(item),
    });
    this.prerequisites = new PrerequisitesSubject(options, { store: this.store, recordsRead: this.recordsRead, chains: this.chains, isClosed: () => this.closed, queueChange: (step) => this.queueChange(step), chainSet: (workItemId, chain) => this.chainStart.chainSet(workItemId, chain), startBuiltAfter: (workItemId) => this.chainStart.startBuiltAfter(workItemId), fetches: this.fetches });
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
      checkIdle: () => this.clientsSubject.checkIdle(),
      commitBounds: () => this.commitBounds(),
      chainStage: this.chainStage,
      releases: this.releases,
      prerequisites: this.prerequisites,
      runGate: (held, directory, standing, round, base, check, run) => this.gate.runGate(held, directory, standing, round, base, check, run),
    });
    // The clients' connection hands each message to the table, so the table is built first, and reaches the connection's own handlers through arrows.
    this.handlers = handlerTable({ machine: this.machine, accounts: this.accountsSubject, panes: this.panes, resume: this.resume, conversations: this.conversations, roleSessions: this.roleSessions, word: this.word, route: this.route, repositories: this.repositories, adoptions: this.adoptions, sharedGitHub: this.sharedGitHub, workItems: this.workItems, archive: this.archive, creation: this.creation, releases: this.releases, gate: this.gate, openPullRequest: this.openPullRequest, chainStart: this.chainStart, reads: this.reads, diffs: this.diffs, mergePullRequest: this.mergePullRequest, pullRequest: { readCheckOutput: (socket, message) => this.clientsSubject.send(socket, this.pullRequest.answerCheckOutput(message)), readPullRequestComments: (socket, message) => this.clientsSubject.send(socket, this.pullRequest.answerComments(message)), setAsidePullRequestComments: (socket, message) => this.clientsSubject.send(socket, this.pullRequest.setAsideComments(message)) }, lineComments: this.lineComments, handGit: this.handGit, clients: { looked: () => this.clientsSubject.looked(), readLists: (socket, message) => this.clientsSubject.readLists(socket, message) } });
    // The connection reads, as it is built, what the store did with a file it could not read at its load, which does not change after the load.
    this.clientsSubject = new ClientsSubject(options, {
      store: this.store,
      clients: this.clients,
      sessions: this.sessions,
      headless: this.headless,
      chains: this.chains,
      idleWaits: this.idleWaits,
      lastLook: this.lastLook,
      pullRequestDue: this.pullRequestDue,
      turnWaits: this.turnWaits,
      handlers: this.handlers,
      isClosed: () => this.closed,
      accountsSubject: this.accountsSubject,
      machine: this.machine,
      route: this.route,
      repositories: this.repositories,
      workItems: this.workItems,
      reads: this.reads,
      pullRequest: this.pullRequest,
      resume: this.resume,
      drafts: this.drafts,
      releases: this.releases,
      releaseClose: this.releaseClose,
    });
    this.chainStart.resumeCuts();
    this.resume.restore();
  }

  async listen(port: number): Promise<number> {
    // A work item that holds no ports, as one an earlier build stored, takes a block before any client reads the lists or opens a pane of it, once the archives' stores say which work items' folders an archive removed, which take none.
    await this.archive.recovered;
    await this.creation.portsAtStart();
    if (this.closed) throw new Error("the daemon closed before it listened");
    // The ready worktrees a daemon before left are found again, after the work items' blocks are given, and in the background: no client waits for git's listings.
    void this.ready.start();
    const server = new WebSocketServer({ host: "127.0.0.1", port });
    this.server = server;
    server.on("connection", (socket) => this.clientsSubject.accept(socket));
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("listening", () => {
        // A daemon whose choice is `always` holds from its start.
        this.machine.settleHold();
        this.clientsSubject.checkIdle();
        // Read in the background: the adapter may take seconds to find its agent, and no client waits for it.
        void this.clientsSubject.readAgentNotice();
        // A sign-in pane keeps no record, so no later daemon lists it again, and a folder whose first sign-in had not ended when the last one stopped is decided now.
        for (const { id } of this.accounts.adding()) void this.accountsSubject.endAdd(id);
        // Each followed pull request is read, and each work item's pull request looked for, whether or not a client ever connects.
        this.pullRequest.scheduleWatch();
        this.releaseClose.start();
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
   * of that log reads, and every other ends the watch. A prompt starts the
   * pane's turn, and the session's `Stop` or its own `StopFailure` ends it
   * (`turn-bounds.ts#TurnBounds`); for a prompt it gives the promise that
   * settles once the turn's start snapshot is written or failed, which the
   * prompt's hook waits for (`hooks.ts#eventsTo`).
   */
  agentEvent(paneId: number, hookName: string, payload: Record<string, unknown>): Promise<void> | undefined {
    return this.panes.agentEvent(paneId, hookName, payload);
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
   * which it ends (`worktree-bases.ts#BaseFetches`), the reads of a shared
   * workflow's source, which it ends (`source-reads.ts#SourceReads`), the steps of the queue
   * that takes a folder or a branch (`queueChange`), a creation's read of its
   * issue among them (`daemon-creation.ts#CreationSubject.pickedIssue`), the snapshots of the panes' turns
   * under way (`turn-bounds.ts#TurnBounds`), and the measures of a worktree, whose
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
    clearTimeout(this.clientsSubject.idleTimer);
    this.machine.endTimers();
    this.roleSessions.queued.clear();
    // The snapshots under way are waited for, and a pane's end after this point writes none.
    const snapshotsWritten = this.turns.close();
    for (const session of this.sessions.values()) {
      clearTimeout(session.silentStart);
      this.panes.endLog(session);
      if (session.info.alive) session.terminal?.kill();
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
    const sourcesRead = this.sources.close();
    const githubAsked = Promise.all([this.sharedGitHub.close(), this.drafts.close(), this.releases.close(), this.releaseClose.close()]);
    // A press of "Merge" under way is ended with its calls of gh, and stores nothing.
    const merging = this.mergePullRequest.close();
    // The reads of a Changes tab under way are waited for, so the close leaves no git of theirs at work.
    const diffsRead = this.diffs.close();
    // The ready setups under way are ended, and their processes waited for.
    const readyEnded = this.ready.close();
    const commentsSent = this.lineComments.close();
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
    // A read of git under way, of the commits or of one branch, the watch's turn, the turn of the hold of a build on the work it is built after and a person's press of a pull request, whose calls of gh and push the signal ended, are waited for too, so the close leaves no git and no gh at work; what a read throws is the next read's to say.
    const reads = [this.readingCommits, ...this.branchReads, this.pullRequest.watching, this.prerequisites.turning, ...this.openPullRequest.underWay()].map((read) => read?.catch(() => undefined));
    await Promise.all([new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve())), ...stops, words, ...this.chains.values(), ...reads, fetched, sourcesRead, githubAsked, merging, diffsRead, commentsSent, snapshotsWritten, readyEnded]);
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

  /** What the line of the daemon's stop counts (./stop-record): the panes alive, and the agents working, a pane alive whose state is `working` and a headless session that is. A stop reads it before it closes the daemon, which ends the panes. */
  stopCounts(): StopCounts {
    const panes = [...this.sessions.values()].filter((session) => session.info.alive);
    const headless = [...this.headless.values()].filter((session) => session.info.state === "working");
    return { panesAlive: panes.length, agentsWorking: panes.filter((session) => session.info.state === "working").length + headless.length };
  }

  /** What gives turns to the commands that ask on the turn socket, to the daemon's own broad gate and to a ready worktree's setup (`daemon-machine.ts#MachineSubject.turnGiver`). */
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
   * window grants, in the form, in the dialog that opens a release or in the work item's view, and a work item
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
   * (`routing-declaration.ts#ModelsRowRefusal`), and a work item whose
   * workflow is refused, with the refusal's sentence
   * (`workflow-choice.ts#workItemWorkflow`). `accountId` is the session's own account, as
   * `daemon-accounts.ts#AccountsSubject.accountSetting` reads it; without it the session takes the account
   * `accountFor` gives. Where the cap on agents is reached the session waits
   * at the queue's last rank, behind every stage of a chain that runs.
   */
  startRoleSession(workItemId: number, prompt: string, role: RoleStage, accountId?: number | null): Promise<HeadlessInfo> {
    return this.roleSessions.startRoleSession(workItemId, prompt, role, accountId);
  }

  /**
   * Starts a work item's chain, and resolves once it has started and every
   * client was sent the lists that carry it. The daemon's own code calls
   * this, and a client's press of the way back to a cleared inspection
   * reaches the same start (`daemon-chain-start.ts#ChainStartSubject.startInspection`). It rejects with a sentence that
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
}
