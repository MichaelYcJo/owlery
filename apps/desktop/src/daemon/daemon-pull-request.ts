// The pull request, one subject of the daemon: the watch
// that reads it again from GitHub, and the merge Owlery makes where the
// person delegated it, with the environment and the person's `gh` these run
// with. The chain's stage that opens
// a work item's pull request or carries its head to the one open stands in
// `daemon-pull-request-stage.ts`, which this subject makes and holds. The watch's decisions from what it read, which work items it reads,
// whether it rewrites a body, the sentence it stores where that rewrite did
// not go, and what a merge does around
// `chain/pull-request.ts#mergeOwed`, stand in `pull-request-watch.ts`, and
// the look for a work item's pull request among its repository's in
// `pull-request-find.ts`, which this subject makes; the events of the checks
// that failed at a pull request's head, and the reads of what GitHub gives of
// a failure, in `daemon-check-output.ts`, a subject this one makes and hands
// each read before its store and after it; and the comments reads of what logins other than the
// person's own wrote on a pull request, their events and their texts, in
// `daemon-pull-request-comments.ts`, a subject this one makes and tells of
// each pull request its stage, the watch or its own adoption stored; and what the
// watch does to an open pull request for a commit of its branch, the body
// written for a head Owlery did not send and the marks of steps taken sent to
// it, in `pull-request-follow.ts`, which this subject makes; and the reads
// that find a merge made on GitHub while the watch does not read, in
// `merged-meanwhile.ts` for a work item whose chain runs, that a press opens
// a pull request for or whose merged one the look found, and in `archived-pull-request.ts` for an archived work
// item that a resting chain waits for, whose pull request that module also
// stores and tells the comments' subject nothing of. This subject keeps the watch's
// reads of a pull request and its adoption of one the look found for a work
// item that is not archived, the stores and logs
// of those, and their order. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`PullRequestUses`). What it alone reads and writes stands here.
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Chain } from "../shared/protocol-chain";
import type { HeavyRead } from "../shared/protocol-decisions";
import type { PullRequest, PullRequestCheck } from "../shared/protocol-github";
import { failuresCarried, failuresKept, withFailures } from "./check-failures";
import { commentsCarried, withComments } from "./comment-events";
import { PullRequestCommentsSubject } from "./daemon-pull-request-comments";
import { PullRequestStage } from "./daemon-pull-request-stage";
import type { GhRead, HandedFailure } from "./check-output";
import { CheckOutputSubject, type OwedOutputs } from "./daemon-check-output";
import { headUnreadSays, recordUnplacedSays } from "./chain/says";
import { type MergeOwed, OPEN_PULL_REQUEST, type RepositoryFacts, mergeOwed } from "./chain/pull-request";
import type { TurnRead } from "./base-bring-up";
import type { BringUpSubject } from "./daemon-bring-up";
import type { BranchFollowSubject } from "./daemon-branch-follow";
import type { ReadsSubject } from "./daemon-reads";
import type { RecordRead, RecordSubject } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import { type CutStageFilesSubject, SENDS_MARKS } from "./cut-stage-files";
import type { WordSubject } from "./daemon-word";
import type { BranchReading, WorkItemsSubject } from "./daemon-work-items";
import { type HeadRecord, directoriesAtHead, headRecord } from "./branch-record";
import { RECORD_FILE, ROUTING_FILE, workItemDirectories } from "./decision-record";
import { routeRows } from "./routing-declaration";
import type { DraftsDoes } from "./daemon-drafts";
import type { PublishDraftDoes } from "./daemon-publish-draft";
import type { ReleasesDoes } from "./daemon-releases";
import type { SharedGitHubDoes } from "./daemon-shared-github";
import { gateEnvironment, loginPath } from "./gate";
import { pathAt } from "./git-hooks";
import { GITHUB_LIMIT_MS, type GitHubCli, PR_POLL_MS, PR_REST_POLL_MS, type Viewed, ghCall, ghEnvironment, pushTarget, repositoryFacts, viewPullRequest, viewPullRequestUpdated } from "./github";
import { findOnPath, noGhSays } from "./gh-on-path";
import type { HoldEnds, MergeHold } from "./release-hold";
import { PullRequestFind, branchRefs, listOpen, lookedFor } from "./pull-request-find";
import { askMerge } from "./merge-ask";
import { PRESS_ASKS, WATCH_ASKS_AGAIN, asksAt, failedLine, mergeBecame, openAfter } from "./merge-end";
import { Approvals, UnlistedChecks, endedHere, hereReads, sentUncleared, severalOpen, standsStill, unnamedBase } from "./merge-holds";
import { readQueue } from "./merge-queue";
import { readRunUnended, runUnended } from "./head-runs";
import { readForMerge } from "./merge-reads";
import { type RunChecks, RunsKept } from "./run-checks";
import { type MergeTurn, MergeTurns, mergeOrder, unreadSays } from "./merge-turns";
import { type Followed, PullRequestFollow } from "./pull-request-follow";
import { type BaseTestRunner, baseTestRunner } from "./test-runner";
import { marksAlone } from "./unsent-marks";
import { type MergeWait, askedNoneSays, branchGoneSays, headUnplacedSays, mergeWait, routedElsewhereSays } from "./merge-waits";
import { type MergeAsk, type MergeRead, type ReadCame, type WatchReads, askInQueue, askedNone, endedBefore, failedAs, fileHere, judgedAs, mergeChosen, mergeTurn, owesMerge, readsEnded, tookBefore, unreadBeforeMerge, unreadStands, watches, withFailedRead, withHold, withNoJudgment } from "./pull-request-watch";
import { ReadFailures } from "./read-failures";
import type { HeavyReads } from "./heavy-reads";
import type { Ledger } from "./ledger";
import { ArchivedPullRequest } from "./archived-pull-request";
import { MergedMeanwhile } from "./merged-meanwhile";
import { mergedInRepository } from "./merged-of-branch";
import { type RecordPlace, placePath } from "./record-source";
import { rootOf } from "./records-place";
import type { Held, RepositoryStore } from "./repositories";
import { branchGone } from "./branch-since-base";
import { holdsCommit } from "./commit-reads";
import { type MergeLearnt, WatchWaits, checksRun } from "./watch-waits";
import type { WorkItemWrites } from "./work-item-writes";
import { withAttempts } from "./workflow-attempts";

/** The folder the watch's calls of `gh` for a work item run in, which tells `gh` its repository: the work item's worktree, or the repository's folder where the worktree's is gone, as after a person removed it, so its pull request is still read (#1837). */
const ghFolder = ({ repository, item }: Held): string => (existsSync(item.worktree) ? item.worktree : repository.folder);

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

/** What `chain/pull-request.ts#mergeOwed` judges a merge by, and of that what the daemon holds itself, which changes with no commit on the branch (`PullRequestSubject.mergeStands`). */
type MergeAsked = Parameters<typeof mergeOwed>[0];
type MergeStands = Pick<MergeAsked, "chosen" | "personMerges" | "releaseHold" | "still" | "unread">;

/** The state of the daemon the pull request reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface PullRequestUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, whose entries of a work item the pull request's body carries. */
  ledger: Pick<Ledger, "readSettled">;
  /** Which heavy decisions the person has read. */
  heavyReads: Pick<HeavyReads, "marked" | "holds">;
  /** What was last read of each work item's record, by the work item's id. */
  recordsRead: ReadonlyMap<number, RecordRead>;
  /** Reads a work item's record in its worktree again, so what is counted before a merge is what stands there now (`daemon-record.ts#RecordSubject.readRecord`). */
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** The work items a resting chain or a release's close waits for now, by their ids (`pull-request-find.ts#FindUses.waitedFor`). */
  waitedFor: () => ReadonlySet<number>;
  /** Where a work item's committed records are read, or null where no place gives them (`daemon-record.ts#RecordSubject.placeOf`). */
  placeOf: (held: Held) => RecordPlace | null;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, BranchReading>;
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
  workItems: Pick<WorkItemsSubject, "pullRequestShown" | "whyNoRun" | "whatRuns">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: WorkItemWrites;
  word: Pick<WordSubject, "recordText" | "inFreeWorktree" | "nameWaits">;
  /** Tells what a stage left that the daemon's end cut or whose commit still waits, before a merge is asked, marks are sent or a body is rewritten (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`). */
  cutFiles: Pick<CutStageFilesSubject, "beforeMerge" | "beforeTaking">;
  repositories: Pick<RepositoriesSubject, "personMergesOf">;
  /** The hold of a release's close on the merges into `base`, as GitHub names it, in the repository of that id, from the releases as the store holds them when it is asked, or null (`release-hold.ts#mergeHold`). */
  releaseHold: (repositoryId: number, base: string) => MergeHold | null;
  /** Who ends that hold now (`daemon-release-close.ts#ReleaseCloseSubject.holdEnds`), which says whether a merge it holds keeps the daemon. */
  holdEnds: (repositoryId: number, base: string) => HoldEnds;
  /** Has the work item's branch read again, with the facts of a head that stayed (`daemon-reads.ts#ReadsSubject.readBranchNow`). */
  readBranchAnew: (workItemId: number) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Sends every client a message (`daemon-pull-request-comments.ts#CommentsUses.broadcast`). */
  broadcast: (message: ServerMessage) => void;
  /** Stores a work item's chain and sends every client the lists that carry it. */
  chainSet: (workItemId: number, chain: Chain) => void;
  /** The acts of the reads the pull request calls. */
  inspectionOf: ReadsSubject["inspectionOf"];
  inspectionRead: ReadsSubject["inspectionRead"];
  /** The bring-up of a branch to its base, which a merge held on the base's tip asks for the pull request's hold, which a read of a pull request tells what it found or that GitHub did not answer, for the turn of a base the work item holds, which says after the hold that a work item no longer holds that turn, which keeps that turn for one whose merge's end no read has said, and which each pull request stage that ended well tells of its end, for the turn the work item takes there (`daemon-bring-up.ts`). */
  bringUp: Pick<BringUpSubject, "onTip" | "onRead" | "onUnanswered" | "onUnread" | "heldAfter" | "onStage" | "refused">;
  /** The head of a work item's branch, once a rename of it made outside Owlery was followed (`daemon-branch-follow.ts#BranchFollowSubject.headOf`), since a merge is judged with no window connected, where nothing else reads the branch. */
  headOf: BranchFollowSubject["headOf"];
  /** Whether the routing a commit of the branch holds takes no inspection and that commit owes nothing more of its route (`daemon-reads.ts#ReadsSubject.reviewedAt`). */
  reviewedAt: ReadsSubject["reviewedAt"];
}

