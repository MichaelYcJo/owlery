// The person's own git acts in a work item's Changes tab, and the person's
// save of a file in its Files tab, one subject of the daemon: a file or one
// hunk staged or unstaged (`index-acts.ts`), the index committed
// (`hand-commit.ts`), the branch pushed (`hand-push.ts`) and a file saved
// and committed alone (`hand-save.ts`), each in
// the worktree's turn that the daemon's own commits take too, so the acts
// and the commits of one worktree run git one at a time. A chain's
// start takes that turn for its checks and its entry among the running
// chains (`daemon-chain-start.ts#ChainStartSubject.beginChain`), so an act
// whose turn comes after a start reads the chain as running. Every act
// is refused where nothing runs in the work item
// (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), and every act but a
// save that commits nothing where it has no branch. An act that writes the
// index, commits or saves is also refused where what holds a person's change
// of its route holds (`word-tries.ts#owedWaits`), and one that commits where
// the worktree cannot now take a commit on its branch
// (`worktree-stands.ts#whyNoCommit`); a push sends commits that stand, so
// neither holds it. Whether each act is taken, and the sentence of each
// refusal, are decided from what this subject reads (`hand-git-act.ts`); the
// subject keeps each read, the worktree's turn, git's acts of the Changes tab
// and every answer, and their order, and a save's read of its file, its write
// and its commit are `hand-save.ts#saveFile`'s. The commit, a save's commit and the
// push run with the environment the pull
// request stage's push runs with, the `PATH` of the person's login shell. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`HandGitUses`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { IndexAct } from "../shared/protocol-hand-git";
import { COMMIT_LIMIT_MS, type CommitBounds } from "./bounded-git";
import { ACT_WORDS, type HandAct, actTurn, commitMessageTaken, indexRequestTaken, saveTurn, whyNoCommitSays } from "./hand-git-act";
import { commitStaged } from "./hand-commit";
import type { GitHubCli } from "./github";
import { NOT_PUSHED, PUSH_DOES, type PushDoes, pushWorkItem } from "./hand-push";
import { earlierOf } from "./pull-request-find";
import { saveFile, saveTaken } from "./hand-save";
import { changeIndex } from "./index-acts";
import type { Held, RepositoryStore } from "./repositories";
import type { WhatRuns } from "./word-tries";
import { whyNoCommit } from "./worktree-stands";

/** The state of the daemon the person's git acts read that other subjects share, and the acts of other subjects they call, each by name. */
export interface HandGitUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem" | "workItems" | "hookRan">;
  /** The last act that was asked for in each worktree, by the worktree: the worktree's turn, whose takers `daemon.ts#Daemon.wordCommits` lists, and which the daemon's close waits for. */
  turns: Map<string, Promise<void>>;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** What runs in the work item, as a try of a person's change of its route weighs it. */
  whatRuns: (item: Held["item"]) => WhatRuns;
  /** The bounds of every commit the daemon makes, which the acts that write the index, the commit and the push run under. */
  commitBounds: () => CommitBounds;
  /** The environment the pull request stage's push runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`), which the commit and the push run with. */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` for a worktree, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`), which the push asks for only where it lists the pull requests of a branch of another name. */
  githubCli: (env: Record<string, string>, worktree: string, does: PushDoes) => GitHubCli;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
}

export class HandGitSubject {
  private readonly store: HandGitUses["store"];
  private readonly turns: HandGitUses["turns"];
  private readonly whyNoRun: HandGitUses["whyNoRun"];
  private readonly whatRuns: HandGitUses["whatRuns"];
  private readonly commitBounds: HandGitUses["commitBounds"];
  private readonly commandEnvironment: HandGitUses["commandEnvironment"];
  private readonly githubCli: HandGitUses["githubCli"];
  private readonly isClosed: HandGitUses["isClosed"];
  private readonly send: HandGitUses["send"];
  private readonly broadcastInbox: HandGitUses["broadcastInbox"];

  constructor(uses: HandGitUses) {
    this.store = uses.store;
    this.turns = uses.turns;
    this.whyNoRun = uses.whyNoRun;
    this.whatRuns = uses.whatRuns;
    this.commitBounds = uses.commitBounds;
    this.commandEnvironment = uses.commandEnvironment;
    this.githubCli = uses.githubCli;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
  }

