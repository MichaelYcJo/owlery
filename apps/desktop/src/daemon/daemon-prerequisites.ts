// The hold of a work item's build on the work it is built after, one subject
// of the daemon: what the hold's judgment (`prerequisite-hold.ts`) takes, read
// from the plan and the issue record at a head, from the store's work items of
// the same repository and base, their issue records and routings, their
// stored pull requests, from what the rings of the lists are judged by (`daemon-rings.ts#RingsSubject.items`), from git's answer of whether the base holds each
// merge commit, after a fetch of a remote's base where it does not
// (`take-base.ts#baseHoldsRead`), and from GitHub's answer for each issue that
// still holds the build (`issue-done-reads.ts#IssueDoneReads`); the read a chain's turn takes at the step
// `build`, which owes a wait or the merge of the base (`builtAfterAt`); the
// hold's turn of each repository, which reads git outside the queue of its changes,
// and in one step of that queue writes again the sentence of each chain of that
// repository that rests on the hold and starts each one whose hold passes
// (`turn`), so a read of git, a fetch or a call of `gh` that lasts in one repository delays no
// turn of another; the turn that comes by itself each rest wait of the pull
// request watch while a chain rests on the hold, and the one a window's
// connection asks for (`look`), since what is awaited can happen on GitHub
// alone; which work items the resting chains wait for, archived or not,
// from each read of the hold (`waitedFor`), which the look for a pull request
// reads (`pull-request-find.ts#PullRequestFind`); and the builds that wait, which
// keep the daemon for a time (`waits`). The pull request of a work item a chain rests on is read
// whether or not a client is connected: by the watch where it follows the work
// item (`pull-request-watch.ts#watches`), and, where the work item is archived,
// by the reads of `archived-pull-request.ts`, which take `waitedFor` too. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`PrerequisitesUses`). What it alone reads and writes stands here.
import { basename, dirname, join, relative } from "node:path";
import type { Chain } from "../shared/protocol-chain";
import type { WorkItemIssue } from "../shared/protocol-github";
import { gitLimitMs } from "./bounded-git";
import { OPEN_PULL_REQUEST } from "./chain/pull-request";
import { FRAME_FOLDER, PLAN_FILE } from "./chain/record-names";
import { ChainStop } from "./chain/says";
import type { BuiltAfter } from "./chain-turn";
import type { QueueChange } from "./change-queue";
import { type GitHubCli, PR_REST_POLL_MS } from "./github";
import type { IssueDone } from "./issue-done";
import { IssueDoneReads } from "./issue-done-reads";
import type { Wait } from "./stay";
import { commitNamed, fileAt, holdsCommit, worktreeHead } from "./commit-reads";
import type { RecordRead } from "./daemon-record";
import type { RingsSubject } from "./daemon-rings";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { type Hold, type HoldBase, type Prerequisite, besideOn, prerequisiteHold, restsOnWork } from "./prerequisite-hold";
import { PrerequisitesUnread, planUnreadSays, readPrerequisites } from "./prerequisites-record";
import { THREADS, bytesOf, filesUnderThreads } from "./record-at-commit";
import type { Held, RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { declaredBranch, routeRows } from "./routing-declaration";
import { type TakenBase, baseHoldsRead, fetchForHold } from "./take-base";
import { type BaseFetches, baseRef } from "./worktree-bases";

/** The options of the daemon the hold reads, each as `daemon.ts#DaemonOptions` states it. */
export interface PrerequisitesOptions {
  now?: () => number;
  /** The watch's rest wait, after which a hold a chain rests on is read again, and an issue on GitHub with it; `PR_REST_POLL_MS` of `github.ts` when absent. */
  prRestPollMs?: number;
}

/** The state of the daemon the hold reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface PrerequisitesUses {
  /** The repositories and their work items, whose every write the hold is told of (`RepositoryStore#onWrite`). */
  store: RepositoryStore;
  /** What the lists carry of each work item's record, whose issue stands for a work item where its worktree gives none and its branch gives none or another (`issueOf`): the one last read, or, where its folder is gone, the one `daemon-record.ts#RecordSubject.issueWithoutFolder` gives. */
  recordsRead: ReadonlyMap<number, RecordRead>;
  /** Every work item as the rings of the lists are judged by it, the one given waiting for the issues its plan names at the head the hold reads, so the hold's sentence names the ring the lists do, but where GitHub's answer ended it for the hold alone (`daemon-rings.ts#RingsSubject.items`). */
  ringItems: RingsSubject["items"];
  /** The run of each work item's chain that runs, by the work item's id: a promise that settles once the run has ended and left the map (`daemon-chain-run.ts#ChainRunSubject.runChain`). */
  chains: ReadonlyMap<number, Promise<void>>;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Queues a step behind every change of its repository's folders and branches, a chain's start among them. */
  queueChange: QueueChange;
  /** Stores a work item's chain and sends every client the lists that carry it (`daemon-chain-start.ts#ChainStartSubject.chainSet`). */
  chainSet: (workItemId: number, chain: Chain) => void;
  /** Starts a chain that rests on the hold, in the step of the queue that asks, and throws the refusal (`daemon-chain-start.ts#ChainStartSubject.startResting`). */
  startResting: (workItemId: number) => Promise<void>;
  /** Stores the refusal of such a start (`daemon-chain-start.ts#ChainStartSubject.storeRefusal`). */
  storeRefusal: (workItemId: number, start: "prerequisites", refused: unknown) => void;
  /** Arranges the watch's next turn, which looks for the pull requests of the work items waited for and reads those of the archived among them (`daemon-pull-request.ts#PullRequestSubject.scheduleWatch`). */
  scheduleWatch: () => void;
  /** The daemon's keeper of the fetches of bases, through which the hold fetches a remote's base (`take-base.ts#baseHoldsRead`). */
  fetches: Pick<BaseFetches, "fetch">;
  /** The person's `gh` in a repository's folder, through which the hold reads an issue. It throws where none stands. */
  cli: (folder: string) => Promise<GitHubCli>;
}

