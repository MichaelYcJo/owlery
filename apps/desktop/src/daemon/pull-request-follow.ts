// What the watch does to an open pull request for a commit of its branch, one
// subject of the daemon's pull request (`daemon-pull-request.ts`, which makes
// it): it writes the inspection cleared at GitHub's head into the body, where
// that head is a commit Owlery did not send (`follow`), and it sends the
// commits of marks that alone part the branch from the pull request (`send`,
// #2097). Both compose the body from the same reads (`sending`), and both go
// through `pull-request-send.ts`. Which commits are of marks and what a failed
// send says stand in `unsent-marks.ts`, and whether marks are to be sent now
// is `chain/pull-request.ts#mergeOwed`'s.
import { join } from "node:path";
import type { HeavyRead } from "../shared/protocol-decisions";
import type { PullRequest } from "../shared/protocol-github";
import { headRecord } from "./branch-record";
import { branchHead } from "./branch-since-base";
import { bodyUnwrittenSays } from "./chain/says";
import { recordedRead } from "./chain/standing";
import { commitNamed } from "./commit-reads";
import { type CutStageFilesSubject, REWRITES } from "./cut-stage-files";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { ReadsSubject } from "./daemon-reads";
import type { WordSubject } from "./daemon-word";
import type { BranchReading } from "./daemon-work-items";
import { type GitHubCli, PR_REST_POLL_MS, pushTarget, viewPullRequest } from "./github";
import type { Ledger } from "./ledger";
import { failedLine } from "./merge-end";
import { branchRefs, earlierOf, pushedAs } from "./pull-request-find";
import { clearedBody, followCleared, sendMarks } from "./pull-request-send";
import { NOT_REWRITTEN, type RewriteReads, type SaidRewrite, rewriteFailureSays, rewriteOf, unrewrittenSays, withHold } from "./pull-request-watch";
import { placePath } from "./record-source";
import type { Held, RepositoryStore } from "./repositories";
import { routeRows } from "./routing-declaration";
import { type BaseTestRunner, namedCheck, testRunnerAt } from "./test-runner";
import { type FailedSend, FailedSends, marksAlone } from "./unsent-marks";

/** The state of the daemon this subject reads, and the acts of other subjects it calls, each by name. */
export interface PullRequestFollowUses {
  options: { prRestPollMs?: number };
  store: Pick<RepositoryStore, "workItems">;
  /** The cost ledger, whose entries of a work item the body carries. */
  ledger: Pick<Ledger, "readSettled">;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, BranchReading>;
  inspectionOf: ReadsSubject["inspectionOf"];
  inFreeWorktree: WordSubject["inFreeWorktree"];
  pullRequestBodyFile: (workItemId: number) => { file: string; remove: () => void };
  /** Which heavy decisions of the work item the person has not read, for the body (`daemon-pull-request.ts#PullRequestSubject.unreadOf`). */
  unreadOf: (workItemId: number) => ((decision: HeavyRead) => boolean) | null;
  /** What a push for the work item's pull request asks and tells of the repository's push hook (`daemon-pull-request.ts#PullRequestSubject.pushHooks`). */
  pushHooks: PullRequestSubject["pushHooks"];
  /** Tells what a stage left before a body is rewritten (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`). */
  cutFiles: Pick<CutStageFilesSubject, "beforeTaking">;
}

/** What `follow` gives: the pull request, and how many open ones of the branch GitHub listed, where it listed them. */
export interface Followed {
  read: PullRequest;
  listed?: number;
}

/** What `send` is given: the pull request as the read gave it, the branch's head and the work item's directory there, whose commits after GitHub's head are marks alone, the person's `gh`, what the bases name in `Test runner`, whether nothing of the work item runs or stands stopped (`merge-holds.ts#standsStill`), and what keeps the push back as the daemon holds it when it is asked. */
export interface MarksToSend<W> {
  read: PullRequest;
  head: string;
  directory: string;
  branch: string;
  cli: GitHubCli;
  testRunner: BaseTestRunner;
  still: boolean;
  inTheWay: () => W | null;
}

/** How `send` ended: with the pull request to store, `sent` where the marks stand on GitHub now; or with nothing sent, since something was under way in the worktree, the branch moved off the commit or the caller's `inTheWay` named what kept it back. */
export type SendEnd<W> = { read: PullRequest; sent: boolean } | { by: W | "busy" | "moved" };

export class PullRequestFollow {
  // The head on GitHub whose body's rewrite failed, by the work item's id, with the machine's clock when it failed and the sentence that read stored, so the watch asks gh again at that head only once `prRestPollMs` has passed, and each read before then stores that sentence again (`follow`).
  private readonly follows = new Map<number, SaidRewrite>();
  private readonly sends = new FailedSends();

