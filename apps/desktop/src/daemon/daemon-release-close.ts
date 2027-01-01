// The daemon's subject that reads and runs each release's close (issue #1107,
// `frame/design.md` *Scope* items 1 to 4, A1 to A16): once a release that
// reads `open` owes its close (`release-close.ts#closeOwed`), it opens or
// takes the release's pull request into the default branch and moves the
// release to `closing`; where the person gave Owlery the release's merge, it
// merges that pull request once the close, read again, is still owed and
// `release-close.ts#closeMergeOwed` owes the merge, in
// its turn of the merges into that base and after it read the pull request's
// base again (`release-merge.ts#delegatedMerge`), and tags the merge
// commit (`release-close-github.ts#tagRelease`); and it moves the release to
// `closed` once the pull request reads merged and the remote holds the tag on
// its merge commit, whoever merged and tagged. Each step holds where it is
// already done, so a read that a failure or the daemon's end cut goes on at
// the next read. Where the daemon's options turn it on, a read of a release
// that reads `open` first has the release take its number
// (`daemon-release-number.ts#ReleaseNumberSubject.step`, issue #1673), before
// it reads the settle, and the close waits while the orchestrator judges it;
// where the release waits for the person's word on the number
// (`protocol-release.ts#waitsForWord`, issue #1699's W1: one whose merge the
// person kept and whose number no daemon of release 0.15.0 took, issue
// #1777's H3), the close then waits for it, before the settle and the release's pull request; and a read
// of a release that took another number than its planned one and waits for
// no such word, open or closing, first renames its milestone on GitHub
// (`daemon-release-number.ts#ReleaseNumberSubject.rename`), which holds
// nothing of the close where it fails.
// The close's steps run no settle: where the repository's
// setting asks for it, the same read starts the release's settle
// (`daemon-release-settle.ts#startSettle`, issue #239) and merges the
// settle's pull request where the person gave Owlery the release's merge
// (#1107's `frame/design.md` H3), and the close goes on once the release's
// branch reads settled, whoever settled it, each file the key `Version files`
// names there holding the release's number among it (#1698's H5). What it found
// is kept in the release's close
// (`releases.ts#ReleaseStore.setClose`), and every client is sent the lists
// where that changed.
//
// While a release closes, no merge a person gave Owlery goes into its branch
// (issue #1739, `release-hold.ts`): the reads here begin the release's hold on
// those merges before its settle starts or merges, and at the latest before
// its pull request is opened or taken, lift it where the release's own pull
// request was closed without a merge, where the settle's for the tip was and
// the close waits for something that settle would bring, or where no work
// item of the release is left to close with, and have the pull requests that
// waited read at once when it ends (`keep`). Which of the two pull requests lifted it is kept
// with the release, so a daemon that starts again lets the hold stay lifted as
// the one before it did. While the hold stands, each reading of whether
// the close is owed leaves out the work items it keeps back and their pull
// requests (`release-hold.ts#heldBack`), since each of the two would
// otherwise wait for the other.
//
// Which work items the closes wait for is told here too (`waitedFor`), so the
// look for a repository's pull requests finds the merge of one whose branch
// left no sign of a push (#2013).
//
// It reads each release that reads `open` or `closing` at the daemon's start
// (`start`), after the store records a merge of one of a release's work items
// (`storeChanged`, which the lists' send calls), and every
// `RELEASE_CLOSE_EVERY_MS`, whether or not a window is connected. It reads one
// release at a time, and never two reads of one release at once. It runs only
// in a daemon whose options turn it on (`ReleaseCloseOptions.releaseClose`).
// Right before each write it looks whether the repository is kept, no removal
// of it has begun and what it judged still stands (`lookOver`, #2194), and a
// read that looked and did not write keeps nothing.
// Each wait the close keeps says who ends it, and where the person gave Owlery
// the merge, which stop of the person's it is (`release-close-stops.ts`), with
// an hour of failed reads among them (H3 and H7 of #2016).
// While a close goes on without the person, it keeps a daemon that is not at
// work for a time (`stays`, `stay.ts`).
// The daemon's close ends each git and `gh` under way, starts no step after
// it, and waits for the read under way (`close`).
import { join } from "node:path";
import type { WorkItemIssue } from "../shared/protocol-github";
import { type Release, releaseMergeOf, waitsForWord } from "../shared/protocol-release";
import { ROOT } from "../shared/protocol-repository";
import { baseChangeSays } from "./base-adds-nothing";
import { workItemDirectory } from "./decision-record";
import type { GhRead } from "./check-output";
import { type GitHubCli, PR_REST_POLL_MS, type Viewed, ghCall, viewPullRequest } from "./github";
import { runUnended } from "./head-runs";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { MergeCalls } from "./merge-end";
import { Approvals, UnlistedChecks } from "./merge-holds";
import type { MergeTurns } from "./merge-turns";
import { startSettle } from "./daemon-release-settle";
import { settleBranch } from "./release-settle";
import { findSettlePullRequest } from "./release-settle-github";
import { SettleJudgments } from "./daemon-release-settle-judgment";
import type { ReleaseNumberSubject } from "./daemon-release-number";
import type { RoleSessionsSubject } from "./daemon-role-sessions";
import { closingCommits } from "./closing-commits";
import type { MergeReads } from "./chain/pull-request";
import { type CloseMergeOwed, type CloseWorkItem, closeMergeOwed, closeOwed, closeSays, pullRequestBody, pullRequestTitle, releaseTagOf, versionHolds } from "./release-close";
import { type CloseWait, type Learnt, closeWait, stopOver, waitOf } from "./release-close-stops";
import { type HoldEnds, type HoldMove, heldBack, holdingRelease, holds, liftsHold } from "./release-hold";
import { mayLeaveOut } from "./release-left-out";
import { NUMBER_SAYS, numberParagraph } from "./release-number";
import { type ReleaseGit, fetchTip, findReleasePullRequest, openReleasePullRequest, readPullRequestsInto, releaseGit, remoteTagCommit, tagRelease, unreleasedOf } from "./release-close-github";
import { membersOf } from "../shared/release-members";
import { ReadFailures } from "./read-failures";
import { delegatedMerge } from "./release-merge";
import { type FinalWrite, ReleaseLeft, type ReleaseRemovals, leftSays } from "./release-removal";
import { SignatureStop, SignatureTries } from "./release-signature-tries";
import type { ReleaseStore } from "./releases";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { RELEASE_TAGS } from "./earlier-releases";
import { type UnsettledDirectory, readSettledAt } from "./settle";
import { declaredAt, ownWork } from "./settle-removal";
import { SignatureFailed, signingIn } from "./signing-git";
import type { Wait } from "./stay";
import { versionAt } from "./version-files-git";
import { worktreesRoot } from "./worktrees";

