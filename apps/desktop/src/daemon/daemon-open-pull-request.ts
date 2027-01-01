// A person's press that opens a work item's pull request, one subject of the
// daemon (H4 of #64): outside the chain, at a cleared head, or on a hotfix
// branch without a cleared inspection (`hotfix-prefix.ts`). It reads again at
// the press what the window drew the control from
// (`../shared/pull-request-offer.ts`), and has the press's decisions taken
// from what it read (`pull-request-press.ts`), while it keeps each read, the
// send and the store in their order. It sends the head through the module the
// chain's pull request stage sends through (`pull-request-send.ts`), stores
// the pull request with the work item, so the watch reads its checks as it
// reads the chain's (`daemon-pull-request.ts`), and keeps each pull request
// it opened or tied on a hotfix branch with the repository
// (`repositories.ts#RepositoryStore.addHotfixPullRequest`). The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`OpenPullRequestUses`).
import { join, relative } from "node:path";
import type { WebSocket } from "ws";
import type { OpenPullRequest, PullRequestOpened } from "../shared/protocol-open-pull-request";
import type { ServerMessage } from "../shared/protocol";
import { branchHead } from "./branch-since-base";
import { recordedRead } from "./chain/standing";
import { commitNamed, fileReadAt } from "./commit-reads";
import { type CutStageFilesSubject, OPENS } from "./cut-stage-files";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { ReadsSubject } from "./daemon-reads";
import type { BranchReading, WorkItemsSubject } from "./daemon-work-items";
import { ROUTING_FILE, workItemDirectory } from "./decision-record";
import { PR_POLL_MS } from "./github";
import { basePrefix } from "./hotfix-prefix";
import type { Ledger } from "./ledger";
import { pressPlan, pressSays, pressTurn, sendFailedSays } from "./pull-request-press";
import { earlierOf } from "./pull-request-find";
import { type SendBody, type Sent, clearedBody, sendHead } from "./pull-request-send";
import type { Held, RepositoryStore } from "./repositories";
import type { AmongRuns } from "./run-checks";
import { testRunnerAt } from "./test-runner";
import type { WorkItemWrites } from "./work-item-writes";

/** The options of the daemon the press reads, each as `daemon.ts#DaemonOptions` states it. */
export interface OpenPullRequestOptions {
  now?: () => number;
  prPollMs?: number;
}

/** The state of the daemon the press reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface OpenPullRequestUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, whose entries of a work item a cleared head's body carries. */
  ledger: Pick<Ledger, "readSettled">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: ReadonlyMap<number, BranchReading>;
  /** When the watch next reads each work item's open pull request, by the work item's id, on the system's clock. */
  pullRequestDue: Map<number, number>;
  /** Fired once the daemon's close has waited for the commits under way: it ends the press's push, git's write of its upstream and its calls of `gh`. */
  ending: { readonly signal: AbortSignal };
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the press calls, by the name the root holds each subject under. */
  workItems: Pick<WorkItemsSubject, "workItemOf" | "paneStageOf">;
  pullRequest: Pick<PullRequestSubject, "commandEnvironment" | "githubCli" | "mergedMeanwhile" | "pullRequestBodyFile" | "pushHooks" | "runs" | "scheduleWatch" | "storeRead" | "unreadOf" | "waits">;
  inspectionOf: ReadsSubject["inspectionOf"];
  /** Runs an act in a worktree's turn, after every act asked for there before it (`daemon-word.ts#WordSubject.inWorktree`). */
  inWorktree: <T>(worktree: string, act: () => Promise<T>) => Promise<T>;
  /** Has what the work item owes a commit of, its branch's new name among it, tried in the worktree's turn (`daemon-word.ts#WordSubject.tryWord`). */
  tryWord: (held: Held) => void;
  /** Tells what a stage left whose commit is cut or still waits, and says why the press waits for it (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`). */
  cutFiles: Pick<CutStageFilesSubject, "holdsTaking" | "beforeTaking">;
  /** The writes under way and the acts that take a work item away (`work-item-writes.ts`). */
  writes: Pick<WorkItemWrites, "held" | "begins" | "over">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
}

/** What a press gives where it stored the pull request: the answer's fields after its request's id. */
type Pressed = Omit<PullRequestOpened, "type" | "requestId">;

/** The chain's newest stage, by when it started, whose rest a press had told, or null before any. */
type Settled = { stage: number | undefined } | null;

