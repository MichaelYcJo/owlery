// The record of the parts the daemon's root builds, and what the root hands
// each builder of its own. The root (`daemon.ts#Daemon`) holds every part in
// one record, each under its name, and calls the builders
// (`daemon-wiring-*.ts`) in the order the parts are built, since a part's
// construction can read or write what an earlier one left. Each builder puts
// its group's parts into the record, and a part's arrow reaches another part
// through the record when it is called, so a part a later builder puts in is
// read only after it stands. A new subject's name and its description go into
// `DaemonParts`, and its construction into its group's builder
// (docs/architecture.md *Overall layout*).
import type { WebSocket } from "ws";
import type { Turns } from "./acts";
import type { CommitBounds } from "./bounded-git";
import type { BranchOwed } from "./branch-making";
import type { QueueChange } from "./change-queue";
import type { DaemonOptions } from "./daemon";
import type { StageModelsStore } from "./stage-models";
import type { StageRangesStore } from "./stage-ranges";
import type { BudgetsSubject } from "./daemon-budgets";
import type { ExpectedSpendSubject } from "./daemon-expected-spend";
import type { WorkflowReader } from "./workflow-choice";
import type { HeavyReads } from "./heavy-reads";
import type { IgnoredReads } from "./ignored-reads";
import type { JudgmentWorktrees } from "./judgment-worktree";
import type { LastLook } from "./last-look";
import type { MachineSubject } from "./daemon-machine";
import type { Handlers } from "./daemon-handlers";
import type { AccountStore } from "./accounts";
import type { AccountsSubject } from "./daemon-accounts";
import type { PanesSubject, Session } from "./daemon-panes";
import type { PaneAgents } from "./pane-agents";
import type { StatusLinesSubject } from "./daemon-status-lines";
import type { ResumeSubject } from "./daemon-resume";
import type { ConversationsSubject } from "./daemon-conversations";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { RecordRead, RecordSubject } from "./daemon-record";
import type { WordSubject } from "./daemon-word";
import type { WordTries } from "./word-tries";
import type { RouteSubject } from "./daemon-route";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { AdoptionsSubject } from "./daemon-adoptions";
import type { SettleSubject } from "./daemon-settle";
import type { CarrySubject } from "./daemon-carry";
import type { HeldTold } from "./held-told";
import type { LateReversalsSubject } from "./late-reversals";
import type { SinceMergeSubject } from "./since-merge";
import type { SharedGitHubSubject } from "./daemon-shared-github";
import type { DraftsSubject } from "./daemon-drafts";
import type { PublishDraftSubject } from "./daemon-publish-draft";
import type { FailingCasesSubject } from "./daemon-failing-cases";
import type { BranchReading, WorkItemsSubject } from "./daemon-work-items";
import type { ArchiveSubject } from "./daemon-archive";
import type { CreationSubject } from "./daemon-creation";
import type { ReadyKeeper } from "./ready-worktree";
import type { ReleasesSubject } from "./daemon-releases";
import type { ReleaseRemovals } from "./release-removal";
import type { AnsweredMeanwhile } from "./answered-meanwhile";
import type { ReleaseMilestonesSubject } from "./daemon-release-milestones";
import type { ReleaseProposalSubject } from "./daemon-release-proposal";
import type { ReleaseCloseSubject } from "./daemon-release-close";
import type { ReleaseNumberSubject } from "./daemon-release-number";
import type { BranchFollowSubject } from "./daemon-branch-follow";
import type { ReadsSubject } from "./daemon-reads";
import type { BoardSubject } from "./daemon-board";
import type { LedgerExportSubject } from "./daemon-ledger-export";
import type { DiffsSubject } from "./daemon-diffs";
import type { LineCommentsSubject } from "./daemon-line-comments";
import type { LineCommentStore } from "./line-comments";
import type { HandGitSubject } from "./daemon-hand-git";
import type { UnsavedEditsSubject } from "./daemon-unsaved-edits";
import type { WorkflowDraftsSubject } from "./daemon-workflow-drafts";
import type { PortClaims } from "./port-claims";
import type { TurnBounds } from "./turn-bounds";
import type { CutSessionRecords } from "./cut-session-records";
import type { CutStageFilesSubject } from "./cut-stage-files";
import type { UnruledQuestionsSubject } from "./unruled-questions";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { MergePullRequestSubject } from "./daemon-merge-pull-request";
import type { OpenPullRequestSubject } from "./daemon-open-pull-request";
import type { ChainStartSubject } from "./daemon-chain-start";
import type { ChainStageSubject } from "./daemon-chain-stage";
import type { ChainRunSubject } from "./daemon-chain-run";
import type { PrerequisitesSubject } from "./daemon-prerequisites";
import type { RingsSubject } from "./daemon-rings";
import type { BringUpSubject } from "./daemon-bring-up";
import type { UsageHoldSubject } from "./daemon-usage-hold";
import type { WaitWordSubject } from "./daemon-wait-word";
import type { GateSubject } from "./daemon-gate";
import type { ClientsSubject } from "./daemon-clients";
import type { NoticesSubject } from "./daemon-notices";
import type { Ledger } from "./ledger";
import type { ModelOutcomes } from "./model-outcomes";
import type { RecordTimes } from "./record-times";
import type { RepositoryStore } from "./repositories";
import type { BaseFetches } from "./worktree-bases";
import type { SourceReads } from "./source-reads";
import type { WorkItemWrites } from "./work-item-writes";

