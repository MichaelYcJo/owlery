// The chain's stage that opens a work item's pull request or carries its head
// to the one open. The pull request's subject
// (`daemon-pull-request.ts#PullRequestSubject`) builds it once and holds it as
// `stage`, and the run of a chain calls it at the step `cleared`
// (`daemon-chain-run.ts`). What it reads of the daemon, and the acts of that
// subject and of others it calls, come by name (`PullRequestStageUses`).
import { join, relative } from "node:path";
import type { ChainStage } from "../shared/protocol-chain";
import type { BringUpSubject } from "./daemon-bring-up";
import { OPEN_PULL_REQUEST, pullRequestOwed } from "./chain/pull-request";
import { ChainStop, StageStopped, actWaitSays, pullRequestCarriesSays, pullRequestOpenSays, runningSays, stoppedSays } from "./chain/says";
import { type ChainBase, recordedRead } from "./chain/standing";
import type { Standing, Step } from "./chain/step";
import { CHAIN_STAGES_KEPT } from "./chain/store";
import { fileAt, worktreeHead } from "./commit-reads";
import { chainBranch } from "./daemon-chain-branch";
import type { PullRequestCommentsSubject } from "./daemon-pull-request-comments";
import type { PullRequestOptions, PullRequestSubject, PullRequestUses } from "./daemon-pull-request";
import { ROUTING_FILE } from "./decision-record";
import { PR_POLL_MS } from "./github";
import type { MergedMeanwhile } from "./merged-meanwhile";
import { earlierOf } from "./pull-request-find";
import { SendKept, clearedBody, sendHead } from "./pull-request-send";
import type { Held } from "./repositories";
import { routeRows } from "./routing-declaration";
import { testRunnerAt } from "./test-runner";
import type { WatchWaits } from "./watch-waits";
import type { ItemWrite, WorkItemWrites } from "./work-item-writes";

/** What the stage takes of the daemon and of the pull request's subject, each by name, as `daemon-pull-request.ts` states each. */
export interface PullRequestStageUses extends Pick<PullRequestUses, "store" | "ledger" | "isClosed" | "chainSet" | "pullRequestDue" | "workItems">, Pick<PullRequestSubject, "commandEnvironment" | "githubCli" | "pullRequestBodyFile" | "runs" | "unreadOf" | "pushHooks" | "storeRead"> {
  options: Pick<PullRequestOptions, "now" | "prPollMs">;
  mergedMeanwhile: Pick<MergedMeanwhile, "beforeCreate">;
  replaced: PullRequestCommentsSubject["replaced"];
  bringUp: Pick<BringUpSubject, "onStage">;
  waits: Pick<WatchWaits, "sent">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "begins" | "held" | "over" | "settled">;
}

