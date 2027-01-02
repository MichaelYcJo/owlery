// The role sessions, one subject of the daemon: a headless session's start,
// for a work item or for a repository and no work item, its time limit, its
// budget and its stop, when its scratch folder is made and removed
// (`scratch-folders.ts`), the folder its file tools may write in, the queue
// of those that wait for a place under the cap on agents or for the disk, and the session's entry of the ledger. The root (`daemon.ts#Daemon`) builds it
// once, and passes it by name the state it reads that other subjects share
// and the acts of other subjects it calls (`RoleSessionsUses`). What it alone
// reads and writes stands here.
import type { WebSocket } from "ws";
import { realpathSync } from "node:fs";
import { noBudget } from "../shared/budgets";
import type { ModelChoice } from "../shared/stage-models";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { SYSTEM_DEFAULT_ID, SYSTEM_DEFAULT_NAME } from "../shared/protocol-accounts";
import { type HeadlessInfo, NO_WORK_ITEM } from "../shared/protocol-sessions";
import type { LedgerEntry, Usage } from "../shared/protocol-ledger";
import type { RoleStage } from "../shared/protocol-roles";
import type { LoggedUsage, RoleAdapter, RoleEvent, RoleFeature, RoleRun, RoleStart } from "./adapters/adapter";
import { placesFree, type QueueRank, queueOrder } from "./agent-queue";
import type { AccountStore } from "./accounts";
import { BudgetReached, type LaunchCap, accountUnit, capReached, launchHold, reachedSays, usageTokens, withCall, workItemSpend } from "./budget-hold";
import type { BudgetsStore } from "./budgets";
import { gitLimitMs } from "./bounded-git";
import type { RefusedCall } from "./chain/answers";
import { credentialPlaces, envReads, homeOf, realPlace } from "./credential-places";
import type { AccountsSubject } from "./daemon-accounts";
import type { MachineSubject } from "./daemon-machine";
import { END_WAIT_MS } from "./daemon-panes";
import type { ResumeSubject } from "./daemon-resume";
import { workItemDirectory } from "./decision-record";
import { shellQuote } from "./hooks";
import { configurationSources } from "./git-hooks";
import type { Ledger } from "./ledger";
import { sessionEnded } from "./process-ends";
import type { RepositoryStore, StoredRepository, StoredWorkItem } from "./repositories";
import { checkRoleStart, commandPlaces, grantOf, noGitFolderSays, verdictOn, writableFolder } from "./role-grants";
import { ScratchFolders, type ScratchOptions } from "./scratch-folders";
import { type Rung, type StageModelsStore, modelFor, routedModels } from "./stage-models";
import { usageOnceEnded } from "./stopped-usage";
import type { StageRangesStore } from "./stage-ranges";
import { type SessionCache, keptOf, withCache } from "./stage-kept";
import { LAST_WRITE_MS, type MayResume, type ResumedConversation, resumeOf } from "./session-resume";
import { promptText } from "./chain/prompts";
import { type LimitValue, stageWindows } from "./stage-windows";
import { type Stage, type Workflow, stageFor } from "./workflow";
import { type WorkflowReader, bundleWorkflow } from "./workflow-choice";
import { gitDirectoryOf, gitFolderOf, worktreeHead } from "./commit-reads";
import { type CheckoutReads, checkoutReads } from "./unread-checkouts";
import { worktreesRoot } from "./worktrees";

/** Why a session of a role that writes the frame does not start: its file tools would have no folder to write in. A clause with no capital and no full stop, as a chain's stop and a refused start both take one. */
export const NO_FRAME_FOLDER = "the framer writes only in the frame/ folder of the work item's directory, and the worktree holds no directory whose routing.md names the work item's branch";

/** How long a headless session may work, from its start, before the daemon stops it, where the options name no time. */
export const HEADLESS_LIMIT_MS = 60 * 60_000;

/** How many of the headless sessions that ended the daemon keeps, where the options name no number. */
export const HEADLESS_KEPT = 50;

/**
 * The prompt the adapter is given for a session whose commands write in the
 * scratch folder `folder`: the session's own, then one paragraph that names
 * the folder and says, by the place the role's grant gives its commands,
 * what goes there: for `scratch`, that the system refuses a write to the
 * worktree, and that the repository is cloned with `git clone --shared`,
 * since each session's clone would otherwise hold its whole history again,
 * and for `worktree`, that the commands also write the worktree and its
 * repository's git folder. The paragraph then says that a command
 * binds a Unix socket in that folder alone, and that a test that binds one
 * runs with `TMPDIR` set to it, quoted for a POSIX shell
 * (`hooks.ts#shellQuote`), because Claude Code sets each command's
 * `TMPDIR` to its own temporary folder whatever the launch's environment
 * holds; and last that the folder goes with the session. The chain's
 * prompts name no such place, because the folder is made only when the
 * session starts, after the prompt was built.
 */
function withScratch(prompt: string, folder: string, place: "worktree" | "scratch"): string {
  const what = place === "worktree" ? "Your commands write there as well as in the worktree and its repository's git folder: put a probe and what it prints in it." : "Write with your commands only there: put a clone, a probe and what they print in it, since the system refuses a write to the worktree. Clone the repository with `git clone --shared`, which copies none of its objects.";
  return `${prompt.replace(/\n+$/u, "")}\n\nYour scratch folder is \`${folder}\`, made new for this session. ${what} A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR=${shellQuote(folder)} <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`;
}

/** The options of the daemon the role sessions read, each as `daemon.ts#DaemonOptions` states it. */
export interface RoleSessionsOptions extends ScratchOptions {
  roleAdapter: RoleAdapter;
  now?: () => number;
  headlessLimitMs?: number;
  endWaitMs?: number;
  keptHeadless?: number;
  bundleDir?: string;
  homeFolder?: string;
  worktreesRoot?: string;
}

