// The person's own git acts in a work item's Changes tab, one subject of the
// daemon: a file or one hunk staged or unstaged (`index-acts.ts`), the index
// committed (`hand-commit.ts`) and the branch pushed (`hand-push.ts`), each in
// the worktree's turn that the daemon's commits of a person's words take, so
// the acts and the commits of one worktree run git one at a time. Every act
// is refused where nothing runs in the work item
// (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`) and where it has no
// branch. An act that writes the index or commits is also refused where what
// holds a person's change of its route holds (`word-tries.ts#owedWaits`), and
// where the worktree cannot now take a commit on its branch
// (`worktree-stands.ts#whyNoCommit`); a push sends commits that stand, so
// neither holds it. The commit and the push run with the environment the pull
// request stage's push runs with, the `PATH` of the person's login shell. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`HandGitUses`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { DiffHunk, DiffLine } from "../shared/protocol-diff";
import type { IndexAct } from "../shared/protocol-hand-git";
import { commitStaged } from "./hand-commit";
import { pushWorkItem } from "./hand-push";
import { changeIndex } from "./index-acts";
import type { Held, RepositoryStore } from "./repositories";
import { type WhatRuns, owedWaits } from "./word-tries";
import { COMMIT_LIMIT_MS, type CommitBounds, whyNoCommit } from "./worktree-stands";

/** The state of the daemon the person's git acts read that other subjects share, and the acts of other subjects they call, each by name. */
export interface HandGitUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** The last commit or act asked for in each worktree, by the worktree, which the daemon's commits of a person's words take too, and which the daemon's close waits for. */
  turns: Map<string, Promise<void>>;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** What runs in the work item, as a try of a person's change of its route weighs it. */
  whatRuns: (item: Held["item"]) => WhatRuns;
  /** The bounds of every commit the daemon makes, which the acts that write the index, the commit and the push run under. */
  commitBounds: () => CommitBounds;
  /** The environment the pull request stage's push runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`), which the commit and the push run with. */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** Reads a work item's branch again now, so the lists carry its head and its inspection as the commit left them (`daemon-reads.ts#ReadsSubject.readBranchNow`). */
  readBranchNow: (workItemId: number) => void;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

/** The words of what an act did not do, and of the act in a sentence that asks for it again. */
const ACT_WORDS: Readonly<Record<IndexAct, { notDone: string; again: string }>> = {
  stage: { notDone: "Nothing was staged", again: "Stage it" },
  unstage: { notDone: "Nothing was unstaged", again: "Unstage it" },
};

/** What a hunk's line is read as, its numbers aside, which the act does not compare. */
const LINE_KINDS: ReadonlySet<unknown> = new Set<DiffLine["kind"]>(["context", "added", "removed"]);

/** Whether a client's path names a place inside a worktree by its path from the worktree's top, as a read of the Changes tab takes one (`daemon-diffs.ts`). */
function insideWorktree(path: unknown): path is string {
  return typeof path === "string" && path !== "" && !path.split("/").some((part) => part === "" || part === "." || part === "..");
}

/** A count of a hunk's `@@` line: a whole number, not negative. */
const counted = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** The hunk a client named, as whatever arrived: a hunk of the Changes tab's form (`protocol-diff.ts#DiffHunk`), null for the whole file, or undefined for anything else. */
function hunkOf(value: unknown): DiffHunk | null | undefined {
  if (value === null) return null;
  if (typeof value !== "object") return undefined;
  const { header, oldStart, oldLines, newStart, newLines, lines } = value as Record<string, unknown>;
  if (typeof header !== "string" || !counted(oldStart) || !counted(oldLines) || !counted(newStart) || !counted(newLines) || !Array.isArray(lines)) return undefined;
  const read: DiffLine[] = [];
  for (const line of lines as unknown[]) {
    if (typeof line !== "object" || line === null) return undefined;
    const { kind, text, noNewline } = line as Record<string, unknown>;
    if (!LINE_KINDS.has(kind) || typeof text !== "string" || (noNewline !== undefined && noNewline !== true)) return undefined;
    read.push({ kind: kind as DiffLine["kind"], text, old: null, new: null, ...(noNewline === true ? { noNewline: true as const } : {}) });
  }
  return { header, oldStart, oldLines, newStart, newLines, lines: read };
}

export class HandGitSubject {
  private readonly store: HandGitUses["store"];
  private readonly turns: HandGitUses["turns"];
  private readonly whyNoRun: HandGitUses["whyNoRun"];
  private readonly whatRuns: HandGitUses["whatRuns"];
  private readonly commitBounds: HandGitUses["commitBounds"];
  private readonly commandEnvironment: HandGitUses["commandEnvironment"];
  private readonly readBranchNow: HandGitUses["readBranchNow"];
  private readonly isClosed: HandGitUses["isClosed"];
  private readonly send: HandGitUses["send"];

  constructor(uses: HandGitUses) {
    this.store = uses.store;
    this.turns = uses.turns;
    this.whyNoRun = uses.whyNoRun;
    this.whatRuns = uses.whatRuns;
    this.commitBounds = uses.commitBounds;
    this.commandEnvironment = uses.commandEnvironment;
    this.readBranchNow = uses.readBranchNow;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
  }