/** Every part the root builds, each under its name, in the order the builders build them. */
export interface DaemonParts {
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The accounts: their adds and sign-ins, their removal, the default one and their names, the read of their logins, the config folders a launch under one is given, and the refresh of their usage. */
  accountsSubject: AccountsSubject<Session>;
  /** The cost ledger: one entry for each headless session that ended and for each run of a check that ended. Between two reads it holds in memory only the entries whose append failed. */
  ledger: Ledger;
  /** The work items that cleared, one line for each commit an inspection cleared at, in the run folder beside the ledger, which the routing's recommendation of a model reads. */
  outcomes: ModelOutcomes;
  /** The chain's start: the start of a work item's chain, after a creation and by a hand-over among it, the resume of a chain that rests, the start again of a chain the daemon's end cut, the hold of a request's batch, why a chain cannot start, and the write of a chain's state. */
  chainStart: ChainStartSubject;
  lastLook: LastLook;
  /** Which heavy decisions the person read, which each judgment of a delegated merge and the lists read. */
  heavyReads: HeavyReads;
  /** The fetches of the bases work items start from: a form's and a creation's of one branch are one fetch. */
  fetches: BaseFetches;
  stageModels: StageModelsStore;
  stageRanges: StageRangesStore;
  /** The person's budgets of each stage and of each work item: their store, the client's change of them and their send to every client. */
  budgets: BudgetsSubject;
  /** The expected spend: what each repository's cleared work items spent, read from the ledger and the outcomes only after one of them changed, and the budgets each work item of the lists is expected to pass. */
  expectedSpend: ExpectedSpendSubject;
  /** The line comments: a work item's pending comments, kept in `line-comments.json` of the run folder, and the send that commits them as one batch. */
  comments: LineCommentStore;
  /** The agents each pane's session started that have not ended, and whether a pane works, which every reader of the daemon of whether an agent works asks. */
  paneAgents: PaneAgents;
  /** The machine: its caps, the measures of the agents' memory and of the worktrees, the turns of the heavy commands, its reading, and the hold that keeps the Mac awake. */
  machine: MachineSubject;
  /** The choice of every block of ports, and the hold on each from its choice until it is stored or its making failed. */
  portClaims: PortClaims;
  /** The ready worktrees: the switch of each repository, the worktree made ahead with its setup run at the machine's last place, its refresh, and the ones it finds again at the daemon's start. */
  ready: ReadyKeeper;
  /** When the daemon first read each block of each work item's record in its state. The record holds no clock. */
  times: RecordTimes;
  /** The bounds of the panes' turns, from each prompt to the turn's end, and each work item's last turn, which the diffs read. */
  turns: TurnBounds;
  /** The panes: a pane's start and its process, the change of a running pane's account, the setup of a new worktree in a pane, the session log of a pane's agent, and the events and the state of that agent. */
  panes: PanesSubject;
  /** The status lines: the usage limit values a Claude Code pane's status line hands over, kept under the pane's account and with the stage it told. */
  statusLines: StatusLinesSubject;
  /** The resume: the pane records that outlive the daemon, the ended panes listed again from them, and the start of an ended pane's agent again on its conversation. */
  resume: ResumeSubject;
  /** The conversations of a repository: the list of the conversations the agent's CLI keeps for its folders, and the bring-in of one into a work item. */
  conversations: ConversationsSubject;
  /** The role sessions: a headless session's start, its time limit and its stop, its scratch folder and what it may write, the queue of the sessions that wait for a place under the cap on agents or for the disk, and its entry of the ledger. */
  roleSessions: RoleSessionsSubject;
  /** The repositories of one commit the orchestrator judges for a repository in, at a release's proposal and at a release's number: each one's making, its session's begin and its removal. */
  judgments: JudgmentWorktrees;
  /** The record: the decisions, the questions and the steps of a work item's record, its read for the lists, and the times of its blocks. */
  record: RecordSubject;
  /** The route: the person's change of a work item's route in its view and its commit, the models a routing names and the person's default and range of each stage, and what the chain command asks and keeps of a route. */
  route: RouteSubject;
  /** The person's word: a reversal, an answer, a step marked taken and the batch of a request's answers, and the commit of the person's words with its pass and its retries. */
  word: WordSubject;
  /** The work items: what a person sets on one, its rename and deletion, the end of its sessions, why nothing runs in it, the stage a pane told of it, and a work item as the lists carry it. */
  workItems: WorkItemsSubject;
  /** What the clients were told of why a person's hand act is held in each work item. */
  heldTold: HeldTold;
  /** The archive and the restore: the plan and the act of an archive that removes a work item's folder and keeps its work in a store of the run folder, the archive that keeps the folder, the plan and the act of a restore, and the stores the daemon finds at its start. */
  archive: ArchiveSubject;
  /** The draft releases of the repositories: when the daemon reads each one's through the person's `gh`, and what it holds of what it read. */
  drafts: DraftsSubject;
  /** The press that publishes a draft release: the note composed from the release's changelog fragments, and the publish through the person's `gh`, which the close ends and waits for. */
  publishDraft: PublishDraftSubject;
  /** The cases that fail on this machine: when the daemon reads each repository's kept records of the suite's failed runs, and the cases the gates of several branches failed. */
  failingCases: FailingCasesSubject;
  /** The repositories: adding, setting and removing one, its groups, its records place, and a repository as the lists carry it. */
  repositories: RepositoriesSubject;
  /** The shared workflows and inspector modules of a repository: the listing of a source, the repository's own files and its copies with each one's state, and the plan and the commit of an adoption or an update. */
  adoptions: AdoptionsSubject;
  /** The settle of a repository's records: the plan of the commit that removes each work item's directory Owlery's settle reader does not keep, and that commit in the main checkout. */
  settle: SettleSubject;
  /** The late reversals: the decisions that stand `reversed` in a merged work item's record as the daemon last read it, and not at the commit that merged, or that may not where the clone lacks that commit (`late-reversals.ts`). */
  lateReversals: LateReversalsSubject;
  /** How many commits of a merged work item's branch neither its pull request nor the base holds, or that the clone cannot tell (`since-merge.ts`). */
  sinceMerge: SinceMergeSubject;
  /** The carry to an issue of a reversed decision or of another row that keeps a directory at a settle: its draft, and at a person's press the issue and the commit that writes the carry into the record, in the main checkout or, for a decision, in a merged work item's worktree. */
  carry: CarrySubject;
  /** The calls of GitHub the dialog of a repository's shared workflows asks for: the search by the mark, the count of a source's copies, and the read and the setting of the mark, which the close ends and waits for. */
  sharedGitHub: SharedGitHubSubject;
  /** The creation of a work item, from issues and by hand-over among it, its plan, the fetch of its base, and the reads of the issues it picks from. */
  creation: CreationSubject;
  /** The releases: the dialog that opens one from a milestone's issues, its opening's steps, and the releases the lists carry, kept in `releases.json` of the run folder. */
  releases: ReleasesSubject;
  /** Which writes on GitHub are under way in each repository and which repositories are being removed, which exclude each other. */
  releaseRemovals: ReleaseRemovals;
  /** Which merges, openings and pushes of a work item's pull request are under way, and which work items a person is taking away. */
  writes: WorkItemWrites;
  /** What the person was answered of a work item while another act on it waited. */
  answered: AnsweredMeanwhile;
  /** The follow of each open release's milestone: when the daemon reads its issues through the person's `gh` while a client is connected, and what it holds of what it read. */
  releaseMilestones: ReleaseMilestonesSubject;
  /** The proposal of a release: a window's ask, the reads it takes, the orchestrator's session of no work item and the answer, which the close ends and waits for. */
  releaseProposal: ReleaseProposalSubject;
  /** The follow of a branch a person renamed outside Owlery: the look for the name git's log gives it, the row of the work item's `routing.md` and the store, and what is known of a branch that is gone and was not followed. */
  branchFollow: BranchFollowSubject;
  /** The reads from outside: the read from git of each work item's new commits and of its branch, with its record, the branch such a read gives a work item with no branch yet, and the records a client reads at a work item's head for its inspection sheet. */
  reads: ReadsSubject;
  /** The turn of the paths a board draws, two at a time. */
  board: BoardSubject;
  /** The ledger's export: a repository's ledger as one Markdown document, with the findings of each work item's committed records, at a client's request. */
  ledgerExport: LedgerExportSubject;
  /** The diffs: a client's reads of a work item's Changes tab, a source's files, one file's hunks and a file as a commit holds it. */
  diffs: DiffsSubject;
  lineComments: LineCommentsSubject;
  /** The person's own git acts of the Changes tab, and saves, in the worktree's turn (`wordCommits`), whose takers `daemon.ts#Daemon.wordCommits` lists, and which the close waits for. */
  handGit: HandGitSubject;
  /** The unsaved edits: each work item's unsaved edit of a file as a client last handed it over, kept in `unsaved-edits/` of the run folder, its path in the lists, and its read back. */
  unsavedEdits: UnsavedEditsSubject;
  /** The readings of a draft: the loaders' reading of a client's text of a workflow file or an inspector module file, against the commit at the branch's head, which the close waits for. */
  workflowDrafts: WorkflowDraftsSubject;
  /** What the session of a stage that the daemon's end cut did to the records no role writes, held from this daemon's start and put back (`cut-session-records.ts`). */
  cutSessions: CutSessionRecords;
  /** What a stage left that the daemon's end cut, told in the work item's record before its chain's next stage, before a merge Owlery asks, and once the work merged (`cut-stage-files.ts`). */
  cutStageFiles: CutStageFilesSubject;
  /** The questions of the stages that nothing will rule on by itself, as steps left for the person: what each read of a record shows of them, the act that has a merged work item's record hold them, and a person's answer at a settle in the work item's own record (`unruled-questions.ts`). */
  unruled: UnruledQuestionsSubject;
  /** The pull request: the chain's stage that opens it, the watch that reads it again from GitHub, and the merge Owlery makes, with the environment and the person's `gh` these run with. */
  pullRequest: PullRequestSubject;
  /** The bring-up of a branch to its base: at a read of the watch whose merge is held on the base's tip, the fetch of the base, the test of its merge into the branch, and the start of the chain that merges it (`daemon-bring-up.ts`). */
  bringUp: BringUpSubject;
  /** Each release's close: its pull request into the default branch, its merge where the person gave it and its tag. */
  releaseClose: ReleaseCloseSubject;
  /** The number a release takes at its close: the orchestrator's judgment of it from the pull requests that merged, which the close's read begins and waits for, or null in a daemon whose options do not turn it on (`daemon-release-number.ts`, #1673's H4). */
  releaseNumber: ReleaseNumberSubject | null;
  /** The press of "Merge" in a work item's view: the person's own merge of its pull request. */
  mergePullRequest: MergePullRequestSubject;
  /** A person's press that opens a work item's pull request (`daemon-open-pull-request.ts`). */
  openPullRequest: OpenPullRequestSubject;
  /** The chain's stage: one stage of a chain as a headless session of its role, the commit of its records, and where they are written. */
  chainStage: ChainStageSubject;
  /** The reads of the files git ignores around each stage whose session may write (`ignored-reads.ts`), which the record of a check names. */
  ignored: IgnoredReads;
  /** The gate: the gate's stage, which runs one check of the inspector module, its turn on the machine, its stop, and what its command printed. */
  gate: GateSubject;
  /** The rings of work items that wait for each other, which the lists carry and the hold of a build names. */
  rings: RingsSubject;
  /** The hold of a build on the work it is built after: its read at the step `build`, its turn at the daemon's start, at a write of the store that owes one, after a person's word that took an issue out of a plan's block, at the end of a run that rested a chain on it, once a ring of its repository came or went, by itself each rest wait of the watch while a chain rests on it, and as a window connects or a person has the lists read again, which work items the resting chains wait for, and the builds that wait, which keep the daemon. */
  prerequisites: PrerequisitesSubject;
  /** The chain's run: the loop over the steps a work item's records owe until its chain rests, and each stage it runs. */
  chainRun: ChainRunSubject;
  /** The hold on the usage limit: its turn at a reset, at each change of the values, the share or an account, and at the daemon's start, and the press of "Start now". */
  usageHold: UsageHoldSubject;
  /** The person's word on a chain that waits: the start of a build without work it waits for, written into the plan's block and `routing.md` in one commit, and the stop of a chain that rests on that work or on its request's hold. */
  waitWord: WaitWordSubject;
  /** The handler of each kind of message a client sends after its hello. */
  handlers: Handlers;
  /** The clients' connection: a client's hello, the greeting and the lists it sends, the read again of what the daemon holds from outside, the person's last look and their read of a heavy decision, the adapter's notice, the send to one client and to every client, and the idle exit, with the waits that put it off (`stay.ts`). */
  clientsSubject: ClientsSubject;
  /** What happens while no window is connected: the comparison of the daemon's lists, the notices it gathers, and their hand to the program that shows them or to the window that connects. */
  notices: NoticesSubject;
}

