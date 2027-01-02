// The clients' connection, one subject of the daemon: a client's hello and
// its token, the greeting and the lists it sends, the read again of what the
// daemon holds from outside at a hello and at a `readLists`, the person's
// last look and their read of a heavy decision, the adapter's notice, the send to one client and to every
// client, the idle exit with the waits that put it off (`stay.ts`), and what the line of the daemon's stop counts. The root (`daemon.ts#Daemon`) builds it once,
// and passes it by name the state it reads that other subjects share and the
// acts of other subjects it calls (`ClientsUses`). What it alone reads and
// writes stands here.
import { timingSafeEqual } from "node:crypto";
import type { WebSocket } from "ws";
import { type ClientMessage, type ServerMessage, UNAUTHORIZED } from "../shared/protocol";
import { withLineStates } from "../shared/line-state";
import { SYSTEM_DEFAULT_ID } from "../shared/protocol-accounts";
import type { ListedRelease } from "../shared/protocol-release";
import type { Repository } from "../shared/protocol-repository";
import type { HeadlessInfo, PaneKindInfo, SessionInfo } from "../shared/protocol-sessions";
import type { WorkItem } from "../shared/protocol-work-item";
import type { RoleAdapter } from "./adapters/adapter";
import type { Acts } from "./acts";
import { gitLimitMs } from "./bounded-git";
import type { AccountsSubject } from "./daemon-accounts";
import type { BudgetsSubject } from "./daemon-budgets";
import type { DraftsSubject } from "./daemon-drafts";
import type { FailingCasesSubject } from "./daemon-failing-cases";
import type { ExpectedSpendSubject } from "./daemon-expected-spend";
import type { ReleasesSubject } from "./daemon-releases";
import type { ReleaseCloseSubject } from "./daemon-release-close";
import type { ReleaseMilestonesSubject } from "./daemon-release-milestones";
import { type Handlers, dispatch } from "./daemon-handlers";
import type { MachineSubject } from "./daemon-machine";
import type { Session } from "./daemon-panes";
import type { PrerequisitesSubject } from "./daemon-prerequisites";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { ResumeSubject } from "./daemon-resume";
import type { ReadsSubject } from "./daemon-reads";
import type { RecordRead } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { HeadlessSession } from "./daemon-role-sessions";
import type { RouteSubject } from "./daemon-route";
import type { WorkItemsSubject } from "./daemon-work-items";
import type { NoticesSubject } from "./daemon-notices";
import type { RingsSubject } from "./daemon-rings";
import { mergeChosen } from "./pull-request-watch";
import type { HeldTold } from "./held-told";
import type { PaneAgents } from "./pane-agents";
import type { HoldAwake } from "./keep-awake";
import type { HeavyReads } from "./heavy-reads";
import type { LastLook } from "./last-look";
import type { RepositoryStore } from "./repositories";
import { type IdleCause, LAST_READS, noticesAtLimit, stayOwes, type Wait } from "./stay";
import type { StopCounts } from "./stop-record";