export class PrerequisitesSubject {
  // What the store held of what the hold reads of each repository, by its id, at the last write that asked for a turn of it. A repository is not in it since a write at which no chain of it rested on the hold (`changed`).
  private readonly seen = new Map<number, string>();
  // The repositories, by their ids, whose turn is asked for and has not begun, so a write meanwhile asks for no second one.
  private readonly queued = new Set<number>();
  // The work items the last read of each chain's hold found it waiting for, archived or not, by the id of the chain's work item, where it found any. An entry says nothing of a chain that does not rest on the hold (`waitedFor`).
  private readonly awaitedOf = new Map<number, readonly number[]>();
  // The chains whose hold the last read of it could not read whole, by the id of the chain's work item: GitHub gave no answer of an issue, or the fetch of the base failed.
  private readonly unread = new Set<number>();
  // The last turn of each repository, by its id, which the next of that repository waits for. Each ends once its step of the repository's queue of changes has.
  private readonly turns = new Map<number, Promise<void>>();
  // The next turn of each repository that comes by itself, by its id, where a chain of it rested on the hold as its last turn ended (`arm`).
  private readonly timers = new Map<number, NodeJS.Timeout>();
  // The issue and the directory the search of a branch found for a work item with no folder, by its id, with the commit the branch stood at, since the search asks git for the record folders the branch holds (`issueOf`). It is kept whether or not a chain rests on the hold, since a run reads the hold at each step of the build, and it holds one entry at most for each work item the store holds (`changed`).
  private readonly searched = new Map<number, { at: string; issue: WorkItemIssue | null; inside: string | null }>();
  // What GitHub gave of the issues the builds wait for.
  private readonly issues: IssueDoneReads;
  // Fired at the daemon's close, which ends the calls of `gh` under way.
  private readonly closing = new AbortController();
  private readonly store: PrerequisitesUses["store"];
  private readonly recordsRead: PrerequisitesUses["recordsRead"];
  private readonly ringItems: PrerequisitesUses["ringItems"];
  private readonly chains: PrerequisitesUses["chains"];
  private readonly isClosed: PrerequisitesUses["isClosed"];
  private readonly queueChange: PrerequisitesUses["queueChange"];
  private readonly chainSet: PrerequisitesUses["chainSet"];
  private readonly startResting: PrerequisitesUses["startResting"];
  private readonly storeRefusal: PrerequisitesUses["storeRefusal"];
  private readonly scheduleWatch: PrerequisitesUses["scheduleWatch"];
  private readonly fetches: PrerequisitesUses["fetches"];