  /**
   * Stages or unstages a file or one hunk at a client's `changeIndex`, in the
   * worktree's turn, and answers `indexChanged`, or an `error` whose sentence
   * is why nothing changed: the request's shape, the work item, what holds
   * it and where the worktree stands are read in that turn, before git
   * writes. A request that arrives after the daemon's close changes nothing.
   */
  changeIndex(socket: WebSocket, message: Extract<ClientMessage, { type: "changeIndex" }>): void {
    this.inTurn(socket, message, async () => {
      const { act, path } = await this.changed(message);
      return { type: "indexChanged", requestId: message.requestId, workItemId: message.workItemId, act, path };
    });
  }

  /**
   * Commits the index at a client's `commitStaged`, in the worktree's turn,
   * and answers `committed`, or an `error` whose message is why nothing was
   * committed (`hand-commit.ts#commitStaged`). The work item, what holds it
   * and where the worktree stands are read in that turn, as for
   * `changeIndex`. The daemon reads the new head as it reads every move of
   * a branch's head, so the work item's inspection lapses on the lists where
   * the commit's parent held it cleared.
   */
  commitStaged(socket: WebSocket, message: Extract<ClientMessage, { type: "commitStaged" }>): void {
    this.inTurn(socket, message, async () => {
      const taken = commitMessageTaken(message.message as unknown);
      if ("refused" in taken) throw new Error(taken.refused);
      const { item } = await this.takes(message.workItemId, "commit");
      const commit = await commitStaged(item.worktree, taken.message, { ...this.commitBounds(), env: await this.commandEnvironment() });
      return { type: "committed", requestId: message.requestId, workItemId: item.id, commit };
    });
  }

