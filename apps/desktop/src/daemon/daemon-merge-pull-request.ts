// The press of "Merge" in a work item's view, one subject of the daemon: the
// person's own merge of the work item's open pull request, through their
// `gh`, outside the chain (docs/aicd.md, "What holds for every workflow" 7).
// At the press it reads the branch's head with git, the inspection there and
// the pull request with `gh pr view` again, and the base's hotfix prefix
// (`hotfix-prefix.ts#basePrefix`), merges only where
// `../shared/merge-offer.ts#mergeOffer` offers the merge at what it read and
// the pull request's head on GitHub is the branch's head, and names that head
// to GitHub with `--match-head-commit`, so GitHub refuses a commit that
// landed after the read. It merges with the method both the repository and
// the base's rules on GitHub allow, the person's default among them where it
// is (`merge-method.ts`), and asks the merge in its turn of the base, after
// every merge into that base the daemon asked before it, the watch's among
// them (`merge-turns.ts`). In that turn it first tells what a stage left that
// the daemon's end cut or whose commit still waits, and refuses where that told something or could not
// (`cut-stage-files.ts`). It then asks the merge with the last look
// in the worktree's turn (`merge-ask.ts`), and refuses, with a sentence that
// says why, where something is under way in the worktree, where the pull
// request's base or the branch's head is not the one it read at the press,
// and where the person changed the work item's route after the press. The routing's `Merge` row, the base the person
// chose and the branches the person merges do not hold it, nor does a review's
// request for changes, which it does not read, nor the hold of a release that
// closes (`release-hold.ts`). Of the checks GitHub lists it
// reads one, the check that the work item's stored base, or the base the pull
// request merges into on GitHub, names in `Test runner`
// (`test-runner.ts#baseTestRunner`), and at a cleared head it merges only
// where that check passed at the head it read; GitHub enforces the base's
// required checks, and its refusal is the press's answer. A merge on a hotfix branch without a cleared inspection
// is kept with the repository before the press answers
// (`repositories.ts#RepositoryStore.addHotfixMerge`). The root (`daemon.ts#Daemon`) builds it once and passes
// it the state it reads and the acts of other subjects it calls
// (`MergePullRequestUses`).
//
// The presses of one work item run one at a time. The daemon's close ends
// each `gh` call under way and waits for the press, which then stores nothing
// (`close`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Inspection } from "../shared/protocol-chain";
import type { PullRequest } from "../shared/protocol-github";
import { mergeOffer } from "../shared/merge-offer";
import type { CommitMark } from "../shared/protocol-work-item";
import { branchHead } from "./branch-since-base";
import { workItemDirectory } from "./decision-record";
import { commitMarks } from "./inspection-sheet-records";
import type { WorkItemsSubject } from "./daemon-work-items";
import { type GitHubCli, type Viewed, ghCall, repositoryFacts, viewPullRequest, viewPullRequestUpdated } from "./github";
import { basePrefix, hotfixBranch } from "./hotfix-prefix";
import { type CutStageFilesSubject, chainRunsSays } from "./cut-stage-files";
import { type MergeAsked, askMerge } from "./merge-ask";
import { readMergeMethod } from "./merge-method";
import type { MergeTurns } from "./merge-turns";
import type { Held, RepositoryStore } from "./repositories";
import type { Counted, RunsKept } from "./run-checks";
import { type BaseTestRunner, baseTestRunner } from "./test-runner";
import type { WorkItemWrites } from "./work-item-writes";
import { withAttempts } from "./workflow-attempts";

/** The options of the daemon the press reads, each as `daemon.ts#DaemonOptions` states it. */
export interface MergePullRequestOptions {
  now?: () => number;
}