/** The options of the daemon the clients' connection reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ClientsOptions {
  token: string;
  paneKinds: readonly PaneKindInfo[];
  roleAdapter: RoleAdapter;
  holdAwake?: HoldAwake;
  now?: () => number;
  readyWaitMs?: number;
  listsWaitMs?: number;
  helloTimeoutMs?: number;
  idleExitMs?: number;
  onIdle?: (cause: IdleCause) => void;
}

/** The state of the daemon the clients' connection reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface ClientsUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** Each client, with the sessions whose output it receives. */
  clients: Map<WebSocket, Set<number>>;
  /** The panes' sessions, by their ids. */
  sessions: ReadonlyMap<number, Session>;
  /** Which panes work, an agent that a pane's session started among what works there, and which of those agents have not ended. */
  paneAgents: Pick<PaneAgents, "paneWorks" | "works">;
  /** The headless sessions, by their ids. */
  headless: ReadonlyMap<number, HeadlessSession>;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, Promise<void>>;
  /** The chains that wait for a session of their work item, or an agent it started, to stop working, each by the check that ends its wait. */
  idleWaits: ReadonlySet<() => void>;
  /** The person's last look. */
  lastLook: LastLook;
  /** Which heavy decisions the person read, which a client's report adds to. */
  heavyReads: Pick<HeavyReads, "record">;
  /** What was last read of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, Pick<RecordRead, "decisions">>;
  /** When the watch next reads each work item's open pull request, by the work item's id. */
  pullRequestDue: Map<number, number>;
  /** What waits on the watch's next turn. */
  turnWaits: (() => void)[];
  /** The handler of each kind of message a client sends after its hello. */
  handlers: Handlers;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the clients' connection calls, by the name the root holds each subject under. */
  accountsSubject: Pick<AccountsSubject<Session>, "accountsMessage" | "conversationsOf" | "broadcastAccounts">;
  machine: Pick<MachineSubject, "readMachineNow" | "machineNow" | "keepAwakeNow" | "settleHold" | "agentsCounted">;
  route: Pick<RouteSubject, "stageModelsNow">;
  budgets: Pick<BudgetsSubject, "budgetsNow">;
  /** The budgets each work item of the lists is expected to pass. */
  expectedSpend: Pick<ExpectedSpendSubject, "withExpected">;
  repositories: Pick<RepositoriesSubject, "repositoryOf">;
  workItems: Pick<WorkItemsSubject, "workItemOf">;
  /** What the clients were told of why a person's hand act is held in each work item, which each send of the lists keeps. */
  heldTold: Pick<HeldTold, "toEvery" | "toOne">;
  reads: Pick<ReadsSubject, "readCommitsNow" | "readingCommits">;
  pullRequest: Pick<PullRequestSubject, "scheduleWatch" | "waits">;
  /** The hold of a build on the work it is built after, which a hello, a `readLists` and the stay's last read have read again. */
  prerequisites: Pick<PrerequisitesSubject, "look" | "readAll" | "waits">;
  /** The acts under way, which each message a client sends and each the daemon answers one with is told to. */
  acts: Acts;
  resume: Pick<ResumeSubject, "offerOf">;
  drafts: Pick<DraftsSubject, "look">;
  failingCases: Pick<FailingCasesSubject, "look">;
  /** The follow of each open release's milestone, which a hello and a `readLists` read again. */
  releaseMilestones: Pick<ReleaseMilestonesSubject, "look">;
  /** What the stores did with the files they could not read at the daemon's start, and the unsaved edits that wait for one of them (`daemon-unsaved-edits.ts#UnsavedEditsSubject.waiting`), as the text a person reads (`state-file.ts#storeNoticeOf`), or null where there is nothing to say. It does not change while the daemon runs. */
  storeNotice: string | null;
  /** The releases the lists carry, and what the store did with a file it could not read. */
  releases: Pick<ReleasesSubject, "listed" | "notice">;
  /** The releases' close, which reads a release again once the store records a merge of one of its work items, and at the stay's last read each that keeps the daemon. */
  releaseClose: Pick<ReleaseCloseSubject, "storeChanged" | "stays" | "readAll">;
  /** What happens while no window is connected, which reads each lists built here before a client is sent them. */
  notices: Pick<NoticesSubject, "take" | "begins" | "forWindow" | "stopsWaiting" | "handOnNow">;
  /** The rings of work items that wait for each other, which each lists built here carry. */
  rings: Pick<RingsSubject, "now">;
}

/** Waits until `what` has settled, however it did, or `ms` have passed, and gives whether it settled within them. */
async function within(what: Promise<unknown> | undefined, ms: number): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const passed = new Promise<boolean>((resolve) => (timer = setTimeout(() => resolve(false), ms).unref()));
  const settled = (): boolean => true;
  const first = await Promise.race([(what ?? Promise.resolve()).then(settled, settled), passed]);
  clearTimeout(timer);
  return first;
}