  constructor(
    private readonly options: PrerequisitesOptions,
    uses: PrerequisitesUses,
  ) {
    this.store = uses.store;
    this.recordsRead = uses.recordsRead;
    this.ringItems = uses.ringItems;
    this.chains = uses.chains;
    this.isClosed = uses.isClosed;
    this.queueChange = uses.queueChange;
    this.chainSet = uses.chainSet;
    this.startResting = uses.startResting;
    this.storeRefusal = uses.storeRefusal;
    this.scheduleWatch = uses.scheduleWatch;
    this.fetches = uses.fetches;
    const { signal } = this.closing;
    this.issues = new IssueDoneReads({
      cli: async (folder) => {
        signal.throwIfAborted();
        return { ...(await uses.cli(folder)), ended: signal };
      },
      restMs: () => this.restMs(),
    });
    uses.store.onWrite(() => this.changed());
    // The daemon's start reads each chain that rested on the hold when the daemon before it ended (`frame/design.md` P18 of #917).
    for (const { repository } of this.resting()) this.turnSoon(repository.id);
  }

  /** How long a hold a chain rests on, and an issue it waits for, rest between two reads. */
  private restMs(): number {
    return this.options.prRestPollMs ?? PR_REST_POLL_MS;
  }

  /** Ends the calls of `gh` under way, and starts no turn by itself any more. The daemon's close calls it, and waits for the turns under way (`turning`). */
  close(): void {
    this.closing.abort();
    for (const timer of this.timers.values()) clearTimeout(timer);
  }

  /** Settles once the last turn of every repository has ended, which the daemon's close waits for (`daemon.ts#Daemon.close`). */
  get turning(): Promise<void> {
    return Promise.all(this.turns.values()).then(() => undefined);
  }

  /**
   * What the hold of the work the work item's build is built after owes at
   * the head given (`chain-turn.ts#BuiltAfter`), read as `holdOf` reads it: a
   * wait, with the sentence of `prerequisite-hold.ts#prerequisiteHold` and the
   * issues it is for; the
   * merge of the base, at the commit its ref held after the hold's fetch, where
   * the hold passes and the head does not hold each merge commit it passed on,
   * or, where a prerequisite it passed on names no merge commit, where the
   * head does not hold that commit of the base; and nothing where the hold
   * passes and the head holds them, as after that merge, or where the plan
   * names no work. `inside` is the work item's
   * directory from the worktree's top. It throws a `ChainStop` that names the
   * plan and the line where the plan's block does not read (`frame/design.md`
   * P10 of #917). It keeps the work items the wait is for
   * (`waitedFor`), and where the hold waits it asks for the hold's turn once
   * the run that read it has ended. A turn that begins before that end passes
   * the chain over (`resting`), so what was written since the run's read, an
   * archive of a work item it waits for among it, is this turn's to read.
   */
  async builtAfterAt(held: Held, inside: string, head: string): Promise<BuiltAfter> {
    const { hold, base } = await this.holdOf(held, inside, head);
    this.keepAwaited(held.item.id, hold);
    if (hold.waits) {
      void this.chains.get(held.item.id)?.catch(() => undefined).then(() => this.turnSoon(held.repository.id));
      return { is: "waits", says: hold.says, waitsFor: hold.waitsFor };
    }
    const { item } = held;
    for (const commit of hold.commits) {
      if (base !== null && !(await holdsCommit(item.worktree, head, commit).catch(() => false))) return { is: "takes", base };
    }
    // A prerequisite whose pull request names no merge commit leaves the base's own commit as what the branch has to hold (`frame/design.md` P19 of #917).
    if (base !== null && hold.unnamed && !(await holdsCommit(item.worktree, head, base.commit).catch(() => false))) return { is: "takes", base };
    return null;
  }