export class OpenPullRequestSubject {
  // The presses that have not ended, those that wait for their worktree's turn among them, for the daemon's close to wait for.
  private readonly presses = new Set<Promise<void>>();
  private readonly store: OpenPullRequestUses["store"];
  private readonly ledger: OpenPullRequestUses["ledger"];
  private readonly chains: OpenPullRequestUses["chains"];
  private readonly branches: OpenPullRequestUses["branches"];
  private readonly pullRequestDue: OpenPullRequestUses["pullRequestDue"];
  private readonly ending: OpenPullRequestUses["ending"];
  private readonly isClosed: OpenPullRequestUses["isClosed"];
  private readonly workItems: OpenPullRequestUses["workItems"];
  private readonly pullRequest: OpenPullRequestUses["pullRequest"];
  private readonly inspectionOf: OpenPullRequestUses["inspectionOf"];
  private readonly inWorktree: OpenPullRequestUses["inWorktree"];
  private readonly tryWord: OpenPullRequestUses["tryWord"];
  private readonly cutFiles: OpenPullRequestUses["cutFiles"];
  private readonly writes: OpenPullRequestUses["writes"];
  private readonly send: OpenPullRequestUses["send"];
  private readonly broadcastInbox: OpenPullRequestUses["broadcastInbox"];