export class ClientsSubject {
  // The clients that said hello and were not yet sent `ready`. Nothing is sent to one before its `ready`, which carries the lists whole.
  private readonly greeting = new Set<WebSocket>();
  // The clients that were sent their `ready` and did not say that they are no window (`ClientMessage`, `hello`).
  private readonly windows = new Set<WebSocket>();
  idleTimer: NodeJS.Timeout | undefined;
  // When the daemon was last at work, on the clock of `now`: the last `checkIdle`, which each subject calls as what kept the daemon ends.
  private workedAt = 0;
  // The last reads made since the stay's limit passed: how many in a row, and when the last of them ended, on the clock of `now`.
  private lastRead = { made: 0, at: 0 };
  // Whether a wait stood when it was last asked while the exit is arranged, so the end of the last one is seen once (`waitsChanged`).
  private waited = false;
  // What the adapter last said a person should know of its agent, or null where it said nothing or has not answered yet.
  private agentNotice: string | null = null;
  // How many times the adapter was asked for its notice. The answer of the last ask is the one kept.
  private noticeAsks = 0;
  private readonly storeNotice: ClientsUses["storeNotice"];
  // How many times `readOutside` made every watched pull request due at once. A read that began before the latest of them leaves its pull request due.
  pullRequestAsks = 0;

  private readonly store: ClientsUses["store"];
  private readonly clients: ClientsUses["clients"];
  private readonly sessions: ClientsUses["sessions"];
  private readonly paneAgents: ClientsUses["paneAgents"];
  private readonly headless: ClientsUses["headless"];
  private readonly chains: ClientsUses["chains"];
  private readonly idleWaits: ClientsUses["idleWaits"];
  private readonly lastLook: ClientsUses["lastLook"];
  private readonly heavyReads: ClientsUses["heavyReads"];
  private readonly recordsRead: ClientsUses["recordsRead"];
  private readonly pullRequestDue: ClientsUses["pullRequestDue"];
  private readonly turnWaits: ClientsUses["turnWaits"];
  private readonly handlers: ClientsUses["handlers"];
  private readonly isClosed: ClientsUses["isClosed"];
  private readonly accountsSubject: ClientsUses["accountsSubject"];
  private readonly machine: ClientsUses["machine"];
  private readonly route: ClientsUses["route"];
  private readonly budgets: ClientsUses["budgets"];
  private readonly expectedSpend: ClientsUses["expectedSpend"];
  private readonly repositories: ClientsUses["repositories"];
  private readonly workItems: ClientsUses["workItems"];
  private readonly heldTold: ClientsUses["heldTold"];
  private readonly reads: ClientsUses["reads"];
  private readonly pullRequest: ClientsUses["pullRequest"];
  private readonly prerequisites: ClientsUses["prerequisites"];
  private readonly acts: ClientsUses["acts"];
  private readonly resume: ClientsUses["resume"];
  private readonly drafts: ClientsUses["drafts"];
  private readonly failingCases: ClientsUses["failingCases"];
  private readonly releaseMilestones: ClientsUses["releaseMilestones"];
  private readonly releases: ClientsUses["releases"];
  private readonly releaseClose: ClientsUses["releaseClose"];
  private readonly notices: ClientsUses["notices"];
  private readonly rings: ClientsUses["rings"];

  constructor(private readonly options: ClientsOptions, uses: ClientsUses) {
    this.store = uses.store;
    this.clients = uses.clients;
    this.sessions = uses.sessions;
    this.paneAgents = uses.paneAgents;
    this.headless = uses.headless;
    this.chains = uses.chains;
    this.idleWaits = uses.idleWaits;
    this.lastLook = uses.lastLook;
    this.heavyReads = uses.heavyReads;
    this.recordsRead = uses.recordsRead;
    this.pullRequestDue = uses.pullRequestDue;
    this.turnWaits = uses.turnWaits;
    this.handlers = uses.handlers;
    this.isClosed = uses.isClosed;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.route = uses.route;
    this.budgets = uses.budgets;
    this.expectedSpend = uses.expectedSpend;
    this.repositories = uses.repositories;
    this.workItems = uses.workItems;
    this.heldTold = uses.heldTold;
    this.reads = uses.reads;
    this.pullRequest = uses.pullRequest;
    this.prerequisites = uses.prerequisites;
    this.acts = uses.acts;
    this.resume = uses.resume;
    this.drafts = uses.drafts;
    this.failingCases = uses.failingCases;
    this.releaseMilestones = uses.releaseMilestones;
    this.releases = uses.releases;
    this.releaseClose = uses.releaseClose;
    this.notices = uses.notices;
    this.rings = uses.rings;
    this.storeNotice = uses.storeNotice;
  }