  /** The work items that are not archived and whose chain rests on the hold and does not run, in the store's order. */
  private resting(): Held[] {
    return this.store.workItems().filter(({ item }) => restsOnWork(item) && !this.chains.has(item.id));
  }

  /**
   * The work items that a chain resting on the hold waits for now, archived or
   * not, by their ids: those the last read of that chain's hold gave (`Hold`). A
   * chain that runs, was archived or deleted, or rests on anything else waits
   * for none.
   */
  waitedFor(): ReadonlySet<number> {
    const waited = new Set<number>();
    if (this.awaitedOf.size === 0) return waited;
    for (const { item } of this.resting()) for (const id of this.awaitedOf.get(item.id) ?? []) waited.add(id);
    return waited;
  }

  /** Keeps the work items a read of the work item's hold gave, in place of those the read before gave, and none where the hold passed or did not read. */
  private keepAwaited(workItemId: number, hold: Hold | null): void {
    if (hold?.waits === true && hold.unmerged.length > 0) this.awaitedOf.set(workItemId, hold.unmerged);
    else this.awaitedOf.delete(workItemId);
  }

  /**
   * What a write of the store owes the hold: for each repository a chain of
   * which rests on it, a turn (`turnSoon`) where the store now holds another
   * value of what the hold reads of that repository, each of its work items'
   * base, branch, archive, chain's state, marks and sentence of a stop, and
   * pull request's number, state and merge commit, and for no other one. So a creation, an archive, a
   * restore, a removal, a chain that stops, and a pull request stored in
   * another state each owe one while a chain rests on it, and a sentence the
   * turn writes again owes none. A run writes its chain's rest before it has
   * ended, so that write owes one only for another chain at rest, and the
   * run's end asks for this chain's (`builtAfterAt`). At a write that leaves
   * no chain of a repository at rest on it, what the store held of that
   * repository at an earlier one is forgotten, so the next write that leaves
   * one at rest owes a turn though the store then holds the same again, as after an archive of the one work
   * item that waited, for whose chain the turn under way then does nothing,
   * and its restore. At every write, what a search of a branch found is let go
   * of for each work item the store holds no more (`searched`).
   */
  private changed(): void {
    const waiting = new Set(this.resting().map(({ repository }) => repository.id));
    for (const id of this.seen.keys()) if (!waiting.has(id)) this.seen.delete(id);
    const all = this.store.workItems();
    for (const id of this.searched.keys()) if (!all.some(({ item }) => item.id === id)) this.searched.delete(id);
    if (waiting.size === 0) return;
    for (const id of waiting) {
      const now = this.readOf(all.filter(({ repository }) => repository.id === id));
      if (now === this.seen.get(id)) continue;
      this.seen.set(id, now);
      this.turnSoon(id);
    }
  }

  /** What the hold reads of the store of the work items given, as one text two reads are compared by (`changed`). */
  private readOf(held: readonly Held[]): string {
    return JSON.stringify(
      held.map(({ item }) => {
        const { chain, pullRequest } = item;
        return [item.id, item.baseBranch, item.branch, item.archivedAt !== null, chain?.state, chain?.atEnd, chain?.waits, chain?.state === "stopped" ? chain.says : null, pullRequest?.number, pullRequest?.state, pullRequest?.mergeCommit];
      }),
    );
  }

  /** Has the hold of each chain that rests on it read again, with each issue asked of GitHub again: a window connected, or a person has the lists read again (`daemon-clients.ts#ClientsSubject.readOutside`). */
  look(): void {
    this.issues.forget();
    for (const id of new Set(this.resting().map(({ repository }) => repository.id))) this.turnSoon(id);
  }

  /** The builds that wait for the work they are built after, each of which keeps the daemon for a time (`stay.ts`): this subject's own turn starts one once its hold passes, and no window is needed for it. One is unsettled where the last read of its hold did not read whole (`unread`), or GitHub did not answer the last read of the pull request of a work item it waits for. */
  waits(): Wait[] {
    const unanswered = (id: number): boolean => (this.store.workItem(id)?.item.pullRequest?.failure ?? null) !== null;
    return this.resting().map(({ item: { id } }) => ({ is: "build", workItemId: id, ...(this.unread.has(id) || (this.awaitedOf.get(id) ?? []).some(unanswered) ? { unsettled: true as const } : {}) }));
  }