/** The state of the daemon the role sessions read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface RoleSessionsUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The headless sessions, by their ids. */
  headless: Map<number, HeadlessSession>;
  /** The cost ledger, which each session that ran gets one entry of. */
  ledger: Ledger;
  /** The person's default model of each stage. */
  stageModels: Pick<StageModelsStore, "get">;
  /** The person's range of each stage. */
  stageRanges: Pick<StageRangesStore, "get">;
  /** The person's budgets of each stage and of each work item. */
  budgets: Pick<BudgetsStore, "get">;
  /** What each chain that waits for its sessions to end asks again at each change of a session. */
  idleWaits: ReadonlySet<() => void>;
  /** The acts of the accounts the role sessions call. */
  accountsSubject: Pick<AccountsSubject, "accountFor" | "accountSetting" | "furnish" | "foldersOf" | "loggedUsage" | "broadcastAccounts">;
  /** The acts of the machine the role sessions call. */
  machine: Pick<MachineSubject, "agentsCap" | "agentsRunning" | "diskHolds" | "settleHold" | "agentsCounted">;
  /** The check that no process runs a conversation. */
  resume: Pick<ResumeSubject, "checkNoneRuns">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Arranges the daemon's exit where nothing keeps it, and cancels it where something does. */
  checkIdle: () => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Reads a work item's workflow at a commit (`workflow-choice.ts#workflowReader`). */
  workflowOf: WorkflowReader;
}

/** What a session's launch reads of its work item at the worktree's head: the work item's choice of a model for the stage, or null where it names none, and the work item's workflow, or null where the daemon reads none. */
export interface LaunchReads {
  routed: ModelChoice | null;
  workflow: Workflow | null;
}

export interface HeadlessSession {
  info: HeadlessInfo;
  /** The role the session was launched as, which `info.role` carries to the clients, and whose grant answers each request of the session. */
  role: RoleStage;
  /** What the session's agent is given: `info.prompt`, and for a stage of a chain the diff after it. Where the session has a scratch folder, the adapter is given it with the paragraph that names the folder after it (`withScratch`). */
  prompt: string;
  /** The adapter's run, once it has started. */
  run: RoleRun | undefined;
  /** Settled once the adapter has started the run or refused to: the run, or nothing where none started. It never rejects. */
  started: Promise<RoleRun | undefined>;
  /** Settled once the session is no longer working and its entry is in the ledger, or it gets none. */
  ended: Promise<void>;
  /** Settles `ended`. */
  end: () => void;
  /** Settled once no process of the session runs and none will: its process ended, its adapter started none, or it was stopped as it waited for the machine. What holds the session's folder waits for it (`judgment-worktree.ts`). It never settles for a session that waits as the daemon closes. */
  over: Promise<void>;
  /** Settles `over`. */
  leave: () => void;
  /** The calls of the session its role's rule refused, in their order: each one's tool, what it does and the rule's name. */
  refusals: RefusedCall[];
  /** The session's own id and its model, as its adapter reported them, and null until it does and for a session whose agent names no id. The id reaches the session's entry of the ledger, which the `ledger` message carries, and the model the adapter reported stays in the daemon: no message carries it. */
  named: { id: string; model: string | null } | null;
  /** Settled with the session's own id once its adapter reported it, and never for a session whose agent names none. */
  naming: Promise<string>;
  /** Settles `naming`. */
  name: (id: string) => void;
  /** The commit the worktree's head named when the session's run started, after any wait for the machine and before the adapter was asked to start it, and null until then and where git named none, which the session's entry of the ledger names. */
  head: string | null;
  /** The stage of the work item's workflow the session is launched from, as the worktree's head held the workflow when the session began, which the adapter is given, or null where the daemon read no workflow and the adapter reads its own. */
  stage: Stage | null;
  /** The agent's definition and the documents that stage gave the launch, a definition of the repository's own workflow or a document of its own workflow or inspector module by its path from the repository's top, with the record template last where the stage carries one (`workflow.ts#Stage.template`), or null where the daemon read no workflow, which the session's entry of the ledger names. */
  given: LedgerEntry["given"];
  /** The wait for the session's time limit. Its end and the daemon's close each cancel it. */
  limit: NodeJS.Timeout | undefined;
  /** The top-level folder of the repository's main checkout and the work item's branch, null where it had none yet and for a session of no work item, as the store held them when the session began, which the session's entry of the ledger names. */
  repo: string;
  branch: string | null;
  /** The kind and the round of the chain's stage the session was started for, or null for a session no chain started (`startRoleSession`), which its entry of the ledger names. */
  chain: LedgerEntry["chain"];
  /** The account the session was launched under, by its id and its name as they stood at its start, which its entry of the ledger names, or null for a session launched under none, through an adapter that declares no accounts. */
  account: { id: number; name: string } | null;
  /** Whether the session's entry is in the ledger or on its way there (`enter`), or the session gets none: one whose adapter rejected its start, and one that ended while it waited for the machine, so that nothing ran. A session gets one entry at most. */
  entered: boolean;
  /** The scratch folder the daemon made for the session's commands to write in, from its start until its process has ended and the folder is being removed, and null otherwise and for a session whose grant names none. */
  scratch: string | null;
  /** The model the session is launched on and the rung of the order of precedence it came from (`stage-models.ts#modelFor`), as they stood when the session began. A model from the CLI's own default is given to the adapter as none, so it reads its stage's. */
  launchedOn: { model: string | null; from: Rung };
  /** The folder a write of the session's file tools may land in, which its role's rule reads (`role-grants.ts#verdictOn`), resolved as the session began (`writableOf`). */
  writable: string;
  /** The cap the budgets held the session to as it began (`budget-hold.ts#launchHold`), or null where none held it. A cap in dollars is the agent's to hold, and one in tokens the daemon's, which counts `calls`. */
  hold: LaunchCap | null;
  /** What the session's model calls used, added up as each call ended (`budget-hold.ts#withCall`), or null until one ended. */
  calls: Usage | null;
  /** What the session's model calls said of its context and of its cache, kept as each call ended (`stage-kept.ts#withCache`), or null until one ended, from which its entry of the ledger takes `kept`. */
  cache: SessionCache | null;
  /** Called in the turn the adapter is asked to start the session's run, after any wait for the machine and right before it: a stage of the daemon's chain reads the work item's records there (`session-record.ts`). What it throws fails the session before anything ran. Null for every other session. */
  starts: (() => void) | null;
  /** Told the request's id and the path of each file tool's write the role's rule allows, before the daemon answers the call: a stage of the daemon's chain names there the files another program runs (`daemon-chain-stage.ts#ChainStageSubject.runStage`). Null for every other session. */
  allowsWrite: ((id: string, path: string) => void) | null;
  /** Told the request's id of each call the daemon answered that the agent then says failed. Null where `allowsWrite` is. */
  callFailed: ((id: string) => void) | null;
  /** The conversation the session goes on with, which the adapter is given and its entry of the ledger names in `resumed`, or null for a session on a new conversation (`session-resume.ts#resumeOf`, and `startAnewWhereTaken` as the session starts). */
  resumed: ResumedConversation | null;
  /** The prompt the session has where it starts on a new conversation, as `info.prompt` and as `prompt`. */
  anew: { shown: string; given: string };
  /** Whether the session's turn reached its `result`, whose usage then stands in its entry of the ledger in place of what the agent's log says and of `calls` (`enter`). */
  resulted: boolean;
  /** The limit values the session handed over, in the order they arrived, from which its entry of the ledger takes its windows (`stage-windows.ts#stageWindows`). */
  limits: LimitValue[];
}