/** The state of the daemon the press reads and writes, and the acts of other subjects it calls, each by name. */
export interface MergePullRequestUses {
  /** The repositories and their work items, whose pull request the press stores. */
  store: Pick<RepositoryStore, "workItem" | "setWorkItem" | "addHotfixMerge">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** What was last read of each work item's branch, by the work item's id: its head, and the head that owes the step `reviewed` where the route takes no inspection. */
  branches: ReadonlyMap<number, { head: string; reviewed: string | null }>;
  /** The stage a pane of it runs, and the work item as the lists carry it, whose route the offer reads (`daemon-work-items.ts`). */
  workItems: Pick<WorkItemsSubject, "paneStageOf" | "workItemOf">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "held" | "begins" | "over">;
  /** The inspection a head of the work item's branch holds (`daemon-reads.ts#ReadsSubject.inspectionOf`). */
  inspectionOf: (item: Held["item"], head: string) => Promise<Inspection | null>;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` for a worktree, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, worktree: string, does: "merge the pull request") => GitHubCli;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** The turns of the daemon's merges into each base, which the watch's merges take too (`daemon-pull-request.ts#PullRequestSubject.mergeTurns`). */
  mergeTurns: Pick<MergeTurns, "take">;
  /** The workflow runs GitHub last gave of each pull request's head (`daemon-pull-request.ts#PullRequestSubject.runs`). */
  runs: Pick<RunsKept, "reader">;
  /** Tells what a stage left that the daemon's end cut or whose commit still waits, before the merge is asked (`cut-stage-files.ts#CutStageFilesSubject.beforeMerge`). */
  cutFiles: Pick<CutStageFilesSubject, "beforeMerge">;
  /** Runs an act in a worktree's turn where that turn is free (`daemon-word.ts#WordSubject.inFreeWorktree`). */
  inFreeWorktree: MergeAsked<never>["inFreeWorktree"];
}

/** A refusal of the press, whose message is the sentence the window shows under the button. */
class Refused extends Error {}