  /** Reads the hold of each chain that rests on it again as `look` does, and settles once the turn it asked for in each repository has ended, with the start of each chain whose hold passed. */
  async readAll(): Promise<void> {
    const repositories = new Set(this.resting().map(({ repository }) => repository.id));
    this.look();
    // The turn's own step stands before this one in the repository's queue, so the turn is the last one of the repository by the time this step runs.
    await Promise.all([...repositories].map((id) => this.queueChange({ repository: id }, async () => undefined).then(() => this.turns.get(id))));
  }

  /** Has the hold of each chain of one repository that rests on it read again, after a commit that can change the block of a plan, which no write of the store tells of: the commit of a person's word (`daemon-wait-word.ts#WaitWordSubject.startWithout`), or one the read of a branch found as its new head (`daemon-reads.ts#ReadsSubject.readBranch`), and once a ring of the repository came or went in the lists (`daemon-rings.ts#RingsSubject.now`): one turn of the repository (`turnSoon`), which starts the chain where the hold passes, so a merge that ended the wait beside the commit starts it once. */
  readAgain(repositoryId: number): void {
    this.turnSoon(repositoryId);
  }

  /**
   * Asks for the hold's turn of one repository (`turn`), where none of it is
   * asked for that has not begun. The turn begins in a step of the
   * repository's queue of changes, so it reads the store after each change of the repository queued before it, and
   * after that repository's turn before it ended; the step itself waits for
   * nothing, so the turn's reads of git, its fetches and its calls of `gh` hold back no change queued after it.
   * Once the turn has ended, the next one that comes by itself is arranged (`arm`).
   */
  private turnSoon(repositoryId: number): void {
    if (this.queued.has(repositoryId)) return;
    this.queued.add(repositoryId);
    void this.queueChange({ repository: repositoryId }, async () => {
      this.turns.set(
        repositoryId,
        (this.turns.get(repositoryId) ?? Promise.resolve())
          .then(async () => {
            this.queued.delete(repositoryId);
            return this.turn(repositoryId);
          })
          .catch(() => [])
          .then((asked) => this.arm(repositoryId, asked)),
      );
    });
  }

  /**
   * Arranges the next turn of a repository that comes by itself, in place of
   * the one arranged before, while a chain of it rests on the hold: once the
   * first of the issues given, those the turn that ended asked GitHub of, is
   * asked for again (`issue-done-reads.ts#IssueDoneReads.dueAt`), or after the
   * rest wait where it asked of none.
   */
  private arm(repositoryId: number, asked: readonly number[]): void {
    clearTimeout(this.timers.get(repositoryId));
    this.timers.delete(repositoryId);
    if (this.isClosed() || !this.resting().some(({ repository }) => repository.id === repositoryId)) return;
    const wait = (this.issues.dueAt(repositoryId, asked) ?? Date.now() + this.restMs()) - Date.now();
    this.timers.set(repositoryId, setTimeout(() => this.turnSoon(repositoryId), Math.max(0, wait)).unref());
  }