/** How long the daemon waits between two timed reads of the releases' closes, where the options name no time. A read of an open release asks GitHub once for each page of its pull requests, and one of a closing release about seven times, and, where the merge is owed on every other condition, one more for each page of 100 of its pull request's reviews (#1436) and one more for its pull request's base read again (#1107's H1). Of those seven, one is the read of the release's pull request's commit statuses, which its view asks where GitHub lists the status `inspection` as `success` at the head, to read that status's description (`github.ts#viewPullRequestUpdated`, #1640). While the settle's pull request of a release is open and Owlery holds the release's merge, a read asks two more, the settle's pull request found and read, one more for the settle's head's commit statuses where GitHub lists `inspection` there as `success`, as it does wherever the settle's merge reaches its turn, and, where the settle's merge is owed on every other condition, the five reads of its merge's turn, its reviews on one page (#1107's H3). While a release that took another number than its planned one, and waits for no word of the person's on it, keeps its milestone under the planned number's title, a read asks two more, the milestone read and renamed, until the rename holds (`daemon-release-number.ts#ReleaseNumberSubject.rename`, #1673's M1 and M5). So a closing release whose settle's merge waits on a read of the turn and whose rename fails at its change asks thirteen at a read. Where GitHub lists no check `inspection` at the head of the pull request the read judges, it asks for the head's workflow runs once or twice in the place of the reads of the merge's turn (#2016's H3). A release read every two minutes then asks under 400 of the person's 5,000 requests an hour (`frame/design.md` G13 of #1107, G10 of #1436). The read at which an open release begins the judgment of its number asks GitHub's API nothing more: it fetches the default branch and lists the remote's tags through git (`daemon-release-number.ts`, #1673). */
export const RELEASE_CLOSE_EVERY_MS = 2 * 60_000;

/** The options of the daemon the close reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ReleaseCloseOptions {
  /** Whether the daemon reads and runs the close of its releases. A daemon given none reads none. The daemon's entry (`main.ts`) turns it on. */
  releaseClose?: boolean;
  /** How long the daemon waits between two timed reads of the releases' closes; `RELEASE_CLOSE_EVERY_MS` of `daemon-release-close.ts` when absent. */
  releaseCloseMs?: number;
  /** The least time between two failed reads of a close that are counted, and between two reads that tell a check stays unlisted, as `daemon.ts#DaemonOptions.prRestPollMs` states it. */
  prRestPollMs?: number;
  /** The clock a read's time is taken from, as `daemon.ts#DaemonOptions.now` states it. */
  now?: () => number;
  /** How long git may take to sign a commit of a settle or a release's tag, as `daemon.ts#DaemonOptions.commitLimitMs` states it. */
  commitLimitMs?: number;
  /** Where worktrees are made, a settle's worktree among them, as `daemon.ts#DaemonOptions.worktreesRoot` states it. */
  worktreesRoot?: string;
}

/** The state of the daemon the close reads, and the acts of other subjects it calls, each by name. */
export interface ReleaseCloseUses {
  /** The repositories and their work items, each work item's stored pull request among it, which the close stores merged where the watch no longer reads it. */
  store: Pick<RepositoryStore, "repositories" | "workItems" | "setWorkItem">;
  /** The releases, which the opening's subject holds (`daemon-releases.ts#ReleasesSubject.releases`). */
  releases: Pick<ReleaseStore, "releases" | "release" | "setClose">;
  /** The environment the person's git and `gh` run with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: "close the release") => GitHubCli;
  /** The turns of the merges into each base, which the watch's merges and a person's press of "Merge" take too (`daemon-pull-request.ts#PullRequestSubject.mergeTurns`). */
  mergeTurns: MergeTurns;
  /** The patterns of the branches the person merges in the repository of a folder (`daemon-repositories.ts#RepositoriesSubject.personMergesOf`), which `release-hold.ts#heldBack` reads. */
  personMergesOf: (folder: string | null) => string[];
  /** Reads at once the pull requests whose merge into `branch` a person gave Owlery, in the repository of that id, once a release holds those merges no more (`daemon-pull-request.ts#PullRequestSubject.readBase`, #1739). */
  holdEnded: (repositoryId: number, branch: string) => void;
  /** Sends every client the lists, which carry the releases. */
  broadcastInbox: () => void;
  /** The role sessions' begin of a session of no work item, which a settler's judgment of a release's settle begins, and their stop of one (`daemon-release-settle-judgment.ts`). */
  roleSessions: Pick<RoleSessionsSubject, "beginForRepository" | "stopHeadless">;
  /** Whether a write for a release may start, and the note of one that cannot be taken back (`release-removal.ts`, #2194). */
  removals: Pick<ReleaseRemovals, "stands" | "begins">;
  /** The step of a release's number at its close (`daemon-release-number.ts#ReleaseNumberSubject.step`) and the rename of its milestone (`#ReleaseNumberSubject.rename`), or null in a daemon whose options do not turn it on (#1673's H4). */
  numbers: Pick<ReleaseNumberSubject, "step" | "rename"> | null;
  /** The issue of a work item whose folder an archive or a person removed, null where none is known, or undefined where its folder stands and answers (`daemon-record.ts#RecordSubject.issueWithoutFolder`). */
  issueWithoutFolder: (held: Held) => WorkItemIssue | null | undefined;
}

/** What one read of a release's close reaches: the repository's folder, the person's `gh` and git there, and whether the repository's setting has the daemon start the settle of its releases (`repositories.ts#StoredRepository.settlesReleases`), as the store held it at the read's start, with what the read has learnt of the close (`release-close-stops.ts#Learnt`). */
interface Reach {
  folder: string;
  cli: GitHubCli;
  git: ReleaseGit;
  settles: boolean;
  /** Whether the repository is kept, no removal of it has begun and what the store held at the read's start still stands (`lookOver`), which each write asks right before it: through `writes`, or as `begins` begins one that cannot be taken back. */
  stands: () => boolean;
  /** The person's `gh` for each other write of the close, which throws `ReleaseLeft` in the place of a start where `stands` does not hold. */
  writes: GitHubCli;
  /** Begins the write named where `stands` holds (`release-removal.ts#ReleaseRemovals.begins`). */
  begins: (does: FinalWrite) => (() => void) | null;
  learnt: Learnt;
}

/**
 * The directories the close waits for at the tip of the release's branch
 * `branch`, each with why no settle removes it, or null where one does
 * (#139's `frame/design.md` A12): the reader's reason where it cannot read
 * the directory, as `settle.ts#readSettledAt` gives it, and otherwise the
 * removal's row of that branch's own work (`settle-removal.ts#ownWork`)
 * where the directory's routing declares the branch. It reads git only where
 * a directory stands whose reason is not known yet.
 */
async function withOwnWork(folder: string, tip: string, branch: string, unsettled: readonly UnsettledDirectory[]): Promise<UnsettledDirectory[]> {
  if (unsettled.every(({ why }) => why !== null)) return [...unsettled];
  const declared = await declaredAt(folder, tip, `${ROOT}/threads`);
  return unsettled.map((each) => (each.why === null && declared.get(each.directory) === branch ? { ...each, why: ownWork({ name: branch, of: "release" }).why } : each));
}