  constructor(private readonly uses: PullRequestFollowUses) {}

  /** The least time between two tries of a body or of a send that failed at one commit. */
  private get restMs(): number {
    return this.uses.options.prRestPollMs ?? PR_REST_POLL_MS;
  }

  /** What a body for `head` is sent by: the names the remote holds the branch under, what git reads the branch's commits from, and the body composed for that head. */
  private async sending({ repository, item }: Held, branch: string, directory: string, head: string): Promise<{ branches: [string, ...string[]]; from: string; composed: () => ReturnType<typeof clearedBody> }> {
    // GitHub names the pull request's branch as the remote holds it, which may differ from the local name, as where the person pushed the branch under another name and the look found its pull request by that name (`pull-request-find.ts#pushedAs`), or is one of two, as where a stage pushed the local name and failed before it wrote the upstream. Where git holds no name of it on a remote, the local name is the one left to ask by.
    const [first = branch, ...others] = pushedAs(branch, await branchRefs(repository.folder, [{ branch, baseBranch: item.baseBranch, directory: placePath({ folder: item.worktree, directory }), earlier: earlierOf({ repository, item }, this.uses.store.workItems()) }]), item.baseBranch);
    // The bases the chain reads the branch against, in its order (`daemon-chain-run.ts#ChainRunSubject.chainBase`), of which git reads the branch's commits from the first it names.
    const bases = [await recordedRead(item.worktree, directory, head, [item.baseBranch]), item.baseBranch, item.baseCommit];
    let from: string | null = null;
    for (const base of bases) if (from === null && base !== null && (await commitNamed(item.worktree, base)) !== null) from = base;
    return { branches: [first, ...others], from: from ?? head, composed: async () => clearedBody(item.worktree, directory, head, await this.uses.ledger.readSettled(item.id, item.createdAt), namedCheck(await testRunnerAt(item.worktree, bases)), this.uses.unreadOf(item.id), item) };
  }

