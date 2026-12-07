// The pull request, one subject of the daemon: the chain's stage that opens
// a work item's pull request or carries its head to the one open, the watch
// that reads it again from GitHub, and the merge Owlery makes where the
// person delegated it, with the environment and the person's `gh` these run
// with. The root (`daemon.ts#Daemon`) builds it once, and passes it by name
// the state it reads that other subjects share and the acts of other
// subjects it calls (`PullRequestUses`). What it alone reads and writes
// stands here.
import type { WebSocket } from "ws";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import type { Chain, ChainStage } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { CHAIN_STAGES_KEPT } from "./chain/store";
import type { ChainBase } from "./chain/standing";
import { ChainStop, StageStopped, pullRequestCarriesSays, pullRequestOpenSays, runningSays, stoppedSays } from "./chain/says";
import { OPEN_PULL_REQUEST, mergeOwed, pullRequestOwed } from "./chain/pull-request";
import type { Standing, Step } from "./chain/step";
import { chainBranch } from "./daemon-chain-branch";
import type { ReadsSubject } from "./daemon-reads";
import type { RecordRead } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { WordSubject } from "./daemon-word";
import type { BranchReading, WorkItemsSubject } from "./daemon-work-items";
import { RECORD_FILE, ROUTING_FILE, workItemDirectory } from "./decision-record";
import { owedWords } from "./decision-record-text";
import { routeRows } from "./routing-declaration";
import type { SharedGitHubDoes } from "./daemon-shared-github";
import { gateEnvironment, loginPath } from "./gate";
import { GITHUB_LIMIT_MS, type GitHubCli, PR_POLL_MS, PR_REST_POLL_MS, type Viewed, findOnPath, ghEnvironment, mergePullRequest, openPullRequests, pushTarget, repositoryFacts, viewPullRequest } from "./github";
import { clearedBody, followCleared, sendHead } from "./pull-request-send";
import type { LastLook } from "./last-look";
import type { Ledger } from "./ledger";
import type { Held, RepositoryStore } from "./repositories";
import { branchHead } from "./branch-since-base";
import { fileAt, worktreeHead } from "./commit-reads";

/** The options of the daemon the pull request reads, each as `daemon.ts#DaemonOptions` states it. */
export interface PullRequestOptions {
  runDir?: string;
  now?: () => number;
  gateEnv?: Record<string, string>;
  gh?: readonly [string, ...string[]];
  githubLimitMs?: number;
  prPollMs?: number;
  prRestPollMs?: number;
}

/** The state of the daemon the pull request reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface PullRequestUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, whose entries of a work item the pull request's body carries. */
  ledger: Pick<Ledger, "read">;
  /** The person's last look, which says which heavy decisions the person has read. */
  lastLook: Pick<LastLook, "get">;
  /** What was last read of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, RecordRead>;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, BranchReading>;
  /** The clients connected, by their sockets. */
  clients: ReadonlyMap<WebSocket, unknown>;
  /** When the watch next reads each work item's open pull request, by the work item's id, on the system's clock. */
  pullRequestDue: Map<number, number>;
  /** What waits on the watch's next turn. */
  turnWaits: (() => void)[];
  /** How many times every watched pull request was made due at once. */
  pullRequestAsksNow: () => number;
  /** Fired once the daemon's close has waited for the commits under way. */
  ending: { readonly signal: AbortSignal };
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the pull request calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "whyNoRun">;
  word: Pick<WordSubject, "recordText">;
  repositories: Pick<RepositoriesSubject, "personMergesOf">;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Stores a work item's chain and sends every client the lists that carry it. */
  chainSet: (workItemId: number, chain: Chain) => void;
  /** The acts of the reads the pull request calls. */
  inspectionOf: ReadsSubject["inspectionOf"];
}