export class ReleaseCloseSubject {
  private readonly closing = new AbortController();
  // The read of each release under way or waiting for its turn, by the release's id, and whether it has started.
  private readonly reading = new Map<number, { done: Promise<void>; started: boolean }>();
  // The end of the last read queued: the next read starts once it has ended, so the reads run one release after another.
  private tail: Promise<void> = Promise.resolve();
  // The next timed read, or undefined where none is arranged.
  private timer: NodeJS.Timeout | undefined;
  // The work items of each release whose stored pull request read merged at the last look, by the release's id, as a key.
  private readonly merges = new Map<number, string>();
  // The calls of the merges of the releases' and their settles' pull requests that no read has found merged.
  private readonly calls = new MergeCalls();
  // The failed reads of each release's close counted in a row, the checks its merges need that GitHub does not list, and the workflow runs that wait for an approval, by the release's id, as the watch keeps a work item's (H7 and H1 of #2016).
  private readonly failures = new ReadFailures();
  private readonly unlisted = new UnlistedChecks();
  private readonly approvals = new Approvals();
  // The releases, by their ids, whose close the last read left unjudged.
  private readonly unjudged = new Set<number>();
  // The releases, by their ids, for whose work to merge the close waited at the last read that asked, a work item among it that the store alone would leave out as one the release's hold keeps back (`release-left-out.ts#mayLeaveOut`).
  private readonly unmerged = new Set<number>();
  // The releases, by their ids, whose close waits, by the sentence the last read that judged it left, for a pull request that Owlery does not merge (`release-close-stops.ts#CloseWait.othersOpen`), which the notice at the stay's limit says.
  private readonly othersOpen = new Set<number>();
  // The tries to sign the commits of the releases' settles, and their tags, where the person's git signs them (#2065).
  private readonly settleSignatures = new SignatureTries(() => this.now());
  private readonly tagSignatures = new SignatureTries(() => this.now());
  private started = false;
  // The settlers' judgments of the releases' settles, which read each release's close again once one has ended.
  private readonly judgments: SettleJudgments;

  constructor(
    private readonly options: ReleaseCloseOptions,
    private readonly uses: ReleaseCloseUses,
  ) {
    this.judgments = new SettleJudgments({ roleSessions: uses.roleSessions, worktreesRoot: options.worktreesRoot ?? worktreesRoot(process.env), reread: (id) => void this.queue(id) });
  }

  /** The daemon's clock. */
  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  /** Whether the daemon runs the close at all, and whether it is still open to. */
  private get on(): boolean {
    return this.options.releaseClose === true && !this.closing.signal.aborted;
  }

  /** Reads the close of each release that reads `open` or `closing`, at the daemon's start, and arranges the timed reads. */
  start(): void {
    if (!this.on) return;
    this.started = true;
    for (const release of this.closable()) {
      this.merges.set(release.id, this.mergesOf(release));
      void this.queue(release.id);
    }
    this.arm();
  }

  /** Reads the close of each release one of whose work items' stored pull requests now reads merged where it did not at the last look. The lists' send calls it at each change of the store (`daemon-clients.ts#ClientsSubject.broadcastInbox`), and it reads the store alone. */
  storeChanged(): void {
    if (!this.on || !this.started) return;
    for (const release of this.closable()) {
      const now = this.mergesOf(release);
      const before = this.merges.get(release.id);
      this.merges.set(release.id, now);
      if (before !== now) void this.queue(release.id);
    }
  }

  /** Reads the release's close again, after every read queued, with no wait for the timer: the number's subject calls it once a judgment of the release's number has ended (#1673's N4). */
  reread(id: number): void {
    if (this.on && this.started) void this.queue(id);
  }

  /** Ends each git and `gh` under way, starts none afterwards, stops the timer, and resolves once each read queued and each settler's judgment under way has ended (`daemon-release-settle-judgment.ts#SettleJudgments.close`). */
  async close(): Promise<void> {
    this.closing.abort();
    clearTimeout(this.timer);
    await Promise.all([this.tail, this.judgments.close()]);
  }

  /** What settles once each read asked for so far has ended, or nothing where each has (`acts.ts`). */
  underWay(): Promise<void> | undefined {
    return this.reading.size === 0 ? undefined : this.tail;
  }

  /** The releases whose close goes on without the person, which keep the daemon for a time (`stay.ts`): each one whose merge the person gave Owlery, whose work has merged but for what its own hold keeps back, and which carries no stop of theirs. One the last read left unjudged is unsettled, and one that waits for a pull request which Owlery does not merge says so. */
  stays(): Wait[] {
    if (!this.on) return [];
    return this.closable().flatMap((release) => (this.goesOn(release) ? [{ is: "release" as const, releaseId: release.id, ...(this.unjudged.has(release.id) ? { unsettled: true as const } : {}), ...(this.othersOpen.has(release.id) ? { othersOpen: true as const } : {}) }] : []));
  }

  /** Reads the close of each release that keeps the daemon (`stays`), and resolves once each has been read. */
  async readAll(): Promise<void> {
    await Promise.all(this.stays().flatMap((wait) => (wait.is === "release" ? [this.queue(wait.releaseId)] : [])));
  }

  /** Who ends the hold of a release's close on the merges into `base`, as GitHub names it, in the repository of that id, as the store holds the releases when it is asked. */
  holdEnds(repositoryId: number, base: string): HoldEnds {
    const release = this.on ? holdingRelease(this.uses.releases.releases(), { repositoryId, base }) : undefined;
    return release === undefined ? "none" : this.goesOn(release) ? "goes" : "stops";
  }

  /** Whether the release's close goes on without the person (`stays`). */
  private goesOn(release: Release): boolean {
    if ((release.state !== "open" && release.state !== "closing") || releaseMergeOf(release) !== "owlery" || release.close?.stops !== undefined) return false;
    return (release.close?.mergeCommit ?? null) !== null || (!this.unmerged.has(release.id) && !this.waitsForWork(release));
  }

  /** The releases whose close a read may change, none of a repository the daemon no longer keeps. */
  private closable(): Release[] {
    const kept = new Set(this.uses.store.repositories().map(({ id }) => id));
    return this.uses.releases.releases().filter((release) => kept.has(release.repositoryId) && (release.state === "open" || release.state === "closing"));
  }

  /** Stops the settler's session of each settle of the repository, once its removal took it off the store, and says of each of its releases that has not closed what is left of it (`release-removal.ts#leftSays`). */
  dropped(repositoryId: number): string[] {
    this.judgments.dropped(repositoryId);
    return this.uses.releases.releases().flatMap((release) => (release.repositoryId === repositoryId && release.state !== "closed" ? [leftSays(release, this.calls.mayMerge(release.close?.pullRequest?.url ?? ""))] : []));
  }

  /** The work items the closes wait for, by their ids: each work item that is not archived of each release that reads `open` or `closing`, since a close waits until each of these has merged (`release-close.ts#closeOwed`). The look for a pull request reads it (`pull-request-find.ts#FindUses.waitedFor`, #2013), which passes over one whose stored pull request is open or merged. A daemon that runs no close waits for none. */
  waitedFor(): ReadonlySet<number> {
    return new Set(this.on ? this.closable().flatMap((release) => this.workItemsOf(release).filter(({ item }) => item.archivedAt === null).map(({ item }) => item.id)) : []);
  }

  /** The ids of the release's work items whose stored pull request reads merged, as one key. */
  private mergesOf(release: Release): string {
    return this.workItemsOf(release)
      .filter(({ item }) => item.pullRequest?.state === "merged")
      .map(({ item }) => item.id)
      .join(",");
  }

  /** The work items of the release (`../shared/release-members.ts#membersOf`, #1672's H3), the archived among them, and none an earlier release on the same branch holds. */
  private workItemsOf(release: Release): ReturnType<RepositoryStore["workItems"]> {
    return membersOf(release, this.uses.releases.releases(), this.uses.store.workItems());
  }