/**
 * What the root hands each builder of its own: its options, the record the
 * builder puts its parts into, the state the parts share, which the root
 * holds and describes, and the root's own uses.
 */
export interface Wiring {
  readonly options: DaemonOptions;
  readonly parts: DaemonParts;
  /** The one reader of a work item's workflow the parts that launch a stage and that say its model share. */
  readonly workflowOf: WorkflowReader;
  readonly sessions: Map<number, Session>;
  readonly clients: Map<WebSocket, Set<number>>;
  readonly headless: Map<number, HeadlessSession>;
  readonly chainStaged: Set<number>;
  readonly idleWaits: Set<() => void>;
  readonly recordsRead: Map<number, RecordRead>;
  readonly sources: SourceReads;
  readonly commitCounts: Map<number, number | null>;
  readonly aheadCounts: Map<number, { ahead: number; behind: number } | null>;
  readonly wordCommits: Turns;
  readonly words: Map<string, Promise<void>>;
  readonly ending: AbortController;
  readonly routeTries: Map<number, WordTries>;
  readonly routeHeld: Set<number>;
  readonly routeRunning: Map<number, number>;
  readonly branches: Map<number, BranchReading>;
  readonly branchOwed: Map<number, BranchOwed>;
  readonly renaming: Set<number>;
  readonly archiving: Set<number>;
  readonly deleting: Set<number>;
  readonly removing: Set<number>;
  readonly chains: Map<number, Promise<void>>;
  readonly closes: Promise<void>;
  readonly branchReads: Set<Promise<void>>;
  readonly pullRequestDue: Map<number, number>;
  readonly turnWaits: (() => void)[];
  /** Whether the root has closed. */
  readonly isClosed: () => boolean;
  /** Queues a change of a folder or a branch in the order of its repository's changes (`change-queue.ts#ChangeQueue.queue`). */
  readonly queueChange: QueueChange;
  /** What settles once every change queued so far has ended, or nothing where each has (`change-queue.ts#ChangeQueue.underWay`). */
  readonly changesUnderWay: () => Promise<void> | undefined;
  /** Runs a step before every change queued after it (`change-queue.ts#ChangeQueue.first`). */
  readonly changeFirst: (step: () => Promise<void>) => Promise<void>;
  /** The bounds of every commit the daemon makes (`daemon.ts#Daemon.commitBounds`). */
  readonly commitBounds: () => CommitBounds;
}