/** A headless session that waits for the machine, for a place under the cap on agents or for the disk: what it waits as, the order it joined in, and what starts it. */
interface QueuedSession {
  rank: QueueRank;
  joined: number;
  start: () => void;
}

/** The features an adapter declares to launch a role: without the first a role session would hold every tool, and without the second no call of it would be answered by its role's rule. */
export const ROLE_FEATURES: readonly RoleFeature[] = ["role-tools", "permission-requests"];

export class RoleSessionsSubject {
  private nextHeadlessId = 1;
  // The ids of the headless sessions that ended, in the order they ended. The first leaves the list where more ended than the daemon keeps.
  readonly endedHeadless = new Set<number>();
  // The headless sessions that wait for the machine, for a place under the cap on agents or for the disk, by their ids, how many have joined the queue in the daemon's life, which orders two that joined in one millisecond, and whether the queue is being drained, so a start the drain makes drains nothing again.
  readonly queued = new Map<number, QueuedSession>();
  private queueJoins = 0;
  private draining = false;
  private readonly store: RepositoryStore;
  private readonly accounts: AccountStore;
  private readonly headless: Map<number, HeadlessSession>;
  private readonly ledger: Ledger;
  private readonly stageModels: Pick<StageModelsStore, "get">;
  private readonly stageRanges: Pick<StageRangesStore, "get">;
  private readonly budgets: Pick<BudgetsStore, "get">;
  private readonly idleWaits: ReadonlySet<() => void>;
  private readonly accountsSubject: RoleSessionsUses["accountsSubject"];
  private readonly machine: RoleSessionsUses["machine"];
  private readonly resume: RoleSessionsUses["resume"];
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly checkIdle: () => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly workflowOf: WorkflowReader;
  /** The sessions' scratch folders, and the look for those an earlier daemon left (`scratch-folders.ts`). */
  readonly scratchFolders: ScratchFolders;

  constructor(private readonly options: RoleSessionsOptions, uses: RoleSessionsUses) {
    this.store = uses.store;
    this.accounts = uses.accounts;
    this.headless = uses.headless;
    this.ledger = uses.ledger;
    this.stageModels = uses.stageModels;
    this.stageRanges = uses.stageRanges;
    this.budgets = uses.budgets;
    this.idleWaits = uses.idleWaits;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.resume = uses.resume;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.checkIdle = uses.checkIdle;
    this.whyNoRun = uses.whyNoRun;
    this.workflowOf = uses.workflowOf;
    this.scratchFolders = new ScratchFolders(options, uses.isClosed);
  }