export class PullRequestSubject {
  // The `PATH` of the person's interactive login shell, asked of that shell once in the daemon's life, at the first broad gate: null where the shell printed none.
  private gatePath: Promise<string | null> | undefined;
  watchTimer: NodeJS.Timeout | undefined;
  // Each merge the watch asked of GitHub that no read has found merged, by the work item's id: the head and the checks it was asked at, the hold it left, and how its call ended while no read of the pull request has answered since. A merge is asked again only once a read has answered and the head or the checks changed (`mergeRead`).
  private readonly mergeAsks = new Map<number, MergeAsk>();
  /** The turns of the daemon's merges into each base, the watch's and a person's press of "Merge" (`daemon-merge-pull-request.ts`), so one merge into a base is asked at a time. */
  readonly mergeTurns = new MergeTurns();
  /** The workflow runs GitHub last gave of each followed pull request's head, which each place that reads one takes (`run-checks.ts`). */
  readonly runs = new RunsKept();
  /** The reads that find a merge a person made on GitHub since the daemon last read the stored pull request, or of a pull request of the branch the store does not hold, which the chain's run, its stage, its gate and the sending call (`merged-meanwhile.ts`). */
  readonly mergedMeanwhile: MergedMeanwhile;
  /** What the watch waits for, which keeps the daemon for a time, told of each head sent to a pull request and of each read stored (`watch-waits.ts`). */
  readonly waits: WatchWaits;
  // How long the reads of each work item's merge have failed, by its id (H7 of #2016).
  private readonly readFailures = new ReadFailures();
  // The check each work item's merge needs that GitHub did not list at a read.
  private readonly unlisted = new UnlistedChecks();
  // The head and the checks at which no run of each work item's pull request waited for an approval.
  private readonly approvals = new Approvals();
  // The watch's reads under way: one turn of reads runs at a time.
  private turn: Promise<void> | undefined;
  private readonly store: PullRequestUses["store"];
  private readonly ledger: PullRequestUses["ledger"];
  private readonly heavyReads: PullRequestUses["heavyReads"];
  private readonly recordsRead: PullRequestUses["recordsRead"];
  private readonly record: PullRequestUses["record"];
  private readonly chains: PullRequestUses["chains"];
  private readonly branches: PullRequestUses["branches"];
  private readonly pullRequestDue: PullRequestUses["pullRequestDue"];
  private readonly turnWaits: PullRequestUses["turnWaits"];
  private readonly pullRequestAsksNow: PullRequestUses["pullRequestAsksNow"];
  private readonly ending: PullRequestUses["ending"];
  private readonly isClosed: PullRequestUses["isClosed"];
  private readonly workItems: PullRequestUses["workItems"];
  private readonly writes: PullRequestUses["writes"];
  private readonly word: PullRequestUses["word"];
  private readonly cutFiles: PullRequestUses["cutFiles"];
  private readonly repositories: PullRequestUses["repositories"];
  private readonly releaseHold: PullRequestUses["releaseHold"];
  private readonly broadcastInbox: PullRequestUses["broadcastInbox"];
  private readonly inspectionOf: PullRequestUses["inspectionOf"];
  private readonly inspectionRead: PullRequestUses["inspectionRead"];
  private readonly bringUp: PullRequestUses["bringUp"];
  private readonly headOf: PullRequestUses["headOf"];
  private readonly reviewedAt: PullRequestUses["reviewedAt"];
  private readonly readBranchAnew: PullRequestUses["readBranchAnew"];
  // What the watch does to an open pull request for a commit of its branch (`pull-request-follow.ts`).
  private readonly follow: PullRequestFollow;
  // What the watch's decisions read of the daemon beside the store (`pull-request-watch.ts#WatchReads`).
  private readonly watchReads: WatchReads;
  // The look for the pull request of each work item that stores no open one, among its repository's open pull requests and then its newest merged ones.
  private readonly find: PullRequestFind;
  // The reads of the pull requests of the archived work items a resting chain waits for.
  private readonly archived: ArchivedPullRequest;
  // The failed-check events of the pull requests stored, the reads of their outputs and the texts of those (`daemon-check-output.ts`).
  private readonly outputs: CheckOutputSubject;
  // The comments reads of the followed pull requests, their events' store and their texts (`daemon-pull-request-comments.ts`).
  private readonly comments: PullRequestCommentsSubject;
  /** The chain's stage that opens a work item's pull request or carries its head to the one open, which the run of a chain calls (`daemon-pull-request-stage.ts`). */
  readonly stage: PullRequestStage;