  /**
   * Rewrites the body of the pull request the watch or the adoption read (`read`) where
   * `pull-request-watch.ts#rewriteOf` rewrites it: an open one whose head on
   * GitHub is a commit the daemon did not send, as one the person pushed or
   * one the look found open (`daemon-pull-request.ts#PullRequestSubject.adopt`, which stores its `pushed` as `""`),
   * where the branch stands at that commit when git is asked at this read,
   * the inspection at that commit is cleared, and the worktree holds the
   * directory of its records. It reads the branch's head itself where the
   * daemon's reading of the branch is missing or stands at another head than
   * GitHub's, as one kept from before the last client left, and the
   * inspection there only where the branch stands at GitHub's head; it asks
   * git once at a read either way. It puts that head's inspection section, its
   * section of the screenshots' links, its back's section and its path's section into the body,
   * as the pull request stage does for a head it pushes
   * (`pull-request-send.ts#followCleared`), and pushes nothing. So a pull
   * request a person's press opened under a routing that sends the chain to
   * no pull request carries the newest cleared inspection once its head
   * does, as one the chain opened. It gives the pull request with that head
   * as the commit sent where the body went, and as it was given otherwise.
   * It lists the branch's open pull requests under the names the remote holds
   * the branch under, as the look finds a pull request
   * (`pull-request-find.ts#pushedAs`), up to the one the pull request it
   * follows stands on, and under the local name where git holds none, and sets aside a fork's pull request of that name other than
   * the one it follows, as the look sets a fork's aside. Where it is left
   * with other than one it rewrites none and reads again at the next read.
   * A failure is logged, the body stays as it was, and that head is tried
   * again only once `prRestPollMs` has passed since the failed try
   * (`follows`). Where the rewrite was owed and
   * did not go, because a step failed, the worktree holds no directory of
   * the records, GitHub lists other than one open pull request of the branch,
   * or a failed try at that head still rests, the pull request it gives holds
   * the sentence that says why in `rewriteFailure`
   * (`pull-request-watch.ts#rewriteFailureSays`); where none was owed, as at
   * a head the branch no longer stands at, or the body went, it holds none.
   * It first asks what a merge asks of what a stage left
   * (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`), and holds why it waits as the person's.
   * Where GitHub lists other than one, it holds `heldForPerson` too, since
   * only a person closes or opens one there, and where the body as the person
   * left it refuses the rewrite at each try (`pull-request-send.ts#followCleared`);
   * any other failed try may go at the next one, but where the body was owed
   * for marks Owlery itself had sent and could not write them in (`send`), a
   * second failed try at that head is the person's too. A
   * worktree with no such directory gives the line no cleared inspection.
   * The inspection section names the check that the base the chain reads the
   * branch against names in `Test runner`, as the stage's does. Beside the pull
   * request it gives how many open ones of the branch GitHub listed, only where
   * it listed them.
   */
  async follow({ repository, item }: Held, read: PullRequest, cli: GitHubCli): Promise<Followed> {
    // The daemon reads the branch only while a client is connected (`daemon-reads.ts#ReadsSubject.scheduleCommitRead`) and keeps its last reading after the last client leaves, so where it holds none, or holds one at another head than GitHub's, as one a pane's session moved past with no window connected, and the head is one the body may be rewritten for, git is asked for the branch's head now, as the merge asks it (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), and the inspection is read only where the branch stands at GitHub's head, the one head `rewriteOf` rewrites at.
    let reading: RewriteReads["reading"] = this.uses.branches.get(item.id);
    let head: string | null | undefined;
    if (reading?.head !== read.head && read.state === "open" && read.head !== read.pushed && item.branch !== null) {
      head = await branchHead(repository.folder, item.branch);
      reading = head === read.head ? { head, inspection: await this.uses.inspectionOf(item, head) } : undefined;
    }
    // The wait is measured on the machine's clock, as the watch's turns are (`pullRequestDue`).
    const reads = { reading, failed: this.follows.get(item.id), now: Date.now(), restMs: this.restMs };
    const rewrite = rewriteOf(read, item.branch, { ...reads, directory: (branch) => workItemDirectory(item.worktree, branch) });
    if (rewrite === null) {
      const says = unrewrittenSays(read, item.branch, reads);
      return { read: says === undefined ? read : { ...read, rewriteFailure: says, ...(says === reads.failed?.says && reads.failed.heldForPerson === true ? { heldForPerson: true } : {}) } };
    }
    const { branch, directory } = rewrite;
    const before = this.follows.get(item.id);
    // A reading at GitHub's head can be older than the branch, as where the stage pushed a later head while GitHub still lists the earlier one: the body is rewritten only for a head the branch still stands at, and git giving no head leaves it, so the next read judges again. Where git was asked above, it named GitHub's head, so a read asks git for the branch's head once. Either way no rewrite is owed at GitHub's head, so the read stores no sentence of one.
    if (head === undefined && (await branchHead(repository.folder, branch)) !== read.head) return { read };
    // The head's inspection may be an agent's own text until Owlery gives a record back.
    const waits = await this.uses.cutFiles.beforeTaking({ repository, item }, REWRITES);
    if (waits !== null) return { read: { ...read, rewriteFailure: waits, heldForPerson: true } };
    const body = this.uses.pullRequestBodyFile(item.id);
    try {
      const { branches, from, composed } = await this.sending({ repository, item }, branch, directory, read.head);
      const { listed, branch: remote } = await followCleared({ cli, worktree: item.worktree, branches, url: read.url, from, head: read.head, bodyFile: body.file, body: composed });
      return { listed, read: listed === 1 ? { ...read, pushed: read.head } : { ...read, rewriteFailure: rewriteFailureSays(read.head, { listed, branch: remote }), heldForPerson: true } };
    } catch (error) {
      // A try that failed before it met the body says nothing of a refusal only the person ends, so one stored at this head stands. The sentence of a wait for what a stage left is none.
      const stood = item.pullRequest?.personHold === "body" && item.pullRequest.head === read.head && item.pullRequest.rewriteFailure?.startsWith(NOT_REWRITTEN) === true && !(error instanceof Error && "heldForPerson" in error) ? item.pullRequest.rewriteFailure : undefined;
      const says = stood ?? rewriteFailureSays(read.head, { failed: error });
      const sent = before?.head === read.head && before.sent === true;
      const persons = stood !== undefined || sent || (error instanceof Error && "heldForPerson" in error) ? { heldForPerson: true as const } : {};
      this.follows.set(item.id, { head: read.head, at: Date.now(), says, ...(sent ? { sent } : {}), ...persons });
      console.error(`the body of pull request #${String(read.number)} was not rewritten for ${read.head.slice(0, 7)}: ${error instanceof Error ? error.message : String(error)}`);
      return { read: { ...read, rewriteFailure: says, ...persons } };
    } finally {
      body.remove();
    }
  }