  /**
   * The hold's turn of one repository: for each chain of that repository
   * that rests on the hold (`resting`), it reads the hold at the worktree's
   * head (`holdOf`) outside the queue of the repository's changes, and then, in one step of that queue, for each chain read that
   * still rests as it did before the read, is not archived, runs no run and
   * stands in the store, writes it again with the sentence and the issues it waits for where the hold
   * holds and either is another, and starts it where the hold passes,
   * one start after another, since `ChainStartSubject.startResting` takes
   * no step of the queue of its own. A read that throws, a plan whose block
   * does not read among it, starts the chain too, whose run reads the hold
   * again and stops with the sentence (`frame/design.md` P10 of #917). A hold
   * that passes starts the chain whether or not its branch holds the work it
   * waited for, since the run's read of the hold at the step `build` owes the
   * merge of the base where it does not (`builtAfterAt`). A start refused
   * is stored as `ChainStartSubject.storeRefusal` does, and not at all where the chain runs. A
   * work item whose worktree holds no directory that names its branch is
   * passed over. The step keeps the work items each chain it leaves
   * at rest waits for (`waitedFor`), and where a resting chain waits for any,
   * it arranges the watch's next turn, which looks for their pull requests and
   * reads those of the archived among them. A daemon that closes
   * ends the turn at its next chain, and its step then starts nothing. It
   * gives the issues it asked GitHub of.
   */
  private async turn(repositoryId: number): Promise<number[]> {
    const asked: number[] = [];
    const read: { id: number; resting: Chain; hold: Hold | null }[] = [];
    for (const held of this.resting().filter(({ repository }) => repository.id === repositoryId)) {
      if (this.isClosed()) return asked;
      const { item } = held;
      const resting = item.chain;
      const directory = item.branch === null ? null : workItemDirectory(item.worktree, item.branch);
      if (directory === null || resting === null) continue;
      let hold: Hold | null;
      try {
        const now = await this.holdOf(held, relative(item.worktree, directory), await worktreeHead(item.worktree));
        hold = now.hold;
        asked.push(...now.asked);
        if (now.unread) this.unread.add(item.id);
        else this.unread.delete(item.id);
      } catch {
        hold = null;
      }
      read.push({ id: item.id, resting, hold });
    }
    await this.queueChange({ repository: repositoryId }, async () => {
      for (const { id, resting, hold } of read) {
        const now = this.store.workItem(id)?.item;
        // A start, a write of the chain, an archive or a delete while git was read leaves it to what moved it.
        if (now?.archivedAt !== null || now.chain !== resting || this.chains.has(id) || this.isClosed()) continue;
        this.keepAwaited(id, hold);
        if (hold?.waits === true) {
          if (hold.says !== resting.says || JSON.stringify(hold.waitsFor) !== JSON.stringify(resting.waitsFor)) this.chainSet(id, { ...resting, says: hold.says, waitsFor: hold.waitsFor });
          continue;
        }
        try {
          await this.startResting(id);
        } catch (error) {
          this.storeRefusal(id, "prerequisites", error);
        }
      }
      if (this.waitedFor().size > 0) this.scheduleWatch();
    });
    return asked;
  }