export class PullRequestSubject {
  // The `PATH` of the person's interactive login shell, asked of that shell once in the daemon's life, at the first broad gate: null where the shell printed none.
  private gatePath: Promise<string | null> | undefined;
  watchTimer: NodeJS.Timeout | undefined;
  // Each merge the watch asked of GitHub, by the work item's id: the head and the checks it was asked at, and why it did not go through, or null where it did. A merge is asked again only once the head or the checks change (`mergeRead`).
  private readonly mergeAsks = new Map<number, { asked: string; held: string | null }>();
  // The head on GitHub whose body's rewrite failed, by the work item's id, with the machine's clock when it failed, so the watch asks gh again at that head only once `prRestPollMs` has passed (`followHead`).
  private readonly follows = new Map<number, { head: string; at: number }>();
  // The watch's reads under way: one turn of reads runs at a time, and the close waits for it.
  watching: Promise<void> | undefined;
  private readonly store: PullRequestUses["store"];
  private readonly ledger: PullRequestUses["ledger"];
  private readonly lastLook: PullRequestUses["lastLook"];
  private readonly recordsRead: PullRequestUses["recordsRead"];
  private readonly chains: PullRequestUses["chains"];
  private readonly branches: PullRequestUses["branches"];
  private readonly clients: PullRequestUses["clients"];
  private readonly pullRequestDue: PullRequestUses["pullRequestDue"];
  private readonly turnWaits: PullRequestUses["turnWaits"];
  private readonly pullRequestAsksNow: PullRequestUses["pullRequestAsksNow"];
  private readonly ending: PullRequestUses["ending"];
  private readonly isClosed: PullRequestUses["isClosed"];
  private readonly workItems: PullRequestUses["workItems"];
  private readonly word: PullRequestUses["word"];
  private readonly repositories: PullRequestUses["repositories"];
  private readonly broadcastInbox: PullRequestUses["broadcastInbox"];
  private readonly chainSet: PullRequestUses["chainSet"];
  private readonly inspectionOf: PullRequestUses["inspectionOf"];

  constructor(private readonly options: PullRequestOptions, uses: PullRequestUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.lastLook = uses.lastLook;
    this.recordsRead = uses.recordsRead;
    this.chains = uses.chains;
    this.branches = uses.branches;
    this.clients = uses.clients;
    this.pullRequestDue = uses.pullRequestDue;
    this.turnWaits = uses.turnWaits;
    this.pullRequestAsksNow = uses.pullRequestAsksNow;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.word = uses.word;
    this.repositories = uses.repositories;
    this.broadcastInbox = uses.broadcastInbox;
    this.chainSet = uses.chainSet;
    this.inspectionOf = uses.inspectionOf;
  }

  /** Whether the daemon closed (`PullRequestUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** How many times every watched pull request was made due at once (`PullRequestUses.pullRequestAsksNow`). */
  private get pullRequestAsks(): number {
    return this.pullRequestAsksNow();
  }