  /**
   * Whether commits of marks alone part the branch, as git holds it now, from
   * the open pull request `asked` of a merge the routing there gives Owlery
   * into the base it merges into (H1's first two conditions), asked with no
   * read of GitHub, as right after the commit of a mark. It throws where git
   * does not answer.
   */
  async unsent({ repository, item }: Held, asked: PullRequest): Promise<boolean> {
    if (item.branch === null) return false;
    const head = await branchHead(repository.folder, item.branch);
    const recorded = head === null ? null : await headRecord({ repo: repository.folder, branch: item.branch }, head);
    if (head === null || recorded === null || routeRows(recorded.routing ?? "")?.merge !== "Owlery") return false;
    return (await pushTarget(item.worktree, item.baseBranch)).base === asked.base && marksAlone(repository.folder, recorded.directory, asked.head, head);
  }

  /**
   * Sends the marks that alone part the branch from its open pull request,
   * once `mergeOwed` answered that nothing the daemon judges itself holds the
   * merge, in the worktree's turn where that turn is free, and gives the pull
   * request as GitHub gives it after that, the head as the commit sent with
   * the body, and no longer with `marksUnsent`. What the push carries and what it refuses is
   * `pull-request-send.ts#sendMarks`'s. A send that failed says why in `held`
   * and is tried again only once `prRestPollMs` has passed. The first failure
   * calls nobody; a second at the same commit makes the hold the person's,
   * `head`, and takes `marksUnsent` off, and so it stays while Owlery goes on trying, through a turn that
   * was not free, until a send goes or the head moves (H2). Where the push went
   * and the body's write did not, the marks stand on GitHub, and `follow` writes
   * the body from the next read on. A pull request merged or closed by then is
   * given as GitHub gives it, with no hold.
   */
  async send<W>({ repository, item }: Held, { read, head, directory, branch, cli, testRunner, still, inTheWay }: MarksToSend<W>): Promise<SendEnd<W>> {
    const stored = item.pullRequest;
    const before = this.sends.stands(item.id, head, stored?.url === read.url && stored.personHold === "head" ? (stored.held ?? null) : null);
    // From the second failure on the lists no longer say that the push is Owlery's alone, whatever runs in the work item.
    const { marksUnsent: _marks, ...sent } = read;
    const held = ({ says, persons }: FailedSend): SendEnd<W> => ({ sent: false, read: withHold(persons ? sent : read, { why: says, ...(persons ? { heldForPerson: true as const, ...(still ? { personHold: "head" as const } : {}) } : {}) }) });
    if (before !== undefined && FailedSends.rests(before, Date.now(), this.restMs)) return held(before);
    const body = this.uses.pullRequestBodyFile(item.id);
    try {
      const { branches, from, composed } = await this.sending({ repository, item }, branch, join(item.worktree, directory), head);
      const end = await this.uses.inFreeWorktree(item.worktree, () => sendMarks({ cli, worktree: item.worktree, branches, url: read.url, number: read.number, local: branch, routing: join(directory, ROUTING_FILE), baseBranch: item.baseBranch, from, at: read.head, head, bodyFile: body.file, body: composed, hooks: this.uses.pushHooks(item, join(item.worktree, directory), head), inTheWay }));
      if (end?.is === "moved") return { by: "moved" };
      if (end === null || end.is === "in-the-way") return before?.persons === true ? held(before) : { by: end === null ? "busy" : end.by };
      this.sends.drop(item.id);
      // What GitHub gives of the pull request now, its checks among it. Where that read fails, the next one gives it.
      const { inspected: _, ...after } = (await viewPullRequest(cli, read.url, () => Promise.resolve(testRunner)).catch(() => undefined)) ?? { inspected: false };
      if (end.is === "sent") return { sent: true, read: { ...sent, ...after, pushed: head } };
      // One merged or closed while the push ran waits for no body and no merge of Owlery's, so nothing is said of either.
      if ("state" in after && after.state !== "open") return { sent: true, read: { ...sent, ...after } };
      const says = rewriteFailureSays(head, { failed: end.error });
      this.follows.set(item.id, { head, at: Date.now(), says, sent: true });
      return { sent: true, read: { ...withHold(sent, { why: bodyUnwrittenSays }), ...after, rewriteFailure: says } };
    } catch (error) {
      console.error(`the marks up to ${head.slice(0, 7)} were not sent to pull request #${String(read.number)}: ${error instanceof Error ? error.message : String(error)}`);
      return held(this.sends.failed(item.id, head, failedLine(error), Date.now(), before));
    } finally {
      body.remove();
    }
  }

  /** Forgets the failed sends kept of the work item, as where it leaves the lists. */
  drop(workItemId: number): void {
    this.sends.drop(workItemId);
  }
}