  constructor(
    private readonly options: OpenPullRequestOptions,
    uses: OpenPullRequestUses,
  ) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.chains = uses.chains;
    this.branches = uses.branches;
    this.pullRequestDue = uses.pullRequestDue;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.workItems = uses.workItems;
    this.pullRequest = uses.pullRequest;
    this.inspectionOf = uses.inspectionOf;
    this.inWorktree = uses.inWorktree;
    this.tryWord = uses.tryWord;
    this.cutFiles = uses.cutFiles;
    this.writes = uses.writes;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
  }

  /** The presses that have not ended, which the daemon's close waits for. */
  underWay(): Promise<void>[] {
    return [...this.presses];
  }

  /**
   * Takes a client's `openPullRequest`: the press runs in the turn of the
   * work item's worktree, from before its first check until it has ended. So
   * of two presses of one work item the second reads what the first stored, a
   * chain's start asked for during the press makes its checks once the press
   * has ended, and a press asked for during a start reads the chain that start
   * ran. The turn goes on however the press ends. The press itself asks for no
   * turn of a worktree, no step of the queue of changes and no base's turn. A
   * start that waits for this turn holds one of the last two, so the press
   * waits for nothing that waits for it. A work item the daemon does not keep has no worktree, and its press is
   * refused with no turn. Where a stage of the chain may have left what a merge
   * waits for, the press leaves its turn with nothing sent, has that told in a
   * turn of its own, and either answers why it waits or presses once more
   * (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`). So neither the
   * head nor its inspection is taken where an agent's own commit changed the
   * records and Owlery has not given them back. The client is answered with `pullRequestOpened` once
   * the pull request is stored, before the lists that carry it, or with an
   * `error` that holds the refusal's sentence.
   */
  openAtRequest(socket: WebSocket, message: OpenPullRequest): void {
    const { requestId, workItemId } = message;
    const worktree = this.store.workItem(workItemId)?.item.worktree;
    const pressIn = (settled: Settled): Promise<Pressed | { owes: Held }> => (worktree === undefined ? this.press(workItemId, settled) : this.inWorktree(worktree, () => this.press(workItemId, settled)));
    const act = async (): Promise<void> => {
      try {
        let settled: Settled = null;
        let pressed = await pressIn(settled);
        while ("owes" in pressed) {
          const waits = await this.cutFiles.beforeTaking(pressed.owes, OPENS);
          if (waits !== null) throw new Error(waits);
          settled = { stage: pressed.owes.item.chain?.stages.at(-1)?.startedAt };
          pressed = await pressIn(settled);
        }
        this.send(socket, { type: "pullRequestOpened", requestId, ...pressed });
        this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) });
      } finally {
        this.writes.over(workItemId, "open press");
      }
    };
    const press = act();
    this.presses.add(press);
    void press.finally(() => this.presses.delete(press));
  }

  /**
   * One press. Where the daemon closed before its turn came, it refuses and
   * calls neither git nor `gh`. It refuses, calling neither git's push nor `gh`, where
   * `pull-request-press.ts#pressTurn` refuses from what the daemon holds:
   * a work item the daemon does not keep, one where nothing can run, one with
   * no branch, one whose daemon's chain runs and one for which a pane's stage
   * stands. It then reads the branch's head, the inspection there and the
   * base's hotfix prefix again, and refuses where
   * `pull-request-press.ts#pressPlan` refuses from them, and from the
   * `routing.md` that head holds. Where the refusal is for a branch's new name
   * no commit holds, it has that commit tried, which the worktree's turn makes
   * once this press has ended, with no wait for the pass. Where it would send,
   * and a stage may have left what is told first, it sends nothing and gives
   * the work item, unless `settled` names that stage. At a cleared head
   * it sends the body the chain's pull request stage sends
   * (`pull-request-send.ts#clearedBody`), which names the check that the base
   * the chain reads the branch against names in `Test runner`, and on a hotfix
   * branch the hotfix body. Where the sending would open a pull request while
   * the work item stores one, it reads the stored one again first, and, whether
   * or not it stores one, it then lists the merged pull requests of the
   * branch's name, and of the branch its upstream names where that is another.
   * Right before the push and right before the opening it looks whether the
   * work item still takes writes, and refuses where a person asked for its
   * delete, its archive or the removal of its repository meanwhile, naming the
   * branch where it was pushed before (`work-item-writes.ts#WorkItemWrites.begins`).
   * A merge of the branch's own it finds refuses the press, as a read or a
   * list that fails does
   * (`merged-meanwhile.ts#MergedMeanwhile.beforeCreate`, which stores the merge). It stores the pull request it opened or tied with the work item, with the comment
   * events and the failed-check events of the one it stored where both have
   * one address, judged against what it read, has the watch read
   * it again after the shorter wait, and under `hotfix` keeps it with the
   * repository where the repository holds none of its number. A daemon that
   * closed meanwhile stores nothing. It throws the refusal's sentence, and
   * where git or `gh` refused a sentence that holds their first line
   * (`pull-request-press.ts#sendFailedSays`).
   */
  private async press(workItemId: number, settled: Settled): Promise<Pressed | { owes: Held }> {
    if (this.isClosed()) throw new Error(pressSays("the daemon closed"));
    const turn = pressTurn(workItemId, { workItem: (id) => this.store.workItem(id), whyNoRun: (id) => this.writes.held(id), chainRuns: (id) => this.chains.has(id), paneStage: (item) => this.workItems.paneStageOf(item) });
    if ("refused" in turn) throw new Error(turn.refused);
    const { held, branch } = turn;
    const { item, repository } = held;
    const sends = await pressPlan(item, branch, {
      head: () => branchHead(repository.folder, branch),
      inspection: (at) => this.inspectionOf(item, at),
      prefix: () => basePrefix(item.worktree, item.baseBranch),
      reading: () => this.branches.get(item.id),
      listed: () => this.workItems.workItemOf(held),
      directory: () => workItemDirectory(item.worktree, branch),
      routing: (directory, at) => fileReadAt(item.worktree, at, relative(item.worktree, join(directory, ROUTING_FILE))),
      commitNamed: (name) => commitNamed(item.worktree, name),
    });
    if ("refused" in sends) {
      if (sends.nameWaits === true) this.tryWord(held);
      throw new Error(sends.refused);
    }
    if (this.cutFiles.holdsTaking(item) && (settled === null || settled.stage !== item.chain?.stages.at(-1)?.startedAt)) return { owes: held };
    const { head, from, under } = sends;
    const body = async (runner: string | null): Promise<SendBody> => (sends.under === "hotfix" ? { under: "hotfix", prefix: sends.prefix } : clearedBody(item.worktree, sends.directory, head, await this.ledger.readSettled(item.id, item.createdAt), runner, this.pullRequest.unreadOf(item.id), item));
    const file = this.pullRequest.pullRequestBodyFile(item.id);
    let sent: Sent;
    let shown: AmongRuns<Sent["viewed"]>;
    try {
      // A login shell with no gh is refused here, with the sentence that names it.
      const cli = { ...this.pullRequest.githubCli(await this.pullRequest.commandEnvironment(), item.worktree, "open the pull request"), ended: this.ending.signal };
      sent = await sendHead({ cli, worktree: item.worktree, branch, head, from, follows: item.pullRequest?.url ?? null, beforeCreate: (sent) => this.pullRequest.mergedMeanwhile.beforeCreate(item.id, sent), begins: (write) => this.writes.begins(item.id, "open press", write), hooks: this.pullRequest.pushHooks(item, workItemDirectory(item.worktree, branch), head), baseBranch: item.baseBranch, baseCommit: item.baseCommit, earlier: earlierOf(held, this.store.workItems()), title: item.title, testRunner: await testRunnerAt(item.worktree, [sends.under === "cleared" ? await recordedRead(item.worktree, sends.directory, head, [item.baseBranch]) : null, item.baseBranch, item.baseCommit]), bodyFile: file.file, body });
      shown = await this.pullRequest.runs.reader(cli, item.id).among(sent.viewed);
    } catch (error) {
      if (this.isClosed()) throw new Error(pressSays("the daemon closed"));
      throw new Error(sendFailedSays(error));
    } finally {
      file.remove();
    }
    if (this.isClosed()) throw new Error(pressSays("the daemon closed"));
    const now = this.options.now ?? Date.now;
    // Where the work item stores a closed pull request the person reopened on GitHub, `sendHead` finds it at its address, and its events stand with the person's set aside and hand and the checks' reads (`daemon-pull-request.ts#PullRequestSubject.storeRead`).
    this.pullRequest.storeRead(item.id, { ...shown.read, pushed: head, readAt: now(), failure: null }, shown.ofRuns);
    // GitHub lists the checks a push starts some seconds after it, so the watch reads the pull request again after the shorter wait.
    this.pullRequestDue.set(item.id, Date.now() + (this.options.prPollMs ?? PR_POLL_MS));
    this.pullRequest.waits.sent(item.id);
    this.pullRequest.scheduleWatch();
    if (under === "hotfix") this.store.addHotfixPullRequest(repository.id, { workItemId: item.id, branch, number: sent.viewed.number, url: sent.viewed.url, at: now() });
    return { workItemId: item.id, number: sent.viewed.number, url: sent.viewed.url, opened: sent.opened, under };
  }
}
