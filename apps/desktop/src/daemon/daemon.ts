import type { AddressInfo } from "node:net";
import { WebSocketServer, type WebSocket } from "ws";
import type { WorkItemPorts } from "../shared/protocol-work-item";
import type { Decision, DecisionKind } from "../shared/protocol-decisions";
import type { HeadlessInfo, PaneKind, PaneKindInfo } from "../shared/protocol-sessions";
import type { RoleStage } from "../shared/protocol-roles";
import type { RoleAdapter } from "./adapters/adapter";
import { type CommitBounds, setGitLimit } from "./bounded-git";
import { Turns } from "./acts";
import type { BranchOwed } from "./branch-making";
import { ChangeQueue } from "./change-queue";
import type { HoldAwake, WakeDisplay } from "./keep-awake";
import { workflowReader } from "./workflow-choice";
import { type RouteLine, type RouteReply, type StageLine, type TurnGiver } from "./turn-socket";
import type { MachineReader } from "./machine";
import { endEventWaits, type PaneCommand, type PaneStart, type Session } from "./daemon-panes";
import type { HeadlessSession } from "./daemon-role-sessions";
import type { RecordRead } from "./daemon-record";
import { COMMIT_CLOSE_WAIT_MS } from "./daemon-word";
import { READS_WAIT_MS } from "./stop-limit";
import { closeEnded, endReads } from "./under-way";
import type { WordTries } from "./word-tries";
import type { DraftsOptions } from "./daemon-drafts";
import type { FailingCasesOptions } from "./daemon-failing-cases";
import type { ReleaseCloseOptions } from "./daemon-release-close";
import type { ReleaseMilestonesOptions } from "./daemon-release-milestones";
import type { ReleaseNumberOptions } from "./daemon-release-number";
import type { BranchReading } from "./daemon-work-items";
import type { NoticesOptions } from "./daemon-notices";
import type { IdleCause } from "./stay";
import type { StopCounts } from "./stop-record";
import { SourceReads } from "./source-reads";
import { removeLeftFolders } from "./gate-folders-left";
import type { ReadProcesses } from "./gate-leftovers";
import type { PortsOptions } from "./worktree-ports";
import { repositoryOf } from "./worktree-repository";
import { checkoutsFrom } from "./worktree-starts";
import type { DaemonParts, Wiring } from "./daemon-parts";
import { whyNoGit } from "./planted-gitlinks-kept";
import { wireLoad } from "./daemon-wiring-load";
import { wireSessions } from "./daemon-wiring-sessions";
import { wireWord } from "./daemon-wiring-word";
import { wireWorkItems } from "./daemon-wiring-work-items";
import { wireChanges } from "./daemon-wiring-changes";
import { wirePullRequest } from "./daemon-wiring-pull-request";
import { wireChain } from "./daemon-wiring-chain";
import { wireClients } from "./daemon-wiring-clients";
export interface DaemonOptions extends DraftsOptions, FailingCasesOptions, ReleaseCloseOptions, ReleaseMilestonesOptions, ReleaseNumberOptions, Omit<NoticesOptions, "runDir" | "paneKinds"> {
  token: string;
  /** The kinds of pane a client may open, as `ready` offers them. */
  paneKinds: readonly PaneKindInfo[];
  /** The command of a new pane of that kind, given the pane's id and what its start holds. */
  commandFor: (kind: PaneKind, id: number, start: PaneStart) => PaneCommand;
  /** The command of a setup pane, given the command the setup runs, the person's or the repository's, the pane's id and the ports its work item holds; `setupPaneCommand` of the daemon's environment when absent. */
  setupCommandFor?: (command: string, id: number, ports: WorkItemPorts | null) => PaneCommand;
  /** The pool a work item's ports are chosen from and the probe of one port (`worktree-ports.ts#PortsOptions`); `PORT_POOL` and `portRefused` when absent. */
  ports?: PortsOptions;
  /** The adapter every headless session is started through. */
  roleAdapter: RoleAdapter;
  /** Where the repositories and their work items are kept, in `repositories.json`, the accounts, in `accounts.json`, the last look, in `last-look.json`, which heavy decisions the person read, in `heavy-reads.json`, the choice of when to keep the Mac awake, in `keep-awake.json`, the person's default model of each stage, in `stage-models.json`, the person's range of each stage, in `stage-ranges.json`, the caps a person set on the machine, in `limits.json`, the times the daemon first read each block of a work item's record at, in `record-times.json`, each work item's pending line comments, in `line-comments.json`, each work item's unsaved edit of a file, in `unsaved-edits/`, the pane records, in `panes.json` (`pane-records.ts`), the cost ledger, in `ledger.jsonl`, the releases the daemon opened with the person's answers and the close of each, in `releases.json` (`releases.ts`), each work item that cleared with the model it ran under, in `model-outcomes.jsonl`, the measures of the agents' resident memory, in `agent-memory.json`, which repositories keep a ready worktree and the one each holds, in `ready-worktrees.json`, what each work item's newest gate printed, with what the failed run its newest failure record names printed and the notes it left, in `gate-output/`, the text of what GitHub gave of each check failed at a work item's pull request's head, in `check-output/`, and what each heavy command took, in `heavy-runs.jsonl`, the scratch folder of each headless session whose commands write in one, in `scratch/`, the index file of each snapshot of a pane's turn while it is written, in `snapshots/`, and the store of each work item whose folder an archive removed, in `archives/`; without it what the stores named up to `check-output/` keep is in memory alone, no heavy command's run is kept, each scratch folder and each snapshot's index file is made under the system's temporary folder, and no archive removes a folder. */
  runDir?: string;
  /** Whether every daemon that ran on `runDir` before this one has ended, which each look for the scratch folders one of them left asks (`scratch-folders.ts#ScratchFolders.look`). A daemon given none removes no such folder. */
  earlierEnded?: () => boolean;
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
  /** The clock the stay's limit (`stay.ts#STAY_LIMIT_MS`), a work item's `createdAt`, a headless session's `startedAt`, a look's `at`, a session's `stateSince` and the time a fetch of a base ended at are read from. */
  now?: () => number;
  /** How long one fetch of a base may take before the daemon ends it; `BASE_FETCH_MS` when absent. */
  baseFetchMs?: number;
  /** How long one snapshot of a worktree may take, from the moment it is asked for, before it fails and the daemon ends its git; `SNAPSHOT_BOUND_MS` when absent. */
  snapshotBoundMs?: number;
  /** How long the result of a fetch of a remote's branch serves a creation from that branch, read from `now`; `BASE_FRESH_MS` when absent. */
  baseFreshMs?: number;
  /** How long the daemon waits between two reads of the work items' new commits, apart from the read each hello starts. */
  commitPollMs?: number;
  /** How long such a read waits for git to give the records the branch of a work item holds whose folder a person removed by hand; `BRANCH_READ_MS` of `daemon-record.ts` when absent. */
  branchReadMs?: number;
  /** How long each commit the daemon makes, and each signature of a release's settle or its tag (`signing-git.ts`), may run before it is ended; `COMMIT_LIMIT_MS` of `bounded-git.ts` when absent. */
  commitLimitMs?: number;
  /** How long each other git of the daemon's may run before it is ended, a removal of a worktree and each read among them; `GIT_LIMIT_MS` of `bounded-git.ts` when absent. */
  gitLimitMs?: number;
  /** How long the git of a rename of a branch, of its removal and of the making of one that tracks a remote's may run before it is ended; `CONFIG_LIMIT_MS` of `config-turns.ts` when absent. */
  configLimitMs?: number;
  /** How long the daemon's close waits for the acts under way in the worktrees' turns (`wordCommits`) and for each repository's change under way before it ends the git and the `gh` its signal reaches; `COMMIT_CLOSE_WAIT_MS` when absent. */
  commitCloseWaitMs?: number;
  /** How long after that wait the daemon's close ends the gits that still run, a git that deletes a worktree's files aside, with the snapshots and the copying of a new worktree's files; `READS_WAIT_MS` of `stop-limit.ts` when absent. */
  readsWaitMs?: number;
  /** How often the pass over the person's words, the branches' new names and the changes of a route that no commit holds turns; `WORD_PASS_MS` of `daemon-word.ts` when absent. */
  wordPassMs?: number;
  /** How long after the first failed try to commit a word of the person's, a branch's new name or a change of the route the daemon tries again; `word-tries.ts#WORD_RETRY_MS` when absent. */
  wordRetryMs?: number;
  /** How long a hello's answer waits for the read of the work items' new commits. It stays under the second the app gives a daemon to answer (`answers` of src/main/daemon-client.ts). */
  readyWaitMs?: number;
  /** How long the answer to a `readLists` waits, from the start of the reads it asked for, for the reads of the open pull requests; 5 seconds when absent. A pull request read later reaches every client in the watch's own inbox. */
  listsWaitMs?: number;
  /** How long a pane of a kind that reports state may send no event after its start before it is listed as waiting; 10 seconds when absent. */
  silentStartMs?: number;
  /** How long an agent that ended while no turn of its pane's session ran counts as at work, for the turn the session begins on its report; `REPORT_WAIT_MS` of `daemon-panes.ts` when absent. */
  reportWaitMs?: number;
  /** How long the watch of a working pane's session log waits for a log that does not stand yet; `SESSION_LOG_WAIT_MS` of `session-log.ts` when absent. */
  sessionLogWaitMs?: number;
  /** How long the daemon waits for the processes of the panes it ended to exit, and for the headless runs it stopped to end, before it refuses what ended them where a pane's has not, and before it enters a stopped run in the ledger with what its stream reported; 3 seconds when absent. */
  endWaitMs?: number;
  /** How long a headless session may work, from its start, before the daemon stops it; `HEADLESS_LIMIT_MS` of `daemon-role-sessions.ts` when absent. A session that waits for the machine runs no limit until it starts. */
  headlessLimitMs?: number;
  /** How often the daemon reads the resident memory of the agents while one lives, where it was given a reader of the machine; `MEASURE_MS` of `daemon-machine.ts` when absent. */
  measureMs?: number;
  /** How often the daemon reads the worktrees' disk again while it holds a headless session back, where it was given a reader of the machine; `DISK_READ_MS` of `disk-hold.ts` when absent. */
  diskReadMs?: number;
  /** How long a refresh of an account's usage may run, from its start, before the daemon stops it; `REFRESH_LIMIT_MS` of `daemon-accounts.ts` when absent. */
  refreshLimitMs?: number;
  /** How many of the headless sessions that ended the daemon keeps, apart from the ones still working; `HEADLESS_KEPT` of `daemon-role-sessions.ts` when absent. */
  keptHeadless?: number;
  /** How many rounds a part of a work item runs before its rounds end (`chain/part-bounds.ts#roundBounds`): at the round of that count each open `should` is settled `follow-up` by the daemon, its other open findings are settled with every value offered, and those of each later round with `defer` alone, whatever the chains of findings or the orchestrator would answer of convergence; `ROUNDS_CEILING` of `chain/step.ts` when absent. */
  roundsCeiling?: number;
  /** For how many `undecided` verdicts on one part of a work item (`chain/part-bounds.ts#rulingsCeiling`) the daemon asks the orchestrator for a ruling of the kinds of a stage's questions: the ruling on the next one may also carry its question to the person, and each inspection after it offers `cleared` and `withheld` alone (`chain/step.ts#inspectionBefore`); `UNDECIDED_CEILING` of `chain/step.ts` when absent. */
  undecidedCeiling?: number;
  /** How long a broad gate's command may run, beside the time it only waited for the machine, before the daemon ends it; `GATE_LIMIT_MS` of `gate-limit.ts` when absent. */
  gateLimitMs?: number;
  /** The folder the folder of each run of a check is made in, and that the daemon's start and each such making remove the folders earlier runs left from (`gate-folders-left.ts#removeLeftFolders`); `GATE_FOLDER_PARENT` of `gate-folder.ts` when absent. */
  gateFolderParent?: string;
  /** The script of the thread that reads the files git ignores in a worktree, the build's `ignored-files.js` (`ignored-reads.ts#inThread`); the daemon's own thread reads them when absent. */
  ignoredFilesScript?: string;
  /** How long one read of those files may take before it ends unread; `READ_LIMIT_MS` of `ignored-reads.ts` when absent. */
  ignoredFilesLimitMs?: number;
  /** How the daemon reads the machine's processes once each run of a check's command has ended, and again before it signals one that run or an earlier one left (`leftover-ends.ts#endRunLeftovers`), and before it removes a scratch folder an earlier daemon left (`scratch-folders.ts#ScratchFolders.look`); `gate-leftovers.ts#readProcesses`, which runs `/bin/ps`, when absent. */
  readProcesses?: ReadProcesses;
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
  /** How long the watch waits between two reads of an open pull request where it reads it again soon (`daemon-pull-request.ts#PullRequestSubject.waitAfter`); `PR_POLL_MS` of `github.ts` when absent. */
  prPollMs?: number;
  /** How long the watch waits between two reads of any other open pull request, after a read that failed, between two reads of the open pull request of an archived work item that a resting chain waits for, whatever its checks say, and between two looks for the pull requests of a repository's work items, and how long the hold of a build on the work it is built after and each issue it asks GitHub of rest between two reads while a chain rests on it; `PR_REST_POLL_MS` of `github.ts` when absent. */
  prRestPollMs?: number;
  /** How long after the watch's first read that found the checks of the work item that holds its base's turn still running at a head a read that finds them so there gives the turn on (`daemon-bring-up.ts#BringUpSubject.onRead`); `CHECKS_LIMIT_MS` of `base-bring-up.ts` when absent. */
  checksLimitMs?: number;
  /** How long a client has to present the token. */
  helloTimeoutMs?: number;
  /** How long the daemon waits before it asks to exit, once nothing it is at work on (`daemon-clients.ts#ClientsSubject.busy`) and no wait (`stay.ts#Wait`) keeps it; a minute when absent. */
  idleExitMs?: number;
  /** Asks for the daemon's end, with why it ends by itself. */
  onIdle?: (cause: IdleCause) => void;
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
  // Every part the root builds, each under its name (`daemon-parts.ts#DaemonParts`). Each builder puts its group's parts in as the constructor calls it, so a part is read here only once every builder has run.
  private readonly parts = {} as DaemonParts;
  // The work items whose chain started a stage in its run, which a later stage of the run waits for the machine as.
  private readonly chainStaged = new Set<number>();
  // The chains that wait for a session of their work item, or an agent it started, to stop working, or for its worktree's setup command to end, before their next stage (`daemon-chain-run.ts#ChainRunSubject.sessionsIdle`), each by the check that ends its wait or says its line again.
  private readonly idleWaits = new Set<() => void>();
  // What was last read of each work item's record of decisions, questions and steps, by the work item's id, as a client is sent it. The record is the store: this is what the last read found, and nothing is written from it.
  private readonly recordsRead = new Map<number, RecordRead>();
  // The reads of a shared workflow's source and of a checkout's commit for the adoptions, which the close ends and waits for.
  private readonly sources = new SourceReads();
  // The changes of folders and branches, in an order of each repository's: a creation, which takes a folder and checks out the branch a person picked, or makes the local branch of a remote's branch they picked, a rename that renames or makes a branch, the branch a read gives a work item with no branch yet (`daemon-reads.ts#ReadsSubject.branchUp`), the follow of a branch renamed outside Owlery (`daemon-branch-follow.ts#BranchFollowSubject`), an archive that removes a work item's folder, a restore that puts one back, a delete, the making and the removal of a ready worktree, a chain's start and a commit in the main checkout. So two creations of one title never pick the same folder, two creations never check out one branch, a rename never takes the name of the branch a creation makes, a rename and a read never both make a work item's branch, a creation never checks out a branch a delete is removing nor takes the folder an archive removed and keeps for its restore, and two restores of one work item restore it once. A repository's removal runs among its changes, so no creation adds a work item to the repository while the removal waits for its sessions to end. The daemon's read of the archives' stores at its start (`daemon-archive.ts#ArchiveSubject`) ends before any of them begins. A plan and a read of a loss change nothing and do not wait behind them. The close waits for the last of every repository.
  private readonly changes = new ChangeQueue({ store: () => this.parts.store, repositoryOf, isClosed: () => this.closed });
  // The new commits last read for each work item, by its id; the list itself does not store them.
  private readonly commitCounts = new Map<number, number | null>();
  // How far each work item's branch was last read to be from its base branch, by the work item's id: the commits it holds that the base does not, and the commits the base holds that it does not.
  private readonly aheadCounts = new Map<number, { ahead: number; behind: number } | null>();
  // The last act that was asked for in each worktree, by the worktree: the worktree's turn. What takes it is every act of the chain's own turn, its commits and its merge of the base among them (`daemon-chain-stage.ts#ChainStageSubject.turnOf`), and its declaration of the routing; a chain's start, for its checks; the commits of a person's words, of a change of the route, of a build's start without work it waits for and of a renamed branch's routing; a person's stop of a chain that waits; a send of line comments; a carry in a work item's worktree; what a cut stage left (`cut-stage-files.ts`); the person's acts of the Changes tab and saves; a press that opens the pull request; and the last look before a merge of the work item's pull request with that merge, the watch's or a person's press of "Merge", which takes the turn only where it is free (`merge-ask.ts`). An act begins once every one before it has ended, so two commits of one worktree never run git at once, an act after a start reads its chain as running, and a start after a press or a merge makes its checks once that has ended. A person's rename of the work item's branch, its delete and an archive that removes its folder take it too (`daemon-word.ts#WordSubject.onWorkItem`), the last two once before their first read of git and again once the sessions have ended, so nothing of the others writes in a folder being removed or on a branch being renamed. Each of the three holds the order of its repository's changes while it waits, so what holds this turn asks for no step of that order. What holds this turn asks for no turn of a base's merges (`merge-turns.ts`), since a start waits for this turn while it holds a base's.
  private readonly wordCommits = new Turns();
  // The last word of a person that was taken for each worktree, by the worktree: it ends once git has said where the worktree stands and the word is written or refused, after every one before it, so the words of one worktree are written in the order they came.
  private readonly words = new Map<string, Promise<void>>();
  // Fired once the daemon's close has waited for the commits and each repository's change under way: every commit the daemon makes, every making of a worktree, and the making, the rename and the removal of a work item's branch take it, so one still running is ended, and one whose turn comes later starts nothing.
  private readonly ending = new AbortController();
  // The failed tries to commit each work item's change of the route in its view (`StoredWorkItem.routeChange`), by its id, kept apart from the words' tries: `text` is the routing as the worktree held it at the failure, or the empty text where it held none.
  private readonly routeTries = new Map<number, WordTries>();
  // The work items whose change of the route waited for a session, a pane's stage, a gate or the chain at its last try, by their ids: the first turn of the pass that finds that ended tries it.
  private readonly routeHeld = new Set<number>();
  // How many tries to commit a work item's change of the route are queued or run, those made at the person's change and those of the pass, by the work item's id; one with none is not in it.
  private readonly routeRunning = new Map<number, number>();
  // What was last read of each work item's branch, by the work item's id: the head it was read at, and the commits, the changes, the inspection, the commits the records there name (`daemon-reads.ts#ReadsSubject.marksOf`), what came back on the way back (`daemon-reads.ts#ReadsSubject.cameBackOf`), the route, who plans and who builds, the skeleton and the workflow with its inspector module read there (`inspection-state.ts#routeAt`), the work the head took from another work item's branch (`daemon-reads.ts#ReadsSubject.tookOf`), how many commits of its own change a path outside its records and whether the base took one of them (`daemon-reads.ts#ReadsSubject.buildCommitsOf`), whether it holds a build (`daemon-reads.ts#ReadsSubject.builtOf`), whether it holds a frame and a crafter's build is owed there (`daemon-reads.ts#ReadsSubject.frameOf`), and the base's hotfix prefix (`hotfix-prefix.ts#basePrefix`).
  private readonly branches = new Map<number, BranchReading>();
  // What git did not finish of the making of each work item's branch at its first commit, by the work item's id (`branch-making.ts#BranchOwed`). It lives in memory alone, so a daemon that starts again tries once more to make a branch that was not made.
  private readonly branchOwed = new Map<number, BranchOwed>();
  // The work items whose branch is being renamed, by their ids. What a read of the commits finds under the old name meanwhile is dropped.
  private readonly renaming = new Set<number>();
  // The work items an archive is under way for, by their ids. Each is archived once the wait for its panes is over, and for an archive that removes the folder once the folder is removed, so no pane and no headless session starts in one meanwhile.
  private readonly archiving = new Set<number>();
  // The work items a delete is under way for, by their ids, from its first read of the loss until it has removed them or was refused: one delete's, or every work item of a repository whose removal deletes them. No pane and no headless session starts in one meanwhile, in a folder git is about to remove, and no archive ends its sessions beside the delete.
  private readonly deleting = new Set<number>();
  // The work items of a repository whose removal keeps them on disk, by their ids, from before it ends their sessions until it has taken them off the lists or was refused. No pane and no headless session starts in one meanwhile, so no session that began meanwhile makes the removal fail.
  private readonly removing = new Set<number>();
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
    return this.parts.reads.readingCommits;
  }

  constructor(private readonly options: DaemonOptions) {
    setGitLimit(options.gitLimitMs);
    const wiring: Wiring = {
      options,
      parts: this.parts,
      workflowOf: workflowReader(options.bundleDir),
      sessions: this.sessions,
      clients: this.clients,
      headless: this.headless,
      chainStaged: this.chainStaged,
      idleWaits: this.idleWaits,
      recordsRead: this.recordsRead,
      sources: this.sources,
      commitCounts: this.commitCounts,
      aheadCounts: this.aheadCounts,
      wordCommits: this.wordCommits,
      words: this.words,
      ending: this.ending,
      routeTries: this.routeTries,
      routeHeld: this.routeHeld,
      routeRunning: this.routeRunning,
      branches: this.branches,
      branchOwed: this.branchOwed,
      renaming: this.renaming,
      archiving: this.archiving,
      deleting: this.deleting,
      removing: this.removing,
      chains: this.chains,
      closes: this.closes,
      branchReads: this.branchReads,
      pullRequestDue: this.pullRequestDue,
      turnWaits: this.turnWaits,
      isClosed: () => this.closed,
      queueChange: this.changes.queue,
      changesUnderWay: () => this.changes.underWay(),
      changeFirst: (step) => this.changes.first(step),
      commitBounds: () => this.commitBounds(),
    };
    // The builders are called in the order the parts are built, since a part's construction can read or write what an earlier one left (docs/architecture.md *Overall layout*).
    wireLoad(wiring);
    wireSessions(wiring);
    wireWord(wiring);
    wireWorkItems(wiring);
    wireChanges(wiring);
    wirePullRequest(wiring);
    wireChain(wiring);
    wireClients(wiring);
    checkoutsFrom(() => this.parts.store.repositories().map(({ folder }) => folder));
    this.parts.chainStart.resumeCuts();
    this.parts.resume.restore();
  }

  async listen(port: number): Promise<number> {
    // A work item that holds no ports, as one an earlier build stored, takes a block before any client reads the lists or opens a pane of it, once the archives' stores say which work items' folders an archive removed, which take none.
    await this.parts.archive.recovered;
    await this.parts.creation.portsAtStart();
    if (this.closed) throw new Error("the daemon closed before it listened");
    // The ready worktrees a daemon before left are found again, after the work items' blocks are given, and in the background: no client waits for git's listings.
    void this.parts.ready.start();
    // The folders of checks' and heavy commands' runs whose maker, a daemon before this one, a chain command or the runner, ended before their removal go in the background, and no client waits for them.
    void removeLeftFolders(this.options.gateFolderParent);
    // The scratch folders an earlier daemon left go the same way.
    void this.parts.roleSessions.scratchFolders.look();
    // So do the repositories of the orchestrator's judgments an earlier daemon left.
    this.parts.judgments.start();
    const server = new WebSocketServer({ host: "127.0.0.1", port });
    this.server = server;
    server.on("connection", (socket) => this.parts.clientsSubject.accept(socket));
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("listening", () => {
        // A daemon whose choice is `always` holds from its start.
        this.parts.machine.settleHold();
        this.parts.clientsSubject.checkIdle();
        // Read in the background: the adapter may take seconds to find its agent, and no client waits for it.
        void this.parts.clientsSubject.readAgentNotice();
        // A sign-in pane keeps no record, so no later daemon lists it again, and a folder whose first sign-in had not ended when the last one stopped is decided now.
        for (const { id } of this.parts.accounts.adding()) void this.parts.accountsSubject.endAdd(id);
        // Each followed pull request is read, and each work item's pull request looked for, whether or not a client ever connects.
        this.parts.pullRequest.scheduleWatch();
        this.parts.releaseClose.start();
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
    return this.parts.panes.agentEvent(paneId, hookName, payload);
  }

  /** Takes the JSON a Claude Code pane's status line handed over on the hook socket, from a process launched under the account `accountId`, or none (`daemon-status-lines.ts#StatusLinesSubject.take`). */
  statusLine(paneId: number, accountId: number | null, json: Record<string, unknown>): void {
    this.parts.statusLines.take(paneId, accountId, json);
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
   * one whose folder an archive removed, whatever stands at the path,
   * a kind that is none of `DecisionKind`, what was decided or grounds that
   * are empty or no text, a weight or who decided that is empty or no text,
   * and where the record's writer throws, which the log then says.
   */
  decided(workItemId: number, decision: { kind: DecisionKind; says: string; grounds: string; heavy?: string | null; by?: string | null }): Decision | undefined {
    return this.parts.record.decided(workItemId, decision);
  }

  /**
   * Closes the daemon: it ends its timers, with the notices no window and no program was handed, its panes, its headless runs,
   * its broad gates and its clients, and resolves once each of those has
   * ended, with the entry of each run in the ledger, and so has each of these: the
   * reads of the commits and of a branch, the watch's turn under way, whose
   * calls of `gh` it ends (`github.ts#runProcess`), the turns of the hold of a
   * build on the work it is built after, whose calls of `gh` it ends
   * (`daemon-prerequisites.ts#PrerequisitesSubject.close`), the fetches of a base,
   * which it ends (`worktree-bases.ts#BaseFetches`), the reads of a shared
   * workflow's source, which it ends (`source-reads.ts#SourceReads`), the changes of
   * each repository (`change-queue.ts#ChangeQueue`), a creation's read of its
   * issue and the calls of `gh` of a carry in a main checkout among
   * them (`daemon-creation.ts#CreationSubject.pickedIssue`,
   * `daemon-carry.ts#CarrySubject`), the snapshots of the panes' turns
   * under way (`turn-bounds.ts#TurnBounds`), and the measures of a worktree, whose
   * `du` it ends (`machine.ts#MachineReader`), and the reads of the records
   * of a ledger's export (`daemon-ledger-export.ts#LedgerExportSubject`), the
   * reads of a Changes tab and of a Files tab (`daemon-diffs.ts#DiffsSubject`),
   * the readings of a draft (`daemon-workflow-drafts.ts#WorkflowDraftsSubject`), and
   * the reads of an ask for a release's proposal, which it ends
   * (`daemon-release-proposal.ts#ReleaseProposalSubject.close`), and the
   * waits of the judgments of a release's number, which keep nothing
   * (`daemon-release-number.ts#ReleaseNumberSubject.close`). A
   * turn of the watch, a fetch, a change of a repository, a measure or an
   * export's read of a further work item whose turn comes after the close
   * starts nothing. It waits `commitCloseWaitMs` for the person's words being
   * written, for the acts under way in the worktrees' turns (`wordCommits`)
   * and for each repository's change under way. Then it ends the making of a
   * worktree, whose half is taken back, the making, the rename and the
   * removal of a work item's branch, each answered by what stands, each commit that still runs, the git
   * that writes and the calls of `gh` of an act of the Changes tab or a save
   * (`commitBounds`), the push, git's write of the upstream and the calls of
   * `gh` of a press that opens a pull request, the watch's calls of `gh`, a
   * carry's calls of `gh` and a measure's `du`, with a commit's files left
   * written, and waits for each to end, a commit that began during the close
   * among them. A creation's read of its issue is
   * ended as the close begins. `readsWaitMs` after that wait it ends each git
   * of `bounded-git.ts`, `git-hooks.ts` and `worktree-snapshot.ts` that still
   * runs, a read that hangs among them, and the copying of a new worktree's files
   * (`under-way.ts#endReads`), and each act then ends as one whose git
   * failed. The removal of a worktree is not ended, since git may be deleting
   * its files, and the close waits for it within `gitLimitMs`. A git or a `gh`
   * the close does not wait for, such as one of a settle's plan, the process
   * kills right before it ends (`stop-limit.ts#stopWithin`). What else
   * does not end, the limit of the process's stop cuts
   * (`stop-limit.ts#stopWithin`). A commit whose turn comes
   * after that starts nothing, a press whose turn comes after the close began
   * starts nothing either, and a word such a commit left is found in the tree by
   * the next daemon. A pane's process is the person's: the close signals it
   * and does not wait for it. A second close resolves as the first does.
   */
  async close(): Promise<void> {
    this.closed = true;
    this.closing();
    clearTimeout(this.parts.reads.commitTimer);
    clearInterval(this.parts.word.wordTimer);
    clearTimeout(this.parts.pullRequest.watchTimer);
    this.parts.prerequisites.close();
    clearTimeout(this.parts.clientsSubject.idleTimer);
    this.parts.notices.close();
    this.parts.machine.endTimers();
    this.parts.roleSessions.queued.clear();
    // The snapshots under way are waited for until the reads are ended, and a pane's end after this point writes none.
    const snapshotsWritten = this.parts.turns.close();
    for (const session of this.sessions.values()) {
      endEventWaits(session);
      this.parts.panes.endLog(session);
      if (session.info.alive) session.terminal?.kill();
    }
    // A run whose adapter is still starting is stopped once it has started, and the close does not wait for it.
    const stops: Promise<void>[] = [];
    for (const session of this.headless.values()) {
      clearTimeout(session.limit);
      // The close changes no session's state, and a session still working is entered as the daemon's stop, before its run's end can say anything else. Its entry is written once its run has ended.
      if (session.info.state === "working") void this.parts.roleSessions.enter(session, "failed", "daemon");
      if (session.run) stops.push(session.run.stop());
    }
    // The entries on their way are those sessions' and those of the ones stopped shortly before, one that left the list among them.
    stops.push(this.parts.ledger.settled() ?? Promise.resolve());
    stops.push(...this.parts.accountsSubject.stopRefreshes());
    // A broad gate's command is ended as a stage's session is: its chain's run waits for the command's process, and the close waits for that run.
    for (const id of this.parts.gate.gates.keys()) {
      const stopping = this.parts.gate.stopGate(id, "daemon", "the daemon closed");
      if (stopping !== undefined) stops.push(stopping);
    }
    // The fetches under way are ended now, and the close waits for their git to exit.
    const fetched = this.parts.fetches.close();
    const sourcesRead = this.sources.close();
    const githubAsked = Promise.all([this.parts.sharedGitHub.close(), this.parts.drafts.close(), this.parts.failingCases.close(), this.parts.releases.close(), this.parts.releaseClose.close(), this.parts.releaseNumber?.close(), this.parts.releaseMilestones.close()]);
    // A press of "Merge" under way is ended with its calls of gh, and stores nothing.
    const merging = this.parts.mergePullRequest.close();
    // A press that composes a draft's note or publishes it is ended with its git and its calls of gh.
    const publishing = this.parts.publishDraft.close();
    // An ask for a release's proposal is ended with its git and its calls of gh, and answered nothing; its session is stopped above.
    const proposing = this.parts.releaseProposal.close();
    // The folder of each judgment for a repository goes, once the run of its session, stopped above, has ended.
    const judgmentsEnded = this.parts.judgments.close();
    // The reads of a Changes tab under way are waited for, until their git ends by itself or with the reads below.
    const diffsRead = this.parts.diffs.close();
    // The readings of a workflow's or an inspector module's draft under way are waited for the same way.
    const draftsRead = this.parts.workflowDrafts.close();
    // The exports of a ledger under way are waited for, and each starts no read of a further work item's records.
    const ledgersExported = this.parts.ledgerExport.close();
    // The ready setups under way are ended, and their processes waited for.
    const readyEnded = this.parts.ready.close();
    const commentsSent = this.parts.lineComments.close();
    this.parts.machine.releaseHold();
    for (const client of this.clients.keys()) client.terminate();
    // A person's word whose worktree git is still reading is waited for, until that git ends by itself or with the reads below, and then every act asked for in a worktree's turn, a commit and a press that opens the pull request among them.
    const words = Promise.all(this.words.values()).then(() => Promise.all(this.wordCommits.values()));
    // Each repository's change under way has the same wait: a git of its that makes a worktree is then ended, and what it made taken back, and so is one that makes, renames or removes a branch, which is answered by what stands. A commit that does not end within the wait is ended, with its files left written, and so are the git that writes and the calls of gh of an act of the Changes tab or a save, and the push, git's write of the upstream and the calls of gh of a press that opens a pull request; a commit whose turn comes after it starts nothing, and a press starts nothing once the close began.
    let waitTimer: NodeJS.Timeout | undefined;
    await Promise.race([Promise.all([words, this.changes.ended()]), new Promise<void>((resolve) => (waitTimer = setTimeout(resolve, this.options.commitCloseWaitMs ?? COMMIT_CLOSE_WAIT_MS)))]);
    clearTimeout(waitTimer);
    this.ending.abort();
    // What still runs after this is a read, or a write that takes no signal. One that hangs would keep the close from ending, so each is ended.
    const readsTimer = setTimeout(endReads, this.options.readsWaitMs ?? READS_WAIT_MS);
    try {
      // A chain's run ends at its next step once the daemon has closed, and its stored chain stays `running`, which the next daemon reads as stopped and starts again (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
      // A read of git under way, of the commits or of one branch, the watch's turn, each repository's turn of the hold of a build on the work it is built after and a person's press that opens a pull request, whose push, write of the upstream and calls of gh the signal ended where they had not ended before it, are waited for too, each until its git ends by itself or with the reads; what a read throws is the next read's to say.
      const reads = [this.readingCommits, ...this.branchReads, this.parts.pullRequest.watching, this.parts.prerequisites.turning, ...this.parts.openPullRequest.underWay()].map((read) => read?.catch(() => undefined));
      await Promise.all([new Promise<void>((resolve) => (this.server ? this.server.close(() => resolve()) : resolve())), ...stops, words, ...this.chains.values(), ...reads, fetched, sourcesRead, githubAsked, merging, publishing, proposing, judgmentsEnded, diffsRead, draftsRead, ledgersExported, commentsSent, snapshotsWritten, readyEnded]);
      // Then the last change of every repository and the last measure: one queued after the close starts nothing, so each that runs was queued before them.
      await this.changes.ended();
      // An act that took a worktree's turn after the close began, such as the commit of the name a rename under way gave the branch, is in none of the lists above. The signal ended its commit, and git takes its lock back before the process ends. Asked once and not again, since a commit begins only before the signal, so its act is listed by now, and one whose turn comes later starts nothing.
      await this.wordCommits.underWay();
      await this.parts.machine.measured();
    } finally {
      clearTimeout(readsTimer);
      closeEnded();
    }
  }

  /** What the line of the daemon's stop counts (`daemon-clients.ts#ClientsSubject.stopCounts`). */
  stopCounts(): StopCounts {
    return this.parts.clientsSubject.stopCounts();
  }

  /** What gives turns to the commands that ask on the turn socket, to the daemon's own broad gate and to a ready worktree's setup (`daemon-machine.ts#MachineSubject.turnGiver`). */
  turnGiver(): TurnGiver {
    return this.parts.machine.turnGiver();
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
    this.parts.workItems.stageTold(line);
  }

  /** The route the work item whose worktree the folder is stores, as the chain command asks it on the turn socket (`turn-socket.ts#RouteLine`): the person's answer with the day it was given on the person's clock and where it was given, null where it stores none, with whether a change of it waits for its commit, or a refusal where the folder is no work item's worktree. */
  routeAsked(folder: string): RouteReply {
    return this.parts.route.routeAsked(folder);
  }

  /** Commits the change of the route that waits, as the chain command asks for it between two steps of a pane's chain (`daemon-route.ts#RouteSubject.routeCommits`). */
  routeCommits(line: Extract<RouteLine, { is: "commit-route" }>): Promise<RouteReply> {
    return this.parts.route.routeCommits(line);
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
    return this.parts.route.routeKept(line);
  }

  /** The bounds of every commit the daemon makes: the limit its options name, the signal its close fires, and the read that holds a git off a repository a stage planted. */
  private commitBounds(): CommitBounds {
    return { limitMs: this.options.commitLimitMs, ended: this.ending.signal, holds: whyNoGit };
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
   * (`workflow-choice.ts#workItemWorkflow`), and a work item with nothing left of its budget, with the clause that names it (`budget-hold.ts#launchHold`). `accountId` is the session's own account, as
   * `daemon-accounts.ts#AccountsSubject.accountSetting` reads it; without it the session takes the account
   * `accountFor` gives. Where the cap on agents is reached the session waits
   * at the queue's last rank, behind every stage of a chain that runs.
   */
  startRoleSession(workItemId: number, prompt: string, role: RoleStage, accountId?: number | null): Promise<HeadlessInfo> {
    return this.parts.roleSessions.startRoleSession(workItemId, prompt, role, accountId);
  }

  /**
   * Starts a work item's chain, and resolves once it has started and every
   * client was sent the lists that carry it. The daemon's own code calls
   * this, and a client's press of the control that starts the chain
   * reaches the same start (`daemon-chain-start.ts#ChainStartSubject.startInspection`), as a press of "Retry pull
   * request" does for the pull request stage alone (`daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`). It rejects with a sentence that
   * says why, with nothing started and nothing written, for a work item
   * nothing runs in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) and where `daemon-chain-start.ts#ChainStartSubject.whyNoChain` gives a reason. A
   * chain commits in the worktree and finds its records by the branch's
   * name, so its start waits behind its repository's creations, renames of a
   * branch and deletes, and the chain itself does not hold them back.
   * `byPerson` says that a person's word made the start (`daemon-chain-start.ts#ChainStartSubject.beginChain`). A
   * start whose turn comes after the daemon's close starts nothing
   * (`change-queue.ts#ChangeQueue.queue`).
   */
  startChain(workItemId: number, byPerson: boolean): Promise<void> {
    return this.parts.chainStart.startChain(workItemId, byPerson);
  }

  /** Starts the chains a request's batch held, once the batch no longer holds them (`daemon-chain-start.ts#ChainStartSubject.startRequest`). The root's own code calls the subject's; a case holds the daemon and calls this. */
  private startRequest(request: number): void {
    this.parts.chainStart.startRequest(request);
  }
}