export class PullRequestStage {
  constructor(private readonly uses: PullRequestStageUses) {}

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
   * that head commit, by its id, with the person's git to the branch that the
   * remote `github.ts#pushTarget` names holds the work item's branch under: the
   * branch's own name, unless its upstream names another branch on that remote
   * whose remote-tracking branch holds the work item's own `routing.md`
   * (`pull-request-find.ts#pushedTo`) and on which the person's `gh` lists
   * exactly one open pull request of the repository before the push. It
   * writes that branch as the local branch's upstream where the repository's `config` does not name it yet (`pull-request-send.ts#sendHead`), and takes that
   * branch's open pull requests from the person's
   * `gh`, of which it keeps those of this repository and, of those GitHub
   * lists from another repository's fork, only the one the work item stores
   * (`pull-request-send.ts#workItemsOwn`), so it neither edits nor stores a
   * stranger's fork pull request of the branch's name (#1510). Where it
   * keeps one, the stage replaces that body's inspection
   * section, its section of the screenshots' links, its back's section and
   * its path's section (`github.ts#withSections`),
   * putting the back's after the inspection section where the body holds
   * none, the links after the back's and the path below them, taking the links out where the
   * work item's `screenshots/` holds no file, and sends the body with `gh pr
   * edit`; where it keeps none, it opens one with `gh pr create`, ready, with
   * the title `github.ts#pullRequestTitle` makes of the work item's, its base
   * and the body `github.ts#pullRequestBody` composes. Before it sends either body, it counts the body's links
   * (`shot-links.ts#refuseUnlinked`), and right before it opens one it reads
   * the pull request the work item stores again, where it stores one, and,
   * whether or not it stores one, lists the merged ones of the branch's name,
   * and of the branch its upstream names where that is another, for the branch's
   * own (`merged-meanwhile.ts#MergedMeanwhile.beforeCreate`). It then reads the pull request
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
   * changes a path the repository's ignore rules ignore, with `chain/says.ts#ignoredSentSays`, or a `.env` file
   * the base's `Committed env files` does not name, with `env-files.ts#envSentSays`
   * (`env-files.ts#unsentPaths`), and no push, where no remote can be told
   * (`github.ts#pushTarget`), where `inspection.md` holds no verdict block at
   * the head, where git cannot be read for the branch's upstream, where the push, the writing of the upstream or a call of `gh` fails or passes its time
   * limit, where an answer of `gh` does not read, where the stored pull request, or one of the branch that the work item does not store, merged by the time it would open one, or whether one did cannot be read, where it keeps more than
   * one open pull request of the branch, where the body it keeps holds the
   * markers of any of Owlery's sections otherwise than once each, and where
   * the body it would send leaves a file under the work item's
   * `screenshots/` at the head without its link, naming each such file and
   * sending no body. It then throws a `StageStopped`
   * with the chain's sentence, and the stored pull request is as it was, but for that merge, which `beforeCreate` stores. The
   * pull request it stores is the one it read with the events of the stored
   * one at the same address (`storeRead`). A
   * daemon that closed meanwhile stores nothing. A stage that ended well
   * then tells the bring-up so, where a work item whose merge Owlery owes
   * takes its base's turn once the stage left its pull request open
   * (`daemon-bring-up.ts#BringUpSubject.onStage`); one that failed takes no
   * turn.
   *
   * Right before the push and right before `gh pr create` the stage looks
   * whether a change of the route waits for its commit and whether the work
   * item still takes writes (`begins`). Where one keeps it back, nothing more
   * is sent, a branch pushed before stays on the remote, and the stage is
   * taken off the chain's stages, so none stands as failed. Where an act was
   * asked for and does not hold the work item yet (`whyNoRun`), the chain's
   * sentence says what it waits for. It gives undefined
   * once a delete, an archive or a removal of the repository that was asked
   * for has its answer, and the chain's next turn then commits the change of
   * the route, stops for a work item that is gone or archived, or runs the
   * stage again where the act was refused.
   */
  async runPullRequest(held: Held, directory: string, standing: Standing, step: Extract<Step, { is: "cleared" }>, base: ChainBase): Promise<string | null | undefined> {
    const { item } = held;
    const { worktree, title } = item;
    const branch = chainBranch(item);
    const routing = await fileAt(worktree, standing.head, relative(worktree, join(directory, ROUTING_FILE)));
    const rows = routeRows(routing ?? "");
    const destination = rows?.destination ?? null;
    if (!pullRequestOwed(destination, item.pullRequest, standing.head)) {
      // An open pull request that already carries the head: the chain says that it is open.
      return destination === OPEN_PULL_REQUEST && item.pullRequest?.state === "open" ? pullRequestOpenSays(item.pullRequest.number) : null;
    }
    const env = await this.uses.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted, lost its folder or is in a repository being removed while the shell was asked.
    if (this.uses.isClosed()) throw new ChainStop("the daemon closed");
    const gone = this.uses.workItems.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.uses.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    const now = this.uses.options.now ?? Date.now;
    const working: ChainStage = { kind: "pull-request", round: step.round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: null };
    this.uses.chainSet(item.id, { ...before, says: runningSays("pull-request", step.round), stages: [...before.stages, working].slice(-CHAIN_STAGES_KEPT) });
    let body: { file: string; remove: () => void } | undefined;
    let failure: string | null = null;
    let kept = false;
    let says = "";
    try {
      const cli = this.uses.githubCli(env, worktree, "open the pull request");
      const head = await worktreeHead(worktree);
      if (head !== standing.head) throw new Error(`the worktree's head moved from ${standing.head.slice(0, 7)} to ${head.slice(0, 7)} while Owlery read the records`);
      body = this.uses.pullRequestBodyFile(item.id);
      // The bases `daemon-chain-run.ts#ChainRunSubject.chainBase` reads in its order, less the head it takes where none stands, since the head names no check.
      const { viewed, opened } = await sendHead({ cli, worktree, branch, head, from: base.reads, follows: item.pullRequest?.url ?? null, beforeCreate: (sent) => this.uses.mergedMeanwhile.beforeCreate(item.id, sent), begins: (write) => this.begins(item.id, write), hooks: this.uses.pushHooks(item, directory, head), baseBranch: base.branch, baseCommit: base.commit, earlier: earlierOf(held, this.uses.store.workItems()), title, testRunner: await testRunnerAt(worktree, [await recordedRead(worktree, directory, head, [item.baseBranch]), item.baseBranch, item.baseCommit]), bodyFile: body.file, body: async (runner) => clearedBody(worktree, directory, head, await this.uses.ledger.readSettled(item.id, item.createdAt), runner, this.uses.unreadOf(item.id), item) });
      const { read, ofRuns } = await this.uses.runs.reader(cli, item.id).among(viewed);
      if (this.uses.isClosed()) throw new ChainStop("the daemon closed");
      // The events of the pull request stand where the stage carried the head to the same pull request, so the person's set aside and hand stand (`storeRead`).
      this.uses.storeRead(item.id, { ...read, pushed: head, readAt: now(), failure: null }, ofRuns);
      this.uses.replaced(item.id);
      // GitHub lists the checks a push starts some seconds after it, so the watch reads the pull request again after the shorter wait, whatever this read gave.
      this.uses.pullRequestDue.set(item.id, Date.now() + (this.uses.options.prPollMs ?? PR_POLL_MS));
      this.uses.waits.sent(item.id);
      says = opened ? pullRequestOpenSays(viewed.number) : pullRequestCarriesSays(viewed.number, step.at);
    } catch (error) {
      if (this.uses.isClosed()) throw new ChainStop("the daemon closed");
      kept = error instanceof SendKept;
      failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
    } finally {
      body?.remove();
      this.uses.writes.over(item.id, "stage");
    }
    if (kept) {
      const left = this.uses.store.workItem(item.id)?.item.chain;
      const act = this.uses.workItems.whyNoRun(item.id) === null ? this.uses.writes.held(item.id) : null;
      if (left) this.uses.chainSet(item.id, { ...left, says: act === null ? before.says : actWaitSays(step.round, act), stages: left.stages.filter((stage) => stage !== working) });
      await this.uses.writes.settled(item.id);
      return undefined;
    }
    const ended: ChainStage = { ...working, state: failure === null ? "finished" : "failed", failure, endedAt: now() };
    const chain = this.uses.store.workItem(item.id)?.item.chain;
    if (chain) this.uses.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? ended : stage)) });
    if (failure !== null) throw new StageStopped(stoppedSays("pull-request", step.round, failure));
    // A work item whose merge Owlery owes takes its base's turn once the stage left its pull request open, so no other is brought up beside it while its checks run (H2 of #1081). A stage that failed takes none.
    await this.uses.bringUp.onStage(held, { merge: rows?.merge ?? null, destination });
    return says;
  }

  /** Notes a write of the stage's that starts in this step, or gives why it may not: the person changed the route, whose commit comes before anything the chain does, or the work item takes no write (`work-item-writes.ts#WorkItemWrites.begins`). */
  private begins(id: number, write: ItemWrite): string | null {
    if (this.uses.store.workItem(id)?.item.routeChange != null) return `your change of the route of work item ${String(id)} waits for its commit`;
    return this.uses.writes.begins(id, "stage", write);
  }
}