  /**
   * Pushes the branch at a client's `pushWorkItem`, in the worktree's turn,
   * to the branch of the remote the pull request stage pushes to, with the
   * person's `gh` where that rule lists pull requests, and answers `pushed`
   * with that branch, or an `error` whose message is why nothing was pushed,
   * or that the upstream was not written (`hand-push.ts#pushWorkItem`). A push is refused while a repository a stage planted stands in the worktree
   * (`planted-gitlinks-kept.ts#whyNoGit`). The work item is read in that
   * turn; what holds a change of its route does not hold the push, and
   * neither does where the worktree's `HEAD` stands, since the push names
   * the branch's tip by its commit.
   */
  pushWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "pushWorkItem" }>): void {
    this.inTurn(socket, message, async () => {
      const held = this.readAgain(message.workItemId, "push");
      const { item } = held;
      const { branch, worktree, baseCommit, baseBranch } = item;
      const { limitMs, ended, holds } = this.commitBounds();
      // The repository's `pre-push` hook may run a git that enters a repository a stage planted.
      const planted = (await holds?.(worktree)) ?? null;
      if (planted !== null) throw new Error(`${NOT_PUSHED}: ${planted}`);
      const env = await this.commandEnvironment();
      const pushed = await pushWorkItem({ worktree, branch, baseCommit, baseBranch, earlier: earlierOf(held, this.store.workItems()) }, { env, limitMs: limitMs ?? COMMIT_LIMIT_MS, ...(ended === undefined ? {} : { ended }), github: () => this.githubCli(env, worktree, PUSH_DOES) });
      // The hook ran in the worktree for this commit now, so what an earlier push of Owlery's says of it is over.
      if (item.hookRan?.commit === pushed.commit) {
        this.store.hookRan(item.id, null);
        this.broadcastInbox();
      }
      return { type: "pushed", requestId: message.requestId, workItemId: item.id, ...pushed };
    });
  }

  /**
   * Saves a file of the work item's worktree at a client's
   * `saveWorktreeFile`, in the worktree's turn, and answers
   * `worktreeFileSaved`, or an `error` whose sentence opens by saying nothing
   * was saved: the request's shape (`hand-save.ts#saveTaken`), the work item
   * and what holds it (`hand-git-act.ts#saveTurn`) are read in that turn, and
   * then the file, as `hand-save.ts#saveFile` states. A save whose turn comes
   * after the daemon's close writes nothing. The daemon reads a new head as
   * it reads every move of a branch's head, so the work item's inspection
   * lapses on the lists where the commit's parent held it cleared.
   */
  saveWorktreeFile(socket: WebSocket, message: Extract<ClientMessage, { type: "saveWorktreeFile" }>): void {
    this.inTurn(socket, message, async () => {
      if (this.isClosed()) throw new Error(`${ACT_WORDS.save.notDone}: the daemon closed.`);
      const save = saveTaken({ path: message.path as unknown, text: message.text as unknown, read: message.read as unknown, message: message.message as unknown });
      if ("refused" in save) throw new Error(save.refused);
      const { workItemId } = message;
      const turn = saveTurn({ whyNoRun: () => this.whyNoRun(workItemId), workItem: () => this.store.workItem(workItemId), whatRuns: (item) => this.whatRuns(item) });
      if ("refused" in turn) throw new Error(turn.refused);
      const { worktree, branch } = turn.held.item;
      const saved = await saveFile({ worktree, branch, environment: () => this.commandEnvironment() }, save, this.commitBounds());
      return { type: "worktreeFileSaved", requestId: message.requestId, workItemId, path: save.path, ...saved };
    });
  }

  /**
   * Runs one act of a client's request in its work item's worktree's turn,
   * and sends the client the act's answer, or an `error` with the sentence
   * the act threw. A request that arrives after the daemon's close does
   * nothing; the close ends each client's socket, so an act it ended answers
   * no one.
   */
  private inTurn(socket: WebSocket, message: { requestId: number; workItemId: number }, act: () => Promise<ServerMessage>): void {
    if (this.isClosed()) return;
    const { requestId, workItemId } = message;
    const answer = (sent: ServerMessage): void => this.send(socket, sent);
    const held = this.store.workItem(workItemId);
    if (!held) {
      answer({ type: "error", requestId, message: `no work item ${String(workItemId)}` });
      return;
    }
    const run = async (): Promise<void> => {
      try {
        answer(await act());
      } catch (error) {
        answer({ type: "error", requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // The act never rejects, so an act's failure holds back nothing queued after it in the worktree.
    this.turns.set(held.item.worktree, (this.turns.get(held.item.worktree) ?? Promise.resolve()).then(run));
  }

  /**
   * The work item of an act, read again in its worktree's turn, which came
   * after every act and commit asked for there before it. It throws the
   * sentence `hand-git-act.ts#actTurn` refuses the act with: why nothing
   * runs in the work item, an id the store no longer lists among it, a work
   * item with no branch, and, for every act but the push, what holds a
   * change of its route. Each read is the subject's, taken where `actTurn`
   * asks for it.
   */
  private readAgain(workItemId: number, act: Exclude<HandAct, "save">): Held & { item: { branch: string } } {
    const turn = actTurn(act, { whyNoRun: () => this.whyNoRun(workItemId), workItem: () => this.store.workItem(workItemId), whatRuns: (item) => this.whatRuns(item) });
    if ("refused" in turn) throw new Error(turn.refused);
    return turn.held;
  }

  /**
   * The work item of an act that writes the index or commits, read again in
   * its worktree's turn (`readAgain`). It also throws, in the act's words,
   * where the worktree cannot take a commit on its branch
   * (`hand-git-act.ts#whyNoCommitSays`).
   */
  private async takes(workItemId: number, act: IndexAct | "commit"): Promise<Held & { item: { branch: string } }> {
    const held = this.readAgain(workItemId, act);
    const { branch, worktree } = held.item;
    const says = whyNoCommitSays(act, await whyNoCommit(worktree, branch));
    if (says !== null) throw new Error(says);
    return held;
  }

  /** The act of a `changeIndex`, in the worktree's turn. It throws the sentence the act is refused with (`hand-git-act.ts#indexRequestTaken`, then `takes`). */
  private async changed(message: Extract<ClientMessage, { type: "changeIndex" }>): Promise<{ act: IndexAct; path: string }> {
    const request = indexRequestTaken({ act: message.act as unknown, path: message.path as unknown, hunk: message.hunk as unknown });
    if ("refused" in request) throw new Error(request.refused);
    const { act, path, hunk } = request;
    const { item } = await this.takes(message.workItemId, act);
    await changeIndex(item.worktree, act, path, hunk, this.commitBounds());
    return { act, path };
  }
}