  /**
   * Runs the pull request stage at the step `cleared` where it is owed
   * (`chain/pull-request.ts#pullRequestOwed`): the `Destination` row of the
   * work item's `routing.md` at the branch's head, and the pull request the
   * daemon stores, decide it. Where no stage is owed it gives the sentence of
   * the open pull request that already carries the head, and null where the
   * routing sends the work to none or the stored one is not open; otherwise
   * it gives the chain's sentence once the stage ended well. It is no session, so it
   * starts through no adapter, and it is listed with the chain as its newest
   * stage, in the form of `daemon-gate.ts#GateSubject.runGate`.
   *
   * The stage reads the records the head commit holds (`github.ts#bodyRecords`),
   * composes the inspection sheet from what those records say for it and the
   * ledger's entries of the work item as they stand then, as `readBackRecords`
   * and `readLedger` give them to the window (`../shared/inspection-sheet`),
   * and sends them through `pull-request-send.ts#sendHead`, as a person's
   * press sends a cleared head: it pushes
   * that head commit, by its id, to the branch on the remote
   * `github.ts#pushTarget` names with the person's git and writes the
   * branch's upstream, then asks the person's `gh` for the branch's open pull
   * requests. Where it lists one, the stage replaces that body's inspection
   * section, its section of the screenshots' links and its back's section,
   * putting the back's after the inspection section where the body holds
   * none and the links after the back's, taking the links out where the
   * work item's `screenshots/` holds no file, and sends the body with `gh pr
   * edit`; where it lists none, it opens one with `gh pr create`, ready, with
   * the work item's title, its base and the body `github.ts#pullRequestBody`
   * composes. Before it sends either body, it counts the body's links
   * (`shot-links.ts#refuseUnlinked`). It then reads the pull request
   * with `gh pr view` and stores it with the work item. `gh` is the
   * `DaemonOptions` one, or the one on the `PATH` of the broad gate's
   * environment, and runs with that environment, no prompt and no colour.
   * The body's file stands in the run folder, or in the system's temporary
   * folder for a daemon given none, and is removed when the stage ends. The
   * stage commits nothing and writes no file in the worktree, since a commit
   * after the cleared one that is no closing record would lapse the
   * inspection.
   *
   * The stage fails where no `gh` is found, where the worktree's head moved
   * after the records were read, where a commit of the branch adds or
   * changes a path the repository's ignore rules ignore
   * (`commit-reads.ts#ignoredSent`), with `chain/says.ts#ignoredSentSays` and
   * no push, where no remote can be told
   * (`github.ts#pushTarget`), where `inspection.md` holds no verdict block at
   * the head, where the push, the writing of the upstream or a call of `gh` fails or passes its time
   * limit, where an answer of `gh` does not read, where `gh` lists more than
   * one open pull request of the branch, where the body it lists holds the
   * markers of any of Owlery's sections otherwise than once each, and where
   * the body it would send leaves a file under the work item's
   * `screenshots/` at the head without its link, naming each such file and
   * sending no body. It then throws a `StageStopped`
   * with the chain's sentence, and the stored pull request is as it was. A
   * daemon that closed meanwhile stores nothing.
   */
  async runPullRequest(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "cleared" }>, base: ChainBase): Promise<string | null> {
    const { item } = held;
    const { worktree, title } = item;
    const branch = chainBranch(item);
    const routing = await fileAt(worktree, standing.head, relative(worktree, join(directory, ROUTING_FILE)));
    const destination = routeRows(routing ?? "")?.destination ?? null;
    if (!pullRequestOwed(destination, item.pullRequest, standing.head)) {
      // An open pull request that already carries the head: the chain says that it is open.
      return destination === OPEN_PULL_REQUEST && item.pullRequest?.state === "open" ? pullRequestOpenSays(item.pullRequest.number) : null;
    }
    const env = await this.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted or lost its folder while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.workItems.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    const now = this.options.now ?? Date.now;
    const working: ChainStage = { kind: "pull-request", round: step.round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: null };
    this.chainSet(item.id, { ...before, says: runningSays("pull-request", step.round), stages: [...before.stages, working].slice(-CHAIN_STAGES_KEPT) });
    let body: { file: string; remove: () => void } | undefined;
    let failure: string | null = null;
    let says = "";
    try {
      const cli = this.githubCli(env, worktree, "open the pull request");
      const head = await worktreeHead(worktree);
      if (head !== standing.head) throw new Error(`the worktree's head moved from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)} while Owlery read the records`);
      body = this.pullRequestBodyFile(item.id);
      const { viewed, opened } = await sendHead({ cli, worktree, branch, head, from: base.reads, baseBranch: base.branch, baseCommit: base.commit, title, bodyFile: body.file, body: () => clearedBody(worktree, directory, head, this.ledger.read(item.id, item.createdAt)) });
      const pullRequest: PullRequest = { ...viewed, pushed: head, readAt: now(), failure: null };
      if (this.closed) throw new ChainStop("the daemon closed");
      this.store.setWorkItem(item.id, { pullRequest });
      // GitHub lists the checks a push starts some seconds after it, so the watch reads the pull request again after the shorter wait, whatever this read gave.
      this.pullRequestDue.set(item.id, Date.now() + (this.options.prPollMs ?? PR_POLL_MS));
      says = opened ? pullRequestOpenSays(viewed.number) : pullRequestCarriesSays(viewed.number, step.at);
    } catch (error) {
      if (this.closed) throw new ChainStop("the daemon closed");
      failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
    } finally {
      body?.remove();
    }
    const ended: ChainStage = { ...working, state: failure === null ? "finished" : "failed", failure, endedAt: now() };
    const chain = this.store.workItem(item.id)?.item.chain;
    if (chain) this.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? ended : stage)) });
    if (failure !== null) throw new StageStopped(stoppedSays("pull-request", step.round, failure));
    return says;
  }

  /** The environment a broad gate's command, the person's `gh` and the push run with: the `gateEnv` option, or a pane's with the `PATH` of the person's interactive login shell, which is asked once in the daemon's life (`gate.ts#gateEnvironment`). */
  async commandEnvironment(): Promise<Record<string, string>> {
    return this.options.gateEnv ?? gateEnvironment(process.env, await (this.gatePath ??= loginPath(process.env)));
  }

  /** The person's `gh` in a folder, run with the environment given: the `gh` option, or the first `gh` on that environment's `PATH`. It throws, with the second half of a sentence that says what Owlery cannot do without it, where none stands there. */
  githubCli(env: Record<string, string>, worktree: string, does: "open the pull request" | "read the pull request" | "merge the pull request" | "list the issues" | "search the issues" | "read the issue" | SharedGitHubDoes): GitHubCli {
    const found = this.options.gh ?? findOnPath("gh", env.PATH);
    if (found === null) throw new Error(`no gh stands on the PATH of the login shell, so Owlery cannot ${does}; GitHub's CLI is at https://cli.github.com`);
    return { gh: typeof found === "string" ? [found] : found, env: ghEnvironment(env), cwd: worktree, limitMs: this.options.githubLimitMs ?? GITHUB_LIMIT_MS };
  }

  /** The person's `gh` in a work item's worktree as the watch asks it (`githubCli`), whose calls the daemon's close ends (`daemon.ts#Daemon.close`). */
  private watchCli(env: Record<string, string>, worktree: string): GitHubCli {
    return { ...this.githubCli(env, worktree, "read the pull request"), ended: this.ending.signal };
  }

  /** The file a pull request's body is written to for `gh`, readable by the user alone, with what removes it: in the run folder, or in a folder of its own in the system's temporary folder for a daemon given no run folder. */
  pullRequestBodyFile(workItemId: number): { file: string; remove: () => void } {
    const { runDir } = this.options;
    if (runDir !== undefined) {
      const file = join(runDir, `pull-request-${String(workItemId)}.md`);
      return { file, remove: () => rmSync(file, { force: true }) };
    }
    const folder = mkdtempSync(join(tmpdir(), "owlery-pull-request-"));
    return { file: join(folder, "body.md"), remove: () => rmSync(folder, { recursive: true, force: true }) };
  }

  /**
   * Arranges the watch's next turn, at the earliest time one of the pull
   * requests a turn would read now is due (`watchedNow`), in place of the turn
   * arranged before, where no turn is under way. While a client is connected
   * the turns read every watched work item. While none is they read only the
   * work items that owe a merge, which the person delegated in order to walk
   * away, and a turn that comes with none of those reads nothing and arranges
   * no other: the hello of the next client to connect starts the turns again.
   * The daemon arranges a turn once it listens, so a merge owed is read
   * before any client connects. A daemon that closed arranges none, and
   * nothing the watch does holds the daemon or the Mac. What waits for the
   * next turn (`turnWaits`) is settled once that turn has ended, and at once
   * where no pull request is read.
   */
  scheduleWatch(): void {
    if (this.closed || this.watching) return;
    clearTimeout(this.watchTimer);
    this.watchTimer = undefined;
    const watched = this.watchedNow();
    if (watched.length === 0) {
      for (const end of this.turnWaits.splice(0)) end();
      return;
    }
    const next = Math.min(...watched.map(({ item }) => this.pullRequestDue.get(item.id) ?? 0));
    this.watchTimer = setTimeout(() => {
      this.watchTimer = undefined;
      if (this.closed) return;
      const waits = this.turnWaits.splice(0);
      const due = this.watchedNow().filter(({ item }) => (this.pullRequestDue.get(item.id) ?? 0) <= Date.now());
      const turn = Promise.all(due.map((held) => this.readPullRequest(held))).then((changed) => {
        if (changed.includes(true)) this.broadcastInbox();
      });
      this.watching = turn.finally(() => {
        this.watching = undefined;
        for (const end of waits) end();
        this.scheduleWatch();
      });
    }, Math.max(0, next - Date.now()));
  }

  /**
   * Whether a work item owes Owlery a merge, as the watch reads it whether or
   * not a client is connected: its stored route's destination is the merge,
   * or the last read of its branch found a routing whose `Merge` row answers
   * `Owlery` (`WorkItem.route`). Whether the merge is made is
   * `chain/pull-request.ts#mergeOwed`'s, read at each read of the pull request,
   * which holds a routing's `Owlery` where the stored route is not the merge
   * and says so on the pull request.
   */
  private owesMerge(item: Held["item"]): boolean {
    return item.route?.destination === "merge" || this.branches.get(item.id)?.route?.destination === "merge";
  }

  /**
   * The work items the watch reads: each that is not archived and whose
   * chain does not run, since its pull request stage stores a newer pull
   * request, and whose stored pull request is open, or which owes a merge
   * (`owesMerge`), has a branch and stores no pull request, as one whose pull
   * request a pane's session opened, whose open pull request the watch then
   * looks for (`findPullRequest`).
   */
  private watched(): Held[] {
    return this.store.workItems().filter(({ item }) => item.archivedAt === null && !this.chains.has(item.id) && (item.pullRequest?.state === "open" || (item.pullRequest === null && item.branch !== null && this.owesMerge(item))));
  }

  /** The watched work items a turn reads now: every one while a client is connected, and only those that owe a merge while none is. */
  private watchedNow(): Held[] {
    const watched = this.watched();
    return this.clients.size > 0 ? watched : watched.filter(({ item }) => this.owesMerge(item));
  }

  /**
   * Reads a work item's open pull request again from GitHub, with one call
   * of the person's `gh` (`github.ts#viewPullRequest`), and stores what it
   * gives with the commit the stage pushed. Where GitHub's head is not that
   * commit, the read rewrites the body for it where it is a cleared head
   * (`followHead`). Where the work item owes a merge
   * (`owesMerge`), the read then merges it where
   * `chain/pull-request.ts#mergeOwed` owes the merge (`mergeRead`), and stores
   * why it did not where it did not. The next read is due after
   * `prPollMs` while the checks are pending or GitHub's head is not the
   * pushed commit, and after `prRestPollMs` otherwise. Where the call fails
   * or its answer does not read, the stored pull request keeps what the
   * last read gave, its `failure` holds the sentence that says why, and the
   * next read is due after `prRestPollMs`. Where `daemon-clients.ts#ClientsSubject.readOutside` made every
   * pull request due while `gh` was asked, the next read stays due now. A
   * work item that left the watch while `gh` was asked, or whose pull
   * request the stage replaced, keeps what it holds. A work item that stores
   * no pull request is looked for instead (`findPullRequest`). It answers
   * whether the stored pull request changed in more than the time of its
   * read.
   */
  private async readPullRequest(held: Held): Promise<boolean> {
    const { item } = held;
    const before = item.pullRequest;
    if (before === null) return this.findPullRequest(held);
    const asks = this.pullRequestAsks;
    const now = this.options.now ?? Date.now;
    let read: PullRequest;
    let wait: number;
    try {
      const cli = this.watchCli(await this.commandEnvironment(), item.worktree);
      const viewed = await viewPullRequest(cli, before.url);
      // Why the merge was held, and what GitHub says of the merge, are read again at each read, and stand only where this read gives them again. Whether the inspection succeeded is the merge's to read, and is not stored.
      const { held: _, mergeState: ___, ...kept } = before;
      const { inspected: __, ...shown } = viewed;
      read = { ...kept, ...shown, readAt: now(), failure: null };
      if (viewed.state === "open" && viewed.head !== before.pushed) read = await this.followHead(held, read, cli);
      if (this.owesMerge(item)) read = await this.mergeRead(held, read, viewed, cli);
      wait = read.checks === "pending" || read.head !== read.pushed ? (this.options.prPollMs ?? PR_POLL_MS) : (this.options.prRestPollMs ?? PR_REST_POLL_MS);
    } catch (error) {
      read = { ...before, failure: (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "") };
      wait = this.options.prRestPollMs ?? PR_REST_POLL_MS;
    }
    if (this.closed || !this.watched().some((held) => held.item.id === item.id && held.item.pullRequest === before)) return false;
    // A hello or a `readLists` that came while gh was asked made the pull request due after this read began, so it stays due.
    if (asks === this.pullRequestAsks) this.pullRequestDue.set(item.id, Date.now() + wait);
    this.store.setWorkItem(item.id, { pullRequest: read });
    return JSON.stringify({ ...read, readAt: 0 }) !== JSON.stringify({ ...before, readAt: 0 });
  }

  /**
   * Rewrites the body of an open pull request whose head on GitHub (`read`)
   * is a commit the daemon did not send, as one the person pushed, where
   * the last read of the branch found that commit at the branch's head with
   * a cleared inspection: it puts that head's inspection section, its
   * section of the screenshots' links and its back's section into the body,
   * as the pull request stage does for a head it pushes
   * (`pull-request-send.ts#followCleared`), and pushes nothing. So a pull
   * request a person's press opened under a routing that sends the chain to
   * no pull request carries the newest cleared inspection once its head
   * does, as one the chain opened. It gives the pull request with that head
   * as the commit sent where the body went, and as it was given otherwise.
   * Where the branch has more than one open pull request it rewrites none
   * and reads again at the next read. A failure is logged, the body stays
   * as it was, and that head is tried again only once `prRestPollMs` has
   * passed since the failed try (`follows`), so a failure that holds at
   * every try asks gh at most once in each rest wait.
   */
  private async followHead({ item }: Held, read: PullRequest, cli: GitHubCli): Promise<PullRequest> {
    const reading = this.branches.get(item.id);
    // The wait is measured on the machine's clock, as the watch's turns are (`pullRequestDue`).
    const failed = this.follows.get(item.id);
    if (item.branch === null || reading?.head !== read.head || reading.inspection?.state !== "cleared" || (failed?.head === read.head && Date.now() - failed.at < (this.options.prRestPollMs ?? PR_REST_POLL_MS))) return read;
    const directory = workItemDirectory(item.worktree, item.branch);
    if (directory === null) return read;
    const body = this.pullRequestBodyFile(item.id);
    try {
      const sent = await followCleared({ cli, worktree: item.worktree, branch: item.branch, head: read.head, bodyFile: body.file, body: () => clearedBody(item.worktree, directory, read.head, this.ledger.read(item.id, item.createdAt)) });
      return sent ? { ...read, pushed: read.head } : read;
    } catch (error) {
      this.follows.set(item.id, { head: read.head, at: Date.now() });
      console.error(`the body of pull request #${String(read.number)} was not rewritten for ${read.head.slice(0, 7)}: ${error instanceof Error ? error.message : String(error)}`);
      return read;
    } finally {
      body.remove();
    }
  }

  /**
   * Merges a pull request the watch just read (`viewed`, which `read` holds
   * as the store keeps it) where `chain/pull-request.ts#mergeOwed` owes the
   * merge, and gives the pull request to store. It reads from git the branch's
   * head, the work item's `routing.md` at that head and the inspection there
   * (`daemon-reads.ts#ReadsSubject.inspectionOf`), and from GitHub the repository's default branch and
   * merge method (`github.ts#repositoryFacts`), only where that routing
   * delegates the merge, and gives `mergeOwed` the person's own answer in the
   * form, the stored route, beside it, the heavy decisions the person has not
   * read and the steps left (`unreadOf`), counting as left too each step the
   * worktree's record holds taken and the record at that head does not, as
   * while the commit of a "Mark taken" is still being made
   * (`decision-record-text.ts#owedWords`), with the base the person chose, the
   * work item's stored base as GitHub names it (`github.ts#pushTarget`),
   * which git reads in the worktree only where the person chose the merge.
   * Where the merge is owed, does not wait (`mergeWaits`) and the branch's
   * head, read again just before the merge, is still the head it read, it calls
   * `gh pr merge` with the method and `--match-head-commit` at that head
   * (`github.ts#mergePullRequest`), and reads the pull request again where
   * the merge went through. A merge asked once at a head with the checks GitHub
   * listed is not asked again until the head or the checks change, whether
   * it went through or not (`mergeAsks`). The pull request given holds in
   * `held` why the merge was not owed, or why the call did not go through,
   * and holds none where nothing was asked of Owlery or the merge waits. A read of git that
   * fails is logged, and the pull request is not merged, as where
   * `pushTarget` names no remote; the read of the head again that fails
   * merges nothing either, and the next read of the watch asks again.
   */
  private async mergeRead({ repository, item }: Held, read: PullRequest, viewed: Viewed, cli: GitHubCli): Promise<PullRequest> {
    if (item.branch === null || viewed.state !== "open") return read;
    let head: string | null;
    let owed: ReturnType<typeof mergeOwed>;
    try {
      head = await branchHead(repository.folder, item.branch);
      const directory = workItemDirectory(item.worktree, item.branch);
      if (head === null || directory === null) return read;
      const rows = routeRows((await fileAt(item.worktree, head, join(relative(item.worktree, directory), ROUTING_FILE))) ?? "");
      if (rows === null || rows.merge !== "Owlery") return read;
      const chosen = item.route?.destination === "merge";
      const [inspection, facts, chosenBase, committed] = await Promise.all([this.inspectionOf(item, head), repositoryFacts(cli).catch(() => null), chosen ? pushTarget(item.worktree, item.baseBranch).then(({ base }) => base) : null, fileAt(item.worktree, head, join(relative(item.worktree, directory), RECORD_FILE))]);
      // A step the person marked taken that the record at the head does not hold taken still holds the merge: its commit is still owed, and owes the inspection again (`chain/step.ts#stepOwed`), so no merge goes out at the head before it.
      const text = this.word.recordText({ repository, item });
      const unread = this.unreadOf(item.id);
      const marked = text === null ? 0 : owedWords(committed, text).taken.length;
      owed = mergeOwed({ merge: rows.merge, destination: rows.destination, chosen, chosenBase, pullRequest: viewed, head, inspection, personMerges: this.repositories.personMergesOf(repository.folder), facts, unread: { heavy: unread.heavy, steps: unread.steps + marked } });
    } catch (error) {
      console.error(`the merge of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return read;
    }
    if (!owed.owed) return owed.why === null ? read : { ...read, held: owed.why };
    const asked = JSON.stringify([head, viewed.list, viewed.listCount]);
    const earlier = this.mergeAsks.get(item.id);
    if (earlier?.asked === asked) return earlier.held === null ? read : { ...read, held: earlier.held };
    // The reads above take turns of the daemon's thread, in which a person's change of the route can be stored, or a commit can land and start the chain again: either owes an inspection at a newer head, so nothing is asked of GitHub, and the next read asks again. A commit that landed moved the head this read took, and a chain whose start is queued has not yet set `chains`, so the head is read again.
    const now = await branchHead(repository.folder, item.branch).catch(() => null);
    if (now !== head || this.mergeWaits(item.id)) return read;
    try {
      await mergePullRequest(cli, viewed.url, owed.method, head);
    } catch (error) {
      const why = `Owlery's merge did not go through: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`;
      this.mergeAsks.set(item.id, { asked, held: why });
      return { ...read, held: why };
    }
    this.mergeAsks.set(item.id, { asked, held: null });
    try {
      const { inspected: _, ...merged } = await viewPullRequest(cli, viewed.url);
      return { ...read, ...merged };
    } catch {
      // The next read of the watch reads the merged pull request.
      return read;
    }
  }

  /**
   * Whether a merge the watch owes waits, as the daemon holds the work item
   * just before the merge is asked: while the person's change of its route
   * is stored and its commit is owed (`StoredWorkItem.routeChange`), since
   * that commit moves the head and owes the inspection again, and while its
   * chain runs, which the commit starts again (`daemon-route.ts#RouteSubject.commitRouteChange`).
   * A turn of the watch leaves out, as the turn starts, a work item whose
   * chain runs (`watched`), and this reads both again after the reads the
   * merge took. Between the commit's clear of the change and the start of
   * the chain it queues, neither holds, so `mergeRead` also reads the
   * branch's head again and merges nothing where it moved.
   */
  private mergeWaits(workItemId: number): boolean {
    return this.chains.has(workItemId) || (this.store.workItem(workItemId)?.item.routeChange ?? null) !== null;
  }

  /**
   * What of a work item's record the person has still to read or take before
   * a merge Owlery makes, as the daemon last read the record in the
   * worktree: how many heavy decisions stand `decided` that the person's
   * last look (`last-look.ts`) does not hold for the work item, told by
   * their ids, and how many steps stand `left`. Where no look is recorded the
   * person has read none.
   */
  private unreadOf(workItemId: number): { heavy: number; steps: number } {
    const read = this.recordsRead.get(workItemId);
    const looked = this.lastLook.get()?.workItems.find((each) => each.id === workItemId);
    const seen = new Set((looked?.decisions ?? []).map((decision) => decision.id));
    return {
      heavy: (read?.decisions ?? []).filter((decision) => decision.state === "decided" && (decision.heavy ?? null) !== null && !seen.has(decision.id)).length,
      steps: (read?.steps ?? []).filter((step) => step.state === "left").length,
    };
  }

  /**
   * Looks for the open pull request of a work item that owes a merge and
   * stores none, as one a pane's session opened, through one `gh pr list`
   * of its branch (`github.ts#openPullRequests`). Where it lists one, the
   * watch reads it (`github.ts#viewPullRequest`), merges it where the merge
   * is owed (`mergeRead`), and stores it with its head as the commit pushed.
   * Where it lists none or more than one, or a call fails, which the log
   * says, nothing is stored and the next look is due after `prRestPollMs`.
   * It answers whether a pull request was stored.
   */
  private async findPullRequest(held: Held): Promise<boolean> {
    const { item } = held;
    const asks = this.pullRequestAsks;
    const now = this.options.now ?? Date.now;
    let found: PullRequest | null = null;
    try {
      if (item.branch === null) return false;
      const cli = this.watchCli(await this.commandEnvironment(), item.worktree);
      const listed = await openPullRequests(cli, item.branch);
      const [only] = listed;
      if (listed.length === 1 && only !== undefined) {
        const viewed = await viewPullRequest(cli, only.url);
        const { inspected: _, ...shown } = viewed;
        found = await this.mergeRead(held, { ...shown, pushed: viewed.head, readAt: now(), failure: null }, viewed, cli);
      }
    } catch (error) {
      console.error(`the pull request of work item ${String(item.id)} was not looked for: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (this.closed || !this.watched().some((watched) => watched.item.id === item.id && watched.item.pullRequest === null)) return false;
    const wait = found?.checks === "pending" ? (this.options.prPollMs ?? PR_POLL_MS) : (this.options.prRestPollMs ?? PR_REST_POLL_MS);
    if (asks === this.pullRequestAsks) this.pullRequestDue.set(item.id, Date.now() + wait);
    if (found === null) return false;
    this.store.setWorkItem(item.id, { pullRequest: found });
    return true;
  }
}