  /** Arranges the next timed read, where none is arranged. The timer itself holds neither the daemon nor the Mac: a close that goes on keeps the daemon for a time (`stays`), and nothing here holds the Mac. */
  private arm(): void {
    if (!this.on || this.timer !== undefined) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      for (const release of this.closable()) void this.queue(release.id);
      this.arm();
    }, this.options.releaseCloseMs ?? RELEASE_CLOSE_EVERY_MS);
    this.timer.unref();
  }

  /** The read of a release, after every read queued before it. A read that waits for its turn takes a later ask, and one whose read has started queues one more behind it. */
  private queue(id: number): Promise<void> {
    const pending = this.reading.get(id);
    if (pending !== undefined && !pending.started) return pending.done;
    const entry = { done: Promise.resolve(), started: false };
    entry.done = this.tail
      .then(() => {
        entry.started = true;
        return this.read(id);
      })
      .catch((error: unknown) => console.error(`the close of release ${String(id)} was not read: ${error instanceof Error ? error.message : String(error)}`))
      .then(() => {
        if (this.reading.get(id) === entry) this.reading.delete(id);
      });
    this.reading.set(id, entry);
    this.tail = entry.done;
    return entry.done;
  }

  /**
   * Reads one release's close and keeps what it found: where the daemon's
   * options turn the number on, the release's milestone is first renamed
   * where its rename is owed (`daemon-release-number.ts#ReleaseNumberSubject.rename`,
   * #1673's M1), which it is not while the release waits for the person's
   * word on its number (#1699's W10), and which keeps its own sentence where it fails; then a release that reads
   * `open` is read for its close (`openClose`), and one that reads `closing`
   * for its pull request (`followClose`), in the same read where the first
   * moved it to `closing`. A call that fails keeps its sentence with the
   * call's words (A13), and the next read tries again. Two sentences stand
   * longer: that of a signature that failed, until its next try is due
   * (`release-signature-tries.ts`, #2065), and, where no read has
   * said what became of the merge of the release's pull request, that
   * merge's, until one does (#1641's M4). A read the daemon's
   * close ended keeps nothing. A read that judged the close, whatever it
   * found, ends the count of the failed ones (`waits`, H7 of #2016). Where the
   * repository's setting does not have the daemon settle its releases, the
   * release's ended settle judgment is forgotten (`daemon-release-settle-judgment.ts#SettleJudgments.forget`).
   */
  private async read(id: number): Promise<void> {
    const release = this.uses.releases.release(id);
    if (!this.on || release === undefined || (release.state !== "open" && release.state !== "closing")) return;
    const repository = this.uses.store.repositories().find((each) => each.id === release.repositoryId);
    if (repository === undefined) return;
    const learnt: Learnt = {};
    const [settles, stands] = [repository.settlesReleases === true, this.lookOver(release)];
    try {
      const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), repository.folder, "close the release"), ended: this.closing.signal };
      const starts = (): void => {
        if (!stands()) throw new ReleaseLeft(`release ${release.version} is left as it stands`);
      };
      const begins = (does: FinalWrite): (() => void) | null => (stands() ? this.uses.removals.begins(this.uses.releases.release(id) ?? release, does) : null);
      const reach: Reach = { folder: repository.folder, cli, git: releaseGit(repository.folder, cli), settles, learnt, stands, writes: { ...cli, starts }, begins };
      // A judgment of the release's tip is made once while the daemon lives, and the setting turned off and on again lets the tip be judged again (#1633's A7).
      if (!reach.settles) this.judgments.forget(release.id);
      // A release that took another number than its planned one and waits for no word on it renames its milestone first, and a rename that fails holds nothing of the close (#1673's M1, M5, #1699's W10).
      if (this.uses.numbers !== null) await this.uses.numbers.rename(release.id, reach.writes);
      const opened = release.state === "open" ? await this.openClose(release, reach) : release;
      if (opened !== null) await this.followClose(opened, reach, release.state === "open");
      if (learnt.unjudged !== true) this.failures.ended(id);
    } catch (error) {
      const unread = this.calls.unread(this.uses.releases.release(id)?.close?.pullRequest?.url);
      // A write that was not started says nothing of the close: the next read judges it anew, where the repository is still kept.
      if (error instanceof ReleaseLeft) learnt.unjudged = true;
      else this.waits(id, closeWait(unread ?? closeSays.failed(release.version, error instanceof Error ? error.message : String(error)), "read", ""), learnt);
    }
    if (learnt.unjudged === true) this.unjudged.add(id);
    else this.unjudged.delete(id);
  }

  /**
   * Keeps what holds a release's close. A read that failed says its own
   * sentence, found no other end for what the close waited for, and is counted
   * where the close waits for no work (`waitsForWork`): the stop that stood
   * keeps its place unless the read learnt that it ended
   * (`release-close-stops.ts#stopOver`), and otherwise, once the reads have
   * failed for an hour (`read-failures.ts`), the close stops as `unread` (S22 of
   * #2016), a stop that goes too where the close waits for work again. A read that says neither, as one of the merge queue that failed,
   * counts nothing and leaves that stop.
   */
  private waits(id: number, wait: CloseWait, learnt: Learnt): void {
    const release = this.uses.releases.release(id);
    if (release === undefined || this.closing.signal.aborted) return;
    const stood = release.close?.stops;
    if (wait.readFailed !== true) {
      if (wait.undecided === true) learnt.unjudged = true;
      if (wait.othersOpen === true) this.othersOpen.add(id);
      else this.othersOpen.delete(id);
      const { says, heldForPerson, stops } = wait.undecided === true && wait.stops === undefined && stood?.is === "unread" ? { ...wait, heldForPerson: true as const, stops: stood } : wait;
      this.keep(id, { says, ...(heldForPerson === undefined ? {} : { heldForPerson }), ...(stops === undefined ? {} : { stops }) });
      return;
    }
    learnt.unjudged = true;
    const counted = releaseMergeOf(release) === "owlery" && !this.waitsForWork(release);
    if (!counted) this.failures.ended(id);
    // The clock is the machine's, as the watch counts a work item's.
    const since = counted ? this.failures.failed(id, Date.now(), this.options.prRestPollMs ?? PR_REST_POLL_MS) : null;
    const stays = stood !== undefined && (stood.is === "unread" ? counted : !stopOver(stood, learnt));
    const stops = stays ? stood : since === null ? undefined : ({ is: "unread", at: String(since) } as const);
    const persons = stops !== undefined || wait.heldForPerson === true || (stood === undefined && this.personStill(release, learnt));
    this.keep(id, { says: wait.says, ...(persons ? { heldForPerson: true } : {}), ...(stops === undefined ? {} : { stops }) });
  }

  /** Whether what a close waited for with no stop is still the person's at a read that failed: the read did not find the close owed, asked for no merge, and did not find the release's pull request newly merged, and no merge call of Owlery's stands unanswered. */
  private personStill({ close }: Release, { owed, asked, merged }: Learnt): boolean {
    if (close?.heldForPerson !== true || owed === true || asked === true) return false;
    return (merged !== true || close.mergeCommit !== null) && this.calls.unread(close.pullRequest?.url) === null;
  }

  /** Gives a look at whether a write of the release's close may still start: the daemon keeps the repository and no removal of it has begun (`release-removal.ts#ReleaseRemovals.stands`, #2194), and what the store holds for the close stands as it did when the look was taken: whether the repository's setting has the daemon settle its releases, and that no work item of the release has come, or come back from the archive, whose pull request has not merged. Each write waits for git and GitHub after the close was judged, and a merge for its base's turn too. */
  private lookOver(release: Release): () => boolean {
    const settles = (): boolean => this.uses.store.repositories().find(({ id }) => id === release.repositoryId)?.settlesReleases === true;
    const unmerged = (): number[] => this.workItemsOf(release).flatMap(({ item }) => (item.archivedAt === null && item.pullRequest?.state !== "merged" ? [item.id] : []));
    const [settled, before] = [settles(), new Set(unmerged())];
    return () => this.uses.removals.stands(release.repositoryId) && settles() === settled && unmerged().every((id) => before.has(id));
  }

  /** Whether the close of a release waits for work by what the store holds: its pull request has not merged, and it holds no work item that is not archived, or one whose pull request does not read merged, without those its own hold keeps back (`release-hold.ts#heldBack`). */
  private waitsForWork(release: Release): boolean {
    if ((release.close?.mergeCommit ?? null) !== null) return false;
    const folder = this.uses.store.repositories().find(({ id }) => id === release.repositoryId)?.folder ?? null;
    const held = heldBack(release, this.uses.store.workItems(), this.uses.personMergesOf(folder)).workItems;
    const live = this.workItemsOf(release).filter(({ item }) => item.archivedAt === null && !held.has(item.id));
    return live.length === 0 || live.some(({ item }) => item.pullRequest?.state !== "merged");
  }

  /**
   * What holds a merge of the close at `head`, the release's or its settle's,
   * where it waits for a check GitHub does not list (`unlisted`), and otherwise
   * the wait as it is given: the stop `check` where a workflow run of the head
   * waits for a person's approval (`merge-holds.ts#Approvals`), or the check has
   * stayed unlisted (`merge-holds.ts#UnlistedChecks`), as in a work item's
   * merge (H1 of #2016), and a read that failed where GitHub does not say
   * whether a run has still to end.
   */
  private async unlistedWait(id: number, cli: GitHubCli, head: string, held: CloseWait & { unlisted?: string }): Promise<CloseWait> {
    const wait = waitOf(held);
    if (held.unlisted === undefined) return wait;
    const read: GhRead = (group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd);
    const stops = this.uses.releases.release(id)?.close?.stops;
    const approval = await this.approvals.waits(id, read, head, null, null);
    if (approval !== null) return closeWait(approval, "check", head);
    const stays = await this.unlisted.waits(id, { head, check: held.unlisted, stood: stops?.is === "check" && stops.at === head, now: Date.now(), restMs: this.options.prRestPollMs ?? PR_REST_POLL_MS, unended: () => runUnended(read, head) });
    return stays === null ? { ...wait, readFailed: true } : stays ? closeWait(wait.says, "check", head) : wait;
  }

  /**
   * Reads whether a release owes its close (`release-close.ts#closeOwed`)
   * from its work items as the store holds them, from the pull requests into
   * its branch on GitHub, both without what the release's hold keeps back
   * (`release-hold.ts#heldBack`, #1739's H2), and from its branch's tip. What
   * the hold keeps back is left out here once for the number, the settle and
   * the close, and a work item only where `release-left-out.ts#mayLeaveOut`
   * says it may be. A work item's pull request reads merged too where
   * GitHub's list names its number merged, and the store takes that merge for
   * one it held closed, left out or not. The tip is as a fetch of its remote
   * reads it, read settled or not at that commit
   * (`settle.ts#readSettledAt`), with what
   * the version files owe there against the release's version, the number it
   * took or the number the person's word gave, read only once no wait for
   * that word holds (`version-files-git.ts#versionAt`, #1698's
   * `frame/design.md` H5 and C4), which the settle reads too. Where the
   * release reads `open` and the daemon's options turn the number on, it
   * first hands those facts to the step of the release's number
   * (`daemon-release-number.ts#ReleaseNumberSubject.step`), and where that
   * step keeps a sentence, while the orchestrator judges the number, the
   * release keeps it and the close waits; otherwise it goes on with the
   * release as the store then holds it, whose version is the number it took,
   * a judgment that ended while this read waited on git or GitHub among
   * them. Where that release waits for the person's word on its number
   * (`protocol-release.ts#waitsForWord`, #1699's W1), it keeps the sentence
   * of that wait and the close waits, whatever the step gave. Where the
   * repository's setting has the daemon start the settle of its releases, it
   * reads the release's settle from those facts
   * (`daemon-release-settle.ts#startSettle`), and where the settle keeps a
   * sentence of what it waits for or why it stopped, the release keeps that
   * sentence and the close waits. Where the
   * close is owed and the release reads `open`, it takes the release's pull
   * request from this repository's branch into the default branch, an open
   * one or a merged one whose head commit is the branch's tip, whatever
   * method merged it, and none from another repository's fork of the
   * branch's name (`release-close-github.ts#findReleasePullRequest`, #1672's
   * H4), or fetches the default branch and opens it with the title and the
   * body of `release-close.ts`, the body listing the pull requests merged
   * into the branch whose merge commit the branch's tip holds and the default
   * branch's tip does not (`release-close-github.ts#unreleasedOf`) and naming the commits between the two whose
   * message closes an issue (`closing-commits.ts#closingCommits`), and moves
   * the release to `closing` with it. It reads the pull requests into the
   * branch before it fetches the branch's tip, so that tip holds the merge of
   * each the list names merged. Where the close is owed, it begins the
   * release's hold on the merges into its branch before it finds or opens the
   * release's pull request, also where the settle's pull request for the tip
   * reads closed without a merge and the close needs nothing of it (#1739's
   * H1, A6b), and does so too for a `closing` release whose hold was lifted.
   * Where that settle's pull request reads closed, it lifts the hold as
   * `release-hold.ts#liftsHold` states, and keeps that this pull request
   * lifted it. Where no work item of the release that the hold
   * does not keep back is left that is not archived, no later read owes the
   * close, so it lifts the hold too (#1739's A6d), and the work the hold kept
   * back counts again, but not with `personMerges`, since the person's merge
   * of the release's pull request still ends that hold. A release that reads `closing` is read again
   * before its merge (`merge`), since work may have come to its branch after
   * its pull request opened. With `personMerges`, the sentence that the
   * release's pull request waits for the person's merge, as `followClose`
   * reads a `closing` release whose merge the person kept, it reads the
   * release's settle alone, hands the settle that sentence, and gives the
   * release where the settle keeps no sentence, whether or not the close is
   * owed. It gives the release as it then stands, or null where its
   * close waits.
   */
  private async openClose(asRead: Release, { folder, cli, git, settles, learnt, writes, begins }: Reach, personMerges: string | null = null): Promise<Release | null> {
    // The pull requests into the branch are read before its tip, so the fetched tip holds the merge of each the list names merged, and one that merges after the list was open in it, which holds the close, unless the release's hold leaves it out, as one the person merged just then.
    const pulls = await readPullRequestsInto(cli, asRead.branch);
    const tip = await fetchTip(git, asRead.remote, asRead.branch);
    // The watch follows an open pull request alone, and the look for a repository's pull requests runs at most once each rest wait, so one stored closed that was opened again and merged since the last look still stands closed here. The store takes that merge from the list, so the work item's own line and view say it too, also for work the hold leaves out below.
    let taken = false;
    for (const { item } of this.workItemsOf(asRead)) {
      const pull = item.pullRequest;
      const merged = pull?.state === "closed" ? pulls.merged.find(({ number }) => number === pull.number) : undefined;
      if (pull === null || merged === undefined) continue;
      this.uses.store.setWorkItem(item.id, { pullRequest: { ...pull, state: "merged", ...(merged.mergeCommit === null ? {} : { mergeCommit: merged.mergeCommit }) } });
      taken = true;
    }
    if (taken) this.uses.broadcastInbox();
    // What the release's hold keeps back is left out once, of the work items and the pull requests alike, so the number, the settle and the close read the same (#1739's H2).
    const holding = this.uses.releases.release(asRead.id) ?? asRead;
    const patterns = this.uses.personMergesOf(folder);
    // Of the work items their stored route would leave out, the ones whose routings leave Owlery the merge (`release-left-out.ts#mayLeaveOut`). The close waits for every other one, since the watch may never merge it and the release would ship without it. Of the ones `untold` holds git could not say it, so the close waits for them at this read and the next one asks again.
    const owlerys = new Set<number>();
    const untold = new Set<number>();
    const delegated = heldBack(holding, this.uses.store.workItems(), patterns).workItems;
    for (const { item } of this.uses.store.workItems()) {
      if (!delegated.has(item.id)) continue;
      const may = await mayLeaveOut({ folder, git, tip }, item);
      if (may === null) untold.add(item.id);
      else if (may) owlerys.add(item.id);
    }
    const held = heldBack(holding, this.uses.store.workItems().map(({ repository, item }) => ({ repository, item: { ...item, keepsMerge: !owlerys.has(item.id) } })), patterns);
    const openPullRequests = pulls.open.filter(({ number }) => !held.pullRequests.has(number));
    const members = this.workItemsOf(asRead).filter(({ item }) => !held.workItems.has(item.id));
    const workItems: CloseWorkItem[] = members.map((each) => {
      const { item } = each;
      const kept = this.uses.issueWithoutFolder(each);
      const directory = kept === undefined ? workItemDirectory(item.worktree, item.branch) : null;
      const text = directory === null ? null : repositoryFileText(join(directory, ISSUE_FILE));
      const pull = item.pullRequest;
      // One the store holds open reads merged from the list too, and the watch stores its merge.
      const pullRequest = pull === null ? null : { number: pull.number, state: pulls.merged.some(({ number }) => number === pull.number) ? "merged" : pull.state };
      const issue = kept ?? (text === null ? null : readIssueRecord(text));
      return { issue: issue?.number ?? null, branch: item.branch, archived: item.archivedAt !== null, pullRequest };
    });
    // What keeps a daemon that is not at work reads this too (`goesOn`). Where git could not say of the only work the close waits for whether it waits for it, the last read that could stands, and the wait is unsettled.
    const waited = members.filter((_, at) => !workItems[at]!.archived && workItems[at]!.pullRequest?.state !== "merged");
    if (waited.some(({ item }) => !untold.has(item.id))) this.unmerged.add(asRead.id);
    else if (waited.length === 0) this.unmerged.delete(asRead.id);
    else learnt.unjudged = true;
    // A release that reads `open` takes its number before its settle is read, so the settle's branch, the release's pull request and its tag carry it, and the close waits while the orchestrator judges it (#1673's N1, N4).
    const numbers = personMerges === null && asRead.state === "open" ? this.uses.numbers : null;
    const judging = numbers === null ? null : await numbers.step(asRead.id, { folder, cli, git }, { workItems, openPullRequests, merged: pulls.merged, tip });
    if (judging !== null) {
      this.waits(asRead.id, { says: judging }, learnt);
      return null;
    }
    // A release that a person or another machine tagged leaves its tag on the remote alone, and each reader of the settle takes the earlier releases from the clone's tags (`earlier-releases.ts`). So each release tag of the remote whose name the clone lacks is fetched, and one the clone holds is not asked for, so none is moved and none refuses the fetch.
    const inClone = new Set((await git(["tag", "--no-column", "--list", RELEASE_TAGS])).split("\n").map((name) => `refs/tags/${name}`));
    const onRemote = (await git(["ls-remote", "--tags", "--refs", asRead.remote, `refs/tags/${RELEASE_TAGS}`])).split("\n").flatMap((line) => line.split("\t")[1] ?? []);
    const lacks = onRemote.filter((ref) => !inClone.has(ref));
    if (lacks.length > 0) await git(["fetch", "--no-tags", "--no-write-fetch-head", "--no-recurse-submodules", asRead.remote, ...lacks.map((ref) => `${ref}:${ref}`)]);
    // The release as the store holds it after the step: a judgment that ended while this read waited on git or GitHub took its number, which the settle's branch and the release's pull request carry.
    const release = this.uses.releases.release(asRead.id) ?? asRead;
    // A release that waits for the person's word after its number (`protocol-release.ts#waitsForWord`: one whose merge the person kept and whose number no daemon of release 0.15.0 took) waits whatever the step gave, before the settle and its pull request, and its milestone is not renamed meanwhile (#1699's W1, #1777's H3).
    if (numbers !== null && waitsForWord(release)) {
      this.waits(release.id, closeWait(NUMBER_SAYS.waitsForWord(release.version), "person", tip), learnt);
      return null;
    }
    // The version files are read against the number the release holds after the step and after the person's word, which the settle moves them to and the close waits for (#1698's C4).
    const [{ unsettled }, version] = await Promise.all([readSettledAt(folder, tip), versionAt(folder, tip, release.version)]);
    let settleClosed = false;
    const hold = (move: HoldMove): void => {
      if (move === "begins") this.hold(release.id);
      else settleClosed = true;
    };
    const settle = settles ? await startSettle(release, { folder, cli, turns: this.uses.mergeTurns, signatures: this.settleSignatures, commitLimitMs: this.options.commitLimitMs, calls: this.calls, hold, learnt, writes, begins: () => begins("settle"), unlisted: (head, wait) => this.unlistedWait(release.id, cli, head, wait) }, { workItems, openPullRequests, unsettled, tip, version, personMerges }, this.judgments) : null;
    const waitsFor = await withOwnWork(folder, tip, release.branch, unsettled);
    // A settle's closed pull request stops the close only where the read knows that the close waits for something that settle would bring, so the close never goes on past a hold it lifted here.
    const stopsHere = settleClosed && liftsHold({ unsettled: waitsFor, version });
    // The close has begun once its hold did, and has not where a person's close of the settle's pull request stopped it, at this read or an earlier one, also while the release's own pull request is open, so that work goes on. Where the hold keeps work back and no other is left, the line below lifts it, and the close then waits for that work.
    const began = !stopsHere && holding.close?.liftedBy !== "settle" && (asRead.state === "closing" || holding.close?.holdsSince !== undefined);
    const begun = began && (held.workItems.size === 0 || workItems.some(({ archived }) => !archived));
    const owed = closeOwed({ branch: release.branch, number: release.version, workItems, openPullRequests, unsettled: waitsFor, settles, tip, version, begun });
    // No work item is left to close with, so no later read owes this close, and the hold would have no end (#1739's A6d). It names no pull request that lifted it, so the hold begins again at a read that owes a settle or the close, or in `followClose` where the person kept the release's merge and Owlery settles no release of the repository.
    if (personMerges === null && holds(this.uses.releases.release(release.id) ?? release) && workItems.every(({ archived }) => archived)) this.keep(release.id, { holdsSince: null });
    if (stopsHere) this.keep(release.id, { holdsSince: null, liftedBy: "settle" });
    const left = waitsFor.length > 0 || versionHolds(version);
    if (asRead.state === "closing") this.keepUnsettled(release.id, !left ? undefined : settle !== null || personMerges === null ? "holds" : "stands");
    if (settle !== null) {
      this.waits(release.id, settle, learnt);
      return null;
    }
    // The close goes on to the release's pull request, so no merge a person gave Owlery changes the tree it takes from here on.
    if (owed.owed) {
      learnt.owed = true;
      this.hold(release.id);
    }
    if (personMerges !== null) return release;
    if (!owed.owed) {
      this.waits(release.id, waitOf(owed), learnt);
      return null;
    }
    if (release.state !== "open") return release;
    let found = await findReleasePullRequest(cli, { branch: release.branch, base: release.defaultBranch, tip });
    if (found === null) {
      // The default branch's tip: the body lists the pull requests whose merge commit the release branch's tip holds and that tip does not (#1672's H4).
      const base = await fetchTip(git, release.remote, release.defaultBranch);
      const own = await unreleasedOf(git, { base, tip }, pulls.merged);
      const repository = pulls.repository ?? "";
      const closing = await closingCommits(git, { from: base, to: tip, repository });
      found = await openReleasePullRequest(writes, { branch: release.branch, base: release.defaultBranch, title: pullRequestTitle(release.version), body: pullRequestBody(release, repository, own, numberParagraph(release), closing) });
    }
    this.keep(release.id, { pullRequest: { number: found.number, url: found.url }, says: null }, "closing");
    return this.uses.releases.release(release.id) ?? null;
  }

  /**
   * Follows a `closing` release's pull request, read again through the
   * person's `gh` (`github.ts#viewPullRequest`). One closed without a merge
   * stops the close until it is open again (A9), and lifts the release's hold
   * on the merges into its branch, which begins again at the read that finds
   * it open again (`reopened`, #1739's H1). A hold that something else
   * lifted begins again there only where the person kept the release's
   * merge and the repository's setting has the daemon settle no release. An open one waits for the
   * person's merge where the person kept it (A8), where the repository's
   * setting has the daemon start the settle of its releases after the
   * release's settle is read again (`openClose` with the sentence of that
   * wait, #239's A13), and otherwise is merged by `merge` where the close
   * owes the merge. A merged one keeps its merge commit, and the release
   * reads `closed` once the remote holds the tag on it: the daemon tags it
   * where the person gave Owlery the merge and its tag
   * (`release-close-github.ts#tagRelease`), waiting between two tries of a tag
   * git could not sign (`release-signature-tries.ts`, #2065), and reads the
   * remote's tag where the person kept them. `opened` is whether this read moved the release to
   * `closing`, when GitHub may list no check of its pull request yet.
   */
  private async followClose(release: Release, reach: Reach, opened: boolean): Promise<void> {
    const stored = release.close?.pullRequest;
    if (stored === null || stored === undefined) return;
    const { cli, git, learnt } = reach;
    const { name } = releaseTagOf(release.version);
    // An answer that gave Owlery the merge under words that do not grant it, as an earlier build's did, leaves the merge and the tag to the person until the person answers again (`protocol-release.ts#releaseMergeOf`).
    const owlery = releaseMergeOf(release) === "owlery";
    let viewed = await viewPullRequest(cli, stored.url);
    this.calls.answered(stored.url);
    learnt.head = viewed.head;
    if (viewed.state === "closed") await this.readUnsettled(release, reach);
    else if (viewed.state === "merged" && release.close?.mergeCommit == null) await this.readUnsettled(release, reach, viewed.head);
    if (viewed.state === "closed") return this.keep(release.id, { ...closeWait(closeSays.closed(stored.number), "held", viewed.head), holdsSince: null, liftedBy: "release" });
    if (viewed.state === "open") {
      // A hold that something else than the release's own closed pull request lifted stays lifted here, but where the person kept the release's merge and Owlery settles no release of the repository: no later read then asks whether the close is owed, and the release's pull request stands open.
      if (release.close?.holdsSince === null && (release.close.liftedBy === "release" || (!owlery && !reach.settles))) await this.reopened(release, reach);
      if (!owlery) {
        // A work item made later for the release may have merged into its branch after the release's pull request opened, so where the repository's setting asks for it the settle is read again before the person's merge, as `merge` reads it before Owlery's (#239, A13); where it keeps a sentence, the release keeps that one, which goes on to this sentence where it names the directories the settle keeps.
        const personMerges = closeSays.personMerges(stored.number, release.defaultBranch, name);
        if (reach.settles && (await this.openClose(release, reach, personMerges)) === null) return;
        if (!reach.settles) await this.readUnsettled(release, reach);
        return this.keep(release.id, { says: personMerges, heldForPerson: true });
      }
      const merged = await this.merge(release, viewed, reach, opened);
      if (merged === null) return;
      viewed = merged;
    }
    learnt.merged = true;
    const mergeCommit = viewed.mergeCommit ?? null;
    if (viewed.state !== "merged" || mergeCommit === null) return this.waits(release.id, closeWait(closeSays.noMergeCommit(stored.number), "read", viewed.head), learnt);
    this.keep(release.id, { mergeCommit });
    let found: CloseWait | null;
    if (owlery) {
      const signing = this.tagSignatures.step(release.id, signingIn(reach, "tag.gpgSign", this.options.commitLimitMs), (error) => new SignatureStop(closeSays.tagUnsigned(stored.number, mergeCommit, name, error instanceof SignatureFailed ? error : { ended: null, lines: [error instanceof Error ? error.message : String(error)] }), true));
      const end = await tagRelease(git, { remote: release.remote, defaultBranch: release.defaultBranch, version: release.version, mergeCommit, signing, begins: () => reach.begins("tag") });
      found = end.tagged ? null : waitOf(end);
    } else {
      const at = await remoteTagCommit(git, release.remote, name);
      found = at === mergeCommit ? null : { says: at === null ? closeSays.tagWaits(stored.number, mergeCommit, name) : closeSays.tagElsewhere(name, `on the remote ${release.remote}`, at, mergeCommit), heldForPerson: true };
    }
    if (found === null) this.keep(release.id, { tagged: true, says: null }, "closed");
    else this.waits(release.id, found, learnt);
  }

  /**
   * Merges the release's open pull request (`viewed`) where the close owes
   * the merge (`release-close.ts#closeMergeOwed`): it first reads again
   * whether the close is owed (`openClose`), so a work item or a pull request
   * into the branch that came after the release's pull request opened holds
   * the merge, and that read fetches the release's branch, so the clone holds
   * the head; it reads the head settled or not
   * (`settle.ts#readSettledAt`), with what the version files owe at the head
   * against the release's number (`version-files-git.ts#versionAt`, #1698's
   * C2), and, where the merge is owed on every other
   * condition, merges it through `release-merge.ts#delegatedMerge` (#1107's
   * H1): in its turn of the merges into the pull request's base it reads the
   * repository's merge methods, every review of the pull request
   * (`merge-reviews.ts#readMergeReviews`, #1436), the method the base's
   * rules allow, the runs of GitHub's Actions at the head and whether the
   * head holds the base's tip (#918's H1, H3 and H4), the reads a work
   * item's merge takes (`chain/pull-request.ts#MergeReads`), and, where the
   * head lacks commits of the base, whether git finds that they change
   * nothing, as the merge commits of earlier releases do
   * (`base-adds-nothing.ts#baseChangeSays`, #1696), which
   * `closeMergeOwed` judges; where all hold, it reads the message GitHub
   * would write into the merge's commit (`merge-message.ts`, #2063) and then
   * the pull request's base again as its last read of GitHub, and where that
   * base is still the default branch it calls `gh pr merge` with that method,
   * `--match-head-commit` at the head it read and, where GitHub's message
   * would close an issue the body's `Closes` lines do not name, one that does
   * not (`github.ts#mergePullRequest`),
   * and reads the pull request again, which says what became of the call
   * (`merge-end.ts`, #1641). It gives the pull request merged, or
   * null where the merge waits, the repository is being removed or what the store held at the read's start stands no more (`lookOver`), the base moved or was not read again, the message was not read, or no
   * read has found it merged after the call, whose sentence it keeps, with
   * GitHub's words where the call did not end well.
   */
  private async merge(release: Release, viewed: Viewed, reach: Reach, opened: boolean): Promise<Viewed | null> {
    const { folder, cli, learnt, begins } = reach;
    if ((await this.openClose(release, reach)) === null) return null;
    const [{ unsettled }, version] = await Promise.all([readSettledAt(folder, viewed.head), versionAt(folder, viewed.head, release.version)]);
    const given = { defaultBranch: release.defaultBranch, number: release.version, pullRequest: viewed, opened, unsettled, version };
    const first = closeMergeOwed({ ...given, reads: null });
    if (first.owed === false) {
      this.waits(release.id, await this.unlistedWait(release.id, cli, viewed.head, first), learnt);
      return null;
    }
    const lacked = (tip: string | undefined) => baseChangeSays({ folder, cli }, { remote: release.remote, base: release.defaultBranch, branch: release.branch, head: viewed.head, tip });
    const judge = (reads: MergeReads): CloseMergeOwed => {
      const owed = closeMergeOwed({ ...given, reads });
      if (owed.owed === true) learnt.asked = true;
      return owed;
    };
    const end = await delegatedMerge({ folder, cli, turns: this.uses.mergeTurns, of: `release ${release.version}`, calls: this.calls, pullRequest: viewed, judge, lacked, begins: () => begins("merge") });
    if (end.asked) return end.after;
    if (end.says !== null) this.waits(release.id, waitOf({ ...end, says: end.says }), learnt);
    return null;
  }

  /**
   * Begins the hold of a `closing` release again whose own pull request
   * reads open after it was closed, or whose merge the person kept while
   * Owlery settles no release of the repository (`followClose`), but where the repository's setting has
   * the daemon settle its releases and the settle's pull request for the
   * branch's tip reads closed without a merge: that one then keeps the hold
   * lifted, and the read of whether the close
   * is owed begins the hold where the close goes on past that settle
   * (`openClose`, #1739's H1).
   */
  private async reopened(release: Release, { cli, git, settles }: Reach): Promise<void> {
    if (settles) {
      const tip = await fetchTip(git, release.remote, release.branch);
      const settle = await findSettlePullRequest(cli, settleBranch(release.version, tip), release.branch);
      if (settle?.state === "closed") return this.keep(release.id, { liftedBy: "settle" });
    }
    this.hold(release.id);
  }

  /**
   * Reads whether something is left to settle where the close goes on without
   * a settle, so that no read of `openClose` says it: at the tip of the
   * release's branch while its pull request is open for the person in a
   * repository whose releases Owlery does not settle, or stands closed, and at
   * that pull request's head `merged` once it merged. Where git cannot say it,
   * as where the branch is gone, what the last read found stands, and the
   * close goes on all the same.
   */
  private async readUnsettled(release: Release, { folder, git }: Reach, merged?: string): Promise<void> {
    try {
      const tip = await fetchTip(git, release.remote, release.branch);
      const at = merged ?? tip;
      const [{ unsettled }, version] = await Promise.all([readSettledAt(folder, at), versionAt(folder, at, release.version)]);
      this.keepUnsettled(release.id, unsettled.length > 0 || versionHolds(version) ? "stands" : undefined);
    } catch {
      if (this.uses.releases.release(release.id)?.close?.unsettled !== undefined) this.keepUnsettled(release.id, "stands");
    }
  }

  /** Keeps whether something is left to settle beside the release's pull request (`ReleaseClose.unsettled`), where that changed. */
  private keepUnsettled(id: number, unsettled: NonNullable<Release["close"]>["unsettled"]): void {
    if (this.uses.releases.release(id)?.close?.unsettled !== unsettled) this.keep(id, { unsettled });
  }

  /** Begins the release's hold on the merges into its branch at the daemon's clock, where no number of an earlier read stands, forgets which pull request lifted it before, and stores both before it returns (`ReleaseClose.holdsSince` and `liftedBy`, #1739's H1). */
  private hold(id: number): void {
    if (typeof this.uses.releases.release(id)?.close?.holdsSince !== "number") this.keep(id, { holdsSince: this.now(), liftedBy: undefined });
  }

  /** Keeps what a read found over the release's close as the store holds it, with the read's time and the state given, and sends every client the lists where that changed more than the time. A sentence it is given drops the `heldForPerson` and the stop of the one before it, and a stop is kept only where the person gave Owlery the release's merge. Where the release held the merges into its branch before and does not after, as one that now reads `closed`, it has the pull requests that waited read at once (`ReleaseCloseUses.holdEnded`). A read the daemon's close ended keeps nothing. */
  private keep(id: number, found: Partial<NonNullable<Release["close"]>>, state?: "closing" | "closed"): void {
    if (this.closing.signal.aborted) return;
    const before = this.uses.releases.release(id);
    if (before === undefined) return;
    const held = before.close ?? { pullRequest: null, mergeCommit: null, tagged: false, says: null, readAt: 0 };
    const close = { ...held, ...(found.says === undefined ? {} : { heldForPerson: undefined, stops: undefined }), ...found, ...(releaseMergeOf(before) === "owlery" ? {} : { stops: undefined }), readAt: this.now() };
    if (!this.uses.releases.setClose(id, close, state)) return;
    if (holds(before) && !holds({ state: state ?? before.state, close })) this.uses.holdEnded(before.repositoryId, before.branch);
    if (JSON.stringify({ ...held, readAt: 0 }) !== JSON.stringify({ ...close, readAt: 0 }) || (state !== undefined && state !== before.state)) this.uses.broadcastInbox();
  }
}