  /**
   * The hold of the work item at the head given, the base as its ref stands
   * after the hold's fetch, or null where it names none, the issues GitHub was asked of, and whether one of those or a fetch of the base was not answered. The plan's block is
   * read at the head with the issue of the head's `issue.md` as the work
   * item's own (`prerequisites-record.ts#readPrerequisites`), whose refusal
   * throws a `ChainStop` with `planUnreadSays` and what the person does; a head that holds no plan, and
   * a plan that names none, hold nothing. Otherwise each issue is looked up
   * among the work items `prerequisite-hold.ts#besideOn` gives, by the issue its record names
   * (`issueOf`), and each is read as `prerequisiteOf` reads it. What a ring is
   * judged by is what the lists judge it by (`PrerequisitesUses.ringItems`), and no plan
   * of another work item is read here. The base is the work item's stored
   * base branch, local where git reads that name as a local branch
   * (`worktree-bases.ts#baseRef`), and one whose name git reads as no branch
   * holds no merge commit. Whether the base holds a merge commit is asked
   * through one `take-base.ts#baseHoldsRead` for the read, which fetches a
   * remote's base once where it does not, and a fetch that failed gives its
   * reason to the sentence (`HoldBase.fetchFailed`). GitHub is asked last, and
   * only of the issues that hold the build by then and the others on a ring
   * with them, whatever the daemon holds of them (`Hold.asks`), all at once: its answer can give a closing commit
   * the base holds, by the same read of the base, and can show another ring,
   * whose issues are then asked too. Where the hold passes on
   * a merged pull request that names no merge commit (`Hold.unnamed`), a
   * remote's base is fetched for it (`take-base.ts#fetchForHold`) before its
   * commit is read, and a fetch that fails there leaves the base as the clone
   * holds it and the hold as it passed.
   */
  private async holdOf({ item, repository }: Held, inside: string, head: string): Promise<{ hold: Hold; base: TakenBase | null; asked: number[]; unread: boolean }> {
    const plan = await fileAt(item.worktree, head, `${inside}/${FRAME_FOLDER}/${PLAN_FILE}`);
    const issue = plan === null ? null : await fileAt(item.worktree, head, `${inside}/${ISSUE_FILE}`);
    const own = issue === null ? null : (readIssueRecord(issue)?.number ?? null);
    let named: number[];
    try {
      named = plan === null ? [] : readPrerequisites(plan, own);
    } catch (error) {
      if (!(error instanceof PrerequisitesUnread)) throw error;
      throw new ChainStop(`${planUnreadSays(`${inside}/${FRAME_FOLDER}/${PLAN_FILE}`, error)}. Correct the plan there, commit it on the work item's branch and start the chain again`);
    }
    if (named.length === 0) return { hold: { waits: false, commits: [], unnamed: false }, base: null, asked: [], unread: false };
    const { baseBranch } = item;
    const ref = baseBranch === null ? null : await baseRef(repository.folder, baseBranch);
    const base: HoldBase = { name: baseBranch ?? (item.baseCommit ?? "").slice(0, 7), local: ref?.startsWith("refs/heads/") === true };
    const read = ref === null || baseBranch === null ? null : baseHoldsRead(this.fetches, repository.folder, baseBranch, ref);
    const holds = (commit: string): Promise<boolean> => read?.holds(commit) ?? Promise.resolve(false);
    const found = new Map<number, Prerequisite[]>();
    for (const other of besideOn({ item, repository }, this.store.workItems())) {
      const { issue: its, inside: within } = await this.issueOf(other);
      if (its !== null && named.includes(its.number)) found.set(its.number, [...(found.get(its.number) ?? []), await this.prerequisiteOf(other, its, within, holds)]);
    }
    const done = new Map<number, IssueDone>();
    let hold: Hold;
    for (;;) {
      const failure = read === null ? null : await read.fetchFailed();
      hold = prerequisiteHold(named, item.id, failure === null ? base : { ...base, fetchFailed: failure }, (number) => found.get(number) ?? [], this.ringItems({ id: item.id, named }), done);
      const asks = hold.waits ? hold.asks.filter((number) => !done.has(number)) : [];
      if (asks.length === 0) break;
      for (const [number, gave] of await Promise.all(asks.map(async (number) => [number, await this.issues.read(repository, number, holds)] as const))) done.set(number, gave);
    }
    // A pass on a merged pull request that names no merge commit takes the base as its remote holds it.
    if (!hold.waits && hold.unnamed && ref !== null && baseBranch !== null) await fetchForHold(this.fetches, repository.folder, baseBranch, ref);
    const commit = ref === null || baseBranch === null ? null : await commitNamed(repository.folder, ref);
    return { hold, base: commit === null || baseBranch === null ? null : { name: baseBranch, commit }, asked: [...done.keys()], unread: (read !== null && (await read.fetchFailed()) !== null) || [...done.values()].some(({ is }) => is === "unread") };
  }