  constructor(private readonly options: PullRequestOptions, uses: PullRequestUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.heavyReads = uses.heavyReads;
    this.recordsRead = uses.recordsRead;
    this.record = uses.record;
    this.chains = uses.chains;
    this.branches = uses.branches;
    this.pullRequestDue = uses.pullRequestDue;
    this.turnWaits = uses.turnWaits;
    this.pullRequestAsksNow = uses.pullRequestAsksNow;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.writes = uses.writes;
    this.word = uses.word;
    this.cutFiles = uses.cutFiles;
    this.repositories = uses.repositories;
    this.releaseHold = uses.releaseHold;
    this.broadcastInbox = uses.broadcastInbox;
    this.inspectionOf = uses.inspectionOf;
    this.inspectionRead = uses.inspectionRead;
    this.bringUp = uses.bringUp;
    this.headOf = uses.headOf;
    this.reviewedAt = uses.reviewedAt;
    this.readBranchAnew = uses.readBranchAnew;
    this.waits = new WatchWaits(() => this.watched().map(({ repository, item }) => ({ repository, item: { ...item, pullRequest: this.workItems.pullRequestShown(item) } })), uses.holdEnds, (id) => this.branches.get(id));
    this.follow = new PullRequestFollow({ options, store: this.store, ledger: this.ledger, branches: this.branches, inspectionOf: this.inspectionOf, inFreeWorktree: (worktree, act) => this.word.inFreeWorktree(worktree, act), pullRequestBodyFile: (id) => this.pullRequestBodyFile(id), unreadOf: (id) => this.unreadOf(id), cutFiles: this.cutFiles });
    this.watchReads = { chainRuns: (id) => uses.chains.has(id), reading: (id) => uses.branches.get(id) };
    this.find = new PullRequestFind({ workItems: () => this.store.workItems(), chainRuns: this.watchReads.chainRuns, waitedFor: uses.waitedFor, restMs: () => this.options.prRestPollMs ?? PR_REST_POLL_MS, placeOf: uses.placeOf, refs: branchRefs, list: async (folder) => listOpen(this.watchCli(await this.commandEnvironment(), folder)), adopt: (held, url) => (held.item.archivedAt === null ? this.adopt(held, url).finally(() => this.writes.over(held.item.id, "watch")) : this.archived.adopt(held, url)), merged: async (folder) => mergedInRepository(this.watchCli(await this.commandEnvironment(), folder)), adoptMerged: (held, url, stands) => (held.item.archivedAt === null ? this.mergedMeanwhile.adopt(held, url, stands) : this.archived.adopt(held, url)), isClosed: () => this.closed });
    this.archived = new ArchivedPullRequest({ store: this.store, runs: this.runs, waitedFor: uses.waitedFor, cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held)), settle: (id, standing) => this.outputs.settleFailures(id, standing, { events: [], clock: 0 }), asks: uses.pullRequestAsksNow, restMs: () => this.options.prRestPollMs ?? PR_REST_POLL_MS, now: () => (this.options.now ?? Date.now)(), isClosed: () => this.closed });
    this.mergedMeanwhile = new MergedMeanwhile({ store: this.store, runs: this.runs, cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held)), storeRead: (id, read) => this.storeRead(id, read), broadcastInbox: () => this.broadcastInbox(), now: () => (this.options.now ?? Date.now)(), isClosed: () => this.closed });
    this.outputs = new CheckOutputSubject(options.runDir, { store: this.store, runs: this.runs, cli: async (held) => this.watchCli(await this.commandEnvironment(), ghFolder(held)), restMs: () => this.options.prRestPollMs ?? PR_REST_POLL_MS, isClosed: () => this.closed, broadcastInbox: () => this.broadcastInbox() });
    this.comments = new PullRequestCommentsSubject(options.runDir, { store: this.store, cli: async (folder) => this.watchCli(await this.commandEnvironment(), folder), watched: (id) => this.watched().some(({ item }) => item.id === id), now: () => (this.options.now ?? Date.now)(), restMs: () => this.options.prRestPollMs ?? PR_REST_POLL_MS, isClosed: () => this.closed, broadcastInbox: () => this.broadcastInbox(), broadcast: uses.broadcast });
    this.stage = new PullRequestStage({ options, store: this.store, ledger: this.ledger, isClosed: this.isClosed, chainSet: uses.chainSet, pullRequestDue: this.pullRequestDue, workItems: this.workItems, commandEnvironment: () => this.commandEnvironment(), githubCli: (env, worktree, does) => this.githubCli(env, worktree, does), pullRequestBodyFile: (id) => this.pullRequestBodyFile(id), unreadOf: (id) => this.unreadOf(id), storeRead: (id, read, ofRuns) => this.storeRead(id, read, ofRuns), mergedMeanwhile: this.mergedMeanwhile, runs: this.runs, replaced: (id) => this.comments.replaced(id), bringUp: this.bringUp, waits: this.waits, writes: this.writes });
  }

  /** Whether the daemon closed (`PullRequestUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** How many times every watched pull request was made due at once (`PullRequestUses.pullRequestAsksNow`). */
  private get pullRequestAsks(): number {
    return this.pullRequestAsksNow();
  }

  /** The environment a broad gate's command, the person's `gh` and the push run with: the `gateEnv` option, or a pane's with the `PATH` of the person's interactive login shell, which is asked once in the daemon's life (`gate.ts#gateEnvironment`). */
  async commandEnvironment(): Promise<Record<string, string>> {
    return this.options.gateEnv ?? gateEnvironment(process.env, await (this.gatePath ??= loginPath(process.env)));
  }

  /** The person's `gh` for the repository of a folder, run with the environment given: the `gh` option, or the first `gh` on that environment's `PATH` as the folder reads it (`git-hooks.ts#pathAt`). It starts where `worktree-starts.ts#ghFolder` says, in the main checkout for a worktree. It throws, with the second half of a sentence that says what Owlery cannot do without it, where none stands there. */
  githubCli(env: Record<string, string>, worktree: string, does: "open the pull request" | "read the pull request" | "merge the pull request" | "list the issues" | "search the issues" | "read the issue" | "open the issue" | "read the repository a carry goes to" | DraftsDoes | PublishDraftDoes | "close the release" | SharedGitHubDoes | ReleasesDoes | "read the release's milestone" | "take the word on the release's number" | "propose the release" | "list the pull requests of the branch it pushes to"): GitHubCli {
    const found = this.options.gh ?? findOnPath("gh", pathAt(worktree, env));
    if (found === null) throw new Error(noGhSays(env.PATH, does));
    return { gh: typeof found === "string" ? [found] : found, env: ghEnvironment(env), cwd: worktree, limitMs: this.options.githubLimitMs ?? GITHUB_LIMIT_MS };
  }

  /** The person's `gh` in a folder of `ghFolder` as the watch asks it (`githubCli`), whose calls the daemon's close ends (`daemon.ts#Daemon.close`). */
  private watchCli(env: Record<string, string>, folder: string): GitHubCli {
    return { ...this.githubCli(env, folder, "read the pull request"), ended: this.ending.signal };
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
   * Arranges the watch's next turn, at the earliest time one of the followed pull requests (`watched`) or a
   * look for the pull requests of a repository's work items (`pull-request-find.ts#PullRequestFind.next`) or
   * a read of an archived work item's (`archived-pull-request.ts#ArchivedPullRequest.next`) is due, in place
   * of the turn arranged before, where no turn is under way. The turns read every followed pull request, and
   * make every look and every such read, that is due, whether or not a client is connected, and a daemon with
   * none of them arranges no turn. The daemon arranges a turn once it listens, so each followed pull request
   * is read from the daemon's start, before any client connects. A daemon that closed arranges none. Checks
   * that run, and a merge that comes without the person, keep the daemon for a time (`waits`), and nothing the watch does holds the Mac. The daemon
   * arranges it again each time it sends the lists (`daemon-clients.ts#ClientsSubject.broadcastInbox`), so a
   * work item that a change made while the daemon runs followed or looked for, such as one created on a
   * branch a person pushed, is read or looked for from that change. What waits for the next turn
   * (`turnWaits`) is settled once that turn has ended, and at once where no pull request is followed, whether
   * or not a look or an archived work item's read is due. The outputs of the failed checks a turn's reads owe
   * are read from the turn's end, or from the end of a read of an output, a few at once
   * (`daemon-check-output.ts#CheckOutputSubject.readOutputs`), and so are the comments reads the turn's reads
   * owe (`daemon-pull-request-comments.ts#PullRequestCommentsSubject.readOwed`); no turn and no wait waits
   * for either. As a turn starts, each work item it reads that owes a merge
   * (`pull-request-watch.ts#owesMerge`) takes a turn of its stored pull request's base (`merge-turns.ts`),
   * the one the daemon made first first (`mergeOrder`), and ends it once its read has ended, so of the merges
   * into one base owed in one turn the first made is asked first and the next reads the base's tip after it.
   */
  scheduleWatch(): void {
    if (this.closed || this.turn) return;
    this.runs.keepOpen(this.store.workItems());
    clearTimeout(this.watchTimer);
    this.watchTimer = undefined;
    const watched = this.watched();
    if (watched.length === 0) for (const end of this.turnWaits.splice(0)) end();
    const next = Math.min(this.find.next() ?? Infinity, this.archived.next() ?? Infinity, ...watched.map(({ item }) => this.pullRequestDue.get(item.id) ?? 0));
    if (next === Infinity) return;
    this.watchTimer = setTimeout(() => {
      this.watchTimer = undefined;
      if (this.closed) return;
      const waits = this.turnWaits.splice(0);
      const due = this.watched().filter(({ item }) => (this.pullRequestDue.get(item.id) ?? 0) <= Date.now());
      const turns = new Map<number, MergeTurn>();
      for (const { repository, item } of mergeOrder(due, ({ item }) => item.id)) {
        const base = item.pullRequest?.base;
        if (base !== undefined && owesMerge(item, this.watchReads)) turns.set(item.id, this.mergeTurns.take(repository.folder, base));
      }
      const reads = due.map((held) => this.readPullRequest(held, turns.get(held.item.id)).finally(() => (turns.get(held.item.id)?.end(), this.writes.over(held.item.id, "watch"))));
      const turn = Promise.all([this.find.look(), this.archived.read(), ...reads]).then((changed) => {
        if (changed.includes(true)) this.broadcastInbox();
        this.outputs.readOutputs();
        this.comments.readOwed();
      });
      this.turn = turn.finally(() => {
        this.turn = undefined;
        for (const end of waits) end();
        this.scheduleWatch();
      });
    }, Math.max(0, next - Date.now()));
  }

  /** Makes due now the followed pull request of each work item of the repository that owes a merge into `base`, as GitHub names it, and arranges the watch's next turn, which reads them and merges them in the order of any (`scheduleWatch`): the close of a release calls it once the release holds those merges no more (`release-hold.ts`), and a read that answers for a merge that held them (`merge-turns.ts#MergeTurns.answered`). */
  readBase(repositoryId: number, base: string): void {
    // One time for all of them, so one turn reads them, and a read under way leaves it standing (`readPullRequest`).
    const now = Date.now();
    for (const { repository, item } of this.watched()) if (repository.id === repositoryId && item.pullRequest?.base === base && owesMerge(item, this.watchReads)) this.pullRequestDue.set(item.id, now);
    this.scheduleWatch();
  }

  /**
   * Has the pull request of a work item read now, once Owlery committed a step
   * the person marked taken: that read sends the commit where nothing holds the
   * merge they gave Owlery (`mergeRead`). Where git alone already tells that
   * marks alone part the branch from it, the lists say so before that read has
   * its answer from GitHub (`PullRequest.marksUnsent`). A chain that runs sends
   * its branch itself, so nothing is done then, and the read after it judges.
   */
  async marksCommitted(workItemId: number): Promise<void> {
    const held = this.store.workItem(workItemId);
    const asked = held?.item.pullRequest;
    if (held === undefined || asked?.state !== "open" || !mergeChosen(held.item) || this.chains.has(workItemId)) return;
    const unsent = await this.follow.unsent(held, asked).catch(() => false);
    const now = this.store.workItem(workItemId)?.item.pullRequest;
    if (this.closed || now == null || this.chains.has(workItemId)) return;
    if (unsent && now.state === "open" && now.url === asked.url && now.head === asked.head) this.store.setWorkItem(workItemId, { pullRequest: { ...now, marksUnsent: true } });
    this.pullRequestDue.set(workItemId, Date.now());
    // The send of the lists arranges the watch's next turn.
    this.broadcastInbox();
  }

  /** The work items whose pull request the watch follows (`pull-request-watch.ts#watches`), whether or not a client is connected. */
  private watched(): Held[] {
    return this.store.workItems().filter(({ item }) => watches(item, this.watchReads));
  }

  /**
   * Reads a work item's open pull request again from GitHub, with one call
   * of the person's `gh` in the folder `ghFolder` gives (`github.ts#viewPullRequestUpdated`), and stores what it
   * gives with the commit the stage pushed, and with the state at GitHub's
   * head of the check that the work item's stored base, or the base the pull
   * request merges into, names in `Test runner`, both read again at each read
   * (`test-runner.ts#baseTestRunner`). Where GitHub's head is not that
   * commit, the read rewrites the body for it where it is a cleared head the
   * branch still stands at, and stores why where that rewrite did not go
   * (`pull-request-follow.ts#PullRequestFollow.follow`). Where the work item owes a merge
   * (`pull-request-watch.ts#owesMerge`), the read then merges it where
   * `chain/pull-request.ts#mergeOwed` owes the merge (`mergeRead`), and stores
   * why it did not where it did not. The workflow runs of the head then stand among the checks where they
   * count (`run-checks.ts#RunChecks.among`), at one call more where it asks for them, as once at the read that finds it merged. It stores with it the events of the
   * checks that failed at the head (`check-failures.ts#failuresAfter`),
   * removes the text of each event that no longer stands
   * (`daemon-check-output.ts#CheckOutputSubject.settleFailures`), and notes the outputs owed for the turn's end, and
   * the comments read where the `updatedAt` its call gave owes one
   * (`daemon-pull-request-comments.ts#commentsDue`). The
   * next read is due after `prPollMs` while a check runs, also beside one that
   * failed, once more after the last one ended (`watch-waits.ts#WatchWaits.soon`), while
   * GitHub's head is not the pushed commit, after a read that sent marks to it, or while no read has said what became of
   * a merge Owlery asked, and after `prRestPollMs`
   * otherwise (`waitAfter`). Where the call fails or its answer does not read, the stored
   * pull request keeps what the last read gave, its `failure` holds the
   * sentence that says why, and the next read is due as `waitAfter` gives it.
   * A read that failed so, or after which the merge could not be judged, is
   * counted, and once such reads have gone on for an hour the pull request
   * says so as a hold the person is told of (`failuresCounted`).
   * The bring-up counts such a call too (`BringUpSubject.onUnanswered`), and `held` may gain or lose its sentence on the base's turn there (`heldAfter`).
   * That wait counts from this read whether or not the read stores what it
   * gave, since it asked GitHub. A read that ends while the work item's chain runs stores nothing and sets no wait: where the run set none either, the turn at its end reads again a pull request the watch still follows. Where `ClientsSubject.readOutside` made every pull request
   * due while `gh` was asked, or a stage, or the press that opens a pull
   * request, stored the work item's pull request and set its next read
   * meanwhile, that time stands. A read of an output that stored meanwhile
   * (`daemon-check-output.ts`) changed the stored pull request in its events' outputs
   * alone, a hand to the crafter in its events' `taken` alone, and a comments
   * read or a set aside that stored meanwhile in its comment events alone, and the commit of a mark in `marksUnsent` alone, so
   * the read takes each output that read gave, each hand (`check-failures.ts#failuresKept`) and the comment
   * events stored, and stores. A work item that left the watch while `gh` was
   * asked, or whose pull request a stage, the press that opens a pull request
   * or the press of "Merge" stored meanwhile, keeps what it holds. It answers whether the stored pull request changed in more than
   * the time of its read, or the read ended what the daemon waited for. `turn` is the turn of its base the work item took as
   * the watch's turn started, which the merge takes (`mergeRead`).
   */
  private async readPullRequest(held: Held, turn: MergeTurn | undefined): Promise<boolean> {
    const { item } = held;
    const before = item.pullRequest;
    if (before === null) return false;
    const asks = this.pullRequestAsks;
    const due = this.pullRequestDue.get(item.id);
    const now = this.options.now ?? Date.now;
    let read: PullRequest;
    let wait: number;
    let owed: OwedOutputs = { events: [], clock: 0 };
    let updatedAt: string | null | undefined;
    let came: ReadCame = { is: "judged" };
    let sent: true | undefined;
    const learnt: MergeLearnt = {};
    try {
      const cli = this.watchCli(await this.commandEnvironment(), ghFolder(held));
      const { viewed, updatedAt: updated, runner } = await viewPullRequestUpdated(cli, before.url, (base) => baseTestRunner(item, base)).catch((error: unknown) => {
        this.bringUp.onUnanswered(item.id);
        throw error;
      });
      updatedAt = updated;
      // The answer ends the wait of the merges into the base where it stood on this pull request, so the watch reads those that waited now.
      const waited = this.mergeTurns.answered(before.url);
      if (waited !== null) this.readBase(held.repository.id, waited);
      // Why the merge was held, whose request for changes held it, which release held it, what GitHub says of the merge, whether that hold is the person's, when the hour of failed reads it says began, whether only a person's act ends it, why the body was not rewritten, the newest run of the check `inspection`, the state of the check that runs the suite, whether marks wait to be sent, and how often a workflow ran again at the head, are read again at each read, and stand only where this read gives them again. Whether the inspection succeeded is the merge's to read, and is not stored.
      const { held: _, changesHold: ____, releaseHold: ________, personHold: _________, recordHold: __________, mergeState: ___, rewriteFailure: _____, inspectionCheck: ______, testRunner: _______, heldForPerson: ___________, unreadSince: ____________, marksUnsent: _____________, attempts: ______________, ...kept } = before;
      const { inspected: __, ...shown } = viewed;
      read = { ...kept, ...shown, readAt: now(), failure: null };
      const followed = await this.follow.follow(held, read, cli);
      ({ read } = followed);
      const runs = this.runs.reader(cli, item.id);
      if (owesMerge(item, this.watchReads)) ({ read, came, sent } = await this.mergeRead(held, followed, viewed, runner, cli, turn, learnt, runs));
      const among = await runs.among(read);
      ({ read, owed } = this.outputs.judgeFailures(item.id, before.failedChecks, withAttempts(among.read, before), among.ofRuns));
      wait = this.waitAfter(item.id, sent === true || this.waits.soon(item.id, before, read) || read.head !== read.pushed);
    } catch (error) {
      read = { ...before, failure: failedLine(error) };
      came = { is: "failed", why: null, past: [] };
      wait = this.waitAfter(item.id, false);
    }
    if (this.closed) return false;
    read = this.bringUp.heldAfter(item.id, await this.failuresCounted(held, before, read, came));
    // The read asked GitHub, so its wait counts from it whether or not it stores, except where the work item's chain runs now: this read is dropped below, no turn reads the work item while its chain runs (`watched`), and the time it was due stands for the turn after the run. A hello or a `readLists` that came while gh was asked made the pull request due after this read began, and a stage, or the press that opens a pull request, set its next read where it stored one meanwhile, so either stands.
    if (asks === this.pullRequestAsks && this.pullRequestDue.get(item.id) === due && !this.chains.has(item.id)) this.pullRequestDue.set(item.id, Date.now() + wait);
    // A read of an output stores the pull request with that event's output and title alone changed (`daemon-check-output.ts`), a hand with its events' `taken` alone changed, and a comments read or a set aside with its comment events alone changed, and the commit of a mark with `marksUnsent` alone set (`marksCommitted`), which had the next read due at once, so the pull request this read began from is still the one stored where the two differ in nothing but their failed checks' outputs, titles and hands, their comment events and that field. Any other store replaced it: a stage's or the press that opens a pull request's, and the press of "Merge"'s, which sets the fields its own reads give.
    const current = this.watched().find((each) => each.item.id === item.id)?.item.pullRequest;
    const unread = ({ marksUnsent: _, ...pullRequest }: PullRequest): string => JSON.stringify(withComments(withFailures(pullRequest, (pullRequest.failedChecks ?? []).map(({ taken: _, title: __, ...event }) => ({ ...event, output: "unread" as const }))), []));
    if (current == null || unread(current) !== unread(before)) return false;
    read = withComments(withFailures(read, failuresKept(read.failedChecks ?? [], current.failedChecks)), current.comments ?? []);
    // The mark may have landed after this read judged the branch, so what its commit stored stands until the next read, unless this one sent it or GitHub's head moved.
    if (current.marksUnsent === true && before.marksUnsent !== true && sent !== true && read.state === "open" && read.head === current.head) read = { ...read, marksUnsent: true };
    this.store.setWorkItem(item.id, { pullRequest: read });
    const ended = this.waits.read(item.id, before, read);
    this.waits.judged(item.id, { judged: came.is === "judged", learnt, read, asked: this.mergeAsks.get(item.id)?.unread !== undefined });
    // The read above was asked before the marks went, so it is no read of the head they made.
    if (sent === true) this.waits.sent(item.id);
    this.outputs.settleFailures(item.id, read.failedChecks ?? [], owed);
    if (updatedAt !== undefined) this.comments.readStored(item.id, read, ghFolder(held), updatedAt);
    return ended || JSON.stringify({ ...read, readAt: 0 }) !== JSON.stringify({ ...before, readAt: 0 });
  }

  /**
   * The pull request to store after a read of the watch, with the failed reads
   * of its merge counted (H7 of #2016): a read that judged the merge ends the
   * count, one that did neither leaves it and keeps the hold `unread` where
   * it stands, and one that failed is counted, keeps the hold the line waits
   * on, and says that Owlery could not read the merge once the hour has passed
   * (`pull-request-watch.ts#withFailedRead`), or once that hold ended here,
   * which no read of GitHub has to say (`merge-holds.ts#endedHere`). A read
   * that ends while the work item's chain runs counts nothing, as it stores
   * nothing.
   */
  private async failuresCounted(held: Held, before: PullRequest, read: PullRequest, came: ReadCame): Promise<PullRequest> {
    const { item } = held;
    if (this.chains.has(item.id)) return read;
    if (came.is === "judged" || read.state !== "open" || !mergeChosen(item)) {
      this.readFailures.ended(item.id);
      return read;
    }
    if (came.is === "neither") return withNoJudgment(before, read);
    const stood = before.personHold === "unread" ? before.unreadSince : undefined;
    const now = Date.now();
    const counted = this.readFailures.failed(item.id, now, this.options.prRestPollMs ?? PR_REST_POLL_MS);
    const since = stood ?? counted;
    const past = came.past === "all" ? came.past : [...came.past, ...(await endedHere(before, hereReads(held, () => this.headOf(held), (recorded) => this.mergeStands(item, read.base ?? "", recorded).unread, () => this.bringUp.refused(item.id))))];
    return withFailedRead(before, read, { ...came, past }, since === null ? null : { since, now, cleared: stood !== undefined || (await this.clearedNow(held, before)) });
  }

  /**
   * Whether the inspection reads cleared at the branch's head, for a merge
   * whose reads fail: as the daemon last read the branch, which it reads again
   * where the branch moved since, as it does while no client is connected.
   * Where that gives no inspection, as where git fails for this read too, it is
   * whether GitHub's head is the one Owlery last sent with the body, which
   * carried a cleared one.
   */
  private async clearedNow(held: Held, before: PullRequest): Promise<boolean> {
    const { item } = held;
    const at = await this.headOf(held);
    const reading = this.branches.get(item.id);
    const inspection = reading !== undefined && (at === null || reading.head === at) ? reading.inspection : at === null ? null : await this.inspectionOf(item, at);
    return inspection === null ? before.head === before.pushed && (at === null || at === before.pushed) : inspection.state === "cleared";
  }

  /** How long the watch waits before it reads the work item's pull request again: the shorter wait where the read gave a reason to (`soon`), and while no read has said what became of a merge Owlery asked, and the rest wait otherwise. */
  private waitAfter(workItemId: number, soon: boolean): number {
    return soon || this.mergeAsks.get(workItemId)?.unread !== undefined ? (this.options.prPollMs ?? PR_POLL_MS) : (this.options.prRestPollMs ?? PR_REST_POLL_MS);
  }

  /**
   * Merges a pull request the watch just read (`viewed`, which `read` holds
   * as the store keeps it) where `chain/pull-request.ts#mergeOwed` owes the
   * merge, and gives the pull request to store. It reads from git the branch's
   * head, the work item's `routing.md` at that head and the inspection there
   * (`daemon-reads.ts#ReadsSubject.inspectionRead`, whose failure fails the read), and from GitHub the repository's default branch,
   * the merge methods it allows and the person's default (`github.ts#repositoryFacts`), only where that routing
   * delegates the merge, and gives `mergeOwed` beside it what the daemon
   * itself holds of the merge (`mergeStands`), read anew at each judgement, what the work
   * item's stored base and the pull request's base said of the check that
   * runs the suite at this read (`testRunner`), with the base the person chose, the work item's stored base
   * as GitHub names it
   * (`github.ts#pushTarget`), which git reads in the worktree only where the
   * person chose the merge. What it does with `mergeOwed`'s answer is
   * `pull-request-watch.ts#mergeTurn`'s.
   * Where the merge waits on the reads of GitHub, it waits for its turn
   * of the pull request's base (`merge-turns.ts`): `turn` where the work item
   * took one of that base as the watch's turn started, and one it takes
   * otherwise, which it ends once the merge has ended. In its turn it first
   * reads the pull request of another delegated merge into the base whose end
   * no read has said, where one stands, and where GitHub does not answer for
   * it, a merge owed otherwise is held for it with the sentence that names it,
   * and the branch is not brought up to the base
   * (`merge-turns.ts#MergeTurns.unreadInto`). It then reads of
   * GitHub what the merge takes (`merge-reads.ts#readForMerge`), and gives it to `mergeOwed`
   * again, so a work item a release holds, or one with a decision told
   * meanwhile, is not brought up to its base.
   * Where that holds the merge on the base's tip, the hold stored, and whether
   * it is the person's, is what the bring-up of the branch to its base gives in that turn
   * (`daemon-bring-up.ts#BringUpSubject.onTip`). The read tells the bring-up
   * what it found of the merge (`base-bring-up.ts#TurnRead`), for a turn of a
   * base the work item holds (`BringUpSubject.onRead`). The read cannot judge the
   * merge where the worktree's folder is gone, the clone holds no branch of the
   * work item's name or an error ends the reads of the clone, which the hold
   * then says. Where the head holds no one directory of the work item it holds
   * no inspection either, and `mergeOwed` says that, or what comes before it,
   * but where Owlery sent that pull request by a hotfix press alone, with no
   * inspection cleared (`merge-holds.ts#sentUncleared`), or its routing
   * waits for Owlery's own commit of the branch's new name.
   * A check GitHub does not list waits for the person only once it has stayed
   * unlisted (`UnlistedChecks`).
   * Where the routing at the head gives the merge to another party than the
   * person chose, the hold says so (`merge-waits.ts#routedElsewhereSays`). Where the merge is owed, it first tells what a stage
   * left that the daemon's end cut or whose commit still waits, and where that told something, or could
   * not, it asks no merge and holds why
   * (`cut-stage-files.ts#CutStageFilesSubject.beforeMerge`). It then asks the
   * merge with the last look in the worktree's turn (`merge-ask.ts#askMerge`), which
   * judges the merge a last time with nothing awaited after it: a work item
   * that waits (`mergeWaits`) says what it waits for, and any other hold says why. Once that call of the merge has ended, whatever it
   * answered, it reads the pull request again in the same turn of the base,
   * and that read says what became of the merge (`merge-end.ts#mergeBecame`):
   * it gives the pull request merged or closed as that read gave it, or, where
   * it is still open, the hold that says so, with `personHold` where the call
   * did not end with 0 and the head is still the one it named. Where that read fails, the hold says that Owlery does
   * not know, and the next read of the pull request that answers judges how
   * the call ended, before any merge is asked again (`askBefore`). Where the base moved, or its read or the one of
   * the merge's message (`merge-message.ts`) failed, the pull request given holds that read's sentence in `held`, and where the act
   * asked no merge none is
   * noted as asked, so the next read of the watch judges it again. A merge asked once at a head with the checks GitHub
   * listed that left the pull request open is not asked again until the head or
   * the checks change (`mergeAsks`, or what the store says of it after the
   * daemon started again, `pull-request-watch.ts#tookBefore`). Where GitHub took
   * that merge, each later read asks whether GitHub still has it in hand
   * (`merge-queue.ts`), and one it let go is the person's. The pull request given holds in
   * `held` why the merge was not owed, or what became of the call that left it open,
   * or that the worktree's folder is gone, before any read of git, or that no
   * merge was asked since something was under way in the worktree, the head
   * moved or the merge waits (`merge-waits.ts#askedNoneSays`),
   * and holds none where the person gave Owlery no merge; and
   * in `changesHold` whose request for changes held it, only where one did,
   * in `releaseHold` the version of the release that held it, only where one did, and
   * in `personHold` which hold the line waits for the person on (`PersonHold`), only where one is, and in `recordHold` what the lists need to say such a hold anew; and
   * `heldForPerson` where only a person's act ends the hold (`PullRequest.heldForPerson`), what a cut stage left and the folder that is gone among them. A read of git that
   * fails is logged, and the pull request is not merged and says why. Beside the
   * pull request it gives how the read ended for the merge
   * (`pull-request-watch.ts#ReadCame`), which `failuresCounted` counts, and
   * `learnt` holds what the read found before it ended (`MergeLearnt`).
   */
  private async mergeRead({ repository, item }: Held, { read: followed, listed }: Followed, viewed: Viewed, testRunner: BaseTestRunner, cli: GitHubCli, turn: MergeTurn | undefined, learnt: MergeLearnt, runs: RunChecks): Promise<MergeRead> {
    let read = followed;
    if (viewed.state !== "open") return judgedAs(read);
    const chosen = mergeChosen(item);
    // The sentence stands under a draft, one no inspection cleared and one whose branch is gone too, so it says whose the merge is and not that the pull request can merge.
    if (!existsSync(item.worktree)) {
      await this.bringUp.onRead(item.id, { given: false });
      return judgedAs(withHold(read, { why: "The folder of the work item's worktree is gone, where Owlery reads the work item's records, so Owlery does not merge the pull request. Merging it on GitHub is left to you.", ...(chosen ? { personHold: "folder" as const } : {}), heldForPerson: true }));
    }
    if (item.branch === null) return judgedAs(chosen ? withHold(read, { why: branchGoneSays(null), personHold: "branch", heldForPerson: true }) : read);
    const stored = item.pullRequest;
    let head: string | null = null;
    let given: Omit<MergeAsked, keyof MergeStands | "reads">;
    let recorded: HeadRecord | null;
    let owed: MergeOwed;
    try {
      head = await this.headOf({ repository, item });
      if (head === null) {
        await this.bringUp.onRead(item.id, { given: false });
        if (!chosen) return judgedAs(read);
        if (!(await branchGone(repository.folder, item.branch))) throw new Error(`git gave no commit for the branch ${item.branch}`);
        // A name the store took on while git answered is another branch's, which the next read asks for.
        return this.store.workItem(item.id)?.item.branch === item.branch ? judgedAs(withHold(read, { why: branchGoneSays(item.branch), ...(standsStill(this.workItems.whatRuns(item), item.chain) ? { personHold: "branch", heldForPerson: true } : {}) })) : askedNone(read, askedNoneSays("moved"));
      }
      const asked = { repo: repository.folder, branch: item.branch };
      recorded = await headRecord(asked, head);
      // A head with no one directory of the work item holds no routing and no inspection, so the merge the person chose is judged as their choice has it, and `mergeOwed` says what it waits for first.
      const rows = recorded !== null ? routeRows(recorded.routing ?? "") : chosen ? { merge: "Owlery" as const, destination: OPEN_PULL_REQUEST, inspection: null } : null;
      // The inspection is the one the merge's own commit holds, whatever the worktree still names.
      const place = recorded === null ? null : { folder: item.worktree, directory: join(item.worktree, recorded.directory) };
      // The routing at the head names another party: nothing was asked of Owlery where the person did not choose the merge, and otherwise that file is to be put right, unless a change of the route waits for the commit that does.
      if (rows?.merge !== "Owlery") {
        await this.bringUp.onRead(item.id, { given: false });
        if (!chosen) return judgedAs(read);
        const wait = this.mergeWaits(item.id);
        if (wait !== null) return askedNone(read, askedNoneSays(wait));
        const cleared = (await this.inspectionRead(item, head, place))?.state === "cleared";
        return judgedAs(withHold(read, { why: routedElsewhereSays(rows), ...(cleared ? { personHold: "record" as const } : { heldForPerson: true as const }) }));
      }
      // A head that no cleared inspection was sent from has lost no records of one, so the merge waits for an inspection there and not for its records, and so does one whose branch's new name Owlery itself commits.
      const unplaced = recorded === null && !(await this.word.nameWaits({ repository, item })) && !(await sentUncleared({ repository, item }, item.branch, read, (commit, at) => this.inspectionRead(item, commit, at))) ? { unplaced: headUnplacedSays(item.branch, await directoriesAtHead(asked, head)) } : {};
      let factsUnread: string | undefined;
      const [inspection, facts, target] = await Promise.all([this.inspectionRead(item, head, place), repositoryFacts(cli).catch((error: unknown) => ((factsUnread = failedLine(error)), null)), chosen ? pushTarget(item.worktree, item.baseBranch).then(({ base }) => ({ chosenBase: base }), unnamedBase) : { chosenBase: null }]);
      // Git throws at a commit the clone does not hold, which is one made elsewhere.
      const ahead = viewed.head === head || (await holdsCommit(repository.folder, head, viewed.head).catch(() => false));
      const unsent = viewed.head !== head && ahead && recorded !== null && (await marksAlone(repository.folder, recorded.directory, viewed.head, head));
      if (unsent && chosen && target.chosenBase === viewed.base) read = { ...read, marksUnsent: true };
      // One Owlery pushed and GitHub still lists at the older head waits for GitHub, as any push does.
      const marks = unsent && head !== read.pushed;
      const uninspected = recorded !== null && rows.inspection === "none" && inspection?.state !== "cleared" && (await this.reviewedAt(item, head, place));
      given = { merge: rows.merge, destination: rows.destination, ...target, pullRequest: viewed, head, ...unplaced, ahead, marks, uninspected, several: severalOpen(listed, stored), bodyRefused: read.heldForPerson === true, pushed: read.pushed, inspection, testRunner, facts, ...(factsUnread === undefined ? {} : { factsUnread }) };
      owed = mergeOwed({ ...given, ...this.mergeStands(item, viewed.base, recorded), reads: null });
    } catch (error) {
      console.error(`the merge of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      await this.bringUp.onRead(item.id, { given: false });
      if (stored?.marksUnsent === true && stored.url === read.url && stored.head === viewed.head && head !== viewed.head) read = { ...read, marksUnsent: true };
      return chosen ? failedAs(read, { why: `Owlery could not read the clone for the merge, so it does not merge the pull request: ${failedLine(error)}.` }, head === null ? ["folder"] : endedBefore({ oneHead: head === viewed.head, listed, facts: false, read: false })) : judgedAs(read);
    }
    const gives = given.destination === OPEN_PULL_REQUEST && chosen && given.chosenBase === viewed.base;
    const cleared = given.inspection?.state === "cleared";
    if (gives && cleared) learnt.given = true;
    // The turn of a base reads the checks as the lists say them, the head's workflow runs among them.
    const found = async (): Promise<TurnRead> => (gives ? { given: true, cleared, checks: (await runs.among(viewed)).read.checks } : { given: false });
    // The daemon's own reading of the branch, which the wait for the merge and the lists read, can be older than this one, as where the base's move lapsed the inspection at the same head while no window was open. Each read of the watch asks for one at most, and none once the two agree.
    if (given.inspection?.state !== "cleared" && this.branches.get(item.id)?.inspection?.state === "cleared") this.readBranchAnew(item.id);
    const ghRead: GhRead = (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd);
    const at = { head: viewed.head, unended: () => readRunUnended(ghRead, viewed.head) };
    const past = [...(given.uninspected ? [] : ["route" as const]), ...endedBefore({ oneHead: head === viewed.head, listed, facts: given.facts !== null, read: owed.owed !== false })];
    // What a hold of the merge leaves to store, a read of GitHub or of git that failed among them, with the holds `ended` before that.
    const heldBy = async ({ why, readFailed, unlisted, running, ...hold }: { why: string | null; readFailed?: true; unlisted?: string; running?: true } & Omit<Parameters<typeof withHold>[1], "why">, ended: Parameters<typeof failedAs>[2] = past): Promise<MergeRead> => {
      if (why === null) return judgedAs(read);
      if (unlisted !== undefined) learnt.unlisted = true;
      const before = stored?.url === read.url && stored.personHold === "check" && stored.head === viewed.head ? (stored.held ?? null) : null;
      const approval = running === true || unlisted !== undefined ? await this.approvals.waits(item.id, ghRead, viewed.head, unlisted === undefined ? asksAt(viewed.head, viewed) : null, before) : null;
      if (approval !== null) return judgedAs(withHold(read, { why: approval, personHold: "check", heldForPerson: true }));
      const stood = before?.startsWith(why) === true;
      const waits = unlisted === undefined ? false : await this.unlisted.waits(item.id, { head: viewed.head, check: unlisted, stood, now: Date.now(), restMs: this.options.prRestPollMs ?? PR_REST_POLL_MS, unended: () => runUnended(ghRead, viewed.head) });
      if (readFailed === true || waits === null) return failedAs(read, { why, ...hold }, ended);
      return judgedAs(withHold(read, { why, ...hold, ...(waits ? { personHold: "check" as const } : {}) }));
    };
    if (owed.owed === "send" && recorded !== null) {
      await this.bringUp.onRead(item.id, await found());
      const { directory } = recorded;
      // The marks may be an agent's own, committed beside what Owlery has still to give back or to tell.
      const untold = await this.cutFiles.beforeTaking({ repository, item }, SENDS_MARKS);
      if (untold !== null) return judgedAs(withHold(read, { why: untold, heldForPerson: true }));
      const end = await this.follow.send({ repository, item }, { read, head, directory, branch: item.branch, cli, testRunner, still: standsStill(this.workItems.whatRuns(item), item.chain), inTheWay: () => {
        const wait = this.closed ? { nothingStarts: "the daemon closed" } : this.mergeWaits(item.id);
        if (wait !== null) return { wait };
        const last = mergeOwed({ ...given, ...this.mergeStands(item, viewed.base, recorded), reads: null });
        return last.owed === "send" ? null : last;
      } });
      if ("by" in end) return end.by === "busy" ? askedNone(read, askedNoneSays("busy")) : end.by === "moved" ? judgedAs(withHold(read, { why: askedNoneSays("moved") })) : "wait" in end.by ? askedNone(read, askedNoneSays(end.by.wait)) : end.by.owed === false ? heldBy(end.by) : judgedAs(read);
      if (!end.sent) return judgedAs(end.read);
      // The marks start the checks anew, so the work item takes its base's turn for them, as after the stage.
      await this.bringUp.onStage({ repository, item }, { merge: given.merge, destination: given.destination });
      return { ...judgedAs(end.read), sent: true };
    }
    const earlier = this.askBefore(item.id, viewed) ?? tookBefore(stored, viewed) ?? undefined;
    const inQueue = owed.owed === false ? { ask: earlier, unread: false } : await askInQueue(earlier, asksAt(head, viewed), () => readQueue(ghRead, viewed.url, viewed.number));
    if (inQueue.ask !== undefined) this.mergeAsks.set(item.id, inQueue.ask);
    const asked = mergeTurn(owed, head, viewed, inQueue.ask);
    if ("holds" in asked) {
      await this.bringUp.onRead(item.id, await found(), at);
      const left = await heldBy({ ...asked, why: asked.holds });
      // A read of the queue that failed says nothing of the merge, so it neither counts as one that judged it nor as one that failed.
      return inQueue.unread ? { ...left, came: { is: "neither" } } : left;
    }
    // A turn of another base, as where the pull request's base changed on GitHub since the store, holds no merge of this one.
    const mine = turn?.base === viewed.base ? turn : this.mergeTurns.take(repository.folder, viewed.base);
    if (mine !== turn) turn?.end();
    try {
      await mine.ready;
      const unread = await this.mergeTurns.unreadInto(repository.folder, viewed.base, (url) => viewPullRequest(cli, url));
      const waits = unread === null ? null : unreadSays(viewed.base, unread);
      // `mergeOwed` answers `read` only where `repositoryFacts` gave the facts.
      const reads = await readForMerge(ghRead, viewed, head, (given.facts as RepositoryFacts).methods, runs);
      const judged = (): MergeOwed => mergeOwed({ ...given, ...this.mergeStands(item, viewed.base, recorded), reads });
      const owing = judged();
      const ended = [...past, ...readsEnded(reads, owing.owed === false && owing.tip === undefined && owing.unlisted !== undefined)];
      // In this turn of the base, so a holder held on the tip again takes back at its bring-up a turn this read frees before another work item's read of the base.
      await this.bringUp.onRead(item.id, await found(), owing.owed === false && owing.tip === true ? null : at);
      // A hold on the base's tip asks the bring-up of the branch to its base, in this turn of the base.
      if (owing.owed === false && owing.tip === true) {
        const { held, merges: _, ...hold } = await this.bringUp.onTip({ repository, item }, head, viewed.base, owing.why, waits);
        return heldBy({ why: held, ...hold }, ended);
      }
      if (owing.owed === false) return heldBy(owing, ended);
      if (owing.owed !== true) return judgedAs(read);
      if (waits !== null) return judgedAs(withHold(read, { why: `${waits} ${PRESS_ASKS}` }));
      // What a cut stage left, or one whose commit still waits, is told before the merge is asked, which then waits for the person's read of it and for an inspection of the head its commit made.
      const untold = await this.cutFiles.beforeMerge({ repository, item });
      if (untold !== null) return judgedAs(withHold(read, { why: untold, heldForPerson: true }));
      const end = await askMerge({ inFreeWorktree: (worktree, act) => this.word.inFreeWorktree(worktree, act), worktree: item.worktree, folder: repository.folder, branch: item.branch, cli, url: viewed.url, base: viewed.base, head, method: owing.method, inTheWay: () => {
        const wait = this.mergeWaits(item.id);
        if (wait !== null) return { wait };
        const last = judged();
        return last.owed === true ? null : last;
      }, begins: () => {
        const nothingStarts = this.writes.begins(item.id, "watch", { is: "merge", number: viewed.number, base: viewed.base });
        return nothingStarts === null ? null : { wait: { nothingStarts } };
      } });
      if (end.is === "unread" || end.is === "base") return end.is === "unread" ? failedAs(read, { why: end.why }, "all") : judgedAs(withHold(read, { why: `${end.why} It judges the merge again at its next read.` }));
      if (end.is === "in-the-way") return "wait" in end.by ? askedNone(read, askedNoneSays(end.by.wait)) : end.by.owed === false ? heldBy(end.by) : judgedAs(read);
      // The worktree is busy or the head moved: no merge was asked, so the next read judges again.
      if (end.is === "busy") return askedNone(read, askedNoneSays("busy"));
      if (end.is === "moved") return judgedAs(withHold(read, { why: askedNoneSays("moved") }));
      // The daemon's close ended the call or comes before the read after it: nothing is stored of the merge, and the next daemon reads the pull request before any call.
      if (this.closed) return judgedAs(read);
      const call = { head, base: viewed.base, required: reads.method.why === null ? (reads.method.required ?? []) : [], failed: end.is === "refused" ? failedLine(end.error) : null };
      const became = await mergeBecame(() => viewPullRequest(cli, viewed.url), call, WATCH_ASKS_AGAIN);
      if (became.is === "merged" || became.is === "closed") {
        this.mergeAsks.delete(item.id);
        const { inspected: _, ...after } = became.after;
        return judgedAs({ ...read, ...after });
      }
      const { held, personHold, took } = became;
      this.mergeAsks.set(item.id, { asked: asked.reads, held, ...(personHold === undefined ? {} : { personHold }), ...(took === undefined ? {} : { took }), ...(became.is === "unread" ? { unread: call } : {}) });
      if (became.is === "unread") {
        this.mergeTurns.leaveUnread(repository.folder, viewed.base, { url: viewed.url, of: `the work item "${item.title}"`, stands: () => unreadStands(this.store.workItem(item.id)?.item, viewed.url) });
        this.bringUp.onUnread(repository.folder, viewed.base, item.id);
      }
      const hold = withHold(read, { why: held, ...(personHold === undefined ? {} : { personHold }) });
      return became.is === "unread" ? { read: hold, came: { is: "failed", why: held, past: "all" } } : judgedAs(hold);
    } finally {
      mine.end();
    }
  }

  /**
   * What the daemon itself holds of a delegated merge into `base`, as it stands
   * when this is asked: whether the person chose the merge, the branches the
   * person merges, the hold of a release, whether the work item stands still
   * (`merge-holds.ts#standsStill`), and the heavy decisions the person has
   * not read (`heavy-reads.ts`), the reversals that no commit holds or no fix
   * pass has answered, the steps left and the lines of the record that were not read, for which it reads the worktree's record again beside
   * the record at the head, in the `directory` it stands in there. Each can change in any wait, and none
   * of them moves the head, so `mergeRead` takes them here for every judgement
   * of the merge and keeps none of them, and the last judgement comes right
   * before the call. What it takes once beside them stands at the head it
   * names to GitHub, or is what GitHub answered.
   */
  private mergeStands(asked: Held["item"], base: string, recorded: HeadRecord | null): MergeStands {
    const held = this.store.workItem(asked.id);
    // A work item the store holds no more is delegated by nobody.
    if (held === undefined) return { chosen: false, personMerges: [], releaseHold: null, still: false, unread: { heavy: 0, steps: 0, refused: [] } };
    const { repository, item } = held;
    if (this.record.readRecord(held)) {
      this.record.flushTimes();
      this.broadcastInbox();
    }
    const read = this.recordsRead.get(item.id);
    const text = this.word.recordText(held);
    const branch = item.branch ?? asked.branch ?? "";
    const path = recorded === null ? RECORD_FILE : `${recorded.directory}/${RECORD_FILE}`;
    const unreadable = recorded !== null && "cannotRead" in recorded.record ? recorded.record.cannotRead : null;
    // Beside a head whose record was not read, the worktree's own is counted alone, so nothing of it stands as owed to that commit.
    const committed = recorded !== null && "text" in recorded.record ? recorded.record.text : text;
    const counted = unreadBeforeMerge({ read: read && { decisions: this.heavyReads.marked(item.id, read.decisions), steps: read.steps, unread: read.unread }, committed, text, branch, path, holds: (decision) => this.heavyReads.holds(item.id, decision) });
    // The directory can go, or a second one come, in any wait too. What it held is then no record with nothing in it.
    const apart = (recorded === null ? null : this.unplacedOf(item, branch, recorded.directory)) ?? (unreadable === null ? undefined : headUnreadSays({ branch, path, file: fileHere(text, counted.refused.length > 0) }, unreadable));
    const unread = apart === undefined ? counted : { ...counted, apart };
    return { chosen: mergeChosen(item), personMerges: this.repositories.personMergesOf(repository.folder), releaseHold: this.releaseHold(repository.id, base), still: standsStill(this.workItems.whatRuns(item), item.chain), unread };
  }

  /** Why the merge is held where the worktree's one directory that names the branch is not `directory`, the head's (`says.ts#recordUnplacedSays`), or null where it is. */
  private unplacedOf(item: Held["item"], branch: string, directory: string): string | null {
    const naming = workItemDirectories(item.worktree, item.branch).map((each) => placePath({ folder: item.worktree, directory: each }));
    if (naming.length === 1 && naming[0] === directory) return null;
    const root = directory.slice(0, directory.indexOf("/"));
    // Where the root's own README is missing or is not a root's, no folder under it is read, whatever its routing names.
    const [folder, file] = rootOf(item.worktree) === null ? [root, `${root}/README.md`] : [directory, `${directory}/${ROUTING_FILE}`];
    const lost = naming.includes(directory) ? null : existsSync(join(item.worktree, folder)) ? file : folder;
    return recordUnplacedSays({ branch, directory, lost, others: naming.filter((each) => each !== directory) });
  }

  /** Which heavy decisions of the work item the person has not read, for the body of its pull request, or null where the person did not give Owlery its merge. */
  unreadOf(workItemId: number): ((decision: HeavyRead) => boolean) | null {
    const item = this.store.workItem(workItemId)?.item;
    return item !== undefined && mergeChosen(item) ? (decision) => !this.heavyReads.holds(workItemId, decision) : null;
  }

  /** What a delegated merge waits for now (`merge-waits.ts#mergeWait`), or null: its chain runs, nothing starts in the work item, as once it is archived or a person asked for its delete (`work-item-writes.ts#WorkItemWrites.held`), or a change of its route waits for its commit. The store may hold no open pull request of it yet, as at the read that adopts one the look found (`adopt`). */
  private mergeWaits(workItemId: number): MergeWait | null {
    const item = this.store.workItem(workItemId)?.item;
    return mergeWait({ chainRuns: this.chains.has(workItemId), whyNoRun: item === undefined ? "the work item is gone" : this.writes.held(workItemId), routeChange: item !== undefined && item.routeChange !== null });
  }

  /** The merge the watch asked of the work item before, judged now by the read `viewed`, which found the pull request open, where no read had answered since its call (`merge-end.ts#openAfter`), or undefined where it asked none. */
  private askBefore(workItemId: number, viewed: Viewed): MergeAsk | undefined {
    const ask = this.mergeAsks.get(workItemId);
    if (ask?.unread === undefined) return ask;
    const judged: MergeAsk = { asked: ask.asked, ...openAfter(ask.unread, viewed, WATCH_ASKS_AGAIN) };
    this.mergeAsks.set(workItemId, judged);
    return judged;
  }

  /**
   * Reads and stores the open pull request at the address that the look
   * found for a work item that is not archived (`pull-request-find.ts#PullRequestFind`), as one a
   * person opened outside Owlery or a pane's session opened: the watch reads
   * it (`github.ts#viewPullRequestUpdated`), merges it where the work item owes a
   * merge (`pull-request-watch.ts#owesMerge`) and `mergeRead` merges it, and
   * stores it (`storeRead`) with the commit pushed as the empty string until
   * `PullRequestFollow.follow` has written the inspection cleared at its head into the body,
   * which it does before the merge is asked, or `PullRequestFollow.send` has
   * pushed marks of steps taken with the body written for them, and then with that head, or
   * with why that write did not go where it was owed, in place of a
   * closed one the work item stored: an event for each check failed at that
   * head, each keeping what the closed one's event of the same check at the
   * same head held where the look found it again at its address, as one the
   * person reopened on GitHub, and each of the closed one's events that does
   * not stand losing its text, and owes the comments read of it where
   * `commentsDue` owes one. The watch then
   * follows it, and its next read is
   * due after `prPollMs` while a check of it runs, GitHub's head is not
   * the commit pushed or this read sent marks, and after `prRestPollMs` otherwise. Where a call fails, which the log says, nothing
   * is stored. A work item that left the look while `gh` was asked
   * (`pull-request-find.ts#lookedFor`), as one archived meanwhile, one whose chain
   * started or one that stored an open pull request meanwhile, keeps what it
   * holds. It answers whether a pull request was stored.
   */
  private async adopt(held: Held, url: string): Promise<boolean> {
    const { item } = held;
    const asks = this.pullRequestAsks;
    const now = this.options.now ?? Date.now;
    let found: PullRequest;
    let updatedAt: string | null;
    let soon = false;
    let ofRuns: readonly PullRequestCheck[] = [];
    try {
      const cli = this.watchCli(await this.commandEnvironment(), ghFolder(held));
      const { viewed, updatedAt: updated, runner } = await viewPullRequestUpdated(cli, url, (base) => baseTestRunner(item, base));
      updatedAt = updated;
      const { inspected: _, ...shown } = viewed;
      found = { ...shown, pushed: "", readAt: now(), failure: null };
      const followed = await this.follow.follow(held, found, cli);
      found = followed.read;
      const runs = this.runs.reader(cli, item.id);
      if (owesMerge(item, this.watchReads)) {
        const { read, came, sent } = await this.mergeRead(held, followed, viewed, runner, cli, undefined, {}, runs);
        soon = sent === true;
        found = await this.failuresCounted(held, found, read, came);
      }
      ({ read: found, ofRuns } = await runs.among(found));
    } catch (error) {
      console.error(`the pull request of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
    const current = this.store.workItem(item.id)?.item;
    if (this.closed || current === undefined || !lookedFor(current, this.watchReads.chainRuns)) return false;
    const wait = this.waitAfter(item.id, soon || checksRun(found) || found.head !== found.pushed);
    // A hello or a `readLists` that came while gh was asked made every followed pull request due, so this one stays due.
    if (asks === this.pullRequestAsks) this.pullRequestDue.set(item.id, Date.now() + wait);
    // A closed pull request the person reopened on GitHub is listed at its own address and is the same pull request, so its events stand with their `since`, their output and their `taken`, as the stage and the press carry them (`storeRead`).
    found = this.storeRead(item.id, found, ofRuns);
    if (soon) this.waits.sent(item.id);
    // A pull request found owes its comments read as at a first read where this daemon made no comments read of the work item, or made its last one of another address, and otherwise where its `updatedAt` moved (`daemon-pull-request-comments.ts#commentsDue`).
    this.comments.readStored(item.id, found, ghFolder(held), updatedAt);
    return true;
  }

  /**
   * Stores a pull request a place newly read for a work item, the chain's
   * pull request stage, the look's adoption (`adopt`), a person's open press and a read
   * that finds a merge, of the stored pull request or of one the work item stored nothing of (`merged-meanwhile.ts`), alike, and answers what it stored. The read carries no event of the daemon's own.
   * Where the pull request the work item stores at that moment, after `gh`
   * answered, is at the read's address, it is the same pull request: its
   * comment events stand as they were (`comment-events.ts#commentsCarried`),
   * and its failed-check events, which `check-failures.ts#failuresCarried`
   * gives, are judged against the read as a watch's read judges them
   * (`check-failures.ts#failuresAfter`), so the same run of a check failed at
   * the same head keeps its `since`, its `output` and its `taken`. At another
   * address, or with nothing stored, each check failed at the head is a new
   * event. How often GitHub ran a workflow again stands as `workflow-attempts.ts#withAttempts`
   * has it. It then removes the text of each event that does not stand and notes each output owed (`daemon-check-output.ts#CheckOutputSubject.settleFailures`).
   */
  storeRead(workItemId: number, read: PullRequest, ofRuns: readonly PullRequestCheck[] = []): PullRequest {
    const stored = this.store.workItem(workItemId)?.item.pullRequest;
    const { read: judged, owed } = this.outputs.judgeFailures(workItemId, failuresCarried(stored, read.url), read, ofRuns);
    const pullRequest = withAttempts({ ...judged, ...commentsCarried(stored, read.url) }, stored);
    this.store.setWorkItem(workItemId, { pullRequest });
    this.outputs.settleFailures(workItemId, pullRequest.failedChecks ?? [], owed);
    return pullRequest;
  }

  /** What the daemon's close waits for (`daemon.ts#Daemon.close`): the watch's turn under way, each read of an output under way and each comments read under way, whose calls of `gh` the close ends, or nothing where none is. */
  get watching(): Promise<unknown> | undefined {
    const under = [this.turn, ...this.outputs.reading, this.comments.reading].filter((read) => read !== undefined);
    return under.length === 0 ? undefined : Promise.all(under);
  }

  /** The answer to a client's `readCheckOutput` (`daemon-check-output.ts#CheckOutputSubject.answer`). */
  answerCheckOutput(message: Extract<ClientMessage, { type: "readCheckOutput" }>): ServerMessage {
    return this.outputs.answer(message);
  }

  /** What the daemon holds of the failure of a check the batch `batch` of the work item handed at the head given, which the pass of that batch's prompt carries (`daemon-check-output.ts#CheckOutputSubject.handed`). */
  handedFailure(workItemId: number, check: { name: string; head: string }, batch: number): HandedFailure {
    return this.outputs.handed(workItemId, check, batch);
  }

  /** The answer to a client's `readPullRequestComments` (`daemon-pull-request-comments.ts#PullRequestCommentsSubject.answerTexts`). */
  answerComments(message: Extract<ClientMessage, { type: "readPullRequestComments" }>): ServerMessage {
    return this.comments.answerTexts(message);
  }

  /** The text kept of a comment event of a work item's pull request, or null (`daemon-pull-request-comments.ts#PullRequestCommentsSubject.textOf`), which a hand of the event to the crafter quotes. */
  commentText(workItemId: number, event: Parameters<PullRequestCommentsSubject["textOf"]>[1]): ReturnType<PullRequestCommentsSubject["textOf"]> {
    return this.comments.textOf(workItemId, event);
  }

  /** A client's `setAsidePullRequestComments` (`daemon-pull-request-comments.ts#PullRequestCommentsSubject.setAsideComments`), which gives the answer to send. */
  setAsideComments(message: Extract<ClientMessage, { type: "setAsidePullRequestComments" }>): ServerMessage {
    return this.comments.setAsideComments(message);
  }

  /** Removes every text kept of a work item's failed checks and comment events, its tries, what the watch waits for of it and what this daemon holds of its comments reads: where it leaves the lists, or its id is given to a new one. */
  dropTexts(workItemId: number): void {
    this.outputs.drop(workItemId);
    this.comments.drop(workItemId);
    this.readFailures.ended(workItemId);
    this.unlisted.drop(workItemId);
    this.approvals.drop(workItemId);
    this.follow.drop(workItemId);
    this.waits.drop(workItemId);
  }
}