/** A sentence of `gh`'s or of git's, with its first letter in capitals and one full stop at its end. */
const sentence = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1).replace(/\.+$/u, "")}.`;

/** The first seven characters of a commit's name, as the window shows one. */
const short = (commit: string): string => commit.slice(0, 7);

/** The handler of the press, and its close. */
export class MergePullRequestSubject {
  private readonly closing = new AbortController();
  // Every press under way, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The last press of each work item, by the work item's id: the next press of that work item starts once it has ended.
  private readonly lastPress = new Map<number, Promise<void>>();

  constructor(
    private readonly options: MergePullRequestOptions,
    private readonly uses: MergePullRequestUses,
  ) {}

  /** Answers a client's `mergePullRequest`, after every earlier press of the same work item has ended: a `pullRequestMerged`, then the lists to every client, or an `error` with the press's sentence. */
  mergePullRequest(socket: WebSocket, message: Extract<ClientMessage, { type: "mergePullRequest" }>): void {
    const { requestId, workItemId } = message;
    const before = this.lastPress.get(workItemId) ?? Promise.resolve();
    // The route as the store holds it when the press comes, before it waits for an earlier press: a change stored later is the person's newer word.
    const route = this.uses.store.workItem(workItemId)?.item.route;
    const running = before.then(async () => {
      try {
        const { merged, under } = await this.press(workItemId, route);
        this.uses.send(socket, { type: "pullRequestMerged", requestId, workItemId, number: merged.number, url: merged.url, under });
        this.uses.broadcastInbox();
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId, message: error instanceof Refused ? error.message : sentence(error instanceof Error ? error.message : String(error)) });
      } finally {
        this.uses.writes.over(workItemId, "merge press");
      }
    });
    this.lastPress.set(workItemId, running);
    this.underWay.add(running);
    void running.then(() => {
      this.underWay.delete(running);
      if (this.lastPress.get(workItemId) === running) this.lastPress.delete(workItemId);
    });
  }

  /** Ends each `gh` call under way, starts none afterwards, and resolves once every press asked before has ended. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /**
   * The press itself: it refuses, with a sentence and before any `gh` is
   * called, where the daemon lists no such work item, it cannot run in it
   * (`work-item-writes.ts#WorkItemWrites.held`), it has no branch, its chain runs or a pane's stage stands,
   * it stores no pull request or a merged or closed one, the branch is gone,
   * or the offer read at the branch's head with the stored pull request, whose
   * head on GitHub is read again below, is not to merge, whose sentence names the commit that lapsed the inspection
   * where it lapsed (`lapseMarks`). The stored state of the check that runs
   * the suite refuses nothing there, since that check may have ended after the
   * store was written. At a cleared head it refuses there too where git could
   * not read `Test runner` at the work item's stored base, which may name a
   * check. It then reads the pull request with `gh pr view`, and with the base
   * that answer gives, which check the stored base or that base names
   * (`test-runner.ts#baseTestRunner`); a merge under the hotfix prefix reads no
   * such check. It stores what
   * it read (`store`), the named check's state at that head among it, and refuses where GitHub reads it merged or closed, or
   * where its head on GitHub is not the branch's head, or where Owlery cannot tell which check the two bases name, or where the offer read
   * again with what it read is not to merge, as for a draft, for a named check in any state but `passed`, or for a head that
   * is not the stored `PullRequest.pushed`, the commit Owlery last sent with the body, which a pull request found open stores as "" until its body carries the inspection. It reads the merge
   * methods the repository allows and the person's default with `gh repo
   * view`, and the rules on the base with `gh api`, and refuses where no
   * method stands (`merge-method.ts#readMergeMethod`). It then waits for its
   * turn of the base (`merge-turns.ts`), refuses there where what a stage
   * left that the daemon's end cut or whose commit still waits had to be told first
   * (`cut-stage-files.ts#CutStageFilesSubject.beforeMerge`), and merges with that method and
   * `--match-head-commit` at that head, with the last look in the worktree's
   * turn (`merge-ask.ts#askMerge`), ending its turn of the base once that act has
   * ended. It refuses where the act asked no merge: where something is under
   * way in the worktree, where the work item is one of those above by then, or one whose pull request, as the store holds it by then, the offer refuses, where the store holds another route
   * than `route`, the one it held when the press came, where the branch's head moved, and, with that read's sentence, where
   * the base is not the one it read, or that read or the one of the merge's message (`merge-message.ts`) fails. A change of the route
   * stored before the press stands in no way, though its commit was refused:
   * the press is the person's newer word. A press that asks no merge or that
   * GitHub refuses leaves the hold the watch stored, and whether that hold is
   * the person's, as they stood, until the watch's next read judges them, but
   * where its own read found the pull request merged, closed or at another
   * head (#1641's M16). Where `gh pr merge` fails it refuses with what `gh` printed; where
   * it goes through it stores the fields `gh pr view` reads again, or its
   * state `merged` alone where that read fails (`store`), and gives the
   * pull request with the offer it merged under, `cleared` or `hotfix`; a
   * merge under `hotfix` is kept with the repository first. A press the
   * daemon's close ended stores nothing.
   */
  private async press(workItemId: number, route: Held["item"]["route"] | undefined): Promise<{ merged: PullRequest; under: "cleared" | "hotfix" }> {
    const held = this.runnable(workItemId);
    const { repository, item } = held;
    const branch = item.branch as string;
    const stored = item.pullRequest;
    if (stored === null) throw new Refused(`Work item ${String(item.id)} has no pull request to merge.`);
    if (stored.state === "merged") throw new Refused(`Pull request #${String(stored.number)} merged already.`);
    if (stored.state === "closed") throw new Refused(`Pull request #${String(stored.number)} is closed, so it does not merge.`);
    const head = await branchHead(repository.folder, branch);
    if (head === null) throw new Refused(`The branch ${branch} is gone, so Owlery does not merge pull request #${String(stored.number)}.`);
    const [inspection, prefix] = await Promise.all([this.uses.inspectionOf(item, head), basePrefix(item.worktree, item.baseBranch)]);
    const hotfix = hotfixBranch(prefix, branch);
    const reading = this.uses.branches.get(item.id);
    const reviewed = reading?.head === head ? reading.reviewed : null;
    const commitMarks = await this.lapseMarks(item, head, inspection);
    // The route the window read its sentence from: the one the routing at the branch's head names stands over the stored answer. The two judgments below come only after a cleared head or a hotfix branch, where the route decides nothing.
    const { route: listed } = this.uses.workItems.workItemOf(held);
    // GitHub's head and the named check are read again below, so what the stored pull request holds of them judges nothing yet: the offer reads the head as the commit Owlery sent, and no check.
    const { testRunner: _stored, ...unjudged } = stored;
    const sought = this.refuseOffer({ ...item, route: listed, inspection, reviewed, commitMarks, hotfix, pullRequest: { ...unjudged, head: stored.pushed } });
    const reads = sought !== "hotfix";
    const chosen: BaseTestRunner = reads ? await baseTestRunner(item) : { is: "local" };
    if (chosen.is === "unreadable") throw new Refused(chosen.says);
    const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), item.worktree, "merge the pull request"), ended: this.closing.signal };
    const now = this.options.now ?? Date.now;
    let viewed: Counted<Omit<Viewed, "inspected">>;
    let runner: BaseTestRunner;
    try {
      const answer = await viewPullRequestUpdated(cli, stored.url, reads ? (into) => baseTestRunner(item, into) : undefined);
      const { inspected: _, ...fields } = answer.viewed;
      // What this press stores is what the window says of the checks until the watch reads again. The press judges the merge by neither.
      ({ read: viewed } = await this.uses.runs.reader(cli, item.id).among(fields));
      runner = answer.runner;
    } catch (error) {
      throw new Refused(`Owlery could not read pull request #${String(stored.number)} again: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`);
    }
    const base = viewed.base;
    const read = this.store(item.id, stored.url, (current) => withAttempts({ ...afterRead(current, viewed.state === "open" && viewed.head === current.head), ...viewed, readAt: now(), failure: null }, current));
    if (read === null) throw new Refused(this.closing.signal.aborted ? "The daemon closed before Owlery stored what it read." : `Work item ${String(item.id)} holds no pull request at ${stored.url} now, so Owlery does not merge it. Press Merge again.`);
    if (read.state === "merged") throw new Refused(`Pull request #${String(read.number)} merged already.`);
    if (read.state === "closed") throw new Refused(`Pull request #${String(read.number)} is closed, so it does not merge.`);
    if (read.head !== head) throw new Refused(`The head of pull request #${String(read.number)} on GitHub is ${short(read.head)}, and the branch's head is ${short(head)}, so Owlery does not merge it. Push the branch, or bring GitHub's head into it.`);
    if (runner.is === "unreadable") throw new Refused(runner.says);
    const under = this.refuseOffer({ ...item, inspection, reviewed, commitMarks, hotfix, pullRequest: read });
    let methods;
    try {
      ({ methods } = await repositoryFacts(cli));
    } catch (error) {
      throw new Refused(`Owlery does not merge pull request #${String(read.number)}, since gh repo view gave no merge methods: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}.`);
    }
    const { method, why } = await readMergeMethod((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd), base, methods);
    if (method === null) throw new Refused(why);
    const turn = this.uses.mergeTurns.take(repository.folder, base);
    try {
      await turn.ready;
      this.runnable(workItemId);
      const untold = await this.uses.cutFiles.beforeMerge(held);
      if (untold !== null) throw new Refused(untold);
      const pull = `pull request #${String(read.number)}`;
      const end = await askMerge({
        inFreeWorktree: this.uses.inFreeWorktree,
        worktree: item.worktree,
        folder: repository.folder,
        branch,
        cli,
        url: read.url,
        base,
        head,
        method,
        inTheWay: () => {
          // An archive, a delete, a removal of the repository or a chain's start that came while GitHub was asked, or while an earlier merge into the base took its turn, refuses the press with its own sentence. The store sets a new route at each change (`repositories.ts#RepositoryStore.setRoute`), so a change whose commit cleared it, or that needed none, is seen too.
          const { item: now } = this.runnable(workItemId);
          // The offer is judged again on the work item as the store holds it, whose chain or pull request the watch or a stage can have stored meanwhile. The rest of what it takes was read at the head this act names to GitHub.
          this.refuseOffer({ ...now, inspection, reviewed, commitMarks, hotfix, pullRequest: now.pullRequest });
          return now.route === route ? null : `You changed the route of work item ${String(item.id)} after you pressed Merge, so Owlery does not merge ${pull}. Press Merge again if it should still merge.`;
        },
        begins: () => {
          const gone = this.uses.writes.begins(item.id, "merge press", { is: "merge", number: read.number, base });
          return gone === null ? null : `Owlery does not merge the pull request: ${gone}.`;
        },
      });
      if (end.is === "busy") throw new Refused(`Something is under way in the worktree of work item ${String(item.id)}, such as a commit, so Owlery does not merge ${pull} now. Press Merge again once it has ended.`);
      if (end.is === "in-the-way") throw new Refused(end.by);
      if (end.is === "moved") throw new Refused(end.head === null ? `The branch ${branch} is gone, so Owlery does not merge ${pull}.` : `The branch's head moved from ${short(head)} to ${short(end.head)} after you pressed Merge, so Owlery does not merge ${pull}. Press Merge again to have Owlery judge the new head.`);
      if (end.is === "base" || end.is === "unread") throw new Refused(end.why);
      if (end.is === "refused") {
        if (this.closing.signal.aborted) throw new Refused("The daemon closed before GitHub answered the merge.");
        throw new Refused(`GitHub did not merge ${pull}: ${(end.error instanceof Error ? end.error.message : String(end.error)).replace(/\.+$/u, "")}.`);
      }
    } finally {
      turn.end();
    }
    let again: Counted<Omit<Viewed, "inspected">> | null;
    try {
      const { inspected: _, ...fields } = await viewPullRequest(cli, read.url, () => Promise.resolve(runner));
      // The press waited since it read the runs, and no later read asks how often one ran again.
      again = await this.uses.runs.reader(cli, item.id).atMerge(fields);
    } catch {
      again = null;
    }
    if (this.closing.signal.aborted) throw new Refused("The daemon closed before Owlery stored the merge.");
    // The answer goes before the lists that carry the merge (`mergePullRequest`), and the record of a hotfix merge before the answer.
    if (under === "hotfix") this.uses.store.addHotfixMerge(repository.id, { workItemId: item.id, branch, number: read.number, url: read.url, at: now() });
    // Where the store holds no pull request at the address now, GitHub still merged it, and the press answers with what it read.
    const merged = this.store(item.id, read.url, (current) => (again === null ? { ...withoutHeld(current), state: "merged" } : withAttempts({ ...afterRead(current), ...again, state: "merged", readAt: now(), failure: null }, current)), false) ?? { ...read, ...again, state: "merged" as const };
    return { merged, under };
  }

  /** The work item, where a press can run in it now: listed, not archived, not being deleted, in a repository not being removed, with its folder and a branch, with no chain running and no pane's stage standing. It throws the sentence of the first that fails. */
  private runnable(workItemId: number): Held & { item: { branch: string } } {
    const gone = this.uses.writes.held(workItemId);
    if (gone !== null) throw new Refused(`Owlery does not merge the pull request: ${gone}.`);
    const held = this.uses.store.workItem(workItemId) as Held;
    const { item } = held;
    if (item.branch === null) throw new Refused(`Work item ${String(item.id)} has no branch, so it has no pull request to merge.`);
    if (this.uses.chains.has(item.id)) throw new Refused(chainRunsSays(item.id));
    if (this.uses.workItems.paneStageOf(item) !== null) throw new Refused(`A pane of work item ${String(item.id)} runs a stage, so Owlery does not merge its pull request until the stage ends.`);
    return held as Held & { item: { branch: string } };
  }

  /** The commits the records at the head name, which name the commit that lapsed the inspection there (`inspection-sheet-records.ts#commitMarks`), read only where it lapsed: none otherwise, where the worktree holds no directory of the work item's, and where git could not say, which the log then says. */
  private async lapseMarks(item: Held["item"], head: string, inspection: Inspection | null): Promise<CommitMark[]> {
    const directory = workItemDirectory(item.worktree, item.branch);
    if (inspection?.state !== "lapsed" || directory === null) return [];
    try {
      return await commitMarks(item.worktree, directory, head, inspection);
    } catch (error) {
      console.error(`the commit that lapsed the inspection of work item ${String(item.id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return [];
    }
  }

  /** Refuses with the offer's sentence where what the merge offers at the values given is not to merge (`mergeOffer`), and gives what it merges under otherwise. */
  private refuseOffer(item: Parameters<typeof mergeOffer>[0]): "cleared" | "hotfix" {
    const offer = mergeOffer(item);
    if (offer === null || offer.is === "archive") throw new Refused("Owlery offers no merge of this pull request.");
    if (offer.is === "refused") throw new Refused(offer.why);
    return offer.is;
  }

  /**
   * Sets the fields `change` gives over the pull request the work item stores
   * now, which is where it is read: the fields that other parts of the daemon
   * stored while the press waited on `gh`, as a failed check's output, a
   * hand to the crafter, `pushed` and the comment events, stand as they are,
   * and the press sets only what its own read of GitHub gives
   * (`daemon-release-close.ts` keeps its read over its store the same way).
   * It stores nothing, and gives null, where the daemon has closed, the work
   * item is no longer listed, or the store holds no pull request at `url`,
   * and gives what it stored otherwise. It sends every client the lists where
   * it changed and `lists` is true.
   */
  private store(workItemId: number, url: string, change: (current: PullRequest) => PullRequest, lists = true): PullRequest | null {
    if (this.closing.signal.aborted) return null;
    const current = this.uses.store.workItem(workItemId)?.item.pullRequest;
    if (current == null || current.url !== url) return null;
    const pullRequest = change(current);
    if (this.uses.store.setWorkItem(workItemId, { pullRequest }) === true && lists) this.uses.broadcastInbox();
    return pullRequest;
  }
}

/** The pull request without `held`, `changesHold`, `releaseHold`, `personHold`, `unreadSince`, `heldForPerson`, `recordHold` and `marksUnsent`, which a read of GitHub sets again or leaves out. */
function withoutHeld({ held: _, changesHold: _changes, releaseHold: _release, personHold: _person, unreadSince: _since, heldForPerson: _heldFor, recordHold: _record, marksUnsent: _marks, ...rest }: PullRequest): PullRequest {
  return rest;
}

/** The pull request without `held`, `changesHold`, `releaseHold`, `personHold`, `unreadSince`, `heldForPerson`, `recordHold`, `marksUnsent`, `mergeState`, `inspectionCheck`, `testRunner` and `attempts`: why the watch held the merge, whose request for changes held it, which release held it, whether the hold is the person's, when the hour of failed reads it says began, whether only a person's act ends it, what the store keeps of a hold on the record, whether marks wait to be sent, what GitHub says of the merge, the newest run of the check `inspection`, the state of the check that runs the suite and how often a workflow ran again stand only where the read after gives them again; but the first eight stand as they were where `holdStands`, for a press whose read finds the pull request open at the same head, since that read judges no merge of Owlery's. */
function afterRead(pullRequest: PullRequest, holdStands = false): PullRequest {
  const { mergeState: _, inspectionCheck: __, testRunner: ___, attempts: ____, ...rest } = pullRequest;
  return holdStands ? rest : withoutHeld(rest);
}