  /**
   * The issue a work item was picked from, and the directory of its records
   * from the top of its tree (`inside`), or null where none is found. Where
   * its worktree holds the directory that names its branch, the issue is its
   * `issue.md` there. Where it holds none, as after an archive that removed
   * the folder, the directory is the one under the records root's `threads/`
   * at the branch, read through the clone's git, whose `routing.md` names the
   * branch, where exactly one does, as `decision-record.ts#workItemDirectory`
   * finds one on disk, and the issue is its `issue.md` at the branch. The
   * search asks git for one list of the plain files the branch's commit holds
   * under `threads/` and for the bytes of each `routing.md` and `issue.md` of
   * them at once, so it costs the same however many folders stand there. What
   * that search found is kept while the branch stands at the commit it was
   * read at (`searched`), and nothing of a search git failed in, which finds
   * neither. Where that is another issue than the one the lists carry for the
   * work item, the lists' issue is the work item's, and no directory is found,
   * since the branch may hold other work by then. Where
   * neither gives an issue, it is the one the lists carry for the work item
   * (`PrerequisitesUses.recordsRead`), as after an archive that removed the
   * folder and a delete of the branch, and null where they carry none.
   */
  private async issueOf({ item, repository }: Held): Promise<{ issue: WorkItemIssue | null; inside: string | null }> {
    const { branch } = item;
    const directory = branch === null ? null : workItemDirectory(item.worktree, branch);
    let inside = directory === null ? null : relative(item.worktree, directory);
    let issue: WorkItemIssue | null = null;
    if (directory !== null) {
      try {
        const text = repositoryFileText(join(directory, ISSUE_FILE));
        issue = text === null ? null : readIssueRecord(text);
      } catch {
        // The record last read stands for a file that cannot be read.
      }
    } else if (branch !== null) {
      const at = await commitNamed(repository.folder, branch);
      let found = this.searched.get(item.id);
      if (at !== null && found?.at !== at) {
        found = undefined;
        try {
          const signal = AbortSignal.timeout(gitLimitMs());
          const files = [...(await filesUnderThreads(repository.folder, at, signal))].filter(([path]) => dirname(dirname(path)) === THREADS && [ROUTING_FILE, ISSUE_FILE].includes(basename(path)));
          const bytes = await bytesOf(repository.folder, files.map(([, object]) => object), signal);
          if (files.some(([, object]) => !bytes.has(object))) throw new Error("git holds no bytes of a file the branch's commit names");
          const texts = new Map(files.map(([path, object]) => [path, bytes.get(object)?.toString("utf8")]));
          const naming = [...texts].filter(([path, text]) => basename(path) === ROUTING_FILE && declaredBranch(text ?? "") === branch).map(([path]) => dirname(path));
          const one = naming.length === 1 ? (naming[0] ?? null) : null;
          const text = one === null ? null : (texts.get(`${one}/${ISSUE_FILE}`) ?? null);
          found = { at, issue: text === null ? null : readIssueRecord(text), inside: one };
          this.searched.set(item.id, found);
        } catch {
          // Git could not read the branch, so the next read of the hold searches it again.
        }
      }
      if (at !== null && found !== undefined) ({ issue, inside } = found);
      // A branch whose records name another issue than the lists carry may have been given to other work since, as after a delete of the branch and a new work item of the same title, so its records are not read as this work item's.
      const carried = this.recordsRead.get(item.id)?.issue ?? null;
      if (carried !== null && issue !== null && issue.number !== carried.number) {
        issue = carried;
        inside = null;
      }
    }
    return { issue: issue ?? this.recordsRead.get(item.id)?.issue ?? null, inside };
  }

  /**
   * A work item of a named issue as the hold reads it (`Prerequisite`): its
   * id, its issue's title, whether it is archived, its chain and its stored pull
   * request as the store holds them; whether the base holds the pull
   * request's merge commit, asked through `holds` only for one that reads
   * `merged` and names one; and whether its route opens a pull
   * request, read from its routing's `Destination` row only where its chain
   * rests at the end of its route, the one state that reads it. Its records
   * are read at its branch through the clone's git, whether or not its
   * worktree stands, in `inside`, the directory `issueOf` found, and none
   * are read where it found none.
   */
  private async prerequisiteOf({ item, repository }: Held, issue: WorkItemIssue, inside: string | null, holds: (commit: string) => Promise<boolean>): Promise<Prerequisite> {
    const { chain, pullRequest, branch } = item;
    const at = async (file: string): Promise<string | null> => (inside === null || branch === null ? null : fileAt(repository.folder, branch, `${inside}/${file}`));
    const merged = pullRequest?.state === "merged";
    const ended = chain?.state === "rested" && chain.atEnd === true;
    const routing = ended ? await at(ROUTING_FILE) : null;
    const commit = merged ? pullRequest.mergeCommit : undefined;
    const baseHolds = commit !== undefined && (await holds(commit));
    return { id: item.id, title: issue.title, archived: item.archivedAt !== null, chain, opensPullRequest: routeRows(routing ?? "")?.destination === OPEN_PULL_REQUEST, pullRequest, baseHolds };
  }
}