  /**
   * Stages or unstages a file or one hunk at a client's `changeIndex`, in the
   * worktree's turn, and answers `indexChanged`, or an `error` whose sentence
   * is why nothing changed: the request's shape, the work item, what holds
   * it and where the worktree stands are read in that turn, before git
   * writes. A request that arrives after the daemon's close changes nothing,
   * and an answer after it is not sent.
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
   * `changeIndex`. Once a commit stands, the work item's branch is read
   * again, so its inspection lapses on the lists where the commit's parent
   * held it cleared.
   */
  commitStaged(socket: WebSocket, message: Extract<ClientMessage, { type: "commitStaged" }>): void {
    this.inTurn(socket, message, async () => {
      const text = message.message as unknown;
      if (typeof text !== "string") throw new Error("Nothing was committed: the request carries no message.");
      const { item } = await this.takes(message.workItemId, "Nothing was committed", "Commit");
      let commit: string;
      try {
        commit = await commitStaged(item.worktree, text, { ...this.commitBounds(), env: await this.commandEnvironment() });
      } finally {
        // A hook that ran past the bound may have committed before git was ended, so the head is read either way.
        this.readBranchNow(item.id);
      }
      return { type: "committed", requestId: message.requestId, workItemId: item.id, commit };
    });
  }

  /**
   * Pushes the branch at a client's `pushWorkItem`, in the worktree's turn,
   * and answers `pushed`, or an `error` whose message is why nothing was
   * pushed (`hand-push.ts#pushWorkItem`). The work item is read in that
   * turn; what holds a change of its route does not hold the push, and
   * neither does where the worktree's `HEAD` stands, since the push names
   * the branch's tip by its commit.
   */
  pushWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "pushWorkItem" }>): void {
    this.inTurn(socket, message, async () => {
      const held = this.store.workItem(message.workItemId);
      if (!held) throw new Error(`no work item ${String(message.workItemId)}`);
      const why = this.whyNoRun(held.item.id);
      if (why !== null) throw new Error(`Nothing was pushed: ${why}.`);
      const { branch, worktree, baseCommit, baseBranch } = held.item;
      if (branch === null) throw new Error("Nothing was pushed: the work item has no branch yet.");
      const { limitMs, ended } = this.commitBounds();
      const pushed = await pushWorkItem({ worktree, branch, baseCommit, baseBranch }, { env: await this.commandEnvironment(), limitMs: limitMs ?? COMMIT_LIMIT_MS, ...(ended === undefined ? {} : { ended }) });
      return { type: "pushed", requestId: message.requestId, workItemId: held.item.id, ...pushed };
    });
  }

  /**
   * Runs one act of a client's request in its work item's worktree's turn,
   * and sends the client the act's answer, or an `error` with the sentence
   * the act threw. A request that arrives after the daemon's close does
   * nothing, and an answer after it is not sent.
   */
  private inTurn(socket: WebSocket, message: { requestId: number; workItemId: number }, act: () => Promise<ServerMessage>): void {
    if (this.isClosed()) return;
    const { requestId, workItemId } = message;
    const answer = (sent: ServerMessage): void => {
      if (!this.isClosed()) this.send(socket, sent);
    };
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
   * The work item of an act that writes the index or commits, read again in
   * its worktree's turn, which came after every act and commit asked for
   * there before it. It throws `notDone` and why, where nothing runs in the
   * work item, where it has no branch, where what holds a change of its route
   * holds, with `again` in a sentence that asks for the act once that has
   * ended, and where the worktree cannot take a commit on its branch.
   */
  private async takes(workItemId: number, notDone: string, again: string): Promise<Held & { item: { branch: string } }> {
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    const why = this.whyNoRun(held.item.id);
    if (why !== null) throw new Error(`${notDone}: ${why}.`);
    const { branch, worktree } = held.item;
    if (branch === null) throw new Error(`${notDone}: the work item has no branch yet.`);
    const holds = owedWaits("route", this.whatRuns(held.item), undefined);
    if (holds !== null) throw new Error(`${notDone}: ${holds.why}. ${again} once that has ended.`);
    const stands = await whyNoCommit(worktree, branch);
    if (stands !== null) throw new Error(`${notDone}: ${stands}.`);
    return held as Held & { item: { branch: string } };
  }

  /** The act of a `changeIndex`, in the worktree's turn. It throws the sentence the act is refused with. */
  private async changed(message: Extract<ClientMessage, { type: "changeIndex" }>): Promise<{ act: IndexAct; path: string }> {
    const act = message.act as unknown;
    if (act !== "stage" && act !== "unstage") throw new Error(`Owlery knows no index act ${JSON.stringify(act)}: it stages and unstages.`);
    const path = message.path as unknown;
    if (!insideWorktree(path)) throw new Error(`Owlery stages a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`);
    const hunk = hunkOf(message.hunk as unknown);
    if (hunk === undefined) throw new Error("The request names no hunk as the Changes tab reads one, nor null for the whole file.");
    const words = ACT_WORDS[act];
    const { item } = await this.takes(message.workItemId, words.notDone, words.again);
    await changeIndex(item.worktree, act, path, hunk, this.commitBounds());
    return { act, path };
  }
}