  /** Whether a window is connected: a client that was sent its `ready`, but for one that said it is none. */
  windowStands(): boolean {
    return this.windows.size > 0;
  }

  /** Whether the daemon closed (`ClientsUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** The read of the counts under way (`daemon-reads.ts#ReadsSubject.readingCommits`), as the reads hold it at each read. */
  private get readingCommits(): Promise<void> | undefined {
    return this.reads.readingCommits;
  }

  accept(socket: WebSocket): void {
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
        // Read before the reads this hello begins, which would be under way themselves.
        const changing = this.acts.changing() !== undefined;
        const { commits, pullRequests } = this.readOutside();
        // The first of these to end after the daemon's start ends its first whole read, so what it finds then with no window sent the lists yet is told by none.
        const begins = (): void => this.notices.begins();
        void Promise.all([commits, pullRequests]).then(begins, begins);
        void this.greet(socket, early, commits, message.window !== false, changing);
        return;
      }
      if (this.greeting.has(socket)) early.push(message);
      else this.handled(socket, message);
    });
    socket.on("close", () => {
      clearTimeout(helloTimer);
      this.clients.delete(socket);
      this.greeting.delete(socket);
      this.windows.delete(socket);
      this.checkIdle();
    });
    socket.on("error", () => socket.terminate());
  }

  /** Hands a client's message to its handler (`daemon-handlers.ts#dispatch`), and first to the acts, which hold a person's press until it is answered. */
  private handled(socket: WebSocket, message: ClientMessage): void {
    this.acts.pressed(socket, message);
    dispatch(this.handlers, socket, message, (socket, message) => this.send(socket, message));
  }

  /**
   * Reads again what the daemon holds from outside: the one list a client's
   * hello and a `readLists` both read, so a press reads what a window that
   * connects reads. It reads the adapter's notice where one stands, makes
   * every watched pull request, and each that `archived-pull-request.ts` reads, due now, reads git (`daemon-reads.ts#ReadsSubject.readCommitsNow`), and
   * has the hold of each chain that rests on the work its build is built after
   * read again, and its issues on GitHub with it (`daemon-prerequisites.ts#PrerequisitesSubject.look`), and
   * starts the read of each repository's draft releases (`daemon-drafts.ts#DraftsSubject.look`) and of
   * its kept records of the suite's failed runs (`daemon-failing-cases.ts#FailingCasesSubject.look`), and of
   * the milestone of each open release (`daemon-release-milestones.ts#ReleaseMilestonesSubject.look`). It
   * gives that read of git, what settles once the watch's turn that
   * reads those pull requests has ended, at once where the watch follows none.
   * The drafts' reads run one repository at a time, the milestones' one release at a time, and each that changes what
   * a window shows sends every client an `inbox`, so no answer waits for them.
   */
  private readOutside(): { commits: Promise<void>; pullRequests: Promise<void> } {
    // A notice that stands is read again as a window connects and at a `readLists`, so it goes once the person did what it asks. The daemon outlives the app for days, and a notice read once would stay.
    if (this.agentNotice !== null) void this.readAgentNotice();
    // Each open pull request is read again at a hello and at a `readLists`, which is when a person looks.
    const pullRequests = this.readPullRequestsNow();
    this.prerequisites.look();
    void this.drafts.look();
    void this.failingCases.look();
    void this.releaseMilestones.look();
    return { commits: this.reads.readCommitsNow(), pullRequests };
  }

  /** Makes every followed pull request due now, and settles once the turn of the watch that reads them has ended, at once where it follows none. */
  private readPullRequestsNow(): Promise<void> {
    this.pullRequestDue.clear();
    this.pullRequestAsks++;
    const read = new Promise<void>((resolve) => this.turnWaits.push(resolve));
    this.pullRequest.scheduleWatch();
    return read;
  }

  /**
   * Answers a hello. The counts of new commits are read from git first
   * (`commits`, which `readOutside` started), so `ready` carries the commits
   * that landed while no client was connected and a daemon that just started
   * sends counts. Where the read takes longer than the wait, `ready` carries
   * the counts the daemon holds and the read's result follows in an inbox.
   * What the client sent meanwhile is handled after its `ready`. A client
   * that is a window (`isWindow`) is handed there what happened while none
   * was connected and was not told yet, and raises the notifications from
   * then on. `changing` is whether a change was under way at the hello, which
   * the app reads before it replaces the daemon.
   */
  private async greet(socket: WebSocket, early: ClientMessage[], commits: Promise<void>, isWindow: boolean, changing: boolean): Promise<void> {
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
    const lists = this.takenLists();
    this.heldTold.toOne(lists.workItems);
    const untold = isWindow ? this.notices.forWindow() : {};
    if (isWindow) this.windows.add(socket);
    this.send(socket, { type: "ready", ...lists, ...untold, paneKinds: [...this.options.paneKinds], headless: this.headlessList(), lastLook: this.lastLook.get(), ...(this.options.holdAwake ? { keepAwake: this.machine.keepAwakeNow() } : {}), agentNotice: this.agentNotice, ...(this.storeNotice === null ? {} : { storeNotice: this.storeNotice }), ...this.releases.notice(), ...this.accountsSubject.accountsMessage(), ...(machine ? { machine } : {}), stageModels: this.route.stageModelsNow(), budgets: this.budgets.budgetsNow(), answersUnknown: true, ...(changing ? { changing } : {}) });
    for (const message of early) this.handled(socket, message);
  }

  /**
   * Answers a `readLists`: reads again what a hello reads (`readOutside`),
   * once the read of git under way has ended, since that read began before
   * the message arrived. Once git has been read and the watch's reads of the
   * pull requests have ended, or `listsWaitMs` has passed since they were
   * asked for, the client that asked is sent the lists in an `inbox`,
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
    const lists = this.takenLists();
    this.heldTold.toOne(lists.workItems);
    this.send(socket, { type: "inbox", ...lists });
    this.send(socket, { type: "done", requestId });
  }

  /** Keeps the person's last look at a client's `looked`. */
  looked(): void {
    // No client is told: the look reaches a client in its `ready`, and an inbox sent here would redraw every window as one loses focus.
    try {
      this.lastLook.record((this.options.now ?? Date.now)(), this.sessionList(), this.workItemList());
    } catch (error) {
      // The message has no answer to carry an error, and the look is held in memory whether or not it was written.
      console.error(`the last look was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Records the heavy decisions a client says the person read (`heavy-reads.ts#HeavyReads.record`). Where the record gained one, every client is sent the lists, and the work item's pull request is due now, so a delegated merge that waited for the read is judged again at once: a read of it under way judged the merge before the report, and leaves it due. */
  decisionsRead({ workItemId, decisions }: Extract<ClientMessage, { type: "decisionsRead" }>): void {
    if (!this.heavyReads.record(workItemId, this.recordsRead.get(workItemId)?.decisions ?? [], decisions)) return;
    this.pullRequestDue.set(workItemId, Date.now());
    // The send of the lists arranges the watch's next turn.
    this.broadcastInbox();
  }

  /** Reads again what a hello reads, and answers the client that asked, at its `readLists`. */
  readLists(socket: WebSocket, message: Extract<ClientMessage, { type: "readLists" }>): void {
    void this.answerReadLists(socket, message.requestId);
  }

  private tokenMatches(token: unknown): boolean {
    if (typeof token !== "string") return false;
    const given = Buffer.from(token);
    const expected = Buffer.from(this.options.token);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }

  /** The panes as the lists carry them: each with what it offers where its process ended (`daemon-resume.ts#ResumeSubject.offerOf`), and with whether an agent its session started has not ended, which none has once its process ended (`pane-agents.ts#PaneAgents.works`), and without either field where it has nothing to say. */
  sessionList(): SessionInfo[] {
    return [...this.sessions.values()].map((session) => {
      const offer = this.resume.offerOf(session);
      return { ...session.info, ...(offer === null ? {} : { resume: offer }), ...(this.paneAgents.works(session.info.id) ? { agentWorks: true as const } : {}) };
    });
  }

  headlessList(): HeadlessInfo[] {
    return [...this.headless.values()].map((s) => s.info);
  }

  /** Every work item, archived or not, each with the ring of work items that wait for each other it stands on, and with the state of its line, read beside the others, the sessions given and which merges Owlery makes: those the person chose in the window (`pull-request-watch.ts#mergeChosen`) whose work item's route, as the lists carry it, gives Owlery the merge too, since a routing at the head that gives it to the person asks nothing of Owlery (`line-state.ts#withLineStates`), and then with the budgets its spend is expected to pass, which its line's state decides whether it says (`daemon-expected-spend.ts#ExpectedSpendSubject.withExpected`). */
  private linedWorkItems(sessions: readonly SessionInfo[]): WorkItem[] {
    const held = this.store.workItems();
    const rings = this.rings.now();
    const shown = held.map((each) => {
      const ring = rings.get(each.item.id);
      return { ...this.workItems.workItemOf(each), ...(ring === undefined ? {} : { ring }) };
    });
    const merges = new Set(held.flatMap(({ item }, index) => (mergeChosen(item) && shown[index]?.route?.destination === "merge" ? [item.id] : [])));
    const lined = withLineStates(shown, sessions, this.options.paneKinds, merges);
    return this.expectedSpend.withExpected(lined.map((workItem, index) => ({ workItem, repository: { accountId: held[index]?.repository.accountId ?? null } })));
  }

  /** The work items that are not archived, as an `inbox` and a look list them, each with its line's state. */
  private workItemList(): WorkItem[] {
    return this.linedWorkItems(this.sessionList()).filter((workItem) => workItem.archivedAt === null);
  }

  /** The lists a `ready` and an `inbox` carry: the sessions, every repository, the work items that are not archived, and the archived ones, each work item with its line's state, and every release the daemon keeps. */
  private lists(): { sessions: SessionInfo[]; repositories: Repository[]; workItems: WorkItem[]; archived: WorkItem[]; releases: ListedRelease[] } {
    const sessions = this.sessionList();
    const workItems = this.linedWorkItems(sessions);
    return {
      sessions,
      repositories: this.store.repositories().map((repository) => this.repositories.repositoryOf(repository)),
      workItems: workItems.filter((workItem) => workItem.archivedAt === null),
      archived: workItems.filter((workItem) => workItem.archivedAt !== null),
      releases: this.releases.listed(),
    };
  }

  /** The lists for a message about to be sent (`lists`), which the notices of what happens while no window is connected take first (`daemon-notices.ts#NoticesSubject.take`), so no window is sent a change that they would tell too. */
  private takenLists(): ReturnType<ClientsSubject["lists"]> {
    const lists = this.lists();
    this.notices.take(lists);
    return lists;
  }

  /** Sends every client the whole of the lists, after one of them changed, and arranges the watch's next turn from the work items they now hold. */
  broadcastInbox(): void {
    const lists = this.takenLists();
    this.heldTold.toEvery(lists.workItems);
    this.broadcast({ type: "inbox", ...lists });
    // Every change of a pane's `alive` or `state`, and of whether an agent its session started works, ends here.
    this.machine.settleHold();
    this.machine.agentsCounted();
    // A creation, a hand-over, a restore, a rename and a branch taken up send the lists once the store holds the change, so a work item one of them made followed or looked for is read or looked for from that change, and not at the next hello or `readLists` (`daemon-pull-request.ts#PullRequestSubject.scheduleWatch`).
    this.pullRequest.scheduleWatch();
    // A merge of a release's work item that the store now holds owes that release's close a read (`daemon-release-close.ts#ReleaseCloseSubject.storeChanged`).
    this.releaseClose.storeChanged();
    this.waitsChanged();
    for (const ask of [...this.idleWaits]) ask();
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
  async readAgentNotice(): Promise<void> {
    const ask = ++this.noticeAsks;
    const before = this.accountsSubject.conversationsOf(SYSTEM_DEFAULT_ID);
    const notice = await this.options.roleAdapter.notice();
    // A window told no place for System default before the lookup answered is told it now.
    if (this.accountsSubject.conversationsOf(SYSTEM_DEFAULT_ID) !== before) this.accountsSubject.broadcastAccounts();
    if (ask !== this.noticeAsks || notice === this.agentNotice) return;
    this.agentNotice = notice;
    this.broadcast({ type: "agentNotice", notice });
  }

  /** Sends one client a message, and tells the acts of it: the answer to a press ends it, also where the client left meanwhile. */
  send(socket: WebSocket, message: ServerMessage): void {
    socket.send(JSON.stringify(message));
    this.acts.answered(socket, message);
  }

  broadcast(message: ServerMessage): void {
    const text = JSON.stringify(message);
    for (const client of this.clients.keys()) if (!this.greeting.has(client)) client.send(text);
  }

  sendOutput(id: number, data: string): void {
    const text = JSON.stringify({ type: "output", id, data } satisfies ServerMessage);
    for (const [client, sessions] of this.clients) if (sessions.has(id)) client.send(text);
  }

  /** Whether the daemon is at work: a client, a pane alive, a headless session that works or waits for the machine, or a chain that goes on without the person. The work that goes on elsewhere while it is not, and keeps it for a time alone, is `waits`. */
  private busy(): boolean {
    // A session that waits for the machine keeps the daemon, which alone starts it, one of no chain among them.
    // A running chain keeps the daemon between two stages too, when no session of it works, and so does a chain that rests on its account's usage limit, which only this daemon's turn starts at the reset (`daemon-usage-hold.ts`).
    return this.clients.size > 0 || [...this.sessions.values()].some((s) => s.info.alive) || [...this.headless.values()].some((s) => s.info.state === "working" || s.info.state === "queued") || this.chains.size > 0 || this.store.workItems().some(({ item }) => item.archivedAt === null && item.chain?.state === "rested" && item.chain.waits === "usage");
  }

  /** The waits for what goes on elsewhere, each said by the subject that owns it, from what it last read. */
  private waitsElsewhere(): Wait[] {
    return [...this.pullRequest.waits.waits(), ...this.releaseClose.stays(), ...this.prerequisites.waits()];
  }

  /** The waits that keep the daemon for a time while it is not at work: those for what goes on elsewhere, and a change under way (`acts.ts`). */
  private waits(): Wait[] {
    return [...this.waitsElsewhere(), ...(this.acts.changing() === undefined ? [] : [{ is: "act" as const }])];
  }

  /**
   * Arranges the daemon's exit where it is not at work (`busy`), and cancels
   * it where it is. Each subject calls it as something the daemon is at work
   * on begins or ends, so the stay is counted from the last call.
   */
  checkIdle(): void {
    clearTimeout(this.idleTimer);
    this.idleTimer = undefined;
    if (this.busy() || !this.options.onIdle) return;
    this.workedAt = this.now();
    this.arrangeExit();
  }

  /** Begins the idle wait, in place of the one that runs, and has `idled` decide at its end. */
  private arrangeExit(): void {
    clearTimeout(this.idleTimer);
    this.waited = this.waitsElsewhere().length > 0;
    const timer = setTimeout(() => void this.idled(timer), this.options.idleExitMs ?? 60_000);
    this.idleTimer = timer;
  }

  /** Begins the idle wait anew once the last wait for what goes on elsewhere has ended, so the daemon ends an idle wait after it. Each send of the lists asks this. The watch has the lists sent also where a read ended a wait and changed nothing they carry (`daemon-pull-request.ts#PullRequestSubject.scheduleWatch`). */
  private waitsChanged(): void {
    if (this.idleTimer === undefined || this.closed) return;
    const waits = this.waitsElsewhere().length > 0;
    if (this.waited && !waits) this.arrangeExit();
    this.waited = waits;
  }

  /**
   * What an idle wait that has passed gives (`stay.ts#stayOwes`): another one
   * while a wait stands, or the end of the acts where they alone stand
   * (`actsEnd`); once waits alone have kept the daemon for
   * `STAY_LIMIT_MS`, the last read of each (`readsLast`), and another idle wait
   * and another such read where it left one unsettled; and otherwise the daemon's exit.
   * An exit with nothing left to wait for follows the same read, since the
   * watch reads a pull request at rest minutes apart and a head pushed since
   * has checks no read found. The read is made once for an idle wait
   * (`readAgain`): where it left no wait, the exit follows it at once, also
   * where GitHub did not answer.
   * The reads of GitHub under way end before the exit, since one can find
   * work, and what stands then is judged once more. That is so once for an
   * exit (`readsEnded`), since the watch reads again and again.
   * What happened with no window and was not told yet, and at the limit each
   * merge and release that still waits (`stay.ts#noticesAtLimit`), is handed on before
   * the exit, which waits for the program that shows it. A client that says
   * hello, and whatever else begins the idle wait anew, takes the timer from
   * here (`idleTimer`), and a chain that began by itself takes none, so what
   * the daemon is at work on is read again after each wait here.
   */
  private async idled(timer: NodeJS.Timeout, readAgain = false, readsEnded = false): Promise<void> {
    if (this.busy()) return this.checkIdle();
    const waits = this.waits();
    const owed = stayOwes({ waits, since: this.workedAt, now: this.now(), readAgain, lastReads: this.lastRead.made });
    if (owed === "stays") return this.waitsElsewhere().length > 0 ? this.arrangeExit() : this.actsEnd(timer);
    if (owed === "reads" || !readAgain) {
      await this.readsLast();
      return this.idleTimer === timer && !this.closed ? this.idled(timer, true) : undefined;
    }
    const reading = readsEnded ? undefined : this.acts.reading();
    if (reading !== undefined) {
      await within(reading, gitLimitMs());
      return this.idleTimer === timer && !this.closed ? this.idled(timer, readAgain, true) : undefined;
    }
    if (owed.ends === "wait limit") this.notices.stopsWaiting(noticesAtLimit(waits, this.lists()));
    const shown = this.notices.handOnNow();
    if (shown !== undefined) {
      await shown;
      if (this.idleTimer !== timer || this.closed) return;
      if (this.busy()) return this.checkIdle();
      // A wait that began while the program showed them keeps the daemon as one that stood before.
      if (owed.ends === "idle" && this.waits().length > 0) return this.arrangeExit();
    }
    this.idleTimer = undefined;
    this.options.onIdle?.(owed.ends);
  }

  /**
   * Waits for the changes under way, which alone keep the daemon, and begins
   * a whole idle wait once they have ended, since what follows from one can
   * begin a moment later. Where they have not ended within an idle wait,
   * `idled` reads the limit again.
   */
  private async actsEnd(timer: NodeJS.Timeout): Promise<void> {
    const ended = await within(this.acts.changing(), this.options.idleExitMs ?? 60_000);
    if (this.idleTimer !== timer || this.closed) return;
    return ended ? this.arrangeExit() : this.idled(timer);
  }

  /**
   * The last read before the exit, of each wait at the limit and of each
   * followed pull request where nothing is waited for: the pull requests first, since
   * what a build or a release's close waits for can be one of them, and then
   * the builds and the closes. It waits
   * no longer than one git of the daemon's may run: a build is read behind the
   * changes of its repository, and one that never ends would otherwise keep
   * the daemon for good, so a read that did not end by then is the last one.
   * The reads are counted by the system's clock, which goes on while the Mac
   * sleeps: where two idle waits or more passed since the read before, the Mac
   * slept between the two, or this is another stay, and the count begins
   * again. A closed laptop wakes for some seconds at a time, often with no
   * network, and those wakes would otherwise use up the reads before the
   * person opens it.
   */
  private async readsLast(): Promise<void> {
    const made = this.now() - this.lastRead.at < 2 * (this.options.idleExitMs ?? 60_000) ? this.lastRead.made : 0;
    const ended = await within(this.readPullRequestsNow().then(() => Promise.all([this.prerequisites.readAll(), this.releaseClose.readAll()])), gitLimitMs());
    this.lastRead = { made: ended ? made + 1 : LAST_READS, at: this.now() };
  }

  /** The clock of the daemon's options. */
  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  /** What the line of the daemon's stop counts (./stop-record): the panes alive, and the agents working: each pane that works, its session or an agent that session started, counted once (`pane-agents.ts#PaneAgents.paneWorks`), and each headless session that is working. A stop reads it before it closes the daemon, which ends the panes. */
  stopCounts(): StopCounts {
    const panes = [...this.sessions.values()].filter((session) => session.info.alive);
    const headless = [...this.headless.values()].filter((session) => session.info.state === "working");
    return { panesAlive: panes.length, agentsWorking: panes.filter((session) => this.paneAgents.paneWorks(session.info)).length + headless.length };
  }
}