  /** Whether the daemon closed (`RoleSessionsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Stops a headless session at a client's request, its `stopHeadless`, and answers it. */
  stopAtRequest(socket: WebSocket, message: Extract<ClientMessage, { type: "stopHeadless" }>): void {
    const session = this.headless.get(message.id);
    if (!session) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `no headless session ${String(message.id)}` });
      return;
    }
    // The answer first, so the client that asked knows its request was carried out when every client is told of the session.
    this.send(socket, { type: "done", requestId: message.requestId });
    if (session.info.state === "working" || session.info.state === "queued") void this.stopHeadless(session, "the session was stopped at a request before it finished", "request");
  }

  /** Sends a client the ledger's entries of a work item, at its `readLedger`, once each entry of the work item on its way there stands (`ledger.ts#Ledger.readSettled`). */
  readLedger(socket: WebSocket, message: Extract<ClientMessage, { type: "readLedger" }>): void {
    const held = this.store.workItem(message.workItemId);
    if (!held) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `no work item ${String(message.workItemId)}` });
      return;
    }
    // From the work item's creation on, so the entries of an earlier work item that had its id, before `repositories.json` was lost or was refused stating no counts, are not read as its own.
    const { id, createdAt } = held.item;
    void this.ledger.readSettled(id, createdAt).then(({ entries, unread }) => this.send(socket, { type: "ledger", requestId: message.requestId, workItemId: id, entries, unread }));
  }

  /** Starts a headless session of a role outside any chain (`daemon.ts#Daemon.startRoleSession`). */
  async startRoleSession(workItemId: number, prompt: string, role: RoleStage, accountId?: number | null): Promise<HeadlessInfo> {
    // An empty prompt, and an adapter that declares less than a role's session needs, are refused before anything is read (`role-grants.ts#checkRoleStart`).
    checkRoleStart(prompt, this.options.roleAdapter, ROLE_FEATURES);
    // The session's own account, where it names one, System default among them.
    const own = this.accountsSubject.accountSetting(accountId) ?? null;
    // A session of a work item runs in its worktree and nowhere else, as one of no work item runs in the folder made for it (`beginForRepository`): in the daemon's own folder it would read whatever instructions that folder holds.
    const gone = this.whyNoRun(workItemId);
    if (gone !== null) throw new Error(gone);
    const found = this.store.workItem(workItemId);
    if (!found) throw new Error(`no work item ${String(workItemId)}`);
    // A work item with no directory chooses no model, and the key alone chooses its workflow (`workflow-choice.ts#workItemWorkflow`).
    const directory = workItemDirectory(found.item.worktree, found.item.branch);
    // A worktree whose repository's folder git cannot find has no head to read the routing and the workflow at, so the session chooses no model and reads no workflow, and `beginHeadless` fails it with the sentence that says so (#127). A `Models` row or a workflow that does not read still refuses the session, with its sentence.
    const head = await worktreeHead(found.item.worktree).catch(() => null);
    const routed = head === null ? null : ((await routedModels(found.item.worktree, directory, head)).get(role.stage) ?? null);
    const workflow = head === null ? null : await this.workflowOf(found.item.worktree, directory, head);
    // The launch reads the work item's spend, so the entry of a session stopped just now is waited for.
    await this.ledger.settled(workItemId);
    // The reads of the routing and the workflow waited on git, and the work item can have gone meanwhile.
    const again = this.whyNoRun(workItemId);
    if (again !== null) throw new Error(again);
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    const writable = this.writableOf(role, held.item.worktree, held.item.branch);
    if (writable === null) throw new Error(NO_FRAME_FOLDER);
    return { ...this.beginHeadless(held, { shown: prompt, given: prompt }, role, null, held.item.worktree, writable, own, "first-stage", { routed, workflow }).info };
  }

  /**
   * Begins a headless session of the role `at.role` for the repository
   * `repoId` and no work item, in the folder `at.folder`, which was made for
   * the session alone and is never its main checkout: a git repository of its
   * own for the orchestrator at its judgment, as a release's proposal and a
   * release's number ask one (`judgment-worktree.ts`), and a worktree of the
   * repository for the settler, as a release's settle asks one (#1633's
   * `frame/design.md` *Scope* item 5). The
   * orchestrator reads the repository's `CLAUDE.md` and documents there. Its
   * grant writes nowhere and refuses each command that asks
   * (`role-grants.ts`), while a command that Claude Code runs without asking
   * still runs and reads what stands in that folder. The settler's file tools
   * write in that folder by its grant. The session is listed with
   * `protocol-sessions.ts#NO_WORK_ITEM` as its work item and with what it was begun for, the repository and the release `releaseId`, launched from the
   * role's stage of the role bundle's workflow whatever workflow the
   * repository names, since a definition of the repository's own does not
   * hold the form of the proposal's answer and the settler's stage stands in
   * the bundle alone, and on the model the person's default and range of that
   * stage give. It runs under the repository's account, or else the default
   * one, is held to its stage's budget and to no work item's, and where the
   * agents that run are at the cap, or the disk holds it, it waits at the queue's last rank, as a
   * session a person asks in a work item does. Its limit, its stop, its entry
   * of the ledger and the answers to its requests are every headless
   * session's (`beginHeadless`). It throws, and begins nothing, for an empty
   * prompt, an adapter that cannot launch a role, a repository the store does
   * not keep, and a role whose grant writes the frame, which no folder of no
   * work item holds.
   */
  beginForRepository(repoId: number, prompt: string, { role, folder }: { role: RoleStage; folder: string }, releaseId: number | null = null): HeadlessSession {
    checkRoleStart(prompt, this.options.roleAdapter, ROLE_FEATURES);
    const repository = this.store.repository(repoId);
    if (repository === undefined) throw new Error(`no repository ${String(repoId)}`);
    // The orchestrator's grant writes nowhere, so a write the folder would let land is refused before the folder is read.
    const writable = this.writableOf(role, folder, null);
    if (writable === null) throw new Error(NO_FRAME_FOLDER);
    return this.beginHeadless({ repository, item: null, releaseId }, { shown: prompt, given: prompt }, role, null, folder, writable, null, "first-stage", { routed: null, workflow: bundleWorkflow(this.options.bundleDir) });
  }

  /**
   * Stops a headless session that works or waits for the machine: it stops its run, and the session is
   * `failed` with the error `why` and says what stopped it, which every
   * client is told at once. It gives the promise of the run's end, and
   * nothing where the adapter is still
   * starting, whose run is stopped once it has started. A session that
   * waits for the machine leaves the queue with no run to stop, and gets no
   * entry in the ledger, since nothing ran.
   */
  stopHeadless(session: HeadlessSession, why: string, stopped: "limit" | "request"): Promise<void> | undefined {
    if (session.info.state === "queued") {
      session.entered = true;
      session.leave();
    }
    session.info.state = "failed";
    session.info.error = why;
    session.info.stopped = stopped;
    // The session's end is written before its run is stopped, so an exit the stop brings at once changes nothing of it.
    this.headlessChanged(session);
    return session.run?.stop();
  }

  /**
   * The folder a write of a session of `role`'s file tools may land in, as
   * `role-grants.ts#writableFolder` decides it by the role's grant. It hands
   * that function the read of the work item's directory that the branch's
   * `routing.md` names (`decision-record.ts#workItemDirectory`), which the
   * function reads only under the `frame` grant. Null where the framer would
   * have nowhere to write.
   */
  writableOf(role: RoleStage, worktree: string, branch: string | null): string | null {
    return writableFolder(role, worktree, () => workItemDirectory(worktree, branch));
  }

  /**
   * What the person's budgets hold a session of `role` in the work item to,
   * as it is launched under the account `accountId`, System default's where
   * it is none (`budget-hold.ts#launchHold`): in dollars where that
   * account's latest turn reported a cost billed for each token, and in
   * tokens otherwise, with the work item's spend read from its entries of
   * the ledger since its creation, as a `readLedger` reads them. A session of
   * no work item, `item` null, is held to its stage's budget alone, as no
   * work item's budget holds it.
   */
  private holdOf(item: StoredWorkItem | null, role: RoleStage, accountId: number | null): ReturnType<typeof launchHold> {
    const unit = accountUnit(this.accounts.listed(), accountId);
    if (item === null) return launchHold({ ...this.budgets.get(), workItem: noBudget() }, role.stage, unit, () => ({ tokens: 0, usd: 0, costed: [] }));
    return launchHold(this.budgets.get(), role.stage, unit, () => workItemSpend(this.ledger.read(item.id, item.createdAt).entries));
  }

  /**
   * The folders a role session's commands may write in and are refused, by
   * the role's grant, as real paths, and the scratch folder made for it, or
   * null where the grant names none. A crafter's commands write in the
   * worktree and the repository's git folder, which a commit in a linked
   * worktree writes, and in a scratch folder of the session's own, and are
   * refused each place there that decides what git runs
   * (`role-grants.ts#gitControl`), a submodule's and each file git's
   * configuration includes among them. The sandbox of
   * Claude Code 2.1.341 honoured the patterns among those places, with git
   * 2.54.0 on macOS 26.6, and no earlier version was tried. Git names the
   * worktree's own git directory here, before any command of the session
   * runs, so none of them has moved the pointer it is read from. A command
   * can still move or link a folder with a ready git directory into the
   * worktree, or commit a gitlink, so the daemon reads the repositories inside
   * the worktree once the session ended (`planted-gitlinks-kept.ts`). A framer's,
   * a proofer's and an inspector's are given the scratch folder alone, and the orchestrator's no folder; each of those
   * is refused the worktree and the repository's git folder, which Claude
   * Code 2.1.332's sandbox let a command write by
   * default in a session of a linked worktree, and through which a command
   * would move the branch under judgment. Each refused folder is
   * named, so the bound holds whatever the sandbox lets a command write by
   * default. Every role's commands read no file of the run folder, where
   * the daemon has one, none of the places where the person's
   * credentials stand (`credential-places.ts`), the folder of each account
   * the daemon keeps among them, and no `.env` file under the home, in a
   * repository's main checkout, in Owlery's folder of worktrees or in a work
   * item's worktree, as the daemon keeps them when the session starts, but
   * of the session's scratch folder, the `.env` files of its worktree and
   * scratch folder and each example of one (`credential-places.ts#envReads`), its
   * worktree and git folder (`own`) where such a place holds them, and
   * what the adapter gives back for its agent's own start of each command
   * (`RoleAdapter.start`). The orchestrator's at a judgment for a repository,
   * which works in a repository of its own, read nothing at all in those
   * folders but in its own and in the role bundle, and no example of a
   * `.env` file but its own folder's (`unread-checkouts.ts`). The run folder's `daemon.json` names
   * the port and the token with which a client on the loopback, which the
   * sandbox lets a command reach, has the daemon act outside the sandbox as
   * a window would, and what a command prints of a credential reaches the
   * records the daemon commits. It rejects, with a sentence a person reads,
   * where git names no repository's folder for the worktree.
   */
  private async commandsOf(session: HeadlessSession, cwd: string): Promise<{ commands: NonNullable<RoleStart["commands"]>; scratch: string | null }> {
    const worktree = realpathSync.native(cwd);
    const home = this.options.homeFolder ?? homeOf(process.env);
    const places = [...(this.options.runDir === undefined ? [] : [realpathSync.native(this.options.runDir)]), ...credentialPlaces(home, process.env), ...this.accounts.accounts().map(({ folder }) => realPlace(folder))];
    const checkouts = this.store.repositories().map(({ folder }) => folder);
    const others = [this.options.worktreesRoot ?? worktreesRoot(process.env), ...this.store.repositories().flatMap(({ workItems }) => workItems.map((item) => item.worktree))];
    let gitFolder: string;
    let gitDirectory: string;
    let whole: CheckoutReads | null;
    try {
      gitFolder = await gitFolderOf(cwd);
      gitDirectory = await gitDirectoryOf(cwd);
      whole = await checkoutReads(cwd, home, checkouts, others, this.options.bundleDir === undefined ? [] : [this.options.bundleDir]);
    } catch (error) {
      throw new Error(noGitFolderSays(session.role, error));
    }
    // Git reads the same configuration for the two folders above, so one it cannot read has ended the start already.
    const configured = grantOf(session.role).commands === "worktree" ? await configurationSources(cwd, process.env, { limitMs: gitLimitMs() }) : [];
    // The scratch folder is made only for a grant that names one (`role-grants.ts#commandPlaces`).
    const { commands, scratch } = commandPlaces(session.role, { worktree, gitFolder, gitDirectory, unread: places, configured }, () => (session.scratch = this.scratchFolders.make(session.info.id)));
    const { unread, again } = envReads(home, [...others, ...checkouts], { worktree, gitFolder, scratch }, whole === null);
    return { commands: { ...commands, unread: [...commands.unread, ...(whole?.unread ?? []), ...unread], again: [...again, ...(whole?.again ?? [])], own: [worktree, gitFolder] }, scratch };
  }

  /** Settles the session's `over`, and removes its scratch folder, once, where it has one: the session's process has ended, or never started. A look for the folders an earlier daemon left follows, which nothing waits for. */
  private async dropScratch(session: HeadlessSession): Promise<void> {
    session.leave();
    const { scratch } = session;
    session.scratch = null;
    if (scratch !== null) await this.scratchFolders.drop(scratch);
    void this.scratchFolders.look();
  }

  /** Starts a headless session's run through the adapter, under the account's folder where one is given, with the places its commands write in and a prompt that names its scratch folder where it has one, and keeps what its events say of it. */
  private startHeadless(session: HeadlessSession, cwd: string, accountDir: string | undefined): void {
    const { info } = session;
    const failed = (message: string): void => {
      info.state = "failed";
      info.error = message;
      this.headlessChanged(session);
    };
    const onEvent = (event: RoleEvent): void => {
      // What a session says of its account's limit is kept whenever it says it, so an account that runs sessions shows its values with no refresh.
      if (event.type === "limit") {
        // The session keeps the value too, for the windows of its own entry.
        session.limits.push({ window: event.window, used: event.used, resetsAt: event.resetsAt });
        // A session launched under none ran under the default login, whose values these are.
        if (this.accounts.setLimit(session.account?.id ?? SYSTEM_DEFAULT_ID, event, (this.options.now ?? Date.now)())) this.accountsSubject.broadcastAccounts();
        return;
      }
      // What a turn's cost says of how the account's login is billed is kept the same way, under the same account, whatever became of the session.
      if (event.type === "result" && event.usage !== null && this.accounts.setKeyed(session.account?.id ?? SYSTEM_DEFAULT_ID, !event.usage.converted)) this.accountsSubject.broadcastAccounts();
      if (event.type === "exit") {
        // The process has ended, so nothing writes in the scratch folder any more.
        void this.dropScratch(session);
        // A session that left the list is told to nobody again.
        if (this.headless.get(info.id) !== session) return;
        const printed = info.errorOutput !== event.errorOutput;
        info.errorOutput = event.errorOutput;
        if (info.state === "working") failed(sessionEnded(event));
        else if (printed) this.headlessChanged(session);
        return;
      }
      // The result closes the answer: nothing that arrives after it changes the session.
      if (info.state !== "working") return;
      if (event.type === "session") {
        session.named = { id: event.id, model: event.model };
        session.name(event.id);
        return;
      }
      if (event.type === "permission") {
        // The adapter reports no event before its run is held (`RoleAdapter.start`), so the answer has a run to go to.
        const verdict = verdictOn(session.role, event, cwd, session.writable);
        if (verdict.answer === "allow") {
          // The write is made once the daemon has answered, so what names it comes first.
          if (event.action === "write" && event.path !== null) session.allowsWrite?.(event.id, event.path);
          session.run?.answer(event.id, { allow: true });
        } else {
          session.refusals.push({ tool: event.tool, action: event.action, rule: verdict.rule });
          session.run?.answer(event.id, { allow: false, reason: verdict.reason });
        }
        return;
      }
      if (event.type === "call-failed") {
        session.callFailed?.(event.id);
        return;
      }
      // Each request was answered by the grant as it arrived, so its withdrawal leaves nothing to take back.
      if (event.type === "permission-withdrawn") return;
      // What each model call used is added up, for the session's entry where it ends with no result, and a session held to a cap in tokens is stopped once the calls reach it.
      if (event.type === "used") {
        session.calls = withCall(session.calls, event.usage);
        session.cache = withCache(session.cache, event, (this.options.now ?? Date.now)());
        const used = usageTokens(session.calls);
        if (session.hold?.unit === "tokens" && capReached(session.hold, used)) void this.stopHeadless(session, reachedSays(session.hold, session.calls), "limit");
        return;
      }
      if (event.type === "text") {
        info.answer += event.text;
        this.headlessChanged(session);
        return;
      }
      info.usage = event.usage;
      session.resulted = true;
      // A turn the agent ended at the cap in dollars it was given stopped at its limit, and says which budget gave the cap.
      if (event.isError && event.budget === true && session.hold?.unit === "usd") {
        info.stopped = "limit";
        failed(reachedSays(session.hold, event.usage));
        return;
      }
      if (event.isError) {
        failed(event.text || "the session ended with an error");
        return;
      }
      info.state = "finished";
      info.answer = event.text;
      this.headlessChanged(session);
    };
    const given = this.commandsOf(session, cwd).then(async ({ commands, scratch }) => {
      // A daemon that closed while git named the session's folders starts nothing more: no git reads the head and the adapter starts no run.
      if (this.closed) throw new Error("the daemon closed");
      await this.startAnewWhereTaken(session);
      // The head the run starts on, read once the session's wait for the machine is over, which its entry of the ledger names.
      session.head = await worktreeHead(cwd).catch(() => null);
      if (this.closed) throw new Error("the daemon closed");
      session.starts?.();
      return this.options.roleAdapter.start({ prompt: scratch === null ? session.prompt : withScratch(session.prompt, scratch, grantOf(session.role).commands === "worktree" ? "worktree" : "scratch"), cwd, role: session.role, commands, ...(scratch === null ? {} : { scratch }), ...(accountDir === undefined ? {} : { accountDir }), ...(session.launchedOn.from === "cli" ? {} : { model: session.launchedOn.model }), ...(session.stage === null ? {} : { stage: session.stage }), ...(session.hold?.unit === "usd" ? { budgetUsd: session.hold.amount } : {}), ...(session.resumed === null ? {} : { resume: { conversation: session.resumed.conversation, used: session.resumed.used } }) }, onEvent);
    });
    session.started = given.then(
      (adapted) => {
        // Whoever stops the run, its process has ended once the stop settles, and the scratch folder goes with it. A second stop gives the same promise.
        let stopping: Promise<void> | undefined;
        const run: RoleRun = { ...adapted, stop: () => (stopping ??= adapted.stop().then(() => this.dropScratch(session))) };
        // A daemon that closed while the adapter was starting stopped no run of this session, and neither did what ended the session meanwhile.
        if (this.closed || info.state !== "working") void run.stop();
        else session.run = run;
        return run;
      },
      (error: unknown) => {
        // No process started, so nothing writes in the scratch folder.
        void this.dropScratch(session);
        // A session that ended while its adapter was starting keeps what ended it, and is told to nobody again. One the
        // list no longer holds ended first: the bound drops only ended sessions, and a delete or a removal stops its
        // working ones before it drops them. The daemon's close entered a session still working, and changes no session's state.
        if (info.state === "working" && !this.closed) {
          // Nothing ran, so the session gets no entry in the ledger.
          session.entered = true;
          failed(error instanceof Error ? error.message : String(error));
        }
        return undefined;
      },
    );
  }

  /**
   * Begins a headless session in `worktree`: lists it, starts its time
   * limit, tells every client of it and starts its run through the adapter.
   * A stage of a chain and `startRoleSession` begin here in a work item's
   * worktree, and `beginForRepository` in a folder made for it with
   * `item` null, so the limit, the stop, the bound of the ended sessions and
   * the answers by the role's grant are one for all three. A session whose
   * `item` is null is listed with `protocol-sessions.ts#NO_WORK_ITEM` as its
   * work item and no branch. `prompt.given` is what the agent is
   * given and `prompt.shown` what the session lists as its prompt, and
   * `writable` the folder its file tools' writes may land in
   * (`writableOf`). Where the
   * daemon keeps a cap on agents and the agents that run are at it or over
   * it, or the disk holds every session back
   * (`daemon-machine.ts#MachineSubject.diskHolds`), the session is listed
   * `queued` as `rank`, with no limit and no run, and `started` is called
   * with it once neither holds it and it starts (`drainQueue`): its limit and its `startedAt` count from there. The
   * session keeps the repository's folder and the branch as the store holds
   * them now, and `chain`, the kind and the round of the chain's stage it
   * begins for or null for one no chain begins, which its entry of the
   * ledger names. It runs under the account `accountFor` gives now
   * from `own`, the session's own account or null where it names none, the
   * work item's, the repository's and the default, and the adapter is given
   * that account's folder where it has one. Through an adapter that does not
   * declare `accounts` it runs under none: it is given no folder, carries no
   * account and names none in its entry, and its limit values are kept as
   * System default's. It is launched from the role's stage of the work
   * item's workflow `read.workflow`, which the adapter is given, on the model
   * the order of precedence gives its stage now (`stage-models.ts#modelFor`):
   * the work item's choice `read.routed`, the person's default of the stage,
   * then the stage's model in that workflow, then the CLI's own default, each
   * of the last three brought into the person's range of the stage, and its
   * entry names that model and what the stage gave the launch. The choice and
   * the workflow were read at the worktree's head before the session began
   * (`daemon-chain-stage.ts#ChainStageSubject.launchReads`), and for a
   * session of no work item they are no choice and the role bundle's
   * workflow (`beginForRepository`). The person's
   * budgets hold it to the cap `holdOf` reads as it begins, a session that
   * waits for the machine among them: a cap in dollars is given to the
   * adapter, and a session held to one in tokens is stopped at its limit once
   * the counts of its model calls reach it. Where the work item has nothing
   * left of its budget, it throws a `budget-hold.ts#BudgetReached` with the
   * clause that says so, and nothing of the session is made. Where
   * `mayResume` names an earlier stage of the work item's chain, the session
   * goes on with that stage's conversation where `session-resume.ts#resumeOf`
   * finds that it may, from the work item's entries and from the account, the
   * model and the rules this start is given: it is then given the prompt
   * `mayResume` holds in place of `prompt`. A stage that runs a definition of
   * the repository's own goes on with none, since the rule that prompt cites
   * stands in the bundle's definition. The decision is made here, and a
   * session that waits for the machine after it goes on as decided, but where
   * somebody took the conversation up meanwhile (`startAnewWhereTaken`).
   */
  beginHeadless({ item, repository, releaseId = null }: { repository: StoredRepository; item: StoredWorkItem | null; releaseId?: number | null }, prompt: { shown: string; given: string }, role: RoleStage, chain: LedgerEntry["chain"], worktree: string, writable: string, own: number | null, rank: QueueRank, read: LaunchReads, started?: (info: HeadlessInfo) => void, mayResume: MayResume | null = null): HeadlessSession {
    let end = (): void => {};
    const ended = new Promise<void>((resolve) => {
      end = resolve;
    });
    let leave = (): void => {};
    const over = new Promise<void>((resolve) => {
      leave = resolve;
    });
    let name = (_id: string): void => {};
    const naming = new Promise<string>((resolve) => {
      name = resolve;
    });
    // Through an adapter that declares no accounts a session runs under the agent's default login whatever setting is nearest, so it is launched under none.
    const accountId = this.options.roleAdapter.features.includes("accounts") ? this.accountsSubject.accountFor(own, item ?? { accountId: null }, repository) : null;
    // The budgets are read before anything of the session is made, so a work item with nothing left of its budget begins none.
    const hold = this.holdOf(item, role, accountId);
    if ("refused" in hold) throw new BudgetReached(hold.refused);
    // Undefined for System default, which has no folder, and for none.
    const account = accountId === null ? undefined : this.accounts.account(accountId);
    const accountDir = account?.folder;
    this.accountsSubject.furnish(accountId);
    // The stage's model in the work item's workflow, under the person's default of the stage and the work item's choice, inside the person's range.
    const stage = read.workflow === null ? null : stageFor(read.workflow, role);
    const launchedOn = modelFor(stage ?? { model: null }, read.routed, this.stageModels.get(role.stage), this.stageRanges.get(role.stage));
    const resumed = mayResume === null || item === null || stage?.definition !== undefined ? null : resumeOf(mayResume.earlier, this.ledger.read(item.id, item.createdAt).entries, { now: (this.options.now ?? Date.now)(), accountId, model: launchedOn.model, rules: this.options.roleAdapter.rulesOf?.(role, stage ?? undefined) ?? null });
    const text = mayResume === null || resumed === null ? prompt : { shown: mayResume.prompt.shown, given: promptText(mayResume.prompt) };
    const session: HeadlessSession = {
      info: { id: this.nextHeadlessId++, workItemId: item?.id ?? NO_WORK_ITEM, ...(item === null ? { begunFor: { repositoryId: repository.id, releaseId } } : {}), prompt: text.shown, state: "working", answer: "", error: null, usage: null, startedAt: (this.options.now ?? Date.now)(), errorOutput: "", stopped: null, role, accountId },
      role,
      prompt: text.given,
      run: undefined,
      started: Promise.resolve(undefined),
      ended,
      end,
      over,
      leave,
      refusals: [],
      named: null,
      naming,
      name,
      head: null,
      stage,
      given: stage === null ? null : { agent: stage.agent, documents: [...stage.documents, ...(stage.template === undefined ? [] : [stage.template])] },
      limit: undefined,
      repo: repository.folder,
      branch: item?.branch ?? null,
      chain,
      account: accountId === null ? null : { id: accountId, name: account?.name ?? SYSTEM_DEFAULT_NAME },
      entered: false,
      scratch: null,
      launchedOn,
      writable,
      hold: hold.cap,
      calls: null,
      cache: null,
      starts: null,
      allowsWrite: null,
      callFailed: null,
      resumed,
      anew: prompt,
      resulted: false,
      limits: [],
    };
    const start = (): void => {
      session.limit = setTimeout(() => void this.stopHeadless(session, "the session reached its time limit and was stopped", "limit"), this.options.headlessLimitMs ?? HEADLESS_LIMIT_MS);
      this.startHeadless(session, worktree, accountDir);
    };
    // Where space was freed since the disk was last read, the sessions that wait start before this one.
    if (this.queued.size > 0) this.drainQueue();
    const cap = this.machine.agentsCap();
    // The disk is read whether or not the cap leaves a place, since a session it holds is said to wait for it.
    const held = cap !== null && this.machine.diskHolds();
    // The count is read before the session is listed: it is listed as working, and would count itself.
    const waits = held || (cap !== null && this.machine.agentsRunning() >= cap);
    this.headless.set(session.info.id, session);
    if (waits) {
      session.info.state = "queued";
      session.info.queuedAt = session.info.startedAt;
      this.queued.set(session.info.id, {
        rank,
        joined: this.queueJoins++,
        start: () => {
          session.info.state = "working";
          session.info.startedAt = (this.options.now ?? Date.now)();
          start();
          this.headlessChanged(session);
          started?.(session.info);
        },
      });
      this.headlessChanged(session);
      return session;
    }
    this.headlessChanged(session);
    start();
    return session;
  }

  /**
   * Sends every client one headless session whole, after it changed. A
   * session that has just ended no longer waits for its limit and gets its
   * entry in the ledger (`enter`), after which its `ended` settles, and where more sessions have ended than the daemon
   * keeps, the one that ended first leaves the list and every client is
   * told. A session that waits for the machine has not ended. Every chain's
   * wait is asked again (`daemon-chain-run.ts#ChainRunSubject.sessionsIdle`), so the end of a session that alone
   * held a chain starts its next stage at once. The count and the queue are
   * told after it.
   */
  private headlessChanged(session: HeadlessSession): void {
    this.broadcast({ type: "headless", headless: session.info });
    // A session that works or waits for the machine has not ended.
    const { state } = session.info;
    const ended = state === "finished" || state === "failed";
    if (ended && !this.endedHeadless.has(session.info.id)) {
      this.queued.delete(session.info.id);
      clearTimeout(session.limit);
      const entering = this.enter(session, state, session.info.stopped);
      if (entering === undefined) session.end();
      else void entering.then(session.end);
      this.endedHeadless.add(session.info.id);
      const kept = this.options.keptHeadless ?? HEADLESS_KEPT;
      for (const id of this.endedHeadless) {
        if (this.endedHeadless.size <= kept) break;
        this.endedHeadless.delete(id);
        this.headless.delete(id);
        this.broadcast({ type: "headlessDropped", id });
      }
    }
    // A headless session's change does not end in `daemon-clients.ts#ClientsSubject.broadcastInbox`, so its own asks of the waits stand here.
    for (const ask of [...this.idleWaits]) ask();
    this.machine.settleHold();
    this.machine.agentsCounted();
    this.checkIdle();
  }

  /**
   * Adds a session's entry to the ledger, once: how it ended, what stopped it,
   * the daemon's clock now, the usage its result reported, the model it was launched
   * on, which is null for the CLI's own default, the head its run started
   * on, its own id as its agent named it, what its stage of the workflow
   * gave its launch, the windows of its account judged from the limit
   * values it handed over before it ended (`stage-windows.ts#stageWindows`),
   * and how its context and its cache stood after its last model call, with
   * the rules it was launched under (`stage-kept.ts#keptOf`), and the
   * conversation it was asked to go on with, or null for a new one. A session
   * that ended with no result has its run stopped and its entry added once
   * the run's process has ended, with what the agent's own log then says it
   * used, or once `endWaitMs` has passed where the process has not ended
   * (`stopped-usage.ts`): it gives the promise of that, and the entry
   * says how the session stood now. A session whose adapter is still starting
   * made no call, and is entered at once with no usage.
   */
  enter(session: HeadlessSession, state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): Promise<void> | undefined {
    if (session.entered) return undefined;
    session.entered = true;
    const { info, run, named } = session;
    const entry: LedgerEntry = { workItemId: info.workItemId, repo: session.repo, branch: session.branch, stage: info.role, chain: session.chain, startedAt: info.startedAt, endedAt: (this.options.now ?? Date.now)(), state, stopped, usage: session.resulted ? info.usage : session.calls, account: session.account, model: session.launchedOn.model, head: session.head, session: named?.id ?? null, given: session.given, windows: stageWindows(session.limits), kept: keptOf(session.cache, run?.rules), resumed: session.resumed?.conversation ?? null };
    if (session.resulted || run === undefined) {
      this.ledger.add(entry);
      return undefined;
    }
    // The session's calls say how it is billed, and where none was reported, the account's latest turn does.
    const logged = (): Promise<LoggedUsage | null> => (named === null ? Promise.resolve(null) : this.accountsSubject.loggedUsage(info.accountId ?? null, named.id, session.calls?.converted));
    return this.ledger.addLater(info.workItemId, usageOnceEnded(() => run.stop(), this.options.endWaitMs ?? END_WAIT_MS, logged, session).then((usage) => ({ ...entry, usage })));
  }

  /**
   * Turns a session that would go on with a conversation to a new one, with
   * the prompt it has for that, where the conversation no longer stands as
   * its entry left it: a process runs it now, somebody wrote to it after the
   * entry ended, or the account's folder keeps it no more. What a person said
   * in it would reach the session's judgment with no record saying so, and
   * its size and its cost would be other than the ledger's. What cannot be
   * told counts as taken: a listing that cannot be read, a folder that is not
   * known, an adapter that has either read not. It is asked as the session
   * starts, past its wait for the machine, and reads the writes after the
   * listing, so a process that ended between the two is seen by what it
   * wrote. The adapter's look for its agent is waited for first, so the
   * default login's folder is known in a daemon that has just started.
   */
  private async startAnewWhereTaken(session: HeadlessSession): Promise<void> {
    const { resumed, info } = session;
    if (resumed === null) return;
    const { roleAdapter } = this.options;
    try {
      if ((roleAdapter.defaultLoginFolder?.() ?? null) === null) await roleAdapter.notice();
      await this.resume.checkNoneRuns("resume", info.accountId ?? null, resumed.conversation);
      const { configDir } = this.accountsSubject.foldersOf(info.accountId ?? null);
      if (configDir !== null && roleAdapter.keepsConversation?.(configDir, resumed.conversation, resumed.endedAt + LAST_WRITE_MS) === true) return;
    } catch {
      // It cannot be told whether a process runs the conversation, so it counts as one that does.
    }
    session.resumed = null;
    session.prompt = session.anew.given;
    info.prompt = session.anew.shown;
    // A session that ended meanwhile was told to every client as it ended.
    if (info.state === "working") this.headlessChanged(session);
  }

  /** The ids of the sessions that wait for the machine, in the order they start (`agent-queue.ts#queueOrder`). */
  queueNow(): number[] {
    return queueOrder([...this.queued].map(([id, { rank, joined }]) => ({ id, rank, joined })));
  }

  /** Starts the sessions that wait for the machine, the first in the queue first, while the agents that run leave a place under the cap and the disk, read before each start, holds none back. A start drains nothing again. */
  drainQueue(): void {
    const cap = this.machine.agentsCap();
    if (this.draining || cap === null || this.closed) return;
    this.draining = true;
    try {
      for (;;) {
        const [next] = this.queueNow();
        const waiting = next === undefined ? undefined : this.queued.get(next);
        if (next === undefined || waiting === undefined || placesFree(this.machine.agentsRunning(), cap) === 0 || this.machine.diskHolds()) break;
        this.queued.delete(next);
        waiting.start();
      }
    } finally {
      this.draining = false;
    }
  }
}
